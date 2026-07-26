import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { TrendingUp, TrendingDown, Coins, ExternalLink, RefreshCw, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useTokenData, fmtPrice, fmtUsd } from "@/components/token/useMarketData";
import { TOKENS } from "@/components/token/tokenConfig";

export { TOKENS };

function TokenCard({ token, data, loading, lastUpdated, refresh }) {
  const hasContract = !!token.contractAddress;
  const isUp = data.change24h >= 0;
  const borderColor = token.border;
  const iconGradient = token.gradient;
  const glow = token.glow;
  const statBorder = token.border;

  return (
    <div className={`bg-[#080808] border-b-2 ${borderColor}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap items-center justify-between gap-4">

          {/* Identity + Price */}
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${iconGradient} shadow-lg ${glow} flex items-center justify-center flex-shrink-0`}>
              <Coins className="w-4 h-4 text-black" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest leading-none mb-0.5">
                {token.role}
              </span>
              <span className="text-white font-black text-sm">{token.symbol}</span>
            </div>
            {!hasContract ? (
              <span className="text-orange-400 text-xs font-bold ml-2 px-2 py-1 rounded-full bg-orange-500/20">
                Coming Soon
              </span>
            ) : loading && !lastUpdated ? (
              <span className="text-gray-500 text-sm animate-pulse ml-2">Loading…</span>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                <span className="text-2xl font-black text-white font-mono">{fmtPrice(data.price)}</span>
                <span className={`flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-full ${isUp ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                  {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {isUp ? "+" : ""}{data.change24h.toFixed(2)}%
                </span>
              </div>
            )}
          </div>

          {/* Stats */}
          {hasContract ? (
            <div className={`flex items-stretch divide-x border rounded-lg overflow-hidden text-center ${statBorder} divide-white/10`}>
              {[
                { label: "24h Volume", value: fmtUsd(data.volume) },
                { label: "Market Cap", value: fmtUsd(data.marketCap) },
                { label: "Liquidity", value: fmtUsd(data.liquidity), green: true },
              ].map(({ label, value, green }) => (
                <div key={label} className="flex flex-col justify-center px-4 py-2">
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">{label}</p>
                  <p className={`text-sm font-bold ${green ? "text-green-400" : "text-white"}`}>{value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-4 px-4 py-2 border rounded-lg border-white/10 bg-white/5">
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">Total Supply</p>
                <p className="text-sm font-bold text-white">{token.totalSupply}</p>
              </div>
            </div>
          )}

          {/* Links */}
          <div className="flex items-center gap-2 flex-wrap">
            {data.pairUrl && (
              <a href={data.pairUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 border border-blue-500/30 hover:border-blue-400 px-3 py-1.5 rounded transition-colors">
                DexScreener <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <a href={token.mintMeUrl} target="_blank" rel="noopener noreferrer"
              className={`flex items-center gap-1 text-xs border px-3 py-1.5 rounded transition-colors ${token.text} border-white/20 hover:bg-white/10`}>
              MintMe.com <ExternalLink className="w-3 h-3" />
            </a>
            {token.mintClubUrl && (
              <a href={token.mintClubUrl} target="_blank" rel="noopener noreferrer"
                className={`flex items-center gap-1 text-xs border px-3 py-1.5 rounded transition-colors ${token.text} border-white/20 hover:bg-white/10`}>
                Mint.club <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {hasContract && (
              <button onClick={refresh} disabled={loading}
                className="p-1.5 text-gray-500 hover:text-white transition-colors" title="Refresh">
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            )}
            {lastUpdated && (
              <span className="text-[10px] text-gray-600 hidden lg:block">
                {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TokenTicker() {
  const token1 = useTokenData(TOKENS[0].contractAddress);

  // Scrolling ticker items for all tokens
  const tickerItems = [...Array(4)].flatMap((_, i) =>
    TOKENS.map((token) => {
      const data = token.contractAddress ? token1.data : { price: 0, change24h: 0, volume: 0 };
      const isUp = data.change24h >= 0;
      const priceStr = token.contractAddress ? fmtPrice(data.price) : "TBA";
      const changeStr = token.contractAddress ? `${isUp ? "▲" : "▼"} ${Math.abs(data.change24h).toFixed(2)}%` : "Soon";
      return (
        <span key={`${token.symbol}-${i}`} className="inline-flex items-center gap-3 px-6">
          <span className={`${token.text} font-bold tracking-wider`}>{token.symbol}</span>
          <span className="text-white font-mono">{priceStr}</span>
          <span className={`font-semibold ${token.contractAddress ? (isUp ? "text-green-400" : "text-red-400") : "text-gray-500"}`}>
            {changeStr}
          </span>
          {token.contractAddress && (
            <>
              <span className="text-gray-600">|</span>
              <span className="text-gray-400">Vol {fmtUsd(data.volume)}</span>
            </>
          )}
          <span className="text-gray-700 mx-4">◆</span>
        </span>
      );
    })
  );

  return (
    <div>
      {/* Scrolling Ticker Strip — always visible, slim */}
      <div className="overflow-hidden bg-gradient-to-r from-yellow-500/10 via-orange-500/5 to-yellow-500/10 py-2 border-b border-yellow-500/20 bg-[#080808]">
        <motion.div
          className="flex whitespace-nowrap text-xs"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          style={{ width: "200%" }}
        >
          <div className="flex">{tickerItems}</div>
          <div className="flex">{tickerItems}</div>
        </motion.div>
      </div>

      {/* Detailed token cards — desktop only */}
      <div className="hidden md:block">
        {TOKENS.map((token, i) => {
          if (!token.contractAddress) {
            return (
              <TokenCard
                key={token.symbol}
                token={token}
                data={{ price: 0, change24h: 0, volume: 0, marketCap: 0, liquidity: 0, pairUrl: null }}
                loading={false}
                lastUpdated={null}
                refresh={() => {}}
              />
            );
          }
          return (
            <TokenCard
              key={token.symbol}
              token={token}
              {...token1}
            />
          );
        })}
      </div>

      {/* Mobile link to the full Market page */}
      <div className="md:hidden bg-[#080808] border-b border-yellow-500/20 py-2 px-4">
        <Link
          to={createPageUrl("Market")}
          className="flex items-center justify-center gap-2 text-yellow-400 hover:text-yellow-300 text-sm font-bold uppercase tracking-wide"
        >
          View Full Market <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}