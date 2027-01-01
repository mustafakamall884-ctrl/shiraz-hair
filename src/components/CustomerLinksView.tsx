import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  MessageCircle,
  Phone,
  QrCode,
  Share2,
  SlidersHorizontal,
  UserPlus,
  X,
} from 'lucide-react';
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

interface CustomerLinksViewProps {
  contact: ContactData;
  qrPayload: string;
  qrStyle: QrStyle;
  qrTheme: QrTheme;
  qrEcLevel: QrEcLevel;
  qrShowLogo: boolean;
  onDownloadVcf: () => void;
  onShare: () => void;
  onOpenStudio: () => void;
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

export function CustomerLinksView({
  contact,
  qrPayload,
  qrStyle,
  qrTheme,
  qrEcLevel,
  qrShowLogo,
  onDownloadVcf,
  onShare,
  onOpenStudio,
}: CustomerLinksViewProps) {
  const [showQrModal, setShowQrModal] = useState(false);
  const modalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const cleanPhone = contact.phone.replace(/[^\d+]/g, '');
  const waDigits = cleanPhone.replace(/^\+/, '');
  const waHref = `https://wa.me/${waDigits}`;
  const telHref = `tel:${cleanPhone}`;
  const igHandle = extractSocialHandle(contact.instagramUrl, '@shiraz.hair.duhok');
  const ttHandle = extractSocialHandle(contact.tiktokUrl, '@centershiraz');

  useEffect(() => {
    if (!showQrModal) return;
    const canvas = modalCanvasRef.current;
    if (!canvas) return;
    renderQrToCanvas(canvas, {
      payload: qrPayload,
      size: 640,
      style: qrStyle,
      theme: qrTheme,
      ecLevel: qrEcLevel,
      showLogo: qrShowLogo,
      quietZoneModules: 3,
    }).catch(() => {});
  }, [showQrModal, qrPayload, qrStyle, qrTheme, qrEcLevel, qrShowLogo]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between px-5 py-10 sm:py-14">
      <main className="flex w-full max-w-[440px] flex-1 flex-col items-center justify-center">
        {/* Identity Header */}
        <div className="mb-9 flex flex-col items-center text-center">
          <div
            className="mb-5 h-28 w-28 rounded-full p-1 ring-1 ring-[#C9A45C]/55 sm:h-32 sm:w-32"
            style={{
              boxShadow: '0 0 60px -12px rgba(201, 164, 92, 0.35)',
            }}
          >
            <img
              src={SHIRAZ_LOGO_URL}
              alt="شعار Shiraz Center"
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <h1
            dir="ltr"
            className="text-2xl font-semibold tracking-[0.14em] text-[#E4C98B] sm:text-[28px]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            SHIRAZ CENTER
          </h1>

          <p dir="ltr" className="mt-1.5 text-sm font-medium text-[#F4EFE6]">
            {contact.fullName}
          </p>

          <p className="mt-2.5 flex items-center gap-2 text-xs text-[#ABA394]">
            <span>دهوك</span>
            <span aria-hidden="true">·</span>
            <span>اختر الطريقة المناسبة للتواصل</span>
          </p>
        </div>

        {/* Choice List */}
        <div className="flex w-full flex-col gap-3">
          {/* Primary: WhatsApp */}
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[64px] w-full items-center justify-between gap-4 rounded-2xl bg-[#C9A45C] px-5 py-3.5 text-[#0B0A08] shadow-lg transition-colors duration-150 hover:bg-[#E4C98B]"
          >
            <span className="flex items-center gap-3.5">
              <MessageCircle className="h-5 w-5 shrink-0" />
              <span className="flex flex-col text-right">
                <span className="text-[15px] font-semibold leading-tight">
                  واتساب
                </span>
                <span className="mt-0.5 text-xs text-[#0B0A08]/75">
                  محادثة وحجز مباشر
                </span>
              </span>
            </span>
            <ChevronLeft className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" />
          </a>

          {/* Instagram */}
          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[64px] w-full items-center justify-between gap-4 rounded-2xl border border-[#C9A45C]/22 bg-[#14120F] px-5 py-3.5 text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/60 hover:bg-[#1B1813]"
          >
            <span className="flex items-center gap-3.5">
              <InstagramIcon className="h-5 w-5 shrink-0 text-[#E4C98B]" />
              <span className="flex flex-col text-right">
                <span className="text-[15px] font-semibold leading-tight">
                  إنستغرام
                </span>
                <span
                  dir="ltr"
                  className="mt-0.5 text-right font-mono text-xs text-[#ABA394]"
                >
                  {igHandle}
                </span>
              </span>
            </span>
            <ChevronLeft className="h-4 w-4 shrink-0 text-[#ABA394] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-[#E4C98B]" />
          </a>

          {/* TikTok */}
          <a
            href={contact.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[64px] w-full items-center justify-between gap-4 rounded-2xl border border-[#C9A45C]/22 bg-[#14120F] px-5 py-3.5 text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/60 hover:bg-[#1B1813]"
          >
            <span className="flex items-center gap-3.5">
              <TikTokIcon className="h-5 w-5 shrink-0 text-[#E4C98B]" />
              <span className="flex flex-col text-right">
                <span className="text-[15px] font-semibold leading-tight">
                  تيك توك
                </span>
                <span
                  dir="ltr"
                  className="mt-0.5 text-right font-mono text-xs text-[#ABA394]"
                >
                  {ttHandle}
                </span>
              </span>
            </span>
            <ChevronLeft className="h-4 w-4 shrink-0 text-[#ABA394] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-[#E4C98B]" />
          </a>

          {/* Direct Call */}
          <a
            href={telHref}
            className="group flex min-h-[64px] w-full items-center justify-between gap-4 rounded-2xl border border-[#C9A45C]/22 bg-[#14120F] px-5 py-3.5 text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/60 hover:bg-[#1B1813]"
          >
            <span className="flex items-center gap-3.5">
              <Phone className="h-5 w-5 shrink-0 text-[#E4C98B]" />
              <span className="flex flex-col text-right">
                <span className="text-[15px] font-semibold leading-tight">
                  اتصال مباشر
                </span>
                <span
                  dir="ltr"
                  className="mt-0.5 text-right font-mono text-xs tabular-nums text-[#ABA394]"
                >
                  {formatPhoneDisplay(contact.phone)}
                </span>
              </span>
            </span>
            <ChevronLeft className="h-4 w-4 shrink-0 text-[#ABA394] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-[#E4C98B]" />
          </a>

          {/* Save Contact (vCard) */}
          <button
            type="button"
            onClick={onDownloadVcf}
            className="group flex min-h-[64px] w-full items-center justify-between gap-4 rounded-2xl border border-[#C9A45C]/22 bg-[#14120F] px-5 py-3.5 text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/60 hover:bg-[#1B1813]"
          >
            <span className="flex items-center gap-3.5">
              <UserPlus className="h-5 w-5 shrink-0 text-[#E4C98B]" />
              <span className="flex flex-col text-right">
                <span className="text-[15px] font-semibold leading-tight">
                  حفظ الرقم في الهاتف
                </span>
                <span className="mt-0.5 text-xs text-[#ABA394]">
                  إضافة Shiraz Hair Duhok إلى جهات الاتصال
                </span>
              </span>
            </span>
            <ChevronLeft className="h-4 w-4 shrink-0 text-[#ABA394] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-[#E4C98B]" />
          </button>
        </div>

        {/* Utility actions */}
        <div className="mt-6 grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#C9A45C]/18 bg-[#14120F] px-4 text-xs font-medium text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/50 hover:text-[#E4C98B] whitespace-nowrap"
          >
            <QrCode className="h-4 w-4 shrink-0" />
            <span>عرض الباركود</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#C9A45C]/18 bg-[#14120F] px-4 text-xs font-medium text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/50 hover:text-[#E4C98B] whitespace-nowrap"
          >
            <Share2 className="h-4 w-4 shrink-0" />
            <span>مشاركة البطاقة</span>
          </button>
        </div>
      </main>

      {/* Quiet footer switch to QR Studio */}
      <footer className="mt-10 flex w-full max-w-[440px] items-center justify-between gap-4 border-t border-[#C9A45C]/12 pt-5 text-xs text-[#ABA394]">
        <span
          dir="ltr"
          className="font-mono text-[11px] tabular-nums text-[#ABA394]"
        >
          {formatPhoneDisplay(contact.phone)}
        </span>
        <button
          type="button"
          onClick={onOpenStudio}
          className="flex items-center gap-1.5 text-xs font-medium text-[#C9A45C] transition-colors hover:text-[#E4C98B] whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
          <span>إدارة وتخصيص الباركود</span>
        </button>
      </footer>

      {/* Quick QR Overlay */}
      {showQrModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="باركود صفحة الخيارات"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="relative flex w-full max-w-[360px] flex-col items-center rounded-3xl border border-[#C9A45C]/35 bg-[#14120F] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              aria-label="إغلاق"
              className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A45C]/20 text-[#ABA394] transition-colors hover:border-[#C9A45C]/60 hover:text-[#F4EFE6]"
            >
              <X className="h-4 w-4" />
            </button>

            <p
              dir="ltr"
              className="mt-1 text-base font-semibold tracking-[0.14em] text-[#E4C98B]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              SHIRAZ CENTER
            </p>
            <p className="mt-1 text-xs text-[#ABA394]">
              امسح الباركود لفتح قائمة الخيارات
            </p>

            <div
              className="mt-5 w-full max-w-[260px] rounded-2xl p-4"
              style={{ backgroundColor: qrTheme.background }}
            >
              <canvas
                ref={modalCanvasRef}
                className="aspect-square w-full rounded-lg"
                aria-label="رمز QR لصفحة خيارات مركز شيراز"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setShowQrModal(false);
                onOpenStudio();
              }}
              className="mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-[#C9A45C] px-4 text-xs font-semibold text-[#0B0A08] transition-colors hover:bg-[#E4C98B] whitespace-nowrap"
            >
              تحميل أو تخصيص الباركود
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
