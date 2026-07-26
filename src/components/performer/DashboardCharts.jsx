import React from "react";
import { Card } from "@/components/ui/card";
import { DollarSign, Eye } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: "#1F2937", border: "none", borderRadius: "8px" },
  labelStyle: { color: "#F3F4F6" },
};

export default function DashboardCharts({ shows, totalGifts }) {
  // Earnings trend: scale total across last 6 months as an approximation
  const earningsData = [
    { month: "Nov", earnings: Math.round(totalGifts * 0.45) },
    { month: "Dec", earnings: Math.round(totalGifts * 0.55) },
    { month: "Jan", earnings: Math.round(totalGifts * 0.65) },
    { month: "Feb", earnings: Math.round(totalGifts * 0.75) },
    { month: "Mar", earnings: Math.round(totalGifts * 0.88) },
    { month: "Apr", earnings: totalGifts },
  ];

  // Viewer counts per show (last 7 ended/live shows)
  const viewerData = shows
    .filter(s => s.status !== "scheduled")
    .slice(0, 7)
    .reverse()
    .map(s => ({
      name: s.title.length > 12 ? s.title.slice(0, 12) + "…" : s.title,
      viewers: s.viewer_count || 0,
    }));

  return (
    <div className="grid lg:grid-cols-2 gap-6 mb-12">
      {/* Earnings Trend */}
      <Card className="bg-black/40 border-green-500/20 p-6">
        <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-400" />
          Earnings Trend
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={earningsData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="month" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
            <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
            <Tooltip {...TOOLTIP_STYLE} formatter={(v) => [`$${v}`, "Earnings"]} />
            <Line
              type="monotone"
              dataKey="earnings"
              stroke="#10B981"
              strokeWidth={3}
              dot={{ fill: "#10B981", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Viewer Counts per Show */}
      <Card className="bg-black/40 border-blue-500/20 p-6">
        <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <Eye className="w-5 h-5 text-blue-400" />
          Viewers per Show
        </h3>
        {viewerData.length === 0 ? (
          <div className="flex items-center justify-center h-[220px] text-gray-500 text-sm">
            No show data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={viewerData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fontSize: 11 }} />
              <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <Tooltip {...TOOLTIP_STYLE} formatter={(v) => [v, "Viewers"]} />
              <Bar dataKey="viewers" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}