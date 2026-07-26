import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Gift } from "lucide-react";
import { format } from "date-fns";

const GIFT_EMOJI = {
  rose: "🌹", heart: "❤️", diamond: "💎", crown: "👑", star: "⭐", rocket: "🚀",
  panther_cat: "🐱", panther_ring: "💍", panther_jet: "✈️", panther_car: "🏎️",
  panther_yacht: "🛥️", panther_castle: "🏰",
};

const GIFT_COLORS = {
  rose:            "from-pink-500/20 to-rose-500/10 border-pink-500/30 text-pink-400",
  heart:           "from-blue-500/20 to-pink-500/10 border-red-500/30 text-red-400",
  diamond:         "from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-400",
  crown:           "from-yellow-500/20 to-orange-500/10 border-yellow-500/30 text-yellow-400",
  star:            "from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-400",
  rocket:          "from-purple-500/20 to-indigo-500/10 border-purple-500/30 text-purple-400",
  panther_cat:     "from-gray-500/20 to-zinc-500/10 border-gray-400/30 text-gray-300",
  panther_ring:    "from-yellow-400/20 to-amber-500/10 border-yellow-400/30 text-yellow-300",
  panther_jet:     "from-sky-500/20 to-indigo-500/10 border-blue-400/30 text-blue-300",
  panther_car:     "from-blue-500/20 to-rose-500/10 border-red-400/30 text-red-300",
  panther_yacht:   "from-teal-500/20 to-blue-500/10 border-cyan-400/30 text-cyan-200",
  panther_castle:  "from-fuchsia-500/20 to-indigo-500/10 border-fuchsia-400/30 text-fuchsia-300",
};

export default function GiftHistory() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: gifts = [], isLoading } = useQuery({
    queryKey: ["all-gifts-sent", currentUser?.id],
    queryFn: () => base44.entities.Gift.filter({ from_user_id: currentUser.id }, "-created_date"),
    enabled: !!currentUser,
  });

  // Aggregate stats
  const totalCoins = gifts.reduce((sum, g) => sum + (g.amount || 0), 0);
  const giftCounts = gifts.reduce((acc, g) => {
    acc[g.gift_type] = (acc[g.gift_type] || 0) + 1;
    return acc;
  }, {});
  const topGift = Object.entries(giftCounts).sort((a, b) => b[1] - a[1])[0];

  // Unique performers gifted
  const uniquePerformers = [...new Map(gifts.map(g => [g.to_performer_id, g.to_performer_name])).entries()];

  if (!currentUser) return null;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <Link to={createPageUrl("FanDashboard")}>
            <Button variant="ghost" className="mb-4 text-pink-400 hover:text-pink-300 pl-0">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
              <Gift className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Gift History</h1>
              <p className="text-gray-400">All virtual gifts you've sent to performers</p>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        {gifts.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-black/40 border-yellow-500/20 p-4 text-center">
              <p className="text-3xl font-bold text-yellow-400">{gifts.length}</p>
              <p className="text-sm text-gray-400 mt-1">Total Gifts Sent</p>
            </Card>
            <Card className="bg-black/40 border-orange-500/20 p-4 text-center">
              <p className="text-3xl font-bold text-orange-400">{totalCoins.toLocaleString()}</p>
              <p className="text-sm text-gray-400 mt-1">Coins Spent</p>
            </Card>
            <Card className="bg-black/40 border-pink-500/20 p-4 text-center col-span-2 md:col-span-1">
              <p className="text-3xl font-bold text-pink-400">{uniquePerformers.length}</p>
              <p className="text-sm text-gray-400 mt-1">Performers Supported</p>
            </Card>
          </div>
        )}

        {/* Gifts List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-yellow-500/30 border-t-yellow-500 rounded-full animate-spin" />
          </div>
        ) : gifts.length === 0 ? (
          <Card className="bg-black/40 border-white/10 p-12 text-center">
            <Gift className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Gifts Sent Yet</h3>
            <p className="text-gray-400 mb-6">Send gifts to your favorite performers during their shows</p>
            <Link to={createPageUrl("Browse")}>
              <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                Browse Performers
              </Button>
            </Link>
          </Card>
        ) : (
          <Card className="bg-black/40 border-white/10 divide-y divide-white/5">
            {gifts.map((gift) => {
              const colorClass = GIFT_COLORS[gift.gift_type] || "from-gray-500/20 to-gray-500/10 border-gray-500/30 text-gray-400";
              return (
                <div key={gift.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/5 transition-colors">
                  {/* Gift icon */}
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br flex items-center justify-center flex-shrink-0 border ${colorClass}`}>
                    <span className="text-2xl">{GIFT_EMOJI[gift.gift_type] || "🎁"}</span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">
                      Sent a <span className="capitalize font-semibold">{gift.gift_type}</span> to{" "}
                      <Link
                        to={createPageUrl(`PerformerProfile?id=${gift.to_performer_id}`)}
                        className="text-pink-400 hover:underline"
                      >
                        {gift.to_performer_name}
                      </Link>
                    </p>
                    {gift.message && (
                      <p className="text-gray-500 text-xs mt-0.5 truncate">"{gift.message}"</p>
                    )}
                    <p className="text-gray-600 text-xs mt-0.5">
                      {format(new Date(gift.created_date), "MMM d, yyyy · h:mm a")}
                    </p>
                  </div>

                  {/* Amount badge */}
                  <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 flex-shrink-0">
                    −{gift.amount} coins
                  </Badge>
                </div>
              );
            })}
          </Card>
        )}
      </div>
    </div>
  );
}