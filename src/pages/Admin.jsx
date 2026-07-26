import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Trash2, Shield, Users, Radio, Gift, Search, Ban, CheckCircle, Crown, BadgeCheck, ArrowRight, X, ExternalLink, ClipboardList, Coins } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { toast } from "sonner";
import PendingApplications from "@/components/admin/PendingApplications";
import CoinDistribution from "@/components/admin/CoinDistribution";

export default function Admin() {
  const [currentUser, setCurrentUser] = useState(null);
  const [searchShows, setSearchShows] = useState("");
  const [searchUsers, setSearchUsers] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => {
      if (user.role !== "admin") {
        toast.error("Access denied. Admins only.");
        window.location.href = "/";
      }
      setCurrentUser(user);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: shows = [] } = useQuery({
    queryKey: ["admin-shows"],
    queryFn: () => base44.entities.Show.list("-created_date"),
    enabled: !!currentUser,
  });

  const { data: users = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => base44.entities.User.list(),
    enabled: !!currentUser,
  });

  const { data: gifts = [] } = useQuery({
    queryKey: ["admin-gifts"],
    queryFn: () => base44.entities.Gift.list("-created_date", 50),
    enabled: !!currentUser,
  });

  const { data: bannedUsers = [] } = useQuery({
    queryKey: ["admin-banned"],
    queryFn: () => base44.entities.BannedUser.filter({ is_active: true }),
    enabled: !!currentUser,
  });

  const deleteShowMutation = useMutation({
    mutationFn: (id) => base44.entities.Show.delete(id),
    onSuccess: () => queryClient.invalidateQueries(["admin-shows"]),
  });

  const banUserMutation = useMutation({
    mutationFn: async (user) => {
      await base44.entities.BannedUser.create({
        user_id: user.id,
        user_name: user.full_name,
        user_email: user.email,
        banned_by: currentUser.email,
        reason: "Banned by admin",
        ban_type: "permanent",
        is_active: true,
      });
    },
    onSuccess: () => queryClient.invalidateQueries(["admin-banned"]),
  });

  const verifyPerformerMutation = useMutation({
    mutationFn: async (user) => {
      const newVerified = !user.is_verified;
      await base44.entities.User.update(user.id, { is_verified: newVerified });
      // Send automated email notification to the performer
      try {
        await base44.functions.invoke("notifyVerificationStatus", {
          performer_id: user.id,
          is_verified: newVerified,
          performer_name: user.full_name,
          performer_email: user.email,
        });
      } catch (err) {
        console.error("Failed to send verification email:", err);
      }
    },
    onSuccess: () => queryClient.invalidateQueries(["admin-users"]),
  });

  const unbanMutation = useMutation({
    mutationFn: async (ban) => {
      await base44.entities.BannedUser.update(ban.id, { is_active: false });
    },
    onSuccess: () => queryClient.invalidateQueries(["admin-banned"]),
  });

  const deleteGiftMutation = useMutation({
    mutationFn: (id) => base44.entities.Gift.delete(id),
    onSuccess: () => queryClient.invalidateQueries(["admin-gifts"]),
  });

  if (!currentUser) return null;

  const bannedIds = new Set(bannedUsers.map(b => b.user_id));

  const filteredShows = shows.filter(s =>
    s.title?.toLowerCase().includes(searchShows.toLowerCase()) ||
    s.performer_name?.toLowerCase().includes(searchShows.toLowerCase())
  );

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(searchUsers.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchUsers.toLowerCase())
  );

  const totalEarnings = gifts.reduce((sum, g) => sum + g.amount, 0);
  const performers = users.filter(u => u.is_performer);
  const unverifiedPerformers = performers.filter(p => !p.is_verified);
  const verifiedPerformers = performers.filter(p => p.is_verified);

  return (
    <div className="min-h-screen py-10 px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
          <p className="text-gray-400 text-sm">Full control over your platform</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
        <Card className="bg-blue-500/10 border-blue-500/20 p-5">
          <Users className="w-7 h-7 text-blue-400 mb-2 opacity-70" />
          <p className="text-2xl font-bold text-white">{users.length}</p>
          <p className="text-xs text-gray-400 mt-1">Total Users</p>
        </Card>
        <Card className="bg-purple-500/10 border-purple-500/20 p-5">
          <Radio className="w-7 h-7 text-purple-400 mb-2 opacity-70" />
          <p className="text-2xl font-bold text-white">{shows.length}</p>
          <p className="text-xs text-gray-400 mt-1">Total Shows</p>
        </Card>
        <Card className="bg-yellow-500/10 border-yellow-500/20 p-5">
          <Gift className="w-7 h-7 text-yellow-400 mb-2 opacity-70" />
          <p className="text-2xl font-bold text-white">${totalEarnings}</p>
          <p className="text-xs text-gray-400 mt-1">Total Gifts</p>
        </Card>
        <Card className="bg-red-500/10 border-red-500/20 p-5">
          <Ban className="w-7 h-7 text-red-400 mb-2 opacity-70" />
          <p className="text-2xl font-bold text-white">{bannedUsers.length}</p>
          <p className="text-xs text-gray-400 mt-1">Active Bans</p>
        </Card>
        <Link to={createPageUrl("VerificationReview")}>
          <Card className={`${unverifiedPerformers.length > 0 ? "bg-amber-500/10 border-amber-500/30" : "bg-green-500/10 border-green-500/20"} p-5 cursor-pointer hover:border-white/30 transition-all`}>
            <BadgeCheck className={`w-7 h-7 mb-2 opacity-70 ${unverifiedPerformers.length > 0 ? "text-amber-400 animate-pulse" : "text-green-400"}`} />
            <p className="text-2xl font-bold text-white">{unverifiedPerformers.length}</p>
            <p className="text-xs text-gray-400 mt-1">
              {unverifiedPerformers.length > 0 ? "Pending Verification" : "All Verified"}
            </p>
          </Card>
        </Link>
      </div>

      {/* Verification Quick Action */}
      {unverifiedPerformers.length > 0 && (
        <div className="mb-8 p-5 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
              <BadgeCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-white font-semibold">{unverifiedPerformers.length} performer{unverifiedPerformers.length !== 1 ? 's' : ''} waiting for verification</p>
              <p className="text-gray-400 text-sm">Review their profiles and approve or reject verification badges</p>
            </div>
          </div>
          <Link to={createPageUrl("VerificationReview")}>
            <Button className="bg-amber-600 hover:bg-amber-700 text-white">
              Review Now <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="shows">
        <TabsList className="bg-black/40 border border-white/10 mb-8">
          <TabsTrigger value="shows">Shows</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="applications" className="flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5" />
            Applications
            {unverifiedPerformers.length > 0 && (
              <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1">
                {unverifiedPerformers.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="verification" className="flex items-center gap-1.5">
            <BadgeCheck className="w-3.5 h-3.5" />
            Verification
            {unverifiedPerformers.length > 0 && (
              <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1">
                {unverifiedPerformers.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="gifts">Recent Gifts</TabsTrigger>
          <TabsTrigger value="distribute" className="flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5" />
            Distribute
          </TabsTrigger>
        </TabsList>

        {/* Shows Tab */}
        <TabsContent value="shows">
          <div className="mb-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search shows..."
                value={searchShows}
                onChange={e => setSearchShows(e.target.value)}
                className="pl-9 bg-black/40 border-white/10 text-white"
              />
            </div>
          </div>
          <div className="space-y-3">
            {filteredShows.map(show => (
              <Card key={show.id} className="bg-black/40 border-white/10 p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={show.thumbnail || "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=100"}
                    alt={show.title}
                    className="w-14 h-10 object-cover rounded flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-white font-semibold truncate">{show.title}</p>
                    <p className="text-xs text-gray-400">{show.performer_name} · {new Date(show.created_date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <Badge className={
                    show.status === "live" ? "bg-red-500 animate-pulse" :
                    show.status === "scheduled" ? "bg-blue-500" : "bg-gray-600"
                  }>
                    {show.status.toUpperCase()}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { if (confirm(`Delete "${show.title}"?`)) deleteShowMutation.mutate(show.id); }}
                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
            {filteredShows.length === 0 && <p className="text-gray-500 text-center py-8">No shows found.</p>}
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <div className="mb-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search users..."
                value={searchUsers}
                onChange={e => setSearchUsers(e.target.value)}
                className="pl-9 bg-black/40 border-white/10 text-white"
              />
            </div>
          </div>
          <div className="space-y-3">
            {filteredUsers.map(user => {
              const isBanned = bannedIds.has(user.id);
              const ban = bannedUsers.find(b => b.user_id === user.id);
              return (
                <Card key={user.id} className="bg-black/40 border-white/10 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {user.full_name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-white font-semibold truncate">{user.full_name}</p>
                        {user.role === "admin" && <Crown className="w-4 h-4 text-yellow-400 flex-shrink-0" />}
                        {user.is_performer && <Badge className="bg-purple-500/20 text-purple-300 text-xs">Performer</Badge>}
                        {user.is_performer && !user.is_verified && (
                          <Button size="sm" variant="outline" onClick={() => verifyPerformerMutation.mutate(user)}
                            className="border-green-500/50 text-green-400 hover:bg-green-600/10 text-xs h-7 px-2">
                            <BadgeCheck className="w-3 h-3 mr-1" /> Verify
                          </Button>
                        )}
                        {user.is_performer && user.is_verified && (
                          <Button size="sm" variant="outline" onClick={() => { if (confirm(`Unverify ${user.full_name}?`)) verifyPerformerMutation.mutate(user); }}
                            className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-600/10 text-xs h-7 px-2">
                            <BadgeCheck className="w-3 h-3 mr-1" /> Verified
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {isBanned ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => unbanMutation.mutate(ban)}
                        className="border-green-500 text-green-400 hover:bg-green-500 hover:text-white"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" /> Unban
                      </Button>
                    ) : (
                      user.id !== currentUser.id && user.role !== "admin" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => { if (confirm(`Ban ${user.full_name}?`)) banUserMutation.mutate(user); }}
                          className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                        >
                          <Ban className="w-4 h-4 mr-1" /> Ban
                        </Button>
                      )
                    )}
                    {isBanned && <Badge className="bg-red-500/20 text-red-400">Banned</Badge>}
                  </div>
                </Card>
              );
            })}
            {filteredUsers.length === 0 && <p className="text-gray-500 text-center py-8">No users found.</p>}
          </div>
        </TabsContent>

        {/* Applications Tab */}
        <TabsContent value="applications">
          <PendingApplications performers={performers} currentAdminEmail={currentUser?.email} />
        </TabsContent>

        {/* Verification Tab */}
        <TabsContent value="verification">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">Performer Verification</h2>
              <p className="text-sm text-gray-400 mt-1">
                {verifiedPerformers.length} verified · {unverifiedPerformers.length} pending
              </p>
            </div>
            <Link to={createPageUrl("VerificationReview")}>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                Full Review Page <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {performers.map(performer => (
              <Card key={performer.id} className={`bg-black/40 border p-4 flex items-center justify-between gap-4 ${performer.is_verified ? "border-blue-500/20" : "border-amber-500/30"}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={performer.profile_image || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"}
                    alt={performer.full_name}
                    className="w-10 h-10 rounded-lg object-cover flex-shrink-0 ring-2 ring-white/10"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-semibold truncate">{performer.full_name}</p>
                      {performer.is_verified && <BadgeCheck className="w-4 h-4 text-blue-400 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-400 truncate">{performer.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {performer.is_verified ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { if (confirm(`Revoke verification for ${performer.full_name}?`)) verifyPerformerMutation.mutate(performer); }}
                      className="border-red-500/40 text-red-400 hover:bg-blue-600/10 text-xs"
                    >
                      <X className="w-3 h-3 mr-1" /> Revoke
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => verifyPerformerMutation.mutate(performer)}
                      className="bg-green-600 hover:bg-green-700 text-white text-xs"
                    >
                      <CheckCircle className="w-3 h-3 mr-1" /> Approve
                    </Button>
                  )}
                  <Link to={createPageUrl(`PerformerProfile?id=${performer.id}`)}>
                    <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white text-xs">
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
            {performers.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <BadgeCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No performers found.</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Gifts Tab */}
        <TabsContent value="gifts">
          <div className="space-y-3">
            {gifts.map(gift => (
              <Card key={gift.id} className="bg-black/40 border-white/10 p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-white font-semibold truncate">
                    <span className="text-pink-400">{gift.from_user_name}</span>
                    {" → "}
                    <span className="text-purple-400">{gift.to_performer_name}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {gift.gift_type} · ${gift.amount} · {new Date(gift.created_date).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => { if (confirm("Delete this gift record?")) deleteGiftMutation.mutate(gift.id); }}
                  className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </Card>
            ))}
            {gifts.length === 0 && <p className="text-gray-500 text-center py-8">No gifts found.</p>}
          </div>
        </TabsContent>

        {/* Distribute Tab */}
        <TabsContent value="distribute">
          <CoinDistribution currentUser={currentUser} />
        </TabsContent>
      </Tabs>
    </div>
  );
}