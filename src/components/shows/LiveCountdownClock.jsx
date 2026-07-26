import React, { useState, useEffect } from "react";
import { parseISO, differenceInSeconds } from "date-fns";
import { Clock } from "lucide-react";

export default function LiveCountdownClock({ scheduledTime }) {
  const [timeLeft, setTimeLeft] = useState("");
  const [showStarted, setShowStarted] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const scheduled = parseISO(scheduledTime);
      const diff = differenceInSeconds(scheduled, now);

      if (diff <= 0) {
        setShowStarted(true);
        setTimeLeft("Starting now!");
        clearInterval(interval);
      } else {
        const days = Math.floor(diff / 86400);
        const hours = Math.floor((diff % 86400) / 3600);
        const mins = Math.floor((diff % 3600) / 60);
        const secs = diff % 60;

        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h ${mins}m`);
        } else if (hours > 0) {
          setTimeLeft(`${hours}h ${mins}m ${secs}s`);
        } else {
          setTimeLeft(`${mins}m ${secs}s`);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [scheduledTime]);

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-mono font-semibold ${
      showStarted
        ? "bg-red-500/20 text-red-400 border border-red-500/40"
        : "bg-blue-500/10 text-blue-300 border border-blue-500/30"
    }`}>
      <Clock className="w-4 h-4 flex-shrink-0" />
      <span className="tracking-wider">{timeLeft}</span>
    </div>
  );
}