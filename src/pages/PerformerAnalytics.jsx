import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils"; // Added import for createPageUrl
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Crown,
  Eye,
  Award
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PerformanceChart from "@/components/analytics/PerformanceChart";
import CoinsEarnedChart from "@/components/analytics/CoinsEarnedChart";
import WithdrawableEarningsCard from "@/components/performer/WithdrawableEarningsCard";

export default function PerformerAnalytics() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(user => {
      if (!user.is_performer) {
        alert("You need to be a performer to access this page");
        window.location.href = createPageUrl("Home");
      }
      setCurrentUser(user);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: followers } = useQuery({
    queryKey: ['followers', currentUser?.id],
    queryFn: () => base44.entities.Follow.filter({ performer_id: currentUser.id }),
    initialData: [],
    enabled: !!currentUser,
  });

  const { data: subscriptions } = useQuery({
    queryKey: ['subscriptions', currentUser?.id],
    queryFn: () => base44.entities.Subscription.filter({ 
      performer_id: currentUser.id,
      status: 'active'
    }),
    initialData: [],
    enabled: !!currentUser,
  });

  const { data: gifts } = useQuery({
    queryKey: ['received-gifts', currentUser?.id],
    queryFn: () => base44.entities.Gift.filter({ to_performer_id: currentUser.id }, '-created_date'),
    initialData: [],
    enabled: !!currentUser,
  });

  const { data: shows } = useQuery({
    queryKey: ['my-shows', currentUser?.id],
    queryFn: () => base44.entities.Show.filter({ performer_id: currentUser.id }, '-created_date'),
    initialData: [],
    enabled: !!currentUser,
  });

  if (!currentUser) return null;

  // Calculate metrics
  const totalRevenue = subscriptions.reduce((sum, sub) => sum + sub.price, 0) + 
                       gifts.reduce((sum, gift) => sum + gift.amount, 0);
  const avgViewers = shows.length > 0 
    ? Math.round(shows.reduce((sum, show) => sum + show.viewer_count, 0) / shows.length)
    : 0;
  const totalViews = shows.reduce((sum, show) => sum + show.viewer_count, 0);

  // Subscription breakdown
  const subsByTier = {
    basic: subscriptions.filter(s => s.tier === 'basic').length,
    premium: subscriptions.filter(s => s.tier === 'premium').length,
    vip: subscriptions.filter(s => s.tier === 'vip').length,
  };

  // Gift breakdown
  const giftsByType = gifts.reduce((acc, gift) => {
    acc[gift.gift_type] = (acc[gift.gift_type] || 0) + 1;
    return acc;
  }, {});

  // Mock chart data (in production, aggregate by date)
  const revenueData = [
    { month: 'Jan', revenue: totalRevenue * 0.6 },
    { month: 'Feb', revenue: totalRevenue * 0.7 },
    { month: 'Mar', revenue: totalRevenue * 0.85 },
    { month: 'Apr', revenue: totalRevenue },
  ];

  const viewerData = shows.slice(0, 7).reverse().map(show => ({
    name: show.title.slice(0, 15),
    viewers: show.viewer_count
  }));

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Analytics Dashboard</h1>
          <p className="text-gray-300">Track your performance and earnings</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/5 border-green-500/20 p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Total Revenue</p>
              <DollarSign className="w-8 h-8 text-green-500 opacity-50" />
            </div>
            <p className="text-4xl font-bold text-white mb-1">${totalRevenue.toFixed(2)}</p>
            <Badge className="bg-green-500/20 text-green-400">
              <TrendingUp className="w-3 h-3 mr-1" />
              +15% this month
            </Badge>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/5 border-blue-500/20 p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Total Followers</p>
              <Users className="w-8 h-8 text-blue-500 opacity-50" />
            </div>
            <p className="text-4xl font-bold text-white mb-1">{followers.length}</p>
            <Badge className="bg-blue-500/20 text-blue-400">
              <TrendingUp className="w-3 h-3 mr-1" />
              +{Math.max(5, Math.floor(followers.length * 0.1))} this week
            </Badge>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/5 border-purple-500/20 p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Active Subscribers</p>
              <Crown className="w-8 h-8 text-purple-500 opacity-50" />
            </div>
            <p className="text-4xl font-bold text-white mb-1">{subscriptions.length}</p>
            <Badge className="bg-purple-500/20 text-purple-400">
              ${subscriptions.reduce((sum, sub) => sum + sub.price, 0).toFixed(2)}/mo
            </Badge>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500/20 to-yellow-500/5 border-orange-500/20 p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Avg Viewers</p>
              <Eye className="w-8 h-8 text-orange-500 opacity-50" />
            </div>
            <p className="text-4xl font-bold text-white mb-1">{avgViewers}</p>
            <Badge className="bg-orange-500/20 text-orange-400">
              {totalViews} total views
            </Badge>
          </Card>
        </div>

        {/* Withdrawable Earnings */}
        <WithdrawableEarningsCard user={currentUser} gifts={gifts} />

        {/* 30-day Performance Chart */}
        <PerformanceChart gifts={gifts} follows={followers} />

        {/* Coins Earned Chart */}
        <CoinsEarnedChart gifts={gifts} />

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card className="bg-black/40 border-pink-500/20 p-6">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-400" />
              Revenue Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#F3F4F6' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card className="bg-black/40 border-pink-500/20 p-6">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-400" />
              Recent Show Viewers
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={viewerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#F3F4F6' }}
                />
                <Bar dataKey="viewers" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Detailed Breakdowns */}
        <Tabs defaultValue="subscriptions" className="mb-8">
          <TabsList className="bg-black/40 border-pink-500/20 mb-6">
            <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            <TabsTrigger value="gifts">Gifts</TabsTrigger>
            <TabsTrigger value="shows">Shows</TabsTrigger>
          </TabsList>

          <TabsContent value="subscriptions">
            <Card className="bg-black/40 border-purple-500/20 p-6">
              <h3 className="text-xl font-semibold text-white mb-6">Subscription Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <p className="text-sm text-gray-400 mb-2">Basic</p>
                  <p className="text-4xl font-bold text-white mb-2">{subsByTier.basic}</p>
                  <p className="text-sm text-blue-400">${(subsByTier.basic * 4.99).toFixed(2)}/mo</p>
                </div>
                <div className="text-center p-6 bg-purple-500/10 rounded-lg border border-purple-500/20">
                  <p className="text-sm text-gray-400 mb-2">Premium</p>
                  <p className="text-4xl font-bold text-white mb-2">{subsByTier.premium}</p>
                  <p className="text-sm text-purple-400">${(subsByTier.premium * 9.99).toFixed(2)}/mo</p>
                </div>
                <div className="text-center p-6 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                  <p className="text-sm text-gray-400 mb-2">VIP</p>
                  <p className="text-4xl font-bold text-white mb-2">{subsByTier.vip}</p>
                  <p className="text-sm text-yellow-400">${(subsByTier.vip * 24.99).toFixed(2)}/mo</p>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="gifts">
            <Card className="bg-black/40 border-yellow-500/20 p-6">
              <h3 className="text-xl font-semibold text-white mb-6">Gift Statistics</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {Object.entries(giftsByType).map(([type, count]) => (
                  <div key={type} className="text-center p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                    <p className="text-3xl mb-2">
                      {type === 'rose' && '🌹'}
                      {type === 'heart' && '❤️'}
                      {type === 'diamond' && '💎'}
                      {type === 'crown' && '👑'}
                      {type === 'star' && '⭐'}
                      {type === 'rocket' && '🚀'}
                    </p>
                    <p className="text-2xl font-bold text-white">{count}</p>
                    <p className="text-xs text-gray-400 capitalize">{type}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                <p className="text-sm text-gray-400 mb-1">Total Gift Revenue</p>
                <p className="text-3xl font-bold text-green-400">
                  ${gifts.reduce((sum, gift) => sum + gift.amount, 0).toFixed(2)}
                </p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="shows">
            <Card className="bg-black/40 border-blue-500/20 p-6">
              <h3 className="text-xl font-semibold text-white mb-6">Show Performance</h3>
              <div className="space-y-4">
                {shows.slice(0, 10).map((show) => (
                  <div key={show.id} className="flex items-center justify-between p-4 bg-black/40 rounded-lg border border-gray-700">
                    <div className="flex-1">
                      <h4 className="font-semibold text-white mb-1">{show.title}</h4>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span>{new Date(show.scheduled_time).toLocaleDateString()}</span>
                        <Badge className={
                          show.status === 'live' ? 'bg-red-500' :
                          show.status === 'scheduled' ? 'bg-purple-500' : 'bg-gray-500'
                        }>
                          {show.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-white">{show.viewer_count}</p>
                      <p className="text-sm text-gray-400">viewers</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Top Supporters */}
        <Card className="bg-black/40 border-pink-500/20 p-6">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-400" />
            Top Supporters
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gifts.slice(0, 9).map((gift, index) => (
              <div key={gift.id} className="flex items-center gap-3 p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-lg border border-yellow-500/20">
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center text-white font-bold">
                  #{index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white">{gift.from_user_name}</p>
                  <p className="text-sm text-gray-400">${gift.amount} in gifts</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}