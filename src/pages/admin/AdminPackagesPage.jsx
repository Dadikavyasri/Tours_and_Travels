import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
} from 'lucide-react';
import SEO from '../../components/common/SEO';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PackageFormModal from '../../components/admin/PackageFormModal';
import { TableRowsSkeleton } from '../../components/common/Skeletons';
import { PACKAGE_LIMIT } from '../../config/demoContent';
import {
  createPackageAdmin,
  deletePackageAdmin,
  fetchAllPackagesAdmin,
  updatePackageAdmin,
} from '../../services/packagesService';
import { formatPrice } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

export default function AdminPackagesPage() {
  const { toast } = useToast();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAllPackagesAdmin()
      .then((list) => {
        if (active) setPackages(list);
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
    if (!q) return packages;
    return packages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [packages, search]);

  const atLimit = packages.length >= PACKAGE_LIMIT;

  const handleSave = async (payload) => {
    try {
      if (editingPkg) {
        const { data: updated, storageCleanupErrors = [] } = await updatePackageAdmin(
          editingPkg.id,
          payload
        );
        setPackages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        if (storageCleanupErrors.length > 0) {
          toast.error(`Package saved, but an old image could not be removed: ${storageCleanupErrors.join('; ')}`);
        } else {
          toast.success('Tour package updated.');
        }
      } else {
        const created = await createPackageAdmin(payload);
        setPackages((prev) => [created, ...prev]);
        toast.success('Tour package created.');
      }
      setModalOpen(false);
      setEditingPkg(null);
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const togglePublish = async (pkg) => {
    try {
      const { data: updated, storageCleanupErrors = [] } = await updatePackageAdmin(pkg.id, {
        is_published: !pkg.is_published,
      });
      setPackages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      if (storageCleanupErrors.length > 0) {
        toast.error(`Package visibility updated, but an old image could not be removed: ${storageCleanupErrors.join('; ')}`);
      } else {
        toast.success(
          updated.is_published ? 'Package published to website.' : 'Package unpublished (draft).'
        );
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { storageCleanupErrors = [] } = await deletePackageAdmin(deleteTarget.id);
      setPackages((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      if (storageCleanupErrors.length > 0) {
        toast.error(`Package deleted, but an image could not be removed from Storage: ${storageCleanupErrors.join('; ')}`);
      } else {
        toast.success('Tour package deleted.');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Manage Tour Packages" />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink-900">Tour Packages</h1>
          <p className="mt-1 text-sm text-ink-500">
            Create, edit, publish, or remove packages. Capacity:{' '}
            <strong className={atLimit ? 'text-red-600' : 'text-forest-700'}>
              {packages.length} / {PACKAGE_LIMIT} packages
            </strong>
          </p>
        </div>

        <button
          type="button"
          disabled={atLimit}
          onClick={() => {
            setEditingPkg(null);
            setModalOpen(true);
          }}
          className="btn-primary"
          title={atLimit ? `Maximum ${PACKAGE_LIMIT} packages limit reached` : 'Add new package'}
        >
          <Plus className="h-4 w-4" />
          {atLimit ? `Limit Reached (${PACKAGE_LIMIT})` : 'Add Tour Package'}
        </button>
      </div>

      {/* Search bar */}
      <div className="card-surface p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages by title, destination, or category..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ivory-200 bg-ivory-50 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3.5">Package</th>
                <th className="px-4 py-3.5">Destination</th>
                <th className="px-4 py-3.5">Duration</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Visibility</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {loading ? (
                <TableRowsSkeleton rows={5} cols={6} />
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink-500">
                    No packages found. Click &ldquo;Add Tour Package&rdquo; to create your first itinerary.
                  </td>
                </tr>
              ) : (
                filtered.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-ivory-50/60">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={pkg.cover_image_url}
                          alt={pkg.title}
                          loading="lazy"
                          decoding="async"
                          className="h-12 w-16 shrink-0 rounded-lg border border-ivory-200 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-ink-900">{pkg.title}</p>
                          <p className="text-xs text-ink-500">{pkg.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-ink-700">{pkg.destination}</td>
                    <td className="px-4 py-3.5 text-xs text-ink-600">{pkg.duration_label}</td>
                    <td className="px-4 py-3.5 font-semibold text-forest-700">
                      {formatPrice(pkg.price, pkg.currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => togglePublish(pkg)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          pkg.is_published
                            ? 'border-forest-200 bg-forest-50 text-forest-700 hover:bg-forest-100'
                            : 'border-ivory-300 bg-ivory-100 text-ink-600 hover:bg-ivory-200'
                        }`}
                      >
                        {pkg.is_published ? (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Draft
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {pkg.is_published && (
                          <a
                            href={`/packages/${pkg.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg p-2 text-ink-500 hover:bg-ivory-100 hover:text-forest-700"
                            title="View live package"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPkg(pkg);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-2 text-ink-600 hover:bg-ivory-100 hover:text-forest-700"
                          title="Edit package"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pkg)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          title="Delete package"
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

      <PackageFormModal
        open={modalOpen}
        initialPackage={editingPkg}
        onClose={() => {
          setModalOpen(false);
          setEditingPkg(null);
        }}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Tour Package"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"? Existing enquiries referencing it will remain intact.`}
        confirmLabel="Delete Package"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
