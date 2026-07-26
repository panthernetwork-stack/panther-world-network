import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { format, subDays, startOfDay } from "date-fns";

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: "#1F2937", border: "none", borderRadius: "8px" },
  labelStyle: { color: "#F3F4F6" },
};

export default function MonthlyEarningsSummary({ performerId }) {
  const { data: gifts = [] } = useQuery({
    queryKey: ["monthly-gifts", performerId],
    queryFn: () => base44.entities.Gift.filter({ to_performer_id: performerId }),
    enabled: !!performerId,
  });

  // Build last-30-days buckets
  const today = startOfDay(new Date());
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(today, 29 - i);
    return { date, label: format(date, "MMM d"), earnings: 0 };
  });

  gifts.forEach((gift) => {
    const giftDay = startOfDay(new Date(gift.created_date));
    const bucket = days.find((d) => d.date.getTime() === giftDay.getTime());
    if (bucket) bucket.earnings += gift.amount || 0;
  });

  const chartData = days.map(({ label, earnings }) => ({ label, earnings }));
  const totalMonth = chartData.reduce((s, d) => s + d.earnings, 0);
  const maxEarnings = Math.max(...chartData.map((d) => d.earnings), 1);

  return (
    <Card className="bg-black/40 border-pink-500/20 p-6 mb-12">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-pink-400" />
          Monthly Earnings Summary
        </h3>
        <div className="text-right">
          <p className="text-2xl font-bold text-pink-400">${totalMonth.toLocaleString()}</p>
          <p className="text-xs text-gray-500">last 30 days</p>
        </div>
      </div>

      {totalMonth === 0 ? (
        <div className="flex items-center justify-center h-[240px] text-gray-500 text-sm">
          No earnings recorded in the last 30 days
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="label"
              stroke="#9CA3AF"
              tick={{ fontSize: 10 }}
              interval={4}
            />
            <YAxis stroke="#9CA3AF" tick={{ fontSize: 11 }} />
            <Tooltip
              {...TOOLTIP_STYLE}
              formatter={(v) => [`$${v}`, "Earnings"]}
            />
            <Bar dataKey="earnings" radius={[3, 3, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.earnings === maxEarnings && entry.earnings > 0 ? "#EC4899" : "#9333EA"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}