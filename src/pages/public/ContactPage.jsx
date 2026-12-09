import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import SEO from '../../components/common/SEO';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import EnquiryForm from '../../components/forms/EnquiryForm';
import { WhatsAppCTA } from '../../components/common/WhatsAppButton';
import { useSettings } from '../../hooks/useSettings';
import { fetchPublishedPackages } from '../../services/packagesService';
import { buildTelUrl } from '../../utils/formatters';
import contactHero from '../../assets/travel/page-contact.webp';

export default function ContactPage() {
  const { settings, isConfigured } = useSettings();
  const [searchParams] = useSearchParams();
  const [packages, setPackages] = useState([]);
  const [packageLoadError, setPackageLoadError] = useState('');

  const prefilledDest = searchParams.get('destination') || '';
  const social = settings.social_links || {};

  useEffect(() => {
    if (!isConfigured) return;
    let active = true;
    fetchPublishedPackages()
      .then((res) => {
        if (active) setPackages(res.data || []);
      })
      .catch((error) => {
        if (active) setPackageLoadError(error.message);
      });
    return () => {
      active = false;
    };
  }, [isConfigured]);

  return (
    <TravelPageBackdrop image={contactHero}>
      <SEO
        title="Contact & Booking Enquiry"
        description={`Contact ${settings.business_name} to plan a tour package, request a custom itinerary quote, or speak with a travel planner.`}
      />

      <TravelPageHero
        eyebrow="Get in touch"
        title="Plan Your Trip & Booking Enquiry"
        description="Share your preferred destination, travel dates, and group size. Our planners will prepare a custom itinerary and quote before any booking is confirmed."
      />

      <section className="py-8 sm:py-10">
        <div className="container-page grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Contact Details + Map */}
          <div className="space-y-6 lg:col-span-5">
            <div className="card-surface p-6 sm:p-7 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-ink-900">
                Agency Contact Details
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                      Phone
                    </p>
                    <a
                      href={buildTelUrl(settings.phone)}
                      className="mt-0.5 block font-semibold text-ink-900 hover:text-forest-700"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-0.5 block break-all font-semibold text-ink-900 hover:text-forest-700"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                      Office Address
                    </p>
                    <p className="mt-0.5 leading-relaxed text-ink-700">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                      Enquiry Desk Hours
                    </p>
                    <p className="mt-0.5 text-ink-700">Mon – Sat, 9:30 AM – 6:30 PM IST (Demo)</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-ivory-200 pt-5 space-y-3">
                <WhatsAppCTA
                  variant="solid"
                  className="w-full"
                  label="Message on WhatsApp"
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  {social.instagram && (
                    <a
                      href={social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-ivory-300 px-3.5 py-1.5 text-xs font-semibold text-ink-700 hover:border-forest-700 hover:text-forest-700"
                    >
                      Instagram
                    </a>
                  )}
                  {social.facebook && (
                    <a
                      href={social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-ivory-300 px-3.5 py-1.5 text-xs font-semibold text-ink-700 hover:border-forest-700 hover:text-forest-700"
                    >
                      Facebook
                    </a>
                  )}
                  {social.youtube && (
                    <a
                      href={social.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-ivory-300 px-3.5 py-1.5 text-xs font-semibold text-ink-700 hover:border-forest-700 hover:text-forest-700"
                    >
                      YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>

            {settings.google_maps_embed_url && (
              <div className="card-surface overflow-hidden">
                <iframe
                  title={`${settings.business_name} office map`}
                  src={settings.google_maps_embed_url}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Booking Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-ink-900 sm:text-3xl">
                Submit a Booking Enquiry
              </h2>
              <p className="mt-1.5 text-sm text-ink-500">
                All fields marked with * are required. Your privacy is respected and your enquiry is visible only to authorized agency administrators.
              </p>
              <div className="mt-6">
                {packageLoadError && (
                  <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                    Available tour packages could not be loaded: {packageLoadError} You can still submit a custom destination.
                  </p>
                )}
                <EnquiryForm defaultDestination={prefilledDest} packages={packages} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </TravelPageBackdrop>
  );
}
