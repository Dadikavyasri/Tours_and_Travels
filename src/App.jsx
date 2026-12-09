import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';
import { CustomerAuthProvider } from './context/CustomerAuthContext';
import { ToastProvider } from './context/ToastContext';
import { initGA4, trackPageView } from './lib/analytics';

import PublicLayout from './components/layout/PublicLayout';
import AdminProtectedRoute from './components/admin/AdminProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import CustomerProtectedRoute from './components/customer/CustomerProtectedRoute';

import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import DestinationsPage from './pages/public/DestinationsPage';
import PackagesPage from './pages/public/PackagesPage';
import PackageDetailsPage from './pages/public/PackageDetailsPage';
import GalleryPage from './pages/public/GalleryPage';
import StoriesPage from './pages/public/StoriesPage';
import TestimonialsPage from './pages/public/TestimonialsPage';
import FaqPage from './pages/public/FaqPage';
import ContactPage from './pages/public/ContactPage';
import NotFoundPage from './pages/public/NotFoundPage';

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminPackagesPage = lazy(() => import('./pages/admin/AdminPackagesPage'));
const AdminEnquiriesPage = lazy(() => import('./pages/admin/AdminEnquiriesPage'));
const AdminGalleryPage = lazy(() => import('./pages/admin/AdminGalleryPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage'));
const CustomerLoginPage = lazy(() => import('./pages/customer/CustomerLoginPage'));
const CustomerRegisterPage = lazy(() => import('./pages/customer/CustomerRegisterPage'));
const CustomerResetPasswordPage = lazy(() => import('./pages/customer/CustomerResetPasswordPage'));
const CustomerDashboardPage = lazy(() => import('./pages/customer/CustomerDashboardPage'));
const LandingPage = lazy(() => import('./pages/public/LandingPage'));

function AdminLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-forest-700 border-t-transparent" />
    </div>
  );
}

function LandingRouteLoader() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-forest-900" role="status">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/30 border-t-sand-400 motion-reduce:animate-none" />
      <p className="sr-only">Loading the welcome page</p>
    </main>
  );
}

function RouteEffects() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    trackPageView(location.pathname + location.search, document.title);
  }, [location.pathname, location.search]);

  return null;
}

export default function App() {
  useEffect(() => {
    initGA4();
  }, []);

  return (
    <ToastProvider>
      <SettingsProvider>
        <AuthProvider>
          <CustomerAuthProvider>
            <BrowserRouter>
              <RouteEffects />
              <Suspense fallback={<AdminLoader />}>
                <Routes>
                  <Route
                    path="/"
                    element={
                      <Suspense fallback={<LandingRouteLoader />}>
                        <LandingPage />
                      </Suspense>
                    }
                  />

                  {/* Public Website Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/destinations" element={<DestinationsPage />} />
                    <Route path="/packages" element={<PackagesPage />} />
                    <Route path="/packages/:slug" element={<PackageDetailsPage />} />
                    <Route path="/gallery" element={<GalleryPage />} />
                    <Route path="/stories" element={<StoriesPage />} />
                    <Route path="/testimonials" element={<TestimonialsPage />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>

                  {/* Admin Authentication */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />

                  {/* Protected Admin Dashboard Routes */}
                  <Route element={<AdminProtectedRoute />}>
                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<AdminDashboardPage />} />
                      <Route path="packages" element={<AdminPackagesPage />} />
                      <Route path="enquiries" element={<AdminEnquiriesPage />} />
                      <Route path="gallery" element={<AdminGalleryPage />} />
                      <Route path="settings" element={<AdminSettingsPage />} />
                      <Route path="analytics" element={<AdminAnalyticsPage />} />
                    </Route>
                  </Route>

                  {/* Isolated customer authentication and dashboard */}
                  <Route path="/customer/login" element={<CustomerLoginPage />} />
                  <Route path="/customer/register" element={<CustomerRegisterPage />} />
                  <Route path="/customer/reset-password" element={<CustomerResetPasswordPage />} />
                  <Route element={<CustomerProtectedRoute />}>
                    <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </CustomerAuthProvider>
        </AuthProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
