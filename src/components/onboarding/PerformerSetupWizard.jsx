import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Mic, Calendar, Share2, Users, Camera, X, ArrowRight, CheckCircle2 } from "lucide-react";

const STEPS = [
  {
    icon: Camera,
    title: "Set Up Your Profile",
    description: "Upload a profile photo, write your bio, and add social links. A complete profile attracts more fans and looks professional.",
    action: "Profile",
    actionLabel: "Edit Profile",
  },
  {
    icon: Mic,
    title: "Set Up Your Stream",
    description: "Configure your streaming software with your unique RTMP key. Visit Riverside Studio for step-by-step instructions for desktop and mobile.",
    action: "Riverside",
    actionLabel: "Open Riverside Studio",
  },
  {
    icon: Calendar,
    title: "Schedule Your First Show",
    description: "Create shows for your fans to discover. Add a title, description, category, and schedule a time that works for you.",
    action: "PerformerDashboard",
    actionLabel: "Go to My Studio",
  },
  {
    icon: Share2,
    title: "Share Your Profile",
    description: "Your performer profile is now live. Share your profile link on social media to attract your first followers.",
    action: "Profile",
    actionLabel: "View Profile",
  },
  {
    icon: Users,
    title: "Go Live & Earn",
    description: "Start your stream, engage with fans in chat, and receive gifts and tips. Track everything in your analytics dashboard.",
    action: "PerformerDashboard",
    actionLabel: "Go to Studio",
  },
];

export default function PerformerSetupWizard({ onDismiss }) {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem("pwn_performer_wizard_done", "true");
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
            className="bg-[#1a1a1a] border border-purple-500/40 rounded-2xl p-8 max-w-md w-full relative shadow-2xl shadow-purple-600/20"
          >
            <button
              onClick={dismiss}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex gap-2 mb-6">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    i <= step ? "bg-purple-500" : "bg-gray-700"
                  }`}
                />
              ))}
            </div>

            <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-5 mx-auto">
              <currentStep.icon className="w-8 h-8 text-purple-400" />
            </div>

            <h2 className="text-xl font-bold text-white text-center mb-2">
              {currentStep.title}
            </h2>
            <p className="text-gray-400 text-center mb-6">
              {currentStep.description}
            </p>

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
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Link to={createPageUrl(currentStep.action)} className="flex-1">
                  <Button
                    onClick={dismiss}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    {currentStep.actionLabel}
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              )}
            </div>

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