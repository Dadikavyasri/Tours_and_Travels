import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CircleUserRound,
  Clock3,
  LogOut,
  Mail,
  Pencil,
  Save,
  Users,
  X,
} from 'lucide-react';
import SEO from '../../components/common/SEO';
import SafeImage from '../../components/common/SafeImage';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import { useToast } from '../../hooks/useToast';
import { fetchCustomerOverview, updateCustomerProfile } from '../../services/customerService';
import dashboardImage from '../../assets/travel/customer-dashboard.webp';

const STATUS_STYLES = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-800',
  Contacted: 'border-teal-200 bg-teal-50 text-teal-800',
  'In Progress': 'border-blue-200 bg-blue-50 text-blue-800',
  Confirmed: 'border-forest-200 bg-forest-50 text-forest-800',
  Cancelled: 'border-red-200 bg-red-50 text-red-800',
  Closed: 'border-ivory-300 bg-ivory-100 text-ink-600',
};

function formatTravelDate(value) {
  if (!value) return 'Flexible dates';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? 'Date not available'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function CustomerDashboardPage() {
  const { user, client, signOut } = useCustomerAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ full_name: '', mobile_number: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCustomerOverview(client, user.id)
      .then((result) => {
        if (!active) return;
        setOverview(result);
        setDraft({
          full_name: result.profile.full_name,
          mobile_number: result.profile.mobile_number,
        });
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [client, user.id, retryCount]);

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setSaveError('');
    setSaving(true);
    try {
      const profile = await updateCustomerProfile(client, user.id, draft);
      setOverview((current) => ({ ...current, profile }));
      setDraft({
        full_name: profile.full_name,
        mobile_number: profile.mobile_number,
      });
      setEditing(false);
      toast.success('Your profile has been updated.');
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      toast.info('You have been signed out of your traveller account.');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoggingOut(false);
    }
  };

  const customerName =
    overview?.profile.full_name ||
    user.user_metadata?.full_name ||
    user.email?.split('@')[0] ||
    'traveller';

  return (
    <main className="relative isolate min-h-svh bg-forest-900">
      <SEO title="My Traveller Account" description="View your customer profile and travel enquiries." />

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <SafeImage
          src={dashboardImage}
          alt=""
          priority
          wrapperClassName="absolute inset-0 h-full w-full"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-900/90 via-forest-900/65 to-forest-900/30" />
      </div>

      <div className="relative z-10">
        <section>
          <div className="container-page py-8 sm:py-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand-300">Your traveller space</p>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-4xl">
                Welcome, {customerName}
              </h1>
              <p className="mt-2 text-sm text-white/85 sm:text-base">
                Your details and trip enquiries, together in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/packages" className="btn-sand">
                Explore packages <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" />
                {loggingOut ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          </div>
          </div>
        </section>

      <section className="bg-ivory-50/75 py-8 backdrop-blur-sm sm:py-10">
        <div className="container-page">
        {loadError && (
          <div role="alert" className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
            <span>Unable to load your account: {loadError}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setLoadError('');
                setRetryCount((count) => count + 1);
              }}
              className="btn-secondary px-4 py-2 text-xs"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 lg:grid-cols-[0.85fr_1.5fr]">
            <div className="h-72 animate-pulse rounded-3xl bg-white" />
            <div className="h-96 animate-pulse rounded-3xl bg-white" />
          </div>
        ) : overview ? (
          <div className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.5fr]">
            <section className="card-surface p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Profile</p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-ink-900">Your details</h2>
                </div>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft({
                        full_name: overview.profile.full_name,
                        mobile_number: overview.profile.mobile_number,
                      });
                      setSaveError('');
                      setEditing(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ivory-300 px-3 py-2 text-xs font-semibold text-forest-700 hover:bg-forest-50"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleProfileSave} className="mt-6 space-y-4">
                  {saveError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-800">{saveError}</p>}
                  <div>
                    <label htmlFor="customer-profile-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-600">Full Name</label>
                    <input
                      id="customer-profile-name"
                      required
                      minLength={2}
                      maxLength={120}
                      autoComplete="name"
                      value={draft.full_name}
                      onChange={(event) => setDraft((current) => ({ ...current, full_name: event.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label htmlFor="customer-profile-mobile" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-600">Mobile Number</label>
                    <input
                      id="customer-profile-mobile"
                      type="tel"
                      required
                      minLength={7}
                      maxLength={25}
                      pattern="[+\d\s()-]+"
                      autoComplete="tel"
                      value={draft.mobile_number}
                      onChange={(event) => setDraft((current) => ({ ...current, mobile_number: event.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" disabled={saving} className="btn-primary flex-1 px-4 py-2.5 text-xs">
                      <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setSaveError('');
                      }}
                      className="btn-secondary px-4 py-2.5 text-xs"
                    >
                      <X className="h-4 w-4" /> Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="mt-6 space-y-5">
                  <div className="flex gap-3">
                    <CircleUserRound className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Full Name</dt><dd className="mt-0.5 text-sm font-medium text-ink-900">{overview.profile.full_name}</dd></div>
                  </div>
                  <div className="flex gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Email</dt><dd className="mt-0.5 break-all text-sm font-medium text-ink-900">{user.email}</dd></div>
                  </div>
                  <div className="flex gap-3">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Mobile Number</dt><dd className="mt-0.5 text-sm font-medium text-ink-900">{overview.profile.mobile_number || 'Add a mobile number'}</dd></div>
                  </div>
                </dl>
              )}
            </section>

            <section className="card-surface overflow-hidden">
              <div className="flex flex-col justify-between gap-3 border-b border-ivory-200 p-6 sm:flex-row sm:items-center sm:px-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Travel planning</p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-ink-900">My enquiries</h2>
                </div>
                <Link to="/contact" className="btn-primary w-fit px-4 py-2.5 text-xs">
                  New enquiry <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="border-b border-ivory-200 bg-ivory-50 px-6 py-3 text-xs leading-relaxed text-ink-500 sm:px-7">
                Enquiries are trip requests, not confirmed reservations or payments. A “Confirmed” status means the agency has confirmed the itinerary with you.
              </p>
              {overview.enquiries.length === 0 ? (
                <div className="px-6 py-12 text-center sm:px-8">
                  <CalendarDays className="mx-auto h-9 w-9 text-teal-600" />
                  <h3 className="mt-3 font-serif text-xl font-semibold text-ink-900">No enquiries yet</h3>
                  <p className="mt-1 text-sm text-ink-500">When you send a trip request while signed in, it will appear here.</p>
                  <Link to="/packages" className="btn-secondary mt-5">Browse journeys</Link>
                </div>
              ) : (
                <ul className="divide-y divide-ivory-200">
                  {overview.enquiries.map((enquiry) => (
                    <li key={enquiry.id} className="p-6 sm:px-7">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-lg font-semibold text-ink-900">{enquiry.destination_or_package}</h3>
                            <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLES[enquiry.status] || STATUS_STYLES.Pending}`}>
                              {enquiry.status}
                            </span>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-500">
                            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-teal-700" />{formatTravelDate(enquiry.preferred_travel_date)}</span>
                            <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-teal-700" />{enquiry.travellers_count} traveller(s)</span>
                            <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-teal-700" />Sent {formatTravelDate(enquiry.created_at?.slice(0, 10))}</span>
                          </div>
                        </div>
                        {enquiry.tour_packages?.slug && (
                          <Link to={`/packages/${enquiry.tour_packages.slug}`} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-forest-700 hover:underline">
                            View package <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        ) : null}
        </div>
      </section>
      </div>
    </main>
  );
}
