import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Compass } from 'lucide-react';
import SEO from '../../components/common/SEO';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import PackageCard from '../../components/common/PackageCard';
import ConfigurationBanner from '../../components/common/ConfigurationBanner';
import { PackageCardSkeleton } from '../../components/common/Skeletons';
import { PACKAGE_CATEGORIES } from '../../config/demoContent';
import { useSettings } from '../../hooks/useSettings';
import { fetchPublishedPackages } from '../../services/packagesService';
import packagesHero from '../../assets/travel/page-packages.webp';

function PackagesCatalog({
  packages,
  loading,
  error,
  isConfigured,
  initialQuery,
  initialCategory,
  onClearUrlParams,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [durationFilter, setDurationFilter] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const availableCategories = useMemo(() => {
    const set = new Set(['All', ...PACKAGE_CATEGORIES]);
    packages.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [packages]);

  const filteredPackages = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = packages.filter((pkg) => {
      const matchesText =
        !q ||
        pkg.title.toLowerCase().includes(q) ||
        pkg.destination.toLowerCase().includes(q) ||
        (pkg.region || '').toLowerCase().includes(q) ||
        (pkg.short_description || '').toLowerCase().includes(q);

      const matchesCategory = category === 'All' || pkg.category === category;

      const days = Number(pkg.duration_days) || 0;
      const matchesDuration =
        durationFilter === 'All' ||
        (durationFilter === 'short' && days <= 4) ||
        (durationFilter === 'medium' && days >= 5 && days <= 6) ||
        (durationFilter === 'long' && days >= 7);

      return matchesText && matchesCategory && matchesDuration;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'duration_asc') {
      sorted.sort((a, b) => Number(a.duration_days) - Number(b.duration_days));
    } else {
      sorted.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
    }
    return sorted;
  }, [packages, query, category, durationFilter, sortBy]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    setDurationFilter('All');
    setSortBy('featured');
    onClearUrlParams();
  };

  return (
    <>
      <TravelPageHero
        eyebrow="Database-driven catalogue"
        title="Curated Tour Packages"
        description="Filter by destination, travel style, trip duration, or price. Every itinerary can be personalized on enquiry."
      >
          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search destination or package..."
                className="input-field pl-10"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field"
                aria-label="Filter by category"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value)}
                className="input-field"
                aria-label="Filter by duration"
              >
                <option value="All">Any Duration</option>
                <option value="short">1 – 4 Days</option>
                <option value="medium">5 – 6 Days</option>
                <option value="long">7+ Days</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-field"
                aria-label="Sort packages"
              >
                <option value="featured">Sort: Featured First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="duration_asc">Duration: Shortest First</option>
              </select>
            </div>
          </div>
      </TravelPageHero>

      <section className="py-8 sm:py-10">
        <div className="container-page">
          {!isConfigured && (
            <div className="mb-8">
              <ConfigurationBanner />
            </div>
          )}

          {error && (
            <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              Failed to load tour packages: {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              <PackageCardSkeleton />
              <PackageCardSkeleton />
              <PackageCardSkeleton />
              <PackageCardSkeleton />
              <PackageCardSkeleton />
              <PackageCardSkeleton />
            </div>
          ) : filteredPackages.length === 0 ? (
            <div className="rounded-2xl border border-ivory-300 bg-white p-12 text-center">
              <Compass className="mx-auto h-10 w-10 text-teal-600" />
              <h2 className="mt-3 font-serif text-2xl font-semibold text-ink-900">
                {isConfigured ? 'No matching packages found' : 'Connect Supabase to Display Packages'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
                {isConfigured
                  ? 'Try broadening your search filters or ask us to craft a custom itinerary for your preferred destination.'
                  : 'Once your Supabase URL, key, and SQL seed script are configured, up to 50 published tour packages load directly from the database.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {(query || category !== 'All' || durationFilter !== 'All') && (
                  <button type="button" onClick={clearFilters} className="btn-secondary">
                    <SlidersHorizontal className="h-4 w-4" />
                    Reset Filters
                  </button>
                )}
                <Link to="/contact" className="btn-primary">
                  Request Custom Package
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6 flex items-center justify-between text-xs font-medium text-ink-500">
                <span>
                  Showing <strong>{filteredPackages.length}</strong> published{' '}
                  {filteredPackages.length === 1 ? 'package' : 'packages'}
                </span>
                {(query || category !== 'All' || durationFilter !== 'All') && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-semibold text-forest-700 hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {filteredPackages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default function PackagesPage() {
  const { isConfigured } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(isConfigured);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isConfigured) return undefined;
    let active = true;
    fetchPublishedPackages()
      .then((res) => {
        if (active) setPackages(res.data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isConfigured]);

  const initialQuery = searchParams.get('q') || searchParams.get('destination') || '';
  const initialCategory = searchParams.get('category') || 'All';

  return (
    <TravelPageBackdrop image={packagesHero}>
      <SEO
        title="Tour Packages"
        description="Browse curated domestic and international tour packages with transparent pricing, durations, and day-by-day itineraries."
      />
      <PackagesCatalog
        key={searchParams.toString()}
        packages={packages}
        loading={loading}
        error={error}
        isConfigured={isConfigured}
        initialQuery={initialQuery}
        initialCategory={initialCategory}
        onClearUrlParams={() => setSearchParams({})}
      />
    </TravelPageBackdrop>
  );
}
