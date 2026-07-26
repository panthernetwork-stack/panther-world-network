import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Link, Save } from "lucide-react";
import StreamSetupGuide from "../live/StreamSetupGuide";

export default function StreamUrlModal({ show, onClose }) {
  const [streamUrl, setStreamUrl] = useState(show.stream_url || "");
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: () => base44.entities.Show.update(show.id, { stream_url: streamUrl }),
    onSuccess: () => {
      queryClient.invalidateQueries(["my-shows"]);
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div>
            <h2 className="text-white font-bold text-lg">Configure Stream</h2>
            <p className="text-gray-400 text-sm truncate max-w-xs">{show.title}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <Label className="text-white mb-2 block text-sm">HLS Playback URL (.m3u8)</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                  placeholder="https://your-provider.com/stream/playback.m3u8"
                  className="pl-9 bg-black/40 border-white/10 text-white placeholder:text-gray-600 text-sm"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1.5">
              Paste the HLS (.m3u8) playback URL from your streaming provider (Mux, AWS IVS, Cloudflare Stream, etc.)
            </p>
          </div>

          <StreamSetupGuide />

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1 border-white/10 text-gray-300 hover:bg-white/5">
              Cancel
            </Button>
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Stream URL
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}