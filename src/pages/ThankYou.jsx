import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, Coins, Home } from "lucide-react";
import { motion } from "framer-motion";

export default function ThankYou() {
  const [searchParams] = useSearchParams();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F0F0F] p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full"
      >
        <Card className="bg-[#1a1a1a] border-green-500/30 p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
          >
            <CheckCircle2 className="w-20 h-20 text-green-400 mx-auto mb-6" />
          </motion.div>

          <h1 className="text-3xl font-bold text-white mb-3">
            Payment Successful!
          </h1>
          <p className="text-gray-300 mb-2">
            Your coins are being added to your wallet.
          </p>
          <p className="text-gray-400 text-sm mb-8">
            This may take a few moments to process.
          </p>

          <div className="flex items-center justify-center gap-2 text-gray-400 mb-8">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Processing your order...</span>
          </div>

          <div className="flex flex-col gap-3">
            <Link to={createPageUrl("CoinShop")}>
              <Button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white">
                <Coins className="w-4 h-4 mr-2" />
                Back to Coin Shop
              </Button>
            </Link>
            <Link to={createPageUrl("Home")}>
              <Button variant="outline" className="w-full border-gray-700 text-gray-300 hover:text-white">
                <Home className="w-4 h-4 mr-2" />
                Go Home ({countdown > 0 ? `${countdown}s` : "now"})
              </Button>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}