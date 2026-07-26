import React, { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { TrendingUp, Users } from "lucide-react";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { subDays, format, isSameDay } from "date-fns";

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: "#111827", border: "1px solid rgba(236,72,153,0.2)", borderRadius: "10px" },
  labelStyle: { color: "#F3F4F6", fontWeight: 600 },
  itemStyle: { color: "#D1D5DB" },
};

function buildLast30Days(gifts, follows) {
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i);
    return {
      label: format(date, "MMM d"),
      date,
      earnings: 0,
      newFans: 0,
    };
  });

  gifts.forEach((g) => {
    const gDate = new Date(g.created_date);
    const bucket = days.find((d) => isSameDay(d.date, gDate));
    if (bucket) bucket.earnings += g.amount;
  });

  follows.forEach((f) => {
    const fDate = new Date(f.created_date);
    const bucket = days.find((d) => isSameDay(d.date, fDate));
    if (bucket) bucket.newFans += 1;
  });

  // Keep only every 3rd label to avoid crowding
  return days.map((d, i) => ({ ...d, label: i % 3 === 0 ? d.label : "" }));
}

export default function PerformanceChart({ gifts, follows }) {
  const data = useMemo(() => buildLast30Days(gifts, follows), [gifts, follows]);

  const totalEarnings = data.reduce((s, d) => s + d.earnings, 0);
  const totalNewFans = data.reduce((s, d) => s + d.newFans, 0);

  return (
    <Card className="bg-black/40 border-pink-500/20 p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-pink-400" />
            Performance — Last 30 Days
          </h3>
          <p className="text-sm text-gray-400 mt-1">Daily earnings and new fan growth</p>
        </div>
        <div className="flex gap-6">
          <div className="text-right">
            <p className="text-xs text-gray-400">Total Earnings</p>
            <p className="text-2xl font-bold text-green-400">${totalEarnings.toFixed(0)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">New Fans</p>
            <p className="text-2xl font-bold text-blue-400 flex items-center gap-1 justify-end">
              <Users className="w-4 h-4" />
              {totalNewFans}
            </p>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
          <XAxis dataKey="label" stroke="#4B5563" tick={{ fontSize: 11, fill: "#9CA3AF" }} />
          <YAxis
            yAxisId="earnings"
            stroke="#4B5563"
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            tickFormatter={(v) => `$${v}`}
            width={48}
          />
          <YAxis
            yAxisId="fans"
            orientation="right"
            stroke="#4B5563"
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            width={32}
            allowDecimals={false}
          />
          <Tooltip
            {...TOOLTIP_STYLE}
            formatter={(value, name) =>
              name === "earnings" ? [`$${value.toFixed(2)}`, "Earnings"] : [value, "New Fans"]
            }
          />
          <Legend
            wrapperStyle={{ color: "#9CA3AF", fontSize: 12, paddingTop: 12 }}
            formatter={(v) => (v === "earnings" ? "Daily Earnings" : "New Fans")}
          />
          <Bar
            yAxisId="earnings"
            dataKey="earnings"
            fill="#10B981"
            fillOpacity={0.7}
            radius={[3, 3, 0, 0]}
            maxBarSize={18}
          />
          <Line
            yAxisId="fans"
            type="monotone"
            dataKey="newFans"
            stroke="#60A5FA"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: "#60A5FA" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  );
}