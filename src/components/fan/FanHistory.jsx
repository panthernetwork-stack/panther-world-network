import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gift, Video, History } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

const GIFT_EMOJI = { rose: "🌹", heart: "❤️", diamond: "💎", crown: "👑", star: "⭐", rocket: "🚀" };

export default function FanHistory({ userId }) {
  const { data: gifts = [] } = useQuery({
    queryKey: ["fan-gifts", userId],
    queryFn: () => base44.entities.Gift.filter({ from_user_id: userId }, "-created_date", 20),
    enabled: !!userId,
  });

  const { data: watchedShows = [] } = useQuery({
    queryKey: ["fan-watched", userId],
    queryFn: () => base44.entities.ChatMessage.filter({ user_id: userId }, "-created_date", 50),
    enabled: !!userId,
  });

  // Deduplicate shows by show_id
  const uniqueShows = Array.from(
    new Map(watchedShows.map((m) => [m.show_id, m])).values()
  ).slice(0, 10);

  // Merge and sort by date
  const items = [
    ...gifts.map((g) => ({ type: "gift", date: new Date(g.created_date), data: g })),
    ...uniqueShows.map((m) => ({ type: "show", date: new Date(m.created_date), data: m })),
  ].sort((a, b) => b.date - a.date).slice(0, 25);

  return (
    <section className="mb-12">
      <div className="flex items-center gap-2 mb-6">
        <History className="w-6 h-6 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">My History</h2>
      </div>

      <Card className="bg-black/40 border-white/10 divide-y divide-white/5">
        {items.length === 0 && (
          <div className="py-12 text-center text-gray-500">No activity yet.</div>
        )}
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4 hover:bg-white/5 transition-colors">
            {/* Icon */}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              item.type === "gift" ? "bg-yellow-500/20" : "bg-blue-500/20"
            }`}>
              {item.type === "gift"
                ? <span className="text-xl">{GIFT_EMOJI[item.data.gift_type] || "🎁"}</span>
                : <Video className="w-5 h-5 text-blue-400" />
              }
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              {item.type === "gift" ? (
                <>
                  <p className="text-white text-sm font-medium">
                    Sent a {item.data.gift_type} to{" "}
                    <span className="text-pink-400">{item.data.to_performer_name}</span>
                  </p>
                  {item.data.message && (
                    <p className="text-gray-500 text-xs truncate">"{item.data.message}"</p>
                  )}
                </>
              ) : (
                <p className="text-white text-sm font-medium">
                  Watched a show by{" "}
                  <Link
                    to={createPageUrl(`LiveShow?id=${item.data.show_id}`)}
                    className="text-blue-400 hover:underline"
                  >
                    {item.data.user_name !== item.data.from_user_name ? "performer" : item.data.user_name}
                  </Link>
                </p>
              )}
              <p className="text-gray-600 text-xs mt-0.5">
                {format(item.date, "MMM d, yyyy · h:mm a")}
              </p>
            </div>

            {/* Badge */}
            {item.type === "gift" && (
              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 flex-shrink-0">
                −{item.data.amount} coins
              </Badge>
            )}
            {item.type === "show" && (
              <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 flex-shrink-0">
                Watched
              </Badge>
            )}
          </div>
        ))}
      </Card>
    </section>
  );
}