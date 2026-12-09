import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import SEO from '../../components/common/SEO';
import SafeImage from '../../components/common/SafeImage';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import ConfigurationBanner from '../../components/common/ConfigurationBanner';
import EnquiryForm from '../../components/forms/EnquiryForm';
import { WhatsAppCTA } from '../../components/common/WhatsAppButton';
import { useSettings } from '../../hooks/useSettings';
import { fetchPackageBySlug, recordPackageView } from '../../services/packagesService';
import { formatPrice } from '../../utils/formatters';
import packageDetailsFallback from '../../assets/travel/page-packages.webp';

export default function PackageDetailsPage() {
  const { slug } = useParams();
  const location = useLocation();
  const { isConfigured, settings } = useSettings();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const res = await fetchPackageBySlug(slug);
        if (!active) return;
        setPkg(res.data);
        if (res.data) {
          setActiveImage(res.data.cover_image_url);
          recordPackageView(res.data.id, location.pathname).catch((viewError) => {
            console.error('Unable to record package view:', viewError);
          });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug, isConfigured, location.pathname]);

  if (loading) {
    return (
      <TravelPageBackdrop image={packageDetailsFallback}>
        <div className="container-page py-8 sm:py-12">
          <div className="h-8 w-44 animate-pulse rounded bg-ivory-200" />
          <div className="mt-6 h-96 w-full animate-pulse rounded-3xl bg-ivory-200" />
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="h-64 animate-pulse rounded-2xl bg-ivory-200 lg:col-span-2" />
            <div className="h-64 animate-pulse rounded-2xl bg-ivory-200" />
          </div>
        </div>
      </TravelPageBackdrop>
    );
  }

  if (!isConfigured) {
    return (
      <TravelPageBackdrop image={packageDetailsFallback}>
        <SEO title="Package Details" />
        <TravelPageHero
          eyebrow="Personalized itineraries"
          title="Tour Package Details"
          description="Connect the live catalogue to view destination-specific itineraries."
        />
        <div className="container-page space-y-6 py-8 sm:py-10">
          <Link to="/packages" className="inline-flex items-center gap-2 text-sm font-semibold text-forest-700">
            <ArrowLeft className="h-4 w-4" /> Back to Packages
          </Link>
          <ConfigurationBanner />
        </div>
      </TravelPageBackdrop>
    );
  }

  if (error || !pkg) {
    return (
      <TravelPageBackdrop image={packageDetailsFallback}>
        <SEO title="Package Not Found" />
        <TravelPageHero
          eyebrow="Personalized itineraries"
          title={error ? 'Unable to Load Package' : 'Tour Package Not Found'}
          description={error || 'This itinerary may have been unpublished or moved.'}
        />
        <div className="container-page py-8 text-center sm:py-12">
          <Compass className="mx-auto h-12 w-12 text-teal-600" />
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
            Browse current packages or ask for a bespoke trip.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/packages" className="btn-primary">
              Explore All Packages
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </TravelPageBackdrop>
    );
  }

  const gallery = [
    pkg.cover_image_url,
    ...(Array.isArray(pkg.gallery_images) ? pkg.gallery_images : []),
  ].filter((url, idx, arr) => url && arr.indexOf(url) === idx);

  const highlights = Array.isArray(pkg.highlights) ? pkg.highlights : [];
  const itinerary = Array.isArray(pkg.itinerary) ? pkg.itinerary : [];
  const inclusions = Array.isArray(pkg.inclusions) ? pkg.inclusions : [];
  const exclusions = Array.isArray(pkg.exclusions) ? pkg.exclusions : [];
  const travelInfo = pkg.travel_info && typeof pkg.travel_info === 'object' ? pkg.travel_info : {};

  return (
    <TravelPageBackdrop image={pkg.cover_image_url}>
      <SEO
        title={pkg.title}
        description={pkg.short_description || pkg.description}
        image={pkg.cover_image_url}
      />

      <TravelPageHero
        eyebrow={`${pkg.category} · ${pkg.destination} (${pkg.region}) · ${pkg.duration_label}`}
        title={pkg.title}
        description={pkg.short_description || pkg.description}
        compact
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/90 hover:text-sand-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Tour Packages
          </Link>
          <div className="rounded-2xl border border-white/60 bg-ivory-50/95 px-5 py-3 shadow-card">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Indicative Price</p>
            <p className="font-serif text-2xl font-bold text-forest-700">
              {formatPrice(pkg.price, pkg.currency)}
              <span className="font-sans text-xs font-normal text-ink-500"> / person</span>
            </p>
          </div>
        </div>
      </TravelPageHero>

      <section className="py-8 sm:py-10">
        <div className="container-page grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Main Content */}
          <div className="space-y-10 lg:col-span-8">
            {/* Cover + Gallery Switcher */}
            <div>
              <div className="overflow-hidden rounded-3xl border border-ivory-300 shadow-soft">
                <SafeImage
                  src={activeImage || pkg.cover_image_url}
                  alt={pkg.title}
                  aspectRatio="aspect-[16/10]"
                  priority
                />
              </div>

              {gallery.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`overflow-hidden rounded-xl border-2 transition ${
                        activeImage === imgUrl
                          ? 'border-forest-700 ring-2 ring-forest-700/20'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={imgUrl}
                        alt={`${pkg.title} photo ${idx + 1}`}
                        aspectRatio="aspect-[4/3]"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Overview */}
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-ink-900">Journey Overview</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700 sm:text-base">
                {pkg.description}
              </p>

              {(travelInfo.best_season || travelInfo.pace || travelInfo.pickup_point) && (
                <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl bg-ivory-100 p-4 sm:grid-cols-3">
                  {travelInfo.best_season && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                        Best Season
                      </p>
                      <p className="mt-1 text-sm font-semibold text-ink-900">
                        {travelInfo.best_season}
                      </p>
                    </div>
                  )}
                  {travelInfo.pace && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                        Travel Pace
                      </p>
                      <p className="mt-1 text-sm font-semibold text-ink-900">{travelInfo.pace}</p>
                    </div>
                  )}
                  {travelInfo.pickup_point && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                        Arrival / Pickup
                      </p>
                      <p className="mt-1 text-sm font-semibold text-ink-900">
                        {travelInfo.pickup_point}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Highlights */}
            {highlights.length > 0 && (
              <div className="card-surface p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-semibold text-ink-900">
                  Experience Highlights
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-ink-700">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sand-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Day-by-Day Itinerary */}
            {itinerary.length > 0 && (
              <div className="card-surface p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-semibold text-ink-900">
                  Day-by-Day Itinerary
                </h2>
                <div className="mt-6 space-y-5 border-l-2 border-forest-100 pl-5">
                  {itinerary.map((dayItem, idx) => (
                    <div key={idx} className="relative">
                      <span className="absolute -left-[29px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-forest-700 ring-4 ring-ivory-100" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                        Day {dayItem.day || idx + 1}
                      </p>
                      <h3 className="mt-0.5 font-serif text-xl font-semibold text-ink-900">
                        {dayItem.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                        {dayItem.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inclusions & Exclusions */}
            {(inclusions.length > 0 || exclusions.length > 0) && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="card-surface p-6">
                  <h2 className="font-serif text-xl font-semibold text-forest-800">
                    What&apos;s Included
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {inclusions.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-ink-700">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card-surface p-6">
                  <h2 className="font-serif text-xl font-semibold text-ink-900">
                    What&apos;s Excluded
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {exclusions.map((exc, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-ink-600">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Booking Enquiry Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              <div className="card-surface p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
                  <Calendar className="h-4 w-4" />
                  Plan This Trip
                </div>
                <h2 className="mt-1.5 font-serif text-2xl font-semibold text-ink-900">
                  Enquire About This Package
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">
                  Send your travel dates and group size. {settings.business_name} will respond with availability and a tailored quote.
                </p>

                <div className="mt-5">
                  <EnquiryForm
                    compact
                    defaultPackageId={pkg.id}
                    defaultDestination={`${pkg.title} (${pkg.destination})`}
                  />
                </div>

                <div className="mt-4 border-t border-ivory-200 pt-4 text-center">
                  <WhatsAppCTA
                    className="w-full"
                    label="Discuss Package on WhatsApp"
                    message={`Hello ${settings.business_name}, I'm interested in "${pkg.title}" (${pkg.duration_label}, starting ${formatPrice(pkg.price, pkg.currency)}).`}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </TravelPageBackdrop>
  );
}
