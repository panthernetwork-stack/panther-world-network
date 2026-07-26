import { base44 } from "@base44/sdk";

/**
 * Backend function that triggers when a new Show is created
 * Sends email notifications to all fans following the performer
 */
export default async function onShowCreated(event) {
  const { data: show } = event;

  try {
    // Get all followers of this performer
    const followers = await base44.entities.Follow.filter({
      performer_id: show.performer_id
    });

    if (followers.length === 0) {
      console.log("No followers to notify");
      return;
    }

    // Get all fans' user info
    const allUsers = await base44.entities.User.list();
    const fanEmails = followers
      .map(f => {
        const user = allUsers.find(u => u.id === f.fan_id);
        return user?.email;
      })
      .filter(Boolean);

    if (fanEmails.length === 0) {
      console.log("No fan emails to send to");
      return;
    }

    // Format show time
    const showTime = new Date(show.scheduled_time).toLocaleString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short"
    });

    // Send email to each follower
    const emailPromises = fanEmails.map(email =>
      base44.integrations.Core.SendEmail({
        to: email,
        subject: `${show.performer_name} is hosting a new show: ${show.title}`,
        body: `Hi there!\n\n${show.performer_name} just scheduled a new show you might love!\n\n📺 ${show.title}\n🕐 ${showTime}\n📂 ${show.category}\n\n${show.description || ""}\n\nDon't miss it!\n\nBest regards,\nPanther World Network`
      })
    );

    await Promise.all(emailPromises);
    console.log(`Sent notifications to ${fanEmails.length} followers`);
  } catch (error) {
    console.error("Error sending show notifications:", error);
    throw error;
  }
}