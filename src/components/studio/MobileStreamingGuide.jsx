import React, { useState } from "react";
import { Smartphone, Apple, Monitor, Play, ChevronRight } from "lucide-react";

const MOBILE_APPS = [
  {
    name: "Larix Broadcaster",
    icon: "📡",
    platforms: ["iOS", "Android"],
    url: "https://softvelum.com/larix/",
    steps: [
      "Install Larix Broadcaster from App Store or Google Play",
      'Open app → tap the gear ⚙️ icon → Connections → New Connection',
      'Name it and set Target URL to: rtmp://server:port/app',
      "Enter your Stream Key in the Stream Name field",
      "Go back and tap the red record button to start streaming",
    ],
  },
  {
    name: "PRISM Live Studio",
    icon: "🎬",
    platforms: ["iOS", "Android"],
    url: "https://prismlive.com/",
    steps: [
      "Install PRISM Live Studio from your app store",
      'Tap the RTMP icon on the home screen',
      "Enter the RTMP Server URL and Stream Key",
      "Set up your scene with overlays and tap Go Live",
    ],
  },
  {
    name: "Streamlabs Mobile",
    icon: "🎮",
    platforms: ["iOS", "Android"],
    url: "https://streamlabs.com/mobile-app",
    steps: [
      "Install Streamlabs Mobile from your app store",
      'Go to Settings → Stream → Custom RTMP',
      "Paste the RTMP Server URL and Stream Key",
      "Return to the home screen and tap Go Live",
    ],
  },
  {
    name: "CameraFi Live (Android)",
    icon: "📹",
    platforms: ["Android"],
    url: "https://www.camerafi.com/",
    steps: [
      "Install CameraFi Live from Google Play",
      'Tap the menu → RTMP Settings',
      "Enter the RTMP URL and Stream Key",
      "Customize overlays and tap Start Streaming",
    ],
  },
  {
    name: "Broadcast Me (iOS)",
    icon: "🎙️",
    platforms: ["iOS"],
    url: "https://apps.apple.com/app/broadcast-me/id391096456",
    steps: [
      "Install Broadcast Me from the App Store",
      'Tap Settings → Streaming Platforms → Custom RTMP',
      "Enter your RTMP Server URL and Stream Key",
      "Go back and tap the Start Broadcast button",
    ],
  },
];

export default function MobileStreamingGuide({ rtmpServer, streamKey }) {
  const [expandedApp, setExpandedApp] = useState(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wide">
        <Smartphone className="w-3.5 h-3.5" />
        Mobile Streaming Apps
      </div>

      {MOBILE_APPS.map((app, idx) => {
        const isOpen = expandedApp === idx;
        return (
          <div key={app.name} className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg overflow-hidden">
            <button
              onClick={() => setExpandedApp(isOpen ? null : idx)}
              className="w-full flex items-center justify-between p-3 text-left hover:bg-emerald-500/5 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-lg">{app.icon}</span>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-white block truncate">{app.name}</span>
                  <span className="text-[10px] text-gray-500 flex items-center gap-1">
                    {app.platforms.map(p => (
                      <span key={p} className="flex items-center gap-0.5">
                        {p === "iOS" ? <Apple className="w-2.5 h-2.5" /> : <Monitor className="w-2.5 h-2.5" />}
                        {p}
                      </span>
                    ))}
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 text-gray-500 transition-transform flex-shrink-0 ${isOpen ? "rotate-90" : ""}`} />
            </button>

            {isOpen && (
              <div className="px-3 pb-3 space-y-3 border-t border-emerald-500/10 pt-3">
                <ol className="space-y-1.5">
                  {app.steps.map((step, si) => (
                    <li key={si} className="flex gap-2 text-[11px] text-gray-400">
                      <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-px">
                        {si + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
                <div className="flex gap-2">
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <Play className="w-3 h-3" /> Download {app.name}
                  </a>
                </div>

                {/* Quick copy section */}
                {rtmpServer && streamKey && (
                  <div className="bg-black/60 rounded p-2 space-y-1.5">
                    <p className="text-[10px] text-gray-500">Copy-paste into the app:</p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-400">Server URL</span>
                        <button
                          onClick={() => navigator.clipboard.writeText(rtmpServer)}
                          className="text-[10px] text-emerald-400 hover:text-emerald-300"
                        >
                          Copy
                        </button>
                      </div>
                      <code className="block text-[10px] text-emerald-300 bg-black/40 px-1.5 py-0.5 rounded font-mono break-all">{rtmpServer}</code>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-400">Stream Key</span>
                        <button
                          onClick={() => navigator.clipboard.writeText(streamKey)}
                          className="text-[10px] text-emerald-400 hover:text-emerald-300"
                        >
                          Copy
                        </button>
                      </div>
                      <code className="block text-[10px] text-emerald-300 bg-black/40 px-1.5 py-0.5 rounded font-mono break-all">{streamKey}</code>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      <p className="text-[10px] text-gray-600 text-center">
        All apps above use the same RTMP protocol. Configure once, stream from any device.
      </p>
    </div>
  );
}