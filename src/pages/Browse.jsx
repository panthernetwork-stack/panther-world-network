import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Users, BadgeCheck, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import FadeIn from "@/components/ui/FadeIn";

export default function Browse() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialQuery = urlParams.get('q') || "";
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState(initialQuery ? "performers" : "all");
  const [activeCategory, setActiveCategory] = useState("all");

  const CATEGORIES = ["all", "music", "talk", "entertainment", "gaming", "lifestyle", "other"];

  const { data: performers } = useQuery({
    queryKey: ['performers'],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.filter(u => u.is_performer);
    },
    initialData: [],
  });

  const { data: shows } = useQuery({
    queryKey: ['shows', activeTab],
    queryFn: () => base44.entities.Show.list('-created_date'),
    initialData: [],
  });

  const filteredPerformers = performers.filter(p =>
    p.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.country?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const liveShows = shows.filter(s => s.status === 'live');
  const baseShows = activeTab === 'live' ? liveShows : shows;
  const displayShows = baseShows.filter(s => {
    const matchesSearch = !searchQuery ||
      s.performer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "all" || s.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim() && activeTab !== 'performers') {
      setActiveTab('performers');
    } else if (!val.trim()) {
      setActiveTab('all');
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="mb-8">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="text-4xl font-bold text-white">Discover</h1>
            <Link to={createPageUrl("Home")}>
              <Button variant="outline" className="border-pink-500/40 text-pink-300 hover:bg-pink-500/10 hover:text-white">
                <Home className="w-4 h-4 mr-2" /> Home
              </Button>
            </Link>
          </div>
          <p className="text-gray-300 text-lg">Find your favorite performers and live shows</p>
        </FadeIn>

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-2xl group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pink-400 transition-colors group-focus-within:text-pink-300" />
            <Input
              placeholder="Search performers by name..."
              value={searchQuery}
              onChange={handleSearch}
              className="pl-12 h-14 bg-black/40 border-pink-500/30 focus:border-pink-500 text-white placeholder:text-gray-500 text-lg rounded-2xl transition-all duration-300 focus:bg-black/60 focus:shadow-[0_0_30px_rgba(236,72,153,0.15)]"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(""); setActiveTab("all"); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors text-xl leading-none"
              >
                ×
              </button>
            )}
          </div>
          {searchQuery && (
            <p className="mt-2 text-sm text-gray-400 pl-1">
              {filteredPerformers.length} performer{filteredPerformers.length !== 1 ? 's' : ''} found for &quot;{searchQuery}&quot;
            </p>
          )}
        </div>

        {/* Category filters */}
        {activeTab !== 'performers' && (
          <div className="flex flex-wrap gap-2 mb-6">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all border ${
                  activeCategory === cat
                    ? "bg-pink-500 border-pink-500 text-white shadow-md shadow-pink-500/20"
                    : "border-white/20 text-gray-300 hover:border-pink-500/50 hover:text-white"
                }`}
              >
                {cat === "all" ? "All Categories" : cat}
              </button>
            ))}
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="bg-black/40 border-pink-500/20">
            <TabsTrigger value="all">All Shows</TabsTrigger>
            <TabsTrigger value="live" className="flex items-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              Live Now
            </TabsTrigger>
            <TabsTrigger value="performers">Performers</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Shows Grid */}
        {activeTab !== 'performers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayShows.map((show, i) => (
              <FadeIn key={show.id} delay={i * 0.05}>
              <Link to={createPageUrl(`LiveShow?id=${show.id}`)}>
                <Card className="group relative overflow-hidden bg-gradient-to-br from-pink-500/10 to-purple-500/10 border-pink-500/40 hover:border-pink-500/80 transition-all duration-300 cursor-pointer hover:shadow-[0_0_30px_rgba(236,72,153,0.3)]">
                  <div className="relative h-56">
                    <img
                      src={show.thumbnail || 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400'}
                      alt={show.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    {show.status === 'live' && (
                      <Badge className="absolute top-4 left-4 bg-gradient-to-r from-blue-500 to-pink-600 shadow-lg shadow-blue-500/50">
                        <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
                        LIVE
                      </Badge>
                    )}
                    {show.status === 'scheduled' && (
                      <Badge className="absolute top-4 left-4 bg-gradient-to-r from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/40">
                        <span className="w-2 h-2 bg-white rounded-full mr-2" />
                        UPCOMING
                      </Badge>
                    )}
                    {show.status === 'ended' && (
                      <Badge className="absolute top-4 left-4 bg-gradient-to-r from-gray-600 to-gray-700 shadow-lg">
                        ENDED
                      </Badge>
                    )}
                    {(show.viewer_count > 0) && (
                      <div className={`absolute bottom-4 right-4 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-sm font-semibold ${
                        show.status === 'live'
                          ? "bg-gradient-to-r from-blue-500/80 to-pink-500/80 text-white shadow-lg shadow-blue-500/30"
                          : "bg-black/70 backdrop-blur text-gray-200"
                      }`}>
                        <Users className="w-4 h-4" />
                        {show.viewer_count}
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-white mb-3 line-clamp-2 text-lg">{show.title}</h3>
                    <div className="flex items-center gap-3 mb-4">
                      <img
                        src={show.performer_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                        alt={show.performer_name}
                        className="w-8 h-8 rounded-full object-cover ring-2 ring-pink-500/40 group-hover:ring-pink-500"
                      />
                      <p className="text-sm text-gray-300 font-medium">{show.performer_name}</p>
                    </div>
                    <Badge className="bg-gradient-to-r from-purple-500/80 to-pink-500/80 border-0 text-white font-semibold">
                      {show.category}
                    </Badge>
                  </div>
                </Card>
              </Link>
              </FadeIn>
            ))}
          </div>
        )}

        {/* Performers Grid */}
        {activeTab === 'performers' && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredPerformers.map((performer, i) => (
              <FadeIn key={performer.id} delay={i * 0.05}>
              <Link to={createPageUrl(`PerformerProfile?id=${performer.id}`)}>
                <Card className="group bg-gradient-to-br from-pink-500/10 to-purple-500/10 border-pink-500/40 hover:border-pink-500/80 transition-all duration-300 cursor-pointer p-6 hover:shadow-[0_0_25px_rgba(236,72,153,0.25)]">
                  <div className="relative mb-5">
                    <img
                      src={performer.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200'}
                      alt={performer.full_name}
                      className="w-full aspect-square rounded-2xl object-cover group-hover:scale-110 transition-transform duration-500 ring-2 ring-pink-500/30 group-hover:ring-pink-500/70"
                    />
                  </div>
                  <h3 className="font-bold text-white text-center mb-3 line-clamp-1 text-lg flex items-center justify-center gap-1.5">
                    {performer.full_name}
                    {performer.is_verified && (
                      <BadgeCheck className="w-4 h-4 text-blue-400 fill-blue-400/20 flex-shrink-0" title="Verified" />
                    )}
                  </h3>
                  <div className="flex items-center justify-center gap-4 text-sm text-gray-300 font-semibold mb-3">
                    <div className="flex items-center gap-1.5 bg-pink-500/20 px-3 py-1 rounded-full">
                      <Users className="w-4 h-4 text-pink-400" />
                      <span>{performer.follower_count || 0}</span>
                    </div>
                  </div>
                  {performer.country && (
                    <p className="text-xs text-gray-400 text-center font-medium">{performer.country}</p>
                  )}
                </Card>
              </Link>
              </FadeIn>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}