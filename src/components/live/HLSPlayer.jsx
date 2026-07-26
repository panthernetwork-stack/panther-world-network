import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Loader2, WifiOff, Play } from "lucide-react";

export default function HLSPlayer({ streamUrl, poster }) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | loading | playing | error | no-url

  useEffect(() => {
    if (!streamUrl) {
      setStatus("no-url");
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    setStatus("loading");

    const cleanup = () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };

    cleanup();

    // Native HLS (Safari)
    if (!Hls.isSupported() && video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = streamUrl;
      video.addEventListener("loadedmetadata", () => setStatus("playing"));
      video.addEventListener("error", () => setStatus("error"));
      return cleanup;
    }

    if (!Hls.isSupported()) {
      setStatus("error");
      return;
    }

    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: true,
      backBufferLength: 90,
    });

    hlsRef.current = hls;
    hls.loadSource(streamUrl);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      setStatus("playing");
      video.play().catch(() => {});
    });

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) setStatus("error");
    });

    return cleanup;
  }, [streamUrl]);

  return (
    <div className="relative w-full aspect-video bg-black">
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        controls
        playsInline
        autoPlay
        muted
        poster={poster}
      />

      {/* Overlays */}
      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70">
          <Loader2 className="w-12 h-12 text-red-500 animate-spin mb-3" />
          <p className="text-white text-sm font-medium">Connecting to stream…</p>
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
          <WifiOff className="w-12 h-12 text-red-400 mb-3" />
          <p className="text-white font-semibold mb-1">Stream unavailable</p>
          <p className="text-gray-400 text-sm">The stream may not have started yet.</p>
        </div>
      )}

      {status === "no-url" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
          <Play className="w-16 h-16 text-gray-600 mb-4" />
          <p className="text-gray-300 font-semibold mb-1">No stream configured</p>
          <p className="text-gray-500 text-sm text-center px-8">
            The performer hasn't set a stream URL yet.
          </p>
        </div>
      )}
    </div>
  );
}