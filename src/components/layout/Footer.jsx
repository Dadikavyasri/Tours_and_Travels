import { Link } from 'react-router-dom';
import { Compass, Mail, MapPin, Phone, MessageCircle, ShieldCheck } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { buildTelUrl, buildWhatsAppUrl } from '../../utils/formatters';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { settings } = useSettings();
  const year = CURRENT_YEAR;
  const social = settings.social_links || {};

  return (
    <footer className="relative z-20 border-t border-ivory-300 bg-forest-900 text-ivory-200">
      <div className="container-page py-10 sm:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/home" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-700 text-sand-400">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-ivory-50">
                  {settings.business_name}
                </p>
                <p className="text-xs text-sand-400">{settings.tagline}</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-ivory-200/80">
              Thoughtfully curated domestic and international journeys with transparent itineraries and personal trip coordination.
            </p>
            <a
              href={buildWhatsAppUrl(
                settings.whatsapp_number || settings.phone,
                `Hello ${settings.business_name}, I'd like to plan a trip.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-sand-400/40 bg-forest-800 px-4 py-2 text-xs font-semibold text-sand-400 transition hover:bg-forest-700"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-sand-400">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/destinations" className="hover:text-sand-400 transition-colors">
                  Destinations
                </Link>
              </li>
              <li>
                <Link to="/packages" className="hover:text-sand-400 transition-colors">
                  Tour Packages
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-sand-400 transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link to="/stories" className="hover:text-sand-400 transition-colors">
                  Travel Stories &amp; Guides
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-sand-400 transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Help & Legal */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-sand-400">
              Information
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/testimonials" className="hover:text-sand-400 transition-colors">
                  Traveller Testimonials
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-sand-400 transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-sand-400 transition-colors">
                  Plan Your Trip / Enquiry
                </Link>
              </li>
              <li>
                <Link to="/customer/login" className="hover:text-sand-400 transition-colors">
                  Traveller Account
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-ivory-200/75 hover:text-sand-400 transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Agency Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-sand-400">
              Contact &amp; Office
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory-200/85">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sand-400" />
                <a href={buildTelUrl(settings.phone)} className="hover:text-sand-400">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sand-400" />
                <a href={`mailto:${settings.email}`} className="break-all hover:text-sand-400">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sand-400" />
                <span className="leading-relaxed">{settings.address}</span>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium">
              {social.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-forest-700 px-3 py-1 hover:border-sand-400 hover:text-sand-400"
                >
                  Instagram
                </a>
              )}
              {social.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-forest-700 px-3 py-1 hover:border-sand-400 hover:text-sand-400"
                >
                  Facebook
                </a>
              )}
              {social.youtube && (
                <a
                  href={social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-forest-700 px-3 py-1 hover:border-sand-400 hover:text-sand-400"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-forest-800 pt-5 text-xs text-ivory-200/65 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {settings.business_name}. All rights reserved. Enquiries do not constitute confirmed bookings.
          </p>
          <div className="flex flex-wrap gap-5">
            <Link to="/faq" className="hover:text-ivory-50">
              Booking Terms &amp; Policies
            </Link>
            <Link to="/contact" className="hover:text-ivory-50">
              Privacy &amp; Enquiry Notice
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
