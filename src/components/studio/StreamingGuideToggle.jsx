import React, { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import MobileStreamingGuide from "./MobileStreamingGuide";

export default function StreamingGuideToggle({ rtmpServer, streamKey }) {
  const [mode, setMode] = useState("desktop");

  return (
    <div className="space-y-3">
      {/* Toggle */}
      <div className="flex bg-black/40 rounded-lg p-0.5">
        <button
          onClick={() => setMode("desktop")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all ${
            mode === "desktop"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          Desktop (OBS)
        </button>
        <button
          onClick={() => setMode("mobile")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all ${
            mode === "mobile"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          Mobile
        </button>
      </div>

      {/* Desktop Guide */}
      {mode === "desktop" && (
        <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-3 space-y-2">
          <p className="text-xs text-emerald-300 font-semibold">OBS Studio Setup</p>
          <div className="space-y-1.5 text-xs text-gray-400">
            <p>1. Open OBS → <span className="text-white font-medium">Settings → Stream</span></p>
            <p>2. Service: <span className="bg-black/60 px-1.5 py-0.5 rounded text-emerald-400 font-mono text-[11px]">Custom</span></p>
            <p>3. Server: paste the <span className="text-emerald-400">RTMP Server URL</span> from above</p>
            <p>4. Stream Key: paste the <span className="text-emerald-400">Stream Key</span> from above</p>
            <p>5. Click <span className="text-white font-medium">Start Streaming</span> in OBS</p>
          </div>

          {/* Quick Copy for Desktop */}
          {rtmpServer && streamKey && (
            <div className="bg-black/60 rounded p-2 space-y-1.5 mt-2">
              <p className="text-[10px] text-gray-500">Your settings:</p>
              <div className="flex items-center justify-between">
                <code className="text-[10px] text-emerald-300 font-mono truncate max-w-[200px]">{rtmpServer}</code>
                <button
                  onClick={() => navigator.clipboard.writeText(rtmpServer)}
                  className="text-[10px] text-emerald-400 hover:text-emerald-300 flex-shrink-0 ml-2"
                >
                  Copy Server
                </button>
              </div>
              <div className="flex items-center justify-between">
                <code className="text-[10px] text-emerald-300 font-mono truncate max-w-[200px]">{streamKey}</code>
                <button
                  onClick={() => navigator.clipboard.writeText(streamKey)}
                  className="text-[10px] text-emerald-400 hover:text-emerald-300 flex-shrink-0 ml-2"
                >
                  Copy Key
                </button>
              </div>
            </div>
          )}

          <p className="text-[10px] text-gray-600">
            Download OBS Studio free at{" "}
            <a href="https://obsproject.com" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300">
              obsproject.com
            </a>
          </p>
        </div>
      )}

      {/* Mobile Guide */}
      {mode === "mobile" && (
        <MobileStreamingGuide rtmpServer={rtmpServer} streamKey={streamKey} />
      )}
    </div>
  );
}