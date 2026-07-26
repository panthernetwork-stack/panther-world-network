import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Bell, ArrowLeft, Users } from "lucide-react";
import { motion } from "framer-motion";

export default function FanPreferences() {
  const [currentUser, setCurrentUser] = useState(null);
  const [notificationPrefs, setNotificationPrefs] = useState({});
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => {
      setCurrentUser(user);
      // Load saved preferences from localStorage
      const saved = localStorage.getItem(`notifications_${user.id}`);
      if (saved) {
        setNotificationPrefs(JSON.parse(saved));
      }
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: followers } = useQuery({
    queryKey: ['my-followers', currentUser?.id],
    queryFn: () => base44.entities.Follow.filter({ fan_id: currentUser.id }, '-created_date'),
    initialData: [],
    enabled: !!currentUser,
  });

  const savePreference = (performerId, enabled) => {
    const updated = {
      ...notificationPrefs,
      [performerId]: enabled
    };
    setNotificationPrefs(updated);
    localStorage.setItem(`notifications_${currentUser.id}`, JSON.stringify(updated));
    
    // Request notification permission if enabling
    if (enabled && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  const toggleAllNotifications = () => {
    const allEnabled = followers.length > 0 && 
      followers.every(f => notificationPrefs[f.performer_id] === true);
    
    const updated = {};
    followers.forEach(f => {
      updated[f.performer_id] = !allEnabled;
    });
    
    setNotificationPrefs(updated);
    localStorage.setItem(`notifications_${currentUser.id}`, JSON.stringify(updated));
    
    if (!allEnabled && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  if (!currentUser) return null;

  const allEnabled = followers.length > 0 && 
    followers.every(f => notificationPrefs[f.performer_id] === true);
  const anyEnabled = followers.some(f => notificationPrefs[f.performer_id] === true);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link to={createPageUrl("FanDashboard")}>
            <Button variant="ghost" className="mb-4 text-pink-400 hover:text-pink-300 pl-0">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Notification Preferences</h1>
              <p className="text-gray-400">Get notified when your favorite performers go live</p>
            </div>
          </div>
        </div>

        {/* Info Card */}
        <Card className="bg-blue-500/10 border-blue-500/30 p-4 mb-6">
          <p className="text-blue-300 text-sm">
            Enable push notifications to receive alerts on your browser when followed performers start streaming.
          </p>
        </Card>

        {/* Global Control */}
        {followers.length > 0 && (
          <Card className="bg-black/40 border-purple-500/20 p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-white mb-1">Enable All Notifications</h2>
                <p className="text-sm text-gray-400">Turn on notifications for all {followers.length} followed performer{followers.length !== 1 ? 's' : ''}</p>
              </div>
              <Switch
                checked={allEnabled}
                onCheckedChange={toggleAllNotifications}
              />
            </div>
          </Card>
        )}

        {/* Performers List */}
        {followers.length === 0 ? (
          <Card className="bg-black/40 border-white/10 p-12 text-center">
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Followed Performers</h3>
            <p className="text-gray-400 mb-6">Start following performers to manage their notifications</p>
            <Link to={createPageUrl("Browse")}>
              <Button className="bg-gradient-to-r from-pink-500 to-purple-600">
                Browse Performers
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {followers.map((follow, index) => (
              <motion.div
                key={follow.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`p-4 flex items-center justify-between transition-all ${
                  notificationPrefs[follow.performer_id]
                    ? 'bg-purple-500/10 border-purple-500/30'
                    : 'bg-black/40 border-white/10'
                }`}>
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <img
                      src={follow.performer_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                      alt={follow.performer_name}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-white truncate">{follow.performer_name}</p>
                      <p className="text-xs text-gray-400">
                        {notificationPrefs[follow.performer_id] ? 'Notifications enabled' : 'Notifications disabled'}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={notificationPrefs[follow.performer_id] === true}
                    onCheckedChange={(checked) => savePreference(follow.performer_id, checked)}
                  />
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Notification Status */}
        {followers.length > 0 && (
          <Card className="bg-black/40 border-white/10 p-4 mt-8">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Notifications Enabled:</p>
              <Badge className={anyEnabled ? "bg-green-500" : "bg-gray-600"}>
                {followers.filter(f => notificationPrefs[f.performer_id] === true).length} / {followers.length}
              </Badge>
            </div>
            {anyEnabled && 'Notification' in window && Notification.permission === 'denied' && (
              <p className="text-xs text-yellow-400 mt-3">
                ⚠️ Browser notifications are blocked. Enable them in your browser settings to receive alerts.
              </p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}