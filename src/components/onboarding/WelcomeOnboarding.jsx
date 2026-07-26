import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Compass, Heart, Coins, Video, X, ArrowRight } from "lucide-react";

const STEPS = [
  {
    icon: Compass,
    title: "Discover Performers",
    description: "Browse our community of talented performers and find creators you love.",
    action: "Browse",
    actionLabel: "Explore Now",
  },
  {
    icon: Heart,
    title: "Follow & Support",
    description: "Follow your favorites, send gifts during live shows, and subscribe for exclusive perks.",
    action: "Browse",
    actionLabel: "Find Creators",
  },
  {
    icon: Coins,
    title: "Get Coins",
    description: "Buy coins to send gifts and unlock special interactions with performers.",
    action: "CoinShop",
    actionLabel: "Visit Coin Shop",
  },
  {
    icon: Video,
    title: "Watch Live Shows",
    description: "Tune in to live streams, chat with performers, and be part of the community.",
    action: "Browse",
    actionLabel: "See Live Shows",
  },
];

export default function WelcomeOnboarding({ onDismiss }) {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);

  const dismiss = () => {
    setVisible(false);
    if (onDismiss) onDismiss();
  };

  const currentStep = STEPS[step];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-[#1a1a1a] border border-blue-600/40 rounded-2xl p-8 max-w-md w-full relative shadow-2xl shadow-blue-600/20"
          >
            <button
              onClick={dismiss}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Step indicator */}
            <div className="flex gap-2 mb-6">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    i <= step ? "bg-blue-600" : "bg-gray-700"
                  }`}
                />
              ))}
            </div>

            {/* Icon */}
            <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-5 mx-auto">
              <currentStep.icon className="w-8 h-8 text-red-500" />
            </div>

            {/* Content */}
            <h2 className="text-xl font-bold text-white text-center mb-2">
              {currentStep.title}
            </h2>
            <p className="text-gray-400 text-center mb-6">
              {currentStep.description}
            </p>

            {/* Actions */}
            <div className="flex gap-3">
              {step > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="flex-1 border-gray-700 text-gray-400 hover:text-white"
                >
                  Back
                </Button>
              )}
              {step < STEPS.length - 1 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Link to={createPageUrl(currentStep.action)} className="flex-1">
                  <Button
                    onClick={dismiss}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {currentStep.actionLabel}
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              )}
            </div>

            {/* Skip */}
            {step < STEPS.length - 1 && (
              <button
                onClick={dismiss}
                className="w-full text-center text-sm text-gray-600 hover:text-gray-400 mt-4 transition-colors"
              >
                Skip tour
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}