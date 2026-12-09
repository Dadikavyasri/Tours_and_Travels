import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Upload } from 'lucide-react';
import SEO from '../../components/common/SEO';
import { websiteSettingsSchema } from '../../validations/schemas';
import { useSettings } from '../../hooks/useSettings';
import { updateWebsiteSettings } from '../../services/settingsService';
import { uploadImageToStorage } from '../../services/storageService';
import { useToast } from '../../hooks/useToast';

export default function AdminSettingsPage() {
  const { settings, refreshSettings, loading: settingsLoading, settingsError, settingsLoadFailed } = useSettings();
  const { toast } = useToast();
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(websiteSettingsSchema),
  });

  useEffect(() => {
    const social = settings.social_links || {};
    const sections = settings.featured_sections || {};
    reset({
      business_name: settings.business_name || '',
      tagline: settings.tagline || '',
      logo_url: settings.logo_url || '',
      phone: settings.phone || '',
      whatsapp_number: settings.whatsapp_number || '',
      email: settings.email || '',
      address: settings.address || '',
      google_maps_embed_url: settings.google_maps_embed_url || '',
      instagram: social.instagram || '',
      facebook: social.facebook || '',
      youtube: social.youtube || '',
      hero_title: settings.hero_title || '',
      hero_subtitle: settings.hero_subtitle || '',
      hero_image_url: settings.hero_image_url || '',
      about_story: settings.about_story || '',
      about_mission: settings.about_mission || '',
      about_vision: settings.about_vision || '',
      show_destinations: sections.show_destinations !== false,
      show_packages: sections.show_packages !== false,
      show_experiences: sections.show_experiences !== false,
      show_testimonials: sections.show_testimonials !== false,
    });
  }, [settings, reset]);

  const logoPreview = useWatch({ control, name: 'logo_url' });
  const heroPreview = useWatch({ control, name: 'hero_image_url' });

  const handleAssetUpload = async (e, field, setBusy) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const { publicUrl } = await uploadImageToStorage(file, 'site-assets', field);
      setValue(field, publicUrl, { shouldValidate: true });
      toast.success('Image uploaded to Supabase Storage.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = async (values) => {
    try {
      await updateWebsiteSettings({
        business_name: values.business_name,
        tagline: values.tagline || '',
        logo_url: values.logo_url || '',
        phone: values.phone,
        whatsapp_number: values.whatsapp_number,
        email: values.email,
        address: values.address,
        google_maps_embed_url: values.google_maps_embed_url || '',
        social_links: {
          instagram: values.instagram || '',
          facebook: values.facebook || '',
          youtube: values.youtube || '',
        },
        hero_title: values.hero_title,
        hero_subtitle: values.hero_subtitle,
        hero_image_url: values.hero_image_url,
        about_story: values.about_story,
        about_mission: values.about_mission,
        about_vision: values.about_vision,
        featured_sections: {
          show_destinations: values.show_destinations,
          show_packages: values.show_packages,
          show_experiences: values.show_experiences,
          show_testimonials: values.show_testimonials,
        },
      });
      await refreshSettings();
      toast.success('Website settings saved and updated on the public website!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Content & Website Settings" />

      <div>
        <h1 className="font-serif text-3xl font-semibold text-ink-900">
          Content &amp; Website Settings
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Update agency identity, phone/WhatsApp links, homepage hero copy, about content, and homepage sections without editing code.
        </p>
        {settingsLoadFailed && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p role="alert" className="text-sm text-red-700">{settingsError}</p>
            <button type="button" onClick={refreshSettings} className="btn-secondary px-4 py-2 text-xs">
              Retry Loading Saved Settings
            </button>
          </div>
        )}
        {settingsLoading && (
          <p role="status" className="mt-4 text-sm text-ink-500">
            Loading current website settings...
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
        aria-busy={settingsLoading}
      >
        <fieldset disabled={settingsLoading || settingsLoadFailed} className="space-y-6">
        {/* Brand & Contact */}
        <div className="card-surface p-6 space-y-5">
          <h2 className="font-serif text-xl font-semibold text-ink-900">
            Agency Identity &amp; Contact Information
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Business Name *
              </label>
              <input type="text" className="input-field" {...register('business_name')} />
              {errors.business_name && (
                <p className="mt-1 text-xs text-red-600">{errors.business_name.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Tagline
              </label>
              <input type="text" className="input-field" {...register('tagline')} />
            </div>
          </div>

          <div className="rounded-2xl border border-ivory-200 bg-ivory-50 p-4 space-y-3">
            <label className="block text-xs font-semibold uppercase text-ink-700">
              Logo URL or Upload
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                placeholder="https://... (leave blank for default emblem)"
                className="input-field flex-1"
                {...register('logo_url')}
              />
              <label className="btn-secondary cursor-pointer px-4 py-2.5 text-xs">
                <Upload className="h-3.5 w-3.5" />
                {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={(e) => handleAssetUpload(e, 'logo_url', setUploadingLogo)}
                  className="hidden"
                  disabled={uploadingLogo}
                />
              </label>
            </div>
            {logoPreview && (
              <img
                src={logoPreview}
                alt="Logo preview"
                className="h-14 w-14 rounded-xl border border-ivory-300 object-cover"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Display Phone *
              </label>
              <input type="text" className="input-field" {...register('phone')} />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                WhatsApp Number (with country code) *
              </label>
              <input
                type="text"
                placeholder="919876543210"
                className="input-field"
                {...register('whatsapp_number')}
              />
              {errors.whatsapp_number && (
                <p className="mt-1 text-xs text-red-600">{errors.whatsapp_number.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Email *
              </label>
              <input type="email" className="input-field" {...register('email')} />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
              Office Address *
            </label>
            <input type="text" className="input-field" {...register('address')} />
            {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
              Google Maps Embed URL
            </label>
            <input type="url" className="input-field" {...register('google_maps_embed_url')} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Instagram URL
              </label>
              <input type="url" className="input-field" {...register('instagram')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Facebook URL
              </label>
              <input type="url" className="input-field" {...register('facebook')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                YouTube URL
              </label>
              <input type="url" className="input-field" {...register('youtube')} />
            </div>
          </div>
        </div>

        {/* Homepage Hero & Sections */}
        <div className="card-surface p-6 space-y-5">
          <h2 className="font-serif text-xl font-semibold text-ink-900">
            Homepage Hero &amp; Section Visibility
          </h2>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
              Hero Headline *
            </label>
            <input type="text" className="input-field" {...register('hero_title')} />
            {errors.hero_title && (
              <p className="mt-1 text-xs text-red-600">{errors.hero_title.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
              Hero Supporting Text *
            </label>
            <textarea rows={2} className="input-field" {...register('hero_subtitle')} />
            {errors.hero_subtitle && (
              <p className="mt-1 text-xs text-red-600">{errors.hero_subtitle.message}</p>
            )}
          </div>

          <div className="rounded-2xl border border-ivory-200 bg-ivory-50 p-4 space-y-3">
            <label className="block text-xs font-semibold uppercase text-ink-700">
              Hero Background Image URL or Upload *
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input type="url" className="input-field flex-1" {...register('hero_image_url')} />
              <label className="btn-secondary cursor-pointer px-4 py-2.5 text-xs">
                <Upload className="h-3.5 w-3.5" />
                {uploadingHero ? 'Uploading...' : 'Upload Hero'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleAssetUpload(e, 'hero_image_url', setUploadingHero)}
                  className="hidden"
                  disabled={uploadingHero}
                />
              </label>
            </div>
            {errors.hero_image_url && (
              <p className="text-xs text-red-600">{errors.hero_image_url.message}</p>
            )}
            {heroPreview && (
              <img
                src={heroPreview}
                alt="Hero preview"
                className="h-36 w-full max-w-md rounded-xl border border-ivory-300 object-cover"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl bg-ivory-100 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-800">
              <input type="checkbox" className="h-4 w-4 accent-forest-700" {...register('show_destinations')} />
              Show Destinations
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-800">
              <input type="checkbox" className="h-4 w-4 accent-forest-700" {...register('show_packages')} />
              Show Packages
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-800">
              <input type="checkbox" className="h-4 w-4 accent-forest-700" {...register('show_experiences')} />
              Show Experiences
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-800">
              <input type="checkbox" className="h-4 w-4 accent-forest-700" {...register('show_testimonials')} />
              Show Testimonials
            </label>
          </div>
        </div>

        {/* About Page Copy */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-ink-900">About Us Content</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
              Agency Story *
            </label>
            <textarea rows={4} className="input-field" {...register('about_story')} />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Mission *
              </label>
              <textarea rows={3} className="input-field" {...register('about_mission')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-700">
                Vision *
              </label>
              <textarea rows={3} className="input-field" {...register('about_vision')} />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isSubmitting} className="btn-primary px-7 py-3">
            <Save className="h-4 w-4" />
            {isSubmitting ? 'Saving Settings...' : 'Save Website Settings'}
          </button>
        </div>
        </fieldset>
      </form>
    </div>
  );
}
