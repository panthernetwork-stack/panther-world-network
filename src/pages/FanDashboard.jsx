import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Heart, Calendar, Bell, Crown, Gift, CheckCircle2 } from "lucide-react";
import FanHistory from "../components/fan/FanHistory";
import { toast } from "sonner";

export default function FanDashboard() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: following } = useQuery({
    queryKey: ['following', currentUser?.id],
    queryFn: () => base44.entities.Follow.filter({ fan_id: currentUser.id }),
    initialData: [],
    enabled: !!currentUser,
  });

  const { data: shows } = useQuery({
    queryKey: ['shows'],
    queryFn: () => base44.entities.Show.list('-created_date'),
    initialData: [],
  });

  const { data: performers } = useQuery({
    queryKey: ['performers'],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.filter(u => u.is_performer);
    },
    initialData: [],
  });

  const { data: subscriptions } = useQuery({
    queryKey: ['my-subscriptions', currentUser?.id],
    queryFn: () => base44.entities.Subscription.filter({ 
      fan_id: currentUser.id,
      status: 'active'
    }),
    initialData: [],
    enabled: !!currentUser,
  });

  const followedPerformerIds = following.map(f => f.performer_id);
  const followedShows = shows.filter(s => followedPerformerIds.includes(s.performer_id));
  const liveShows = followedShows.filter(s => s.status === 'live');
  const upcomingShows = followedShows.filter(s => s.status === 'scheduled');
  const hasMultipleSubscriptions = subscriptions.length > 1;

  if (!currentUser) return null;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-bold text-white">My Following</h1>
            {hasMultipleSubscriptions && (
              <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold px-3 py-1">
                <Crown className="w-4 h-4 mr-1" />
                Supporter
              </Badge>
            )}
          </div>
          <p className="text-gray-300">Stay updated with your favorite performers</p>
          <Link to={createPageUrl("GiftHistory")} className="mt-4 inline-block">
            <Button variant="outline" size="sm" className="border-yellow-500/40 text-yellow-400 hover:bg-yellow-500/20">
              <Gift className="w-4 h-4 mr-2" />
              View Gift History
            </Button>
          </Link>
        </div>

        {/* Live Now Section */}
        {liveShows.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              <h2 className="text-2xl font-bold text-white">Live Now</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveShows.map((show) => (
                <Link key={show.id} to={createPageUrl(`LiveShow?id=${show.id}`)}>
                  <Card className="group relative overflow-hidden bg-black/40 border-red-500/40 hover:border-red-500 transition-all cursor-pointer">
                    <div className="relative h-48">
                      <img
                        src={show.thumbnail || 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400'}
                        alt={show.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                      <Badge className="absolute top-3 left-3 bg-red-500">
                        <span className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse" />
                        LIVE
                      </Badge>
                      <div className="absolute bottom-3 right-3 bg-black/80 px-2 py-1 rounded flex items-center gap-1 text-white text-sm">
                        <Users className="w-4 h-4" />
                        {show.viewer_count}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-white mb-2 line-clamp-1">{show.title}</h3>
                      <div className="flex items-center gap-2">
                        <img
                          src={show.performer_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                          alt={show.performer_name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <p className="text-sm text-gray-400">{show.performer_name}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming Shows */}
        {upcomingShows.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="w-6 h-6 text-purple-400" />
              <h2 className="text-2xl font-bold text-white">Upcoming Shows</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingShows.map((show) => (
                <Card key={show.id} className="bg-black/40 border-purple-500/20 hover:border-purple-500 transition-all">
                  <div className="p-6">
                    <Badge className="mb-3 bg-purple-500">{show.category}</Badge>
                    <h3 className="font-semibold text-white mb-2 text-lg">{show.title}</h3>
                    <div className="flex items-center gap-2 mb-4">
                      <img
                        src={show.performer_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                        alt={show.performer_name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <p className="text-sm text-gray-400">{show.performer_name}</p>
                    </div>
                    <p className="text-sm text-gray-300 mb-4">
                      {new Date(show.scheduled_time).toLocaleString()}
                    </p>
                    <Button
                      variant="outline"
                      className="w-full border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white"
                      onClick={async () => {
                        try {
                          const existing = await base44.entities.ShowReminder.filter({
                            show_id: show.id,
                            user_id: currentUser.id
                          });
                          if (existing.length > 0) {
                            toast.info("You already have a reminder set for this show.");
                            return;
                          }
                          await base44.entities.ShowReminder.create({
                            show_id: show.id,
                            user_id: currentUser.id,
                            user_email: currentUser.email,
                            user_name: currentUser.full_name,
                            show_title: show.title,
                            scheduled_time: show.scheduled_time,
                            performer_name: show.performer_name
                          });
                          toast.success(`Reminder set! You'll receive an email before "${show.title}" starts.`);
                        } catch (e) {
                          toast.error("Failed to set reminder. Please try again.");
                        }
                      }}
                    >
                      <Bell className="w-4 h-4 mr-2" />
                      Set Reminder
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* History */}
        <FanHistory userId={currentUser?.id} />

        {/* Following List */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Heart className="w-6 h-6 text-pink-400" />
            <h2 className="text-2xl font-bold text-white">Following ({following.length})</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {following.map((follow) => {
              const performerShows = shows.filter(s => s.performer_id === follow.performer_id);
              const nextShow = performerShows.find(s => s.status === 'scheduled');
              const isLive = performerShows.some(s => s.status === 'live');
              return (
              <Link key={follow.id} to={createPageUrl(`PerformerProfile?id=${follow.performer_id}`)}>
                <Card className="group bg-black/40 border-pink-500/20 hover:border-pink-500 transition-all cursor-pointer p-4">
                  <div className="relative mb-3">
                    <img
                      src={follow.performer_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200'}
                      alt={follow.performer_name}
                      className="w-full aspect-square rounded-xl object-cover group-hover:scale-105 transition-transform"
                    />
                    {isLive && (
                      <div className="absolute top-2 left-2">
                        <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                          LIVE
                        </span>
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-white text-sm text-center line-clamp-1 mb-1">
                    {follow.performer_name}
                  </h3>
                  {nextShow && (
                    <p className="text-[10px] text-gray-400 text-center">
                      Next: {new Date(nextShow.scheduled_time).toLocaleDateString()}
                    </p>
                  )}
                  {!nextShow && !isLive && (
                    <p className="text-[10px] text-gray-600 text-center">No upcoming shows</p>
                  )}
                </Card>
              </Link>
            )})}
          </div>
          {following.length === 0 && (
          <Card className="bg-black/40 border-pink-500/20 p-12">
            <div className="text-center">
              <Heart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No performers yet</h3>
              <p className="text-gray-400 mb-2">Start following performers to see their updates here</p>
              <p className="text-gray-500 text-sm mb-6">Here are some top performers to get you started:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {(() => {
                  const topPerformers = [...performers]
                    .sort((a, b) => (b.follower_count || 0) - (a.follower_count || 0))
                    .slice(0, 6);
                  return topPerformers.map((p) => (
                    <Link key={p.id} to={createPageUrl(`PerformerProfile?id=${p.id}`)}>
                      <div className="text-center group cursor-pointer">
                        <img
                          src={p.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200'}
                          alt={p.full_name}
                          className="w-16 h-16 rounded-full object-cover mx-auto mb-2 ring-2 ring-pink-500/30 group-hover:ring-pink-500 transition-all"
                        />
                        <p className="text-sm text-white font-semibold line-clamp-1">{p.full_name}</p>
                        <p className="text-xs text-gray-400">{p.follower_count || 0} followers</p>
                      </div>
                    </Link>
                  ));
                })()}
              </div>
              <Link to={createPageUrl("Browse")}>
                <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                  Browse All Performers
                </Button>
              </Link>
            </div>
          </Card>
          )}
        </section>
      </div>
    </div>
  );
}