import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { User, Camera, Bell, BellOff, Save, CheckCircle } from "lucide-react";

const NOTIFICATION_PREFS = [
  { key: "notify_live", label: "When a performer goes live", description: "Get notified when someone you follow starts streaming" },
  { key: "notify_shows", label: "Upcoming show reminders", description: "Reminders 5 minutes before a scheduled show starts" },
  { key: "notify_follows", label: "New follower alerts", description: "When someone new follows you" },
  { key: "notify_gifts", label: "Gift received alerts", description: "When you receive a gift from a fan" },
];

export default function FanSettings() {
  const [currentUser, setCurrentUser] = useState(null);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saved, setSaved] = useState(false);

  // Load notification prefs from localStorage
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try {
      const stored = localStorage.getItem("notif_prefs");
      return stored ? JSON.parse(stored) : {
        notify_live: true,
        notify_shows: true,
        notify_follows: false,
        notify_gifts: true,
      };
    } catch {
      return { notify_live: true, notify_shows: true, notify_follows: false, notify_gifts: true };
    }
  });

  useEffect(() => {
    base44.auth.me().then(user => {
      setCurrentUser(user);
      setDisplayName(user.full_name || "");
      setBio(user.bio || "");
      setProfileImage(user.profile_image || "");
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const saveMutation = useMutation({
    mutationFn: async () => {
      await base44.auth.updateMe({ profile_image: profileImage, bio });
      localStorage.setItem("notif_prefs", JSON.stringify(notifPrefs));
    },
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setProfileImage(file_url);
    setUploadingImage(false);
  };

  const togglePref = (key) => {
    setNotifPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (!currentUser) return null;

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Profile Settings</h1>
          <p className="text-gray-400">Update your display name, photo, and notification preferences</p>
        </div>

        {/* Profile Info */}
        <Card className="bg-black/40 border-white/10 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <User className="w-5 h-5 text-pink-400" />
            Profile Info
          </h2>

          {/* Avatar */}
          <div className="flex items-center gap-5 mb-6">
            <div className="relative">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-20 h-20 rounded-full object-cover border-2 border-pink-500"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                  {displayName?.[0] || "?"}
                </div>
              )}
              <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-pink-500 hover:bg-pink-600 rounded-full flex items-center justify-center cursor-pointer transition-colors">
                <Camera className="w-3.5 h-3.5 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
            <div>
              <p className="text-white font-medium">{displayName}</p>
              <p className="text-gray-500 text-sm">{currentUser.email}</p>
              {uploadingImage && <p className="text-pink-400 text-xs mt-1">Uploading…</p>}
            </div>
          </div>

          {/* Display Name */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1.5">Display Name</label>
            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your display name"
              className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-pink-500"
            />
            <p className="text-xs text-gray-600 mt-1">This is how other users see you across the platform.</p>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Short Bio</label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others a little about yourself…"
              maxLength={200}
              rows={3}
              className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-pink-500 resize-none"
            />
            <p className="text-xs text-gray-600 mt-1">{bio.length}/200 characters</p>
          </div>
        </Card>

        {/* Notification Preferences */}
        <Card className="bg-black/40 border-white/10 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <Bell className="w-5 h-5 text-purple-400" />
            Notification Preferences
          </h2>

          <div className="space-y-3">
            {NOTIFICATION_PREFS.map(({ key, label, description }) => {
              const enabled = notifPrefs[key];
              return (
                <div
                  key={key}
                  onClick={() => togglePref(key)}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                    enabled
                      ? "border-purple-500/40 bg-purple-500/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  }`}
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="text-white font-medium text-sm">{label}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{description}</p>
                  </div>
                  <div className={`flex-shrink-0 w-10 h-6 rounded-full transition-colors relative ${enabled ? "bg-purple-500" : "bg-gray-700"}`}>
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${enabled ? "left-5" : "left-1"}`} />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-gray-600 mt-4">
            Browser notifications require permission. Show reminders use your browser's notification system.
          </p>
        </Card>

        {/* Save */}
        <div className="flex items-center gap-3">
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || uploadingImage}
            className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 px-8"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? "Saving…" : "Save Changes"}
          </Button>
          {saved && (
            <div className="flex items-center gap-1.5 text-green-400 text-sm">
              <CheckCircle className="w-4 h-4" />
              Saved!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}