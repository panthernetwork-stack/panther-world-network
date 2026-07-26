import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card } from "@/components/ui/card";
import { Coins, Users, TrendingUp, Wifi } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function AnimatedNumber({ value }) {
  const [displayed, setDisplayed] = useState(value);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (value !== displayed) {
      setFlash(true);
      setDisplayed(value);
      const t = setTimeout(() => setFlash(false), 800);
      return () => clearTimeout(t);
    }
  }, [value]);

  return (
    <motion.span
      key={value}
      initial={{ opacity: 0.6, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={flash ? "text-yellow-300" : "text-white"}
    >
      {displayed.toLocaleString()}
    </motion.span>
  );
}

export default function RealtimeStatsPanel({ performerId }) {
  const [totalCoins, setTotalCoins] = useState(0);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [lastGift, setLastGift] = useState(null);
  const [pulse, setPulse] = useState(false);

  // Initial load
  useEffect(() => {
    if (!performerId) return;

    async function load() {
      const [gifts, subs] = await Promise.all([
        base44.entities.Gift.filter({ to_performer_id: performerId }),
        base44.entities.Subscription.filter({ performer_id: performerId, status: "active" }),
      ]);
      setTotalCoins(gifts.reduce((sum, g) => sum + (g.amount || 0), 0));
      setSubscriberCount(subs.length);
    }
    load();
  }, [performerId]);

  // Real-time: subscribe to new gifts
  useEffect(() => {
    if (!performerId) return;
    const unsub = base44.entities.Gift.subscribe((event) => {
      if (event.data?.to_performer_id !== performerId) return;
      if (event.type === "create") {
        setTotalCoins(prev => prev + (event.data.amount || 0));
        setLastGift(event.data);
        setPulse(true);
        setTimeout(() => setPulse(false), 1200);
      }
    });
    return unsub;
  }, [performerId]);

  // Real-time: subscribe to subscription changes
  useEffect(() => {
    if (!performerId) return;
    const unsub = base44.entities.Subscription.subscribe((event) => {
      if (event.data?.performer_id !== performerId) return;
      if (event.type === "create" && event.data.status === "active") {
        setSubscriberCount(prev => prev + 1);
      } else if (event.type === "update") {
        // Re-fetch on status change
        base44.entities.Subscription.filter({ performer_id: performerId, status: "active" })
          .then(subs => setSubscriberCount(subs.length));
      } else if (event.type === "delete") {
        setSubscriberCount(prev => Math.max(0, prev - 1));
      }
    });
    return unsub;
  }, [performerId]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">

      {/* Coins Earned */}
      <Card className={`relative overflow-hidden bg-gradient-to-br from-yellow-500/15 to-orange-500/10 border-yellow-500/30 p-6 transition-all duration-300 ${pulse ? "border-yellow-400 shadow-[0_0_30px_rgba(234,179,8,0.3)]" : ""}`}>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wifi className="w-3 h-3 text-green-400 animate-pulse" />
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Live · Coins Earned</p>
            </div>
            <p className="text-4xl font-black mt-2">
              <AnimatedNumber value={totalCoins} />
            </p>
            <p className="text-xs text-yellow-500/70 mt-1">from all virtual gifts</p>
          </div>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${pulse ? "bg-yellow-400/30 scale-110" : "bg-yellow-500/20"}`}>
            <Coins className="w-7 h-7 text-yellow-400" />
          </div>
        </div>

        {/* Last gift notification */}
        <AnimatePresence>
          {lastGift && pulse && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center gap-2 text-xs text-yellow-300 bg-yellow-500/10 rounded-lg px-3 py-2"
            >
              <TrendingUp className="w-3 h-3" />
              <span>+{lastGift.amount} coins from <strong>{lastGift.from_user_name}</strong></span>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Subscriber Count */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-purple-500/15 to-pink-500/10 border-purple-500/30 p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wifi className="w-3 h-3 text-green-400 animate-pulse" />
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Live · Active Subscribers</p>
            </div>
            <p className="text-4xl font-black mt-2">
              <AnimatedNumber value={subscriberCount} />
            </p>
            <p className="text-xs text-purple-400/70 mt-1">paying subscribers right now</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center flex-shrink-0">
            <Users className="w-7 h-7 text-purple-400" />
          </div>
        </div>
      </Card>

    </div>
  );
}