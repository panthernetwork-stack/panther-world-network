import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronLeft, ChevronRight, Clock, Music, MessageSquare, Gamepad2, Tv, Sparkles, Radio } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, isToday, parseISO } from "date-fns";

const CATEGORY_COLORS = {
  music: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  talk: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  entertainment: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  gaming: "bg-green-500/20 text-green-400 border-green-500/30",
  lifestyle: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  other: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

const CATEGORY_ICONS = {
  music: Music,
  talk: MessageSquare,
  gaming: Gamepad2,
  entertainment: Tv,
  lifestyle: Sparkles,
  other: Radio,
};

export default function UpcomingShowsCalendar({ shows = [] }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());

  const scheduledShows = shows.filter(s => s.status === "scheduled" && s.scheduled_time);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Pad start of calendar to align with Monday
  const startPad = (monthStart.getDay() + 6) % 7; // Mon=0
  const paddedDays = [...Array(startPad).fill(null), ...days];

  const getShowsForDay = (day) =>
    day ? scheduledShows.filter(s => isSameDay(parseISO(s.scheduled_time), day)) : [];

  const selectedDayShows = getShowsForDay(selectedDay);

  // All upcoming shows sorted by date for list view
  const upcomingList = [...scheduledShows]
    .sort((a, b) => new Date(a.scheduled_time) - new Date(b.scheduled_time))
    .filter(s => new Date(s.scheduled_time) >= new Date())
    .slice(0, 20);

  const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <section className="mb-14">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
          <Calendar className="w-6 h-6 text-red-500" />
          Show Schedule
        </h2>
        <Link to={createPageUrl("Calendar")}>
          <button className="text-red-500 hover:text-red-400 text-sm font-semibold uppercase tracking-wide">
            Full Calendar
          </button>
        </Link>
      </div>

      <div className="relative">
        <div className="absolute -left-2 top-0 w-1 h-full bg-blue-600 rounded" />
        <div className="pl-4 grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Calendar Grid */}
          <div className="lg:col-span-2">
            <Card className="bg-[#1a1a1a] border-blue-900/30 p-5">
              {/* Month Nav */}
              <div className="flex items-center justify-between mb-5">
                <button
                  onClick={() => setCurrentMonth(m => subMonths(m, 1))}
                  className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h3 className="text-white font-bold text-lg uppercase tracking-wide">
                  {format(currentMonth, "MMMM yyyy")}
                </h3>
                <button
                  onClick={() => setCurrentMonth(m => addMonths(m, 1))}
                  className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Day of week headers */}
              <div className="grid grid-cols-7 mb-2">
                {DOW.map(d => (
                  <div key={d} className="text-center text-xs font-bold text-gray-500 uppercase tracking-wider py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 gap-1">
                {paddedDays.map((day, i) => {
                  if (!day) return <div key={`pad-${i}`} />;
                  const dayShows = getShowsForDay(day);
                  const isSelected = isSameDay(day, selectedDay);
                  const isCurrent = isToday(day);
                  const isThisMonth = isSameMonth(day, currentMonth);
                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => setSelectedDay(day)}
                      className={`relative aspect-square flex flex-col items-center justify-start pt-1 rounded-lg text-xs font-semibold transition-all
                        ${isSelected ? "bg-blue-600 text-white" : "hover:bg-white/5 text-gray-300"}
                        ${isCurrent && !isSelected ? "ring-1 ring-blue-500 text-white" : ""}
                        ${!isThisMonth ? "opacity-30" : ""}
                      `}
                    >
                      <span className={isCurrent && !isSelected ? "text-red-400" : ""}>{format(day, "d")}</span>
                      {dayShows.length > 0 && (
                        <div className="flex gap-0.5 mt-0.5 flex-wrap justify-center">
                          {dayShows.slice(0, 3).map((_, idx) => (
                            <span
                              key={idx}
                              className={`w-1 h-1 rounded-full ${isSelected ? "bg-white" : "bg-red-500"}`}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Selected day shows */}
            {selectedDayShows.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                  {format(selectedDay, "EEEE, MMMM d")} — {selectedDayShows.length} show{selectedDayShows.length !== 1 ? "s" : ""}
                </p>
                {selectedDayShows.map(show => {
                  const Icon = CATEGORY_ICONS[show.category] || Radio;
                  return (
                    <Link key={show.id} to={createPageUrl(`LiveShow?id=${show.id}`)}>
                      <div className="flex items-center gap-4 bg-[#1a1a1a] border border-blue-900/30 hover:border-red-500/50 rounded-lg p-3 transition-all hover:bg-white/5 cursor-pointer">
                        <img
                          src={show.performer_image || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80"}
                          alt={show.performer_name}
                          className="w-10 h-10 rounded object-cover ring-1 ring-blue-600/40 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-bold text-sm truncate uppercase tracking-wide">{show.title}</p>
                          <p className="text-gray-400 text-xs">{show.performer_name}</p>
                        </div>
                        <div className="flex items-center gap-1 text-red-400 text-xs font-semibold flex-shrink-0">
                          <Clock className="w-3 h-3" />
                          {format(parseISO(show.scheduled_time), "h:mm a")}
                        </div>
                        <Badge className={`text-xs flex-shrink-0 ${CATEGORY_COLORS[show.category] || CATEGORY_COLORS.other}`}>
                          <Icon className="w-3 h-3 mr-1" />
                          {show.category}
                        </Badge>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
            {selectedDayShows.length === 0 && (
              <p className="mt-4 text-center text-gray-600 text-sm">No shows scheduled for {format(selectedDay, "MMM d")}.</p>
            )}
          </div>

          {/* Upcoming List */}
          <div>
            <Card className="bg-[#1a1a1a] border-blue-900/30 p-4">
              <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-500" />
                Next Up
              </h3>
              {upcomingList.length === 0 ? (
                <p className="text-gray-600 text-sm text-center py-6">No upcoming shows yet.</p>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-[520px] pr-1">
                  {upcomingList.map(show => {
                    const showDate = parseISO(show.scheduled_time);
                    const Icon = CATEGORY_ICONS[show.category] || Radio;
                    return (
                      <Link key={show.id} to={createPageUrl(`LiveShow?id=${show.id}`)}>
                        <div className="flex items-start gap-3 hover:bg-white/5 rounded-lg p-2 transition-colors cursor-pointer group">
                          {/* Date badge */}
                          <div className="flex-shrink-0 w-10 text-center bg-blue-600/20 border border-blue-600/30 rounded-lg py-1.5">
                            <p className="text-red-400 text-xs font-bold uppercase leading-none">{format(showDate, "MMM")}</p>
                            <p className="text-white text-lg font-black leading-tight">{format(showDate, "d")}</p>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-xs font-bold truncate uppercase tracking-wide group-hover:text-red-400 transition-colors">
                              {show.title}
                            </p>
                            <p className="text-gray-500 text-xs truncate">{show.performer_name}</p>
                            <div className="flex items-center gap-1.5 mt-1">
                              <Clock className="w-3 h-3 text-gray-600" />
                              <span className="text-gray-500 text-xs">{format(showDate, "h:mm a")}</span>
                              <Badge className={`text-xs px-1.5 py-0 ${CATEGORY_COLORS[show.category] || CATEGORY_COLORS.other}`}>
                                {show.category}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

        </div>
      </div>
    </section>
  );
}