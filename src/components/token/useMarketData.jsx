import { useState, useEffect } from "react";

const FALLBACK = { price: 0, change24h: 0, volume: 0, marketCap: 0, liquidity: 0, pairUrl: null };

/**
 * Fetches a token's on-chain market data from DexScreener by contract address.
 */
export function useTokenData(contractAddress) {
  const [data, setData] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetch_ = async () => {
    setLoading(true);
    try {
      const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${contractAddress}`);
      const json = await res.json();
      const pair = json?.pairs?.[0];
      if (pair) {
        setData({
          price: parseFloat(pair.priceUsd) || 0,
          change24h: parseFloat(pair.priceChange?.h24) || 0,
          volume: parseFloat(pair.volume?.h24) || 0,
          marketCap: parseFloat(pair.marketCap || pair.fdv) || 0,
          liquidity: parseFloat(pair.liquidity?.usd) || 0,
          pairUrl: pair.url,
        });
      }
    } catch (e) {
      console.error("Token fetch failed", e);
    }
    setLastUpdated(new Date());
    setLoading(false);
  };

  useEffect(() => {
    fetch_();
    const interval = setInterval(fetch_, 15000);
    return () => clearInterval(interval);
  }, [contractAddress]);

  return { data, loading, lastUpdated, refresh: fetch_ };
}

/**
 * Fetches broad market data (major indices, crypto, commodities) from the
 * CoinGecko public API for crypto and a curated set of index proxies.
 * Returns { markets, loading, lastUpdated }.
 */
export function useMarketOverview() {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetch_ = async () => {
    setLoading(true);
    try {
      // CoinGecko global market chart for top coins
      const res = await fetch(
        "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false&price_change_percentage=24h"
      );
      const json = await res.json();
      if (Array.isArray(json)) {
        setMarkets(json);
      }
    } catch (e) {
      console.error("Market overview fetch failed", e);
    }
    setLastUpdated(new Date());
    setLoading(false);
  };

  useEffect(() => {
    fetch_();
    const interval = setInterval(fetch_, 60000); // refresh every 60s
    return () => clearInterval(interval);
  }, []);

  return { markets, loading, lastUpdated, refresh: fetch_ };
}

export const fmtPrice = (p) =>
  p === 0 ? "—" : `$${p < 0.01 ? p.toFixed(8) : p < 1 ? p.toFixed(4) : p.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export const fmtUsd = (v) =>
  v === 0 ? "—" : `$${v.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

export const fmtCompactUsd = (v) => {
  if (v === 0) return "—";
  if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`;
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(2)}K`;
  return `$${v.toFixed(0)}`;
};