import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  // Find all unsent reminders for shows starting within the next hour
  const now = new Date();
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

  const reminders = await base44.asServiceRole.entities.ShowReminder.filter(
    { is_sent: false },
    '-created_date',
    200
  );

  let sent = 0;
  for (const reminder of reminders) {
    const showTime = new Date(reminder.scheduled_time);
    if (showTime <= oneHourFromNow && showTime > now) {
      try {
        const minutesUntil = Math.round((showTime - now) / 60000);
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: reminder.user_email,
          subject: `⏰ Your reminder: "${reminder.show_title}" starts in ${minutesUntil} minutes`,
          body: `Hi ${reminder.user_name},\n\nThis is your reminder that "${reminder.show_title}" by ${reminder.performer_name} starts in about ${minutesUntil} minutes!\n\nTune in: The show begins at ${showTime.toLocaleString()}.\n\nSee you there!\n\n— Panther World Network`,
        });

        await base44.asServiceRole.entities.ShowReminder.update(reminder.id, {
          is_sent: true,
        });
        sent++;
      } catch (e) {
        // Email may fail, continue with others
      }
    }
  }

  return Response.json({
    checked_at: now.toISOString(),
    reminders_checked: reminders.length,
    emails_sent: sent,
  });
});