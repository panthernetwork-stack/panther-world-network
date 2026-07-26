import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Radio, Heart, Users, Shield, Sparkles } from "lucide-react";
import HoverTranslate from "@/components/HoverTranslate";

export default function About() {
  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded flex items-center justify-center">
            <Radio className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-black uppercase tracking-tight">Panther World Network</span>
        </div>

        <h1 className="text-4xl font-black mb-6">About Panther World Network</h1>

        <div className="prose prose-invert max-w-none space-y-6 text-gray-300 leading-relaxed text-lg">
          <p>
            Panther World Network (PWN) is a live-streaming platform built to connect performers
            with fans in real time. Whether you're a musician, talk-show host, gamer, or content
            creator, PWN gives you the tools to broadcast directly from your browser — no external
            software or complicated setups required. Fans can discover live shows, follow their
            favorite performers, subscribe to exclusive tiers, and send virtual gifts to support
            the creators they love.
          </p>

          <p>
            PWN is built for two audiences. For <strong className="text-white">performers</strong>,
            we offer a full broadcast studio with real-time analytics, fan engagement tools,
            subscription management, and a secure verification system that protects your identity
            and earnings. For <strong className="text-white">fans</strong>, we provide a seamless
            way to discover new talent, get notified when performers go live, join live chats, and
            support creators through gifts and subscriptions. Our goal is to make live streaming
            accessible, safe, and rewarding for everyone involved.
          </p>

          <p>
            PWN is built and maintained by the Panther World Network team. We're committed to
            creating a secure, performer-first ecosystem with built-in anti-recording protection,
            automated moderation, transparent earnings, and a continuously improving experience.
            We believe performers deserve a platform that puts them in control — and fans deserve
            an authentic way to connect with the people they love to watch.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-12">
          <div className="rounded-xl border border-blue-900/40 bg-white/5 p-5">
            <Heart className="w-6 h-6 text-red-500 mb-2" />
            <h2 className="font-bold text-white mb-1">For Fans</h2>
            <p className="text-gray-400 text-sm">Discover, follow, and support performers with gifts and subscriptions.</p>
          </div>
          <div className="rounded-xl border border-blue-900/40 bg-white/5 p-5">
            <Users className="w-6 h-6 text-red-500 mb-2" />
            <h2 className="font-bold text-white mb-1">For Performers</h2>
            <p className="text-gray-400 text-sm">Go live in seconds, grow your audience, and earn from your content.</p>
          </div>
          <div className="rounded-xl border border-blue-900/40 bg-white/5 p-5">
            <Shield className="w-6 h-6 text-red-500 mb-2" />
            <h2 className="font-bold text-white mb-1">Secure & Safe</h2>
            <p className="text-gray-400 text-sm">Verification, anti-recording protection, and active moderation.</p>
          </div>
          <div className="rounded-xl border border-blue-900/40 bg-white/5 p-5">
            <Sparkles className="w-6 h-6 text-red-500 mb-2" />
            <h2 className="font-bold text-white mb-1">Always Improving</h2>
            <p className="text-gray-400 text-sm">We continuously ship new features based on community feedback.</p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link to={createPageUrl("Contact")} className="text-red-400 hover:text-red-300 font-semibold">Contact Us →</Link>
          <Link to={createPageUrl("HowItWorks")} className="text-gray-400 hover:text-white font-semibold">How It Works →</Link>
        </div>
      </div>
    </div>
  );
}