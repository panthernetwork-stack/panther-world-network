import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, Check } from "lucide-react";

/**
 * RemindMeButton
 * Stores a reminder in localStorage and schedules a browser Notification
 * that fires 5 minutes before the show starts.
 *
 * Props:
 *   show  — the show object (needs show.id, show.title, show.scheduled_time)
 *   size  — button size prop (default "sm")
 */
export default function RemindMeButton({ show, size = "sm" }) {
  const storageKey = `reminder_${show.id}`;
  const [reminded, setReminded] = useState(() => !!localStorage.getItem(storageKey));

  // Re-check on show change
  useEffect(() => {
    setReminded(!!localStorage.getItem(storageKey));
  }, [show.id]);

  const scheduleNotification = async (showTitle, scheduledTime) => {
    // Request permission if not already granted
    if (!("Notification" in window)) return;

    let permission = Notification.permission;
    if (permission === "default") {
      permission = await Notification.requestPermission();
    }
    if (permission !== "granted") return;

    const showTime = new Date(scheduledTime).getTime();
    const notifyAt = showTime - 5 * 60 * 1000; // 5 minutes before
    const delay = notifyAt - Date.now();

    if (delay <= 0) return; // Show already started or too close

    setTimeout(() => {
      new Notification("🎬 Show Starting Soon!", {
        body: `"${showTitle}" goes live in 5 minutes. Don't miss it!`,
        icon: "/favicon.ico",
      });
    }, delay);
  };

  const cancelReminder = () => {
    localStorage.removeItem(storageKey);
    setReminded(false);
  };

  const setReminder = async () => {
    localStorage.setItem(storageKey, "true");
    setReminded(true);
    if (show.scheduled_time) {
      await scheduleNotification(show.title, show.scheduled_time);
    }
  };

  if (reminded) {
    return (
      <Button
        size={size}
        variant="outline"
        onClick={cancelReminder}
        className="border-green-500/60 text-green-400 hover:bg-red-500/10 hover:border-red-500 hover:text-red-400 transition-all group"
        title="Click to cancel reminder"
      >
        <Check className="w-3.5 h-3.5 mr-1.5 group-hover:hidden" />
        <BellOff className="w-3.5 h-3.5 mr-1.5 hidden group-hover:inline-flex" />
        <span className="group-hover:hidden">Reminded</span>
        <span className="hidden group-hover:inline">Cancel</span>
      </Button>
    );
  }

  return (
    <Button
      size={size}
      variant="outline"
      onClick={setReminder}
      className="border-purple-500/40 text-purple-300 hover:bg-purple-500/20 hover:border-purple-500 transition-all"
    >
      <Bell className="w-3.5 h-3.5 mr-1.5" />
      Remind Me
    </Button>
  );
}