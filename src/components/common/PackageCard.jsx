import { Link } from 'react-router-dom';
import { Clock, MapPin, ArrowRight } from 'lucide-react';
import SafeImage from './SafeImage';
import { formatPrice } from '../../utils/formatters';

export default function PackageCard({ pkg }) {
  return (
    <article className="card-surface group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <Link to={`/packages/${pkg.slug}`} className="relative block overflow-hidden">
        <SafeImage
          src={pkg.cover_image_url}
          alt={`${pkg.title} — ${pkg.destination}`}
          aspectRatio="aspect-[4/3]"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          <span className="rounded-full bg-ivory-50/95 px-3 py-1 text-xs font-semibold text-forest-700 shadow-sm backdrop-blur-sm">
            {pkg.category}
          </span>
          {pkg.is_featured && (
            <span className="rounded-full bg-sand-500 px-3 py-1 text-xs font-semibold text-ink-900 shadow-sm">
              Featured
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-500">
          <span className="inline-flex items-center gap-1 text-teal-700">
            <MapPin className="h-3.5 w-3.5" />
            {pkg.destination}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {pkg.duration_label}
          </span>
        </div>

        <Link to={`/packages/${pkg.slug}`} className="mt-2.5 block">
          <h3 className="font-serif text-xl font-semibold leading-snug text-ink-900 transition-colors group-hover:text-forest-700">
            {pkg.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-500">
          {pkg.short_description || pkg.description}
        </p>

        <div className="mt-5 flex items-end justify-between border-t border-ivory-200 pt-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">
              Starting from
            </p>
            <p className="text-lg font-bold text-forest-700">
              {formatPrice(pkg.price, pkg.currency)}
              <span className="text-xs font-normal text-ink-400"> / person</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/packages/${pkg.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-ivory-50 transition hover:bg-forest-600"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
