import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { ArrowLeft, Coins, Link2, Flame, Crown, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FadeIn from "@/components/ui/FadeIn";
import AllocationChart from "@/components/token/AllocationChart";
import { TOKENS, ECOSYSTEM_MECHANICS } from "@/components/token/tokenConfig";

const MECHANIC_ICONS = { Link2, Flame, Crown };

function TokenSection({ token, index }) {
  return (
    <FadeIn>
      <Card className={`bg-gradient-to-br ${token.bgTint} ${token.border} border-2 p-6 md:p-8`}>
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: Identity + Chart */}
          <div className="lg:w-1/2">
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${token.gradient} shadow-lg ${token.glow} flex items-center justify-center flex-shrink-0`}>
                <Coins className="w-7 h-7 text-black" />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">{token.role}</p>
                <h3 className="text-2xl font-black text-white">{token.symbol}</h3>
                <p className="text-gray-400 text-sm">{token.name}</p>
              </div>
            </div>
            <p className="text-gray-300 text-sm mb-6">{token.tagline}</p>

            <div className="flex items-center gap-6 mb-4">
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">Total Supply</p>
                <p className="text-lg font-black text-white">{token.totalSupply}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">Status</p>
                <p className={`text-sm font-bold ${token.contractAddress ? "text-green-400" : "text-orange-400"}`}>
                  {token.contractAddress ? "Live" : "Coming Soon"}
                </p>
              </div>
            </div>

            <AllocationChart allocations={token.allocations} accentColor={token.accentColor} />
          </div>

          {/* Right: Allocation breakdown + Utilities */}
          <div className="lg:w-1/2 flex flex-col gap-6">
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Token Allocation</h4>
              <div className="space-y-2">
                {token.allocations.map((a) => (
                  <div key={a.label} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: a.color }} />
                    <span className="text-sm text-gray-300 flex-1">{a.label}</span>
                    <span className="text-sm font-bold text-white font-mono">{a.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Utility</h4>
              <div className="grid gap-2">
                {token.utilities.map((u) => (
                  <div key={u} className="flex items-start gap-2">
                    <Check className={`w-4 h-4 ${token.text} flex-shrink-0 mt-0.5`} />
                    <span className="text-sm text-gray-300">{u}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-auto">
              {token.contractAddress ? (
                <>
                  <a href={token.mintMeUrl} target="_blank" rel="noopener noreferrer">
                    <Button className={`bg-gradient-to-r ${token.gradient} text-black font-bold uppercase tracking-wide`}>
                      Get {token.symbol}
                    </Button>
                  </a>
                  <Link to={createPageUrl("Market")}>
                    <Button variant="outline" className={`border-white/20 text-gray-300 hover:bg-white/10`}>
                      View Market
                    </Button>
                  </Link>
                </>
              ) : (
                <div className={`px-4 py-2 rounded-md ${token.border} border bg-white/5 text-sm ${token.text} font-bold uppercase tracking-wide`}>
                  Launching Soon
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>
    </FadeIn>
  );
}

export default function Tokenomics() {
  const totalSupply = TOKENS.reduce((sum, t) => sum + parseInt(t.totalSupply.replace(/,/g, "")), 0);

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <FadeIn className="mb-8">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                <Coins className="w-7 h-7 text-yellow-400" />
                Tokenomics
              </h1>
              <p className="text-gray-400 mt-1">
                The three-token ecosystem powering the Panther World Network.
              </p>
            </div>
            <Link to={createPageUrl("Home")}>
              <Button variant="outline" className="border-white/20 text-gray-300 hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 mr-2" /> Home
              </Button>
            </Link>
          </div>
        </FadeIn>

        {/* Ecosystem Overview Stats */}
        <FadeIn className="mb-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card className="bg-[#0a0a0a] border-white/10 p-4">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Total Tokens</p>
              <p className="text-lg md:text-2xl font-black text-white">3</p>
            </Card>
            <Card className="bg-[#0a0a0a] border-white/10 p-4">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Combined Supply</p>
              <p className="text-lg md:text-2xl font-black text-white">{(totalSupply / 1e9).toFixed(2)}B</p>
            </Card>
            <Card className="bg-[#0a0a0a] border-white/10 p-4">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Live</p>
              <p className="text-lg md:text-2xl font-black text-green-400">{TOKENS.filter((t) => t.contractAddress).length}</p>
            </Card>
            <Card className="bg-[#0a0a0a] border-white/10 p-4">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Coming Soon</p>
              <p className="text-lg md:text-2xl font-black text-orange-400">{TOKENS.filter((t) => !t.contractAddress).length}</p>
            </Card>
          </div>
        </FadeIn>

        {/* Token Sections */}
        <div className="space-y-8 mb-12">
          {TOKENS.map((token, i) => (
            <TokenSection key={token.symbol} token={token} index={i} />
          ))}
        </div>

        {/* Ecosystem Mechanics */}
        <FadeIn>
          <h2 className="text-xl font-black text-white uppercase tracking-tight mb-4">Ecosystem Mechanics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ECOSYSTEM_MECHANICS.map((m) => {
              const Icon = MECHANIC_ICONS[m.icon] || Coins;
              return (
                <Card key={m.title} className="bg-[#0a0a0a] border-white/10 p-6">
                  <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-yellow-400" />
                  </div>
                  <h3 className="text-white font-bold mb-2">{m.title}</h3>
                  <p className="text-sm text-gray-400">{m.description}</p>
                </Card>
              );
            })}
          </div>
        </FadeIn>

        {/* CTA */}
        <FadeIn className="mt-12">
          <Card className="bg-gradient-to-r from-yellow-500/10 via-orange-500/5 to-transparent border-yellow-500/30 p-8 text-center">
            <h3 className="text-2xl font-black text-white mb-2">Ready to Trade?</h3>
            <p className="text-gray-400 mb-6">View live prices and market data for the PWN token.</p>
            <Link to={createPageUrl("Market")}>
              <Button className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold uppercase tracking-wide">
                View Live Market
              </Button>
            </Link>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}