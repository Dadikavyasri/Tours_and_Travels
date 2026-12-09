import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, ArrowRight } from 'lucide-react';
import SEO from '../../components/common/SEO';
import SafeImage from '../../components/common/SafeImage';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import { DEMO_DESTINATIONS } from '../../config/demoContent';
import { useSettings } from '../../hooks/useSettings';
import { fetchPublishedPackages } from '../../services/packagesService';
import destinationsHero from '../../assets/travel/page-destinations.webp';

export default function DestinationsPage() {
  const { isConfigured } = useSettings();
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [livePackages, setLivePackages] = useState([]);
  const [packagesError, setPackagesError] = useState('');

  useEffect(() => {
    if (!isConfigured) return undefined;
    let active = true;
    fetchPublishedPackages()
      .then((res) => {
        if (active) {
          setLivePackages(res.data || []);
          setPackagesError('');
        }
      })
      .catch((error) => {
        if (active) setPackagesError(error.message);
      });
    return () => {
      active = false;
    };
  }, [isConfigured]);

  const destinations = useMemo(() => {
    const map = new Map();
    DEMO_DESTINATIONS.forEach((d) => {
      map.set(d.name.toLowerCase(), { ...d, packageCount: 0 });
    });

    livePackages.forEach((pkg) => {
      const key = (pkg.destination || '').trim().toLowerCase();
      if (!key) return;
      if (map.has(key)) {
        const existing = map.get(key);
        existing.packageCount += 1;
      } else {
        map.set(key, {
          name: pkg.destination,
          region: pkg.region || 'Featured',
          category: pkg.category || 'Luxury Escapes',
          summary: pkg.short_description || pkg.description,
          image: pkg.cover_image_url,
          packageCount: 1,
        });
      }
    });

    return Array.from(map.values());
  }, [livePackages]);

  const categories = useMemo(() => {
    const set = new Set(['All']);
    destinations.forEach((d) => {
      if (d.category) set.add(d.category);
    });
    return Array.from(set);
  }, [destinations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return destinations.filter((dest) => {
      const matchesSearch =
        !q ||
        dest.name.toLowerCase().includes(q) ||
        dest.summary.toLowerCase().includes(q) ||
        dest.region.toLowerCase().includes(q);
      const matchesRegion = regionFilter === 'All' || dest.region === regionFilter;
      const matchesCat = categoryFilter === 'All' || dest.category === categoryFilter;
      return matchesSearch && matchesRegion && matchesCat;
    });
  }, [destinations, search, regionFilter, categoryFilter]);

  return (
    <TravelPageBackdrop image={destinationsHero}>
      <SEO
        title="Destinations"
        description="Explore curated domestic and international travel destinations across India, Asia, and Europe."
      />

      <TravelPageHero
        eyebrow="Where we travel"
        title="Curated Destinations"
        description="Select a region or travel theme to browse available itineraries, or contact us for a tailor-made route."
      >
          {/* Search & Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-card md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destinations..."
                className="input-field pl-10"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="input-field"
                aria-label="Filter by region"
              >
                <option value="All">All Regions</option>
                <option value="India">India</option>
                <option value="International">International</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="input-field"
                aria-label="Filter by category"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Travel Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
      </TravelPageHero>

      <section className="py-8 sm:py-10">
        <div className="container-page">
          {packagesError && (
            <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              Published tour packages could not be loaded: {packagesError}
            </p>
          )}
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-ivory-300 bg-white p-12 text-center">
              <p className="font-serif text-2xl font-semibold text-ink-900">
                No destinations match your filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setRegionFilter('All');
                  setCategoryFilter('All');
                }}
                className="btn-secondary mt-4"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((dest) => (
                <article
                  key={dest.name}
                  className="card-surface group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
                >
                  <div className="relative overflow-hidden">
                    <SafeImage
                      src={dest.image}
                      alt={`${dest.name} landscape`}
                      aspectRatio="aspect-[16/10]"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-ivory-50/95 px-3 py-1 text-xs font-semibold text-forest-700">
                      {dest.region}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between text-xs font-medium text-teal-700">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {dest.category}
                      </span>
                      {dest.packageCount > 0 && (
                        <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-forest-700">
                          {dest.packageCount} {dest.packageCount === 1 ? 'package' : 'packages'}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 font-serif text-2xl font-semibold text-ink-900">
                      {dest.name}
                    </h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-500">
                      {dest.summary}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-ivory-200 pt-4">
                      <Link
                        to={`/packages?destination=${encodeURIComponent(dest.name)}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-teal-700"
                      >
                        View Packages <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/contact?destination=${encodeURIComponent(dest.name)}`}
                        className="text-xs font-semibold text-ink-500 hover:text-forest-700"
                      >
                        Enquire
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </TravelPageBackdrop>
  );
}
