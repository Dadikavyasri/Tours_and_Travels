import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Activity, Eye, Inbox, Briefcase, AlertCircle, CheckCircle2 } from 'lucide-react';
import SEO from '../../components/common/SEO';
import { fetchDashboardAnalytics } from '../../services/analyticsService';
import { gaMeasurementId, isGA4Configured } from '../../lib/analytics';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardAnalytics()
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-52 animate-pulse rounded bg-ivory-200" />
        <div className="card-surface h-64 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Unable to load analytics: {error}
      </div>
    );
  }

  const { summary, popularPackages, categoryBreakdown, enquiriesOverTime } = data;

  return (
    <div className="space-y-8">
      <SEO title="Analytics & Performance" />

      <div>
        <h1 className="font-serif text-3xl font-semibold text-ink-900">
          Analytics &amp; Performance
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Real-time enquiry and package interest metrics computed strictly from Supabase database records.
        </p>
      </div>

      {/* GA4 Status Banner — Never fabricates visitor statistics */}
      <div
        className={`rounded-2xl border p-5 ${
          isGA4Configured
            ? 'border-forest-200 bg-forest-50/70 text-forest-900'
            : 'border-sand-400/70 bg-sand-100 text-ink-900'
        }`}
      >
        <div className="flex items-start gap-3">
          {isGA4Configured ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-sand-600" />
          )}
          <div className="text-sm">
            {isGA4Configured ? (
              <>
                <p className="font-semibold">
                  Google Analytics 4 Connected ({gaMeasurementId})
                </p>
                <p className="mt-1 text-xs text-ink-600">
                  Page views are being sent to GA4. View detailed traffic acquisition and demographics in your Google Analytics console.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold">
                  External Visitor Analytics (Google Analytics 4) Not Connected
                </p>
                <p className="mt-1 text-xs text-ink-700">
                  No <code className="font-semibold">VITE_GA_MEASUREMENT_ID</code> is configured in your environment. External visitor traffic metrics are omitted rather than estimated. Internal package view events and enquiry conversions below are 100% database-backed.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-surface p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Recorded Package Views
            </p>
            <p className="mt-1.5 font-serif text-3xl font-bold text-ink-900">
              {summary.totalViews}
            </p>
          </div>
          <Eye className="h-8 w-8 text-teal-600" />
        </div>
        <div className="card-surface p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Total Enquiries
            </p>
            <p className="mt-1.5 font-serif text-3xl font-bold text-ink-900">
              {summary.totalEnquiries}
            </p>
          </div>
          <Inbox className="h-8 w-8 text-forest-700" />
        </div>
        <div className="card-surface p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Published Packages
            </p>
            <p className="mt-1.5 font-serif text-3xl font-bold text-ink-900">
              {summary.publishedPackages}
            </p>
          </div>
          <Briefcase className="h-8 w-8 text-sand-600" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h2 className="font-serif text-xl font-semibold text-ink-900">
            Packages by Category
          </h2>
          <p className="text-xs text-ink-500">Inventory distribution across travel categories</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#526059' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  tick={{ fontSize: 11, fill: '#39463F' }}
                />
                <Tooltip />
                <Bar dataKey="count" name="Packages" fill="#2A6F6B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="font-serif text-xl font-semibold text-ink-900">
            Monthly Enquiry Volume
          </h2>
          <p className="text-xs text-ink-500">Actual enquiry records submitted over 6 months</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enquiriesOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#526059' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#526059' }} />
                <Tooltip />
                <Bar dataKey="enquiries" name="Enquiries" fill="#1B3B2B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Package Performance Table */}
      <div className="card-surface overflow-hidden">
        <div className="border-b border-ivory-200 px-6 py-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-teal-600" />
          <h2 className="font-serif text-xl font-semibold text-ink-900">
            Package Performance Summary
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ivory-200 bg-ivory-50 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-6 py-3">Package</th>
                <th className="px-6 py-3">Destination</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Recorded Views</th>
                <th className="px-6 py-3 text-right">Linked Enquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {popularPackages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-ink-500">
                    No package metrics recorded yet.
                  </td>
                </tr>
              ) : (
                popularPackages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td className="px-6 py-3.5 font-semibold text-ink-900">{pkg.title}</td>
                    <td className="px-6 py-3.5 text-ink-600">{pkg.destination}</td>
                    <td className="px-6 py-3.5 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          pkg.is_published
                            ? 'bg-forest-50 text-forest-700'
                            : 'bg-ivory-200 text-ink-600'
                        }`}
                      >
                        {pkg.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold text-ink-800">{pkg.views}</td>
                    <td className="px-6 py-3.5 text-right font-semibold text-forest-700">
                      {pkg.enquiries}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
