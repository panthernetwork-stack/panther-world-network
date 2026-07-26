import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { PieChart, Pie, Cell as PieCell } from "recharts";
import FadeIn from "@/components/ui/FadeIn";
import { Card } from "@/components/ui/card";
import { TOKENS } from "@/components/token/tokenConfig";
import { PieChart as PieIcon, BarChart3 } from "lucide-react";

function fmtCompact(numStr) {
  const n = parseInt(numStr.replace(/,/g, ""));
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(0) + "M";
  return n.toLocaleString();
}

const tooltipStyle = {
  background: "#0a0a0a",
  borderRadius: "8px",
  fontSize: "12px",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.1)",
};

export default function TokenomicsCharts() {
  // Bar chart data: total supply per token
  const supplyData = TOKENS.map((t) => ({
    name: t.symbol,
    supply: parseInt(t.totalSupply.replace(/,/g, "")),
    color: t.accentColor,
  }));

  return (
    <FadeIn>
      <div className="flex items-center gap-2 mb-4">
        <PieIcon className="w-5 h-5 text-yellow-400" />
        <h2 className="text-xl font-black text-white uppercase tracking-tight">
          Tokenomics Distribution
        </h2>
      </div>

      {/* Supply comparison bar chart */}
      <Card className="bg-[#0a0a0a] border-white/10 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-gray-400" />
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest">
            Total Supply Comparison
          </h3>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={supplyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="name"
              tick={{ fill: "#9ca3af", fontSize: 13, fontWeight: 700 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v) => fmtCompact(v.toString())}
              tick={{ fill: "#6b7280", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={50}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => [fmtCompact(v.toString()) + " tokens", "Total Supply"]}
              cursor={{ fill: "rgba(255,255,255,0.05)" }}
            />
            <Bar dataKey="supply" radius={[6, 6, 0, 0]} maxBarSize={120}>
              {supplyData.map((entry, i) => (
                <Cell key={`bar-${i}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Allocation pie charts — one per token */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TOKENS.map((token) => {
          const data = token.allocations.map((a) => ({
            name: a.label,
            value: a.percentage,
            color: a.color,
          }));
          return (
            <Card
              key={token.symbol}
              className={`bg-gradient-to-br ${token.bgTint} ${token.border} border-2 p-5`}
            >
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${token.gradient} flex items-center justify-center flex-shrink-0`}
                >
                  <PieIcon className="w-4 h-4 text-black" />
                </div>
                <div>
                  <p className={`font-black text-white text-sm`}>{token.symbol}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">{token.role}</p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={62}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {data.map((entry, i) => (
                      <PieCell key={`pie-${token.symbol}-${i}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v) => [`${v}%`, "Allocation"]}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-1.5 mt-2">
                {token.allocations.map((a) => (
                  <div key={a.label} className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ background: a.color }}
                    />
                    <span className="text-[11px] text-gray-300 flex-1 truncate">{a.label}</span>
                    <span className="text-[11px] font-bold text-white font-mono">{a.percentage}%</span>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </FadeIn>
  );
}