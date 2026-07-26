import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronDown, ChevronUp, Radio, Copy, Check, RefreshCw } from "lucide-react";
import StreamingGuideToggle from "../studio/StreamingGuideToggle";

export default function ShowRtmpConfig({ show }) {
  const [expanded, setExpanded] = useState(false);
  const [rtmpServer, setRtmpServer] = useState("");
  const [streamKey, setStreamKey] = useState("");
  const [hlsUrl, setHlsUrl] = useState(show.stream_url || "");
  const [copiedField, setCopiedField] = useState(null);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: () => base44.entities.Show.update(show.id, { stream_url: hlsUrl }),
    onSuccess: () => {
      queryClient.invalidateQueries(["my-shows"]);
    },
  });

  const generateStreamKey = () => {
    const key = `pwn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setStreamKey(key);
    return key;
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="border-t border-white/10 mt-4 pt-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between text-sm text-gray-400 hover:text-white transition-colors"
      >
        <span className="flex items-center gap-2">
          <Radio className="w-4 h-4" />
          RTMP Stream Configuration
        </span>
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          {/* RTMP Server */}
          <div>
            <Label className="text-gray-400 text-xs mb-1 block">RTMP Server URL</Label>
            <div className="flex gap-1.5">
              <Input
                value={rtmpServer}
                onChange={e => setRtmpServer(e.target.value)}
                placeholder="rtmp://server:port/app"
                className="bg-black/60 border-white/10 text-white text-xs font-mono h-8"
              />
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 flex-shrink-0"
                onClick={() => copyToClipboard(rtmpServer, "server")}
              >
                {copiedField === "server" ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
              </Button>
            </div>
          </div>

          {/* Stream Key */}
          <div>
            <Label className="text-gray-400 text-xs mb-1 block">Stream Key</Label>
            <div className="flex gap-1.5">
              <Input
                value={streamKey}
                onChange={e => setStreamKey(e.target.value)}
                placeholder="your-stream-key"
                className="bg-black/60 border-white/10 text-white text-xs font-mono h-8"
              />
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 flex-shrink-0"
                onClick={() => copyToClipboard(streamKey, "key")}
              >
                {copiedField === "key" ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
              </Button>
            </div>
            <button
              onClick={generateStreamKey}
              className="text-xs text-blue-400 hover:text-blue-300 mt-1 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Generate stream key
            </button>
          </div>

          {/* HLS URL */}
          <div>
            <Label className="text-gray-400 text-xs mb-1 block">HLS Playback URL (.m3u8)</Label>
            <div className="flex gap-1.5">
              <Input
                value={hlsUrl}
                onChange={e => setHlsUrl(e.target.value)}
                placeholder="https://provider.com/stream/playback.m3u8"
                className="bg-black/60 border-white/10 text-white text-xs font-mono h-8"
              />
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 flex-shrink-0"
                onClick={() => copyToClipboard(hlsUrl, "hls")}
              >
                {copiedField === "hls" ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
              </Button>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => saveMutation.mutate()}
            disabled={!hlsUrl.trim() || saveMutation.isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs h-8"
          >
            {saveMutation.isPending ? "Saving..." : "Save Stream URL"}
          </Button>

          {/* Streaming Guide */}
          <StreamingGuideToggle rtmpServer={rtmpServer} streamKey={streamKey} />
        </div>
      )}
    </div>
  );
}