import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import ProfileHero from "@/components/performer-profile/ProfileHero";
import FeaturedVideo from "@/components/performer-profile/FeaturedVideo";
import ShowsSection from "@/components/performer-profile/ShowsSection";
import TopFans from "@/components/performer-profile/TopFans";
import PerformerFeed from "@/components/performer-profile/PerformerFeed";

export default function PerformerProfile() {
  const urlParams = new URLSearchParams(window.location.search);
  const performerId = urlParams.get('id');
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => setCurrentUser(null));
  }, []);

  const { data: performer } = useQuery({
    queryKey: ['performer', performerId],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.find(u => u.id === performerId);
    },
  });

  const { data: shows = [] } = useQuery({
    queryKey: ['performer-shows', performerId],
    queryFn: () => base44.entities.Show.filter({ performer_id: performerId }, '-created_date'),
    initialData: [],
  });

  const { data: isFollowing } = useQuery({
    queryKey: ['is-following', performerId, currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return false;
      const follows = await base44.entities.Follow.filter({
        fan_id: currentUser.id,
        performer_id: performerId
      });
      return follows.length > 0;
    },
    enabled: !!currentUser && !!performerId,
  });

  const { data: subscription } = useQuery({
    queryKey: ['subscription', performerId, currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return null;
      const subs = await base44.entities.Subscription.filter({
        fan_id: currentUser.id,
        performer_id: performerId,
        status: 'active'
      });
      return subs[0] || null;
    },
    enabled: !!currentUser && !!performerId,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (isFollowing) {
        const follows = await base44.entities.Follow.filter({
          fan_id: currentUser.id,
          performer_id: performerId
        });
        if (follows[0]) await base44.entities.Follow.delete(follows[0].id);
      } else {
        await base44.entities.Follow.create({
          fan_id: currentUser.id,
          fan_name: currentUser.full_name,
          performer_id: performerId,
          performer_name: performer.full_name,
          performer_image: performer.profile_image
        });
      }
    },
    onSuccess: () => queryClient.invalidateQueries(['is-following']),
  });

  if (!performer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  const liveShows = shows.filter(s => s.status === 'live');
  const upcomingShows = shows.filter(s => s.status === 'scheduled');
  const pastShows = shows.filter(s => s.status === 'ended');
  const liveShow = liveShows[0] || null;

  const hasFeaturedContent = performer.featured_video_url || pastShows.length > 0;

  return (
    <div className="min-h-screen bg-black">
      {/* Hero / Cover / Profile header */}
      <ProfileHero
        performer={performer}
        currentUser={currentUser}
        performerId={performerId}
        isFollowing={isFollowing}
        subscription={subscription}
        onFollow={() => followMutation.mutate()}
        isFollowPending={followMutation.isPending}
        liveShow={liveShow}
      />

      {/* Live alert banner */}
      {liveShow && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
          <Card className="relative overflow-hidden border-0 bg-gradient-to-r from-blue-600/30 via-blue-500/20 to-transparent border-l-4 border-red-500 p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="relative flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500" />
                </span>
                <div>
                  <p className="text-red-300 text-xs font-bold uppercase tracking-widest mb-0.5">Streaming Live Now</p>
                  <h3 className="text-white font-bold text-lg">{liveShow.title}</h3>
                </div>
              </div>
              <Link to={createPageUrl(`LiveShow?id=${liveShow.id}`)}>
                <Button className="bg-red-500 hover:bg-blue-600 font-bold shadow-lg shadow-blue-500/30 flex-shrink-0">
                  <Play className="w-4 h-4 mr-2 fill-white" />
                  Join Stream
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      )}

      {/* Divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      {/* Featured Video */}
      {hasFeaturedContent && (
        <FeaturedVideo performer={performer} pastShows={pastShows} />
      )}

      {/* Divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      {/* Shows */}
      <ShowsSection upcomingShows={upcomingShows} pastShows={pastShows} />

      {/* Divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      {/* Activity Feed */}
      <PerformerFeed performerId={performerId} recentShows={shows} />

      {/* Divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      {/* Top Fans */}
      <TopFans performerId={performerId} />
    </div>
  );
}