import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { PACKAGE_CATEGORIES } from '../../config/demoContent';
import { tourPackageSchema } from '../../validations/schemas';
import { parseMultilineList, slugify } from '../../utils/formatters';
import { deleteImageFromStorage, uploadImageToStorage } from '../../services/storageService';
import { useToast } from '../../hooks/useToast';

export default function PackageFormModal({ open, initialPackage, onClose, onSave }) {
  if (!open) return null;
  return (
    <PackageFormContent
      key={initialPackage?.id || 'new'}
      initialPackage={initialPackage}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function PackageFormContent({ initialPackage, onClose, onSave }) {
  const { toast } = useToast();
  const isEditing = Boolean(initialPackage);
  const info = initialPackage?.travel_info || {};

  const [highlightsText, setHighlightsText] = useState(
    Array.isArray(initialPackage?.highlights) ? initialPackage.highlights.join('\n') : ''
  );
  const [inclusionsText, setInclusionsText] = useState(
    Array.isArray(initialPackage?.inclusions) ? initialPackage.inclusions.join('\n') : ''
  );
  const [exclusionsText, setExclusionsText] = useState(
    Array.isArray(initialPackage?.exclusions) ? initialPackage.exclusions.join('\n') : ''
  );
  const [itinerary, setItinerary] = useState(
    Array.isArray(initialPackage?.itinerary) && initialPackage.itinerary.length > 0
      ? initialPackage.itinerary
      : [{ day: 1, title: '', description: '' }]
  );
  const [galleryUrls, setGalleryUrls] = useState(
    Array.isArray(initialPackage?.gallery_images) ? initialPackage.gallery_images : []
  );
  const [galleryStoragePaths, setGalleryStoragePaths] = useState(() => {
    const galleryImages = Array.isArray(initialPackage?.gallery_images)
      ? initialPackage.gallery_images
      : [];
    const storedPaths = Array.isArray(initialPackage?.gallery_image_storage_paths)
      ? initialPackage.gallery_image_storage_paths
      : [];
    return galleryImages.map((_, index) => storedPaths[index] || '');
  });
  const [coverStoragePath, setCoverStoragePath] = useState(
    initialPackage?.cover_image_storage_path || ''
  );
  const [uploadedStoragePaths, setUploadedStoragePaths] = useState([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(tourPackageSchema),
    defaultValues: initialPackage
      ? {
          title: initialPackage.title || '',
          slug: initialPackage.slug || '',
          destination: initialPackage.destination || '',
          region: initialPackage.region || 'India',
          category: initialPackage.category || PACKAGE_CATEGORIES[0],
          duration_days: initialPackage.duration_days || 5,
          duration_nights: initialPackage.duration_nights ?? 4,
          duration_label: initialPackage.duration_label || '',
          price: initialPackage.price || 0,
          currency: initialPackage.currency || 'INR',
          short_description: initialPackage.short_description || '',
          description: initialPackage.description || '',
          cover_image_url: initialPackage.cover_image_url || '',
          best_season: info.best_season || '',
          pace: info.pace || 'Relaxed',
          pickup_point: info.pickup_point || '',
          is_featured: Boolean(initialPackage.is_featured),
          is_published: initialPackage.is_published !== false,
        }
      : {
          title: '',
          slug: '',
          destination: '',
          region: 'India',
          category: PACKAGE_CATEGORIES[0],
          duration_days: 5,
          duration_nights: 4,
          duration_label: '4 Nights / 5 Days',
          price: 35000,
          currency: 'INR',
          short_description: '',
          description: '',
          cover_image_url: '',
          best_season: '',
          pace: 'Relaxed',
          pickup_point: '',
          is_featured: false,
          is_published: true,
        },
  });

  const coverUrl = useWatch({ control, name: 'cover_image_url' });
  const titleVal = useWatch({ control, name: 'title' });
  const coverImageRegistration = register('cover_image_url');

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const { publicUrl, storagePath } = await uploadImageToStorage(file, 'package-images', 'covers');
      setValue('cover_image_url', publicUrl, { shouldValidate: true });
      setCoverStoragePath(storagePath);
      setUploadedStoragePaths((prev) => [...prev, storagePath]);
      toast.success('Cover image uploaded to Supabase Storage.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    const uploaded = [];
    try {
      for (const file of files) {
        uploaded.push(
          await uploadImageToStorage(file, 'package-images', 'gallery')
        );
      }
      setGalleryUrls((prev) => [...prev, ...uploaded.map((image) => image.publicUrl)]);
      setGalleryStoragePaths((prev) => [...prev, ...uploaded.map((image) => image.storagePath)]);
      setUploadedStoragePaths((prev) => [
        ...prev,
        ...uploaded.map((image) => image.storagePath),
      ]);
      toast.success(`${uploaded.length} gallery image(s) uploaded.`);
    } catch (err) {
      const cleanupResults = await Promise.allSettled(
        uploaded.map((image) => deleteImageFromStorage(image.storagePath, 'package-images'))
      );
      const cleanupErrors = cleanupResults
        .filter((result) => result.status === 'rejected')
        .map((result) => result.reason.message);
      const cleanupNotice = cleanupErrors.length
        ? ` Uploaded files could not all be cleaned up: ${cleanupErrors.join('; ')}`
        : '';
      toast.error(`${err.message}${cleanupNotice}`);
    } finally {
      setUploadingGallery(false);
    }
  };

  const addGalleryUrl = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    setGalleryUrls((prev) => [...prev, trimmed]);
    setGalleryStoragePaths((prev) => [...prev, '']);
    setNewGalleryUrl('');
  };

  const cleanupUnusedUploads = async (pathsToKeep) => {
    const keep = new Set(pathsToKeep);
    const unusedPaths = [...new Set(uploadedStoragePaths)].filter((path) => !keep.has(path));
    if (unusedPaths.length === 0) return;

    const results = await Promise.allSettled(
      unusedPaths.map((path) => deleteImageFromStorage(path, 'package-images'))
    );
    const errors = results
      .filter((result) => result.status === 'rejected')
      .map((result) => result.reason.message);
    if (errors.length > 0) {
      toast.error(`Unused uploaded images could not all be removed: ${errors.join('; ')}`);
    }
  };

  const handleClose = async () => {
    await cleanupUnusedUploads([]);
    onClose();
  };

  const addItineraryDay = () => {
    setItinerary((prev) => [...prev, { day: prev.length + 1, title: '', description: '' }]);
  };

  const updateDay = (index, field, value) => {
    setItinerary((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeDay = (index) => {
    setItinerary((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({ ...item, day: idx + 1 }))
    );
  };

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      const cleanedItinerary = itinerary
        .filter((d) => d.title.trim() || d.description.trim())
        .map((d, idx) => ({
          day: idx + 1,
          title: d.title.trim() || `Day ${idx + 1}`,
          description: d.description.trim(),
        }));

      const payload = {
        title: values.title,
        slug: values.slug,
        destination: values.destination,
        region: values.region,
        category: values.category,
        duration_days: values.duration_days,
        duration_nights: values.duration_nights,
        duration_label: values.duration_label,
        price: values.price,
        currency: values.currency,
        short_description: values.short_description,
        description: values.description,
        cover_image_url: values.cover_image_url,
        cover_image_storage_path: coverStoragePath,
        gallery_images: galleryUrls,
        gallery_image_storage_paths: galleryStoragePaths,
        highlights: parseMultilineList(highlightsText),
        itinerary: cleanedItinerary,
        inclusions: parseMultilineList(inclusionsText),
        exclusions: parseMultilineList(exclusionsText),
        travel_info: {
          best_season: values.best_season || '',
          pace: values.pace || '',
          pickup_point: values.pickup_point || '',
        },
        is_featured: values.is_featured,
        is_published: values.is_published,
      };

      await onSave(payload);
      await cleanupUnusedUploads([coverStoragePath, ...galleryStoragePaths].filter(Boolean));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-soft">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ivory-200 bg-white px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink-900">
              {isEditing ? 'Edit Tour Package' : 'Create New Tour Package'}
            </h2>
            <p className="text-xs text-ink-500">
              Fields validate against database constraints before saving.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={saving || uploadingCover || uploadingGallery}
            className="rounded-xl p-2 text-ink-500 hover:bg-ivory-100"
            aria-label="Close package form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6">
          {/* Core Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Package Title *
              </label>
              <input
                type="text"
                className="input-field"
                {...register('title')}
                onBlur={() => {
                  if (!isEditing && !getValues('slug') && titleVal) {
                    setValue('slug', slugify(titleVal), { shouldValidate: true });
                  }
                }}
              />
              {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase text-ink-700">
                  URL Slug *
                </label>
                <button
                  type="button"
                  onClick={() => setValue('slug', slugify(titleVal), { shouldValidate: true })}
                  className="text-[11px] font-semibold text-teal-700 hover:underline"
                >
                  Auto-generate
                </button>
              </div>
              <input type="text" className="input-field" {...register('slug')} />
              {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Destination *
              </label>
              <input type="text" placeholder="e.g., Kerala" className="input-field" {...register('destination')} />
              {errors.destination && (
                <p className="mt-1 text-xs text-red-600">{errors.destination.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Region *
              </label>
              <select className="input-field" {...register('region')}>
                <option value="India">India</option>
                <option value="International">International</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Category *
              </label>
              <select className="input-field" {...register('category')}>
                {PACKAGE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Days *
              </label>
              <input type="number" min="1" className="input-field" {...register('duration_days')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Nights *
              </label>
              <input type="number" min="0" className="input-field" {...register('duration_nights')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Duration Label *
              </label>
              <input type="text" placeholder="5 Nights / 6 Days" className="input-field" {...register('duration_label')} />
              {errors.duration_label && (
                <p className="mt-1 text-xs text-red-600">{errors.duration_label.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Price (INR) *
              </label>
              <input type="number" min="0" className="input-field" {...register('price')} />
              {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>}
            </div>
          </div>

          {/* Descriptions */}
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
              Short Card Summary *
            </label>
            <input type="text" className="input-field" {...register('short_description')} />
            {errors.short_description && (
              <p className="mt-1 text-xs text-red-600">{errors.short_description.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
              Full Package Description *
            </label>
            <textarea rows={4} className="input-field" {...register('description')} />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Cover Image */}
          <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-4 space-y-3">
            <label className="block text-xs font-semibold uppercase text-ink-700">
              Cover Photograph *
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="url"
                placeholder="https://... or upload an image file"
                className="input-field flex-1"
                {...coverImageRegistration}
                onChange={(e) => {
                  coverImageRegistration.onChange(e);
                  if (e.target.value !== coverUrl) setCoverStoragePath('');
                }}
              />
              <label className="btn-secondary cursor-pointer px-4 py-2.5 text-xs">
                <Upload className="h-4 w-4" />
                {uploadingCover ? 'Uploading...' : 'Upload Cover'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleCoverUpload}
                  className="hidden"
                  disabled={uploadingCover}
                />
              </label>
            </div>
            {errors.cover_image_url && (
              <p className="text-xs text-red-600">{errors.cover_image_url.message}</p>
            )}
            {coverUrl && (
              <img
                src={coverUrl}
                alt="Cover preview"
                className="h-36 w-60 rounded-xl border border-ivory-300 object-cover"
              />
            )}
          </div>

          {/* Gallery Images */}
          <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold uppercase text-ink-700">
                Additional Gallery Photos
              </label>
              <label className="btn-secondary cursor-pointer px-3 py-1.5 text-xs">
                <Upload className="h-3.5 w-3.5" />
                {uploadingGallery ? 'Uploading...' : 'Upload Photos'}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleGalleryUpload}
                  className="hidden"
                  disabled={uploadingGallery}
                />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                value={newGalleryUrl}
                onChange={(e) => setNewGalleryUrl(e.target.value)}
                placeholder="Or paste image URL and click Add"
                className="input-field flex-1"
              />
              <button type="button" onClick={addGalleryUrl} className="btn-secondary px-4 py-2 text-xs">
                Add URL
              </button>
            </div>
            {galleryUrls.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {galleryUrls.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative">
                    <img
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      className="h-20 w-28 rounded-xl border border-ivory-300 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setGalleryUrls((prev) => prev.filter((_, i) => i !== idx));
                        setGalleryStoragePaths((prev) => prev.filter((_, i) => i !== idx));
                      }}
                      className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-1 text-white shadow"
                      aria-label="Remove gallery photo"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Highlights, Inclusions, Exclusions */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Highlights (1 per line)
              </label>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder="Private Shikara ride&#10;Boutique heritage stay"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Inclusions (1 per line)
              </label>
              <textarea
                rows={4}
                value={inclusionsText}
                onChange={(e) => setInclusionsText(e.target.value)}
                placeholder="Daily breakfast&#10;Private AC vehicle"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Exclusions (1 per line)
              </label>
              <textarea
                rows={4}
                value={exclusionsText}
                onChange={(e) => setExclusionsText(e.target.value)}
                placeholder="Airfare & visas&#10;Personal expenses"
                className="input-field"
              />
            </div>
          </div>

          {/* Day-by-Day Itinerary */}
          <div className="space-y-3 rounded-2xl border border-ivory-300 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-sm font-semibold text-ink-900">
                Day-by-Day Itinerary
              </h3>
              <button
                type="button"
                onClick={addItineraryDay}
                className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-700 hover:bg-forest-100"
              >
                <Plus className="h-3.5 w-3.5" /> Add Day
              </button>
            </div>

            <div className="space-y-3">
              {itinerary.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-ivory-200 bg-ivory-50 p-3 sm:grid-cols-12"
                >
                  <div className="sm:col-span-2 flex items-center justify-between sm:justify-start gap-2">
                    <span className="text-xs font-bold text-teal-700">Day {idx + 1}</span>
                    {itinerary.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDay(idx)}
                        className="text-red-500 hover:text-red-700 sm:hidden"
                        aria-label="Remove day"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateDay(idx, 'title', e.target.value)}
                      placeholder="Day title"
                      className="input-field py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateDay(idx, 'description', e.target.value)}
                      placeholder="Summary of activities"
                      className="input-field py-2 text-xs"
                    />
                  </div>
                  <div className="hidden sm:col-span-1 sm:flex sm:items-center sm:justify-end">
                    {itinerary.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDay(idx)}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                        aria-label="Remove day"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Travel Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Best Season
              </label>
              <input type="text" placeholder="Oct – Mar" className="input-field" {...register('best_season')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Travel Pace
              </label>
              <input type="text" placeholder="Relaxed / Moderate / Active" className="input-field" {...register('pace')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Pickup Point
              </label>
              <input type="text" placeholder="e.g., Cochin Airport (COK)" className="input-field" {...register('pickup_point')} />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-6 rounded-xl bg-ivory-100 px-4 py-3">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-900">
              <input type="checkbox" className="h-4 w-4 accent-forest-700" {...register('is_published')} />
              Published (visible on public website)
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-900">
              <input type="checkbox" className="h-4 w-4 accent-forest-700" {...register('is_featured')} />
              Featured on Home Page
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-ivory-200 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={saving || uploadingCover || uploadingGallery}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingCover || uploadingGallery}
              className="btn-primary"
            >
              {saving ? 'Saving Package...' : isEditing ? 'Save Changes' : 'Create Package'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
