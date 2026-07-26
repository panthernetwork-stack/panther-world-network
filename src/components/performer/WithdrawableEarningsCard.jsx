import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Wallet, ArrowDownToLine, Loader2, CheckCircle2, Coins } from "lucide-react";
import { toast } from "sonner";

export default function WithdrawableEarningsCard({ user, gifts }) {
  const [walletAddress, setWalletAddress] = useState("");
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const queryClient = useQueryClient();

  const totalGiftEarnings = gifts.reduce((sum, g) => sum + (g.amount || 0), 0);

  const { data: withdrawals } = useQuery({
    queryKey: ['withdrawals', user?.id],
    queryFn: () => base44.entities.Transaction.filter({ user_id: user.id, type: 'withdrawal' }, '-created_date'),
    initialData: [],
    enabled: !!user,
  });

  const alreadyWithdrawn = withdrawals
    .filter((w) => w.status === 'completed' || w.status === 'pending')
    .reduce((sum, w) => sum + (w.amount || 0), 0);

  const pendingWithdrawals = withdrawals
    .filter((w) => w.status === 'pending')
    .reduce((sum, w) => sum + (w.amount || 0), 0);

  const withdrawable = totalGiftEarnings - alreadyWithdrawn;

  const withdrawMutation = useMutation({
    mutationFn: async () => {
      if (!walletAddress.trim()) throw new Error("Please enter your Web3 wallet address");
      if (withdrawable <= 0) throw new Error("No withdrawable earnings available");
      await base44.entities.Transaction.create({
        user_id: user.id,
        type: 'withdrawal',
        amount: withdrawable,
        description: `Cash-out request to Web3 wallet: ${walletAddress.trim()}`,
        payment_provider: 'web3',
        payment_id: walletAddress.trim(),
        status: 'pending',
      });
    },
    onSuccess: () => {
      toast.success("Withdrawal request submitted! Our team will process it shortly.");
      queryClient.invalidateQueries(['withdrawals']);
      setShowWithdrawForm(false);
      setWalletAddress("");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit withdrawal request.");
    },
  });

  return (
    <Card className="bg-gradient-to-br from-emerald-500/20 via-green-500/5 to-transparent border-2 border-emerald-500/40 p-6 mb-8">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Wallet className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">Withdrawable Earnings</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-white tabular-nums">{withdrawable.toLocaleString()}</span>
              <span className="text-sm text-gray-400">coins</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              From {gifts.length} gifts received · {pendingWithdrawals > 0 && `${pendingWithdrawals.toLocaleString()} coins pending review`}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 min-w-[200px]">
          {!showWithdrawForm ? (
            <Button
              onClick={() => setShowWithdrawForm(true)}
              disabled={withdrawable <= 0}
              className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold uppercase tracking-wide"
            >
              <ArrowDownToLine className="w-4 h-4 mr-2" />
              Withdraw to Web3 Wallet
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <Input
                placeholder="0x... your Web3 wallet address"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                className="bg-black/40 border-emerald-500/30 text-white text-sm"
              />
              <div className="flex gap-2">
                <Button
                  onClick={() => withdrawMutation.mutate()}
                  disabled={withdrawMutation.isPending || !walletAddress.trim()}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold uppercase tracking-wide"
                >
                  {withdrawMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting…</>
                  ) : (
                    <><CheckCircle2 className="w-4 h-4 mr-2" /> Confirm</>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => { setShowWithdrawForm(false); setWalletAddress(""); }}
                  className="border-white/20 text-gray-300 hover:bg-white/10"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {withdrawable <= 0 && (
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
          <Coins className="w-4 h-4" />
          {totalGiftEarnings > 0
            ? "All earnings are already withdrawn or pending review."
            : "Earn coins by receiving gifts during live streams to unlock withdrawals."}
        </div>
      )}
    </Card>
  );
}