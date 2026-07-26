import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const COIN_PACKAGES = [
  { coins: 100, price: 0.99, bonus: 0, popular: false },
  { coins: 500, price: 4.99, bonus: 50, popular: false },
  { coins: 1000, price: 9.99, bonus: 150, popular: true },
  { coins: 2500, price: 24.99, bonus: 500, popular: false },
  { coins: 5000, price: 49.99, bonus: 1250, popular: false },
  { coins: 10000, price: 99.99, bonus: 3000, popular: false },
];

const WIX_API_KEY = Deno.env.get("WIX_PAYMENTS_API_KEY");
const WIX_SITE_ID = Deno.env.get("WIX_PAYMENTS_SITE_ID");
const WIX_CHECKOUT_URL = "https://www.wixapis.com/payments/platform/v1/checkout-sessions/construct";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { packageIndex } = body;

    if (packageIndex === undefined || packageIndex < 0 || packageIndex >= COIN_PACKAGES.length) {
      return Response.json({ error: "Invalid package index" }, { status: 400 });
    }

    const pkg = COIN_PACKAGES[packageIndex];
    const totalCoins = pkg.coins + pkg.bonus;
    const origin = req.headers.get("Origin") || "https://app.base44.com";

    const response = await fetch(WIX_CHECKOUT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": WIX_API_KEY,
        "wix-site-id": WIX_SITE_ID,
      },
      body: JSON.stringify({
        cart: {
          items: [
            {
              name: `${totalCoins} Coins (${pkg.coins} + ${pkg.bonus} bonus)`,
              quantity: 1,
              price: String(pkg.price),
            },
          ],
          customerInfo: {
            email: user.email,
            firstName: user.full_name?.split(" ")[0] || "",
            lastName: user.full_name?.split(" ").slice(1).join(" ") || "",
          },
        },
        callbackUrls: {
          postFlowUrl: `${origin}/CoinShop`,
          thankYouPageUrl: `${origin}/ThankYou`,
        },
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Wix checkout creation failed:", err);
      return Response.json({ error: "Failed to create checkout session" }, { status: 500 });
    }

    const data = await response.json();
    const checkoutSession = data.checkoutSession;

    // Store pending transaction to track this checkout
    // Use user-scoped create since RLS requires data.user_id === user.id
    await base44.entities.Transaction.create({
      user_id: user.id,
      type: "coin_purchase",
      amount: pkg.price,
      description: `Pending: ${totalCoins} coins (${pkg.coins} + ${pkg.bonus} bonus)`,
      payment_provider: "base44_payments",
      status: "pending",
      payment_id: checkoutSession.id,
    });

    return Response.json({
      redirectUrl: checkoutSession.redirectUrl,
      checkoutId: checkoutSession.id,
    });
  } catch (error) {
    console.error("create-checkout error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});