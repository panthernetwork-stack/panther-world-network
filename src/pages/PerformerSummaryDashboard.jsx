import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, DollarSign, Zap } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from "framer-motion";

export default function PerformerSummaryDashboard() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(user => {
      if (!user.is_performer) {
        alert("You need to be a performer to access this page");
        window.location.href = "/";
      }
      setCurrentUser(user);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: gifts = [] } = useQuery({
    queryKey: ['gifts-month', currentUser?.id],
    queryFn: () => base44.entities.Gift.filter({ to_performer_id: currentUser.id }, '-created_date'),
    enabled: !!currentUser,
  });

  const { data: follows = [] } = useQuery({
    queryKey: ['follows-month', currentUser?.id],
    queryFn: () => base44.entities.Follow.filter({ performer_id: currentUser.id }, '-created_date'),
    enabled: !!currentUser,
  });

  const { data: subscriptions = [] } = useQuery({
    queryKey: ['subs-month', currentUser?.id],
    queryFn: () => base44.entities.Subscription.filter({ performer_id: currentUser.id, status: 'active' }),
    enabled: !!currentUser,
  });

  if (!currentUser) return null;

  // Calculate monthly data
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const monthlyGifts = gifts.filter(g => new Date(g.created_date) >= thirtyDaysAgo);
  const monthlyFollows = follows.filter(f => new Date(f.created_date) >= thirtyDaysAgo);

  const totalEarnings = monthlyGifts.reduce((sum, g) => sum + g.amount, 0) + 
                        subscriptions.reduce((sum, s) => sum + s.price, 0);
  const fanGrowth = monthlyFollows.length;

  // Generate daily data for charts (last 30 days)
  const generateDailyData = () => {
    const data = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const dayGifts = monthlyGifts.filter(g => {
        const gDate = new Date(g.created_date);
        return gDate >= dayStart && gDate <= dayEnd;
      });

      const dayFollows = monthlyFollows.filter(f => {
        const fDate = new Date(f.created_date);
        return fDate >= dayStart && fDate <= dayEnd;
      });

      data.push({
        date: dateStr,
        earnings: dayGifts.reduce((sum, g) => sum + g.amount, 0),
        followers: dayFollows.length,
      });
    }
    return data;
  };

  const dailyData = generateDailyData();

  const tooltipStyle = {
    backgroundColor: '#1F2937',
    border: 'none',
    borderRadius: '8px',
  };

  return (
    <div className="min-h-screen py-12 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-bold text-white mb-2">Summary Dashboard</h1>
          <p className="text-gray-400">Last 30 days performance overview</p>
        </motion.div>

        {/* Key Metrics */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1, delayChildren: 0.2 }}
        >
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/5 border-green-500/20 p-8">
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-12 h-12 text-green-500 opacity-40" />
                <Badge className="bg-green-500/20 text-green-400">+15%</Badge>
              </div>
              <p className="text-sm text-gray-400 mb-2">Total Earnings</p>
              <p className="text-4xl font-bold text-white">${totalEarnings.toFixed(2)}</p>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/5 border-blue-500/20 p-8">
              <div className="flex items-center justify-between mb-4">
                <Users className="w-12 h-12 text-blue-500 opacity-40" />
                <Badge className="bg-blue-500/20 text-blue-400">New</Badge>
              </div>
              <p className="text-sm text-gray-400 mb-2">New Followers</p>
              <p className="text-4xl font-bold text-white">{fanGrowth}</p>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/5 border-purple-500/20 p-8">
              <div className="flex items-center justify-between mb-4">
                <Zap className="w-12 h-12 text-purple-500 opacity-40" />
                <Badge className="bg-purple-500/20 text-purple-400">Active</Badge>
              </div>
              <p className="text-sm text-gray-400 mb-2">Active Subscriptions</p>
              <p className="text-4xl font-bold text-white">{subscriptions.length}</p>
            </Card>
          </motion.div>
        </motion.div>

        {/* Charts */}
        <motion.div
          className="grid lg:grid-cols-2 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {/* Earnings Chart */}
          <Card className="bg-black/40 border-green-500/20 p-6">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-400" />
              Daily Earnings
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#F3F4F6' }} />
                <Line
                  type="monotone"
                  dataKey="earnings"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={false}
                  isAnimationActive={true}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Fan Growth Chart */}
          <Card className="bg-black/40 border-blue-500/20 p-6">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" />
              Daily New Followers
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#F3F4F6' }} />
                <Bar
                  dataKey="followers"
                  fill="#3B82F6"
                  isAnimationActive={true}
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}