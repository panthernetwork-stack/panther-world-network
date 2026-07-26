import React, { useState, useEffect, useRef, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createPageUrl } from "@/utils";
import {
  Camera, Mic, Video, Play, Square, RefreshCw, Settings, Monitor,
  Users, Wifi, X, Check, AlertTriangle, Radio, Smartphone
} from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = ["podcast", "interview", "talk", "music", "entertainment", "gaming", "lifestyle", "other"];

export default function BroadcastStudio() {
  const [currentUser, setCurrentUser] = useState(null);
  const [studioState, setStudioState] = useState("idle"); // idle | preview | live | ended
  const [activeShow, setActiveShow] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [selectedDevice, setSelectedDevice] = useState("camera");
  const [devices, setDevices] = useState({ cameras: [], mics: [] });
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [selectedMic, setSelectedMic] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showTitle, setShowTitle] = useState("");
  const [showCategory, setShowCategory] = useState("entertainment");
  const [showDescription, setShowDescription] = useState("");
  const [viewerCount, setViewerCount] = useState(0);
  const [broadcastDuration, setBroadcastDuration] = useState(0);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const captureIntervalRef = useRef(null);
  const durationIntervalRef = useRef(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => {
      if (!user.is_performer) {
        toast.error("You need a performer account to broadcast.");
        window.location.href = "/";
        return;
      }
      setCurrentUser(user);
      setShowTitle(user.full_name ? `${user.full_name}'s Live Stream` : "");

      // Enumerate devices
      navigator.mediaDevices.enumerateDevices().then(devs => {
        const cameras = devs.filter(d => d.kind === "videoinput");
        const mics = devs.filter(d => d.kind === "audioinput");
        setDevices({ cameras, mics });
        if (cameras.length > 0) setSelectedCamera(cameras[0].deviceId);
        if (mics.length > 0) setSelectedMic(mics[0].deviceId);
      }).catch(() => {});
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const startPreview = async () => {
    try {
      setCameraError(null);

      // Check if running in a restricted iframe (preview/embed) — camera is blocked there
      if (window.self !== window.top) {
        const iframe = window.frameElement;
        const allowsCamera = iframe?.getAttribute("allow")?.includes("camera");
        if (!allowsCamera) {
          throw new Error(
            "Camera access is blocked in this embedded view. Click 'Open in New Tab' below to go live — your camera works fine, it's just restricted inside this preview window."
          );
        }
      }

      // Check if mediaDevices API exists at all
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(
          "Your browser doesn't support camera access. Please use Chrome, Firefox, Safari, or Edge."
        );
      }

      // Check if context is secure (HTTPS) — required for camera access
      if (location.protocol !== "https:" && location.hostname !== "localhost") {
        throw new Error(
          "Camera access requires a secure (HTTPS) connection. Please open the app over HTTPS."
        );
      }

      // Build constraints — use "ideal" not "exact" so a stale/invalid deviceId falls back gracefully
      const videoConstraints = {};
      if (selectedCamera) {
        videoConstraints.deviceId = { ideal: selectedCamera };
      } else {
        videoConstraints.width = { ideal: 1280 };
        videoConstraints.height = { ideal: 720 };
        videoConstraints.facingMode = "user";
      }

      const audioConstraints = selectedMic ? { deviceId: { ideal: selectedMic } } : true;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: audioConstraints,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true; // Prevent feedback
        await videoRef.current.play();
      }

      // Re-enumerate devices now that permission is granted — labels are available
      const devs = await navigator.mediaDevices.enumerateDevices();
      const cameras = devs.filter(d => d.kind === "videoinput");
      const mics = devs.filter(d => d.kind === "audioinput");
      setDevices({ cameras, mics });

      // Update selected device IDs to the active tracks if they were empty before
      const activeVideoTrack = stream.getVideoTracks()[0];
      const activeAudioTrack = stream.getAudioTracks()[0];
      if (activeVideoTrack) {
        const settings = activeVideoTrack.getSettings();
        if (settings.deviceId) setSelectedCamera(settings.deviceId);
      }
      if (activeAudioTrack) {
        const settings = activeAudioTrack.getSettings();
        if (settings.deviceId) setSelectedMic(settings.deviceId);
      }

      setStudioState("preview");
    } catch (err) {
      // Provide specific, actionable error messages based on error type
      let friendlyMessage;
      const errName = err.name || "";

      if (errName === "NotAllowedError" || errName === "SecurityError") {
        friendlyMessage = "Camera/microphone permission was denied. Click the camera icon in your browser's address bar and allow access, then try again.";
      } else if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
        friendlyMessage = "No camera or microphone was found on your device. Connect a camera and try again.";
      } else if (errName === "NotReadableError" || errName === "TrackStartError") {
        friendlyMessage = "Your camera is being used by another app (Zoom, OBS, another browser tab). Close that app and try again.";
      } else if (errName === "OverconstrainedError") {
        friendlyMessage = "The selected camera isn't available. It may have disconnected — refresh the page and try again.";
      } else if (errName === "AbortError") {
        friendlyMessage = "The camera connection was interrupted. Please try again.";
      } else {
        friendlyMessage = err.message || "Could not access camera/microphone. Please check permissions and try again.";
      }

      setCameraError(friendlyMessage);
    }
  };

  const startBroadcast = async () => {
    if (!showTitle.trim()) return;

    try {
      // Create the show
      const show = await base44.entities.Show.create({
        title: showTitle,
        description: showDescription || "",
        category: showCategory,
        performer_id: currentUser.id,
        performer_name: currentUser.full_name,
        performer_image: currentUser.profile_image,
        status: "live",
        viewer_count: 0,
        stream_url: "browser-camera",
      });

      setActiveShow(show);
      setStudioState("live");
      setBroadcastDuration(0);

      // Start duration timer
      durationIntervalRef.current = setInterval(() => {
        setBroadcastDuration(prev => prev + 1);
      }, 1000);

      // Start capturing frames every 2 seconds
      captureIntervalRef.current = setInterval(() => {
        captureAndUploadFrame(show.id);
      }, 2000);

      // Capture first frame immediately
      captureAndUploadFrame(show.id);
    } catch (err) {
      toast.error("Failed to start broadcast: " + err.message);
    }
  };

  const captureAndUploadFrame = async (showId) => {
    try {
      const video = videoRef.current;
      if (!video || !streamRef.current) return;

      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, 640, 360);

      // Convert to blob
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.7));

      // Upload the frame
      const { file_url } = await base44.integrations.Core.UploadFile({ file: blob });

      // Save frame URL to show
      await base44.entities.Show.update(showId, { live_frame_url: file_url });
    } catch (err) {
      console.error("Frame capture failed:", err);
    }
  };

  const endBroadcast = async () => {
    // Stop capture interval
    if (captureIntervalRef.current) clearInterval(captureIntervalRef.current);
    if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);

    // Stop media stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Update show status
    if (activeShow) {
      await base44.entities.Show.update(activeShow.id, { status: "ended" });
      queryClient.invalidateQueries(["riverside-shows"]);
    }

    setStudioState("ended");
    setActiveShow(null);
  };

  const cleanup = useCallback(() => {
    if (captureIntervalRef.current) clearInterval(captureIntervalRef.current);
    if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/30">
              <Radio className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Broadcast Studio</h1>
              <p className="text-gray-400 text-sm">Go live directly from your browser — no extra apps needed</p>
            </div>
          </div>
          <Badge className={studioState === "live" ? "bg-red-500 animate-pulse" : "bg-gray-600"}>
            {studioState === "idle" && "Ready"}
            {studioState === "preview" && "Preview"}
            {studioState === "live" && "LIVE"}
            {studioState === "ended" && "Ended"}
          </Badge>
        </div>

        {/* Embedded iframe warning */}
        {window.self !== window.top && (
          <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <p className="text-amber-200 text-sm flex-1">
              Camera access is blocked inside this preview window. To go live, open the studio in a new tab.
            </p>
            <Button size="sm" variant="outline" asChild className="border-amber-500/40 text-amber-300 hover:bg-amber-500/20 text-xs">
              <a href={window.location.href} target="_blank" rel="noopener noreferrer">
                <Monitor className="w-3 h-3 mr-1" /> Open in New Tab
              </a>
            </Button>
          </div>
        )}

        {/* Main Studio Area */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Camera / Video Area */}
          <div className="lg:col-span-2">
            <Card className="bg-black border-red-500/30 overflow-hidden">
              <div className="relative aspect-video bg-gradient-to-br from-gray-900 to-black">
                {/* Video element */}
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  playsInline
                  muted
                />

                {/* Idle State */}
                {studioState === "idle" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
                    <div className="w-24 h-24 rounded-full bg-blue-600/20 border-2 border-red-500/40 flex items-center justify-center mb-6">
                      <Camera className="w-10 h-10 text-red-400" />
                    </div>
                    <h3 className="text-white text-xl font-bold mb-2">Ready to Go Live</h3>
                    <p className="text-gray-400 text-sm mb-6 text-center max-w-xs">
                      Stream directly from your browser. No downloads or external apps needed.
                    </p>
                    <div className="flex gap-3">
                      <Button onClick={startPreview} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8">
                        <Camera className="w-4 h-4 mr-2" /> Turn On Camera
                      </Button>
                      <Button variant="outline" onClick={() => setShowSettings(!showSettings)}
                        className="border-white/20 text-gray-300 hover:text-white">
                        <Settings className="w-4 h-4 mr-2" /> Settings
                      </Button>
                    </div>
                  </div>
                )}

                {/* Preview State */}
                {studioState === "preview" && (
                  <div className="absolute top-4 left-4 z-10">
                    <Badge className="bg-yellow-500/80 text-black">Camera Preview</Badge>
                  </div>
                )}

                {/* Live State Overlay */}
                {studioState === "live" && (
                  <>
                    <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
                      <Badge className="bg-red-500 animate-pulse">
                        <span className="w-2 h-2 bg-white rounded-full mr-1.5 animate-pulse inline-block" />
                        LIVE
                      </Badge>
                      <Badge variant="outline" className="border-white/30 text-white bg-black/50">
                        {formatDuration(broadcastDuration)}
                      </Badge>
                    </div>
                    <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-lg text-white text-sm">
                      <Users className="w-4 h-4" />
                      <span>{viewerCount || 0}</span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 animate-pulse" />
                  </>
                )}

                {/* Ended State */}
                {studioState === "ended" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
                    <div className="w-20 h-20 rounded-full bg-green-600/20 border-2 border-green-500/40 flex items-center justify-center mb-4">
                      <Check className="w-8 h-8 text-green-400" />
                    </div>
                    <h3 className="text-white text-xl font-bold mb-1">Broadcast Ended</h3>
                    <p className="text-gray-400 mb-6">Your stream has ended successfully.</p>
                    <Button onClick={() => { setStudioState("idle"); setActiveShow(null); }}
                      className="bg-blue-600 hover:bg-blue-700 text-white">
                      <RefreshCw className="w-4 h-4 mr-2" /> Start New Broadcast
                    </Button>
                  </div>
                )}

                {/* Camera Error */}
                {cameraError && (
                  <div className="absolute bottom-4 left-4 right-4 bg-red-500/20 border border-red-500/40 rounded-lg p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-white text-sm font-semibold">Camera Error</p>
                      <p className="text-red-300 text-xs mt-0.5">{cameraError}</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <Button
                          size="sm"
                          onClick={startPreview}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8"
                        >
                          <RefreshCw className="w-3 h-3 mr-1" /> Try Again
                        </Button>
                        {window.self !== window.top && (
                          <Button
                            size="sm"
                            variant="outline"
                            asChild
                            className="border-white/30 text-white hover:bg-white/10 text-xs h-8"
                          >
                            <a href={window.location.href} target="_blank" rel="noopener noreferrer">
                              <Monitor className="w-3 h-3 mr-1" /> Open in New Tab
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                    <button onClick={() => setCameraError(null)} className="text-gray-400 hover:text-white flex-shrink-0">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </Card>

            {/* Controls (when not idle/ended) */}
            {(studioState === "preview" || studioState === "live") && (
              <div className="flex items-center gap-3 mt-4">
                {studioState === "preview" && (
                  <>
                    <Button onClick={() => { cleanup(); setStudioState("idle"); }}
                      variant="outline" className="border-white/20 text-gray-300">
                      <X className="w-4 h-4 mr-2" /> Cancel
                    </Button>
                    <Button onClick={startBroadcast} disabled={!showTitle.trim()}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg">
                      <Radio className="w-5 h-5 mr-2" /> Go Live Now
                    </Button>
                  </>
                )}
                {studioState === "live" && (
                  <Button onClick={endBroadcast}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold">
                    <Square className="w-5 h-5 mr-2 fill-white" /> End Broadcast
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Show Info */}
            <Card className="bg-black/40 border-white/10 p-5">
              <h3 className="text-white font-bold mb-4">Show Details</h3>
              <div className="space-y-3">
                <div>
                  <Label className="text-gray-400 text-xs mb-1 block">Title *</Label>
                  <Input
                    value={showTitle}
                    onChange={e => setShowTitle(e.target.value)}
                    placeholder="Your stream title..."
                    className="bg-black/60 border-white/10 text-white text-sm"
                    disabled={studioState === "live"}
                  />
                </div>
                <div>
                  <Label className="text-gray-400 text-xs mb-1 block">Category</Label>
                  <Select value={showCategory} onValueChange={setShowCategory} disabled={studioState === "live"}>
                    <SelectTrigger className="bg-black/60 border-white/10 text-white text-sm">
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
                  <Label className="text-gray-400 text-xs mb-1 block">Description</Label>
                  <Textarea
                    value={showDescription}
                    onChange={e => setShowDescription(e.target.value)}
                    placeholder="What's your stream about?"
                    className="bg-black/60 border-white/10 text-white text-sm h-20 resize-none"
                    disabled={studioState === "live"}
                  />
                </div>
              </div>
            </Card>

            {/* Device Settings */}
            {showSettings && (studioState === "idle" || studioState === "preview") && (
              <Card className="bg-black/40 border-white/10 p-5">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Settings className="w-4 h-4" /> Device Settings
                </h3>
                <div className="space-y-3">
                  {devices.cameras.length > 0 && (
                    <div>
                      <Label className="text-gray-400 text-xs mb-1 block">
                        <Camera className="w-3 h-3 inline mr-1" /> Camera
                      </Label>
                      <Select value={selectedCamera || ""} onValueChange={setSelectedCamera}>
                        <SelectTrigger className="bg-black/60 border-white/10 text-white text-sm">
                          <SelectValue placeholder="Select camera" />
                        </SelectTrigger>
                        <SelectContent>
                          {devices.cameras.map(c => (
                            <SelectItem key={c.deviceId} value={c.deviceId}>
                              {c.label || `Camera ${devices.cameras.indexOf(c) + 1}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {devices.mics.length > 0 && (
                    <div>
                      <Label className="text-gray-400 text-xs mb-1 block">
                        <Mic className="w-3 h-3 inline mr-1" /> Microphone
                      </Label>
                      <Select value={selectedMic || ""} onValueChange={setSelectedMic}>
                        <SelectTrigger className="bg-black/60 border-white/10 text-white text-sm">
                          <SelectValue placeholder="Select microphone" />
                        </SelectTrigger>
                        <SelectContent>
                          {devices.mics.map(m => (
                            <SelectItem key={m.deviceId} value={m.deviceId}>
                              {m.label || `Mic ${devices.mics.indexOf(m) + 1}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                <Button
                  onClick={() => { setShowSettings(false); if (studioState === "preview") { cleanup(); startPreview(); } }}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm">
                  <RefreshCw className="w-3 h-3 mr-2" /> Apply & Restart Preview
                </Button>
              </Card>
            )}

            {/* Broadcast Tips */}
            <Card className="bg-black/40 border-amber-500/20 p-5">
              <h3 className="text-amber-400 font-bold text-sm mb-3 flex items-center gap-2">
                <Smartphone className="w-4 h-4" /> Tips
              </h3>
              <ul className="space-y-2 text-xs text-gray-400">
                <li className="flex items-start gap-2">
                  <Wifi className="w-3 h-3 mt-0.5 text-amber-400 flex-shrink-0" />
                  Use a stable internet connection for best quality
                </li>
                <li className="flex items-start gap-2">
                  <Mic className="w-3 h-3 mt-0.5 text-amber-400 flex-shrink-0" />
                  Speak clearly and engage with your viewers in chat
                </li>
                <li className="flex items-start gap-2">
                  <Monitor className="w-3 h-3 mt-0.5 text-amber-400 flex-shrink-0" />
                  The live preview updates every few seconds for viewers
                </li>
              </ul>
            </Card>

            {/* Need external software? */}
            <Card className="bg-black/40 border-white/10 p-5">
              <p className="text-gray-500 text-xs leading-relaxed">
                For higher quality video streaming with external software (OBS, etc.), use the{" "}
                <a href={createPageUrl ? createPageUrl("Riverside") : "#"} className="text-blue-400 hover:underline">Riverside Studio</a>{" "}
                for RTMP configuration.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}