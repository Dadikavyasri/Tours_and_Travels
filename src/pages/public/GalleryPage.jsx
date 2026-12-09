import { useEffect, useMemo, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import SEO from '../../components/common/SEO';
import SafeImage from '../../components/common/SafeImage';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import ConfigurationBanner from '../../components/common/ConfigurationBanner';
import { GalleryGridSkeleton } from '../../components/common/Skeletons';
import { useSettings } from '../../hooks/useSettings';
import { fetchPublicGallery } from '../../services/galleryService';
import galleryHero from '../../assets/travel/page-gallery.webp';
import destinationPhoto from '../../assets/travel/page-destinations.webp';
import mountainPhoto from '../../assets/travel/page-packages.webp';
import roadPhoto from '../../assets/travel/page-about.webp';
import storyPhoto from '../../assets/travel/page-stories.webp';
import coastPhoto from '../../assets/travel/page-contact.webp';

const INSPIRATION_CATEGORIES = [
  { id: 'mountains', name: 'Mountain Escapes' },
  { id: 'coast', name: 'Coastal Journeys' },
  { id: 'culture', name: 'Culture & Discovery' },
];

const INSPIRATION_IMAGES = [
  { id: 'inspiration-1', title: 'Quiet Alpine Morning', alt_text: 'Misty mountain lake and forest', image_url: mountainPhoto, category_id: 'mountains', gallery_categories: { name: 'Mountain Escapes' }, isInspiration: true },
  { id: 'inspiration-2', title: 'Valleys Beyond the Pass', alt_text: 'A Himalayan valley landscape', image_url: destinationPhoto, category_id: 'mountains', gallery_categories: { name: 'Mountain Escapes' }, isInspiration: true },
  { id: 'inspiration-3', title: 'The Open Road', alt_text: 'A scenic road trip through the countryside', image_url: roadPhoto, category_id: 'culture', gallery_categories: { name: 'Culture & Discovery' }, isInspiration: true },
  { id: 'inspiration-4', title: 'Lanterns by the River', alt_text: 'A colourful riverside travel scene', image_url: storyPhoto, category_id: 'culture', gallery_categories: { name: 'Culture & Discovery' }, isInspiration: true },
  { id: 'inspiration-5', title: 'Ocean Air', alt_text: 'Waves rolling onto a quiet coastline', image_url: coastPhoto, category_id: 'coast', gallery_categories: { name: 'Coastal Journeys' }, isInspiration: true },
];

export default function GalleryPage() {
  const { isConfigured } = useSettings();
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [selectedCat, setSelectedCat] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const res = await fetchPublicGallery();
        if (!active) return;
        setCategories(res.categories || []);
        setImages(res.images || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [isConfigured]);

  const filteredImages = useMemo(() => {
    const sourceImages = isConfigured ? images : INSPIRATION_IMAGES;
    if (selectedCat === 'all') return sourceImages;
    return sourceImages.filter((img) => img.category_id === selectedCat);
  }, [images, isConfigured, selectedCat]);
  const displayedCategories = isConfigured ? categories : INSPIRATION_CATEGORIES;
  const displayedImages = isConfigured ? images : INSPIRATION_IMAGES;

  return (
    <TravelPageBackdrop image={galleryHero}>
      <SEO
        title="Travel Gallery"
        description="Browse curated photographs from mountain valleys, coastal escapes, heritage palaces, and boutique retreats."
      />

      <TravelPageHero
        eyebrow="Visual journal"
        title="Travel Photo Gallery"
        description="Explore travel inspiration. Once Supabase is connected, this gallery will show the photographs managed from your admin dashboard."
      >
          {displayedCategories.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCat('all')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  selectedCat === 'all'
                    ? 'bg-forest-700 text-ivory-50'
                    : 'border border-ivory-300 bg-white text-ink-700 hover:bg-ivory-100'
                }`}
              >
                All Photos ({displayedImages.length})
              </button>
              {displayedCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    selectedCat === cat.id
                      ? 'bg-forest-700 text-ivory-50'
                      : 'border border-ivory-300 bg-white text-ink-700 hover:bg-ivory-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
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
              Unable to load gallery: {error}
            </div>
          )}

          {loading ? (
            <GalleryGridSkeleton count={6} />
          ) : filteredImages.length === 0 ? (
            <div className="rounded-2xl border border-ivory-300 bg-white p-12 text-center">
              <ImageIcon className="mx-auto h-10 w-10 text-teal-600" />
              <h2 className="mt-3 font-serif text-2xl font-semibold text-ink-900">
                {isConfigured ? 'No published gallery images yet' : 'Connect Supabase to Load Gallery'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
                {isConfigured
                  ? 'Upload photographs in Admin Dashboard -> Gallery Management to display them here.'
                  : 'Gallery categories and photos load from Supabase PostgreSQL and Storage once .env is configured.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredImages.map((img) => (
                <figure
                  key={img.id}
                  className="card-surface group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxImage(img)}
                    className="block w-full text-left focus:outline-none"
                  >
                    <SafeImage
                      src={img.image_url}
                      alt={img.alt_text || img.title}
                      aspectRatio="aspect-[4/3]"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                  <figcaption className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                        {img.isInspiration ? 'Travel inspiration' : (img.gallery_categories?.name || 'Travel')}
                      </span>
                    </div>
                    <h2 className="mt-1 font-serif text-lg font-semibold text-ink-900">
                      {img.title}
                    </h2>
                    {img.caption && (
                      <p className="mt-1 text-xs leading-relaxed text-ink-500">{img.caption}</p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-ink-900 shadow hover:bg-white"
              aria-label="Close image preview"
            >
              <X className="h-5 w-5" />
            </button>
            <SafeImage
              src={lightboxImage.image_url}
              alt={lightboxImage.alt_text || lightboxImage.title}
              aspectRatio="aspect-[16/9]"
              objectFit="contain"
              priority
            />
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                {lightboxImage.gallery_categories?.name}
              </p>
              <h3 className="mt-1 font-serif text-xl font-semibold text-ink-900">
                {lightboxImage.title}
              </h3>
              {lightboxImage.caption && (
                <p className="mt-1 text-sm text-ink-600">{lightboxImage.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </TravelPageBackdrop>
  );
}
