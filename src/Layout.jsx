import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { 
  Home, 
  Compass, 
  Video, 
  User, 
  Search,
  Menu,
  X,
  Radio as RadioIcon,
  Coins,
  Crown,
  BarChart3,
  Shield,
  Bell,
  BadgeCheck,
  Mic
} from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useTranslation } from "@/lib/TranslationContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children }) {
  const location = useLocation();
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const [searchQuery, setSearchQuery] = useState("");

  const { data: wallet } = useQuery({
    queryKey: ['wallet', user?.id],
    queryFn: async () => {
      const wallets = await base44.entities.Wallet.filter({ user_id: user.id });
      if (wallets.length > 0) return wallets[0];
      // Auto-create wallet for new users (single source of truth)
      return await base44.entities.Wallet.create({
        user_id: user.id,
        coins: 0,
        total_spent: 0,
        total_earned: 0,
      });
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // cache for 5 minutes — no refetch on every navigation
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = createPageUrl(`Browse?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navigation = [
    { name: t("nav.home"), href: createPageUrl("Home"), icon: Home },
    { name: t("nav.browse"), href: createPageUrl("Browse"), icon: Compass },
    ...(user?.is_performer ? [{ name: t("nav.goLive"), href: createPageUrl("BroadcastStudio"), icon: Mic }] : []),
    { name: user?.is_performer ? t("nav.myStudio") : t("nav.following"), href: user?.is_performer ? createPageUrl("PerformerDashboard") : createPageUrl("FanDashboard"), icon: user?.is_performer ? Video : Home },
  ];

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-lg border-b border-blue-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center">
                <RadioIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-black tracking-tight text-white uppercase">
                Panther World Network
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center gap-2 px-4 py-2 rounded transition-all font-semibold text-sm uppercase tracking-wide ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Search & User Menu */}
            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <Input
                    placeholder={t("nav.search")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 w-56 focus:border-blue-500"
                  />
                </form>
              </div>

              <LanguageSwitcher compact />

              {user && (
                <>
                  <NotificationBell />
                  <Link to={createPageUrl("CoinShop")}>
                    <Button variant="outline" size="sm" className="border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white bg-transparent">
                      <Coins className="w-4 h-4 mr-1" />
                      {wallet?.coins || 0}
                    </Button>
                  </Link>
                </>
              )}

              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative p-1">
                      {user.profile_image ? (
                        <img
                          src={user.profile_image}
                          alt={user.full_name}
                          className="w-8 h-8 rounded object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center">
                          <User className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-[#1a1a1a] border-blue-900/40">
                    <div className="px-2 py-1.5">
                      <p className="font-semibold text-white">{user.full_name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("Profile")}>{t("nav.myProfile")}</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("Settings")}>{t("nav.settings")}</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("CoinShop")}>
                        <Coins className="w-4 h-4 mr-2" />
                        {t("nav.buyCoins")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("Subscriptions")}>
                        <Crown className="w-4 h-4 mr-2" />
                        {t("nav.subscriptions")}
                      </Link>
                    </DropdownMenuItem>
                    {!user.is_performer && (
                      <DropdownMenuItem asChild>
                        <Link to={createPageUrl("FanPreferences")}>
                          <Bell className="w-4 h-4 mr-2" />
                          {t("nav.notifPrefs")}
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {user.is_performer && (
                      <>
                        <DropdownMenuSeparator className="bg-white/10" />
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("BroadcastStudio")}>
                            <RadioIcon className="w-4 h-4 mr-2" />
                            {t("nav.goLive")}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("PerformerDashboard")}>{t("nav.myStudio")}</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("PerformerAnalytics")}>
                            <BarChart3 className="w-4 h-4 mr-2" />
                            {t("nav.analytics")}
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    {!user.is_performer && (
                      <DropdownMenuItem asChild>
                        <Link to={createPageUrl("FanDashboard")}>{t("nav.following")}</Link>
                      </DropdownMenuItem>
                    )}
                    {user.role === 'admin' && (
                      <>
                        <DropdownMenuSeparator className="bg-white/10" />
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("Moderation")}>
                                <Shield className="w-4 h-4 mr-2" />
                                {t("nav.moderation")}
                              </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("Admin")}>
                                <Shield className="w-4 h-4 mr-2" />
                                {t("nav.adminPanel")}
                              </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("VerificationReview")}>
                                <BadgeCheck className="w-4 h-4 mr-2" />
                                {t("nav.verificationReview")}
                              </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem onClick={() => base44.auth.logout()}>
                      {t("nav.signOut")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  onClick={() => base44.auth.redirectToLogin()}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold uppercase tracking-wide"
                >
                  {t("nav.signIn")}
                </Button>
              )}

              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-white"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-blue-900/30 bg-[#0A0A0A]">
            <nav className="px-4 py-4 space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded transition-all font-semibold uppercase tracking-wide text-sm ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-4rem)]">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#0A0A0A] border-t border-blue-900/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                <RadioIcon className="w-4 h-4 text-white" />
              </div>
              <span className="font-black uppercase tracking-tight text-white">Panther World Network</span>
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-500">
              <Link to={createPageUrl("Home")} className="hover:text-white transition-colors">{t("nav.home")}</Link>
              <Link to={createPageUrl("Browse")} className="hover:text-white transition-colors">{t("nav.browse")}</Link>
              <Link to={createPageUrl("Market")} className="hover:text-white transition-colors flex items-center gap-1"><Coins className="w-3 h-3" /> Market</Link>
              <Link to={createPageUrl("Tokenomics")} className="hover:text-white transition-colors">Tokenomics</Link>
              <Link to={createPageUrl("HowItWorks")} className="hover:text-white transition-colors">{t("footer.howItWorks")}</Link>
              <Link to={createPageUrl("Tutorials")} className="hover:text-white transition-colors">{t("footer.tutorials")}</Link>
              <Link to={createPageUrl("About")} className="hover:text-white transition-colors">{t("footer.about")}</Link>
              <Link to={createPageUrl("WhyPantherStream")} className="hover:text-white transition-colors">{t("footer.whyPantherStream")}</Link>
              <Link to={createPageUrl("Contact")} className="hover:text-white transition-colors">{t("footer.contact")}</Link>
              <Link to={createPageUrl("TermsOfService")} className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
            <p className="text-gray-600 text-sm">© 2026 Panther World Network. {t("footer.rights")}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}