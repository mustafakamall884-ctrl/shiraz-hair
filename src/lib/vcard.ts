export type QrMode = 'links' | 'vcard' | 'phone' | 'whatsapp' | 'instagram' | 'tiktok';

export interface ContactData {
  fullName: string;
  phone: string;
  instagramUrl: string;
  tiktokUrl: string;
}

export const SHIRAZ_LOGO_URL = '/assets/shiraz-logo.png';

export const DEFAULT_CONTACT: ContactData = {
  fullName: 'Shiraz Hair Duhok',
  phone: '+9647500798989',
  instagramUrl: 'https://www.instagram.com/shiraz.hair.duhok?bqrl=ZHU2d201bXJiZWNs',
  tiktokUrl: 'https://www.tiktok.com/@centershiraz?_r=1&_t=ZS-9CgfR0sQduA',
};

export const QR_MODE_OPTIONS: Array<{
  id: QrMode;
  label: string;
  helper: string;
}> = [
  {
    id: 'links',
    label: 'صفحة الخيارات',
    helper: 'عند مسح الكاميرا تفتح صفحة يختار منها الزبون: واتساب، إنستغرام، تيك توك، اتصال، أو حفظ الرقم.',
  },
  {
    id: 'vcard',
    label: 'بطاقة vCard',
    helper: 'يحفظ الاسم ورقم الهاتف وروابط إنستغرام وتيك توك مباشرة في الهاتف.',
  },
  {
    id: 'whatsapp',
    label: 'واتساب',
    helper: 'يبدأ محادثة واتساب مباشرة مع المركز.',
  },
  {
    id: 'instagram',
    label: 'إنستغرام',
    helper: 'يفتح صفحة إنستغرام الرسمية مباشرة.',
  },
  {
    id: 'tiktok',
    label: 'تيك توك',
    helper: 'يفتح حساب تيك توك الرسمي مباشرة.',
  },
  {
    id: 'phone',
    label: 'اتصال مباشر',
    helper: 'يفتح تطبيق الاتصال مباشرة برقم مركز شيراز دهوك.',
  },
];

export function buildVCard(contact: ContactData): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${contact.fullName.trim()}`,
    `TEL;TYPE=CELL:${contact.phone.trim()}`,
  ];

  if (contact.instagramUrl.trim()) {
    lines.push(`URL:${contact.instagramUrl.trim()}`);
  }

  if (contact.tiktokUrl.trim()) {
    lines.push(`NOTE:TikTok: ${contact.tiktokUrl.trim()}`);
  }

  lines.push('END:VCARD');
  return lines.join('\n');
}

export function buildQrPayload(
  mode: QrMode,
  contact: ContactData,
  menuUrl?: string
): string {
  const cleanPhone = contact.phone.replace(/[^\d+]/g, '');
  const waDigits = cleanPhone.replace(/^\+/, '');

  switch (mode) {
    case 'links':
      return (menuUrl?.trim() || (typeof window !== 'undefined' ? window.location.origin : '')).trim();
    case 'vcard':
      return buildVCard(contact);
    case 'phone':
      return `tel:${cleanPhone}`;
    case 'whatsapp':
      return `https://wa.me/${waDigits}`;
    case 'instagram':
      return contact.instagramUrl.trim();
    case 'tiktok':
      return contact.tiktokUrl.trim();
  }
}

export function formatPhoneDisplay(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  const iraqiMatch = cleaned.match(/^(\+964)(\d{3})(\d{3})(\d{4})$/);
  if (iraqiMatch) {
    return `${iraqiMatch[1]} ${iraqiMatch[2]} ${iraqiMatch[3]} ${iraqiMatch[4]}`;
  }
  return phone.trim();
}

export function extractSocialHandle(url: string, fallback: string): string {
  try {
    const parsed = new URL(url.trim());
    const segment = parsed.pathname.split('/').filter(Boolean)[0];
    if (!segment) return fallback;
    return segment.startsWith('@') ? segment : `@${segment}`;
  } catch {
    return fallback;
  }
}

export function sanitizeFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'shiraz-center'
  );
}
