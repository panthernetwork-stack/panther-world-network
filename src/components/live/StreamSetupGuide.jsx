import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

const PROVIDERS = [
  {
    name: "Mux",
    badge: "Recommended",
    badgeColor: "bg-green-500",
    rtmpUrl: "rtmp://global-live.mux.com:5222/app",
    docs: "https://docs.mux.com/guides/start-live-streaming",
    steps: [
      "Sign up at mux.com (free tier available)",
      'Go to Live Streams → Create Live Stream',
      "Copy the Stream Key and paste below",
      "Copy the Playback URL (.m3u8) and paste it into your show's Stream URL field",
      "In OBS: Settings → Stream → Custom, paste the RTMP URL + Stream Key",
    ],
  },
  {
    name: "AWS IVS",
    badge: "Enterprise",
    badgeColor: "bg-blue-500",
    rtmpUrl: "rtmps://<ingest-endpoint>:443/app",
    docs: "https://docs.aws.amazon.com/ivs/latest/LowLatencyUserGuide/getting-started.html",
    steps: [
      "Open AWS Console → Amazon IVS → Create channel",
      "Copy the Ingest endpoint and Stream key",
      "Copy the Playback URL and paste into your show",
      "In OBS: Settings → Stream → Custom RTMP",
    ],
  },
  {
    name: "Cloudflare Stream",
    badge: "",
    badgeColor: "",
    rtmpUrl: "rtmps://live.cloudflare.com:443/live",
    docs: "https://developers.cloudflare.com/stream/stream-live/",
    steps: [
      "Go to Cloudflare Dashboard → Stream → Live Inputs",
      "Create a new Live Input",
      "Copy RTMP URL + Stream Key for OBS",
      "Copy the HLS playback URL (.m3u8) into your show",
    ],
  },
];

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="p-1 rounded hover:bg-white/10 transition-colors flex-shrink-0">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
    </button>
  );
}

export default function StreamSetupGuide() {
  const [open, setOpen] = useState(false);
  const [activeProvider, setActiveProvider] = useState(0);
  const provider = PROVIDERS[activeProvider];

  return (
    <Card className="bg-black/40 border-blue-500/30 overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">📡</span>
          <div>
            <p className="text-white font-semibold text-sm">OBS / Broadcasting Setup Guide</p>
            <p className="text-gray-400 text-xs">How to connect your streaming software</p>
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {open && (
        <div className="border-t border-white/10 p-4">
          {/* Provider tabs */}
          <div className="flex gap-2 mb-4 flex-wrap">
            {PROVIDERS.map((p, i) => (
              <button
                key={p.name}
                onClick={() => setActiveProvider(i)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeProvider === i
                    ? "bg-blue-600 text-white"
                    : "bg-white/5 text-gray-300 hover:bg-white/10"
                }`}
              >
                {p.name}
                {p.badge && (
                  <span className={`ml-2 text-xs px-1.5 py-0.5 rounded ${p.badgeColor} text-white`}>
                    {p.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Steps */}
          <ol className="space-y-2 mb-4">
            {provider.steps.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-300">
                <span className="w-5 h-5 rounded-full bg-blue-600/30 text-blue-300 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          {/* RTMP URL */}
          <div className="bg-black/60 rounded-lg p-3 mb-3">
            <p className="text-xs text-gray-500 mb-1">RTMP Ingest URL</p>
            <div className="flex items-center gap-2">
              <code className="text-xs text-green-400 flex-1 break-all">{provider.rtmpUrl}</code>
              <CopyButton text={provider.rtmpUrl} />
            </div>
          </div>

          {/* OBS settings reminder */}
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 mb-3">
            <p className="text-xs text-yellow-300 font-semibold mb-1">OBS Settings</p>
            <p className="text-xs text-gray-400">
              Settings → Stream → Service: <strong className="text-white">Custom</strong> → paste Server URL + Stream Key
            </p>
          </div>

          <a
            href={provider.docs}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Full {provider.name} documentation
          </a>
        </div>
      )}
    </Card>
  );
}