import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Phone,
  MessageCircle,
  Eye,
  Trash2,
  X,
  Mail,
  Calendar,
  Users,
} from 'lucide-react';
import SEO from '../../components/common/SEO';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { TableRowsSkeleton } from '../../components/common/Skeletons';
import {
  deleteEnquiryAdmin,
  fetchAllEnquiriesAdmin,
  updateEnquiryAdmin,
} from '../../services/enquiriesService';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  formatDate,
  formatDateTime,
} from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

const STATUSES = ['Pending', 'Contacted', 'In Progress', 'Confirmed', 'Cancelled', 'Closed'];

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Contacted: 'bg-teal-50 text-teal-800 border-teal-200',
  'In Progress': 'bg-blue-50 text-blue-800 border-blue-200',
  Confirmed: 'bg-forest-50 text-forest-800 border-forest-200',
  Cancelled: 'bg-red-50 text-red-800 border-red-200',
  Closed: 'bg-forest-50 text-forest-800 border-forest-200',
};

export default function AdminEnquiriesPage() {
  const { toast } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('Pending');
  const [savingDetail, setSavingDetail] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAllEnquiriesAdmin()
      .then((list) => {
        if (active) setEnquiries(list);
      })
      .catch((err) => {
        if (active) toast.error(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.full_name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.destination_or_package.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [enquiries, search, statusFilter]);

  const openDetail = (item) => {
    setSelected(item);
    setStatusDraft(item.status);
    setNotesDraft(item.admin_notes || '');
  };

  const handleQuickStatus = async (item, nextStatus) => {
    try {
      const updated = await updateEnquiryAdmin(item.id, { status: nextStatus });
      setEnquiries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      if (selected?.id === updated.id) {
        setSelected(updated);
        setStatusDraft(updated.status);
      }
      toast.success(`Status updated to "${nextStatus}".`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSavingDetail(true);
    try {
      const updated = await updateEnquiryAdmin(selected.id, {
        status: statusDraft,
        admin_notes: notesDraft,
      });
      setEnquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setSelected(updated);
      toast.success('Enquiry details updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingDetail(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEnquiryAdmin(deleteTarget.id);
      setEnquiries((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      toast.success('Enquiry deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Manage Enquiries" />

      <div>
        <h1 className="font-serif text-3xl font-semibold text-ink-900">Booking Enquiries</h1>
        <p className="mt-1 text-sm text-ink-500">
          Private customer leads readable only by authorized administrators. Update pipeline status or follow up via phone/WhatsApp.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, phone, email, or destination..."
            className="input-field pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', ...STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-forest-700 text-ivory-50'
                  : 'border border-ivory-300 bg-white text-ink-700 hover:bg-ivory-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ivory-200 bg-ivory-50 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Package / Destination</th>
                <th className="px-4 py-3.5">Travel Date &amp; Pax</th>
                <th className="px-4 py-3.5">Submitted</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {loading ? (
                <TableRowsSkeleton rows={5} cols={6} />
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink-500">
                    No matching enquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-ivory-50/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-ink-900">{item.full_name}</p>
                      <p className="text-xs text-ink-500">{item.phone}</p>
                      <p className="text-xs text-ink-400">{item.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink-800">{item.destination_or_package}</p>
                      {item.budget && <p className="text-xs text-ink-500">Budget: {item.budget}</p>}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-600">
                      <p>{formatDate(item.preferred_travel_date)}</p>
                      <p className="text-ink-400">{item.travellers_count} traveller(s)</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-500">
                      {formatDateTime(item.created_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={item.status}
                        onChange={(e) => handleQuickStatus(item, e.target.value)}
                        aria-label={`Update status for ${item.full_name}`}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold focus:outline-none ${
                          STATUS_BADGE[item.status] || 'bg-ivory-100 text-ink-700'
                        }`}
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={buildTelUrl(item.phone)}
                          className="rounded-lg p-2 text-ink-600 hover:bg-ivory-100 hover:text-forest-700"
                          title="Call customer"
                        >
                          <Phone className="h-4 w-4" />
                        </a>
                        <a
                          href={buildWhatsAppUrl(
                            item.phone,
                            `Hello ${item.full_name}, following up on your travel enquiry for ${item.destination_or_package}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg p-2 text-teal-700 hover:bg-teal-50"
                          title="Message on WhatsApp"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openDetail(item)}
                          className="rounded-lg p-2 text-ink-600 hover:bg-ivory-100 hover:text-forest-700"
                          title="View full enquiry"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          title="Delete enquiry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enquiry Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-soft">
            <div className="flex items-center justify-between border-b border-ivory-200 px-6 py-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ink-900">
                  {selected.full_name}
                </h2>
                <p className="text-xs text-ink-500">
                  Submitted {formatDateTime(selected.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl p-2 text-ink-500 hover:bg-ivory-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-3 rounded-2xl bg-ivory-50 p-4 text-sm sm:grid-cols-2">
                <div className="flex items-center gap-2 text-ink-700">
                  <Phone className="h-4 w-4 text-teal-600" />
                  <a href={buildTelUrl(selected.phone)} className="font-semibold hover:underline">
                    {selected.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <Mail className="h-4 w-4 text-teal-600" />
                  <a href={`mailto:${selected.email}`} className="truncate hover:underline">
                    {selected.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <Calendar className="h-4 w-4 text-teal-600" />
                  <span>Date: {formatDate(selected.preferred_travel_date)}</span>
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <Users className="h-4 w-4 text-teal-600" />
                  <span>{selected.travellers_count} traveller(s)</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                  Requested Destination / Package
                </p>
                <p className="mt-1 font-semibold text-ink-900">
                  {selected.destination_or_package}
                </p>
                {selected.budget && (
                  <p className="mt-1 text-xs text-ink-500">Estimated budget: {selected.budget}</p>
                )}
              </div>

              {selected.message && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                    Customer Message
                  </p>
                  <p className="mt-1 whitespace-pre-line rounded-xl border border-ivory-200 bg-ivory-50 p-3.5 text-sm text-ink-700">
                    {selected.message}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <a href={buildTelUrl(selected.phone)} className="btn-secondary px-4 py-2 text-xs">
                  <Phone className="h-3.5 w-3.5" /> Call Now
                </a>
                <a
                  href={buildWhatsAppUrl(
                    selected.phone,
                    `Hello ${selected.full_name}, thank you for your enquiry about ${selected.destination_or_package}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary px-4 py-2 text-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Open WhatsApp Chat
                </a>
              </div>

              <form onSubmit={handleSaveDetails} className="space-y-4 border-t border-ivory-200 pt-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                    Enquiry Status
                  </label>
                  <select
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value)}
                    className="input-field"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Record call outcomes, quoted price, or follow-up dates..."
                    className="input-field"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="btn-secondary px-4 py-2 text-xs"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={savingDetail}
                    className="btn-primary px-5 py-2 text-xs"
                  >
                    {savingDetail ? 'Saving...' : 'Save Updates'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        description={`Remove enquiry from "${deleteTarget?.full_name}" permanently?`}
        confirmLabel="Delete Enquiry"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
