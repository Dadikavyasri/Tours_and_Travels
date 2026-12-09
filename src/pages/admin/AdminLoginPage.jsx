import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Compass, Lock, ArrowLeft, AlertCircle } from 'lucide-react';
import SEO from '../../components/common/SEO';
import ConfigurationBanner from '../../components/common/ConfigurationBanner';
import { adminLoginSchema } from '../../validations/schemas';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import AdminBackdrop from '../../components/admin/AdminBackdrop';
import customerLoginImage from '../../assets/travel/customer-login.webp';

export default function AdminLoginPage() {
  const { signIn, isAdmin, isConfigured, loading, authError: sessionError } = useAuth();
  const { settings } = useSettings();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [authError, setAuthError] = useState('');

  const from = location.state?.from || '/admin';

  useEffect(() => {
    if (!loading && isAdmin) {
      navigate(from, { replace: true });
    }
  }, [loading, isAdmin, navigate, from]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setAuthError('');
    try {
      await signIn(values.email, values.password);
      toast.success('Welcome back to the Admin Dashboard.');
      navigate(from, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    }
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col justify-center px-4 py-12">
      <AdminBackdrop image={customerLoginImage} variant="dark" />
      <SEO title="Admin Sign In" description="Authorized administrator login." />

      <div className="relative z-10 mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-700 text-sand-400 shadow-sm">
              <Compass className="h-6 w-6" />
            </div>
            <span className="font-serif text-2xl font-semibold text-ivory-50">
              {settings.business_name}
            </span>
          </Link>
          <h1 className="mt-5 font-serif text-3xl font-semibold text-ivory-50">
            Admin Portal Sign In
          </h1>
          <p className="mt-1.5 text-sm text-ivory-100">
            Restricted to authorized agency administrators listed in <code className="text-xs">admin_users</code>.
          </p>
        </div>

        {!isConfigured && (
          <ConfigurationBanner
            title="Supabase Not Configured"
            message="Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env before signing in."
          />
        )}

        <div className="card-surface rounded-3xl bg-white/90 p-7 shadow-soft backdrop-blur-md sm:p-8">
          {(authError || sessionError) && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{authError || sessionError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@youragency.com"
                className="input-field"
                {...register('email')}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="input-field"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !isConfigured}
              className="btn-primary w-full justify-center"
            >
              <Lock className="h-4 w-4" />
              {isSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 border-t border-ivory-200 pt-4 text-center text-xs text-ink-500">
            Public sign-up is disabled. Admin accounts are provisioned in Supabase Auth and linked via{' '}
            <code className="font-semibold">public.admin_users</code>.
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ivory-100 hover:text-white hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
