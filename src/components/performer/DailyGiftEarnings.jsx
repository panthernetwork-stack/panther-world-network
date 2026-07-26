import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Gift } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { format, subDays, startOfDay } from "date-fns";

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: "#1F2937", border: "none", borderRadius: "8px" },
  labelStyle: { color: "#F3F4F6" },
};

export default function DailyGiftEarnings({ performerId }) {
  const { data: gifts = [] } = useQuery({
    queryKey: ["daily-gifts", performerId],
    queryFn: () => base44.entities.Gift.filter({ to_performer_id: performerId }),
    enabled: !!performerId,
  });

  // Build last-14-days buckets
  const today = startOfDay(new Date());
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = subDays(today, 13 - i);
    return { date, label: format(date, "MMM d"), earnings: 0 };
  });

  gifts.forEach((gift) => {
    const giftDay = startOfDay(new Date(gift.created_date));
    const bucket = days.find((d) => d.date.getTime() === giftDay.getTime());
    if (bucket) bucket.earnings += gift.amount || 0;
  });

  const chartData = days.map(({ label, earnings }) => ({ label, earnings }));
  const totalLast14 = chartData.reduce((s, d) => s + d.earnings, 0);

  return (
    <Card className="bg-black/40 border-yellow-500/20 p-6 mb-12">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Gift className="w-5 h-5 text-yellow-400" />
          Daily Gift Earnings — Last 14 Days
        </h3>
        <span className="text-yellow-400 font-bold text-lg">${totalLast14.toLocaleString()}</span>
      </div>
      {totalLast14 === 0 ? (
        <div className="flex items-center justify-center h-[220px] text-gray-500 text-sm">
          No gift earnings yet in the last 14 days
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="label" stroke="#9CA3AF" tick={{ fontSize: 11 }} interval={1} />
            <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
            <Tooltip {...TOOLTIP_STYLE} formatter={(v) => [`$${v}`, "Earnings"]} />
            <Bar dataKey="earnings" fill="#F59E0B" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}