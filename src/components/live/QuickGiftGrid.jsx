import React from "react";
import { Gift as GiftIcon, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const QUICK_GIFTS = [
  { gift_type: "rose", label: "Rose", amount: 5, emoji: "🌹", gradient: "from-pink-500 to-rose-500", glow: "shadow-pink-500/40" },
  { gift_type: "star", label: "Star", amount: 15, emoji: "⭐", gradient: "from-yellow-400 to-amber-500", glow: "shadow-yellow-500/40" },
  { gift_type: "heart", label: "Heart", amount: 30, emoji: "❤️", gradient: "from-red-500 to-pink-600", glow: "shadow-red-500/40" },
  { gift_type: "diamond", label: "Diamond", amount: 100, emoji: "💎", gradient: "from-cyan-400 to-blue-500", glow: "shadow-cyan-500/40" },
  { gift_type: "crown", label: "Crown", amount: 250, emoji: "👑", gradient: "from-amber-400 to-yellow-600", glow: "shadow-amber-500/40" },
  { gift_type: "rocket", label: "Rocket", amount: 500, emoji: "🚀", gradient: "from-orange-500 to-red-600", glow: "shadow-orange-500/40" },
];

export default function QuickGiftGrid({ wallet, onSendGift, isPending, isLoggedIn }) {
  const handleQuickGift = (gift) => {
    if (!isLoggedIn) {
      toast.error("Please sign in to send gifts");
      return;
    }
    if ((wallet?.coins || 0) < gift.amount) {
      toast.error(`Not enough coins for ${gift.label}. Visit the Coin Shop!`);
      return;
    }
    onSendGift(gift);
  };

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
      {QUICK_GIFTS.map((gift) => {
        const affordable = (wallet?.coins || 0) >= gift.amount;
        return (
          <button
            key={gift.gift_type}
            onClick={() => handleQuickGift(gift)}
            disabled={isPending || !affordable}
            className={`group relative flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-200 ${
              affordable && !isPending
                ? "border-white/10 bg-card hover:border-white/30 hover:bg-white/5 cursor-pointer active:scale-95"
                : "border-white/5 bg-card/50 opacity-50 cursor-not-allowed"
            }`}
          >
            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br ${gift.gradient} flex items-center justify-center text-xl sm:text-2xl shadow-lg ${gift.glow} group-hover:scale-110 transition-transform`}>
              {gift.emoji}
            </div>
            <span className="text-xs font-semibold text-white">{gift.label}</span>
            <span className="flex items-center gap-0.5 text-[10px] text-amber-400 font-bold">
              <Coins className="w-2.5 h-2.5" />
              {gift.amount}
            </span>
          </button>
        );
      })}
    </div>
  );
}