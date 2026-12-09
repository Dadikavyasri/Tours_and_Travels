import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import UnauthorizedPage from '../../pages/admin/UnauthorizedPage';
import ConfigurationBanner from '../common/ConfigurationBanner';
import SEO from '../common/SEO';

export default function AdminProtectedRoute() {
  const { user, isAdmin, unauthorized, authError, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (!isConfigured) {
    return (
      <>
        <SEO title="Admin Dashboard" description="Restricted agency administration." />
        <div className="min-h-screen bg-ivory-100 flex items-center justify-center p-6">
          <div className="max-w-xl w-full space-y-4">
            <ConfigurationBanner
              title="Admin Dashboard Requires Supabase Configuration"
              message="Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env, run the SQL migrations, and create an admin user in Supabase Auth + public.admin_users."
            />
          </div>
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <SEO title="Admin Dashboard" description="Restricted agency administration." />
        <div className="flex min-h-screen items-center justify-center bg-ivory-100">
          <div className="text-center space-y-3">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-forest-700 border-t-transparent" />
            <p className="text-sm font-medium text-ink-600">Verifying administrator session...</p>
          </div>
        </div>
      </>
    );
  }

  if (user && authError) {
    return (
      <>
        <SEO title="Admin Dashboard" description="Restricted agency administration." />
        <div className="flex min-h-screen items-center justify-center bg-ivory-100 p-6">
          <div role="alert" className="max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
            {authError}
          </div>
        </div>
      </>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (unauthorized || !isAdmin) {
    return (
      <>
        <SEO title="Admin Dashboard" description="Restricted agency administration." />
        <UnauthorizedPage />
      </>
    );
  }

  return <Outlet />;
}
