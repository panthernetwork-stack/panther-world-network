import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ExternalLink, Sparkles, Crown, Rocket, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TOKENS } from "@/components/token/tokenConfig";

const MINT_CLUB_TIERS = [
  {
    id: "starter",
    name: "Starter",
    pwnAmount: 1000,
    usdValue: 50,
    perks: ["Basic governance voting rights", "Entry-level staking access", "Standard transaction limit"],
    accent: "from-blue-500 to-cyan-500",
    border: "border-blue-500/30",
    glow: "shadow-blue-500/20",
    badge: null,
  },
  {
    id: "pro",
    name: "Pro",
    pwnAmount: 5000,
    usdValue: 250,
    perks: ["Boosted voting power (2x)", "Silver staking tier", "5% PWR earning boost", "Priority support"],
    accent: "from-yellow-400 to-orange-500",
    border: "border-yellow-500/40",
    glow: "shadow-yellow-500/20",
    badge: "Most Popular",
  },
  {
    id: "whale",
    name: "Whale",
    pwnAmount: 25000,
    usdValue: 1250,
    perks: ["Maximum voting power (5x)", "Gold staking tier", "10% PWR earning boost", "VIP badge & recognition", "Exclusive airdrop access"],
    accent: "from-purple-500 to-pink-500",
    border: "border-purple-500/40",
    glow: "shadow-purple-500/20",
    badge: "Best Value",
  },
];

export default function MintClubPackages() {
  const navigate = useNavigate();
  const [selectedTier, setSelectedTier] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const mintClubUrl = TOKENS[0].mintClubUrl;

  useEffect(() => {
    if (!showSuccess) return;
    const timer = setTimeout(() => navigate("/Browse"), 2800);
    return () => clearTimeout(timer);
  }, [showSuccess, navigate]);

  const handleSelect = (tier) => {
    setSelectedTier(tier.id);
    window.open(mintClubUrl, "_blank", "noopener,noreferrer");
    setTimeout(() => setShowSuccess(true), 800);
  };

  if (showSuccess) {
    return (
      <Card className="bg-card border-emerald-500/30 p-10 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center">
            <Check className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Purchase Initiated!</h3>
            <p className="text-gray-400 text-sm mt-1">
              You've been redirected to Mint Club to complete your PWN token purchase.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Redirecting to Browse…
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-white">Buy PWN via Mint Club</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Purchase native PWN tokens through Mint Club's decentralized bonding curve
          </p>
        </div>
        <a href={mintClubUrl} target="_blank" rel="noopener noreferrer">
          <Button variant="outline" size="sm" className="border-white/20 text-gray-300 hover:bg-white/10">
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Mint Club
          </Button>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MINT_CLUB_TIERS.map((tier) => (
          <Card
            key={tier.id}
            className={`relative bg-card border-2 ${tier.border} p-6 flex flex-col transition-all duration-200 hover:shadow-lg ${tier.glow}`}
          >
            {tier.badge && (
              <span className={`absolute -top-2.5 left-1/2 -translate-x-1/2 bg-gradient-to-r ${tier.accent} text-black text-xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap`}>
                {tier.badge}
              </span>
            )}

            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tier.accent} flex items-center justify-center mb-4`}>
              {tier.id === "starter" && <Rocket className="w-6 h-6 text-black" />}
              {tier.id === "pro" && <Sparkles className="w-6 h-6 text-black" />}
              {tier.id === "whale" && <Crown className="w-6 h-6 text-black" />}
            </div>

            <h3 className="text-lg font-bold text-white">{tier.name}</h3>
            <p className="text-xs text-gray-500 mb-4">{tier.pwnAmount.toLocaleString()} PWN Tokens</p>

            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-3xl font-bold text-white tabular-nums">${tier.usdValue}</span>
              <span className="text-xs text-gray-500">USD</span>
            </div>
            <p className="text-xs text-gray-600 mb-5">via Mint Club bonding curve</p>

            <ul className="space-y-2 mb-6 flex-1">
              {tier.perks.map((perk, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                  <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <Button
              onClick={() => handleSelect(tier)}
              disabled={selectedTier !== null}
              className={`w-full bg-gradient-to-r ${tier.accent} hover:opacity-90 text-black font-bold uppercase tracking-wide`}
            >
              {selectedTier === tier.id ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing…
                </>
              ) : (
                <>
                  <ExternalLink className="w-4 h-4 mr-2" /> Buy on Mint Club
                </>
              )}
            </Button>
          </Card>
        ))}
      </div>

      <p className="text-xs text-gray-600 mt-4 text-center">
        PWN token purchases are processed on-chain through Mint Club. Always verify the contract address before transacting.
      </p>
    </div>
  );
}