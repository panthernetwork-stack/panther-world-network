import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Heart, Gift as GiftIcon, Calendar, Plus, Trash2, TrendingUp, DollarSign, Mic, Radio, Clock, BadgeCheck } from "lucide-react";
import { toast } from "sonner";
import CreateShowModal from "../components/performer/CreateShowModal";
import PerformerFeed from "@/components/performer-profile/PerformerFeed";
import DashboardCharts from "../components/performer/DashboardCharts";
import DailyGiftEarnings from "../components/performer/DailyGiftEarnings";
import MonthlyEarningsSummary from "../components/performer/MonthlyEarningsSummary";
import MonthlySummaryChart from "../components/performer/MonthlySummaryChart";
import RealtimeStatsPanel from "../components/performer/RealtimeStatsPanel";
import ShowRtmpConfig from "../components/performer/ShowRtmpConfig";

export default function PerformerDashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => {
      if (!user.is_performer) {
        toast.error("You need to be a performer to access this page");
        window.location.href = "/";
      }
      setCurrentUser(user);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: shows } = useQuery({
    queryKey: ['my-shows', currentUser?.id],
    queryFn: () => base44.entities.Show.filter({ performer_id: currentUser.id }, '-created_date'),
    initialData: [],
    enabled: !!currentUser,
  });

  const { data: followers } = useQuery({
    queryKey: ['followers', currentUser?.id],
    queryFn: () => base44.entities.Follow.filter({ performer_id: currentUser.id }),
    initialData: [],
    enabled: !!currentUser,
  });

  const { data: gifts } = useQuery({
    queryKey: ['gifts', currentUser?.id],
    queryFn: () => base44.entities.Gift.filter({ to_performer_id: currentUser.id }),
    initialData: [],
    enabled: !!currentUser,
  });

  const deleteShowMutation = useMutation({
    mutationFn: (showId) => base44.entities.Show.delete(showId),
    onSuccess: () => {
      queryClient.invalidateQueries(['my-shows']);
    },
  });

  const updateShowStatusMutation = useMutation({
    mutationFn: ({ showId, status }) => base44.entities.Show.update(showId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['my-shows']);
    },
  });

  const liveShows = shows.filter(s => s.status === 'live');
  const upcomingShows = shows.filter(s => s.status === 'scheduled');
  const pastShows = shows.filter(s => s.status === 'ended');
  const totalGifts = gifts.reduce((sum, gift) => sum + gift.amount, 0);

  if (!currentUser) return null;

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">My Studio</h1>
            <p className="text-gray-300">Manage your shows and connect with fans</p>
            {!currentUser.is_verified && (
              <div className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-sm">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-amber-300">Verification pending — </span>
                <Link to={createPageUrl("Profile")} className="text-amber-400 underline hover:text-amber-300">
                  complete your profile
                </Link>
                <span className="text-amber-300"> for admin review</span>
              </div>
            )}
            {currentUser.is_verified && (
              <div className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg text-sm">
                <BadgeCheck className="w-4 h-4 text-blue-400" />
                <span className="text-blue-300">Verified Performer</span>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <Link to={createPageUrl("BroadcastStudio")}>
              <Button className="bg-gradient-to-r from-blue-600 to-pink-600 hover:from-blue-700 hover:to-pink-700 text-white font-bold shadow-lg shadow-blue-600/30">
                <Radio className="w-4 h-4 mr-2" />
                Go Live Now
              </Button>
            </Link>
            <Link to={createPageUrl("Riverside")}>
              <Button variant="outline" className="border-blue-500/40 text-blue-400 hover:bg-blue-500/10 text-sm">
                <Mic className="w-4 h-4 mr-2" />
                Advanced RTMP
              </Button>
            </Link>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Schedule Show
            </Button>
          </div>
        </div>

        {/* Performer Feed (Post Creation) */}
        {currentUser && (
          <section className="mb-12">
            <PerformerFeed performerId={currentUser.id} isOwner={true} />
          </section>
        )}

        {/* Real-time Stats */}
        <RealtimeStatsPanel performerId={currentUser?.id} />

        {/* Summary Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16 rounded-2xl overflow-hidden bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-blue-500/10 border border-white/10 p-8 md:p-12"
        >
          <div className="flex items-center gap-2 mb-8">
            <TrendingUp className="w-5 h-5 text-pink-400" />
            <h2 className="text-lg font-semibold text-white">Your Summary</h2>
          </div>
          <div className="grid grid-cols-2 gap-8 md:gap-16">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex items-center gap-4"
            >
              <motion.div 
                className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center flex-shrink-0"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <DollarSign className="w-6 h-6 text-yellow-400" />
              </motion.div>
              <div>
                <p className="text-gray-400 text-sm mb-0.5">Total Earnings</p>
                <p className="text-3xl md:text-4xl font-bold text-white">${totalGifts.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-0.5">from gifts &amp; tips</p>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex items-center gap-4"
            >
              <motion.div 
                className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center flex-shrink-0"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Heart className="w-6 h-6 text-pink-400" />
              </motion.div>
              <div>
                <p className="text-gray-400 text-sm mb-0.5">Total Followers</p>
                <p className="text-3xl md:text-4xl font-bold text-white">{followers.length.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-0.5">fans following you</p>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, staggerChildren: 0.1 }}
        >
          {[
            { label: "Total Followers", value: followers.length, icon: Heart, color: "pink" },
            { label: "Total Shows", value: shows.length, icon: Calendar, color: "purple" },
            { label: "Total Gifts", value: `$${totalGifts}`, icon: GiftIcon, color: "yellow" },
            { label: "Live Now", value: liveShows.length, icon: Users, color: "blue" }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Card className={`bg-gradient-to-br from-${stat.color}-500/20 to-${stat.color}-500/5 border-${stat.color}-500/20 p-8 h-full transition-all hover:border-${stat.color}-500/40`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400 mb-2">{stat.label}</p>
                      <p className="text-3xl font-bold text-white">{stat.value}</p>
                    </div>
                    <motion.div
                      whileHover={{ scale: 1.15 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      <Icon className={`w-12 h-12 text-${stat.color}-500 opacity-50`} />
                    </motion.div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Monthly Summary Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-8"
        >
          <MonthlySummaryChart performerId={currentUser?.id} />
        </motion.div>

        {/* Monthly Earnings Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mb-8"
        >
          <MonthlyEarningsSummary performerId={currentUser?.id} />
        </motion.div>

        {/* Daily Gift Earnings Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mb-8"
        >
          <DailyGiftEarnings performerId={currentUser?.id} />
        </motion.div>

        {/* Charts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mb-12"
        >
          <DashboardCharts shows={shows} totalGifts={totalGifts} />
        </motion.div>

        {/* Live Shows */}
        {liveShows.length > 0 && (
          <section className="mb-20">
            <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
              <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              Currently Live
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveShows.map((show) => (
                <Card key={show.id} className="bg-black/40 border-red-500/40 p-8">
                  <Badge className="mb-3 bg-red-500 animate-pulse">LIVE</Badge>
                  <h3 className="font-semibold text-white mb-2 text-lg">{show.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-300 mb-4">
                    <Users className="w-4 h-4" />
                    <span>{show.viewer_count} watching</span>
                  </div>
                  <div className="flex gap-2 mb-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateShowStatusMutation.mutate({ showId: show.id, status: 'ended' })}
                      className="flex-1 border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                    >
                      End Stream
                    </Button>
                  </div>
                  <ShowRtmpConfig show={show} />
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming Shows */}
        <section className="mb-20">
          <h2 className="text-2xl font-bold text-white mb-8">Upcoming Shows</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingShows.map((show) => (
              <Card key={show.id} className="bg-black/40 border-purple-500/20 p-8">
                <Badge className="mb-3 bg-purple-500">{show.category}</Badge>
                <h3 className="font-semibold text-white mb-2 text-lg">{show.title}</h3>
                <p className="text-sm text-gray-400 mb-4">{show.description}</p>
                <p className="text-sm text-gray-300 mb-4">
                  {new Date(show.scheduled_time).toLocaleString()}
                </p>
                <div className="flex gap-2 flex-wrap mb-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateShowStatusMutation.mutate({ showId: show.id, status: 'live' })}
                    className="flex-1 border-green-500 text-green-400 hover:bg-green-500 hover:text-white"
                  >
                    Start Live
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteShowMutation.mutate(show.id)}
                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <ShowRtmpConfig show={show} />
              </Card>
            ))}
            {upcomingShows.length === 0 && (
              <Card className="bg-black/40 border-purple-500/20 p-12 col-span-full">
                <div className="text-center">
                  <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No upcoming shows</h3>
                  <p className="text-gray-400 mb-6">Schedule your next show to connect with fans</p>
                  <Button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-gradient-to-r from-pink-500 to-purple-600"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Show
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </section>

        {/* Recent Followers */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-8">Recent Followers</h2>
          <Card className="bg-black/40 border-pink-500/20 p-8">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {followers.slice(0, 12).map((follower) => (
                <div key={follower.id} className="text-center">
                  <div className="w-16 h-16 mx-auto mb-2 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xl">
                    {follower.fan_name[0]}
                  </div>
                  <p className="text-sm text-white line-clamp-1">{follower.fan_name}</p>
                </div>
              ))}
            </div>
            {followers.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                No followers yet. Share your profile to grow your fanbase!
              </div>
            )}
          </Card>
        </section>
      </div>

      {showCreateModal && (
        <CreateShowModal
          performer={currentUser}
          onClose={() => setShowCreateModal(false)}
        />
      )}

    </div>
  );
}