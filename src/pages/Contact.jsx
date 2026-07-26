import React, { useState } from "react";
import { createPageUrl } from "@/utils";
import { Mail, MessageSquare, Send, Radio, Twitter, Instagram, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    try {
      // Simulate async send — can be wired to a backend function later
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success("Thanks! Your message has been sent. We'll get back to you soon.");
      setForm({ name: "", email: "", message: "" });
    } catch {
      toast.error("Something went wrong. Please try again or email us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded flex items-center justify-center">
            <Radio className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-black uppercase tracking-tight">Panther World Network</span>
        </div>

        <h1 className="text-4xl font-black mb-4">Contact Us</h1>
        <p className="text-gray-400 mb-10 text-lg">
          Have a question, feedback, or need help? We'd love to hear from you. Reach out using the
          form below or through any of our channels.
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-gray-400 text-xs mb-1 block">Your Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="email" className="text-gray-400 text-xs mb-1 block">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="message" className="text-gray-400 text-xs mb-1 block">Message</Label>
              <Textarea
                id="message"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How can we help?"
                className="bg-white/5 border-white/10 text-white min-h-[120px] resize-none"
              />
            </div>
            <Button type="submit" disabled={submitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold">
              {submitting ? "Sending..." : (<><Send className="w-4 h-4 mr-2" /> Send Message</>)}
            </Button>
          </form>

          {/* Contact Methods */}
          <div className="space-y-6">
            <div className="rounded-xl border border-blue-900/40 bg-white/5 p-5">
              <Mail className="w-6 h-6 text-red-500 mb-2" />
              <h2 className="font-bold text-white mb-1">Email</h2>
              <a href="mailto:support@pantherworldnetwork.com" className="text-red-400 hover:text-red-300 text-sm break-all">
                support@pantherworldnetwork.com
              </a>
            </div>

            <div className="rounded-xl border border-blue-900/40 bg-white/5 p-5">
              <MessageSquare className="w-6 h-6 text-red-500 mb-2" />
              <h2 className="font-bold text-white mb-1">Support Hours</h2>
              <p className="text-gray-400 text-sm">Mon–Fri, 9am–6pm PT. We respond within 24 hours.</p>
            </div>

            <div className="rounded-xl border border-blue-900/40 bg-white/5 p-5">
              <h2 className="font-bold text-white mb-3">Follow Us</h2>
              <div className="flex gap-3">
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-white/5 hover:bg-blue-600 flex items-center justify-center transition-colors">
                  <Twitter className="w-5 h-5 text-white" />
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-white/5 hover:bg-blue-600 flex items-center justify-center transition-colors">
                  <Instagram className="w-5 h-5 text-white" />
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-white/5 hover:bg-blue-600 flex items-center justify-center transition-colors">
                  <Youtube className="w-5 h-5 text-white" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}