import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Coins, Sparkles, Flame, Crown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const GIFTS = [
  { type: 'rose',     emoji: '🌹', name: 'Rose',    amount: 1,   gradient: 'from-rose-500 via-blue-500 to-blue-700',       glow: 'shadow-rose-500/60',     ring: 'ring-rose-400',     bg: 'bg-rose-500/10' },
  { type: 'heart',    emoji: '❤️', name: 'Heart',   amount: 5,   gradient: 'from-pink-500 via-rose-500 to-rose-700',     glow: 'shadow-pink-500/60',     ring: 'ring-pink-400',     bg: 'bg-pink-500/10' },
  { type: 'diamond',  emoji: '💎', name: 'Diamond', amount: 10,  gradient: 'from-cyan-400 via-sky-500 to-blue-700',      glow: 'shadow-cyan-500/60',     ring: 'ring-cyan-400',     bg: 'bg-cyan-500/10' },
  { type: 'crown',    emoji: '👑', name: 'Crown',   amount: 25,  gradient: 'from-amber-400 via-yellow-500 to-orange-600', glow: 'shadow-amber-500/60',    ring: 'ring-amber-400',    bg: 'bg-amber-500/10' },
  { type: 'star',     emoji: '⭐', name: 'Star',    amount: 50,  gradient: 'from-violet-500 via-purple-600 to-purple-800',glow: 'shadow-violet-500/60',   ring: 'ring-violet-400',   bg: 'bg-violet-500/10' },
  { type: 'rocket',   emoji: '🚀', name: 'Rocket',  amount: 100, gradient: 'from-orange-500 via-blue-500 to-red-800',     glow: 'shadow-orange-500/60',   ring: 'ring-orange-400',   bg: 'bg-orange-500/10' },
];

const PREMIUM_GIFTS = [
  { type: 'panther_cat',     emoji: '🐱', name: 'Panther Cat',     amount: 2000,  gradient: 'from-slate-600 via-gray-700 to-zinc-900',      glow: 'shadow-gray-500/60',      ring: 'ring-gray-300',      bg: 'bg-gray-500/10' },
  { type: 'panther_ring',    emoji: '💍', name: 'Panther Ring',    amount: 5000,  gradient: 'from-yellow-300 via-amber-400 to-yellow-600',  glow: 'shadow-yellow-400/70',   ring: 'ring-yellow-300',   bg: 'bg-yellow-400/10' },
  { type: 'panther_jet',     emoji: '✈️', name: 'Panther Jet',     amount: 8000,  gradient: 'from-sky-400 via-blue-500 to-indigo-700',     glow: 'shadow-blue-500/70',     ring: 'ring-blue-300',     bg: 'bg-blue-500/10' },
  { type: 'panther_car',     emoji: '🏎️', name: 'Panther Car',     amount: 12000, gradient: 'from-blue-500 via-rose-600 to-red-800',        glow: 'shadow-blue-500/70',      ring: 'ring-red-300',      bg: 'bg-red-500/10' },
  { type: 'panther_yacht',   emoji: '🛥️', name: 'Panther Yacht',   amount: 20000, gradient: 'from-teal-400 via-cyan-500 to-blue-700',      glow: 'shadow-cyan-400/70',     ring: 'ring-cyan-200',     bg: 'bg-cyan-400/10' },
  { type: 'panther_castle',  emoji: '🏰', name: 'Panther Castle',  amount: 30000, gradient: 'from-fuchsia-500 via-purple-600 to-indigo-800',glow: 'shadow-fuchsia-500/80',  ring: 'ring-fuchsia-300',  bg: 'bg-fuchsia-500/10' },
];

const QUANTITIES = [1, 10, 99, 520, 1314];

function GiftCard({ gift, isSelected, onSelect, index, isPremium }) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04 }}
      whileTap={{ scale: 0.93 }}
      whileHover={{ scale: isSelected ? 1.05 : 1.02 }}
      onClick={() => onSelect(gift)}
      className={`relative rounded-2xl p-4 border-2 transition-all duration-200 ${
        isSelected
          ? `border-white/70 bg-gradient-to-br ${gift.gradient} ${gift.glow} shadow-xl ring-2 ${gift.ring}`
          : `border-white/10 ${gift.bg} hover:border-white/30`
      }`}
    >
      {/* Selected checkmark */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg z-10"
          >
            <svg className="w-3.5 h-3.5 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium crown badge */}
      {isPremium && !isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-yellow-400 to-amber-600 rounded-full flex items-center justify-center shadow-lg z-10">
          <Crown className="w-3 h-3 text-white" />
        </div>
      )}

      {/* Emoji with floating animation when selected */}
      <div className="flex justify-center mb-3">
        <motion.div
          animate={isSelected ? { y: [0, -6, 0], rotate: [0, 5, -5, 0] } : { y: 0, rotate: 0 }}
          transition={isSelected ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : {}}
          className={`text-5xl sm:text-6xl ${isSelected ? 'drop-shadow-2xl' : 'opacity-80'}`}
        >
          {gift.emoji}
        </motion.div>
      </div>

      {/* Name */}
      <p className={`text-center font-bold text-sm mb-1 ${isSelected ? 'text-white' : 'text-gray-300'}`}>
        {gift.name}
      </p>

      {/* Price tag */}
      <div className="flex items-center justify-center gap-1">
        <Coins className={`w-3.5 h-3.5 ${isSelected ? 'text-yellow-300' : 'text-gray-500'}`} />
        <span className={`text-sm font-bold tabular-nums ${isSelected ? 'text-yellow-300' : 'text-gray-400'}`}>
          {gift.amount.toLocaleString()}
        </span>
      </div>

      {/* Glow ring when selected */}
      {isSelected && (
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          animate={{ boxShadow: `0 0 20px 2px rgba(236, 72, 153, 0.3)` }}
        />
      )}
    </motion.button>
  );
}

export default function GiftSelector({ onClose, onSendGift, walletCoins }) {
  const [selectedGift, setSelectedGift] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const totalCost = selectedGift ? selectedGift.amount * quantity : 0;
  const canAfford = walletCoins !== undefined ? walletCoins >= totalCost : true;

  const handleSend = () => {
    if (selectedGift && canAfford) {
      onSendGift({ ...selectedGift, amount: totalCost, quantity });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 350, damping: 30 }}
        className="bg-gradient-to-b from-[#1a0e2e] via-[#130820] to-[#0a0410] border-t-2 sm:border-2 border-pink-500/30 rounded-t-3xl sm:rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl shadow-pink-500/20 max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="relative flex items-center justify-between px-5 py-4 bg-gradient-to-r from-fuchsia-900/30 via-purple-900/30 to-pink-900/30 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-pink-400" />
            <h2 className="text-xl font-bold text-white">Send a Gift</h2>
          </div>
          <div className="flex items-center gap-3">
            {walletCoins !== undefined && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30">
                <Coins className="w-4 h-4 text-yellow-400" />
                <span className="text-yellow-300 font-bold text-sm tabular-nums">{walletCoins.toLocaleString()}</span>
              </div>
            )}
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Gift Grid — scrollable */}
        <div className="overflow-y-auto p-5 flex-1">
          {/* Standard Gifts */}
          <div className="grid grid-cols-3 gap-4">
            {GIFTS.map((gift, idx) => (
              <GiftCard
                key={gift.type}
                gift={gift}
                index={idx}
                isSelected={selectedGift?.type === gift.type}
                onSelect={setSelectedGift}
                isPremium={false}
              />
            ))}
          </div>

          {/* Premium Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-yellow-500/40 to-yellow-500/40" />
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500/20 to-amber-600/20 border border-yellow-500/30">
              <Crown className="w-3.5 h-3.5 text-yellow-400" />
              <span className="text-yellow-400 font-bold text-xs uppercase tracking-wider">Premium Gifts</span>
            </div>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-yellow-500/40 to-yellow-500/40" />
          </div>

          {/* Premium Gifts */}
          <div className="grid grid-cols-3 gap-4">
            {PREMIUM_GIFTS.map((gift, idx) => (
              <GiftCard
                key={gift.type}
                gift={gift}
                index={idx}
                isSelected={selectedGift?.type === gift.type}
                onSelect={setSelectedGift}
                isPremium={true}
              />
            ))}
          </div>
        </div>

        {/* Quantity Selector */}
        <AnimatePresence>
          {selectedGift && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-5 pb-4 overflow-hidden flex-shrink-0"
            >
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2.5">Quantity</p>
              <div className="flex gap-2 flex-wrap">
                {QUANTITIES.map((qty) => (
                  <button
                    key={qty}
                    onClick={() => setQuantity(qty)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                      quantity === qty
                        ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-lg shadow-pink-500/40 scale-105'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {qty}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer / Send Bar */}
        <div className="flex items-center justify-between px-5 py-4 bg-black/40 border-t border-white/10 flex-shrink-0">
          <div>
            {selectedGift ? (
              <p className="text-sm text-gray-400">
                <span className="text-white font-bold">{quantity}</span> × {selectedGift.name}
                <span className="ml-2 text-yellow-400 font-bold tabular-nums">{totalCost.toLocaleString()} coins</span>
              </p>
            ) : (
              <p className="text-sm text-gray-500">Select a gift to send</p>
            )}
            {selectedGift && !canAfford && (
              <p className="text-xs text-red-400 mt-0.5">Not enough coins</p>
            )}
          </div>
          <Button
            onClick={handleSend}
            disabled={!selectedGift || !canAfford}
            className="bg-gradient-to-r from-pink-500 via-rose-500 to-blue-600 hover:from-pink-600 hover:via-rose-600 hover:to-blue-700 text-white font-bold px-6 shadow-lg shadow-pink-500/30 disabled:opacity-40 disabled:shadow-none transition-all"
          >
            <Sparkles className="w-4 h-4 mr-1.5" />
            Send
          </Button>
        </div>
      </motion.div>
    </div>
  );
}