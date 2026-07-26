import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  const user = await base44.auth.me();
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = await req.json();
  const show = payload.data;

  if (!show || !show.performer_id || !show.performer_name || !show.title) {
    return Response.json({ message: 'Missing show data' }, { status: 400 });
  }

  // Only the performer who owns the show or an admin can trigger notifications
  if (user.id !== show.performer_id && user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Get all followers of this performer
  const follows = await base44.asServiceRole.entities.Follow.filter({
    performer_id: show.performer_id
  });

  if (!follows || follows.length === 0) {
    return Response.json({ message: 'No followers to notify' });
  }

  // Get all users to find their emails
  const allUsers = await base44.asServiceRole.entities.User.list();
  const userMap = {};
  for (const u of allUsers) {
    userMap[u.id] = u;
  }

  const scheduledTime = show.scheduled_time
    ? new Date(show.scheduled_time).toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      })
    : null;

  let notified = 0;
  for (const follow of follows) {
    const fan = userMap[follow.fan_id];
    if (!fan || !fan.email) continue;

    const body = `
Hi ${fan.full_name || 'there'},

${show.performer_name} just scheduled a new show on Panther World Network!

🎬 ${show.title}${scheduledTime ? `\n📅 ${scheduledTime}` : ''}${show.category ? `\n🎭 ${show.category}` : ''}

${show.description ? `${show.description}\n\n` : ''}Log in to your account to set a reminder and don't miss it!

— The Panther World Network Team
    `.trim();

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: fan.email,
      subject: `🎬 ${show.performer_name} just scheduled a new show!`,
      body,
      from_name: 'Panther World Network'
    });

    notified++;
  }

  return Response.json({ message: `Notified ${notified} follower(s)` });
});