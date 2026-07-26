import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const GIFT_EMOJI = {
  rose: "🌹", heart: "❤️", diamond: "💎", crown: "👑", star: "⭐", rocket: "🚀",
  panther_cat: "🐱", panther_ring: "💍", panther_jet: "✈️", panther_car: "🏎️",
  panther_yacht: "🛥️", panther_castle: "🏰",
};
const GIFT_COLORS = {
  rose:            "from-pink-600/90 to-rose-700/90 border-pink-400",
  heart:           "from-blue-600/90 to-pink-700/90 border-red-400",
  diamond:         "from-cyan-600/90 to-blue-700/90 border-cyan-400",
  crown:           "from-yellow-500/90 to-amber-600/90 border-yellow-400",
  star:            "from-purple-600/90 to-violet-700/90 border-purple-400",
  rocket:          "from-orange-500/90 to-blue-600/90 border-orange-400",
  panther_cat:     "from-gray-600/90 to-zinc-700/90 border-gray-300",
  panther_ring:    "from-yellow-400/90 to-amber-600/90 border-yellow-300",
  panther_jet:     "from-sky-500/90 to-indigo-700/90 border-blue-300",
  panther_car:     "from-blue-500/90 to-red-800/90 border-red-300",
  panther_yacht:   "from-teal-500/90 to-blue-700/90 border-cyan-200",
  panther_castle:  "from-fuchsia-600/90 to-indigo-800/90 border-fuchsia-300",
};

/**
 * GiftNotification
 * Props:
 *   notification: { id, from_user_name, gift_type, amount } | null
 *   onDismiss: () => void
 */
export default function GiftNotification({ notification, onDismiss }) {
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [notification, onDismiss]);

  const colors = notification ? GIFT_COLORS[notification.gift_type] || GIFT_COLORS.star : "";

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          key={notification.id}
          initial={{ opacity: 0, y: -60, scale: 0.7 }}
          animate={{ 
            opacity: 1, 
            y: 0, 
            scale: 1,
            transition: { type: "spring", stiffness: 400, damping: 20 }
          }}
          exit={{ opacity: 0, y: -40, scale: 0.8 }}
          transition={{ duration: 0.5 }}
          className={`absolute top-3 left-3 right-3 z-20 flex items-center gap-3 px-4 py-3 rounded-2xl border bg-gradient-to-r backdrop-blur-md shadow-2xl ${colors}`}
        >
          {/* Animated emoji with bounce */}
          <motion.span
            className="text-4xl flex-shrink-0"
            animate={{ 
              rotate: [0, -12, 12, -10, 10, 0],
              scale: [1, 1.4, 1.2, 1.35, 1.15, 1],
              y: [0, -8, -4, -6, -2, 0]
            }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            {GIFT_EMOJI[notification.gift_type] || "🎁"}
          </motion.span>

          <div className="flex-1 min-w-0">
            <motion.p 
              className="text-white font-bold text-sm leading-tight truncate"
              animate={{ x: [0, 2, -2, 0] }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              {notification.from_user_name}
            </motion.p>
            <p className="text-white/80 text-xs">
              sent a <span className="font-semibold capitalize">{notification.gift_type}</span>
              {" "}· <span className="text-yellow-300 font-bold">{notification.amount} coins</span>
            </p>
          </div>

          {/* Shimmer ring with enhanced animation */}
          <motion.div
            className="w-8 h-8 rounded-full border-2 border-white/40 flex items-center justify-center flex-shrink-0"
            animate={{ 
              scale: [1, 1.4, 1.2, 1],
              opacity: [0.6, 1, 0.8, 0.6]
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 1.2,
              times: [0, 0.25, 0.5, 1]
            }}
          >
            <motion.span 
              className="text-white text-xs font-bold"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, linear: true }}
            >
              🎉
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}