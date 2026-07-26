import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Calendar, Users, Play, Clock } from "lucide-react";
import RemindMeButton from "@/components/shows/RemindMeButton";

function UpcomingShowCard({ show }) {
  return (
    <Card className="bg-white/5 border border-white/10 hover:border-purple-500/50 transition-all duration-300 overflow-hidden group">
      <div className="relative h-40 overflow-hidden">
        <img
          src={show.thumbnail || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600'}
          alt={show.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        <Badge className="absolute top-3 left-3 bg-purple-600">{show.category}</Badge>
      </div>
      <div className="p-5">
        <h3 className="font-bold text-white text-lg mb-2 line-clamp-1">{show.title}</h3>
        {show.description && (
          <p className="text-gray-400 text-sm mb-3 line-clamp-2">{show.description}</p>
        )}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
          <Calendar className="w-4 h-4 text-purple-400" />
          {show.scheduled_time ? new Date(show.scheduled_time).toLocaleString() : 'TBA'}
        </div>
        <RemindMeButton show={show} size="sm" />
      </div>
    </Card>
  );
}

function PastShowCard({ show }) {
  return (
    <Link to={createPageUrl(`LiveShow?id=${show.id}`)}>
      <Card className="bg-white/5 border border-white/10 hover:border-pink-500/50 transition-all duration-300 overflow-hidden group cursor-pointer">
        <div className="relative h-40 overflow-hidden">
          <img
            src={show.thumbnail || 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400'}
            alt={show.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          {/* Play hover overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm border border-white/40 flex items-center justify-center">
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            </div>
          </div>
          <div className="absolute bottom-3 left-3 right-3">
            <h3 className="font-semibold text-white text-sm line-clamp-1">{show.title}</h3>
          </div>
          {show.viewer_count > 0 && (
            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
              <Users className="w-3 h-3" />
              {show.viewer_count}
            </div>
          )}
        </div>
        <div className="px-4 py-3">
          <p className="text-gray-500 text-xs">
            {show.scheduled_time ? new Date(show.scheduled_time).toLocaleDateString() : ''}
          </p>
        </div>
      </Card>
    </Link>
  );
}

function EmptyState({ label }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
        <Calendar className="w-8 h-8 text-gray-600" />
      </div>
      <p className="text-gray-400 font-medium">{label}</p>
    </div>
  );
}

export default function ShowsSection({ upcomingShows, pastShows }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-7 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full" />
        <h2 className="text-2xl font-bold text-white">Shows</h2>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList className="bg-black/40 border border-white/10 mb-8 p-1 rounded-xl">
          <TabsTrigger value="upcoming" className="rounded-lg data-[state=active]:bg-purple-600 data-[state=active]:text-white">
            Upcoming
            {upcomingShows.length > 0 && (
              <span className="ml-2 bg-purple-500/40 text-purple-200 text-xs px-1.5 py-0.5 rounded-full">{upcomingShows.length}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-lg data-[state=active]:bg-pink-600 data-[state=active]:text-white">
            Past Shows
            {pastShows.length > 0 && (
              <span className="ml-2 bg-pink-500/40 text-pink-200 text-xs px-1.5 py-0.5 rounded-full">{pastShows.length}</span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingShows.map(show => <UpcomingShowCard key={show.id} show={show} />)}
            {upcomingShows.length === 0 && <EmptyState label="No upcoming shows scheduled yet" />}
          </div>
        </TabsContent>

        <TabsContent value="past">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {pastShows.slice(0, 12).map(show => <PastShowCard key={show.id} show={show} />)}
            {pastShows.length === 0 && <EmptyState label="No past shows yet" />}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}