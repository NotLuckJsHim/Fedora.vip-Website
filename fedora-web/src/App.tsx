import { Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import { pageTransition } from './lib/motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SiteBackground } from './components/ui/PageShell';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { DashboardShell } from './components/dashboard/DashboardShell';

const HomePage = lazy(() => import('./pages/HomePage'));
const StorePage = lazy(() => import('./pages/StorePage'));
const FreePage = lazy(() => import('./pages/FreePage'));
const StatusPage = lazy(() => import('./pages/StatusPage'));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const DashboardGate = lazy(() => import('./pages/DashboardPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const DiscordCallbackPage = lazy(() => import('./pages/DiscordCallbackPage'));
const AuthCallbackPage = lazy(() => import('./pages/AuthCallbackPage'));
const DashboardOverview = lazy(() => import('./pages/dashboard/DashboardOverview'));
const DashboardOrders = lazy(() => import('./pages/dashboard/DashboardOrders'));
const DashboardLicenses = lazy(() => import('./pages/dashboard/DashboardLicenses'));
const DashboardProfile = lazy(() => import('./pages/dashboard/DashboardProfile'));
const DashboardChat = lazy(() => import('./pages/dashboard/DashboardChat'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageLoading() {
  return (
    <motion.div
      className="flex min-h-[50vh] items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
    </motion.div>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} {...pageTransition} className="min-h-0">
        <Suspense fallback={<PageLoading />}>
          <Routes location={location}>
                <Route path="/" element={<HomePage />} />
                <Route path="/store" element={<StorePage />} />
                <Route path="/product/:productId" element={<ProductPage />} />
                <Route path="/free" element={<FreePage />} />
                <Route path="/status" element={<StatusPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/signup" element={<AuthPage />} />
                <Route path="/discord-callback" element={<DiscordCallbackPage />} />
                <Route path="/auth/callback" element={<AuthCallbackPage />} />
                <Route path="/dashboard" element={<DashboardGate />}>
                  <Route element={<DashboardShell />}>
                    <Route index element={<DashboardOverview />} />
                    <Route path="orders" element={<DashboardOrders />} />
                    <Route path="licenses" element={<DashboardLicenses />} />
                    <Route path="chat" element={<DashboardChat />} />
                    <Route path="profile" element={<DashboardProfile />} />
                  </Route>
                </Route>
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/checkout/:productId" element={<CheckoutPage />} />
                <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <SiteBackground />
        <div className="relative z-[1]">
          <Navbar />
          <CartDrawer />
          <main>
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
