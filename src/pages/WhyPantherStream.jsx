import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { Radio, Gift, Crown, Coins, Wallet, Video, Zap, TrendingUp, Sparkles, ArrowRight } from "lucide-react";

const COMPETITORS = [
  {
    name: "Twitch",
    pain: "Wait for an affiliate/partner threshold before you can monetize. Bits and subs are gated behind approval.",
  },
  {
    name: "TikTok Live",
    pain: "Unpredictable gift conversion, low payouts, and you're competing with the algorithm every time you go live.",
  },
  {
    name: "Instagram Live",
    pain: "No native monetization during streams. You drive traffic to a link in bio and hope people buy elsewhere.",
  },
  {
    name: "YouTube Live",
    pain: "Monetization requires 1,000 subs + 4,000 watch hours. Most creators wait months before earning a dime.",
  },
];

const WHAT_WE_HAVE = [
  { icon: Gift, title: "Gifts Mid-Show", text: "Fans send roses, hearts, diamonds, crowns — real coins, real value, in real time." },
  { icon: Crown, title: "Subscriptions", text: "Basic, Premium, and VIP tiers baked in from day one. No threshold to unlock." },
  { icon: Coins, title: "Coins System", text: "Fans buy coins, performers earn coins. Every transaction is transparent." },
  { icon: Wallet, title: "Live Wallet", text: "See every gift, sub, and coin hit your wallet as it happens. No waiting for payout cycles." },
];

export default function WhyPantherStream() {
  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-black to-pink-900/20" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-red-500/40 rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="w-4 h-4 text-red-400" />
            <span className="text-red-300 text-sm font-semibold uppercase tracking-wide">Built for Performers</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
            Stop Leaving Money <br className="hidden md:block" />
            <span className="text-red-500">On The Table</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            PantherStream isn't another social app. It's a live-streaming platform where monetization
            is built in from day one — gifts, subscriptions, coins, and a cinematic profile that
            converts visitors into paying fans 24/7.
          </p>
          <Link
            to={createPageUrl("Register")}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-lg transition-colors"
          >
            Set Up Your Profile <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* The Problem */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black mb-3">On Other Platforms, You're Waiting</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Every major streaming app makes you prove you're "big enough" before you can earn.
            PantherStream flips that — you monetize from your very first stream.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {COMPETITORS.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl border border-white/10 bg-white/5 p-5"
            >
              <h3 className="text-lg font-bold text-white mb-2">{c.name}</h3>
              <p className="text-gray-400 text-sm">{c.pain}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* The Solution */}
      <section className="bg-gradient-to-b from-black to-[#0F0F0F] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black mb-3">On PantherStream, You're Earning</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Same energy. Same content. Same hours. The only difference is the platform you're on.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WHAT_WE_HAVE.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-xl border border-blue-900/40 bg-blue-600/5 p-5"
              >
                <item.icon className="w-8 h-8 text-red-500 mb-3" />
                <h3 className="font-bold text-white mb-1">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Before / After */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black mb-3">The Difference Is Night And Day</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-white/10 bg-white/5 p-6">
            <span className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-3 block">Before PantherStream</span>
            <p className="text-gray-300 leading-relaxed">
              Streaming 4 nights a week, zero direct income, waiting for a platform to decide
              you're big enough to monetize.
            </p>
          </div>
          <div className="rounded-xl border border-red-500/40 bg-blue-600/10 p-6">
            <span className="text-xs font-bold uppercase tracking-wide text-red-400 mb-3 block">After PantherStream</span>
            <p className="text-gray-200 leading-relaxed">
              Your audience sends gifts mid-show, subscribes to your profile, and you see every
              transaction in your wallet in real time.
            </p>
          </div>
        </div>
        <p className="text-center text-gray-400 mt-6 italic">
          Same energy. Same content. Same hours. The difference is the platform you're on.
        </p>
      </section>

      {/* Cinematic Profile */}
      <section className="bg-gradient-to-b from-[#0F0F0F] to-black py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-red-400 mb-3 block">The Cinematic Profile</span>
              <h2 className="text-3xl font-black mb-4">Most Profiles Look Like A Forum Post From 2009</h2>
              <p className="text-gray-400 mb-4">
                PantherStream gives you a cinematic performer page. Hero section. Embedded video
                highlights. Your best content front and center.
              </p>
              <p className="text-gray-400 mb-4">
                First-time visitors land on your page and immediately know you're the real deal.
                Then they hit subscribe — basic, premium, or VIP. Or they drop into your live show
                and send gifts.
              </p>
              <p className="text-white font-semibold">
                The profile isn't decoration. It's a conversion page that runs 24/7.
              </p>
            </div>
            <div className="rounded-xl border border-blue-900/40 bg-gradient-to-br from-blue-900/20 to-black p-6">
              <div className="aspect-video rounded-lg bg-black/60 mb-4 flex items-center justify-center border border-red-500/20">
                <Video className="w-12 h-12 text-red-500/50" />
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center">
                  <Radio className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-white">Your Stage Name</p>
                  <p className="text-xs text-gray-400">Verified Performer</p>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="px-3 py-1 rounded bg-white/10 text-xs">Basic</span>
                <span className="px-3 py-1 rounded bg-white/10 text-xs">Premium</span>
                <span className="px-3 py-1 rounded bg-blue-600 text-xs font-bold">VIP</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <Zap className="w-12 h-12 text-red-500 mx-auto mb-6" />
        <h2 className="text-3xl font-black mb-4">Gifts. Coins. Subscriptions. It's All Already Built In.</h2>
        <p className="text-gray-400 mb-8">You just show up and go live.</p>
        <Link
          to={createPageUrl("Register")}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-lg transition-colors"
        >
          Set Up Your Profile Today <ArrowRight className="w-4 h-4" />
        </Link>
        <p className="text-gray-600 text-sm mt-6">
          Follow us on Instagram, TikTok, and X for more #StreamerTips
        </p>
      </section>
    </div>
  );
}