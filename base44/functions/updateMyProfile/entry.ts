import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let body = {};
    try { body = await req.json(); } catch { body = {}; }

    // Protected fields — users must never be able to self-set these.
    // is_verified: only admins can verify performers (via VerificationReview / PendingApplications).
    // role: only admins can grant admin privileges.
    const PROTECTED = ['is_verified', 'role'];
    const payload = { ...body };
    for (const key of PROTECTED) {
      delete payload[key];
    }

    // If the user is enabling performer mode, ensure they are NOT auto-verified.
    // Verification must come from an admin review only.
    if (payload.is_performer === true) {
      payload.is_verified = false;
    }

    const updated = await base44.asServiceRole.entities.User.update(user.id, payload);
    return Response.json({ success: true, user: updated });
  } catch (error) {
    console.error('updateMyProfile error:', error);
    return Response.json({ error: error.message || 'Failed to update profile' }, { status: 500 });
  }
});