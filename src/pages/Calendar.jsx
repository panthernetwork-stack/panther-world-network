import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Users, Play } from "lucide-react";
import RemindMeButton from "@/components/shows/RemindMeButton";
import CountdownTimer from "@/components/shows/CountdownTimer";
import LiveCountdownClock from "@/components/shows/LiveCountdownClock";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, isToday, parseISO } from "date-fns";

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());

  const { data: shows = [] } = useQuery({
    queryKey: ["upcoming-shows"],
    queryFn: () => base44.entities.Show.filter({ status: "scheduled" }, "scheduled_time"),
    initialData: [],
  });

  const liveShows = useQuery({
    queryKey: ["live-shows"],
    queryFn: () => base44.entities.Show.filter({ status: "live" }, "-created_date"),
    initialData: [],
  }).data || [];

  const allShows = [...liveShows, ...shows];

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const getShowsForDay = (day) =>
    allShows.filter((s) => {
      const d = s.scheduled_time ? parseISO(s.scheduled_time) : null;
      return d && isSameDay(d, day);
    });

  const selectedDayShows = getShowsForDay(selectedDay);

  const startPad = startOfMonth(currentMonth).getDay(); // 0=Sun

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <CalendarIcon className="w-7 h-7 text-pink-400" />
            <h1 className="text-4xl font-bold text-white">Show Calendar</h1>
          </div>
          <p className="text-gray-400">Browse upcoming live shows from all performers</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Calendar grid — 3 cols */}
          <div className="lg:col-span-3">
            <Card className="bg-black/40 border-white/10 p-6">
              {/* Month nav */}
              <div className="flex items-center justify-between mb-6">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  className="text-gray-400 hover:text-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl font-bold text-white">
                  {format(currentMonth, "MMMM yyyy")}
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="text-gray-400 hover:text-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              {/* Day labels */}
              <div className="grid grid-cols-7 mb-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="text-center text-xs font-semibold text-gray-500 py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 gap-1">
                {/* Leading empty cells */}
                {Array.from({ length: startPad }).map((_, i) => (
                  <div key={`pad-${i}`} />
                ))}

                {daysInMonth.map((day) => {
                  const dayShows = getShowsForDay(day);
                  const selected = isSameDay(day, selectedDay);
                  const today = isToday(day);

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => setSelectedDay(day)}
                      className={`relative aspect-square flex flex-col items-center justify-start pt-1.5 rounded-xl text-sm font-medium transition-all duration-150
                        ${selected ? "bg-pink-500 text-white shadow-lg shadow-pink-500/30" : ""}
                        ${!selected && today ? "border border-pink-500/50 text-pink-300" : ""}
                        ${!selected && !today ? "text-gray-300 hover:bg-white/10" : ""}
                        ${!isSameMonth(day, currentMonth) ? "opacity-30" : ""}
                      `}
                    >
                      {format(day, "d")}
                      {dayShows.length > 0 && (
                        <div className="flex gap-0.5 mt-1">
                          {dayShows.slice(0, 3).map((_, i) => (
                            <span
                              key={i}
                              className={`w-1.5 h-1.5 rounded-full ${selected ? "bg-white/80" : "bg-pink-400"}`}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 mt-5 pt-4 border-t border-white/10 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-pink-400" />
                  Shows scheduled
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full border border-pink-500/50 inline-block" />
                  Today
                </div>
              </div>
            </Card>

            {/* Live now strip */}
            {liveShows.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-red-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  Live Right Now
                </h3>
                <div className="flex flex-col gap-3">
                  {liveShows.map((show) => (
                    <Link key={show.id} to={createPageUrl(`LiveShow?id=${show.id}`)}>
                      <Card className="bg-red-500/10 border-red-500/30 hover:border-red-500 transition-all p-4 flex items-center justify-between gap-4 group">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={show.thumbnail || "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=100"}
                            alt={show.title}
                            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-white font-semibold text-sm line-clamp-1">{show.title}</p>
                            <p className="text-gray-400 text-xs">{show.performer_name}</p>
                          </div>
                        </div>
                        <Button size="sm" className="bg-red-500 hover:bg-blue-600 flex-shrink-0">
                          <Play className="w-3 h-3 mr-1 fill-white" />
                          Watch
                        </Button>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Selected day panel — 2 cols */}
          <div className="lg:col-span-2">
            <div className="sticky top-8">
              <h3 className="text-lg font-bold text-white mb-4">
                {isToday(selectedDay) ? "Today" : format(selectedDay, "EEEE, MMMM d")}
                <span className="ml-2 text-sm font-normal text-gray-400">
                  {selectedDayShows.length} show{selectedDayShows.length !== 1 ? "s" : ""}
                </span>
              </h3>

              {/* Next show countdown clock */}
              {selectedDayShows.length > 0 && selectedDayShows[0]?.status === "scheduled" && (
                <div className="mb-4">
                  <LiveCountdownClock scheduledTime={selectedDayShows[0].scheduled_time} />
                </div>
              )}

              {selectedDayShows.length === 0 ? (
                <Card className="bg-black/40 border-white/10 p-10 text-center">
                  <CalendarIcon className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">No shows scheduled for this day</p>
                </Card>
              ) : (
                <div className="flex flex-col gap-4">
                  {selectedDayShows.map((show) => (
                    <Card key={show.id} className="bg-black/40 border-white/10 hover:border-pink-500/40 transition-all overflow-hidden group">
                      <div className="relative h-36">
                        <img
                          src={show.thumbnail || "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600"}
                          alt={show.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        {show.status === "live" && (
                          <Badge className="absolute top-3 left-3 bg-red-500 animate-pulse">● LIVE</Badge>
                        )}
                        <Badge className="absolute top-3 right-3 bg-purple-600/80 border-0">{show.category}</Badge>
                      </div>
                      <div className="p-4">
                        <h4 className="text-white font-bold mb-1 line-clamp-1">{show.title}</h4>
                        <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
                          <img
                            src={show.performer_image || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50"}
                            alt={show.performer_name}
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          {show.performer_name}
                        </div>
                        {show.scheduled_time && (
                          <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-2">
                            <Clock className="w-3.5 h-3.5" />
                            {format(parseISO(show.scheduled_time), "h:mm a")}
                          </div>
                        )}
                        {show.status === "scheduled" && show.scheduled_time && (
                          <div className="mb-3">
                            <CountdownTimer scheduledTime={show.scheduled_time} />
                          </div>
                        )}
                        <div className="flex flex-col gap-2">
                          <Link to={createPageUrl(show.status === "live" ? `LiveShow?id=${show.id}` : `PerformerProfile?id=${show.performer_id}`)}>
                            <Button size="sm" className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                              {show.status === "live" ? (
                                <><Play className="w-3.5 h-3.5 mr-1.5 fill-white" /> Watch Now</>
                              ) : (
                                <><Users className="w-3.5 h-3.5 mr-1.5" /> View Performer</>
                              )}
                            </Button>
                          </Link>
                          {show.status === "scheduled" && (
                            <RemindMeButton show={show} size="sm" />
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}