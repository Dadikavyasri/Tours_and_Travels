import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, LockKeyhole } from 'lucide-react';
import CustomerAuthLayout from '../../components/customer/CustomerAuthLayout';
import PasswordField from '../../components/customer/PasswordField';
import ConfigurationBanner from '../../components/common/ConfigurationBanner';
import { customerRegistrationSchema } from '../../validations/schemas';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import customerRegisterImage from '../../assets/travel/customer-register.webp';

export default function CustomerRegisterPage() {
  const { signUp, user, loading, isConfigured } = useCustomerAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(customerRegistrationSchema),
    defaultValues: {
      full_name: '',
      email: '',
      mobile_number: '',
      password: '',
      confirm_password: '',
    },
  });

  const password = useWatch({ control, name: 'password' }) || '';
  const passwordRules = [
    { label: '10 or more characters', valid: password.length >= 10 },
    { label: 'Uppercase and lowercase letters', valid: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: 'At least one number', valid: /\d/.test(password) },
  ];

  useEffect(() => {
    if (!loading && user) navigate('/home', { replace: true });
  }, [loading, user, navigate]);

  const onSubmit = async (values) => {
    setServerError('');
    setSuccess('');
    try {
      const result = await signUp({
        fullName: values.full_name.trim(),
        email: values.email.trim(),
        mobileNumber: values.mobile_number.trim(),
        password: values.password,
      });

      if (result.requiresEmailConfirmation) {
        setRequiresConfirmation(true);
        setSuccess('Your account has been created. Check your inbox for the confirmation link before signing in.');
      } else {
        navigate('/home', { replace: true });
      }
    } catch (error) {
      setServerError(error.message || 'Unable to create your account.');
    }
  };

  return (
    <CustomerAuthLayout
      image={customerRegisterImage}
      title="Make room for your next great journey."
      eyebrow="Join the travel community"
      description="Create an account to keep your trip requests and traveller details together. An account is for customer access only."
    >
      <div className="rounded-3xl border border-white/60 bg-white/90 p-6 shadow-soft backdrop-blur-md sm:p-8 lg:p-6">
        <div className="mb-6 lg:mb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Create your account</p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-ink-900 sm:text-3xl">
            Traveller registration
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            Keep your enquiries in one place. Registration never grants administrator access.
          </p>
        </div>

        {!isConfigured && (
          <div className="mb-5">
            <ConfigurationBanner
              title="Supabase Not Configured"
              message="Customer registration needs the project URL and publishable key. Your password is never stored by this website."
            />
          </div>
        )}

        {serverError && (
          <div role="alert" className="mb-5 flex gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {success ? (
          <div role="status" className="rounded-2xl border border-forest-200 bg-forest-50 p-5">
            <CheckCircle2 className="h-6 w-6 text-forest-700" />
            <p className="mt-3 text-sm leading-relaxed text-forest-900">{success}</p>
            {requiresConfirmation && (
              <Link to="/customer/login" className="btn-primary mt-5 w-full">
                Continue to Sign In
              </Link>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 lg:space-y-3">
            <div>
              <label htmlFor="customer-register-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
                Full Name
              </label>
              <input
                id="customer-register-name"
                autoComplete="name"
                placeholder="Your full name"
                className="input-field"
                {...register('full_name')}
              />
              {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customer-register-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
                  Email Address
                </label>
                <input
                  id="customer-register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="input-field"
                  {...register('email')}
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="customer-register-mobile" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
                  Mobile Number
                </label>
                <input
                  id="customer-register-mobile"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  className="input-field"
                  {...register('mobile_number')}
                />
                {errors.mobile_number && <p className="mt-1 text-xs text-red-600">{errors.mobile_number.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:gap-3">
              <PasswordField
                id="customer-register-password"
                label="Password"
                registration={register('password')}
                error={errors.password?.message}
              />
              <PasswordField
                id="customer-register-confirm"
                label="Confirm Password"
                registration={register('confirm_password')}
                error={errors.confirm_password?.message}
                placeholder="Re-enter your password"
              />
            </div>

            <div className="rounded-xl bg-ivory-50 p-3 lg:py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Password strength guidance
              </p>
              <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
                {passwordRules.map((rule) => (
                  <li key={rule.label} className={rule.valid ? 'text-forest-700' : 'text-ink-400'}>
                    {rule.valid ? '✓' : '•'} {rule.label}
                  </li>
                ))}
              </ul>
            </div>

            <button type="submit" disabled={isSubmitting || !isConfigured} className="btn-primary w-full">
              <LockKeyhole className="h-4 w-4" />
              {isSubmitting ? 'Creating Account...' : 'Create Traveller Account'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-ink-500">
          Already registered?{' '}
          <Link to="/customer/login" className="font-semibold text-forest-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </CustomerAuthLayout>
  );
}
