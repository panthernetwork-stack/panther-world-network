import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Star, Sparkles, Check, X } from "lucide-react";
import { toast } from "sonner";

const SUBSCRIPTION_TIERS = [
  {
    tier: 'basic',
    name: 'Basic',
    price: 4.99,
    icon: Star,
    color: 'from-blue-500 to-cyan-500',
    features: ['Access to all shows', 'Basic chat features', 'Profile badge']
  },
  {
    tier: 'premium',
    name: 'Premium',
    price: 9.99,
    icon: Sparkles,
    color: 'from-purple-500 to-pink-500',
    popular: true,
    features: ['Everything in Basic', 'Priority chat', 'Custom emojis', 'Monthly coin bonus', 'Exclusive content']
  },
  {
    tier: 'vip',
    name: 'VIP',
    price: 24.99,
    icon: Crown,
    color: 'from-yellow-500 to-orange-500',
    features: ['Everything in Premium', 'VIP badge', 'Direct messaging', 'Private shows access', 'Highest priority', 'Personal shoutouts']
  }
];

export default function Subscriptions() {
  const urlParams = new URLSearchParams(window.location.search);
  const performerId = urlParams.get('performer');
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: performer } = useQuery({
    queryKey: ['performer', performerId],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.find(u => u.id === performerId);
    },
    enabled: !!performerId,
  });

  const { data: mySubscriptions } = useQuery({
    queryKey: ['my-subscriptions', currentUser?.id],
    queryFn: () => base44.entities.Subscription.filter({ 
      fan_id: currentUser.id,
      status: 'active'
    }),
    initialData: [],
    enabled: !!currentUser,
  });

  const subscribeMutation = useMutation({
    mutationFn: async ({ tier, price }) => {
      // Check if already subscribed
      const existing = mySubscriptions.find(s => s.performer_id === performerId);
      if (existing) {
        throw new Error('Already subscribed to this performer');
      }

      // Create subscription
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);

      await base44.entities.Subscription.create({
        fan_id: currentUser.id,
        fan_name: currentUser.full_name,
        performer_id: performerId,
        performer_name: performer.full_name,
        tier,
        price,
        status: 'active',
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        payment_id: `demo_${Date.now()}`
      });

      // Create transaction
      await base44.entities.Transaction.create({
        user_id: currentUser.id,
        type: 'subscription',
        amount: price,
        description: `${tier} subscription to ${performer.full_name}`,
        related_user_id: performerId,
        related_user_name: performer.full_name,
        payment_provider: 'demo',
        status: 'completed'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-subscriptions']);
      toast.success('Subscription activated! 🎉');
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const cancelSubscriptionMutation = useMutation({
    mutationFn: async (subscriptionId) => {
      await base44.entities.Subscription.update(subscriptionId, {
        status: 'cancelled'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-subscriptions']);
      toast.success('Subscription cancelled');
    },
  });

  if (!currentUser) return null;

  const currentSubscription = mySubscriptions.find(s => s.performer_id === performerId);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        {performer && (
          <div className="mb-8">
            <Link to={createPageUrl(`PerformerProfile?id=${performerId}`)}>
              <Button variant="ghost" className="mb-4 text-pink-400 hover:text-pink-300">
                ← Back to Profile
              </Button>
            </Link>
            <div className="flex items-center gap-4 mb-4">
              <img
                src={performer.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                alt={performer.full_name}
                className="w-20 h-20 rounded-full object-cover border-2 border-pink-500"
              />
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">
                  Subscribe to {performer.full_name}
                </h1>
                <p className="text-gray-300">
                  Get exclusive access and benefits
                </p>
              </div>
            </div>
          </div>
        )}

        {!performer && (
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">My Subscriptions</h1>
            <p className="text-gray-300">Manage your active subscriptions</p>
          </div>
        )}

        {/* Current Subscription Status */}
        {currentSubscription && (
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/40 p-6 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Check className="w-8 h-8 text-green-400" />
                <div>
                  <p className="text-lg font-semibold text-white">
                    Active {currentSubscription.tier.toUpperCase()} Subscription
                  </p>
                  <p className="text-sm text-gray-300">
                    Renews on {new Date(currentSubscription.end_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => cancelSubscriptionMutation.mutate(currentSubscription.id)}
                className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
              >
                Cancel Subscription
              </Button>
            </div>
          </Card>
        )}

        {/* Subscription Tiers */}
        {performer && !currentSubscription && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {SUBSCRIPTION_TIERS.map((tier) => {
              const Icon = tier.icon;
              return (
                <Card
                  key={tier.tier}
                  className={`relative overflow-hidden ${
                    tier.popular
                      ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-pink-500 scale-105'
                      : 'bg-black/40 border-yellow-500/20'
                  } hover:border-yellow-500 transition-all`}
                >
                  {tier.popular && (
                    <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-center py-2 text-sm font-semibold">
                      MOST POPULAR
                    </div>
                  )}
                  <div className={`p-6 ${tier.popular ? 'pt-14' : ''}`}>
                    <div className="flex items-center justify-center mb-4">
                      <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${tier.color} flex items-center justify-center`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-white text-center mb-2">
                      {tier.name}
                    </h3>
                    <p className="text-4xl font-bold text-yellow-400 text-center mb-6">
                      ${tier.price}
                      <span className="text-sm text-gray-400">/month</span>
                    </p>
                    <ul className="space-y-3 mb-6">
                      {tier.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2 text-gray-300">
                          <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      onClick={() => subscribeMutation.mutate({ tier: tier.tier, price: tier.price })}
                      disabled={subscribeMutation.isPending}
                      className={`w-full bg-gradient-to-r ${tier.color}`}
                    >
                      Subscribe Now
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* My Active Subscriptions List */}
        {!performer && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">Active Subscriptions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mySubscriptions.map((subscription) => (
                <Card key={subscription.id} className="bg-black/40 border-purple-500/20 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <Crown className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <Badge className="mb-1 bg-purple-500">
                        {subscription.tier.toUpperCase()}
                      </Badge>
                      <p className="text-sm text-gray-400">${subscription.price}/month</p>
                    </div>
                  </div>
                  <Link to={createPageUrl(`PerformerProfile?id=${subscription.performer_id}`)}>
                    <h3 className="font-semibold text-white mb-2 hover:text-pink-400 transition-colors">
                      {subscription.performer_name}
                    </h3>
                  </Link>
                  <p className="text-sm text-gray-400 mb-4">
                    Renews: {new Date(subscription.end_date).toLocaleDateString()}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => cancelSubscriptionMutation.mutate(subscription.id)}
                    className="w-full border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </Card>
              ))}
              {mySubscriptions.length === 0 && (
                <Card className="bg-black/40 border-purple-500/20 p-12 col-span-full">
                  <div className="text-center">
                    <Crown className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Active Subscriptions</h3>
                    <p className="text-gray-400 mb-6">
                      Subscribe to your favorite performers for exclusive benefits
                    </p>
                    <Link to={createPageUrl("Browse")}>
                      <Button className="bg-gradient-to-r from-pink-500 to-purple-600">
                        Find Performers
                      </Button>
                    </Link>
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}