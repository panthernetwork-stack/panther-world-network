import React, { useState } from "react";
import { Play, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function FeaturedVideo({ performer, pastShows }) {
  const [playing, setPlaying] = useState(false);

  // Use performer's featured_video_url if set, otherwise pick last past show's replay
  const featuredVideoUrl = performer.featured_video_url;
  const featuredShow = pastShows?.[0];
  const thumbnailSrc =
    performer.featured_video_thumbnail ||
    featuredShow?.thumbnail ||
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200';

  const title = performer.featured_video_title || featuredShow?.title || `${performer.full_name} — Featured Performance`;
  const description = performer.featured_video_description || featuredShow?.description || "Watch a highlight from one of this performer's most popular shows.";

  // If there's an embeddable video URL, render it in an iframe
  const isEmbedUrl = featuredVideoUrl && (
    featuredVideoUrl.includes('youtube.com') ||
    featuredVideoUrl.includes('youtu.be') ||
    featuredVideoUrl.includes('vimeo.com')
  );

  const getEmbedUrl = (url) => {
    if (!url) return null;
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
    if (url.includes('youtube.com/watch')) {
      const id = new URLSearchParams(url.split('?')[1]).get('v');
      return `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
    if (url.includes('vimeo.com/')) {
      const id = url.split('vimeo.com/')[1]?.split('?')[0];
      return `https://player.vimeo.com/video/${id}?autoplay=1`;
    }
    return url;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-7 bg-gradient-to-b from-pink-500 to-purple-600 rounded-full" />
        <h2 className="text-2xl font-bold text-white">Featured Video</h2>
        <Badge className="bg-pink-500/20 text-pink-300 border border-pink-500/30">Spotlight</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Main video player — spans 3 cols */}
        <div className="lg:col-span-3">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl shadow-black/60 group">
            {playing && isEmbedUrl ? (
              <iframe
                src={getEmbedUrl(featuredVideoUrl)}
                title={title}
                allow="autoplay; fullscreen"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            ) : (
              <>
                <img
                  src={thumbnailSrc}
                  alt={title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Play button */}
                <button
                  onClick={() => setPlaying(true)}
                  className="absolute inset-0 flex items-center justify-center"
                  aria-label="Play featured video"
                >
                  <div className="relative">
                    {/* Glow ring */}
                    <div className="absolute inset-0 rounded-full bg-pink-500 blur-xl opacity-40 scale-125 animate-pulse" />
                    <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-white/10 backdrop-blur-md border-2 border-white/40 hover:bg-white/20 transition-all duration-200 hover:scale-110">
                      <Play className="w-9 h-9 text-white fill-white ml-1" />
                    </div>
                  </div>
                </button>

                {/* Bottom label */}
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="text-xs text-pink-300 font-semibold uppercase tracking-widest mb-1">Featured Performance</p>
                  <h3 className="text-white font-bold text-lg leading-snug line-clamp-2">{title}</h3>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Side info panel — spans 2 cols */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Description card */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <Video className="w-5 h-5 text-pink-400" />
              <span className="text-sm font-semibold text-pink-300 uppercase tracking-wider">About this video</span>
            </div>
            <h3 className="text-white font-bold text-xl mb-3 leading-snug">{title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
          </div>

          {/* Recent shows preview */}
          {pastShows?.length > 1 && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">More from this performer</p>
              <div className="flex flex-col gap-3">
                {pastShows.slice(1, 4).map((show) => (
                  <div key={show.id} className="flex items-center gap-3 group cursor-pointer">
                    <div className="relative flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden">
                      <img
                        src={show.thumbnail || 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=200'}
                        alt={show.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-4 h-4 text-white fill-white" />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium line-clamp-1 group-hover:text-pink-300 transition-colors">{show.title}</p>
                      <p className="text-gray-500 text-xs">{new Date(show.scheduled_time).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}