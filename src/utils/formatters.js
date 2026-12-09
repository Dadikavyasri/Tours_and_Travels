export function formatPrice(amount, currency = 'INR') {
  const num = Number(amount);
  if (Number.isNaN(num)) return 'On Request';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `₹${num.toLocaleString('en-IN')}`;
  }
}

export function formatDate(dateString) {
  if (!dateString) return 'Flexible';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function sanitizePhoneDigits(phoneOrWhatsapp) {
  return String(phoneOrWhatsapp || '').replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(whatsappNumber, message = '') {
  const digits = sanitizePhoneDigits(whatsappNumber);
  if (!digits) return '#';
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone) {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function parseMultilineList(text) {
  if (Array.isArray(text)) return text;
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}
