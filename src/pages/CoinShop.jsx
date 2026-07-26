import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Coins, CreditCard, Sparkles, Loader2, ShieldCheck, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import CurrencyExchangeDashboard from "@/components/coin-shop/CurrencyExchangeDashboard";
import WalletBalancesTable from "@/components/coin-shop/WalletBalancesTable";
import MintClubPackages from "@/components/coin-shop/MintClubPackages";

const COIN_PACKAGES = [
  { coins: 100, price: 0.99, bonus: 0, popular: false },
  { coins: 500, price: 4.99, bonus: 50, popular: false },
  { coins: 1000, price: 9.99, bonus: 150, popular: true },
  { coins: 2500, price: 24.99, bonus: 500, popular: false },
  { coins: 5000, price: 49.99, bonus: 1250, popular: false },
  { coins: 10000, price: 99.99, bonus: 3000, popular: false },
];

export default function CoinShop() {
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: wallet } = useQuery({
    queryKey: ['wallet', currentUser?.id],
    queryFn: async () => {
      const wallets = await base44.entities.Wallet.filter({ user_id: currentUser.id });
      if (wallets.length === 0) {
        const newWallet = await base44.entities.Wallet.create({
          user_id: currentUser.id,
          coins: 0,
          total_spent: 0,
          total_earned: 0
        });
        return newWallet;
      }
      return wallets[0];
    },
    enabled: !!currentUser,
  });

  const { data: transactions } = useQuery({
    queryKey: ['transactions', currentUser?.id],
    queryFn: () => base44.entities.Transaction.filter({ user_id: currentUser.id }, '-created_date', 10),
    initialData: [],
    enabled: !!currentUser,
  });

  const purchaseCoinsMutation = useMutation({
    mutationFn: async (pkgIndex) => {
      const response = await base44.functions.invoke("create-checkout", {
        packageIndex: pkgIndex,
      });
      const { redirectUrl } = response.data;
      // Redirect to Wix Payments checkout
      window.location.href = redirectUrl;
    },
    onError: () => {
      toast.error("Failed to create checkout session. Please try again.");
    },
  });

  if (!currentUser) return null;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">Coin Shop</h1>
          <p className="text-gray-400 mt-1">Purchase coins to send gifts and support your favorite performers</p>
        </div>

        {/* Current Balance */}
        <div className="rounded-2xl border border-white/10 bg-card p-6 sm:p-8 mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">Your Balance</p>
              <div className="flex items-baseline gap-2">
                <Coins className="w-7 h-7 text-amber-400 self-center" />
                <span className="text-4xl font-bold text-white tabular-nums">{(wallet?.coins || 0).toLocaleString()}</span>
                <span className="text-sm text-gray-500">coins</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Total Spent</p>
              <p className="text-xl font-semibold text-gray-300 tabular-nums">${(wallet?.total_spent || 0).toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Currency Exchange Dashboard */}
        <div className="mb-8">
          <CurrencyExchangeDashboard />
        </div>

        {/* Wallet Balances Table */}
        <div className="mb-8">
          <WalletBalancesTable wallet={wallet} />
        </div>

        {/* Coin Packages */}
        <div className="mb-12">
          <h2 className="text-lg font-semibold text-white mb-5">Coin Packages</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {COIN_PACKAGES.map((pkg, index) => (
              <div
                key={index}
                className={`relative rounded-2xl border p-6 flex flex-col transition-all duration-200 ${
                  pkg.popular
                    ? 'border-primary bg-primary/5'
                    : 'border-white/10 bg-card hover:border-white/25'
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-0.5 rounded-full">
                    Most Popular
                  </span>
                )}
                <div className="flex items-center gap-2.5 mb-4">
                  <Coins className={`w-5 h-5 ${pkg.popular ? 'text-amber-400' : 'text-gray-500'}`} />
                  <span className="text-2xl font-bold text-white tabular-nums">{pkg.coins.toLocaleString()}</span>
                  <span className="text-sm text-gray-500">coins</span>
                </div>

                {pkg.bonus > 0 && (
                  <div className="inline-flex items-center gap-1 text-xs text-emerald-400 mb-4">
                    <Sparkles className="w-3 h-3" />
                    +{pkg.bonus} bonus coins
                  </div>
                )}
                {pkg.bonus === 0 && <div className="mb-4" />}

                <div className="mt-auto">
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-3xl font-bold text-white tabular-nums">${pkg.price}</span>
                  </div>
                  <Button
                    onClick={() => purchaseCoinsMutation.mutate(index)}
                    disabled={purchaseCoinsMutation.isPending}
                    variant={pkg.popular ? "default" : "outline"}
                    className="w-full"
                  >
                    {purchaseCoinsMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CreditCard className="w-4 h-4 mr-2" />
                    )}
                    Purchase
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mint Club Packages */}
        <div className="mb-12">
          <MintClubPackages />
        </div>

        {/* Payment Security */}
        <div className="rounded-2xl border border-white/10 bg-card p-6 mb-8 flex items-start gap-4">
          <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-white mb-1">Secure Payments via Base44 Payments</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              All payments are processed securely through Base44 Payments. Your card details are never stored on our servers. Receipts are sent to your email automatically.
            </p>
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-5">Recent Transactions</h2>
          <div className="rounded-2xl border border-white/10 bg-card overflow-hidden">
            <div className="divide-y divide-white/5">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="px-5 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      transaction.type === 'coin_purchase' ? 'bg-emerald-500/10' :
                      transaction.type === 'gift_sent' ? 'bg-red-500/10' : 'bg-blue-500/10'
                    }`}>
                      {transaction.type === 'coin_purchase' && <ArrowUpRight className="w-4 h-4 text-emerald-400" />}
                      {transaction.type === 'gift_sent' && <Coins className="w-4 h-4 text-red-400" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{transaction.description}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(transaction.created_date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold tabular-nums ${
                      transaction.type === 'coin_purchase' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {transaction.type === 'coin_purchase' ? '+' : '-'}
                      {transaction.type === 'coin_purchase' ? `${transaction.amount} coins` : `$${transaction.amount}`}
                    </p>
                  </div>
                </div>
              ))}
              {transactions.length === 0 && (
                <div className="px-5 py-10 text-center text-gray-500 text-sm">
                  No transactions yet
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}