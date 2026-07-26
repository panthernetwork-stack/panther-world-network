import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Radio, Copy, Check, ExternalLink } from "lucide-react";

const PROVIDERS = [
  {
    name: "Mux",
    url: "https://mux.com",
    rtmpBase: "rtmps://global-live.mux.com:443/app/",
    note: "Free tier available. Create a Live Stream → copy Stream Key → paste below.",
  },
  {
    name: "AWS IVS",
    url: "https://aws.amazon.com/ivs/",
    rtmpBase: "rtmps://<ingest-endpoint>:443/app/",
    note: "Amazon Interactive Video Service. Free tier: 5 hrs/month.",
  },
  {
    name: "Cloudflare Stream",
    url: "https://dash.cloudflare.com",
    rtmpBase: "rtmps://live.cloudflare.com:443/live/",
    note: "Cloudflare Dashboard → Stream → Live Inputs.",
  },
];

export default function StreamSetup({ show, onClose }) {
  const [hlsUrl, setHlsUrl] = useState(show.stream_url || "");
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: () => base44.entities.Show.update(show.id, { stream_url: hlsUrl }),
    onSuccess: () => {
      queryClient.invalidateQueries(["my-shows"]);
      onClose();
    },
  });

  const copyObsSettings = (rtmpBase) => {
    navigator.clipboard.writeText(rtmpBase);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="bg-[#1a1a1a] border-blue-900/40 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Stream Setup</h2>
              <p className="text-sm text-gray-400">{show.title}</p>
            </div>
          </div>

          {/* Step 1 */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white">1</span>
              <h3 className="font-semibold text-white">Choose a streaming provider</h3>
            </div>
            <div className="space-y-3">
              {PROVIDERS.map((p) => (
                <div key={p.name} className="bg-black/40 border border-white/10 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-white">{p.name}</span>
                    <a href={p.url} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="outline" className="border-white/20 text-gray-300 hover:text-white h-7 text-xs">
                        <ExternalLink className="w-3 h-3 mr-1" /> Open
                      </Button>
                    </a>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{p.note}</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-xs bg-black/60 text-green-400 px-2 py-1 rounded font-mono truncate">
                      {p.rtmpBase}
                    </code>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs text-gray-400 hover:text-white"
                      onClick={() => copyObsSettings(p.rtmpBase)}
                    >
                      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2 */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white">2</span>
              <h3 className="font-semibold text-white">Configure OBS</h3>
            </div>
            <div className="bg-black/40 border border-white/10 rounded-lg p-4 text-sm text-gray-300 space-y-1">
              <p>In OBS: <span className="text-white font-medium">Settings → Stream</span></p>
              <p>Service: <Badge className="bg-gray-700 text-gray-200 text-xs">Custom</Badge></p>
              <p>Server: <span className="text-green-400 font-mono text-xs">rtmp(s)://&lt;provider ingest URL&gt;</span></p>
              <p>Stream Key: <span className="text-green-400 font-mono text-xs">your stream key from provider</span></p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold text-white">3</span>
              <h3 className="font-semibold text-white">Paste your HLS Playback URL</h3>
            </div>
            <p className="text-xs text-gray-400 mb-2">
              After creating the live stream on your provider, copy the <span className="text-white">HLS Playback URL</span> (.m3u8) and paste it here.
            </p>
            <Input
              value={hlsUrl}
              onChange={(e) => setHlsUrl(e.target.value)}
              placeholder="https://stream.mux.com/xxxxx.m3u8"
              className="bg-black/60 border-white/20 text-white font-mono text-sm"
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !hlsUrl.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold"
            >
              Save Stream URL
            </Button>
            <Button variant="outline" onClick={onClose} className="border-white/20 text-gray-300">
              Cancel
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}