import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Crown, Instagram, Twitter, Youtube, MapPin, Users, Play, BadgeCheck } from "lucide-react";

export default function ProfileHero({ performer, currentUser, performerId, isFollowing, subscription, onFollow, isFollowPending, liveShow }) {
  return (
    <div className="relative">
      {/* Cover */}
      <div className="relative h-72 md:h-96 w-full overflow-hidden">
        {performer.cover_image ? (
          <img src={performer.cover_image} alt="Cover" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900 via-pink-900 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      </div>

      {/* Profile content overlapping cover */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-28 md:-mt-32 pb-12">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-end">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <img
                src={performer.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300'}
                alt={performer.full_name}
                className="w-36 h-36 md:w-44 md:h-44 rounded-2xl object-cover border-4 border-black shadow-2xl"
              />
              {liveShow && (
                <span className="absolute -top-2 -right-2 flex items-center gap-1 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg animate-pulse">
                  ● LIVE
                </span>
              )}
            </div>

            {/* Info */}
             <div className="flex-1 pt-4 md:pt-0">
               <div className="flex flex-wrap items-center gap-3 mb-3">
                <h1 className="text-3xl md:text-4xl font-bold text-white">{performer.full_name}</h1>
                {performer.is_verified && (
                  <BadgeCheck className="w-6 h-6 text-blue-400 fill-blue-400/20 flex-shrink-0" title="Verified Performer" />
                )}
                {subscription && (
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-600 text-white">
                    <Crown className="w-3 h-3 mr-1" />
                    {subscription.tier?.toUpperCase()} Subscriber
                  </Badge>
                )}
              </div>

              {performer.bio && (
                 <p className="text-gray-300 text-sm md:text-base mb-6 max-w-2xl leading-relaxed">{performer.bio}</p>
               )}

               {/* Stats row */}
               <div className="flex flex-wrap gap-6 mb-6 text-sm">
                <div className="flex items-center gap-1.5 text-white">
                  <Users className="w-4 h-4 text-pink-400" />
                  <span className="font-bold text-lg">{performer.follower_count || 0}</span>
                  <span className="text-gray-400">Followers</span>
                </div>
                {performer.country && (
                  <div className="flex items-center gap-1.5 text-gray-300">
                    <MapPin className="w-4 h-4 text-purple-400" />
                    {performer.country}
                  </div>
                )}
                {performer.category && (
                  <Badge variant="outline" className="border-pink-500/50 text-pink-300">
                    {performer.category}
                  </Badge>
                )}
              </div>

              {/* Social links */}
              {performer.social_links && (
                <div className="flex gap-2 mb-6">
                  {performer.social_links.instagram && (
                    <a href={performer.social_links.instagram} target="_blank" rel="noopener noreferrer">
                      <Button size="icon" variant="ghost" className="w-9 h-9 border border-pink-500/30 text-pink-400 hover:bg-pink-500 hover:text-white hover:border-pink-500">
                        <Instagram className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
                  {performer.social_links.twitter && (
                    <a href={performer.social_links.twitter} target="_blank" rel="noopener noreferrer">
                      <Button size="icon" variant="ghost" className="w-9 h-9 border border-blue-500/30 text-blue-400 hover:bg-blue-500 hover:text-white hover:border-blue-500">
                        <Twitter className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
                  {performer.social_links.youtube && (
                    <a href={performer.social_links.youtube} target="_blank" rel="noopener noreferrer">
                      <Button size="icon" variant="ghost" className="w-9 h-9 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white hover:border-red-500">
                        <Youtube className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* CTA Buttons */}
             {currentUser && currentUser.id !== performerId && (
               <div className="flex flex-col gap-3 w-full md:w-auto pt-4 md:pt-0">
                 {liveShow && (
                   <Link to={createPageUrl(`LiveShow?id=${liveShow.id}`)} className="w-full md:w-56">
                     <Button size="lg" className="w-full bg-red-500 hover:bg-blue-600 font-bold shadow-lg shadow-blue-500/30 text-base">
                       <Play className="w-5 h-5 mr-2 fill-white" />
                       Watch Live
                     </Button>
                   </Link>
                 )}
                 <Button
                   size="lg"
                   onClick={onFollow}
                   disabled={isFollowPending}
                   className={`w-full md:w-56 font-semibold text-base transition-all duration-200 ${isFollowing
                     ? "bg-pink-500/20 border-2 border-pink-500/50 hover:bg-pink-500/30 text-pink-200"
                     : "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-lg shadow-pink-500/30 text-white"}`}
                 >
                   <Heart className={`w-5 h-5 mr-2 transition-all ${isFollowing ? 'fill-pink-400' : ''}`} />
                   {isFollowing ? 'Following' : 'Follow'}
                 </Button>
                 <Link to={createPageUrl(`Subscriptions?performer=${performerId}`)} className="w-full md:w-56">
                   <Button size="lg" className="w-full border-2 border-purple-500/60 text-purple-300 hover:bg-purple-500/20 font-semibold text-base bg-transparent">
                     <Crown className="w-5 h-5 mr-2" />
                     Subscribe
                   </Button>
                 </Link>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}