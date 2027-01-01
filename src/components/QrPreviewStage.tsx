import { useEffect, useRef } from 'react';
import {
  Download,
  FileCode2,
  Printer,
  Share2,
  UserPlus,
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
} from '../lib/vcard';

interface QrPreviewStageProps {
  contact: ContactData;
  payload: string;
  modeLabel: string;
  modeHelper: string;
  style: QrStyle;
  theme: QrTheme;
  ecLevel: QrEcLevel;
  showLogo: boolean;
  isExportingCard: boolean;
  onDownloadCard: () => void;
  onDownloadQrPng: () => void;
  onDownloadSvg: () => void;
  onDownloadVcf: () => void;
  onShare: () => void;
  onPrint: () => void;
}

export function QrPreviewStage({
  contact,
  payload,
  modeLabel,
  modeHelper,
  style,
  theme,
  ecLevel,
  showLogo,
  isExportingCard,
  onDownloadCard,
  onDownloadQrPng,
  onDownloadSvg,
  onDownloadVcf,
  onShare,
  onPrint,
}: QrPreviewStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;
    renderQrToCanvas(canvas, {
      payload,
      size: 760,
      style,
      theme,
      ecLevel,
      showLogo,
      quietZoneModules: 3,
    }).catch(() => {
      if (active) {
        // Silent fallback handled inside renderer
      }
    });
    return () => {
      active = false;
    };
  }, [payload, style, theme, ecLevel, showLogo]);

  const effectiveEc = showLogo && ecLevel === 'M' ? 'Q' : ecLevel;
  const igHandle = extractSocialHandle(contact.instagramUrl, '@shiraz.hair.duhok');
  const ttHandle = extractSocialHandle(contact.tiktokUrl, '@centershiraz');

  return (
    <section
      id="qr-stage"
      aria-label="معاينة الباركود"
      className="flex flex-col justify-between rounded-2xl border border-[#C9A45C]/20 bg-[#14120F] p-6 sm:p-8"
    >
      {/* Top quiet header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A45C]/12 pb-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-[#F4EFE6]">
            {modeLabel}
          </h2>
          <p className="text-xs leading-relaxed text-[#ABA394]">
            {modeHelper}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#ABA394]">
          <span>مستوى {effectiveEc}</span>
          <span aria-hidden="true">·</span>
          <span>{showLogo ? 'مع الشعار' : 'بدون شعار'}</span>
        </div>
      </div>

      {/* Main QR Plate */}
      <div className="my-7 flex flex-col items-center justify-center">
        <div
          className="relative flex w-full max-w-[380px] flex-col items-center rounded-2xl p-5 shadow-2xl transition-colors duration-200 sm:p-6"
          style={{
            backgroundColor: theme.background,
            boxShadow: '0 24px 60px -20px rgba(0, 0, 0, 0.72)',
          }}
        >
          <canvas
            ref={canvasRef}
            className="aspect-square w-full max-w-[332px] rounded-xl"
            aria-label={`رمز QR لـ ${contact.fullName} — ${modeLabel}`}
          />
          <div
            className="mt-4 flex w-full flex-col items-center gap-1 border-t pt-3.5 text-center"
            style={{
              borderColor: theme.inverted
                ? 'rgba(201, 164, 92, 0.25)'
                : 'rgba(18, 16, 12, 0.1)',
            }}
          >
            <span
              className="text-sm font-semibold tracking-wide"
              style={{
                color: theme.inverted ? '#F4EFE6' : '#12100C',
                fontFamily: 'var(--font-display)',
              }}
            >
              {contact.fullName || 'Shiraz Hair Duhok'}
            </span>
            <span
              dir="ltr"
              className="font-mono text-xs tabular-nums"
              style={{ color: theme.inverted ? '#DFBE7A' : '#6A5120' }}
            >
              {formatPhoneDisplay(contact.phone)}
            </span>
            <span
              dir="ltr"
              className="font-mono text-[11px]"
              style={{ color: theme.inverted ? '#ABA394' : '#6E6659' }}
            >
              {igHandle} · {ttHandle}
            </span>
          </div>
        </div>

        {theme.inverted && (
          <p className="mt-3 text-center text-xs text-[#E4C98B]">
            ملاحظة للطباعة: بعض الهواتف القديمة تقرأ الألوان الفاتحة على خلفية داكنة بصعوبة؛ يُفضَّل «عاجي وذهبي» أو «أبيض وأسود» للبطاقات المطبوعة.
          </p>
        )}
      </div>

      {/* Primary & secondary export actions */}
      <div className="flex flex-col gap-3 border-t border-[#C9A45C]/12 pt-5">
        <button
          type="button"
          onClick={onDownloadCard}
          disabled={isExportingCard}
          className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#C9A45C] px-5 text-sm font-semibold text-[#0B0A08] transition-colors duration-150 hover:bg-[#E4C98B] disabled:cursor-wait disabled:opacity-70 whitespace-nowrap"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>
            {isExportingCard
              ? 'جاري تجهيز البطاقة...'
              : 'تحميل بطاقة العرض الجاهزة (PNG)'}
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <button
            type="button"
            onClick={onDownloadQrPng}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#C9A45C]/22 bg-[#1B1813] px-3 text-xs font-medium text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/55 hover:text-[#E4C98B] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>QR PNG</span>
          </button>

          <button
            type="button"
            onClick={onDownloadSvg}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#C9A45C]/22 bg-[#1B1813] px-3 text-xs font-medium text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/55 hover:text-[#E4C98B] whitespace-nowrap shrink-0"
          >
            <FileCode2 className="h-3.5 w-3.5 shrink-0" />
            <span>SVG للطباعة</span>
          </button>

          <button
            type="button"
            onClick={onDownloadVcf}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#C9A45C]/22 bg-[#1B1813] px-3 text-xs font-medium text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/55 hover:text-[#E4C98B] whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-3.5 w-3.5 shrink-0" />
            <span>ملف vCard</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#C9A45C]/22 bg-[#1B1813] px-3 text-xs font-medium text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/55 hover:text-[#E4C98B] whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5 shrink-0" />
            <span>طباعة</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onShare}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-transparent text-xs font-medium text-[#ABA394] transition-colors duration-150 hover:bg-[#1B1813] hover:text-[#F4EFE6] whitespace-nowrap"
        >
          <Share2 className="h-3.5 w-3.5 shrink-0" />
          <span>مشاركة بيانات مركز شيراز</span>
        </button>
      </div>
    </section>
  );
}
