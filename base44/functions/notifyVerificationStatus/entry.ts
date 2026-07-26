import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  let user;
  try {
    user = await base44.auth.me();
  } catch (e) {
    console.error('Auth error:', e?.message);
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (user.role !== 'admin') {
    return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  let payload;
  try {
    payload = await req.json();
  } catch (e) {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { performer_id, is_verified, performer_name, performer_email } = payload;

  if (!performer_id || typeof is_verified !== 'boolean') {
    return Response.json({ error: 'Missing performer_id or is_verified' }, { status: 400 });
  }

  // Resolve performer details if not provided in payload
  let name = performer_name;
  let email = performer_email;

  if (!email || !name) {
    try {
      const performer = await base44.asServiceRole.entities.User.list().then(users =>
        users.find(u => u.id === performer_id)
      );
      if (!performer) {
        return Response.json({ error: 'Performer not found' }, { status: 404 });
      }
      name = name || performer.full_name;
      email = email || performer.email;
    } catch (e) {
      console.error('Failed to fetch performer:', e?.message);
      return Response.json({ error: 'Failed to fetch performer' }, { status: 500 });
    }
  }

  if (!email) {
    return Response.json({ error: 'Performer has no email on file' }, { status: 400 });
  }

  const firstName = (name || 'there').split(' ')[0];

  try {
    if (is_verified) {
      const body = `
Hi ${firstName},

Great news! Your performer application on Panther World Network has been approved.

✅ You are now a Verified Performer.

This means you can:
  • Go live directly from the Broadcast Studio
  • Receive gifts and tips from your fans
  • Build your subscriber base
  • Display the verified badge on your profile

Head over to your Studio to start streaming and connecting with your audience:
${req.headers.get('origin') || ''}

Welcome to the Panther World Network family — we're excited to see you shine!

— The Panther World Network Team
      `.trim();

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: '✅ Your performer application has been approved!',
        body,
        from_name: 'Panther World Network',
      });
    } else {
      const body = `
Hi ${firstName},

This is to let you know that your verified performer status on Panther World Network has been revoked.

If you believe this was done in error or would like to reapply, please update your profile and contact our support team.

— The Panther World Network Team
      `.trim();

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: 'Update: Your performer verification status',
        body,
        from_name: 'Panther World Network',
      });
    }

    return Response.json({
      success: true,
      message: `Verification ${is_verified ? 'approval' : 'revocation'} email sent to ${email}`,
      sent_to: email,
    });
  } catch (e) {
    console.error('Email send failed:', e?.message || e);
    return Response.json({ error: 'Failed to send email', details: e?.message }, { status: 500 });
  }
});