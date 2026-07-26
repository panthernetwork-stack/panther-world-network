import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Radio, Mic, Video, Plus, Trash2, Copy, Check, ExternalLink,
  Settings, Play, Square, Clock, Users, Calendar, Upload,
  Monitor, RefreshCw, Link as LinkIcon, X, Smartphone, MonitorIcon
} from "lucide-react";
import HlsPlayer from "../components/live/HlsPlayer";
import StreamingGuideToggle from "../components/studio/StreamingGuideToggle";

const CATEGORIES = ["podcast", "interview", "talk", "music", "entertainment", "gaming", "lifestyle", "other"];
const RTMP_PROVIDERS = [
  { name: "Mux", rtmpUrl: "rtmp://global-live.mux.com:5222/app", docsUrl: "https://mux.com" },
  { name: "AWS IVS", rtmpUrl: "rtmps://<ingest-endpoint>:443/app", docsUrl: "https://aws.amazon.com/ivs/" },
  { name: "Cloudflare Stream", rtmpUrl: "rtmps://live.cloudflare.com:443/live", docsUrl: "https://dash.cloudflare.com" },
  { name: "Custom", rtmpUrl: "", docsUrl: "" },
];

export default function Riverside() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(RTMP_PROVIDERS[0]);
  const [previewStream, setPreviewStream] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const queryClient = useQueryClient();

  // New show form state
  const [form, setForm] = useState({
    title: "", description: "", category: "podcast",
    scheduled_time: "", duration_minutes: 60, thumbnail: "",
  });

  // RTMP config state (per show)
  const [rtmpConfig, setRtmpConfig] = useState({});
  // { [showId]: { rtmpServer: "", streamKey: "", hlsUrl: "" } }

  useEffect(() => {
    base44.auth.me().then(user => {
      if (!user.is_performer) {
        alert("You need a performer account to access Riverside Studio.");
        window.location.href = "/";
        return;
      }
      setCurrentUser(user);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: shows, isLoading } = useQuery({
    queryKey: ["riverside-shows", currentUser?.id],
    queryFn: () => base44.entities.Show.filter({ performer_id: currentUser.id }, "-created_date"),
    initialData: [],
    enabled: !!currentUser,
  });

  // Load RTMP configs from existing shows
  useEffect(() => {
    if (shows.length > 0) {
      const configs = {};
      shows.forEach(s => {
        configs[s.id] = rtmpConfig[s.id] || { rtmpServer: "", streamKey: "", hlsUrl: s.stream_url || "" };
      });
      setRtmpConfig(prev => ({ ...prev, ...configs }));
    }
  }, [shows]);

  const createShowMutation = useMutation({
    mutationFn: async () => {
      const show = await base44.entities.Show.create({
        ...form,
        performer_id: currentUser.id,
        performer_name: currentUser.full_name,
        performer_image: currentUser.profile_image,
        status: "scheduled",
        viewer_count: 0,
      });
      try { await base44.functions.invoke("onShowCreated", { data: show }); } catch {}
      return show;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["riverside-shows"]);
      setShowCreateForm(false);
      setForm({ title: "", description: "", category: "podcast", scheduled_time: "", duration_minutes: 60, thumbnail: "" });
    },
  });

  const saveStreamUrlMutation = useMutation({
    mutationFn: ({ showId, hlsUrl }) => base44.entities.Show.update(showId, { stream_url: hlsUrl }),
    onSuccess: () => queryClient.invalidateQueries(["riverside-shows"]),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ showId, status }) => base44.entities.Show.update(showId, { status }),
    onSuccess: () => queryClient.invalidateQueries(["riverside-shows"]),
  });

  const deleteShowMutation = useMutation({
    mutationFn: (showId) => base44.entities.Show.delete(showId),
    onSuccess: () => queryClient.invalidateQueries(["riverside-shows"]),
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, thumbnail: file_url }));
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const applyProvider = (provider, showId) => {
    setSelectedProvider(provider);
    setRtmpConfig(prev => ({
      ...prev,
      [showId]: { ...prev[showId], rtmpServer: provider.rtmpUrl, streamKey: prev[showId]?.streamKey || "" },
    }));
  };

  const updateRtmpField = (showId, field, value) => {
    setRtmpConfig(prev => ({
      ...prev,
      [showId]: { ...prev[showId], [field]: value },
    }));
  };

  const saveRtmpConfig = (showId) => {
    const config = rtmpConfig[showId];
    if (!config?.hlsUrl) return;
    saveStreamUrlMutation.mutate({ showId, hlsUrl: config.hlsUrl });
  };

  const generateStreamKey = (showId) => {
    const key = `pwn-${currentUser?.id?.slice(0, 6)}-${Date.now().toString(36)}`;
    updateRtmpField(showId, "streamKey", key);
    return key;
  };

  const goLive = (show) => {
    const config = rtmpConfig[show.id];
    if (!config?.hlsUrl && !show.stream_url) {
      alert("Please save your HLS Playback URL first before going live.");
      return;
    }
    updateStatusMutation.mutate({ showId: show.id, status: "live" });
    setPreviewStream({ ...show, stream_url: config?.hlsUrl || show.stream_url, status: "live" });
  };

  const endStream = (showId) => {
    updateStatusMutation.mutate({ showId, status: "ended" });
    setPreviewStream(null);
  };

  const activeShows = shows.filter(s => s.status !== "ended");

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <Mic className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Riverside Podcast & Video</h1>
                <p className="text-gray-400 text-sm">Your professional broadcast studio</p>
              </div>
            </div>
            <Button
              onClick={() => setShowCreateForm(true)}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Broadcast
            </Button>
          </div>
        </motion.div>

        {/* Create Form Modal */}
        <AnimatePresence>
          {showCreateForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-white">New Broadcast</h2>
                      <p className="text-sm text-gray-400">Schedule a podcast or video stream</p>
                    </div>
                    <button onClick={() => setShowCreateForm(false)} className="text-gray-400 hover:text-white">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-white mb-1.5 block">Title *</Label>
                      <Input
                        value={form.title}
                        onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                        placeholder="My Amazing Podcast Episode"
                        className="bg-black/40 border-white/10 text-white"
                      />
                    </div>

                    <div>
                      <Label className="text-white mb-1.5 block">Description</Label>
                      <Textarea
                        value={form.description}
                        onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                        placeholder="What's this episode about?"
                        className="bg-black/40 border-white/10 text-white h-20"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-white mb-1.5 block">Category</Label>
                        <Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v }))}>
                          <SelectTrigger className="bg-black/40 border-white/10 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map(c => (
                              <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-white mb-1.5 block">Duration (min)</Label>
                        <Input
                          type="number"
                          value={form.duration_minutes}
                          onChange={e => setForm(p => ({ ...p, duration_minutes: parseInt(e.target.value) || 60 }))}
                          className="bg-black/40 border-white/10 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-white mb-1.5 block">Scheduled Time *</Label>
                      <Input
                        type="datetime-local"
                        value={form.scheduled_time}
                        onChange={e => setForm(p => ({ ...p, scheduled_time: e.target.value }))}
                        className="bg-black/40 border-white/10 text-white"
                      />
                    </div>

                    <div>
                      <Label className="text-white mb-1.5 block">Cover Image</Label>
                      <div className="flex items-center gap-3">
                        {form.thumbnail && (
                          <img src={form.thumbnail} alt="" className="w-24 h-16 object-cover rounded-lg" />
                        )}
                        <label className="cursor-pointer">
                          <Button type="button" variant="outline" className="border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10" asChild>
                            <span>
                              <Upload className="w-4 h-4 mr-2" />
                              Upload Cover
                            </span>
                          </Button>
                          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button variant="outline" onClick={() => setShowCreateForm(false)} className="flex-1 border-white/10 text-gray-300">
                      Cancel
                    </Button>
                    <Button
                      onClick={() => createShowMutation.mutate()}
                      disabled={!form.title || !form.scheduled_time || createShowMutation.isPending}
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold"
                    >
                      {createShowMutation.isPending ? "Creating..." : "Create Broadcast"}
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Preview */}
        <AnimatePresence>
          {previewStream && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8"
            >
              <Card className="bg-black border-emerald-500/30 overflow-hidden">
                <div className="relative aspect-video">
                  <HlsPlayer streamUrl={previewStream.stream_url} autoplay={true} />
                  <Badge className="absolute top-4 left-4 bg-red-500 animate-pulse z-10">
                    <span className="w-2 h-2 bg-white rounded-full mr-1" /> LIVE
                  </Badge>
                  <div className="absolute top-4 right-4 flex gap-2 z-10">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewStream(null)}
                      className="border-white/20 text-white bg-black/60 hover:bg-black/80"
                    >
                      <X className="w-4 h-4 mr-1" /> Close Preview
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => endStream(previewStream.id)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Square className="w-4 h-4 mr-1" /> End Stream
                    </Button>
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold">{previewStream.title}</h3>
                    <p className="text-sm text-gray-400">Live now — {previewStream.category}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Users className="w-4 h-4" />
                    <span>{previewStream.viewer_count || 0} watching</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Show Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <RefreshCw className="w-6 h-6 text-gray-500 animate-spin" />
          </div>
        ) : activeShows.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-full flex items-center justify-center">
              <Mic className="w-10 h-10 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Welcome to Riverside Studio</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Your professional podcast and video broadcast hub. Create your first broadcast to get started.
            </p>
            <Button
              onClick={() => setShowCreateForm(true)}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Broadcast
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {activeShows.map((show, idx) => {
              const config = rtmpConfig[show.id] || { rtmpServer: "", streamKey: "", hlsUrl: show.stream_url || "" };
              const isLive = show.status === "live";

              return (
                <motion.div
                  key={show.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className={`bg-[#1a1a1a] border overflow-hidden transition-all ${
                    isLive ? "border-red-500/40 ring-1 ring-blue-500/20" : "border-white/10"
                  }`}>
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Show Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              {show.thumbnail ? (
                                <img src={show.thumbnail} alt="" className="w-16 h-10 object-cover rounded-lg flex-shrink-0" />
                              ) : (
                                <div className="w-16 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <Mic className="w-5 h-5 text-white" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <h3 className="text-lg font-bold text-white truncate">{show.title}</h3>
                                <div className="flex items-center gap-2 mt-1 flex-wrap">
                                  <Badge className={isLive ? "bg-red-500 animate-pulse" : "bg-emerald-500/20 text-emerald-400"}>
                                    {isLive ? "LIVE" : show.status}
                                  </Badge>
                                  <Badge variant="outline" className="border-white/20 text-gray-400 text-xs">
                                    {show.category}
                                  </Badge>
                                  {show.scheduled_time && (
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {new Date(show.scheduled_time).toLocaleString()}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                              {!isLive && (
                                <Button
                                  size="sm"
                                  onClick={() => goLive(show)}
                                  disabled={!config.hlsUrl && !show.stream_url}
                                  className="bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                  <Play className="w-4 h-4 mr-1" /> Go Live
                                </Button>
                              )}
                              {isLive && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setPreviewStream({ ...show, stream_url: config.hlsUrl || show.stream_url, status: "live" })}
                                    className="border-emerald-500 text-emerald-400 hover:bg-emerald-500/10"
                                  >
                                    <Monitor className="w-4 h-4 mr-1" /> Preview
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => endStream(show.id)}
                                    className="bg-blue-600 hover:bg-blue-700"
                                  >
                                    <Square className="w-4 h-4 mr-1" /> End
                                  </Button>
                                </>
                              )}
                              {!isLive && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => deleteShowMutation.mutate(show.id)}
                                  className="text-gray-500 hover:text-red-400"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                          {show.description && (
                            <p className="text-sm text-gray-400 line-clamp-2">{show.description}</p>
                          )}
                        </div>

                        {/* RTMP Configuration */}
                        <div className="lg:w-96 flex-shrink-0">
                          <div className="bg-black/40 rounded-xl p-4 space-y-3 border border-white/5">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                                <Radio className="w-4 h-4 text-emerald-400" />
                                Stream Configuration
                              </h4>
                            </div>

                            {/* Provider selector */}
                            <div className="flex gap-1.5 flex-wrap">
                              {RTMP_PROVIDERS.map(p => (
                                <button
                                  key={p.name}
                                  onClick={() => applyProvider(p, show.id)}
                                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                                    selectedProvider.name === p.name
                                      ? "bg-emerald-600 text-white"
                                      : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                                  }`}
                                >
                                  {p.name}
                                </button>
                              ))}
                            </div>

                            {/* RTMP Server */}
                            <div>
                              <Label className="text-gray-400 text-xs mb-1 block">RTMP Server URL</Label>
                              <div className="flex gap-1.5">
                                <Input
                                  value={config.rtmpServer}
                                  onChange={e => updateRtmpField(show.id, "rtmpServer", e.target.value)}
                                  placeholder="rtmp://server:port/app"
                                  className="bg-black/60 border-white/10 text-white text-xs font-mono h-8"
                                />
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 flex-shrink-0"
                                  onClick={() => copyToClipboard(config.rtmpServer, `server-${show.id}`)}
                                >
                                  {copiedField === `server-${show.id}` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
                                </Button>
                              </div>
                            </div>

                            {/* Stream Key */}
                            <div>
                              <Label className="text-gray-400 text-xs mb-1 block">Stream Key</Label>
                              <div className="flex gap-1.5">
                                <Input
                                  value={config.streamKey}
                                  onChange={e => updateRtmpField(show.id, "streamKey", e.target.value)}
                                  placeholder="your-stream-key"
                                  className="bg-black/60 border-white/10 text-white text-xs font-mono h-8"
                                />
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 flex-shrink-0"
                                  onClick={() => copyToClipboard(config.streamKey, `key-${show.id}`)}
                                >
                                  {copiedField === `key-${show.id}` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
                                </Button>
                              </div>
                              <button
                                onClick={() => generateStreamKey(show.id)}
                                className="text-xs text-emerald-400 hover:text-emerald-300 mt-1 flex items-center gap-1"
                              >
                                <RefreshCw className="w-3 h-3" /> Generate stream key
                              </button>
                            </div>

                            {/* HLS Playback URL */}
                            <div>
                              <Label className="text-gray-400 text-xs mb-1 block">HLS Playback URL (.m3u8)</Label>
                              <div className="flex gap-1.5">
                                <Input
                                  value={config.hlsUrl}
                                  onChange={e => updateRtmpField(show.id, "hlsUrl", e.target.value)}
                                  placeholder="https://provider.com/stream/playback.m3u8"
                                  className="bg-black/60 border-white/10 text-white text-xs font-mono h-8"
                                />
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 flex-shrink-0"
                                  onClick={() => copyToClipboard(config.hlsUrl, `hls-${show.id}`)}
                                >
                                  {copiedField === `hls-${show.id}` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
                                </Button>
                              </div>
                            </div>

                            <div className="flex gap-2 pt-1">
                              <Button
                                size="sm"
                                onClick={() => saveRtmpConfig(show.id)}
                                disabled={!config.hlsUrl || saveStreamUrlMutation.isPending}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
                              >
                                <LinkIcon className="w-3.5 h-3.5 mr-1" /> Save Config
                              </Button>
                              <a
                                href={selectedProvider.docsUrl || "#"}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${selectedProvider.docsUrl ? "" : "hidden"}`}
                              >
                                <Button size="sm" variant="outline" className="border-white/10 text-gray-400 text-xs h-8">
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Button>
                              </a>
                            </div>

                            {/* Streaming Guide Toggle: Desktop / Mobile */}
                            <StreamingGuideToggle rtmpServer={config.rtmpServer} streamKey={config.streamKey} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}