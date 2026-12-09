import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, LockKeyhole, MailCheck } from 'lucide-react';
import CustomerAuthLayout from '../../components/customer/CustomerAuthLayout';
import PasswordField from '../../components/customer/PasswordField';
import ConfigurationBanner from '../../components/common/ConfigurationBanner';
import { customerLoginSchema } from '../../validations/schemas';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import customerLoginImage from '../../assets/travel/customer-login.webp';

function ForgotPasswordForm({ defaultEmail, isConfigured, onBack, sendPasswordReset }) {
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(customerLoginSchema.pick({ email: true })),
    defaultValues: { email: defaultEmail },
  });

  const onSubmit = async ({ email }) => {
    setError('');
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (requestError) {
      setError(requestError.message || 'Unable to send a password-reset link.');
    }
  };

  if (sent) {
    return (
      <div role="status" className="rounded-2xl border border-forest-200 bg-forest-50 p-5">
        <MailCheck className="h-6 w-6 text-forest-700" />
        <p className="mt-3 text-sm leading-relaxed text-forest-900">
          If an account exists for that email, a secure password-reset link will arrive shortly. Check your spam folder too.
        </p>
        <button type="button" onClick={onBack} className="btn-secondary mt-5 w-full">
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <p className="text-sm leading-relaxed text-ink-600">
        Enter the email address used for your account. We’ll send a one-time link to choose a new password.
      </p>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div>
        <label htmlFor="customer-reset-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
          Email Address
        </label>
        <input
          id="customer-reset-email"
          type="email"
          autoComplete="email"
          className="input-field"
          {...register('email')}
        />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting || !isConfigured} className="btn-primary w-full">
        {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
      </button>
      <button type="button" onClick={onBack} className="w-full text-sm font-semibold text-forest-700 hover:underline">
        Back to sign in
      </button>
    </form>
  );
}

export default function CustomerLoginPage() {
  const { signIn, sendPasswordReset, user, loading, isConfigured, authError: sessionError } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const verifiedNotice = searchParams.get('verified') === '1';
  const from = location.state?.from?.pathname || '/home';

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(customerLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (!loading && user) navigate(from, { replace: true });
  }, [loading, user, navigate, from]);

  const onSubmit = async (values) => {
    setError('');
    try {
      await signIn(values.email.trim(), values.password, rememberMe);
      navigate(from, { replace: true });
    } catch (authError) {
      setError(authError.message || 'Unable to sign in.');
    }
  };

  const savedEmail = useWatch({ control, name: 'email' }) || '';

  return (
    <CustomerAuthLayout
      image={customerLoginImage}
      title="Your next journey starts with a welcome back."
      eyebrow="Welcome back, traveller"
      description="Sign in to revisit your travel requests and keep your planning details close at hand."
    >
      <div className="rounded-3xl border border-white/60 bg-white/90 p-6 shadow-soft backdrop-blur-md sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Traveller account</p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-ink-900 sm:text-3xl">
            {forgotMode ? 'Reset your password' : 'Sign in'}
          </h2>
          <p className="mt-2 text-sm text-ink-500">
            {forgotMode ? 'We’ll email you a secure password-reset link.' : 'Access your profile and travel enquiries.'}
          </p>
        </div>

        {!isConfigured && (
          <div className="mb-5">
            <ConfigurationBanner
              title="Supabase Not Configured"
              message="Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable secure customer sign-in."
            />
          </div>
        )}

        {verifiedNotice && (
          <div role="status" className="mb-5 flex gap-2.5 rounded-xl border border-forest-200 bg-forest-50 p-3.5 text-sm text-forest-800">
            <MailCheck className="h-4 w-4 shrink-0" />
            Your email link was opened. Sign in to continue.
          </div>
        )}

        {forgotMode ? (
          <ForgotPasswordForm
            defaultEmail={savedEmail}
            isConfigured={isConfigured}
            onBack={() => setForgotMode(false)}
            sendPasswordReset={sendPasswordReset}
          />
        ) : (
          <>
            {(error || sessionError) && (
              <div role="alert" className="mb-5 flex gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error || sessionError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label htmlFor="customer-login-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
                  Email Address
                </label>
                <input
                  id="customer-login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="input-field"
                  {...register('email')}
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <PasswordField
                id="customer-login-password"
                label="Password"
                registration={register('password')}
                error={errors.password?.message}
                autoComplete="current-password"
                placeholder="Your password"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-ink-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-ivory-300 text-forest-700 focus:ring-forest-700"
                  />
                  Keep me signed in on this device
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setForgotMode(true);
                  }}
                  className="text-xs font-semibold text-forest-700 hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" disabled={isSubmitting || !isConfigured} className="btn-primary w-full">
                <LockKeyhole className="h-4 w-4" />
                {isSubmitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-ink-500">
          New to your travel account?{' '}
          <Link to="/customer/register" className="font-semibold text-forest-700 hover:underline">
            Create an account
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-ink-400">
          Agency administrator?{' '}
          <Link to="/admin/login" className="font-semibold text-ink-600 hover:text-forest-700 hover:underline">
            Use the separate admin sign-in
          </Link>
        </p>
      </div>
    </CustomerAuthLayout>
  );
}
