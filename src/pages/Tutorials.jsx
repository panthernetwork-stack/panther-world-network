import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Play, Users, Video, Coins, Heart, Bell, Shield, Star, Search, BookOpen, ChevronRight, Info, LogIn, LayoutDashboard, Wallet, Settings } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

// ─── Tutorial Data (videos come from TutorialVideo entity) ─────────────────────
const TUTORIALS = [
  // ── How to Use ────────────────────────────────────────────────────────────
  {
    id: "0", category: "howto", categoryLabel: "How to Use",
    title: "Platform Overview", icon: Info,
    description: "New to Panther World Network? This comprehensive guide walks you through every corner of the platform. From the live show experience to the coin economy, performer tools, and community features — learn how everything fits together so you can jump in with confidence.",
    steps: [
      "Land on the Home page and immediately see which performers are currently live with the red 'LIVE' badge",
      "Scroll down to browse the Top Performers grid — each card shows their name, category, follower count, and a follow button",
      "Check out the PWN Token ticker embedded on the Home page to see real-time token pricing and trading activity",
      "Navigate using the top bar: Home, Browse (discovery), and Fan Dashboard or My Studio depending on your role",
      "Click your coin balance button (top right) to see your current wallet or purchase more coins instantly",
      "Open the profile dropdown menu by clicking your avatar — access your profile, settings, subscriptions, coin shop, and more",
      "If you are a performer, look for 'My Studio' in the menu — this is your command center for managing shows, earnings, and analytics",
      "If you are an admin, additional panels like Admin and Moderation appear in your menu for platform-wide management",
      "Visit the Browse page to search and filter performers by name, category (music, talk, gaming, etc.), and show status",
      "Head over to the Tutorials page anytime to revisit these guides — they are always available from the footer",
    ],
  },
  {
    id: "h1", category: "howto", categoryLabel: "How to Use",
    title: "Creating Your Account", icon: LogIn,
    description: "Getting started on PWN takes just a few minutes. This guide covers the full registration flow — from choosing your sign-up method to verifying your email, setting your display name, and uploading a profile picture so the community can recognize you.",
    steps: [
      "Click the 'Sign In' button in the top-right corner of any page",
      "On the login screen, locate and click the 'Register' link to switch to the account creation form",
      "Enter your email address and choose a strong password — make sure it is at least 8 characters with a mix of letters and numbers",
      "Alternatively, click 'Continue with Google' for one-click sign-up using your existing Google account",
      "After submitting, check your email inbox (and spam folder) for a one-time verification code (OTP)",
      "Enter the 6-digit OTP code on the verification screen — this confirms you own the email address",
      "Once verified, you will be automatically logged in and redirected to the Home page",
      "Click your avatar icon in the top-right corner and select 'My Profile' from the dropdown menu",
      "Upload a profile picture by clicking the photo placeholder — choose a clear, recognizable image",
      "Fill in your display name (this is what other users will see), a short bio, and your country",
      "Save your changes — your profile is now complete and ready for the community",
    ],
  },
  {
    id: "h2", category: "howto", categoryLabel: "How to Use",
    title: "Navigating the Dashboard", icon: LayoutDashboard,
    description: "Master the PWN interface with this in-depth tour of every page, menu, and control panel. Understand the difference between the fan and performer experiences, learn where to find your subscriptions, and discover all the shortcuts that make the platform feel like home.",
    steps: [
      "Home page: Your starting point — see a hero banner with live stream highlights, the PWN Token ticker, and the Top Performers grid",
      "Browse page: Click 'Browse' in the navigation bar to open the full discovery search engine with category filters and a search bar",
      "Fan Dashboard: If you are a fan, 'Following' (or FanDashboard) shows all the performers you follow, your active subscriptions, and their upcoming shows",
      "Performer Studio: If you are a performer, 'My Studio' replaces Following and gives you a dashboard with earnings, show management, and follower stats",
      "Profile menu: Click your avatar (top right) — the dropdown includes Profile, Settings, Coin Shop, Subscriptions, and role-specific tools",
      "Coin Shop: Accessible from the menu or by clicking your coin balance — buy coin packages to send gifts and subscribe to performers",
      "Settings page: Update your email preferences, notification settings, and account security details",
      "Footer navigation: Quick links to Home, Browse, How It Works, and Tutorials are always available at the bottom of every page",
      "Search bar: Located in the top navigation (desktop) — type a performer name to jump directly to their profile",
      "Live indicator: When a performer goes live, a red pulsing dot appears on their profile and show card across the entire platform",
    ],
  },
  {
    id: "h3", category: "howto", categoryLabel: "How to Use",
    title: "Joining a Live Show", icon: Play,
    description: "Live shows are the heart of PWN. This detailed walkthrough shows you how to find active broadcasts, join the stream, participate in the live chat, send virtual gifts that appear on screen, and interact with your favorite performers in real time — from any device.",
    steps: [
      "From the Home page, look for show cards with a red pulsing 'LIVE' badge — these are currently broadcasting",
      "You can also check the Browse page and filter by category (music, talk, entertainment, gaming, lifestyle) to find live shows",
      "Click any live show card to open the full Live Show page with the video player, chat panel, and performer info side by side",
      "The video stream loads automatically in the center of the screen — no plugins, downloads, or additional software needed",
      "On the right side, you will see the live chat feed — current viewers, system messages, and gift alerts all appear here",
      "Type your message in the chat input at the bottom of the chat panel and press Enter or click Send to participate",
      "To send a gift, click the gift box icon next to the chat input — a gift selector opens showing available gift types (rose, heart, diamond, crown, star, rocket)",
      "Each gift has a coin cost displayed — select one and confirm to send it. The gift appears as an animation in the chat for everyone to see",
      "Click the performer's name or avatar above the video to visit their full profile page",
      "On the performer's profile, click the 'Follow' button to get notified when they schedule new shows or go live",
      "Use the 'Subscribe' button on their profile to unlock premium content tiers (Basic, Premium, VIP) with monthly benefits",
      "After the show ends, you can revisit the performer's profile to see their content feed and upcoming schedule",
    ],
  },
  {
    id: "h4", category: "howto", categoryLabel: "How to Use",
    title: "Coins, Gifts & Payments", icon: Wallet,
    description: "PWN runs on a virtual coin economy that powers gifts, subscriptions, and performer earnings. This guide explains how to buy coins, understand their value, spend them wisely, and track every transaction — plus how the PWN Token integrates with external crypto trading on MintMe.",
    steps: [
      "Your coin balance is displayed in the top navigation bar — click it to jump to the Coin Shop or view your wallet",
      "Coin Shop: Browse available coin packages (starter, popular, premium bundles) — each shows the coin amount and USD price",
      "Select a package and click 'Buy' — you will be prompted to complete payment securely through the integrated payment system",
      "After a successful purchase, coins are instantly added to your wallet — the balance updates immediately in the top bar",
      "To send a gift during a live show: click the gift icon in the chat panel, choose a gift type (rose = 10 coins, heart = 50 coins, diamond = 100 coins, crown = 500 coins, star = 1,000 coins, rocket = 5,000 coins)",
      "Confirm your selection — coins are deducted and the gift appears as a colorful animation visible to the performer and all viewers",
      "To subscribe to a performer: visit their profile, click 'Subscribe', choose a tier (Basic, Premium, or VIP), and confirm — the monthly fee is deducted from your coin balance",
      "View your spending history anytime from the Gift History page (accessible from your Fan Dashboard)",
      "Performers see all gifts received in their earnings dashboard with real-time totals and daily breakdowns",
      "PWN Tokens: The Home page features a live token ticker showing PWN token price, market cap, and trading volume from MintMe",
      "Click 'Get Tokens' on the token ticker to open the external MintMe trading page where you can buy and sell PWN tokens",
      "Tokens provide an additional way to support the platform and participate in the broader PWN ecosystem",
    ],
  },
  {
    id: "h5", category: "howto", categoryLabel: "How to Use",
    title: "Going Live as a Performer", icon: Video,
    description: "Ready to broadcast? This complete guide takes you from account setup to your first live stream. Learn how to configure OBS, schedule shows to build anticipation, go live with one click, and engage with your audience through chat and gifts — everything you need to start your streaming career on PWN.",
    steps: [
      "Prerequisite: Your account must be upgraded to performer status — contact an admin or use the performer application process if available",
      "Once approved, you will see 'My Studio' (instead of 'Following') in the top navigation bar — click it to enter your performer dashboard",
      "Studio Overview: The top of the page shows your total earnings, follower count, and recent performance metrics at a glance",
      "Schedule a show: Click the 'Schedule Show' button — a form appears asking for a title, description, category, scheduled date/time, and expected duration",
      "Fill in a compelling title and description that tells fans what to expect — this shows up on Home and Browse pages",
      "Choose a category (music, talk, entertainment, gaming, lifestyle, or other) so fans can find your show when filtering",
      "Set the date and time — shows appear on fans' Upcoming lists and can trigger email notifications to your followers",
      "When it is time to go live, return to My Studio, find your scheduled show, and click the 'Go Live' button",
      "A stream setup modal appears with your unique Stream URL and Stream Key — these connect your broadcasting software to PWN",
      "Open OBS (or any RTMP-compatible streaming software), go to Settings → Stream, set Service to 'Custom', and paste the Server URL and Stream Key",
      "Configure your video sources in OBS (webcam, screen capture, overlays), then click 'Start Streaming' in OBS",
      "Return to PWN and confirm you are live — your show card now shows the red 'LIVE' badge across the platform",
      "Monitor your chat from the Live Show page — respond to messages, acknowledge gifts, and interact with your audience in real time",
      "When finished, click 'End Show' to stop broadcasting — your show moves to 'Past Shows' and becomes part of your content archive",
    ],
  },
  {
    id: "h6", category: "howto", categoryLabel: "How to Use",
    title: "Settings & Notifications", icon: Settings,
    description: "Take full control of your PWN experience. This guide covers every setting available — from profile updates and notification preferences to performer-specific moderation tools and admin-level platform controls. Personalize exactly how you use and manage the platform.",
    steps: [
      "Access Settings: Click your avatar in the top-right corner, then select 'Settings' from the dropdown menu",
      "Profile settings: Update your display name, bio, country, profile image, and cover image — these changes are visible to the community immediately",
      "Social links: Add your Instagram, Twitter/X, TikTok, and YouTube links — these appear as clickable icons on your public profile",
      "Fan Preferences (fans only): Navigate to Fan Preferences to manage which performers trigger email notifications when they go live or schedule new shows",
      "Toggle notifications per performer: Each followed performer has an individual on/off switch — turn off notifications for performers you follow casually while keeping alerts for your favorites",
      "Global notification toggle: Use the master switch to enable or disable all push notifications at once",
      "Browser permissions: The first time you enable notifications, your browser will ask for permission — click 'Allow' to receive alerts",
      "Moderation panel (performers only): Accessible from the menu — set up banned words, review reported messages, and manage your chat environment",
      "Admin Panel (admins only): Full platform control — manage all users, shows, gifts, and banned users from one centralized dashboard",
      "Account security: Change your password or manage connected accounts from the Settings page",
      "All changes save automatically — no need to confirm or refresh the page",
    ],
  },

  // ── Fan Tutorials ──────────────────────────────────────────────────────────
  {
    id: "1", category: "fans", categoryLabel: "For Fans",
    title: "Getting Started as a Fan", icon: Users,
    description: "Everything a new fan needs to know — from creating your account and customizing your profile to finding performers you will love. This guide ensures your first hour on PWN is exciting, not confusing.",
    steps: [
      "Create your account: Click 'Sign In' → 'Register' and complete the sign-up process with email verification",
      "Complete your profile: Add a profile picture, display name, and short bio so performers and other fans recognize you",
      "Explore the Home page: See which performers are live right now — click any show to jump in and start watching",
      "Use the Browse page: Search for performers by name, or filter by category to find content that matches your interests",
      "Visit performer profiles: Click any performer's name or avatar to see their full profile with bio, social links, content feed, and upcoming shows",
      "Follow performers: Click the 'Follow' button on any performer's profile to add them to your Following list",
      "Check your Fan Dashboard: It shows all followed performers, their upcoming and live shows, and your active subscriptions",
      "Buy your first coins: Click your coin balance and select a starter package — you will need coins for gifts and subscriptions",
      "Join a live show: Click a live stream, participate in chat, and try sending a small gift like a rose to see how the system works",
      "Subscribe: Visit a favorite performer's profile and choose a subscription tier for exclusive benefits and monthly access",
    ],
  },
  {
    id: "2", category: "fans", categoryLabel: "For Fans",
    title: "Watching Live Shows", icon: Play,
    description: "The live show experience in full detail — from discovering streams to navigating the player interface, using chat, sending reactions, understanding the viewer count, and knowing what to do when the show ends. Become a pro viewer.",
    steps: [
      "Find a live show: Look for red 'LIVE' badges on the Home page or filter by 'Live' status on the Browse page",
      "Click the live show card — you will land on the Live Show page which has a three-panel layout: video player, show info, and chat",
      "Video player: The stream loads automatically in the center panel — you can toggle fullscreen mode by clicking the expand icon",
      "Performer info: Above or beside the video you will see the performer's name, show title, viewer count, and a follow/subscribe button",
      "Chat panel: On the right side, the live chat shows messages from all viewers, system notifications (joins, follows), and gift animations",
      "Send a chat message: Type in the input box at the bottom of the chat panel and press Enter — your message appears instantly with your name and avatar",
      "Send a gift: Click the gift icon — choose from rose, heart, diamond, crown, star, or rocket — confirm, and watch the animation appear",
      "Viewer count: The number next to the eye icon shows how many people are currently watching — it updates in real time as viewers join and leave",
      "Follow the performer: Click the Follow button while watching to get notified of their future shows — the button is usually right next to the performer's name",
      "Report inappropriate behavior: Hover over any chat message and click the flag icon to report it — moderators and admins will review it",
      "When the show ends: You will see an 'ended' status — return to the performer's profile to watch past content or check their upcoming schedule",
    ],
  },
  {
    id: "3", category: "fans", categoryLabel: "For Fans",
    title: "Buying & Using Coins", icon: Coins,
    description: "Coins are the currency of PWN. This detailed guide explains every aspect of the coin system — purchasing packages, checking your balance, understanding spending power, tracking transactions, and getting the most value from your coins across gifts, subscriptions, and tips.",
    steps: [
      "View your balance: Your current coin count is displayed in the top navigation bar — it updates instantly after every transaction",
      "Access the Coin Shop: Click your coin balance directly, or open the profile menu and select 'Buy Coins'",
      "Browse packages: The shop shows available bundles with coin amounts and prices (e.g., 100 coins for $5, 500 coins for $20, 2,500 coins for $50)",
      "Select the package that fits your budget and click 'Buy' — you will proceed to the secure payment checkout",
      "Complete payment using the available payment method — coins are credited to your wallet immediately after successful payment",
      "Check your wallet: Return to the Coin Shop or click your balance to see your updated total and recent transaction history",
      "Spend coins on gifts: During a live show, click the gift icon — each gift type has a coin cost: Rose (10), Heart (50), Diamond (100), Crown (500), Star (1,000), Rocket (5,000)",
      "Spend coins on subscriptions: Visit a performer's profile, click Subscribe, choose Basic/Premium/VIP — the monthly fee is deducted from your coin balance automatically",
      "Track spending: Visit the Gift History page from your Fan Dashboard to see every gift and subscription purchase with dates and amounts",
      "Coins never expire — your balance carries over until you choose to spend it",
      "The PWN Token ticker on the Home page shows additional ecosystem value — tokens are separate from in-app coins and trade on external markets",
    ],
  },
  {
    id: "4", category: "fans", categoryLabel: "For Fans",
    title: "Sending Gifts to Performers", icon: Heart,
    description: "Virtual gifts are how fans show appreciation and support their favorite performers. Learn about every gift type, what each one costs, how they appear in the chat, and the impact they have on performer earnings and visibility — plus tips on when to send gifts for maximum effect.",
    steps: [
      "Join a live show — the gift feature is only available while the performer is actively broadcasting",
      "Locate the gift icon: It is next to the chat input box at the bottom of the chat panel — it looks like a wrapped present or gift box",
      "Click the gift icon to open the gift selector panel — it displays all six gift types with their names, icons, and coin costs",
      "Gift types: Rose (10 coins) — a simple gesture of appreciation; Heart (50 coins) — show some love; Diamond (100 coins) — make an impression",
      "Premium gifts: Crown (500 coins) — royalty treatment; Star (1,000 coins) — headline support; Rocket (5,000 coins) — ultimate fan status",
      "Optional message: Some gift types allow you to attach a short message that appears alongside the gift animation",
      "Click the gift type you want to send — confirm the transaction when prompted (you can cancel if you change your mind)",
      "Once confirmed, coins are instantly deducted from your wallet and the gift animation plays in the chat for all viewers to see",
      "The performer sees the gift in real time — it appears as a special highlighted entry in their chat feed along with the sender's name",
      "Gift value is added to the performer's total earnings and appears in their analytics dashboard immediately",
      "Gift strategically: Top fans are often recognized by performers — consistent gifting builds your reputation in the community",
      "View your gift history: Visit the Gift History page to see all gifts you have sent, their types, amounts, dates, and which performers received them",
    ],
  },
  {
    id: "5", category: "fans", categoryLabel: "For Fans",
    title: "Following & Subscribing", icon: Bell,
    description: "Build your personal community on PWN by following and subscribing to performers. This guide explains the difference between following and subscribing, how to manage your subscriptions, what each tier includes, and how to stay notified about your favorite performers' activities.",
    steps: [
      "Following vs Subscribing: Following is free and adds a performer to your Following list. Subscribing is a paid monthly commitment with tiered benefits",
      "To follow: Visit a performer's profile page and click the 'Follow' button — they are added to your Fan Dashboard under Following",
      "Your Following list: View all followed performers on your Fan Dashboard — see their live status, upcoming shows, and recent activity",
      "To subscribe: On a performer's profile, click the 'Subscribe' button next to the Follow button",
      "Subscription tiers: Basic (standard access), Premium (priority chat + exclusive content), VIP (all benefits + direct messaging + top fan recognition)",
      "Choose a tier, review the monthly coin cost, and confirm — the first month's fee is deducted immediately from your wallet",
      "Manage subscriptions: Go to the Subscriptions page from the profile menu — see all active subscriptions with renewal dates and tiers",
      "Cancel anytime: On the Subscriptions page, find the subscription you want to cancel and click 'Cancel Subscription' — it remains active until the current period ends",
      "Notifications: Visit Fan Preferences to enable email alerts when followed or subscribed performers go live or schedule new shows",
      "Toggle notifications per performer: Each performer in your Fan Preferences has an individual on/off switch for granular control",
      "Subscription benefits become active immediately — if the performer has exclusive content, you will see it on their profile right away",
    ],
  },
  {
    id: "6", category: "fans", categoryLabel: "For Fans",
    title: "Using PWN Tokens", icon: Star,
    description: "Beyond in-app coins, PWN has its own cryptocurrency token traded on the MintMe exchange. This guide explains what PWN Tokens are, how they differ from in-app coins, where to buy and sell them, how to read the live ticker, and how token ownership connects to the broader platform ecosystem.",
    steps: [
      "PWN Tokens vs Coins: In-app coins are for platform transactions (gifts, subscriptions). PWN Tokens are tradable crypto assets on the MintMe blockchain",
      "Find the token ticker: Scroll down on the Home page — the Token Ticker component shows real-time PWN token data in a scrolling marquee",
      "Ticker data: See current price in USD, 24-hour trading volume, market capitalization, and price change percentage — all updated live",
      "Below the marquee, detailed token cards show separate stats for PWN tokens on different blockchain networks (if multiple exist)",
      "To buy tokens: Click the 'Get Tokens' or 'Trade' button on the token ticker — this opens the MintMe exchange in a new browser tab",
      "On MintMe: Create an account if you do not have one, deposit funds (crypto or fiat depending on availability), and search for 'PWN' or 'Panther World Network'",
      "Place a buy order for the amount you want — the tokens will appear in your MintMe wallet after the transaction completes",
      "To sell tokens: On MintMe, navigate to your holdings, select PWN tokens, and place a sell order at your desired price",
      "Token utility: Holding PWN tokens may unlock future platform benefits — the ecosystem roadmap is available on the official PWN website",
      "Always verify you are on the correct token contract — check the official PWN social channels for the verified token address",
      "The token ticker auto-refreshes every few minutes — you do not need to reload the page to see updated prices",
      "Cryptocurrency trading involves risk — only invest what you can afford to lose and do your own research before trading",
    ],
  },

  // ── Performer Tutorials ────────────────────────────────────────────────────
  {
    id: "7", category: "performers", categoryLabel: "For Performers",
    title: "Setting Up Your Performer Profile", icon: Video,
    description: "Your profile is your storefront. This comprehensive guide shows you how to craft a compelling performer profile that attracts followers — from choosing the right profile and cover images to writing an engaging bio, linking your social media, adding a featured video, and selecting the right category.",
    steps: [
      "Access your profile: Click your avatar in the top-right corner and select 'Profile' from the dropdown menu",
      "Profile photo: Upload a high-quality, well-lit photo of yourself — this is the first thing fans see across the entire platform",
      "Cover image: Upload a banner image (recommended: 1200x400 pixels) that represents your brand — this appears at the top of your public profile",
      "Display name: Choose a memorable name that fans will recognize — this can be your real name or a stage name",
      "Bio: Write a compelling description (up to 500 characters) — introduce yourself, describe your content, and tell fans what makes your shows unique",
      "Country: Select your country from the dropdown — this helps fans discover you when filtering by region",
      "Category: Choose your primary content category (music, talk, entertainment, gaming, lifestyle, or other) — this is how fans filter and find you on Browse",
      "Social links: Add your Instagram, Twitter/X, TikTok, and YouTube profile URLs — these appear as clickable icons on your profile so fans can follow you everywhere",
      "Featured video: Upload an introductory or highlight video that auto-plays on your profile — this is your trailer for new visitors",
      "Save all changes — your profile updates instantly and is now visible to the entire PWN community",
      "Preview your public profile: Click 'View Public Profile' (if available) or log out and search for yourself to see what fans see",
      "Update regularly: Keep your profile fresh with new photos, updated bio text, and current social links as your brand evolves",
    ],
  },
  {
    id: "8", category: "performers", categoryLabel: "For Performers",
    title: "Scheduling a Show", icon: Bell,
    description: "A well-scheduled show builds anticipation and maximizes your audience. This guide covers the entire scheduling process — choosing the right time, writing compelling show descriptions, setting duration expectations, picking categories, and understanding how your followers get notified when you have something planned.",
    steps: [
      "Navigate to My Studio: Click 'My Studio' in the top navigation bar — this is your performer command center",
      "In My Studio, find the 'Scheduled Shows' section — it displays all your upcoming shows with their dates, times, and statuses",
      "Click the 'Schedule Show' button — a creation form slides open with all the fields you need to fill in",
      "Show title: Write a clear, exciting title (e.g., 'Friday Night Acoustic Session' or 'Gaming Marathon: Level 100 Grind')",
      "Description: Write a detailed description of what you will do during the show — mention special guests, themes, or interactive segments",
      "Category: Select the appropriate category so fans browsing by category can discover your show (music, talk, entertainment, gaming, lifestyle, other)",
      "Date and time: Use the date picker to select the day, then set the start time — consider your audience's timezone when choosing",
      "Duration: Enter the expected duration in minutes (e.g., 60 for one hour) — this sets viewer expectations for how long you will be live",
      "Optional thumbnail: Upload a custom image that represents your show — this appears on the show card across Home and Browse pages",
      "Click 'Create' or 'Schedule' — your show is now listed as 'Scheduled' and appears on your profile and the Browse page",
      "Followers receive notifications: If fans have enabled notifications for you, they will receive an email alert about your upcoming show",
      "Edit or cancel: Return to My Studio anytime — click the edit icon to change show details, or click delete to cancel the show entirely",
      "Build a schedule: Regular shows at consistent times help build a loyal audience — fans will know when to tune in",
    ],
  },
  {
    id: "9", category: "performers", categoryLabel: "For Performers",
    title: "Going Live", icon: Play,
    description: "The moment of truth — going live on PWN. This detailed technical guide walks you through connecting your streaming software (OBS), configuring your scene, testing your stream, managing the live show interface, interacting with your audience, and ending your broadcast professionally.",
    steps: [
      "Before going live: Make sure your scheduled show is created and your streaming setup (camera, microphone, lighting) is ready",
      "Open My Studio and find your scheduled show — click the 'Go Live' button next to it",
      "A Stream Setup modal appears — it contains two critical pieces of information: your RTMP Server URL and your unique Stream Key",
      "Keep this modal open and open OBS Studio (or your preferred RTMP-compatible streaming software) in a separate window",
      "In OBS: Go to File → Settings → Stream. Set 'Service' to 'Custom...' and paste the RTMP Server URL into the 'Server' field",
      "Paste your Stream Key into the 'Stream Key' field in OBS — never share this key with anyone as it gives access to your stream",
      "Configure your scenes: Add your webcam as a Video Capture Device source, add any overlays, alerts, or screen captures you want",
      "Set up your audio: Make sure your microphone is configured in OBS under Audio settings — test your levels in the audio mixer",
      "Click 'Start Streaming' in OBS — your video feed is now being sent to PWN",
      "Return to PWN and confirm your stream is working — your show status changes to 'Live' and the red 'LIVE' badge appears",
      "Open your Live Show page to see what viewers see — check that the video looks good and the audio is clear",
      "Monitor the chat panel: Respond to viewer messages, acknowledge followers and gift senders by name to build engagement",
      "Viewer count: Watch the viewer counter to see how many people are tuned in — promote your stream on social media to boost numbers",
      "When you are ready to end: Click 'End Show' in My Studio or on the Live Show page — then stop streaming in OBS",
      "Your show moves to 'Past Shows' — the recording may be available depending on platform settings, and your earnings from gifts are tallied",
    ],
  },
  {
    id: "10", category: "performers", categoryLabel: "For Performers",
    title: "Managing Your Earnings", icon: Coins,
    description: "Understanding your revenue is essential for any serious performer. This guide covers every aspect of the PWN earnings system — real-time gift tracking, daily and monthly summaries, earnings charts, withdrawal processes, and tips for maximizing your income through gifts and subscriptions.",
    steps: [
      "My Studio is your earnings hub — the top section displays your total all-time earnings in a prominent card",
      "Below the total, you will find breakdown cards: gifts received today, this month's earnings, active subscriber count, and follower total",
      "Gift earnings update in real time: When a fan sends a gift during your live show, the amount is added to your dashboard immediately",
      "Earnings charts: Scroll down to see visual charts — daily gift earnings bar chart, monthly summary, and earnings trends over time",
      "Monthly summary: A detailed table shows earnings per month with columns for gifts, subscriptions, and total revenue",
      "Per-show earnings: Each past show in your show list shows the total gifts received during that specific broadcast",
      "Subscription revenue: Active subscriptions generate recurring monthly income — view subscriber count and tier breakdown in My Studio",
      "Realtime Stats Panel (if enabled): A floating panel that updates live during your broadcasts showing per-minute earnings and new subscriber alerts",
      "Withdrawals: The platform processes payouts according to the PWN payout schedule — check the settings or contact admin for withdrawal options and minimum thresholds",
      "Track follower growth: The analytics section shows how your follower count has grown over time — correlate growth spikes with popular shows",
      "Gift notifications: During a live show, large gifts may trigger special on-screen alerts — acknowledge big supporters by name",
      "Tax considerations: Keep records of your earnings for tax purposes — the dashboard provides all the data you need for reporting",
    ],
  },
  {
    id: "11", category: "performers", categoryLabel: "For Performers",
    title: "Understanding Analytics", icon: Star,
    description: "Data-driven performers grow faster. This guide teaches you how to read every metric on your analytics dashboard — follower growth, engagement rates, peak viewing times, gift patterns, subscriber retention, and show performance — so you can make smart decisions about your content strategy.",
    steps: [
      "Access analytics: From My Studio, look for the analytics or performance section — it may be a dedicated tab or integrated into the dashboard",
      "Follower metrics: Track total followers over time on a line chart — identify which shows or events drove the most new followers",
      "Show performance: Each past show displays viewer count, peak concurrent viewers, total gifts received, and chat message volume",
      "Engagement rate: Compare chat activity and gift frequency across different shows — higher engagement means more loyal fans",
      "Peak times: Analyze which days and times get the highest viewership — schedule future shows during these windows for maximum reach",
      "Gift analytics: See which gift types are most popular with your audience — use this to tailor your content and encourage specific gift types",
      "Subscriber analytics: Track subscriber growth, churn rate, and which tiers are most popular — adjust your subscription offerings based on data",
      "Demographics: If available, review where your viewers are located geographically — this helps you pick the best broadcast times",
      "Category performance: If you stream in multiple categories, compare which ones perform best and focus your energy there",
      "Export data: Some analytics views may allow you to download reports — useful for business planning and sponsorship pitches",
      "Set goals: Use the data to set concrete goals — e.g., reach 500 followers by next month, or average 50 viewers per show",
      "Review weekly: Make analytics check-ins a habit — 10 minutes a week reviewing your numbers helps you spot trends and adjust quickly",
    ],
  },
  {
    id: "13", category: "performers", categoryLabel: "For Performers",
    title: "Mobile Streaming Setup", icon: Video,
    description: "Go live from anywhere using just your phone. This guide walks you through setting up mobile streaming on any device — iPhone or Android — using free and affordable apps. Learn how to configure RTMP settings on Larix Broadcaster, PRISM Live Studio, Streamlabs Mobile, CameraFi Live, and Broadcast Me so you can broadcast from your phone whenever inspiration strikes.",
    steps: [
      "Prerequisites: You must be a verified performer to access performer tools — look for the blue checkmark badge on your profile confirming your verified status",
      "Open your phone's browser (Chrome, Safari, or any mobile browser) and navigate to the Panther World Network website — the entire platform is fully mobile-responsive",
      "Sign in to your account: Tap the 'Sign In' button in the top-right corner, enter your email and password, or use Google sign-in — then you will land on the Home page",
      "Access your dashboard from your phone: Tap the hamburger menu icon (three lines) in the top-right corner of the navigation bar to open the mobile menu",
      "From the mobile menu, tap 'My Studio' — this opens your full Performer Dashboard optimized for your phone screen",
      "On your dashboard, tap the 'Schedule Show' button to create a new show and fill in the title, description, category, date, time, and expected duration directly from your phone",
      "After scheduling, find your show in the upcoming shows list and tap the 'RTMP Stream Configuration' toggle to expand it and reveal your RTMP Server URL and Stream Key",
      "Copy the Server URL and Stream Key by tapping each field — on most phones a long press will bring up the copy option, or tap the copy button next to each field",
      "Now switch to your streaming app: Install Larix Broadcaster (free, iOS and Android), PRISM Live Studio (free, iOS and Android), Streamlabs Mobile (free), CameraFi Live (Android), or Broadcast Me (iOS)",
      "Open your streaming app and go to its Settings or Broadcast Settings — look for RTMP, Custom RTMP, or Stream configuration",
      "Paste the RTMP Server URL into the 'RTMP URL' or 'Server' field, and paste the Stream Key into the 'Stream Key' field — this links your phone's camera feed to your PWN show",
      "Configure video quality: Set resolution to 720p and bitrate between 2,500–4,000 Kbps for reliable mobile streaming — lower the bitrate if you are on cellular data rather than Wi-Fi",
      "Set your audio source to your phone's built-in microphone — or connect an external mic via your phone's charging port or Bluetooth for better sound quality",
      "Optional enhancements: Some apps let you switch between front and rear cameras during the stream, add on-screen text overlays, or include a watermark with your performer name",
      "Tap 'Start Broadcast', 'Go Live', or 'Start Streaming' in your streaming app — your phone camera is now broadcasting to PWN",
      "Switch back to your phone browser, return to My Studio, and tap the 'Go Live' button on your show card — your show status changes to 'Live' with the red pulsing badge across the entire platform",
      "Tap your show card again to open the Live Show page on your phone and verify the video feed and audio are working — your stream preview appears in the video player",
      "During your mobile broadcast: Prop your phone on a stable surface or use a small tripod, keep it plugged into a charger if possible, and monitor the chat feed by scrolling down on the Live Show page",
      "To end your mobile stream: First tap 'Stop' or 'End' in your streaming app to stop sending video, then return to the PWN website in your browser and tap 'End Show' in My Studio",
      "Mobile streaming tips: Close all other apps to free up your phone's memory, do a quick internet speed test before going live (at least 5 Mbps upload recommended), and test your full mobile setup in a private show before your first public broadcast",
    ],
  },
  {
    id: "12", category: "performers", categoryLabel: "For Performers",
    title: "Moderating Your Chat", icon: Shield,
    description: "A safe, welcoming chat room keeps viewers coming back. This guide shows you how to use PWN's moderation tools — setting banned words, reviewing flagged messages, managing user reports, handling disruptive viewers, and creating a positive community culture around your channel.",
    steps: [
      "Access moderation: From the profile menu, select 'Moderation' — this is your control center for managing chat behavior",
      "Banned words list: Add words or phrases you want blocked from your chat — messages containing these words will be automatically filtered",
      "Add words one at a time: Type a word and click 'Add' — common examples include profanity, hate speech, or competitor platform names",
      "The word list is case-insensitive and matches partial words — e.g., blocking 'spam' also blocks 'spamming' and 'spammer'",
      "Report review queue: When viewers report messages (by hovering and clicking the flag icon), they appear in your Moderation panel for review",
      "Each report shows: the reported message content, the user who sent it, the user who reported it, and the report reason",
      "Take action: After reviewing a report, you can dismiss it (no action), or use the admin panel if you have access to take further steps",
      "During live shows: Keep the Moderation panel open in a separate tab — you can quickly add banned words if spam patterns emerge",
      "Chat culture tips: Set clear community rules in your profile bio or as a pinned chat message — let viewers know what behavior is expected",
      "Appoint moderators: If you have trusted fans, consider asking them to help monitor chat and report issues during your streams",
      "Regular maintenance: Review your banned words list periodically and remove words that are no longer relevant",
      "Escalate serious issues: For harassment, threats, or platform-wide violations, report to a platform admin through the Admin Panel",
    ],
  },
];

const CATEGORY_COLORS = {
  howto: "bg-blue-600/20 text-blue-400 border-blue-600/30",
  fans: "bg-blue-600/20 text-red-400 border-blue-600/30",
  performers: "bg-purple-600/20 text-purple-400 border-purple-600/30",
};

// ─── Grid Card ────────────────────────────────────────────────────────────────
function TutorialCard({ tutorial, isSelected, onClick }) {
  const Icon = tutorial.icon;
  return (
    <button onClick={onClick} className={`w-full text-left rounded-xl border overflow-hidden transition-all duration-200 group ${isSelected ? "border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.25)] scale-[1.01]" : "border-white/8 bg-[#141414] hover:border-blue-900/60 hover:bg-[#1a1010]"}`}
      style={isSelected ? { background: "#1c0d0d" } : {}}>
      <div className="aspect-video overflow-hidden relative">
        <div className="w-full h-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1a0808 0%, #0d1520 60%, #0a0a0a 100%)" }}>
          <div className="w-14 h-14 rounded-xl bg-blue-600/15 border border-blue-600/30 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Icon className="w-7 h-7 text-red-500" />
          </div>
        </div>
        {isSelected && <div className="absolute inset-0 ring-2 ring-inset ring-blue-500 pointer-events-none" />}
      </div>
      <div className="p-3 border-t border-white/5">
        <Badge className={`text-[10px] font-bold uppercase tracking-wider border px-2 py-0 mb-2 ${CATEGORY_COLORS[tutorial.category] || "bg-gray-600/20 text-gray-400 border-gray-600/30"}`}>{tutorial.categoryLabel}</Badge>
        <p className="text-white text-sm font-bold leading-snug line-clamp-2">{tutorial.title}</p>
        <p className="text-gray-500 text-xs mt-1 line-clamp-2 leading-relaxed">{tutorial.description}</p>
      </div>
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Tutorials() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Determine which tutorials the user can see
  const isAdmin = user?.role === "admin";
  const isVerifiedPerformer = user?.is_performer && user?.is_verified;

  // Filter tutorials by category access
  let visibleTutorials = [...TUTORIALS];
  if (!isVerifiedPerformer && !isAdmin) {
    visibleTutorials = visibleTutorials.filter((t) => t.category !== "performers");
  }

  // Apply category + search filters
  const filtered = visibleTutorials.filter((t) => {
    const matchCat = category === "all" || t.category === category;
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // Set default selected if none selected or selected is now filtered out
  useEffect(() => {
    if (!selected || !filtered.find((t) => t.id === selected.id)) {
      setSelected(filtered[0] || null);
    }
  }, [category, search, isVerifiedPerformer]);

  const SelectedIcon = selected?.icon;
  const selectedIdx = filtered.findIndex((t) => t.id === selected?.id);
  const nextTutorial = filtered[selectedIdx + 1] || null;

  // Category tabs based on access
  const categoryTabs = [
    { key: "all", label: "All" },
    { key: "howto", label: "How to Use" },
    { key: "fans", label: "For Fans" },
  ];
  if (isVerifiedPerformer || isAdmin) {
    categoryTabs.push({ key: "performers", label: "For Performers" });
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {/* Header */}
      <div className="relative py-12 px-4 text-center" style={{ background: "linear-gradient(160deg, #6d1a35 0%, #3d0a0a 50%, #0F0F0F 100%)" }}>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-blue-600/40" />
        <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-600/30 rounded-full px-4 py-1.5 mb-4">
          <BookOpen className="w-4 h-4 text-red-400" />
          <span className="text-red-400 text-xs font-bold uppercase tracking-widest">Training Center</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-3">Tutorials</h1>
        <p className="text-gray-300 text-base max-w-xl mx-auto">Step-by-step guides to help you get the most out of Panther World Network.</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Featured Guide ──────────────────────────────────────────────── */}
        {selected && (
          <div className="mb-10 bg-[#141414] border border-white/8 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-6 flex flex-col">
              <div className="flex items-start gap-3 mb-4">
                <Badge className={`self-start text-[10px] font-bold uppercase tracking-wider border px-2 py-0 ${CATEGORY_COLORS[selected.category] || ""}`}>{selected.categoryLabel}</Badge>
                {SelectedIcon && (
                  <div className="w-9 h-9 rounded-lg bg-blue-600/15 border border-blue-600/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <SelectedIcon className="w-5 h-5 text-red-500" />
                  </div>
                )}
                <h2 className="text-xl font-black text-white uppercase tracking-tight leading-tight">{selected.title}</h2>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed mb-4">{selected.description}</p>

              {selected.steps && (
                <ol className="space-y-2 mb-4 flex-1">
                  {selected.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-600/20 border border-blue-600/40 text-red-400 text-[10px] font-black flex items-center justify-center mt-0.5">{i + 1}</span>
                      <span className="text-gray-300 text-sm leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              )}

              {/* Up Next */}
              {nextTutorial && (
                <button onClick={() => setSelected(nextTutorial)}
                  className="mt-auto w-full flex items-center justify-between gap-3 bg-[#0d0d0d] hover:bg-red-950/30 border border-white/8 hover:border-blue-600/40 rounded-xl px-4 py-3 transition-all group">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-600/30 flex items-center justify-center flex-shrink-0">
                      {React.createElement(nextTutorial.icon, { className: "w-4 h-4 text-red-400" })}
                    </div>
                    <div className="text-left min-w-0">
                      <p className="text-gray-500 text-[10px] uppercase tracking-wide">Up Next</p>
                      <p className="text-white text-sm font-bold truncate">{nextTutorial.title}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-red-400 flex-shrink-0 transition-colors" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── Filter Bar ──────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="bg-[#141414] border border-white/8 rounded-xl p-1 flex gap-1 flex-wrap">
            {categoryTabs.map((tab) => (
              <button key={tab.key} onClick={() => setCategory(tab.key)}
                className={`px-4 py-2 rounded-lg font-bold uppercase tracking-wide text-xs transition-all whitespace-nowrap ${category === tab.key ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30" : "text-gray-400 hover:text-white"}`}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative flex-1 max-w-sm ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input placeholder="Search tutorials..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-[#141414] border-white/8 text-white placeholder:text-gray-600 focus:border-blue-600" />
          </div>
        </div>

        {/* ── Guides Grid ─────────────────────────────────────────────────── */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No tutorials match your search.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filtered.map((t) => (
              <TutorialCard key={t.id} tutorial={t}
                isSelected={selected?.id === t.id}
                onClick={() => { setSelected(t); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
            ))}
          </div>
        )}

        <p className="text-center text-gray-600 text-xs mt-10">More tutorials added regularly — check back soon.</p>
      </div>
    </div>
  );
}