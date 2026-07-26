import React from "react";
import { ArrowLeftRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EXCHANGE_RATES, CURRENCIES } from "./exchangeRates";

export default function CurrencyExchangeDashboard() {
  return (
    <Card className="bg-card border-white/10 p-6">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
          <ArrowLeftRight className="w-4 h-4 text-blue-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Currency Exchange</h2>
          <p className="text-xs text-gray-500">Conversion rates across the PWN ecosystem</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="py-2.5 px-3 text-left text-xs uppercase tracking-wider text-gray-500 font-medium"></th>
              {CURRENCIES.map((c) => (
                <th key={c.code} className="py-2.5 px-3 text-center text-xs uppercase tracking-wider text-gray-500 font-medium">
                  {c.code}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CURRENCIES.map((from) => (
              <tr key={from.code} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-3 px-3">
                  <span className={`font-bold ${from.accent}`}>{from.icon} {from.code}</span>
                </td>
                {CURRENCIES.map((to) => (
                  <td key={to.code} className="py-3 px-3 text-center font-mono text-white tabular-nums">
                    {from.code === to.code ? (
                      <span className="text-gray-700">—</span>
                    ) : (
                      EXCHANGE_RATES[from.code][to.code].toLocaleString(undefined, { maximumFractionDigits: 4 })
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-600 mt-4">
        Rates are illustrative and updated periodically. On-chain rates may vary based on liquidity pool conditions.
      </p>
    </Card>
  );
}