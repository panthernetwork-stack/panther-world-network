import React, { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Coins } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { subDays, format, isSameDay } from "date-fns";

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: "#111827", border: "1px solid rgba(234,179,8,0.3)", borderRadius: "10px" },
  labelStyle: { color: "#F3F4F6", fontWeight: 600 },
  itemStyle: { color: "#FDE68A" },
};

export default function CoinsEarnedChart({ gifts }) {
  const { data, total } = useMemo(() => {
    const days = Array.from({ length: 30 }, (_, i) => {
      const date = subDays(new Date(), 29 - i);
      return { label: format(date, "MMM d"), date, coins: 0 };
    });

    gifts.forEach((g) => {
      const bucket = days.find((d) => isSameDay(d.date, new Date(g.created_date)));
      if (bucket) bucket.coins += g.amount;
    });

    const total = days.reduce((s, d) => s + d.coins, 0);
    const cleaned = days.map((d, i) => ({ ...d, label: i % 3 === 0 ? d.label : "" }));
    return { data: cleaned, total };
  }, [gifts]);

  return (
    <Card className="bg-black/40 border-yellow-500/20 p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <Coins className="w-5 h-5 text-yellow-400" />
            Coins Earned — Last 30 Days
          </h3>
          <p className="text-sm text-gray-400 mt-1">Daily coin earnings from gifts</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Total Coins</p>
          <p className="text-2xl font-bold text-yellow-400">{total.toLocaleString()}</p>
        </div>
      </div>

      {total === 0 ? (
        <div className="h-[260px] flex items-center justify-center text-gray-500 text-sm">
          No coin earnings in the last 30 days.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="coinsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EAB308" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#EAB308" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
            <XAxis dataKey="label" stroke="#4B5563" tick={{ fontSize: 11, fill: "#9CA3AF" }} />
            <YAxis stroke="#4B5563" tick={{ fontSize: 11, fill: "#9CA3AF" }} width={40} allowDecimals={false} />
            <Tooltip
              {...TOOLTIP_STYLE}
              formatter={(value) => [value.toLocaleString(), "Coins"]}
            />
            <Area
              type="monotone"
              dataKey="coins"
              stroke="#EAB308"
              strokeWidth={2.5}
              fill="url(#coinsGrad)"
              dot={false}
              activeDot={{ r: 5, fill: "#EAB308" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}