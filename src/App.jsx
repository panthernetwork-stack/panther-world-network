import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';
import { TranslationProvider } from '@/lib/TranslationContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Home from './pages/Home';
import Browse from './pages/Browse';
import PerformerProfile from './pages/PerformerProfile';
import LiveShow from './pages/LiveShow';
import FanDashboard from './pages/FanDashboard';
import PerformerDashboard from './pages/PerformerDashboard';
import Profile from './pages/Profile';
import CoinShop from './pages/CoinShop';
import Subscriptions from './pages/Subscriptions';
import PerformerAnalytics from './pages/PerformerAnalytics';
import Moderation from './pages/Moderation';
import Calendar from './pages/Calendar';
import FanSettings from './pages/FanSettings';
import Settings from './pages/Settings';
import FanPreferences from './pages/FanPreferences';
import PerformerSummary from './pages/PerformerSummary';
import PerformerSummaryDashboard from './pages/PerformerSummaryDashboard';
import Admin from './pages/Admin';
import GiftHistory from './pages/GiftHistory';
import HowItWorks from './pages/HowItWorks';
import Tutorials from './pages/Tutorials';
import VerificationReview from './pages/VerificationReview';
import Riverside from './pages/Riverside';
import BroadcastStudio from './pages/BroadcastStudio';
import ThankYou from './pages/ThankYou';
import About from './pages/About';
import Contact from './pages/Contact';
import WhyPantherStream from './pages/WhyPantherStream';
import Market from './pages/Market';
import TermsOfService from './pages/TermsOfService';
import Tokenomics from './pages/Tokenomics';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Public informational pages */}
      <Route path="/About" element={<About />} />
      <Route path="/Contact" element={<Contact />} />
      <Route path="/WhyPantherStream" element={<WhyPantherStream />} />
      <Route path="/TermsOfService" element={<TermsOfService />} />

      {/* Protected app routes */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/" element={<Home />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/Browse" element={<Browse />} />
        <Route path="/PerformerProfile" element={<PerformerProfile />} />
        <Route path="/LiveShow" element={<LiveShow />} />
        <Route path="/FanDashboard" element={<FanDashboard />} />
        <Route path="/PerformerDashboard" element={<PerformerDashboard />} />
        <Route path="/Profile" element={<Profile />} />
        <Route path="/CoinShop" element={<CoinShop />} />
        <Route path="/Subscriptions" element={<Subscriptions />} />
        <Route path="/PerformerAnalytics" element={<PerformerAnalytics />} />
        <Route path="/Moderation" element={<Moderation />} />
        <Route path="/Calendar" element={<Calendar />} />
        <Route path="/FanSettings" element={<FanSettings />} />
        <Route path="/Settings" element={<Settings />} />
        <Route path="/FanPreferences" element={<FanPreferences />} />
        <Route path="/PerformerSummary" element={<PerformerSummary />} />
        <Route path="/PerformerSummaryDashboard" element={<PerformerSummaryDashboard />} />
        <Route path="/Admin" element={<Admin />} />
        <Route path="/GiftHistory" element={<GiftHistory />} />
        <Route path="/HowItWorks" element={<HowItWorks />} />
        <Route path="/Tutorials" element={<Tutorials />} />
        <Route path="/VerificationReview" element={<VerificationReview />} />
        <Route path="/Riverside" element={<Riverside />} />
        <Route path="/BroadcastStudio" element={<BroadcastStudio />} />
        <Route path="/ThankYou" element={<ThankYou />} />
        <Route path="/Market" element={<Market />} />
        <Route path="/Tokenomics" element={<Tokenomics />} />
        {/* Add your page Route elements here */}
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <TranslationProvider>
          <Router>
            <AuthenticatedApp />
          </Router>
          <Toaster />
          <SonnerToaster position="top-center" richColors />
        </TranslationProvider>
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App