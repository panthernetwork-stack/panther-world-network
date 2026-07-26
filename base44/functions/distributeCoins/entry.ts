import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });

    const { performer_id, performer_name, amount, show_id, show_title, note } = await req.json();

    if (!performer_id || !amount || amount === 0) {
      return Response.json({ error: 'A performer_id and non-zero amount are required' }, { status: 400 });
    }

    // Find the performer's wallet
    const wallets = await base44.asServiceRole.entities.Wallet.filter({ user_id: performer_id });
    if (wallets.length === 0) {
      return Response.json({ error: 'Performer wallet not found' }, { status: 404 });
    }

    const wallet = wallets[0];
    const newBalance = (wallet.coins || 0) + amount;
    const updateData = { coins: newBalance };
    if (amount > 0) {
      updateData.total_earned = (wallet.total_earned || 0) + amount;
    }

    await base44.asServiceRole.entities.Wallet.update(wallet.id, updateData);

    // Create an audit Transaction record
    const isAdjustment = amount < 0;
    await base44.asServiceRole.entities.Transaction.create({
      user_id: performer_id,
      type: 'gift_received',
      amount: Math.abs(amount),
      description: note
        ? `Admin ${isAdjustment ? 'adjustment' : 'distribution'}: ${note}`
        : `Admin ${isAdjustment ? 'adjustment' : 'distribution'} by ${user.full_name}`,
      related_user_id: user.id,
      related_user_name: user.full_name,
      status: 'completed',
    });

    return Response.json({
      success: true,
      new_balance: newBalance,
      performer_name: performer_name || null,
      show_title: show_title || null,
    });
  } catch (error) {
    console.error('distributeCoins error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});