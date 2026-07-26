import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Heart, Gift, UserPlus, Radio, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import moment from "moment";
import { useTranslation } from "@/lib/TranslationContext";

const iconMap = {
  follow: UserPlus,
  gift: Gift,
  subscription: Heart,
  show_reminder: Bell,
  show_started: Radio,
  system: Bell,
};

const colorMap = {
  follow: "text-blue-400",
  gift: "text-yellow-400",
  subscription: "text-pink-400",
  show_reminder: "text-purple-400",
  show_started: "text-red-400",
  system: "text-gray-400",
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const ref = useRef(null);
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: notifications } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => base44.entities.Notification.filter(
      { user_id: user.id },
      '-created_date',
      20
    ),
    initialData: [],
    enabled: !!user,
    refetchInterval: 30000,
  });

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.is_read);
    await Promise.all(unread.map(n =>
      base44.entities.Notification.update(n.id, { is_read: true })
    ));
    queryClient.invalidateQueries(['notifications']);
  };

  if (!user) return null;

  const Icon = Bell;

  return (
    <div ref={ref} className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(!open)}
        className="relative text-gray-400 hover:text-white"
      >
        <Icon className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between p-3 border-b border-white/10">
              <h3 className="font-bold text-white text-sm">{t("notif.title")}</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  {t("notif.markAllRead")}
                </button>
              )}
            </div>

            <ScrollArea className="max-h-[350px]">
              {notifications.length === 0 ? (
                <div className="p-6 text-center">
                  <Bell className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">{t("notif.empty")}</p>
                </div>
              ) : (
                notifications.map((n) => {
                  const NIcon = iconMap[n.type] || Bell;
                  return (
                    <Link
                      key={n.id}
                      to={
                        n.related_show_id
                          ? createPageUrl(`LiveShow?id=${n.related_show_id}`)
                          : n.related_user_id
                          ? createPageUrl(`PerformerProfile?id=${n.related_user_id}`)
                          : "#"
                      }
                      onClick={() => {
                        setOpen(false);
                        if (!n.is_read) {
                          base44.entities.Notification.update(n.id, { is_read: true });
                          queryClient.invalidateQueries(['notifications']);
                        }
                      }}
                      className={`block p-3 hover:bg-white/5 transition-colors border-b border-white/5 ${
                        !n.is_read ? "bg-blue-500/5" : ""
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className={`mt-0.5 ${colorMap[n.type]}`}>
                          <NIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white font-medium line-clamp-1">
                            {n.title}
                          </p>
                          <p className="text-xs text-gray-400 line-clamp-2 mt-0.5">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-gray-600 mt-1">
                            {moment(n.created_date).fromNow()}
                          </p>
                        </div>
                        {!n.is_read && (
                          <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                        )}
                      </div>
                    </Link>
                  );
                })
              )}
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}