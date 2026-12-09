import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import ConfigurationBanner from '../common/ConfigurationBanner';
import SEO from '../common/SEO';
import SafeImage from '../common/SafeImage';
import dashboardImage from '../../assets/travel/customer-dashboard.webp';

export default function CustomerProtectedRoute() {
  const { user, loading, isConfigured } = useCustomerAuth();
  const location = useLocation();

  if (!isConfigured) {
    return (
      <main className="relative isolate min-h-svh bg-forest-900">
        <SEO title="Traveller Account" description="Private customer account access." />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <SafeImage
            src={dashboardImage}
            alt=""
            priority
            wrapperClassName="absolute inset-0 h-full w-full"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-forest-900/60" />
        </div>
        <div className="container-page relative z-10 flex min-h-svh items-center justify-center py-8">
          <div className="w-full max-w-xl rounded-3xl border border-white/60 bg-white/90 p-6 shadow-soft backdrop-blur-md sm:p-8">
            <ConfigurationBanner
              title="Customer Accounts Require Supabase"
              message="Add the Supabase project URL and publishable key, then apply the database migrations to enable customer accounts."
            />
          </div>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="relative isolate min-h-svh bg-forest-900">
        <SEO title="Traveller Account" description="Private customer account access." />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <SafeImage
            src={dashboardImage}
            alt=""
            priority
            wrapperClassName="absolute inset-0 h-full w-full"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-forest-900/60" />
        </div>
        <div className="relative z-10 flex min-h-svh items-center justify-center">
          <div className="rounded-2xl border border-white/30 bg-forest-900/50 p-6 text-center backdrop-blur">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
            <p className="mt-3 text-sm text-white">Restoring your secure customer session...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/customer/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
