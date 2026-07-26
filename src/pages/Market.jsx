import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { TrendingUp, TrendingDown, Coins, ArrowLeft, Activity, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import TokenTicker from "@/components/token/TokenTicker";
import { TOKENS } from "@/components/token/tokenConfig";
import { useTokenData, useMarketOverview, fmtPrice, fmtCompactUsd } from "@/components/token/useMarketData";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FadeIn from "@/components/ui/FadeIn";
import TokenomicsCharts from "@/components/token/TokenomicsCharts";
import ContractAddresses from "@/components/token/ContractAddresses";

function MarketRow({ coin, index }) {
  const isUp = (coin.price_change_percentage_24h ?? 0) >= 0;
  return (
    <div className="grid grid-cols-[2rem_1fr_auto_auto] md:grid-cols-[2rem_1.5fr_1fr_1fr_1fr] items-center gap-3 px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors">
      <span className="text-gray-500 text-sm font-mono">{index + 1}</span>
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={coin.image}
          alt={coin.name}
          className="w-7 h-7 rounded-full flex-shrink-0"
          loading="lazy"
        />
        <div className="min-w-0">
          <p className="text-white text-sm font-bold truncate">{coin.name}</p>
          <p className="text-gray-500 text-xs uppercase">{coin.symbol}</p>
        </div>
      </div>
      <span className="text-white font-mono text-sm text-right">
        {fmtPrice(coin.current_price)}
      </span>
      <span
        className={`flex items-center gap-1 justify-end text-xs font-bold px-2 py-1 rounded-full ${
          isUp ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
        }`}
      >
        {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {isUp ? "+" : ""}{(coin.price_change_percentage_24h ?? 0).toFixed(2)}%
      </span>
      <span className="text-gray-300 text-sm text-right hidden md:block">
        {fmtCompactUsd(coin.market_cap)}
      </span>
    </div>
  );
}

function MarketStatsHeader({ markets }) {
  const totalMarketCap = markets.reduce((sum, c) => sum + (c.market_cap || 0), 0);
  const totalVolume = markets.reduce((sum, c) => sum + (c.total_volume || 0), 0);
  const gainers = markets.filter((c) => (c.price_change_percentage_24h ?? 0) > 0).length;
  const losers = markets.filter((c) => (c.price_change_percentage_24h ?? 0) < 0).length;

  const stats = [
    { label: "Total Market Cap (Top 20)", value: fmtCompactUsd(totalMarketCap) },
    { label: "24h Volume", value: fmtCompactUsd(totalVolume) },
    { label: "Gainers", value: gainers, tone: "green" },
    { label: "Losers", value: losers, tone: "red" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
      {stats.map((s) => (
        <Card key={s.label} className="bg-[#0a0a0a] border-white/10 p-4">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">{s.label}</p>
          <p
            className={`text-lg md:text-2xl font-black ${
              s.tone === "green" ? "text-green-400" : s.tone === "red" ? "text-red-400" : "text-white"
            }`}
          >
            {s.value}
          </p>
        </Card>
      ))}
    </div>
  );
}

export default function Market() {
  const { markets, loading } = useMarketOverview();

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {/* PWN token strip at the top */}
      <TokenTicker />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <FadeIn className="mb-8">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                <Activity className="w-7 h-7 text-yellow-400" />
                Today's Market
              </h1>
              <p className="text-gray-400 mt-1">
                Live PWN token prices and today's top crypto market overview.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link to={createPageUrl("Tokenomics")}>
                <Button variant="outline" className="border-yellow-500/40 text-yellow-400 hover:bg-yellow-500/10">
                  <Coins className="w-4 h-4 mr-2" /> Tokenomics
                </Button>
              </Link>
              <Link to={createPageUrl("Home")}>
                <Button variant="outline" className="border-white/20 text-gray-300 hover:bg-white/10">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Home
                </Button>
              </Link>
            </div>
          </div>
        </FadeIn>

        {/* PWN Token Spotlight */}
        <FadeIn className="mb-10">
          <h2 className="text-xl font-black text-white uppercase tracking-tight mb-4 flex items-center gap-2">
            <Coins className="w-5 h-5 text-yellow-400" />
            PWN Token
          </h2>
          <PwnTokenSpotlight />
        </FadeIn>

        {/* Tokenomics Charts */}
        <div className="mb-10">
          <TokenomicsCharts />
        </div>

        {/* Contract Addresses */}
        <div className="mb-10">
          <ContractAddresses />
        </div>

        {/* Market Overview */}
        <FadeIn>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-white uppercase tracking-tight">
              Top Crypto by Market Cap
            </h2>
            <span className="text-xs text-gray-500 uppercase tracking-widest">Powered by CoinGecko</span>
          </div>

          <MarketStatsHeader markets={markets} />

          <Card className="bg-[#0a0a0a] border-white/10 overflow-hidden">
            {/* Column headers (desktop) */}
            <div className="hidden md:grid grid-cols-[2rem_1.5fr_1fr_1fr_1fr] gap-3 px-4 py-3 border-b border-white/10 text-[10px] text-gray-500 uppercase tracking-widest">
              <span>#</span>
              <span>Name</span>
              <span className="text-right">Price</span>
              <span className="text-right">24h</span>
              <span className="text-right">Market Cap</span>
            </div>

            {loading && markets.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <div className="w-8 h-8 border-2 border-yellow-500/40 border-t-yellow-400 rounded-full animate-spin mx-auto mb-3" />
                Loading market data…
              </div>
            ) : markets.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                Unable to load market data right now. Please try again later.
              </div>
            ) : (
              <div>
                {markets.map((coin, i) => (
                  <MarketRow key={coin.id} coin={coin} index={i} />
                ))}
              </div>
            )}
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}

function PwnTokenSpotlight() {
  const t1 = useTokenData(TOKENS[0].contractAddress);
  const isUp = t1.data.change24h >= 0;

  return (
    <Card className="bg-gradient-to-br from-yellow-500/10 via-orange-500/5 to-transparent border-yellow-500/30 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
            <Coins className="w-7 h-7 text-black" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">Official Platform Currency</p>
            <h3 className="text-2xl font-black text-white">PWN Token</h3>
            <p className="text-gray-400 text-sm mt-1">
 Panther World Network — used for tipping, coins, and exclusive content.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">Price</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white font-mono">{fmtPrice(t1.data.price)}</span>
              <span
                className={`flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-full ${
                  isUp ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                }`}
              >
                {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {isUp ? "+" : ""}{t1.data.change24h.toFixed(2)}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Volume", value: fmtCompactUsd(t1.data.volume) },
              { label: "Mkt Cap", value: fmtCompactUsd(t1.data.marketCap) },
              { label: "Liquidity", value: fmtCompactUsd(t1.data.liquidity) },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">{s.label}</p>
                <p className="text-sm font-bold text-white">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <a href={TOKENS[0].mintMeUrl} target="_blank" rel="noopener noreferrer">
              <Button className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold uppercase tracking-wide w-full">
                Get Tokens
              </Button>
            </a>
            {TOKENS[0].explorerUrl && (
              <a href={TOKENS[0].explorerUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-blue-500/40 text-blue-400 hover:bg-blue-500/10 w-full font-bold uppercase tracking-wide">
                  <ShieldCheck className="w-4 h-4 mr-1.5" /> Verify Contract
                </Button>
              </a>
            )}
            {t1.data.pairUrl && (
              <a href={t1.data.pairUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-yellow-500/40 text-yellow-400 hover:bg-yellow-500/10 w-full">
                  DexScreener
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}