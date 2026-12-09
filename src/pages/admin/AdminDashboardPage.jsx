import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Inbox,
  Clock,
  CheckCircle2,
  ArrowRight,
  Eye,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import SEO from '../../components/common/SEO';
import { PACKAGE_LIMIT } from '../../config/demoContent';
import { fetchDashboardAnalytics } from '../../services/analyticsService';
import { formatDateTime } from '../../utils/formatters';

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Contacted: 'bg-teal-50 text-teal-800 border-teal-200',
  'In Progress': 'bg-blue-50 text-blue-800 border-blue-200',
  Confirmed: 'bg-forest-50 text-forest-800 border-forest-200',
  Cancelled: 'bg-red-50 text-red-800 border-red-200',
  Closed: 'bg-forest-50 text-forest-800 border-forest-200',
};

const STATUS_COLORS = {
  Pending: '#C8A46B',
  Contacted: '#2A6F6B',
  'In Progress': '#3A7D79',
  Confirmed: '#1B3B2B',
  Cancelled: '#B54747',
  Closed: '#728079',
};

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchDashboardAnalytics()
      .then((res) => {
        if (active) setData(res);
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
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded bg-ivory-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card-surface h-28 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card-surface h-72 animate-pulse" />
          <div className="card-surface h-72 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Failed to load dashboard overview: {error}
      </div>
    );
  }

  const { summary, recentEnquiries, popularPackages, enquiriesOverTime, statusChartData } = data;

  const cards = [
    {
      label: 'Total Tour Packages',
      value: `${summary.totalPackages} / ${PACKAGE_LIMIT}`,
      sub: `${summary.publishedPackages} published live`,
      icon: Briefcase,
      tone: 'bg-forest-50 text-forest-700',
    },
    {
      label: 'Total Enquiries',
      value: summary.totalEnquiries,
      sub: 'All customer submissions',
      icon: Inbox,
      tone: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Pending Enquiries',
      value: summary.pendingEnquiries,
      sub: 'Awaiting first response',
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Contacted Enquiries',
      value: summary.contactedEnquiries,
      sub: `${summary.inProgressEnquiries} in progress · ${summary.confirmedEnquiries} confirmed · ${summary.cancelledEnquiries} cancelled · ${summary.closedEnquiries} closed`,
      icon: CheckCircle2,
      tone: 'bg-sand-100 text-sand-600',
    },
  ];

  return (
    <div className="space-y-8">
      <SEO title="Admin Overview" />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink-900">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-ink-500">
            Live metrics calculated directly from your Supabase PostgreSQL tables.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/packages" className="btn-secondary px-4 py-2 text-xs">
            Manage Packages
          </Link>
          <Link to="/admin/enquiries" className="btn-primary px-4 py-2 text-xs">
            Review Enquiries
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                    {card.label}
                  </p>
                  <p className="mt-2 font-serif text-3xl font-bold text-ink-900">{card.value}</p>
                  <p className="mt-1 text-xs text-ink-500">{card.sub}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Database-backed Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-ink-900">
                Enquiries (Last 6 Months)
              </h2>
              <p className="text-xs text-ink-500">Monthly booking requests from customers</p>
            </div>
            <TrendingUp className="h-5 w-5 text-teal-600" />
          </div>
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

        <div className="card-surface p-6">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink-900">
              Enquiries by Pipeline Status
            </h2>
            <p className="text-xs text-ink-500">Current distribution across workflow stages</p>
          </div>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" />
                <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#526059' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#526059' }} />
                <Tooltip />
                <Bar dataKey="count" name="Count" radius={[6, 6, 0, 0]}>
                  {statusChartData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#728079'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Booking Requests & Popular Packages */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="card-surface p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-ink-900">
              Recent Booking Requests
            </h2>
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentEnquiries.length === 0 ? (
            <p className="mt-6 text-sm text-ink-500">
              No booking enquiries submitted yet. Customer requests from the Contact or Package Detail pages will appear here.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ivory-200 text-xs uppercase tracking-wider text-ink-400">
                    <th className="py-2.5 pr-4">Traveller</th>
                    <th className="py-2.5 pr-4">Package / Destination</th>
                    <th className="py-2.5 pr-4">Submitted</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-200">
                  {recentEnquiries.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-ink-900">{item.full_name}</p>
                        <p className="text-xs text-ink-500">{item.phone}</p>
                      </td>
                      <td className="py-3 pr-4 text-ink-700">{item.destination_or_package}</td>
                      <td className="py-3 pr-4 text-xs text-ink-500">
                        {formatDateTime(item.created_at)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE[item.status] || 'bg-ivory-100 text-ink-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card-surface p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-ink-900">Popular Packages</h2>
            <Link
              to="/admin/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline"
            >
              Analytics <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-1 text-xs text-ink-500">
            Ranked by real database enquiry &amp; package view records
          </p>

          {popularPackages.length === 0 ? (
            <p className="mt-6 text-sm text-ink-500">No tour packages created yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {popularPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-ivory-200 bg-ivory-50 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-900">{pkg.title}</p>
                    <p className="text-xs text-ink-500">{pkg.destination}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1 text-ink-600" title="Recorded views">
                      <Eye className="h-3.5 w-3.5 text-teal-600" />
                      {pkg.views}
                    </span>
                    <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-forest-700">
                      {pkg.enquiries} enq
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
