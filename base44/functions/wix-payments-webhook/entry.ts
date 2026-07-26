import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import jwt from 'npm:jsonwebtoken@9.0.2';

const WEBHOOK_PUBLIC_KEY = Deno.env.get("WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY");

async function processOrderApproved(base44, order) {
  const checkoutId = order.checkoutId;

  // Find pending transaction by checkout/payment ID
  const transactions = await base44.asServiceRole.entities.Transaction.filter(
    { payment_id: checkoutId, status: "pending" },
    "-created_date",
    1
  );

  if (transactions.length === 0) {
    console.log("No pending transaction found for checkout:", checkoutId);
    return;
  }

  const transaction = transactions[0];
  const userId = transaction.user_id;

  // Parse coin amount from description
  const match = transaction.description.match(/(\d+)\s+coins/);
  const totalCoins = match ? parseInt(match[1]) : 0;

  // Get user wallet
  const wallets = await base44.asServiceRole.entities.Wallet.filter({ user_id: userId });
  let wallet;
  if (wallets.length === 0) {
    wallet = await base44.asServiceRole.entities.Wallet.create({
      user_id: userId,
      coins: 0,
      total_spent: 0,
      total_earned: 0,
    });
  } else {
    wallet = wallets[0];
  }

  // Update wallet with new coins + total spent
  await base44.asServiceRole.entities.Wallet.update(wallet.id, {
    coins: wallet.coins + totalCoins,
    total_spent: (wallet.total_spent || 0) + transaction.amount,
  });

  // Mark transaction as completed
  await base44.asServiceRole.entities.Transaction.update(transaction.id, {
    status: "completed",
    payment_id: checkoutId,
  });

  // Get user info for email
  const users = await base44.asServiceRole.entities.User.list();
  const user = users.find(u => u.id === userId);

  // Send receipt email
  if (user?.email) {
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        subject: "Your Coin Purchase Receipt - Panther World Network",
        body: `Hi ${user.full_name || "there"},\n\nThank you for your purchase!\n\nYour ${totalCoins} coins have been added to your wallet.\nAmount paid: $${transaction.amount}\nNew balance: ${wallet.coins + totalCoins} coins\n\nOrder ID: ${order.id}\n\nEnjoy!\n\n— Panther World Network`,
      });
    } catch (e) {
      console.error("Failed to send receipt email:", e);
    }
  }

  console.log(`Order approved: user=${userId}, coins=${totalCoins}, order=${order.id}`);
}

Deno.serve(async (req) => {
  try {
    const body = await req.text();

    if (!WEBHOOK_PUBLIC_KEY) {
      console.error("Missing WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY");
      return new Response("Webhook public key not configured", { status: 500 });
    }

    // Verify JWT signature
    let rawPayload;
    try {
      rawPayload = jwt.verify(body, WEBHOOK_PUBLIC_KEY, { algorithms: ["RS256"] });
    } catch (e) {
      console.error("JWT verification failed:", e);
      return new Response("Invalid signature", { status: 401 });
    }

    // Parse double-nested JSON
    const event = JSON.parse(rawPayload.data);
    const eventData = JSON.parse(event.data);

    const base44 = createClientFromRequest(req);

    if (event.eventType === "wix.ecom.v1.order_approved") {
      const order = eventData.actionEvent.body.order;
      await processOrderApproved(base44, order);
    } else if (
      event.eventType === "wix.ecom.subscription_contracts.v1.subscription_contract_canceled" ||
      event.eventType === "wix.ecom.subscription_contracts.v1.subscription_contract_expired"
    ) {
      const subscriptionContract = eventData.actionEvent.body.subscriptionContract;
      console.log("Subscription event:", event.eventType, subscriptionContract.id);
      // Subscription lifecycle — log for now, can extend later
    } else {
      console.log("Unhandled event type:", event.eventType);
    }

    return new Response(null, { status: 200 });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return new Response(null, { status: 500 });
  }
});