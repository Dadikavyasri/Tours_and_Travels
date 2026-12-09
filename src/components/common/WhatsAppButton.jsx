import { MessageCircle } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { buildWhatsAppUrl } from '../../utils/formatters';

export function FloatingWhatsAppButton() {
  const { settings } = useSettings();
  const url = buildWhatsAppUrl(
    settings.whatsapp_number || settings.phone,
    `Hello ${settings.business_name}, I would like to enquire about a tour package.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-forest-700 px-4 py-3 text-sm font-semibold text-ivory-50 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:bg-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-700 focus:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5 text-sand-400" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}

export function WhatsAppCTA({
  message,
  label = 'Enquire on WhatsApp',
  className = '',
  variant = 'outline',
}) {
  const { settings } = useSettings();
  const url = buildWhatsAppUrl(
    settings.whatsapp_number || settings.phone,
    message || `Hello ${settings.business_name}, I'd like help planning a trip.`
  );

  const baseStyles =
    variant === 'solid'
      ? 'bg-teal-600 text-white hover:bg-teal-700'
      : 'border border-teal-600/30 bg-teal-50/70 text-teal-700 hover:bg-teal-100';

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${baseStyles} ${className}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
}
