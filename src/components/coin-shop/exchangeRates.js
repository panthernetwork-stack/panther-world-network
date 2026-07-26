export const EXCHANGE_RATES = {
  COINS: { USD: 0.01, PWN: 0.2, PWR: 0.5, PFP: 1 },
  PWN: { USD: 0.05, COINS: 5, PWR: 2.5, PFP: 5 },
  PWR: { USD: 0.02, COINS: 2, PWN: 0.4, PFP: 2 },
  PFP: { USD: 0.01, COINS: 1, PWN: 0.2, PWR: 0.5 },
};

export const CURRENCIES = [
  { code: "PWN", name: "Panther World Network", usdRate: 0.05, accent: "text-yellow-400", icon: "👑" },
  { code: "PWR", name: "Panther Stream Coin", usdRate: 0.02, accent: "text-orange-400", icon: "⚡" },
  { code: "PFP", name: "Panther Fan Pass", usdRate: 0.01, accent: "text-blue-400", icon: "🎟️" },
  { code: "COINS", name: "Platform Coins", usdRate: 0.01, accent: "text-amber-400", icon: "🪙" },
];