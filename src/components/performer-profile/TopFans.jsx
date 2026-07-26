import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

const GIFT_EMOJIS = { rose: "🌹", heart: "❤️", diamond: "💎", crown: "👑", star: "⭐", rocket: "🚀" };

const RANK_STYLES = [
  "from-yellow-500/30 to-yellow-500/5 border-yellow-500/40 text-yellow-400",
  "from-slate-400/30 to-slate-400/5 border-slate-400/40 text-slate-300",
  "from-orange-600/30 to-orange-600/5 border-orange-600/40 text-orange-400",
];

// Badge tiers based on total coins spent
const SPEND_TIERS = [
  { min: 1000, label: "Legend",    emoji: "👑", className: "bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold" },
  { min: 500,  label: "Diamond",   emoji: "💎", className: "bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-bold" },
  { min: 200,  label: "Gold",      emoji: "🌟", className: "bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-bold" },
  { min: 100,  label: "Silver",    emoji: "🥈", className: "bg-gradient-to-r from-slate-300 to-slate-400 text-black font-bold" },
  { min: 50,   label: "Bronze",    emoji: "🥉", className: "bg-gradient-to-r from-orange-700 to-orange-800 text-white font-bold" },
  { min: 1,    label: "Supporter", emoji: "❤️", className: "bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold" },
];

function getSpendBadge(total) {
  for (const tier of SPEND_TIERS) {
    if (total >= tier.min) return tier;
  }
  return null;
}

export default function TopFans({ performerId }) {
  const { data: gifts = [] } = useQuery({
    queryKey: ["performer-gifts", performerId],
    queryFn: () => base44.entities.Gift.filter({ to_performer_id: performerId }),
    enabled: !!performerId,
  });

  const { data: wallets = [] } = useQuery({
    queryKey: ["all-wallets"],
    queryFn: () => base44.entities.Wallet.list(),
    enabled: !!performerId,
  });

  // Aggregate gifts by sender
  const fanMap = {};
  gifts.forEach((g) => {
    if (!fanMap[g.from_user_id]) {
      fanMap[g.from_user_id] = { id: g.from_user_id, name: g.from_user_name, total: 0, gifts: {} };
    }
    fanMap[g.from_user_id].total += g.amount;
    fanMap[g.from_user_id].gifts[g.gift_type] = (fanMap[g.from_user_id].gifts[g.gift_type] || 0) + 1;
  });

  // Build wallet lookup by user_id for total_spent
  const walletByUser = {};
  wallets.forEach(w => { walletByUser[w.user_id] = w; });

  const topFans = Object.values(fanMap)
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  if (topFans.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <Trophy className="w-6 h-6 text-yellow-400" />
        Top Fans
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {topFans.map((fan, i) => {
          const rankStyle = RANK_STYLES[i] || "from-white/10 to-white/5 border-white/10 text-gray-400";
          const topGiftType = Object.entries(fan.gifts).sort((a, b) => b[1] - a[1])[0]?.[0];
          const totalSpent = walletByUser[fan.id]?.total_spent || fan.total;
          const badge = getSpendBadge(totalSpent);

          return (
            <Card
              key={fan.id}
              className={`bg-gradient-to-br border p-4 flex items-center gap-4 ${rankStyle}`}
            >
              {/* Rank */}
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                i === 0 ? "bg-yellow-500 text-black" :
                i === 1 ? "bg-slate-400 text-black" :
                i === 2 ? "bg-orange-600 text-white" :
                "bg-white/10 text-white"
              }`}>
                #{i + 1}
              </div>

              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                {fan.name?.[0]?.toUpperCase() || "?"}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <p className="text-white font-semibold truncate">{fan.name}</p>
                  {badge && (
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${badge.className}`}>
                      {badge.emoji} {badge.label}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400">
                  {topGiftType && <span className="mr-1">{GIFT_EMOJIS[topGiftType]}</span>}
                  ${fan.total.toLocaleString()} in gifts
                  {walletByUser[fan.id] && (
                    <span className="ml-2 text-gray-500">· {totalSpent.toLocaleString()} coins spent</span>
                  )}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Badge Legend */}
      <div className="mt-6 flex flex-wrap gap-2 items-center">
        <span className="text-xs text-gray-500 mr-1">Badge tiers:</span>
        {SPEND_TIERS.map(tier => (
          <span key={tier.label} className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${tier.className}`}>
            {tier.emoji} {tier.label} ({tier.min}+ coins)
          </span>
        ))}
      </div>
    </div>
  );
}