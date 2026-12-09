import { useEffect, useState } from 'react';
import { Plus, Upload, Trash2, Eye, EyeOff, Edit3, X, FolderPlus } from 'lucide-react';
import SEO from '../../components/common/SEO';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  createGalleryCategoryAdmin,
  createGalleryImageAdmin,
  deleteGalleryCategoryAdmin,
  deleteGalleryImageAdmin,
  fetchGalleryAdmin,
  updateGalleryCategoryAdmin,
  updateGalleryImageAdmin,
} from '../../services/galleryService';
import { deleteImageFromStorage, uploadImageToStorage } from '../../services/storageService';
import { slugify } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

export default function AdminGalleryPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newCatName, setNewCatName] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [creatingCat, setCreatingCat] = useState(false);
  const [categoryDeleteTarget, setCategoryDeleteTarget] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingImage, setEditingImage] = useState(null);
  const [formState, setFormState] = useState({
    category_id: '',
    title: '',
    caption: '',
    alt_text: '',
    image_url: '',
    storage_path: '',
    is_published: true,
    sort_order: 0,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchGalleryAdmin()
      .then((res) => {
        if (!active) return;
        setCategories(res.categories);
        setImages(res.images);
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

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const name = newCatName.trim();
    if (!name) {
      toast.error('Enter a category name.');
      return;
    }
    setCreatingCat(true);
    try {
      const payload = {
        name,
        slug: slugify(name),
        sort_order: editingCategory?.sort_order ?? categories.length + 1,
      };
      if (editingCategory) {
        const updated = await updateGalleryCategoryAdmin(editingCategory.id, payload);
        setCategories((prev) =>
          prev.map((category) => (category.id === updated.id ? updated : category))
        );
        toast.success(`Category "${updated.name}" updated.`);
      } else {
        const created = await createGalleryCategoryAdmin(payload);
        setCategories((prev) => [...prev, created]);
        toast.success(`Category "${created.name}" created.`);
      }
      setNewCatName('');
      setEditingCategory(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreatingCat(false);
    }
  };

  const confirmDeleteCategory = async () => {
    if (!categoryDeleteTarget) return;
    setDeletingCategory(true);
    try {
      const target = categoryDeleteTarget;
      const categoryImages = images.filter((image) => image.category_id === target.id);
      await deleteGalleryCategoryAdmin(target.id);
      setCategories((prev) => prev.filter((category) => category.id !== target.id));
      setImages((prev) => prev.filter((image) => image.category_id !== target.id));
      setCategoryDeleteTarget(null);
      if (editingCategory?.id === target.id) {
        setEditingCategory(null);
        setNewCatName('');
      }

      const storagePaths = categoryImages.map((image) => image.storage_path).filter(Boolean);
      const results = await Promise.allSettled(
        storagePaths.map((path) => deleteImageFromStorage(path, 'gallery-images'))
      );
      const failures = results
        .filter((result) => result.status === 'rejected')
        .map((result) => result.reason.message);
      if (failures.length > 0) {
        toast.error(`Category removed, but some stored images could not be deleted: ${failures.join('; ')}`);
      } else {
        toast.success(`Category "${target.name}" and its photos were removed.`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingCategory(false);
    }
  };

  const openNewImageModal = () => {
    setEditingImage(null);
    setFormState({
      category_id: categories[0]?.id || '',
      title: '',
      caption: '',
      alt_text: '',
      image_url: '',
      storage_path: '',
      is_published: true,
      sort_order: images.length + 1,
    });
    setFormOpen(true);
  };

  const openEditModal = (img) => {
    setEditingImage(img);
    setFormState({
      category_id: img.category_id,
      title: img.title || '',
      caption: img.caption || '',
      alt_text: img.alt_text || '',
      image_url: img.image_url || '',
      storage_path: img.storage_path || '',
      is_published: img.is_published !== false,
      sort_order: img.sort_order ?? 0,
    });
    setFormOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { publicUrl, storagePath } = await uploadImageToStorage(file, 'gallery-images', 'photos');
      setFormState((prev) => ({
        ...prev,
        image_url: publicUrl,
        storage_path: storagePath,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
        alt_text: prev.alt_text || file.name.replace(/\.[^/.]+$/, ''),
      }));
      toast.success('Photo uploaded to Supabase Storage.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveImage = async (e) => {
    e.preventDefault();
    if (!formState.category_id || !formState.title.trim() || !formState.image_url.trim()) {
      toast.error('Category, title, and image are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        category_id: formState.category_id,
        title: formState.title.trim(),
        caption: formState.caption.trim(),
        alt_text: formState.alt_text.trim() || formState.title.trim(),
        image_url: formState.image_url.trim(),
        storage_path: formState.storage_path || '',
        is_published: formState.is_published,
        sort_order: Number(formState.sort_order) || 0,
      };

      if (editingImage) {
        const updated = await updateGalleryImageAdmin(editingImage.id, payload);
        setImages((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        if (editingImage.storage_path && editingImage.storage_path !== payload.storage_path) {
          try {
            await deleteImageFromStorage(editingImage.storage_path, 'gallery-images');
            toast.success('Gallery photo updated.');
          } catch (err) {
            toast.error(`Photo saved, but its previous image could not be deleted: ${err.message}`);
          }
        } else {
          toast.success('Gallery photo updated.');
        }
      } else {
        const created = await createGalleryImageAdmin(payload);
        setImages((prev) => [created, ...prev]);
        toast.success('Gallery photo added.');
      }
      setFormOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (img) => {
    try {
      const updated = await updateGalleryImageAdmin(img.id, { is_published: !img.is_published });
      setImages((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      toast.success(updated.is_published ? 'Photo published.' : 'Photo hidden.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteGalleryImageAdmin(deleteTarget.id);
      setImages((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
      if (deleteTarget.storage_path) {
        try {
          await deleteImageFromStorage(deleteTarget.storage_path, 'gallery-images');
        } catch (err) {
          toast.error(`Photo record deleted, but its stored image could not be removed: ${err.message}`);
          return;
        }
      }
      toast.success('Gallery photo deleted.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <SEO title="Manage Photo Gallery" />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink-900">Gallery Management</h1>
          <p className="mt-1 text-sm text-ink-500">
            Organize categories, upload photos to Supabase Storage, and control public gallery visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewImageModal}
          disabled={categories.length === 0}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add Gallery Photo
        </button>
      </div>

      {/* Categories Panel */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink-900">Gallery Categories</h2>
        <form onSubmit={handleSaveCategory} className="flex flex-col gap-3 sm:flex-row max-w-lg">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New category name (e.g., Wildlife Safaris)"
            className="input-field flex-1"
            aria-label="Gallery category name"
            required
          />
          <button type="submit" disabled={creatingCat} className="btn-secondary px-5 py-2.5 text-xs">
            <FolderPlus className="h-4 w-4" />
            {creatingCat ? (editingCategory ? 'Saving...' : 'Adding...') : editingCategory ? 'Save Category' : 'Add Category'}
          </button>
          {editingCategory && (
            <button
              type="button"
              onClick={() => {
                setEditingCategory(null);
                setNewCatName('');
              }}
              className="btn-secondary px-5 py-2.5 text-xs"
            >
              Cancel
            </button>
          )}
        </form>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-full border border-ivory-300 bg-ivory-50 px-3.5 py-1.5 text-xs font-semibold text-ink-800"
            >
              <span>{cat.name}</span>
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(cat);
                  setNewCatName(cat.name);
                }}
                className="text-ink-400 hover:text-forest-700"
                title={`Edit ${cat.name}`}
                aria-label={`Edit ${cat.name}`}
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCategoryDeleteTarget(cat)}
                className="text-ink-400 hover:text-red-600"
                title={`Delete ${cat.name}`}
                aria-label={`Delete ${cat.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Images Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-surface h-64 animate-pulse" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="card-surface p-12 text-center text-sm text-ink-500">
          No gallery photos yet. Click &ldquo;Add Gallery Photo&rdquo; to upload your first travel photograph.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img) => (
            <div key={img.id} className="card-surface overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] bg-ivory-200">
                <img
                  src={img.image_url}
                  alt={img.alt_text || img.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    img.is_published
                      ? 'bg-forest-700 text-ivory-50'
                      : 'bg-white/90 text-ink-700'
                  }`}
                >
                  {img.is_published ? 'Published' : 'Hidden'}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                  {img.gallery_categories?.name || 'Uncategorized'}
                </p>
                <h3 className="mt-1 font-serif text-lg font-semibold text-ink-900">{img.title}</h3>
                {img.caption && <p className="mt-1 text-xs text-ink-500 line-clamp-2">{img.caption}</p>}

                <div className="mt-4 flex items-center justify-between border-t border-ivory-200 pt-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(img)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline"
                  >
                    {img.is_published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Publish
                      </>
                    )}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(img)}
                      className="rounded-lg p-1.5 text-ink-600 hover:bg-ivory-100"
                      title="Edit photo"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(img)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                      title="Delete photo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload / Edit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-soft">
            <div className="flex items-center justify-between border-b border-ivory-200 px-6 py-4">
              <h2 className="font-serif text-2xl font-semibold text-ink-900">
                {editingImage ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl p-2 text-ink-500 hover:bg-ivory-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveImage} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                  Category *
                </label>
                <select
                  value={formState.category_id}
                  onChange={(e) => setFormState((p) => ({ ...p, category_id: e.target.value }))}
                  className="input-field"
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-4 space-y-3">
                <label className="block text-xs font-semibold uppercase text-ink-700">
                  Upload File or Enter URL *
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={formState.image_url}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        image_url: e.target.value,
                        storage_path: e.target.value === p.image_url ? p.storage_path : '',
                      }))
                    }
                    placeholder="https://..."
                    className="input-field flex-1"
                    required
                  />
                  <label className="btn-secondary cursor-pointer px-4 py-2 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </div>
                {formState.image_url && (
                  <img
                    src={formState.image_url}
                    alt="Preview"
                    className="h-36 w-full rounded-xl border border-ivory-200 object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                  Title *
                </label>
                <input
                  type="text"
                  value={formState.title}
                  onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                  Caption
                </label>
                <textarea
                  rows={2}
                  value={formState.caption}
                  onChange={(e) => setFormState((p) => ({ ...p, caption: e.target.value }))}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                    Alt Text (SEO / Accessibility) *
                  </label>
                  <input
                    type="text"
                    value={formState.alt_text}
                    onChange={(e) => setFormState((p) => ({ ...p, alt_text: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={formState.sort_order}
                    onChange={(e) => setFormState((p) => ({ ...p, sort_order: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-900">
                <input
                  type="checkbox"
                  checked={formState.is_published}
                  onChange={(e) => setFormState((p) => ({ ...p, is_published: e.target.checked }))}
                  className="h-4 w-4 accent-forest-700"
                />
                Published in Public Gallery
              </label>

              <div className="flex justify-end gap-2 border-t border-ivory-200 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Gallery Photo"
        description={`Delete "${deleteTarget?.title}" from the gallery?`}
        confirmLabel="Delete Photo"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(categoryDeleteTarget)}
        title="Delete Gallery Category"
        description={`Delete "${categoryDeleteTarget?.name}"? Its gallery photos will also be deleted.`}
        confirmLabel="Delete Category"
        loading={deletingCategory}
        onConfirm={confirmDeleteCategory}
        onCancel={() => setCategoryDeleteTarget(null)}
      />
    </div>
  );
}
