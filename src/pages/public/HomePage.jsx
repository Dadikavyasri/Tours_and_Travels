import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Compass,
  Clock,
  Star,
  CalendarCheck,
} from 'lucide-react';
import SEO from '../../components/common/SEO';
import SafeImage from '../../components/common/SafeImage';
import PackageCard from '../../components/common/PackageCard';
import ConfigurationBanner from '../../components/common/ConfigurationBanner';
import { PackageCardSkeleton } from '../../components/common/Skeletons';
import { WhatsAppCTA } from '../../components/common/WhatsAppButton';
import { useSettings } from '../../hooks/useSettings';
import {
  DEMO_DESTINATIONS,
  DEMO_TESTIMONIALS,
  PACKAGE_CATEGORIES,
  TRAVEL_EXPERIENCES,
} from '../../config/demoContent';
import { fetchPublishedPackages } from '../../services/packagesService';

export default function HomePage() {
  const { settings, isConfigured } = useSettings();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [packages, setPackages] = useState([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [packagesError, setPackagesError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isConfigured) {
        setLoadingPackages(false);
        return;
      }
      try {
        const res = await fetchPublishedPackages();
        if (active) setPackages(res.data.slice(0, 6));
      } catch (err) {
        if (active) setPackagesError(err.message);
      } finally {
        if (active) setLoadingPackages(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [isConfigured]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    navigate(`/packages${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const featuredSections = settings.featured_sections || {};
  const whyChooseList = Array.isArray(settings.why_choose_us) ? settings.why_choose_us : [];

  return (
    <>
      <SEO
        title="Home"
        description={settings.hero_subtitle}
        image={settings.hero_image_url}
      />

      {/* Hero Section */}
      <section className="relative flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-forest-900">
        <div className="absolute inset-0">
          <SafeImage
            src={settings.hero_image_url}
            alt="Scenic luxury travel landscape"
            priority
            wrapperClassName="h-full w-full"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-900/70 via-forest-900/50 to-forest-900/80" />
        </div>

        <div className="container-page relative z-10 w-full py-10 sm:py-14 lg:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-sand-400/40 bg-forest-900/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-sand-400 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {settings.tagline}
            </span>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight text-ivory-50 sm:text-5xl lg:text-6xl">
              {settings.hero_title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory-100/90 sm:text-lg">
              {settings.hero_subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/packages" className="btn-sand">
                Explore Packages
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ivory-100/40 bg-white/10 px-6 py-3 text-sm font-semibold text-ivory-50 backdrop-blur-sm transition hover:bg-white/20"
              >
                <CalendarCheck className="h-4 w-4" />
                Plan Your Trip
              </Link>
            </div>
          </div>

          {/* Search Interface */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-12 rounded-2xl border border-ivory-200/30 bg-ivory-50/95 p-4 shadow-soft backdrop-blur-md sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
              <div className="md:col-span-5">
                <label htmlFor="hero-search-input" className="sr-only">
                  Search destinations or tour packages
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    id="hero-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Where would you like to travel? (e.g., Kerala, Bali, Alps)"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div className="md:col-span-4">
                <label htmlFor="hero-category-select" className="sr-only">
                  Filter by travel category
                </label>
                <select
                  id="hero-category-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Travel Styles</option>
                  {PACKAGE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <button type="submit" className="btn-primary w-full justify-center py-2.5">
                  Find Journeys
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Featured Destinations */}
      {featuredSections.show_destinations !== false && (
        <section className="py-16 sm:py-20">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                  Handpicked Regions
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-ink-900 sm:text-4xl">
                  Featured Destinations
                </h2>
              </div>
              <Link
                to="/destinations"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-teal-700"
              >
                View All Destinations <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {DEMO_DESTINATIONS.slice(0, 4).map((dest) => (
                <Link
                  key={dest.name}
                  to={`/packages?destination=${encodeURIComponent(dest.name)}`}
                  className="group relative overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-card"
                >
                  <SafeImage
                    src={dest.image}
                    alt={`${dest.name} travel destination`}
                    aspectRatio="aspect-[4/5]"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-900/85 via-forest-900/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-ivory-50">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-sand-400">
                      <MapPin className="h-3 w-3" />
                      {dest.region}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-ivory-50">
                      {dest.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ivory-200/90">
                      {dest.summary}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular Tour Packages (Supabase-driven) */}
      {featuredSections.show_packages !== false && (
        <section className="border-y border-ivory-300/70 bg-ivory-200/60 py-16 sm:py-20">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                  Curated Itineraries
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-ink-900 sm:text-4xl">
                  Popular Tour Packages
                </h2>
              </div>
              <Link
                to="/packages"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-teal-700"
              >
                Explore All Packages <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {!isConfigured && (
              <div className="mt-8">
                <ConfigurationBanner />
              </div>
            )}

            {packagesError && (
              <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
                Unable to load live tour packages: {packagesError}
              </div>
            )}

            {isConfigured && loadingPackages && (
              <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                <PackageCardSkeleton />
                <PackageCardSkeleton />
                <PackageCardSkeleton />
              </div>
            )}

            {isConfigured && !loadingPackages && !packagesError && packages.length === 0 && (
              <div className="mt-8 rounded-2xl border border-ivory-300 bg-white p-10 text-center">
                <Compass className="mx-auto h-10 w-10 text-teal-600" />
                <h3 className="mt-3 font-serif text-2xl font-semibold text-ink-900">
                  No Published Packages Yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
                  Run the seed SQL script or add packages from the Admin Dashboard to showcase itineraries here.
                </p>
                <Link to="/contact" className="btn-primary mt-5">
                  Request a Custom Itinerary
                </Link>
              </div>
            )}

            {packages.length > 0 && (
              <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
              Our Approach
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink-900 sm:text-4xl">
              Why Travel With {settings.business_name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
              Calm, attentive trip planning focused on transparent pricing, vetted properties, and personal assistance.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseList.map((item, index) => {
              const Icons = [Sparkles, Compass, ShieldCheck, Clock];
              const Icon = Icons[index % Icons.length];
              return (
                <div key={item.title} className="card-surface p-6 transition hover:shadow-soft">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-ink-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Travel Experiences */}
      {featuredSections.show_experiences !== false && (
        <section className="border-t border-ivory-300/70 bg-forest-900 py-16 text-ivory-100 sm:py-20">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-sand-400">
                  Curated Moments
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-ivory-50 sm:text-4xl">
                  Signature Travel Experiences
                </h2>
              </div>
              <Link
                to="/stories"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sand-400 hover:text-sand-200"
              >
                Read Travel Guides <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TRAVEL_EXPERIENCES.map((exp) => (
                <div
                  key={exp.title}
                  className="overflow-hidden rounded-2xl border border-forest-700 bg-forest-800/70"
                >
                  <SafeImage
                    src={exp.image}
                    alt={exp.title}
                    aspectRatio="aspect-[4/3]"
                  />
                  <div className="p-5">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-sand-400">
                      {exp.category}
                    </span>
                    <h3 className="mt-1.5 font-serif text-xl font-semibold text-ivory-50">
                      {exp.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ivory-200/80">
                      {exp.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials Preview (Clearly labelled demo content) */}
      {featuredSections.show_testimonials !== false && (
        <section className="py-16 sm:py-20">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                  Traveller Notes (Demo Placeholders)
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-ink-900 sm:text-4xl">
                  What Travellers Value
                </h2>
              </div>
              <Link
                to="/testimonials"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-teal-700"
              >
                View All Demo Reviews <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {DEMO_TESTIMONIALS.slice(0, 3).map((item) => (
                <article key={item.id} className="card-surface flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1 text-sand-500" aria-label="Sample rating">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sand-600">
                        Demo Sample
                      </span>
                    </div>
                    <p className="mt-4 text-sm italic leading-relaxed text-ink-700">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 border-t border-ivory-200 pt-4">
                    <p className="text-sm font-semibold text-ink-900">{item.author}</p>
                    <p className="text-xs text-ink-500">{item.location}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Strong Booking CTA */}
      <section className="pb-20">
        <div className="container-page">
          <div className="overflow-hidden rounded-3xl border border-forest-700/15 bg-gradient-to-br from-forest-800 via-forest-700 to-teal-700 p-8 text-ivory-50 shadow-soft sm:p-12 lg:p-14">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-sand-400">
                  Personalized Planning
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-ivory-50 sm:text-4xl">
                  Ready to Map Out Your Next Journey?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ivory-100/90 sm:text-base">
                  Share your dates, preferred pace, and group size. We will prepare a custom itinerary and transparent quote—with no obligation.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link to="/contact" className="btn-sand">
                  Request a Custom Quote
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <WhatsAppCTA
                  variant="solid"
                  className="!bg-white/15 !text-ivory-50 hover:!bg-white/25"
                  label="Chat on WhatsApp"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
