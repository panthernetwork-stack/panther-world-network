import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Users, TrendingUp, Radio, Video, Upload } from "lucide-react";
import { motion } from "framer-motion";
import FadeIn from "@/components/ui/FadeIn";
import WelcomeOnboarding from "@/components/onboarding/WelcomeOnboarding";

export default function Home() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    let timer;
    base44.auth.me().then(u => {
      setUser(u);
      setUserLoading(false);
      if (u) {
        // Onboarding tied to the user account, delayed so the page settles first
        const done = localStorage.getItem(`pwn_onboarding_done_${u.id}`);
        if (!done) {
          timer = setTimeout(() => setShowOnboarding(true), 1200);
        }
      }
    }).catch(() => {
      setUser(null);
      setUserLoading(false);
    });
    return () => clearTimeout(timer);
  }, []);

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

  const { data: introVideos } = useQuery({
    queryKey: ['introVideo'],
    queryFn: () => base44.entities.IntroVideo.list(),
    initialData: [],
  });

  const introVideo = introVideos?.[0];

  const uploadMutation = useMutation({
    mutationFn: async (file) => {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      if (introVideo) {
        await base44.entities.IntroVideo.update(introVideo.id, { video_url: file_url });
      } else {
        await base44.entities.IntroVideo.create({ video_url: file_url });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['introVideo'] });
    },
  });

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
    e.target.value = '';
  };

  const liveShows = shows.filter(s => s.status === 'live');
  const featuredShow = liveShows[0];

  return (
    <div className="min-h-screen bg-[#0F0F0F]">

      {showOnboarding && user && (
        <WelcomeOnboarding
          onDismiss={() => {
            localStorage.setItem(`pwn_onboarding_done_${user.id}`, "true");
            setShowOnboarding(false);
          }}
        />
      )}

      {/* Hero Section */}
      {featuredShow ? (
        <div className="relative h-[520px] bg-black overflow-hidden">
          {/* Layer 1: Deep forest / outdoor nature base */}
          <div
            className="absolute inset-0 bg-cover bg-center scale-110"
            style={{ backgroundImage: "url(https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600)" }}
          />
          {/* Layer 2: Radio studio desk / equipment texture blended in */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35 mix-blend-screen"
            style={{ backgroundImage: "url(https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1400)" }}
          />
          {/* Layer 3: Show thumbnail overlay */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: `url(${featuredShow.thumbnail || 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=1200'})` }}
          />
          {/* Cinematic gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-black/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-red-950/50 via-transparent to-emerald-950/25" />
          {/* Vignette */}
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.65) 100%)" }} />
          {/* Radio wave rings */}
          <div className="absolute top-8 right-12 opacity-20 pointer-events-none hidden md:block">
            <div className="w-48 h-48 rounded-full border border-red-500 animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-4 rounded-full border border-red-400 animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
            <div className="absolute inset-10 rounded-full border border-red-300 animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }} />
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600" />

          <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-end pb-14">
            <motion.div
              className="text-white max-w-2xl"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="mb-4 bg-blue-600 text-white font-bold uppercase tracking-widest rounded px-3 py-1 border-0 animate-pulse">
                <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse inline-block" />
                LIVE NOW
              </Badge>
              <h1 className="text-5xl md:text-6xl font-black mb-4 uppercase tracking-tight text-white drop-shadow-lg">
                {featuredShow.title}
              </h1>
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={featuredShow.performer_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                  alt={featuredShow.performer_name}
                  className="w-12 h-12 rounded object-cover border-2 border-blue-600"
                />
                <div>
                  <p className="font-bold text-lg text-white">{featuredShow.performer_name}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Users className="w-4 h-4 text-red-500" />
                    <span>{featuredShow.viewer_count} watching</span>
                  </div>
                </div>
              </div>
              <Link to={createPageUrl(`LiveShow?id=${featuredShow.id}`)}>
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-wide rounded shadow-lg shadow-blue-600/40">
                  <Play className="w-5 h-5 mr-2 fill-white" />
                  Watch Now
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      ) : (
        <div className="relative h-[500px] overflow-hidden bg-black">
          {/* Layer 1: Outdoor forest at golden hour */}
          <div
            className="absolute inset-0 bg-cover bg-center scale-110"
            style={{ backgroundImage: "url(https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600)" }}
          />
          {/* Layer 2: Radio studio equipment texture — screen blend for warm studio glow */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-screen"
            style={{ backgroundImage: "url(https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1400)" }}
          />
          {/* Layer 3: Subtle soundwave / audio texture */}
          <div
            className="absolute inset-0 bg-cover bg-right-bottom opacity-15 mix-blend-luminosity"
            style={{ backgroundImage: "url(https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=1200)" }}
          />
          {/* Cinematic overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-black/60 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-red-950/55 via-transparent to-emerald-950/30" />
          {/* Radial vignette */}
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.7) 100%)" }} />
          {/* Bottom mist fade */}
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#0F0F0F] to-transparent" />

          {/* Radio wave rings — top right */}
          <div className="absolute top-10 right-16 opacity-25 pointer-events-none hidden md:block">
            <div className="w-56 h-56 rounded-full border-2 border-red-500 animate-ping" style={{ animationDuration: '3.5s' }} />
            <div className="absolute inset-5 rounded-full border border-red-400 animate-ping" style={{ animationDuration: '3.5s', animationDelay: '0.6s' }} />
            <div className="absolute inset-12 rounded-full border border-red-300 animate-ping" style={{ animationDuration: '3.5s', animationDelay: '1.2s' }} />
            <div className="absolute inset-20 w-16 h-16 rounded-full bg-blue-600/30 flex items-center justify-center">
              <Radio className="w-7 h-7 text-red-400" />
            </div>
          </div>

          {/* Content */}
          <div className="relative h-full flex items-center justify-center">
            <motion.div
              className="text-center text-white px-4"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-14 h-14 bg-blue-600 rounded flex items-center justify-center shadow-xl shadow-blue-600/50 ring-4 ring-blue-600/20">
                  <Radio className="w-7 h-7 text-white" />
                </div>
                <span className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white drop-shadow-xl">
                  Panther World Network
                </span>
              </div>
              <p className="text-base md:text-lg text-gray-200 mb-8 max-w-xl mx-auto drop-shadow-md">
                Connect with your favorite performers through live streaming, chat, and exclusive content
              </p>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <Link to={createPageUrl("Browse")}>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-wide rounded shadow-xl shadow-blue-600/40">
                    <Play className="w-5 h-5 mr-2" />
                    Discover Performers
                  </Button>
                </Link>
                <Link to={createPageUrl("HowItWorks")}>
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold uppercase tracking-wide backdrop-blur-sm">
                    How It Works
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600" />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Welcome message — reserve space to prevent layout jump while user loads */}
        {(user || userLoading) && (
          <div className="mb-10 min-h-[64px]">
            {user ? (
              <FadeIn>
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <h1 className="text-3xl font-bold text-white">
                      Welcome back, <span className="text-red-500">{user.full_name || "Fan"}</span>
                    </h1>
                    <p className="text-gray-400 mt-1">Here's what's happening on Panther World Network today.</p>
                  </div>
                  {!user.is_performer && (
                    <Link to={createPageUrl("Profile")}>
                      <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold uppercase tracking-wide shadow-lg shadow-purple-600/30">
                        <Radio className="w-5 h-5 mr-2" />
                        Become a Performer
                      </Button>
                    </Link>
                  )}
                  {user.is_performer && (
                    <Link to={createPageUrl("PerformerDashboard")}>
                      <Button size="lg" className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold uppercase tracking-wide shadow-lg shadow-pink-600/30">
                        <Radio className="w-5 h-5 mr-2" />
                        Go to Studio
                      </Button>
                    </Link>
                  )}
                </div>
              </FadeIn>
            ) : (
              <div className="animate-pulse">
                <div className="h-8 w-72 bg-white/10 rounded mb-2" />
                <div className="h-4 w-96 bg-white/5 rounded" />
              </div>
            )}
          </div>
        )}

        {/* Become a Performer CTA — for non-performers */}
        {user && !user.is_performer && (
          <FadeIn>
            <div className="mb-10 rounded-2xl overflow-hidden border border-purple-500/30 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-transparent p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-600/20">
                    <Radio className="w-8 h-8 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-black text-xl uppercase tracking-tight">Start Streaming on PWN</h3>
                    <p className="text-gray-400 text-sm mt-1 max-w-lg">
                      Turn on performer mode to create live shows, build a following, receive gifts, and earn revenue. It only takes a minute to get started.
                    </p>
                  </div>
                </div>
                <Link to={createPageUrl("Profile")} className="flex-shrink-0">
                  <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white font-bold uppercase tracking-wide px-8 shadow-lg shadow-purple-600/30">
                    Get Started as a Host
                  </Button>
                </Link>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Live Now Section */}
        {liveShows.length > 0 && (
          <section className="mb-14">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-red-500" />
                Trending Live Streams
              </h2>
              <Link to={createPageUrl("Browse")}>
                <button className="text-red-500 hover:text-red-400 text-sm font-semibold uppercase tracking-wide">
                  View All
                </button>
              </Link>
            </div>

            {/* Red angular decorator */}
            <div className="relative">
              <div className="absolute -left-2 top-0 w-1 h-full bg-blue-600 rounded" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pl-4">
                {liveShows.slice(0, 4).map((show, i) => (
                  <FadeIn key={show.id} delay={i * 0.06}>
                    <Link to={createPageUrl(`LiveShow?id=${show.id}`)}>
                      <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-500/10 to-pink-500/10 border border-blue-600/40 hover:border-red-500/80 transition-all duration-300 cursor-pointer hover:shadow-[0_0_25px_rgba(239,68,68,0.3)]">
                        <div className="relative h-52">
                          <img
                            src={show.thumbnail || 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400'}
                            alt={show.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                          <Badge className="absolute top-4 left-4 bg-gradient-to-r from-blue-600 to-pink-600 text-white text-xs font-bold uppercase border-0 px-3 py-1 shadow-lg shadow-blue-600/40">
                            <span className="w-1.5 h-1.5 bg-white rounded-full mr-1.5 animate-pulse inline-block" />
                            LIVE
                          </Badge>
                          <div className="absolute bottom-4 right-4 bg-gradient-to-r from-blue-600/80 to-pink-500/80 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-white text-xs font-semibold shadow-lg shadow-blue-600/30">
                            <Users className="w-3 h-3" />
                            {show.viewer_count}
                          </div>
                        </div>
                        <div className="p-4">
                          <h3 className="font-bold text-white text-sm mb-2 line-clamp-2 uppercase tracking-wide">{show.title}</h3>
                          <div className="flex items-center gap-2">
                            <img
                              src={show.performer_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                              alt={show.performer_name}
                              className="w-6 h-6 rounded-full object-cover ring-1 ring-blue-500/40"
                            />
                            <p className="text-xs text-gray-300 font-medium">{show.performer_name}</p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Top Performers */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-red-500" />
              Top Performers
            </h2>
            <Link to={createPageUrl("Browse")}>
              <button className="text-red-500 hover:text-red-400 text-sm font-semibold uppercase tracking-wide">
                View All
              </button>
            </Link>
          </div>

          <div className="relative">
            <div className="absolute -left-2 top-0 w-1 h-full bg-blue-600 rounded" />
            <div className="grid grid-cols-3 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-9 gap-4 pl-4">
              {(() => {
                const sorted = [...performers].sort((a, b) => (b.follower_count || 0) - (a.follower_count || 0)).slice(0, 9);
                const slots = [...sorted, ...Array(Math.max(0, 9 - sorted.length)).fill(null)];
                return slots.map((performer, i) => (
                  <FadeIn key={performer ? performer.id : `empty-${i}`} delay={i * 0.06}>
                    {performer ? (
                      <Link to={createPageUrl(`PerformerProfile?id=${performer.id}`)}>
                        <div className="group bg-gradient-to-br from-blue-500/10 to-pink-500/10 border border-blue-600/40 hover:border-red-500/80 transition-all duration-300 cursor-pointer p-4 rounded-xl text-center hover:shadow-[0_0_20px_rgba(239,68,68,0.25)]">
                          <div className="relative mb-3 mx-auto w-16 h-16">
                            <img
                              src={performer.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200'}
                              alt={performer.full_name}
                              className="w-16 h-16 rounded-xl object-cover group-hover:scale-110 transition-transform duration-500 ring-2 ring-blue-600/40 group-hover:ring-blue-500"
                            />
                          </div>
                          <h3 className="font-bold text-white text-xs mb-1 line-clamp-1 uppercase tracking-wide">
                            {performer.full_name}
                          </h3>
                          <p className="text-xs text-gray-400">
                            {performer.follower_count || 0} followers
                          </p>
                        </div>
                      </Link>
                    ) : (
                      <div className="bg-[#1a1a1a] border border-blue-900/20 rounded-xl p-4 text-center opacity-40">
                        <div className="w-16 h-16 rounded-xl bg-blue-900/20 mx-auto mb-3 flex items-center justify-center">
                          <Radio className="w-6 h-6 text-red-800" />
                        </div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">Coming Soon</p>
                      </div>
                    )}
                  </FadeIn>
                ));
              })()}
            </div>
          </div>
        </section>

        {/* Intro Video */}
        <FadeIn>
          <section className="relative rounded-2xl overflow-hidden border border-blue-900/40 mt-10"
            style={{ background: "linear-gradient(135deg, #1a0808 0%, #0d1520 60%, #0a0a0a 100%)" }}>
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-600/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-600/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-blue-600/15 border border-blue-600/30 flex items-center justify-center">
                  <Video className="w-5 h-5 text-red-500" />
                </div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">Watch Our Intro</h2>
              </div>
              <p className="text-gray-400 text-sm mb-6 ml-[52px]">
                New to Panther World Network? Get a quick tour of the platform, see how shows work, and learn what makes PWN special.
              </p>
              <div className="aspect-video rounded-xl overflow-hidden bg-black border border-white/10 shadow-2xl relative">
                {introVideo?.video_url ? (
                  <video
                    src={introVideo.video_url}
                    controls
                    className="w-full h-full object-contain"
                    playsInline
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-4"
                    style={{ background: "linear-gradient(135deg, #140505 0%, #0b1620 50%, #0a0a0a 100%)" }}>
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full border-2 border-blue-600/40 bg-blue-600/10 flex items-center justify-center">
                        <Play className="w-9 h-9 text-red-500 fill-red-500/40 ml-1" />
                      </div>
                      <div className="absolute inset-0 rounded-full border border-red-500/20 animate-ping" style={{ animationDuration: "2.5s" }} />
                    </div>
                    <p className="text-white font-bold text-base">Intro Video Coming Soon</p>
                    <p className="text-gray-500 text-sm max-w-md text-center">
                      We're putting together an exciting intro video to welcome you to Panther World Network. Check back soon!
                    </p>
                  </div>
                )}
              </div>
              {user?.role === 'admin' && (
                <div className="mt-4 flex justify-end">
                  <input
                    type="file"
                    accept="video/*"
                    id="intro-video-upload"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  <label htmlFor="intro-video-upload">
                    <Button
                      variant="outline"
                      className="border-blue-600/40 text-red-400 hover:bg-blue-600/10 font-semibold uppercase tracking-wide cursor-pointer"
                      disabled={uploadMutation.isPending}
                      asChild
                    >
                      <span>
                        <Upload className="w-4 h-4 mr-2" />
                        {uploadMutation.isPending ? "Uploading..." : introVideo?.video_url ? "Replace Video" : "Upload Intro Video"}
                      </span>
                    </Button>
                  </label>
                </div>
              )}
            </div>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}