import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, User, Bell, Save, CheckCircle } from "lucide-react";

const EMAIL_PREFS = [
  { key: "email_live", label: "Performer goes live", description: "Get notified when someone you follow starts streaming" },
  { key: "email_shows", label: "Upcoming show reminders", description: "Reminders before a scheduled show starts" },
  { key: "email_follows", label: "New follower alerts", description: "When someone new follows you" },
  { key: "email_gifts", label: "Gift received", description: "When you receive a gift from a fan" },
  { key: "email_promotions", label: "Promotions & news", description: "Platform updates, deals, and announcements" },
];

export default function Settings() {
  const [user, setUser] = useState(null);
  const [displayName, setDisplayName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);

  const [emailPrefs, setEmailPrefs] = useState(() => {
    try {
      const stored = localStorage.getItem("email_prefs");
      return stored
        ? JSON.parse(stored)
        : { email_live: true, email_shows: true, email_follows: false, email_gifts: true, email_promotions: false };
    } catch {
      return { email_live: true, email_shows: true, email_follows: false, email_gifts: true, email_promotions: false };
    }
  });

  useEffect(() => {
    base44.auth.me().then((u) => {
      setUser(u);
      setDisplayName(u.full_name || "");
      setProfileImage(u.profile_image || "");
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const saveMutation = useMutation({
    mutationFn: async () => {
      await base44.auth.updateMe({ profile_image: profileImage });
      localStorage.setItem("email_prefs", JSON.stringify(emailPrefs));
    },
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setProfileImage(file_url);
    setUploading(false);
  };

  const togglePref = (key) => setEmailPrefs((prev) => ({ ...prev, [key]: !prev[key] }));

  if (!user) return null;

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Settings</h1>
          <p className="text-gray-400">Manage your profile and notification preferences</p>
        </div>

        {/* Profile Section */}
        <Card className="bg-black/40 border-white/10 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <User className="w-5 h-5 text-red-400" />
            Profile
          </h2>

          {/* Avatar */}
          <div className="flex items-center gap-5 mb-6">
            <div className="relative flex-shrink-0">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-blue-600" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                  {displayName?.[0] || "?"}
                </div>
              )}
              <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center cursor-pointer transition-colors">
                <Camera className="w-3.5 h-3.5 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
            <div>
              <p className="text-white font-medium">{displayName}</p>
              <p className="text-gray-500 text-sm">{user.email}</p>
              {uploading && <p className="text-red-400 text-xs mt-1">Uploading…</p>}
            </div>
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Display Name</label>
            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your display name"
              className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500"
            />
            <p className="text-xs text-gray-600 mt-1">This is how other users see you across the platform.</p>
          </div>
        </Card>

        {/* Email Notifications Section */}
        <Card className="bg-black/40 border-white/10 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
            <Bell className="w-5 h-5 text-red-400" />
            Email Notifications
          </h2>
          <p className="text-xs text-gray-500 mb-5">Choose which emails you'd like to receive.</p>

          <div className="space-y-3">
            {EMAIL_PREFS.map(({ key, label, description }) => {
              const enabled = emailPrefs[key];
              return (
                <div
                  key={key}
                  onClick={() => togglePref(key)}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                    enabled
                      ? "border-blue-600/40 bg-blue-600/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  }`}
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="text-white font-medium text-sm">{label}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{description}</p>
                  </div>
                  <div className={`flex-shrink-0 w-10 h-6 rounded-full transition-colors relative ${enabled ? "bg-blue-600" : "bg-gray-700"}`}>
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${enabled ? "left-5" : "left-1"}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Save */}
        <div className="flex items-center gap-3">
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || uploading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8"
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