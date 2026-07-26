import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  const user = await base44.auth.me();
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (user.role !== 'admin') {
    return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const alerts = [];

  // ── 1. Report Monitoring ──────────────────────────────────────────
  const allReports = await base44.asServiceRole.entities.Report.filter(
    { status: 'pending' },
    '-created_date',
    200
  );

  // Count reports per reported user to find repeat offenders
  const offenderMap = {};
  for (const r of allReports) {
    if (!offenderMap[r.reported_user_id]) {
      offenderMap[r.reported_user_id] = { count: 0, name: r.reported_user_name, reports: [] };
    }
    offenderMap[r.reported_user_id].count++;
    offenderMap[r.reported_user_id].reports.push(r.report_type);
  }

  for (const [userId, data] of Object.entries(offenderMap)) {
    if (data.count >= 5) {
      alerts.push({
        type: 'repeat_offender',
        severity: 'high',
        user_id: userId,
        user_name: data.name,
        report_count: data.count,
        message: `Repeat offender: ${data.name} has ${data.count} pending reports`,
      });
    } else if (data.count >= 3) {
      alerts.push({
        type: 'repeat_offender',
        severity: 'medium',
        user_id: userId,
        user_name: data.name,
        report_count: data.count,
        message: `Rising offender: ${data.name} has ${data.count} pending reports`,
      });
    }
  }

  // Report volume alert
  if (allReports.length > 50) {
    alerts.push({
      type: 'report_volume',
      severity: 'high',
      pending_count: allReports.length,
      message: `High report volume: ${allReports.length} pending reports need review`,
    });
  }

  // ── 2. Suspicious Activity Detection ──────────────────────────────
  const recentMessages = await base44.asServiceRole.entities.ChatMessage.filter(
    {},
    '-created_date',
    500
  );

  // Detect spam users (more than 20 messages in the last batch)
  const messageCountMap = {};
  const now = new Date();
  for (const msg of recentMessages) {
    const msgAge = (now - new Date(msg.created_date)) / 1000 / 60; // minutes
    if (msgAge > 60) continue; // only look at last hour
    if (!messageCountMap[msg.user_id]) {
      messageCountMap[msg.user_id] = { count: 0, name: msg.user_name };
    }
    messageCountMap[msg.user_id].count++;
  }

  for (const [userId, data] of Object.entries(messageCountMap)) {
    if (data.count > 30) {
      alerts.push({
        type: 'spam_detection',
        severity: 'medium',
        user_id: userId,
        user_name: data.name,
        message_count: data.count,
        message: `Potential spammer: ${data.name} sent ${data.count} messages in the last hour`,
      });
    }
  }

  // Detect suspicious gift patterns
  const recentGifts = await base44.asServiceRole.entities.Gift.filter(
    {},
    '-created_date',
    200
  );

  const giftSenderMap = {};
  for (const g of recentGifts) {
    const giftAge = (now - new Date(g.created_date)) / 1000 / 60;
    if (giftAge > 60) continue;
    if (!giftSenderMap[g.from_user_id]) {
      giftSenderMap[g.from_user_id] = { count: 0, total: 0, name: g.from_user_name };
    }
    giftSenderMap[g.from_user_id].count++;
    giftSenderMap[g.from_user_id].total += g.amount || 0;
  }

  for (const [userId, data] of Object.entries(giftSenderMap)) {
    if (data.count > 50 || data.total > 10000) {
      alerts.push({
        type: 'suspicious_gifts',
        severity: 'medium',
        user_id: userId,
        user_name: data.name,
        gift_count: data.count,
        total_amount: data.total,
        message: `Suspicious gift activity: ${data.name} sent ${data.count} gifts (${data.total} coins) in the last hour`,
      });
    }
  }

  // ── 3. Banned User Detection ──────────────────────────────────────
  const bannedUsers = await base44.asServiceRole.entities.BannedUser.filter(
    { is_active: true }
  );

  const allUsers = await base44.asServiceRole.entities.User.list();

  for (const banned of bannedUsers) {
    // Check for users with similar email patterns
    const bannedEmail = (banned.user_email || '').toLowerCase();
    if (!bannedEmail) continue;

    const [localPart, domain] = bannedEmail.split('@');
    if (!domain) continue;

    // Check for re-registration with similar email
    for (const u of allUsers) {
      if (u.id === banned.user_id) continue;
      const uEmail = (u.email || '').toLowerCase();
      if (!uEmail) continue;

      const [uLocal, uDomain] = uEmail.split('@');
      if (!uDomain) continue;

      // Same domain + very similar local part (e.g., user+1@domain.com)
      if (uDomain === domain) {
        const baseLocal = localPart.replace(/[.+].*$/, '');
        const uBaseLocal = uLocal.replace(/[.+].*$/, '');
        if (baseLocal === uBaseLocal) {
          alerts.push({
            type: 'ban_evasion',
            severity: 'high',
            banned_user_id: banned.user_id,
            banned_user_name: banned.user_name,
            suspect_user_id: u.id,
            suspect_user_name: u.full_name,
            suspect_email: u.email,
            message: `Ban evasion detected: ${u.full_name} (${u.email}) may be banned user ${banned.user_name} (${banned.user_email})`,
          });
        }
      }
    }

    // Check for users with same full name
    for (const u of allUsers) {
      if (u.id === banned.user_id) continue;
      if (
        u.full_name &&
        banned.user_name &&
        u.full_name.toLowerCase() === banned.user_name.toLowerCase() &&
        u.created_date > banned.created_date
      ) {
        const alreadyFlagged = alerts.some(
          (a) => a.type === 'ban_evasion' && a.suspect_user_id === u.id
        );
        if (!alreadyFlagged) {
          alerts.push({
            type: 'ban_evasion',
            severity: 'high',
            banned_user_id: banned.user_id,
            banned_user_name: banned.user_name,
            suspect_user_id: u.id,
            suspect_user_name: u.full_name,
            suspect_email: u.email,
            message: `Ban evasion detected: ${u.full_name} (${u.email}) matches banned user ${banned.user_name}`,
          });
        }
      }
    }
  }

  // ── Summary ───────────────────────────────────────────────────────
  const highAlerts = alerts.filter((a) => a.severity === 'high');
  const mediumAlerts = alerts.filter((a) => a.severity === 'medium');

  return Response.json({
    checked_at: new Date().toISOString(),
    total_alerts: alerts.length,
    high_severity: highAlerts.length,
    medium_severity: mediumAlerts.length,
    summary: {
      pending_reports: allReports.length,
      spam_users_detected: Object.keys(messageCountMap).filter(
        (id) => messageCountMap[id].count > 30
      ).length,
      ban_evasions_detected: alerts.filter((a) => a.type === 'ban_evasion').length,
      suspicious_gift_activity: alerts.filter((a) => a.type === 'suspicious_gifts').length,
    },
    alerts,
  });
});