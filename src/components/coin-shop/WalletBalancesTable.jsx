import React from "react";
import { Wallet } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EXCHANGE_RATES, CURRENCIES } from "./exchangeRates";

export default function WalletBalancesTable({ wallet }) {
  const coins = wallet?.coins || 0;
  const usdValue = coins * EXCHANGE_RATES.COINS.USD;

  return (
    <Card className="bg-card border-white/10 p-6">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
          <Wallet className="w-4 h-4 text-emerald-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Your Wallet Balances</h2>
          <p className="text-xs text-gray-500">Holdings expressed across all ecosystem currencies</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-2.5 px-3 text-xs uppercase tracking-wider text-gray-500 font-medium">Asset</th>
              <th className="text-right py-2.5 px-3 text-xs uppercase tracking-wider text-gray-500 font-medium">Balance</th>
              <th className="text-right py-2.5 px-3 text-xs uppercase tracking-wider text-gray-500 font-medium hidden sm:table-cell">USD Value</th>
            </tr>
          </thead>
          <tbody>
            {CURRENCIES.map((c) => {
              const balance = c.code === "COINS" ? coins : coins * EXCHANGE_RATES.COINS[c.code];
              return (
                <tr key={c.code} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{c.icon}</span>
                      <div>
                        <p className={`font-medium ${c.accent}`}>{c.code}</p>
                        <p className="text-xs text-gray-600">{c.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-white tabular-nums">
                    {balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3 text-right text-gray-400 tabular-nums hidden sm:table-cell">
                    ${usdValue.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between flex-wrap gap-2">
        <p className="text-xs text-gray-600">
          Token balances are derived from your platform coin balance at current exchange rates.
        </p>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-gray-500">Total Portfolio:</span>
          <span className="text-emerald-400 font-bold text-lg tabular-nums">${usdValue.toFixed(2)}</span>
        </div>
      </div>
    </Card>
  );
}