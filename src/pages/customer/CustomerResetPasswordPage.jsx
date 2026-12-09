import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, LockKeyhole } from 'lucide-react';
import CustomerAuthLayout from '../../components/customer/CustomerAuthLayout';
import PasswordField from '../../components/customer/PasswordField';
import ConfigurationBanner from '../../components/common/ConfigurationBanner';
import { customerPasswordResetSchema } from '../../validations/schemas';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import customerLoginImage from '../../assets/travel/customer-login.webp';

export default function CustomerResetPasswordPage() {
  const { user, loading, isConfigured, updatePassword } = useCustomerAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(customerPasswordResetSchema),
    defaultValues: { password: '', confirm_password: '' },
  });

  const onSubmit = async ({ password }) => {
    setError('');
    try {
      await updatePassword(password);
      setSuccess(true);
      window.setTimeout(() => navigate('/customer/dashboard', { replace: true }), 1200);
    } catch (resetError) {
      setError(resetError.message || 'Unable to update your password.');
    }
  };

  return (
    <CustomerAuthLayout
      image={customerLoginImage}
      title="A secure new password for your account."
      eyebrow="Account security"
      description="Choose a strong password that you do not use for other websites."
    >
      <div className="rounded-3xl border border-white/60 bg-white/90 p-6 shadow-soft backdrop-blur-md sm:p-8">
        <h2 className="font-serif text-2xl font-semibold text-ink-900">Set a new password</h2>
        <p className="mt-2 text-sm text-ink-500">Use at least 10 characters, upper and lowercase letters, and a number.</p>

        {!isConfigured ? (
          <div className="mt-6">
            <ConfigurationBanner
              title="Supabase Not Configured"
              message="Password reset needs the configured Supabase project and an allowed callback URL."
            />
          </div>
        ) : loading ? (
          <div className="mt-6 h-24 animate-pulse rounded-2xl bg-ivory-100" />
        ) : !user ? (
          <div role="alert" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
            <p>The reset session is missing or expired. Request a fresh link and open it on this device.</p>
            <Link to="/customer/login" className="mt-4 inline-flex font-semibold text-forest-700 hover:underline">
              Return to customer sign in
            </Link>
          </div>
        ) : success ? (
          <div role="status" className="mt-6 rounded-2xl border border-forest-200 bg-forest-50 p-5 text-sm text-forest-900">
            <CheckCircle2 className="h-6 w-6 text-forest-700" />
            <p className="mt-3">Your password has been updated. Taking you to your account…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
            {error && (
              <div role="alert" className="flex gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <PasswordField
              id="customer-new-password"
              label="New Password"
              registration={register('password')}
              error={errors.password?.message}
            />
            <PasswordField
              id="customer-confirm-new-password"
              label="Confirm New Password"
              registration={register('confirm_password')}
              error={errors.confirm_password?.message}
            />
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              <LockKeyhole className="h-4 w-4" />
              {isSubmitting ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </CustomerAuthLayout>
  );
}
