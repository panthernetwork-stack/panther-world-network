import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { DollarSign, Gift as GiftIcon, TrendingUp } from "lucide-react";
import { differenceInDays, startOfMonth, endOfMonth, parseISO } from "date-fns";

export default function MonthlySummaryChart({ performerId }) {
  const { data: gifts = [] } = useQuery({
    queryKey: ['gifts', performerId],
    queryFn: () => base44.entities.Gift.filter({ to_performer_id: performerId }, '-created_date'),
    initialData: [],
    enabled: !!performerId,
  });

  const { data: subscriptions = [] } = useQuery({
    queryKey: ['subscriptions', performerId],
    queryFn: () => base44.entities.Subscription.filter({ performer_id: performerId, status: 'active' }),
    initialData: [],
    enabled: !!performerId,
  });

  const monthlyData = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    // Filter gifts from current month
    const monthlyGifts = gifts.filter(g => {
      const giftDate = parseISO(g.created_date);
      return giftDate >= monthStart && giftDate <= monthEnd;
    });

    // Calculate totals
    const totalGiftAmount = monthlyGifts.reduce((sum, g) => sum + g.amount, 0);
    const totalGiftCount = monthlyGifts.length;
    const totalSubscriptionRevenue = subscriptions.reduce((sum, s) => sum + s.price, 0);
    const totalEarnings = totalGiftAmount + totalSubscriptionRevenue;

    // Get gift breakdown by type
    const giftsByType = monthlyGifts.reduce((acc, g) => {
      const existing = acc.find(item => item.name === g.gift_type);
      if (existing) {
        existing.value += g.amount;
        existing.count += 1;
      } else {
        acc.push({ name: g.gift_type, value: g.amount, count: 1 });
      }
      return acc;
    }, []);

    // Daily breakdown for last 7 days
    const dailyData = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);

      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);

      const dayGifts = monthlyGifts.filter(g => {
        const giftDate = parseISO(g.created_date);
        return giftDate >= date && giftDate < nextDay;
      });

      return {
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        earnings: dayGifts.reduce((sum, g) => sum + g.amount, 0)
      };
    });

    return {
      totalEarnings,
      totalGiftAmount,
      totalGiftCount,
      totalSubscriptionRevenue,
      giftsByType,
      dailyData
    };
  }, [gifts, subscriptions]);

  const COLORS = {
    rose: '#ec4899',
    heart: '#ef4444',
    diamond: '#3b82f6',
    crown: '#f59e0b',
    star: '#fbbf24',
    rocket: '#6366f1'
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6 mb-8">
      {/* Summary Stats */}
      <Card className="bg-black/40 border-pink-500/20 p-6">
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-400" />
          This Month Overview
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-green-500/10 rounded-lg border border-green-500/20">
            <div>
              <p className="text-sm text-gray-400 mb-1">Total Earnings</p>
              <p className="text-3xl font-bold text-green-400">${monthlyData.totalEarnings.toFixed(2)}</p>
            </div>
            <DollarSign className="w-12 h-12 text-green-500 opacity-30" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
              <p className="text-xs text-gray-400 mb-1">Gifts Received</p>
              <p className="text-2xl font-bold text-yellow-400">{monthlyData.totalGiftCount}</p>
              <p className="text-xs text-gray-500 mt-1">${monthlyData.totalGiftAmount.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
              <p className="text-xs text-gray-400 mb-1">Subscriptions</p>
              <p className="text-2xl font-bold text-purple-400">${monthlyData.totalSubscriptionRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Gift Breakdown Pie Chart */}
      {monthlyData.giftsByType.length > 0 ? (
        <Card className="bg-black/40 border-pink-500/20 p-6">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <GiftIcon className="w-5 h-5 text-yellow-400" />
            Gift Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={monthlyData.giftsByType}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: $${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {monthlyData.giftsByType.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#8884d8'} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      ) : (
        <Card className="bg-black/40 border-pink-500/20 p-6 flex items-center justify-center">
          <div className="text-center">
            <GiftIcon className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No gifts received this month yet</p>
          </div>
        </Card>
      )}

      {/* Daily Earnings Chart */}
      <Card className="bg-black/40 border-pink-500/20 p-6 lg:col-span-2">
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-blue-400" />
          Daily Earnings (Last 7 Days)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData.dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
              labelStyle={{ color: '#F3F4F6' }}
              formatter={(value) => `$${value.toFixed(2)}`}
            />
            <Bar dataKey="earnings" fill="#10B981" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}