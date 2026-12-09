import { Database, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ConfigurationBanner({
  title = 'Supabase Database Not Connected Yet',
  message = 'Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file and run the SQL migrations in supabase/migrations/ to enable live packages, gallery uploads, enquiries, and admin authentication.',
  compact = false,
}) {
  return (
    <div
      role="status"
      className={`rounded-2xl border border-sand-400/70 bg-sand-100/90 text-ink-900 ${
        compact ? 'px-4 py-3 text-xs' : 'p-5 text-sm'
      }`}
    >
      <div className="flex items-start gap-3">
        <Database className="mt-0.5 h-5 w-5 shrink-0 text-sand-600" />
        <div className="space-y-1">
          <p className="font-semibold text-ink-900">{title}</p>
          <p className="leading-relaxed text-ink-700">{message}</p>
          {!compact && (
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-medium text-forest-700">
              <span>See README.md &amp; .env.example for setup steps</span>
              <Link to="/contact" className="inline-flex items-center gap-1 underline hover:text-forest-900">
                Contact Page <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
