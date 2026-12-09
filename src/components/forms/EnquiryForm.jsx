import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { enquirySchema } from '../../validations/schemas';
import { submitEnquiry } from '../../services/enquiriesService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useToast } from '../../hooks/useToast';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import { WhatsAppCTA } from '../common/WhatsAppButton';

export default function EnquiryForm({
  defaultPackageId = null,
  defaultDestination = '',
  packages = [],
  compact = false,
}) {
  const { toast } = useToast();
  const { user: customerUser, client: customerClient } = useCustomerAuth();
  const [submittedData, setSubmittedData] = useState(null);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      full_name: '',
      phone: '',
      email: '',
      package_id: defaultPackageId || '',
      destination_or_package: defaultDestination || '',
      preferred_travel_date: '',
      travellers_count: 2,
      budget: '',
      message: '',
    },
  });

  useEffect(() => {
    if (defaultPackageId) setValue('package_id', defaultPackageId);
    if (defaultDestination) setValue('destination_or_package', defaultDestination);
  }, [defaultPackageId, defaultDestination, setValue]);

  const handlePackageSelect = (e) => {
    const selectedId = e.target.value;
    setValue('package_id', selectedId || '');
    const found = packages.find((p) => p.id === selectedId);
    if (found) {
      setValue('destination_or_package', `${found.title} (${found.destination})`);
    }
  };

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await submitEnquiry(
        {
          ...values,
          package_id: values.package_id || null,
          customer_id: customerUser?.id || null,
        },
        customerUser ? customerClient : undefined
      );
      setSubmittedData(values);
      toast.success('Enquiry submitted! Our travel planner will contact you shortly.');
      reset({
        full_name: '',
        phone: '',
        email: '',
        package_id: defaultPackageId || '',
        destination_or_package: defaultDestination || '',
        preferred_travel_date: '',
        travellers_count: 2,
        budget: '',
        message: '',
      });
    } catch (err) {
      const msg = err.message || 'Unable to submit enquiry. Please try again.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  if (submittedData) {
    return (
      <div className="rounded-2xl border border-forest-200 bg-forest-50/70 p-6 sm:p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest-700 text-ivory-50">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="mt-4 font-serif text-2xl font-semibold text-forest-800">
          Enquiry Received
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-700">
          Thank you, <strong>{submittedData.full_name}</strong>. Your request for{' '}
          <strong>{submittedData.destination_or_package}</strong> has been recorded. Our travel team will share availability and a tailored quote before any booking is confirmed.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setSubmittedData(null)}
            className="btn-secondary px-5 py-2.5 text-xs"
          >
            Submit Another Enquiry
          </button>
          <WhatsAppCTA
            label="Follow Up on WhatsApp"
            message={`Hi, I just submitted an enquiry for ${submittedData.destination_or_package} under ${submittedData.full_name}.`}
          />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {!isSupabaseConfigured && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            Supabase is not connected in this environment yet. Submitting will report a configuration error until <code className="font-semibold">.env</code> is configured—use WhatsApp below for immediate contact.
          </span>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 flex items-start gap-2.5"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
          <span>{serverError}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div>
          <label htmlFor="enquiry-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
            Full Name *
          </label>
          <input
            id="enquiry-name"
            type="text"
            placeholder="e.g., Ananya Sharma"
            className="input-field"
            {...register('full_name')}
          />
          {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>}
        </div>

        <div>
          <label htmlFor="enquiry-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
            Phone / WhatsApp Number *
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            placeholder="e.g., +91 98765 43210"
            className="input-field"
            {...register('phone')}
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div>
          <label htmlFor="enquiry-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
            Email Address *
          </label>
          <input
            id="enquiry-email"
            type="email"
            placeholder="you@example.com"
            className="input-field"
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="enquiry-travellers" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
            Number of Travellers *
          </label>
          <input
            id="enquiry-travellers"
            type="number"
            min="1"
            max="100"
            className="input-field"
            {...register('travellers_count')}
          />
          {errors.travellers_count && (
            <p className="mt-1 text-xs text-red-600">{errors.travellers_count.message}</p>
          )}
        </div>
      </div>

      {packages.length > 0 && !defaultPackageId && (
        <div>
          <label htmlFor="enquiry-package-select" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
            Select a Package (Optional)
          </label>
          <select
            id="enquiry-package-select"
            onChange={handlePackageSelect}
            defaultValue=""
            className="input-field"
          >
            <option value="">Custom destination or choose below...</option>
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.title} — {pkg.destination} ({pkg.duration_label})
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="enquiry-destination" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
          Destination / Package Interest *
        </label>
        <input
          id="enquiry-destination"
          type="text"
          placeholder="e.g., Kerala Backwaters, Bali, or Custom Family Trip"
          className="input-field"
          {...register('destination_or_package')}
        />
        {errors.destination_or_package && (
          <p className="mt-1 text-xs text-red-600">{errors.destination_or_package.message}</p>
        )}
      </div>

      <div className={`grid grid-cols-1 gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div>
          <label htmlFor="enquiry-date" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
            Preferred Travel Date
          </label>
          <input id="enquiry-date" type="date" className="input-field" {...register('preferred_travel_date')} />
        </div>

        <div>
          <label htmlFor="enquiry-budget" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
            Estimated Budget (Optional)
          </label>
          <input
            id="enquiry-budget"
            type="text"
            placeholder="e.g., ₹45,000 per person"
            className="input-field"
            {...register('budget')}
          />
        </div>
      </div>

      <div>
        <label htmlFor="enquiry-message" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-700">
          Trip Preferences / Notes
        </label>
        <textarea
          id="enquiry-message"
          rows={compact ? 3 : 4}
          placeholder="Share departure city, hotel preferences, special occasions, or questions..."
          className="input-field resize-y"
          {...register('message')}
        />
        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
      </div>

      <p className="text-[11px] leading-relaxed text-ink-500">
        Note: Submitting this form registers a travel enquiry—not a confirmed reservation. No payment is processed online.
      </p>

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center">
        <Send className="h-4 w-4" />
        {isSubmitting ? 'Submitting Enquiry...' : 'Submit Booking Enquiry'}
      </button>
    </form>
  );
}
