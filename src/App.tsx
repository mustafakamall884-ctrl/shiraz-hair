import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CustomerLinksView } from './components/CustomerLinksView';
import { LuxuryCardShowcase } from './components/LuxuryCardShowcase';
import { QrPreviewStage } from './components/QrPreviewStage';
import { StudioControls } from './components/StudioControls';
import { VCardInspector } from './components/VCardInspector';
import {
  exportPosterCardPng,
  generateQrSvgString,
  QR_THEMES,
  QrEcLevel,
  QrStyle,
  QrThemeId,
  renderQrToCanvas,
  triggerFileDownload,
} from './lib/qrRenderer';
import {
  buildQrPayload,
  buildVCard,
  ContactData,
  DEFAULT_CONTACT,
  QR_MODE_OPTIONS,
  QrMode,
  sanitizeFilename,
  SHIRAZ_LOGO_URL,
} from './lib/vcard';

type AppView = 'links' | 'studio';

const STORAGE_KEY_MENU_URL = 'shiraz_menu_url_v1';

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'links';
  if (
    window.location.hash === '#studio' ||
    new URLSearchParams(window.location.search).get('studio') === '1'
  ) {
    return 'studio';
  }
  return 'links';
}

function getDefaultMenuUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_MENU_URL);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // Ignore storage access errors
  }
  return window.location.origin;
}

export default function App() {
  const [view, setView] = useState<AppView>(getInitialView);
  const [mode, setMode] = useState<QrMode>('links');
  const [contact, setContact] = useState<ContactData>(DEFAULT_CONTACT);
  const [menuUrl, setMenuUrl] = useState<string>(getDefaultMenuUrl);
  const [style, setStyle] = useState<QrStyle>('rounded');
  const [themeId, setThemeId] = useState<QrThemeId>('ivory-gold');
  const [ecLevel, setEcLevel] = useState<QrEcLevel>('H');
  const [showLogo, setShowLogo] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [isExportingCard, setIsExportingCard] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#studio') {
        setView('studio');
      } else if (window.location.hash === '' || window.location.hash === '#links') {
        setView('links');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openStudio = useCallback(() => {
    setView('studio');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openLinks = useCallback(() => {
    setView('links');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleMenuUrlChange = useCallback((nextUrl: string) => {
    setMenuUrl(nextUrl);
    try {
      if (nextUrl.trim()) {
        window.localStorage.setItem(STORAGE_KEY_MENU_URL, nextUrl.trim());
      } else {
        window.localStorage.removeItem(STORAGE_KEY_MENU_URL);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const isPrivatePreviewUrl = useMemo(() => {
    try {
      const parsed = new URL(menuUrl.trim());
      return parsed.hostname.startsWith('ais-dev-') || parsed.hostname === 'localhost';
    } catch {
      return false;
    }
  }, [menuUrl]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const theme = useMemo(
    () => QR_THEMES.find((t) => t.id === themeId) ?? QR_THEMES[0],
    [themeId]
  );

  const modeOption = useMemo(
    () => QR_MODE_OPTIONS.find((opt) => opt.id === mode) ?? QR_MODE_OPTIONS[0],
    [mode]
  );

  const vcardText = useMemo(() => buildVCard(contact), [contact]);
  const payload = useMemo(
    () => buildQrPayload(mode, contact, menuUrl),
    [mode, contact, menuUrl]
  );

  const linksQrPayload = useMemo(
    () => buildQrPayload('links', contact, menuUrl),
    [contact, menuUrl]
  );

  const isDirty = useMemo(
    () =>
      contact.fullName !== DEFAULT_CONTACT.fullName ||
      contact.phone !== DEFAULT_CONTACT.phone ||
      contact.instagramUrl !== DEFAULT_CONTACT.instagramUrl ||
      contact.tiktokUrl !== DEFAULT_CONTACT.tiktokUrl,
    [contact]
  );

  const fileSlug = useMemo(
    () => `${sanitizeFilename(contact.fullName)}-${mode}`,
    [contact.fullName, mode]
  );

  const handleDownloadCard = useCallback(async () => {
    setIsExportingCard(true);
    try {
      const dataUrl = await exportPosterCardPng(
        contact,
        {
          payload,
          style,
          theme,
          ecLevel,
          showLogo,
        },
        mode === 'links' ? 'امسح للتواصل عبر واتساب أو إنستغرام أو تيك توك' : modeOption.label
      );
      triggerFileDownload(dataUrl, `${fileSlug}-card.png`);
      showToast('تم تحميل بطاقة العرض الجاهزة بدقة عالية.');
    } catch {
      showToast('تعذّر تجهيز البطاقة، حاول مرة أخرى.');
    } finally {
      setIsExportingCard(false);
    }
  }, [contact, payload, style, theme, ecLevel, showLogo, mode, modeOption.label, fileSlug, showToast]);

  const handleDownloadQrPng = useCallback(async () => {
    try {
      const canvas = document.createElement('canvas');
      await renderQrToCanvas(canvas, {
        payload,
        size: 1200,
        style,
        theme,
        ecLevel,
        showLogo,
        quietZoneModules: 3,
      });
      triggerFileDownload(canvas.toDataURL('image/png', 1.0), `${fileSlug}-qr.png`);
      showToast('تم تحميل صورة الباركود (PNG).');
    } catch {
      showToast('تعذّر تحميل صورة الباركود.');
    }
  }, [payload, style, theme, ecLevel, showLogo, fileSlug, showToast]);

  const handleDownloadSvg = useCallback(async () => {
    try {
      const svg = await generateQrSvgString({
        payload,
        size: 1000,
        style,
        theme,
        ecLevel,
        showLogo,
        quietZoneModules: 3,
      });
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      triggerFileDownload(url, `${fileSlug}-qr.svg`);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('تم تحميل ملف SVG الجاهز للطباعة.');
    } catch {
      showToast('تعذّر تصدير ملف SVG.');
    }
  }, [payload, style, theme, ecLevel, showLogo, fileSlug, showToast]);

  const handleDownloadVcf = useCallback(() => {
    const blob = new Blob([vcardText], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerFileDownload(url, `${sanitizeFilename(contact.fullName)}.vcf`);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('تم تحميل ملف جهة الاتصال (.vcf).');
  }, [vcardText, contact.fullName, showToast]);

  const handleCopyVCard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(vcardText);
      setCopied(true);
      showToast('تم نسخ نص بطاقة vCard إلى الحافظة.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('تعذّر النسخ التلقائي، انسخ النص يدوياً.');
    }
  }, [vcardText, showToast]);

  const handleShare = useCallback(async () => {
    const targetUrl = menuUrl.trim() || window.location.origin;
    const shareText = `${contact.fullName}\n${contact.phone}\nInstagram: ${contact.instagramUrl}\nTikTok: ${contact.tiktokUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: contact.fullName,
          text: shareText,
          url: targetUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back silently
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText}\n${targetUrl}`);
      showToast('تم نسخ رابط وبيانات مركز شيراز للمشاركة.');
    } catch {
      showToast('تعذّرت المشاركة من هذا المتصفح.');
    }
  }, [contact, menuUrl, showToast]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleResetContact = useCallback(() => {
    setContact(DEFAULT_CONTACT);
    showToast('تمت استعادة البيانات الأصلية لمركز شيراز.');
  }, [showToast]);

  if (view === 'links') {
    return (
      <>
        <CustomerLinksView
          contact={contact}
          qrPayload={linksQrPayload}
          qrStyle={style}
          qrTheme={theme}
          qrEcLevel={ecLevel}
          qrShowLogo={showLogo}
          onDownloadVcf={handleDownloadVcf}
          onShare={handleShare}
          onOpenStudio={openStudio}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#C9A45C]/45 bg-[#1B1813] px-5 py-3 text-xs font-medium text-[#F4EFE6] shadow-2xl"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="no-print border-b border-[#C9A45C]/14 bg-[#0B0A08]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-8 px-5 sm:px-8">
          <a
            href="#qr-stage"
            dir="ltr"
            className="text-base font-semibold tracking-[0.16em] text-[#E4C98B] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            SHIRAZ CENTER
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden items-center gap-7 text-sm font-medium text-[#ABA394] md:flex"
          >
            <button
              type="button"
              onClick={openLinks}
              className="transition-colors hover:text-[#E4C98B] whitespace-nowrap shrink-0"
            >
              صفحة الزبون
            </button>
            <a
              href="#qr-stage"
              className="transition-colors hover:text-[#F4EFE6] whitespace-nowrap shrink-0"
            >
              الباركود
            </a>
            <a
              href="#card-preview"
              className="transition-colors hover:text-[#F4EFE6] whitespace-nowrap shrink-0"
            >
              بطاقة العرض
            </a>
            <a
              href="#vcard-data"
              className="transition-colors hover:text-[#F4EFE6] whitespace-nowrap shrink-0"
            >
              ملف vCard
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadCard}
            disabled={isExportingCard}
            className="h-10 rounded-xl bg-[#C9A45C] px-4 text-xs font-semibold text-[#0B0A08] transition-colors duration-150 hover:bg-[#E4C98B] disabled:opacity-70 whitespace-nowrap shrink-0"
          >
            تحميل البطاقة
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col gap-12 px-5 py-10 sm:px-8 sm:py-12">
        {/* Compact Hero Header */}
        <section className="no-print flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="h-16 w-16 shrink-0 rounded-full p-0.5 ring-1 ring-[#C9A45C]/50 sm:h-20 sm:w-20">
              <img
                src={SHIRAZ_LOGO_URL}
                alt="شعار Shiraz Center"
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-balance text-2xl font-semibold tracking-tight text-[#F4EFE6] sm:text-3xl">
                لوحة باركود مركز شيراز دهوك
              </h1>
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#ABA394] sm:text-sm">
                <span dir="ltr">{contact.fullName}</span>
                <span aria-hidden="true">·</span>
                <span>صفحة خيارات للزبون</span>
                <span aria-hidden="true">·</span>
                <span>جاهز للمسح والطباعة</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openLinks}
            className="h-11 rounded-xl border border-[#C9A45C]/35 bg-[#14120F] px-5 text-xs font-medium text-[#E4C98B] transition-colors duration-150 hover:border-[#C9A45C] hover:bg-[#1B1813] whitespace-nowrap shrink-0"
          >
            معاينة صفحة الزبون
          </button>
        </section>

        {/* Balanced 2-Column Studio Workspace */}
        <div className="no-print grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col lg:col-span-5">
            <QrPreviewStage
              contact={contact}
              payload={payload}
              modeLabel={modeOption.label}
              modeHelper={modeOption.helper}
              style={style}
              theme={theme}
              ecLevel={ecLevel}
              showLogo={showLogo}
              isExportingCard={isExportingCard}
              onDownloadCard={handleDownloadCard}
              onDownloadQrPng={handleDownloadQrPng}
              onDownloadSvg={handleDownloadSvg}
              onDownloadVcf={handleDownloadVcf}
              onShare={handleShare}
              onPrint={handlePrint}
            />
          </div>

          <div className="flex flex-col lg:col-span-7">
            <StudioControls
              mode={mode}
              onModeChange={setMode}
              contact={contact}
              onContactChange={setContact}
              onResetContact={handleResetContact}
              isDirty={isDirty}
              style={style}
              onStyleChange={setStyle}
              themeId={themeId}
              onThemeChange={setThemeId}
              ecLevel={ecLevel}
              onEcLevelChange={setEcLevel}
              showLogo={showLogo}
              onShowLogoChange={setShowLogo}
              menuUrl={menuUrl}
              onMenuUrlChange={handleMenuUrlChange}
              isPrivatePreviewUrl={isPrivatePreviewUrl}
            />
          </div>
        </div>

        {/* Printable Counter Card Showcase */}
        <LuxuryCardShowcase
          contact={contact}
          payload={payload}
          modeLabel={mode === 'links' ? 'امسح لاختيار وسيلة التواصل' : modeOption.label}
          style={style}
          theme={theme}
          ecLevel={ecLevel}
          showLogo={showLogo}
          onDownloadVcf={handleDownloadVcf}
        />

        {/* Raw vCard 3.0 Payload */}
        <VCardInspector
          vcardText={vcardText}
          copied={copied}
          onCopy={handleCopyVCard}
          onDownloadVcf={handleDownloadVcf}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="no-print mt-8 border-t border-[#C9A45C]/12 py-7">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-[#ABA394] sm:px-8">
          <span
            dir="ltr"
            style={{ fontFamily: 'var(--font-display)' }}
            className="tracking-[0.12em] text-[#C9A45C]"
          >
            SHIRAZ CENTER
          </span>
          <div className="flex items-center gap-5">
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F4EFE6]"
            >
              إنستغرام
            </a>
            <a
              href={contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F4EFE6]"
            >
              تيك توك
            </a>
            <a
              href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
              dir="ltr"
              className="font-mono tabular-nums transition-colors hover:text-[#F4EFE6]"
            >
              {contact.phone}
            </a>
          </div>
        </div>
      </footer>

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#C9A45C]/45 bg-[#1B1813] px-5 py-3 text-xs font-medium text-[#F4EFE6] shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
