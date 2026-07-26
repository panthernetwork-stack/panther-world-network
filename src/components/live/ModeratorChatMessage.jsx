import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, EyeOff, Mic, Ban } from "lucide-react";
import { motion } from "framer-motion";
import ReportButton from "./ReportButton";

const GIFT_EMOJI = { rose: "🌹", heart: "❤️", diamond: "💎", crown: "👑", star: "⭐", rocket: "🚀" };
const GIFT_COLORS = {
  rose:    "from-pink-600/20 to-rose-700/10 border-pink-500/40",
  heart:   "from-blue-600/20 to-pink-700/10 border-red-500/40",
  diamond: "from-cyan-600/20 to-blue-700/10 border-cyan-500/40",
  crown:   "from-yellow-500/20 to-amber-600/10 border-yellow-500/40",
  star:    "from-purple-600/20 to-violet-700/10 border-purple-500/40",
  rocket:  "from-orange-500/20 to-blue-600/10 border-orange-500/40",
};

export default function ModeratorChatMessage({ msg, currentUser, showId, isPerformer, performerId }) {
  const [hidden, setHidden] = useState(false);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.ChatMessage.delete(msg.id),
    onSuccess: () => queryClient.invalidateQueries(["chat-messages", showId]),
  });

  const muteMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.BannedUser.create({
        user_id: msg.user_id,
        user_name: msg.user_name,
        banned_by: currentUser.id,
        reason: "Muted during live show",
        ban_type: "temporary",
        is_active: true,
        banned_until: new Date(Date.now() + 60 * 60 * 1000).toISOString() // 1 hour
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["chat-messages", showId]);
      alert(`${msg.user_name} has been muted for 1 hour`);
    },
  });

  const blockMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.BannedUser.create({
        user_id: msg.user_id,
        user_name: msg.user_name,
        banned_by: currentUser.id,
        reason: "Blocked during live show",
        ban_type: "permanent",
        is_active: true
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["chat-messages", showId]);
      alert(`${msg.user_name} has been blocked`);
    },
  });

  if (hidden) return null;

  const isGift = msg.message_type === "gift";
  const giftType = isGift ? Object.keys(GIFT_EMOJI).find(k => msg.message?.includes(k)) : null;
  const giftColors = giftType ? GIFT_COLORS[giftType] : GIFT_COLORS.star;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: isGift ? 0.88 : 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={isGift
        ? { type: "spring", stiffness: 350, damping: 20 }
        : { duration: 0.18 }
      }
      className="flex gap-2 group relative hover:bg-white/5 rounded-lg px-2 py-1 -mx-2"
    >
      <img
        src={msg.user_image || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"}
        alt={msg.user_name}
        className={`w-8 h-8 rounded-full object-cover flex-shrink-0 ${isGift ? "ring-2 ring-yellow-400/70" : ""}`}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={`text-sm font-semibold ${isGift ? "text-yellow-300" : "text-pink-400"}`}>{msg.user_name}</p>
        </div>

        {isGift ? (
          <motion.div
            className={`mt-1 flex items-center gap-2 px-3 py-2 rounded-xl border bg-gradient-to-r ${giftColors} backdrop-blur-sm`}
            animate={{ boxShadow: ["0 0 0px rgba(250,204,21,0)", "0 0 14px rgba(250,204,21,0.35)", "0 0 0px rgba(250,204,21,0)"] }}
            transition={{ duration: 1.8, repeat: 2 }}
          >
            <motion.span
              className="text-2xl"
              animate={{ rotate: [0, -12, 12, -8, 8, 0], scale: [1, 1.3, 1] }}
              transition={{ duration: 0.7 }}
            >
              {GIFT_EMOJI[giftType] || "🎁"}
            </motion.span>
            <p className="text-sm text-white font-medium break-words">{msg.message}</p>
          </motion.div>
        ) : (
          <p className="text-sm text-white break-words">{msg.message}</p>
        )}
      </div>

      {/* Hover actions for all users on others' messages */}
      {currentUser?.id !== msg.user_id && (
        <div className="hidden group-hover:flex items-center gap-1 flex-shrink-0">
          {/* Report button — visible to all fans */}
          <ReportButton
            reportedUserId={msg.user_id}
            reportedUserName={msg.user_name}
            showId={showId}
            messageId={msg.id}
          />

          {/* Performer/admin moderation controls */}
          {isPerformer && (
            <>
              <button
                onClick={() => setHidden(true)}
                title="Hide message"
                className="p-1 rounded text-gray-500 hover:text-yellow-400 hover:bg-yellow-400/10 transition-colors"
              >
                <EyeOff className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => muteMutation.mutate()}
                disabled={muteMutation.isPending}
                title="Mute user for 1 hour"
                className="p-1 rounded text-gray-500 hover:text-orange-400 hover:bg-orange-400/10 transition-colors disabled:opacity-40"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => blockMutation.mutate()}
                disabled={blockMutation.isPending}
                title="Permanently block user"
                className="p-1 rounded text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-40"
              >
                <Ban className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => deleteMutation.mutate()}
                title="Delete message"
                disabled={deleteMutation.isPending}
                className="p-1 rounded text-gray-500 hover:text-red-500 hover:bg-red-400/10 transition-colors disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
}