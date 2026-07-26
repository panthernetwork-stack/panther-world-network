import React, { useState, useEffect } from "react";
import { Timer } from "lucide-react";
import { parseISO, isPast } from "date-fns";

export default function CountdownTimer({ scheduledTime }) {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const calc = () => {
      const target = parseISO(scheduledTime);
      const diff = target - new Date();
      if (diff <= 0) {
        setTimeLeft(null);
        return;
      }
      const totalMinutes = Math.floor(diff / 1000 / 60);
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ hours, minutes, seconds, totalMinutes });
    };

    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, [scheduledTime]);

  if (!timeLeft) return null;

  const { hours, minutes, seconds, totalMinutes } = timeLeft;

  const urgentColor = totalMinutes < 10
    ? "text-red-400 border-red-400/30 bg-red-500/10"
    : totalMinutes < 60
    ? "text-yellow-400 border-yellow-400/30 bg-yellow-500/10"
    : "text-purple-400 border-purple-400/30 bg-purple-500/10";

  return (
    <div className={`flex items-center gap-2 text-xs font-mono font-semibold px-3 py-1.5 rounded-lg border ${urgentColor}`}>
      <Timer className="w-3.5 h-3.5 flex-shrink-0" />
      {hours > 0
        ? `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`
        : `${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`}
    </div>
  );
}