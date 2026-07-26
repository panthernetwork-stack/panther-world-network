import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, WifiOff } from "lucide-react";

export default function BrowserCameraPlayer({ showId }) {
  const [frameUrl, setFrameUrl] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | playing | no_stream
  const intervalRef = useRef(null);
  const lastFrameRef = useRef(null);

  useEffect(() => {
    const pollFrame = async () => {
      try {
        const shows = await base44.entities.Show.list();
        const show = shows.find(s => s.id === showId);
        if (show && show.live_frame_url && show.live_frame_url !== lastFrameRef.current) {
          lastFrameRef.current = show.live_frame_url;
          setFrameUrl(show.live_frame_url);
          setStatus("playing");
        } else if (show && show.live_frame_url) {
          setStatus("playing");
        } else if (!show || show.status !== "live") {
          setStatus("no_stream");
        }
      } catch {
        // Keep showing the last frame
      }
    };

    pollFrame();
    intervalRef.current = setInterval(pollFrame, 2500);
    return () => clearInterval(intervalRef.current);
  }, [showId]);

  return (
    <div className="relative w-full h-full bg-black">
      {status === "playing" && frameUrl && (
        <img
          src={frameUrl}
          alt="Live stream"
          className="w-full h-full object-contain"
        />
      )}

      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
          <Loader2 className="w-10 h-10 text-red-500 animate-spin mb-3" />
          <p className="text-white text-sm">Connecting to stream…</p>
        </div>
      )}

      {status === "no_stream" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black">
          <WifiOff className="w-10 h-10 text-gray-500 mb-3" />
          <p className="text-white font-semibold mb-1">Stream ended</p>
          <p className="text-gray-400 text-xs">The broadcaster has stopped streaming.</p>
        </div>
      )}

      {/* Live indicator pulse ring */}
      {status === "playing" && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-pulse" />
      )}
    </div>
  );
}