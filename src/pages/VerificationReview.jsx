import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Shield, BadgeCheck, X, Check, Users, MapPin, Star, Clock, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function VerificationReview() {
  const [currentUser, setCurrentUser] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all, pending, verified
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then((user) => {
      if (user.role !== "admin") {
        window.location.href = "/";
        return;
      }
      setCurrentUser(user);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: performers = [] } = useQuery({
    queryKey: ["verification-performers"],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.filter((u) => u.is_performer);
    },
    enabled: !!currentUser,
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ userId, verified }) => {
      await base44.entities.User.update(userId, { is_verified: verified });
      // Send automated email notification to the performer
      try {
        const performer = performers.find((p) => p.id === userId);
        await base44.functions.invoke("notifyVerificationStatus", {
          performer_id: userId,
          is_verified: verified,
          performer_name: performer?.full_name,
          performer_email: performer?.email,
        });
      } catch (err) {
        console.error("Failed to send verification email:", err);
      }
    },
    onSuccess: () => queryClient.invalidateQueries(["verification-performers"]),
  });

  if (!currentUser) return null;

  const filtered = performers.filter((p) => {
    const matchSearch =
      p.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase()) ||
      p.country?.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "verified" && p.is_verified) ||
      (filter === "pending" && !p.is_verified);
    return matchSearch && matchFilter;
  });

  const verifiedCount = performers.filter((p) => p.is_verified).length;
  const pendingCount = performers.filter((p) => !p.is_verified).length;

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <BadgeCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Verification Review</h1>
            <p className="text-gray-400 text-sm">Review and approve performer verification requests</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="bg-slate-500/10 border-slate-500/20 p-5 text-center">
          <p className="text-3xl font-black text-white">{performers.length}</p>
          <p className="text-xs text-gray-400 mt-1">Total Performers</p>
        </Card>
        <Card
          className="bg-blue-500/10 border-blue-500/20 p-5 text-center cursor-pointer hover:bg-blue-500/20 transition-all"
          onClick={() => setFilter(filter === "verified" ? "all" : "verified")}
        >
          <p className="text-3xl font-black text-blue-400">{verifiedCount}</p>
          <div className="flex items-center justify-center gap-1 mt-1">
            <BadgeCheck className="w-3 h-3 text-blue-400" />
            <p className="text-xs text-gray-400">Verified</p>
          </div>
        </Card>
        <Card
          className="bg-amber-500/10 border-amber-500/20 p-5 text-center cursor-pointer hover:bg-amber-500/20 transition-all"
          onClick={() => setFilter(filter === "pending" ? "all" : "pending")}
        >
          <p className="text-3xl font-black text-amber-400">{pendingCount}</p>
          <div className="flex items-center justify-center gap-1 mt-1">
            <Clock className="w-3 h-3 text-amber-400" />
            <p className="text-xs text-gray-400">Pending</p>
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex gap-2">
          {[
            { key: "all", label: "All" },
            { key: "pending", label: "Pending" },
            { key: "verified", label: "Verified" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg font-bold uppercase tracking-wide text-xs transition-all ${
                filter === tab.key
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                  : "bg-black/40 border border-white/10 text-gray-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-sm ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            placeholder="Search by name, email, or country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-black/40 border-white/10 text-white placeholder:text-gray-600"
          />
        </div>
      </div>

      {/* Performer Cards */}
      <AnimatePresence mode="wait">
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 text-gray-500"
          >
            <BadgeCheck className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>No performers match your filters.</p>
          </motion.div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((performer) => (
              <motion.div
                key={performer.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card
                  className={`relative overflow-hidden border transition-all duration-300 ${
                    performer.is_verified
                      ? "bg-blue-500/5 border-blue-500/30"
                      : "bg-black/40 border-white/10 hover:border-amber-500/30"
                  }`}
                >
                  {/* Status stripe */}
                  <div
                    className={`h-1 w-full ${
                      performer.is_verified
                        ? "bg-gradient-to-r from-blue-500 to-blue-400"
                        : "bg-gradient-to-r from-amber-500 to-amber-400"
                    }`}
                  />

                  <div className="p-5">
                    {/* Header: avatar + name + status */}
                    <div className="flex items-start gap-3 mb-4">
                      <img
                        src={
                          performer.profile_image ||
                          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                        }
                        alt={performer.full_name}
                        className="w-14 h-14 rounded-xl object-cover ring-2 ring-white/10 flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-white font-bold truncate">{performer.full_name}</h3>
                          {performer.is_verified && (
                            <BadgeCheck className="w-4 h-4 text-blue-400 fill-blue-400/20 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-gray-500 text-xs truncate">{performer.email}</p>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="space-y-2 mb-4 text-sm">
                      {performer.country && (
                        <div className="flex items-center gap-2 text-gray-400">
                          <MapPin className="w-3.5 h-3.5 text-blue-400" />
                          {performer.country}
                        </div>
                      )}
                      {performer.category && (
                        <div className="flex items-center gap-2 text-gray-400">
                          <Star className="w-3.5 h-3.5 text-amber-400" />
                          {performer.category}
                        </div>
                      )}
                      {performer.follower_count > 0 && (
                        <div className="flex items-center gap-2 text-gray-400">
                          <Users className="w-3.5 h-3.5 text-pink-400" />
                          {performer.follower_count} followers
                        </div>
                      )}
                    </div>

                    {/* Bio preview */}
                    {performer.bio && (
                      <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mb-4 italic">
                        "{performer.bio}"
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Link
                        to={createPageUrl(`PerformerProfile?id=${performer.id}`)}
                        className="flex-1"
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full border-white/10 text-gray-300 hover:text-white hover:bg-white/5 text-xs"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" /> View Profile
                        </Button>
                      </Link>

                      {performer.is_verified ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (confirm(`Revoke verification for ${performer.full_name}?`))
                              verifyMutation.mutate({ userId: performer.id, verified: false });
                          }}
                          className="border-red-500/40 text-red-400 hover:bg-blue-600/10 hover:text-red-300 text-xs flex-shrink-0"
                        >
                          <X className="w-3 h-3 mr-1" /> Revoke
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() =>
                            verifyMutation.mutate({ userId: performer.id, verified: true })
                          }
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs flex-shrink-0 shadow-lg shadow-blue-600/30"
                        >
                          <Check className="w-3 h-3 mr-1" /> Approve
                        </Button>
                      )}
                    </div>

                    {/* Verified timestamp */}
                    {performer.is_verified && (
                      <div className="mt-3 pt-3 border-t border-blue-500/20">
                        <div className="flex items-center gap-1.5">
                          <BadgeCheck className="w-3 h-3 text-blue-400" />
                          <span className="text-blue-400 text-[10px] font-semibold uppercase tracking-wide">
                            Verified Performer
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}