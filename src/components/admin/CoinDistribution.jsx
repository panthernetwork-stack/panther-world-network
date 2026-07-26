import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Coins, Send, Radio, TrendingDown, TrendingUp, History, Users, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function CoinDistribution({ currentUser }) {
  const queryClient = useQueryClient();
  const [selectedPerformerId, setSelectedPerformerId] = useState("");
  const [coinAmount, setCoinAmount] = useState("");
  const [coinNote, setCoinNote] = useState("");
  const [tokenAmount, setTokenAmount] = useState("");
  const [tokenNote, setTokenNote] = useState("");

  // Live shows (auto-refresh)
  const { data: shows = [] } = useQuery({
    queryKey: ["dist-shows"],
    queryFn: () => base44.entities.Show.filter({ status: "live" }),
    refetchInterval: 15000,
  });

  // All performers
  const { data: users = [] } = useQuery({
    queryKey: ["dist-users"],
    queryFn: () => base44.entities.User.list(),
  });
  const performers = users.filter((u) => u.is_performer);

  // All wallets (admin can read all)
  const { data: wallets = [] } = useQuery({
    queryKey: ["dist-wallets"],
    queryFn: () => base44.entities.Wallet.list(),
  });

  // Recent token distributions
  const { data: tokenDistributions = [] } = useQuery({
    queryKey: ["dist-tokens"],
    queryFn: () => base44.entities.TokenDistribution.list("-created_date", 20),
  });

  // Recent transactions (for coin distribution history)
  const { data: recentTransactions = [] } = useQuery({
    queryKey: ["dist-transactions"],
    queryFn: () => base44.entities.Transaction.list("-created_date", 50),
  });

  const livePerformerIds = new Set(shows.map((s) => s.performer_id));
  const livePerformers = performers.filter((p) => livePerformerIds.has(p.id));

  const selectedPerformer = performers.find((p) => p.id === selectedPerformerId);
  const selectedShow = shows.find((s) => s.performer_id === selectedPerformerId);
  const selectedWallet = wallets.find((w) => w.user_id === selectedPerformerId);

  const coinMutation = useMutation({
    mutationFn: (params) => base44.functions.invoke("distributeCoins", params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dist-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["dist-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      toast.success("Coins distributed successfully");
      setCoinAmount("");
      setCoinNote("");
    },
    onError: (err) =>
      toast.error(err.response?.data?.error || "Failed to distribute coins"),
  });

  const tokenMutation = useMutation({
    mutationFn: (params) => base44.entities.TokenDistribution.create(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dist-tokens"] });
      toast.success("Token distribution recorded");
      setTokenAmount("");
      setTokenNote("");
    },
    onError: () => toast.error("Failed to record token distribution"),
  });

  const handleCoinSubmit = (e) => {
    e.preventDefault();
    if (!selectedPerformerId) return toast.error("Select a performer first");
    const amount = parseFloat(coinAmount);
    if (!amount || amount === 0) return toast.error("Enter a valid non-zero amount");
    coinMutation.mutate({
      performer_id: selectedPerformerId,
      performer_name: selectedPerformer?.full_name,
      amount,
      show_id: selectedShow?.id,
      show_title: selectedShow?.title,
      note: coinNote,
    });
  };

  const handleTokenSubmit = (e) => {
    e.preventDefault();
    if (!selectedPerformerId) return toast.error("Select a performer first");
    const amount = parseFloat(tokenAmount);
    if (!amount || amount <= 0) return toast.error("Enter a valid positive amount");
    tokenMutation.mutate({
      performer_id: selectedPerformerId,
      performer_name: selectedPerformer?.full_name,
      admin_id: currentUser.id,
      admin_name: currentUser.full_name,
      amount,
      token_symbol: "PWN",
      show_id: selectedShow?.id,
      show_title: selectedShow?.title,
      reason: tokenNote || "Admin token distribution",
      status: "completed",
    });
  };

  // Build combined recent activity
  const adminCoinDist = recentTransactions
    .filter((t) => t.description?.startsWith("Admin"))
    .map((t) => ({
      id: t.id,
      created_date: t.created_date,
      type: "coin",
      performer_name: t.related_user_name,
      amount: t.amount,
      note: t.description,
    }));

  const tokenDist = tokenDistributions.map((d) => ({
    id: d.id,
    created_date: d.created_date,
    type: "token",
    performer_name: d.performer_name,
    amount: d.amount,
    note: d.reason,
    show_title: d.show_title,
  }));

  const recentActivity = [...adminCoinDist, ...tokenDist]
    .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
    .slice(0, 15);

  return (
    <div>
      {/* Live Performers */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <Radio className="w-5 h-5 text-red-500" />
          Live Now
          {livePerformers.length > 0 && (
            <Badge className="bg-blue-600 text-white animate-pulse ml-1">
              {livePerformers.length} live
            </Badge>
          )}
        </h2>
        {livePerformers.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {livePerformers.map((p) => {
              const wallet = wallets.find((w) => w.user_id === p.id);
              const show = shows.find((s) => s.performer_id === p.id);
              const isSelected = selectedPerformerId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPerformerId(p.id)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? "border-red-500 bg-blue-600/10 ring-2 ring-blue-500/30"
                      : "border-white/10 bg-black/40 hover:border-red-500/50"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <img
                      src={p.profile_image || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"}
                      alt={p.full_name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-bold truncate">{p.full_name}</p>
                      {show && <p className="text-gray-500 text-xs truncate">{show.title}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-400 text-sm font-bold">
                    <Coins className="w-3.5 h-3.5" />
                    {wallet?.coins?.toLocaleString() || 0}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <Card className="bg-black/30 border-white/10 p-8 text-center">
            <Radio className="w-8 h-8 text-gray-600 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No performers are currently live.</p>
            <p className="text-gray-600 text-xs mt-1">Select any performer below to distribute.</p>
          </Card>
        )}
      </div>

      {/* Distribution Form */}
      <Card className="bg-black/40 border-white/10 p-6 mb-8">
        {/* Performer selector */}
        <div className="mb-6">
          <label className="block text-xs text-gray-400 uppercase tracking-wide mb-2 font-semibold">
            Select Performer
          </label>
          <Select value={selectedPerformerId} onValueChange={setSelectedPerformerId}>
            <SelectTrigger className="bg-black/50 border-white/10 text-white">
              <SelectValue placeholder="Choose a performer…" />
            </SelectTrigger>
            <SelectContent className="bg-[#1a1a1a] border-white/10 max-h-60">
              {performers.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.full_name}
                  {livePerformerIds.has(p.id) && (
                    <span className="text-red-400 text-xs ml-2">● LIVE</span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedPerformer && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              {selectedShow && (
                <Badge className="bg-blue-600/20 text-red-400 border border-red-500/30">
                  <Radio className="w-3 h-3 mr-1" /> Live: {selectedShow.title}
                </Badge>
              )}
              <Badge className="bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">
                <Coins className="w-3 h-3 mr-1" /> Balance: {selectedWallet?.coins?.toLocaleString() || 0}
              </Badge>
            </div>
          )}
        </div>

        {/* Coin / Token Tabs */}
        <Tabs defaultValue="coins">
          <TabsList className="bg-black/50 border border-white/10 mb-6">
            <TabsTrigger value="coins" className="data-[state=active]:bg-yellow-600 data-[state=active]:text-white">
              <Coins className="w-4 h-4 mr-1.5" /> Coins
            </TabsTrigger>
            <TabsTrigger value="tokens" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white">
              <Send className="w-4 h-4 mr-1.5" /> PWN Tokens
            </TabsTrigger>
          </TabsList>

          {/* Coins Tab */}
          <TabsContent value="coins">
            <form onSubmit={handleCoinSubmit} className="space-y-4">
              <p className="text-gray-400 text-sm">
                Directly adjust a performer's in-app coin balance. Use a positive number to distribute coins, or a negative number to deduct.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 uppercase tracking-wide mb-1.5 font-semibold">
                    Amount (coins)
                  </label>
                  <Input
                    type="number"
                    placeholder="e.g. 500 or -100"
                    value={coinAmount}
                    onChange={(e) => setCoinAmount(e.target.value)}
                    className="bg-black/50 border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 uppercase tracking-wide mb-1.5 font-semibold">
                    Note (optional)
                  </label>
                  <Input
                    placeholder="Reason for distribution"
                    value={coinNote}
                    onChange={(e) => setCoinNote(e.target.value)}
                    className="bg-black/50 border-white/10 text-white"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  type="submit"
                  disabled={coinMutation.isPending || !selectedPerformerId}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold"
                >
                  {coinMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Coins className="w-4 h-4 mr-2" />
                  )}
                  Distribute Coins
                </Button>
                {selectedPerformer && selectedWallet && (
                  <span className="text-gray-500 text-sm">
                    New balance will be:{" "}
                    <span className="text-white font-bold">
                      {((selectedWallet.coins || 0) + (parseFloat(coinAmount) || 0)).toLocaleString()}
                    </span>
                  </span>
                )}
              </div>
            </form>
          </TabsContent>

          {/* Tokens Tab */}
          <TabsContent value="tokens">
            <form onSubmit={handleTokenSubmit} className="space-y-4">
              <div className="p-3 rounded-lg bg-orange-500/5 border border-orange-500/20 text-orange-300 text-sm">
                PWN Tokens are external crypto assets on MintMe. This records a distribution for tracking — actual token transfers must be completed on the MintMe platform.
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 uppercase tracking-wide mb-1.5 font-semibold">
                    Amount (PWN tokens)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="e.g. 1000"
                    value={tokenAmount}
                    onChange={(e) => setTokenAmount(e.target.value)}
                    className="bg-black/50 border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 uppercase tracking-wide mb-1.5 font-semibold">
                    Note (optional)
                  </label>
                  <Input
                    placeholder="Reason for token distribution"
                    value={tokenNote}
                    onChange={(e) => setTokenNote(e.target.value)}
                    className="bg-black/50 border-white/10 text-white"
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={tokenMutation.isPending || !selectedPerformerId}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold"
              >
                {tokenMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Record Token Distribution
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </Card>

      {/* Recent Activity */}
      <div>
        <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <History className="w-5 h-5 text-gray-400" />
          Recent Distributions
        </h2>
        {recentActivity.length > 0 ? (
          <div className="space-y-2">
            {recentActivity.map((item) => (
              <Card key={`${item.type}-${item.id}`} className="bg-black/30 border-white/5 p-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    item.type === "coin" ? "bg-yellow-500/15 text-yellow-400" : "bg-orange-500/15 text-orange-400"
                  }`}>
                    {item.type === "coin" ? <Coins className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-semibold truncate">
                      {item.performer_name || "Unknown"}
                    </p>
                    <p className="text-gray-500 text-xs truncate">
                      {item.note}
                      {item.show_title && ` · ${item.show_title}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`font-bold text-sm ${item.type === "coin" ? "text-yellow-400" : "text-orange-400"}`}>
                    {item.amount.toLocaleString()} {item.type === "coin" ? "coins" : "PWN"}
                  </span>
                  <span className="text-gray-600 text-xs hidden sm:block">
                    {new Date(item.created_date).toLocaleString(undefined, {
                      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                    })}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-black/30 border-white/5 p-8 text-center">
            <History className="w-8 h-8 text-gray-600 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No distributions yet.</p>
          </Card>
        )}
      </div>
    </div>
  );
}