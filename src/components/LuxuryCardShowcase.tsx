import { useEffect, useRef } from 'react';
import { ExternalLink, Phone, UserPlus } from 'lucide-react';
import {
  QrEcLevel,
  QrStyle,
  QrTheme,
  renderQrToCanvas,
} from '../lib/qrRenderer';
import {
  ContactData,
  extractSocialHandle,
  formatPhoneDisplay,
  SHIRAZ_LOGO_URL,
} from '../lib/vcard';

interface LuxuryCardShowcaseProps {
  contact: ContactData;
  payload: string;
  modeLabel: string;
  style: QrStyle;
  theme: QrTheme;
  ecLevel: QrEcLevel;
  showLogo: boolean;
  onDownloadVcf: () => void;
}

export function LuxuryCardShowcase({
  contact,
  payload,
  modeLabel,
  style,
  theme,
  ecLevel,
  showLogo,
  onDownloadVcf,
}: LuxuryCardShowcaseProps) {
  const miniCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = miniCanvasRef.current;
    if (!canvas) return;
    renderQrToCanvas(canvas, {
      payload,
      size: 520,
      style,
      theme,
      ecLevel,
      showLogo,
      quietZoneModules: 3,
    }).catch(() => {});
  }, [payload, style, theme, ecLevel, showLogo]);

  const igHandle = extractSocialHandle(contact.instagramUrl, '@shiraz.hair.duhok');
  const ttHandle = extractSocialHandle(contact.tiktokUrl, '@centershiraz');
  const telHref = `tel:${contact.phone.replace(/[^\d+]/g, '')}`;

  return (
    <section
      id="card-preview"
      aria-label="معاينة بطاقة العرض والطباعة"
      className="grid grid-cols-1 items-stretch gap-8 border-t border-[#C9A45C]/14 pt-14 lg:grid-cols-12"
    >
      {/* Text & direct links column */}
      <div className="no-print flex flex-col justify-center gap-6 lg:col-span-6">
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl font-semibold tracking-tight text-[#F4EFE6] sm:text-3xl">
            بطاقة جاهزة للاستقبال والطباعة
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-[#ABA394] sm:text-base">
            يمكنك وضع هذه البطاقة على مكتب الاستقبال أو طباعتها على كروت العمل أو
            مشاركتها مباشرة عبر واتساب وإنستغرام. بمجرد توجيه الكاميرا نحو
            الباركود، تظهر بيانات مركز شيراز دهوك جاهزة للحفظ بنقرة واحدة.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-[#C9A45C]/12 border-y border-[#C9A45C]/12">
          <a
            href={telHref}
            className="flex min-h-[56px] items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#E4C98B]"
          >
            <span className="flex items-center gap-3 text-[#F4EFE6]">
              <Phone className="h-4 w-4 shrink-0 text-[#C9A45C]" />
              <span>الهاتف</span>
            </span>
            <span dir="ltr" className="font-mono text-sm tabular-nums text-[#E4C98B]">
              {formatPhoneDisplay(contact.phone)}
            </span>
          </a>

          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[56px] items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#E4C98B]"
          >
            <span className="flex items-center gap-3 text-[#F4EFE6]">
              <ExternalLink className="h-4 w-4 shrink-0 text-[#C9A45C]" />
              <span>إنستغرام</span>
            </span>
            <span dir="ltr" className="font-mono text-xs text-[#ABA394]">
              {igHandle}
            </span>
          </a>

          <a
            href={contact.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[56px] items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#E4C98B]"
          >
            <span className="flex items-center gap-3 text-[#F4EFE6]">
              <ExternalLink className="h-4 w-4 shrink-0 text-[#C9A45C]" />
              <span>تيك توك</span>
            </span>
            <span dir="ltr" className="font-mono text-xs text-[#ABA394]">
              {ttHandle}
            </span>
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onDownloadVcf}
            className="flex h-11 items-center gap-2 rounded-xl border border-[#C9A45C]/35 bg-[#1B1813] px-5 text-sm font-medium text-[#E4C98B] transition-colors duration-150 hover:border-[#C9A45C] hover:bg-[#C9A45C]/12 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4 shrink-0" />
            <span>حفظ جهة الاتصال (.vcf)</span>
          </button>
        </div>
      </div>

      {/* Physical standee / print-ready card visual */}
      <div className="flex items-center justify-center lg:col-span-6">
        <div
          className="print-only-card relative flex w-full max-w-[390px] flex-col items-center rounded-[28px] border border-[#C9A45C]/40 bg-[#0B0A08] p-7 text-center shadow-2xl"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 18%, rgba(201, 164, 92, 0.16), transparent 62%)',
          }}
        >
          <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#C9A45C]/18" />

          <div className="relative mb-4 h-24 w-24 rounded-full p-1 ring-1 ring-[#C9A45C]/55">
            <img
              src={SHIRAZ_LOGO_URL}
              alt="شعار Shiraz Center"
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <p
            dir="ltr"
            className="text-xl font-semibold tracking-[0.14em] text-[#E4C98B]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            SHIRAZ CENTER
          </p>
          <p dir="ltr" className="mt-1 text-xs font-medium text-[#F4EFE6]">
            {contact.fullName || 'Shiraz Hair Duhok'}
          </p>

          <div className="my-5 h-px w-24 bg-[#C9A45C]/35" />

          <div
            className="relative flex w-full max-w-[238px] items-center justify-center rounded-2xl border border-[#C9A45C]/45 p-3"
            style={{ backgroundColor: theme.background }}
          >
            <canvas
              ref={miniCanvasRef}
              className="aspect-square w-full rounded-lg"
              aria-label="نسخة الطباعة من الباركود"
            />
          </div>

          <p className="mt-4 text-xs font-semibold text-[#C9A45C]">
            {modeLabel}
          </p>

          <p
            dir="ltr"
            className="mt-1 font-mono text-sm font-medium tabular-nums text-[#F4EFE6]"
          >
            {formatPhoneDisplay(contact.phone)}
          </p>

          <p
            dir="ltr"
            className="mt-1 font-mono text-[11px] text-[#ABA394]"
          >
            {igHandle} · {ttHandle}
          </p>

          <p className="mt-4 text-[11px] text-[#D4CBB8]">
            وجّه كاميرا الهاتف لمسح الباركود وحفظ جهة الاتصال
          </p>
        </div>
      </div>
    </section>
  );
}
