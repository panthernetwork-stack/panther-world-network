import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, Gift as GiftIcon, Send, Share2, Coins } from "lucide-react";
import GiftSelector from "../components/live/GiftSelector";
import QuickGiftGrid from "../components/live/QuickGiftGrid";
import ReportButton from "../components/live/ReportButton";
import ModeratorChatMessage from "../components/live/ModeratorChatMessage";
import GiftNotification from "../components/live/GiftNotification";
import HlsPlayer from "../components/live/HlsPlayer";
import BrowserCameraPlayer from "../components/live/BrowserCameraPlayer";
import AntiRecordingProtection from "../components/live/AntiRecordingProtection";
import { containsBadWords, censorMessage } from "@/lib/chatFilter";
import { toast } from "sonner";

export default function LiveShow() {
  const urlParams = new URLSearchParams(window.location.search);
  const showId = urlParams.get('id');
  const [currentUser, setCurrentUser] = useState(null);
  const [message, setMessage] = useState('');
  const [showGiftSelector, setShowGiftSelector] = useState(false);
  const [giftNotification, setGiftNotification] = useState(null);
  const [lastMessageTime, setLastMessageTime] = useState(0);
  const [chatError, setChatError] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => setCurrentUser(null));
  }, []);

  const { data: show } = useQuery({
    queryKey: ['show', showId],
    queryFn: async () => {
      const shows = await base44.entities.Show.list();
      return shows.find(s => s.id === showId);
    },
  });

  const { data: messages } = useQuery({
    queryKey: ['chat-messages', showId],
    queryFn: () => base44.entities.ChatMessage.filter({ show_id: showId }, '-created_date', 50),
    initialData: [],
    refetchInterval: 2000,
  });

  // Check if current user is banned
  const { data: isBanned } = useQuery({
    queryKey: ['ban-check', currentUser?.id],
    queryFn: async () => {
      const bans = await base44.entities.BannedUser.filter({ user_id: currentUser.id, is_active: true });
      return bans.length > 0;
    },
    enabled: !!currentUser,
    refetchInterval: 5000, // re-check every 5s
  });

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

  const sendMessageMutation = useMutation({
    mutationFn: async (text) => {
      // Ban check
      if (isBanned) throw new Error("You are banned from this chat.");

      // Rate limit: 1 message per 1.5 seconds
      const now = Date.now();
      if (now - lastMessageTime < 1500) throw new Error("You're sending messages too fast. Please slow down.");
      setLastMessageTime(now);

      // Filter bad words (including evasion)
      if (containsBadWords(text)) {
        text = censorMessage(text);
      }

      await base44.entities.ChatMessage.create({
        show_id: showId,
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        user_image: currentUser.profile_image,
        message: text,
        message_type: 'text'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['chat-messages']);
      setMessage('');
      setChatError('');
    },
    onError: (error) => {
      setChatError(error.message);
      setTimeout(() => setChatError(''), 3000);
    },
  });

  const sendGiftMutation = useMutation({
    mutationFn: async (giftData) => {
      // Check if user has enough coins
      if (wallet.coins < giftData.amount) {
        throw new Error('Insufficient coins');
      }

      // Deduct coins from wallet
      await base44.entities.Wallet.update(wallet.id, {
        coins: wallet.coins - giftData.amount,
        total_spent: wallet.total_spent + giftData.amount
      });

      // Create gift record
      await base44.entities.Gift.create({
        from_user_id: currentUser.id,
        from_user_name: currentUser.full_name,
        to_performer_id: show.performer_id,
        to_performer_name: show.performer_name,
        show_id: showId,
        ...giftData
      });

      // Create transaction
      await base44.entities.Transaction.create({
        user_id: currentUser.id,
        type: 'gift_sent',
        amount: giftData.amount,
        description: `Sent ${giftData.gift_type} to ${show.performer_name}`,
        related_user_id: show.performer_id,
        related_user_name: show.performer_name
      });
      
      // Send chat message
      await base44.entities.ChatMessage.create({
        show_id: showId,
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        user_image: currentUser.profile_image,
        message: `sent a ${giftData.gift_type}! 🎁`,
        message_type: 'gift'
      });
    },
    onSuccess: (_, giftData) => {
      queryClient.invalidateQueries(['chat-messages']);
      queryClient.invalidateQueries(['wallet']);
      setShowGiftSelector(false);
      setGiftNotification({
        id: Date.now(),
        from_user_name: currentUser.full_name,
        gift_type: giftData.gift_type,
        amount: giftData.amount,
      });
    },
    onError: (error) => {
      toast.error(error.message === 'Insufficient coins' 
        ? 'Not enough coins! Visit the Coin Shop to purchase more.'
        : 'Failed to send gift. Please try again.');
    }
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!currentUser) {
      base44.auth.redirectToLogin();
      return;
    }
    if (isBanned) {
      setChatError("You are banned from this chat.");
      return;
    }
    if (message.trim()) {
      sendMessageMutation.mutate(message);
    }
  };

  if (!show) return null;

  return (
    <div className="min-h-screen py-4 sm:py-6 lg:py-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
          {/* Main Video Area */}
          <div className="lg:col-span-2">
            <Card className="bg-black border-pink-500/20 mb-3 sm:mb-4 lg:mb-6 overflow-hidden">
              <AntiRecordingProtection>
                <div className="relative aspect-video">
                  {show.stream_url === "browser-camera" ? (
                    <BrowserCameraPlayer showId={show.id} />
                  ) : (
                    <HlsPlayer streamUrl={show.stream_url} autoplay={true} />
                  )}
                  {show.status === 'live' && (
                    <Badge className="absolute top-4 left-4 bg-red-500 animate-pulse z-10 pointer-events-none">
                      <span className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse" />
                      LIVE
                    </Badge>
                  )}
                </div>
              </AntiRecordingProtection>
            </Card>

            {/* Quick Gift Grid */}
            <Card className="bg-black/40 border-pink-500/20 p-3 sm:p-4 lg:p-6 mb-3 sm:mb-4 lg:mb-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <GiftIcon className="w-4 h-4 text-yellow-400" />
                  Quick Gifts
                </h2>
                <span className="text-xs text-amber-400 font-semibold flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" />
                  {wallet?.coins || 0} coins
                </span>
              </div>
              <QuickGiftGrid
                wallet={wallet}
                onSendGift={(gift) => sendGiftMutation.mutate(gift)}
                isPending={sendGiftMutation.isPending}
                isLoggedIn={!!currentUser}
              />
            </Card>

            {/* Show Info */}
            <Card className="bg-black/40 border-pink-500/20 p-3 sm:p-4 lg:p-6">
              <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4">
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-white mb-2">{show.title}</h1>
                  <p className="text-gray-300 mb-4">{show.description}</p>
                  <Link to={createPageUrl(`PerformerProfile?id=${show.performer_id}`)}>
                    <div className="flex items-center gap-3 mb-4">
                      <img
                        src={show.performer_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                        alt={show.performer_name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-pink-500"
                      />
                      <div>
                        <p className="font-semibold text-white">{show.performer_name}</p>
                        <p className="text-sm text-gray-400">Click to view profile</p>
                      </div>
                    </div>
                  </Link>
                  <div className="flex items-center gap-4 text-sm text-gray-300">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{show.viewer_count} watching</span>
                    </div>
                    <Badge variant="outline" className="border-purple-500 text-purple-400">
                      {show.category}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button variant="outline" size="sm" className="border-pink-500 text-pink-400 md:size-auto">
                    <Share2 className="w-4 h-4 md:w-5 md:h-5" />
                  </Button>
                  <Link to={createPageUrl(`Subscriptions?performer=${show.performer_id}`)}>
                    <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-600 md:size-auto">
                      Subscribe
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>

          {/* Chat Sidebar */}
          <div className="lg:col-span-1">
            <Card className="bg-black/40 border-pink-500/20 h-[calc(100vh-8rem)] sm:h-[calc(100vh-10rem)] lg:h-[calc(100vh-12rem)] flex flex-col relative overflow-hidden">
              <GiftNotification
                notification={giftNotification}
                onDismiss={() => setGiftNotification(null)}
              />
              <div className="p-3 sm:p-4 border-b border-pink-500/20">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  💬 Live Chat
                  <Badge variant="outline" className="ml-auto">
                    {messages.length} messages
                  </Badge>
                </h2>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  🛡️ Chat is moderated — profanity is automatically filtered
                </p>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-2 sm:p-3 lg:p-4">
                <div className="space-y-3">
                  {messages.slice().reverse().map((msg) => (
                    <ModeratorChatMessage
                      key={msg.id}
                      msg={msg}
                      currentUser={currentUser}
                      showId={showId}
                      isPerformer={currentUser?.id === show?.performer_id}
                    />
                  ))}
                  {messages.length === 0 && (
                    <div className="text-center text-gray-400 py-8">
                      No messages yet. Be the first to chat!
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Chat Input */}
              <div className="p-2 sm:p-3 lg:p-4 border-t border-pink-500/20 space-y-2">
                {chatError && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded px-2 py-1">
                    🚫 {chatError}
                  </p>
                )}
                {currentUser ? (
                  isBanned ? (
                    <div className="text-center py-2 px-3 bg-red-500/10 border border-red-500/30 rounded text-xs text-red-400 font-semibold">
                      🚫 You are banned from this chat
                    </div>
                  ) : (
                    <>
                      <form onSubmit={handleSendMessage} className="flex gap-1.5 sm:gap-2">
                        <Input
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Type a message..."
                          className="bg-black/40 border-pink-500/20 text-white text-sm h-8 sm:h-9"
                          maxLength={300}
                        />
                        <Button type="submit" size="sm" className="bg-pink-500 hover:bg-pink-600 h-8 sm:h-9 sm:size-auto">
                          <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </Button>
                      </form>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-yellow-500 text-yellow-400 hover:bg-yellow-500 hover:text-white text-xs sm:text-sm h-8 sm:h-9"
                        onClick={() => setShowGiftSelector(true)}
                      >
                        <GiftIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                        <span className="truncate">Send Gift ({wallet?.coins || 0} coins)</span>
                      </Button>
                      {(wallet?.coins || 0) === 0 && (
                        <Link to={createPageUrl("CoinShop")} className="w-full">
                          <Button
                            size="sm"
                            className="w-full bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-xs sm:text-sm h-8 sm:h-9"
                          >
                            <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                            Buy Coins to Send Gifts
                          </Button>
                        </Link>
                      )}
                    </>
                  )
                ) : (
                  <Button
                    size="sm"
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-sm h-8 sm:h-9"
                    onClick={() => base44.auth.redirectToLogin()}
                  >
                    Sign in to chat
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Gift Selector Modal */}
      {showGiftSelector && (
        <GiftSelector
          onClose={() => setShowGiftSelector(false)}
          onSendGift={(giftData) => sendGiftMutation.mutate(giftData)}
          walletCoins={wallet?.coins}
        />
      )}
    </div>
  );
}