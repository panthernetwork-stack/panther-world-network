import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, Gift as GiftIcon, TrendingUp, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function PerformerSummary() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(user => {
      if (!user.is_performer) {
        window.location.href = createPageUrl("Home");
      }
      setCurrentUser(user);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: gifts = [] } = useQuery({
    queryKey: ['gifts', currentUser?.id],
    queryFn: () => base44.entities.Gift.filter({ to_performer_id: currentUser.id }, '-created_date'),
    enabled: !!currentUser,
  });

  const { data: subscriptions = [] } = useQuery({
    queryKey: ['subscriptions', currentUser?.id],
    queryFn: () => base44.entities.Subscription.filter({ performer_id: currentUser.id, status: 'active' }),
    enabled: !!currentUser,
  });

  if (!currentUser) return null;

  const totalEarnings = gifts.reduce((sum, gift) => sum + gift.amount, 0) + 
                        subscriptions.reduce((sum, sub) => sum + sub.price, 0);
  
  const recentGifts = gifts.slice(0, 5);
  
  // Chart data - daily earnings for last 7 days
  const dailyData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dayGifts = gifts.filter(g => 
      new Date(g.created_date).toDateString() === date.toDateString()
    );
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      earnings: dayGifts.reduce((sum, g) => sum + g.amount, 0)
    };
  });

  // Gift type breakdown
  const giftBreakdown = gifts.reduce((acc, gift) => {
    const existing = acc.find(g => g.name === gift.gift_type);
    if (existing) {
      existing.count += 1;
      existing.value += gift.amount;
    } else {
      acc.push({ name: gift.gift_type, count: 1, value: gift.amount });
    }
    return acc;
  }, []);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Earnings Summary</h1>
          <p className="text-gray-300">Quick overview of your performance and earnings</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/5 border-green-500/20 p-8">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-400">Total Earnings</p>
              <DollarSign className="w-10 h-10 text-green-500 opacity-50" />
            </div>
            <p className="text-4xl font-bold text-white">${totalEarnings.toFixed(2)}</p>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/5 border-yellow-500/20 p-8">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-400">Total Gifts</p>
              <GiftIcon className="w-10 h-10 text-yellow-500 opacity-50" />
            </div>
            <p className="text-4xl font-bold text-white">{gifts.length}</p>
            <p className="text-sm text-yellow-400 mt-2">${gifts.reduce((sum, g) => sum + g.amount, 0).toFixed(2)}</p>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/5 border-purple-500/20 p-8">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-400">Active Subscriptions</p>
              <TrendingUp className="w-10 h-10 text-purple-500 opacity-50" />
            </div>
            <p className="text-4xl font-bold text-white">{subscriptions.length}</p>
            <p className="text-sm text-purple-400 mt-2">${subscriptions.reduce((sum, s) => sum + s.price, 0).toFixed(2)}/mo</p>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* 7-Day Earnings Chart */}
          <Card className="bg-black/40 border-green-500/20 p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Last 7 Days Earnings</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }} />
                <Bar dataKey="earnings" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Gift Types Chart */}
          <Card className="bg-black/40 border-yellow-500/20 p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Gift Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={giftBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }} />
                <Bar dataKey="value" fill="#FBBF24" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Recent Gifts */}
        <Card className="bg-black/40 border-pink-500/20 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Recent Gifts</h3>
            <Link to={createPageUrl("PerformerDashboard")}>
              <Button variant="ghost" size="sm" className="text-pink-400 hover:text-pink-300">
                View All <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {recentGifts.length > 0 ? (
              recentGifts.map((gift) => (
                <div key={gift.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-500/10 to-purple-500/10 rounded-lg border border-pink-500/20">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="text-3xl">
                      {gift.gift_type === 'rose' && '🌹'}
                      {gift.gift_type === 'heart' && '❤️'}
                      {gift.gift_type === 'diamond' && '💎'}
                      {gift.gift_type === 'crown' && '👑'}
                      {gift.gift_type === 'star' && '⭐'}
                      {gift.gift_type === 'rocket' && '🚀'}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{gift.from_user_name}</p>
                      <p className="text-sm text-gray-400">{new Date(gift.created_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                    +${gift.amount}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                No gifts yet. Share your profile to start earning!
              </div>
            )}
          </div>
        </Card>

        {/* Action Links */}
        <div className="flex gap-4">
          <Link to={createPageUrl("PerformerDashboard")} className="flex-1">
            <Button className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
              Full Dashboard
            </Button>
          </Link>
          <Link to={createPageUrl("PerformerAnalytics")} className="flex-1">
            <Button variant="outline" className="w-full border-pink-500 text-pink-400 hover:bg-pink-500 hover:text-white">
              Analytics
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}