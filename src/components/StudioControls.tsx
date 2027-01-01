import { RotateCcw } from 'lucide-react';
import {
  QR_THEMES,
  QrEcLevel,
  QrStyle,
  QrThemeId,
} from '../lib/qrRenderer';
import {
  ContactData,
  QR_MODE_OPTIONS,
  QrMode,
} from '../lib/vcard';

interface StudioControlsProps {
  mode: QrMode;
  onModeChange: (mode: QrMode) => void;
  contact: ContactData;
  onContactChange: (next: ContactData) => void;
  onResetContact: () => void;
  isDirty: boolean;
  style: QrStyle;
  onStyleChange: (style: QrStyle) => void;
  themeId: QrThemeId;
  onThemeChange: (id: QrThemeId) => void;
  ecLevel: QrEcLevel;
  onEcLevelChange: (level: QrEcLevel) => void;
  showLogo: boolean;
  onShowLogoChange: (show: boolean) => void;
  menuUrl: string;
  onMenuUrlChange: (url: string) => void;
  isPrivatePreviewUrl: boolean;
}

const STYLE_OPTIONS: Array<{ id: QrStyle; label: string }> = [
  { id: 'rounded', label: 'ناعم' },
  { id: 'square', label: 'مربع' },
  { id: 'dots', label: 'نقاط' },
];

const EC_OPTIONS: Array<{ id: QrEcLevel; label: string }> = [
  { id: 'M', label: 'M · 15%' },
  { id: 'Q', label: 'Q · 25%' },
  { id: 'H', label: 'H · 30%' },
];

export function StudioControls({
  mode,
  onModeChange,
  contact,
  onContactChange,
  onResetContact,
  isDirty,
  style,
  onStyleChange,
  themeId,
  onThemeChange,
  ecLevel,
  onEcLevelChange,
  showLogo,
  onShowLogoChange,
  menuUrl,
  onMenuUrlChange,
  isPrivatePreviewUrl,
}: StudioControlsProps) {
  return (
    <section
      id="controls"
      aria-label="تخصيص الباركود وبيانات جهة الاتصال"
      className="flex flex-col gap-7 rounded-2xl border border-[#C9A45C]/16 bg-[#14120F] p-6 sm:p-8"
    >
      {/* 1. Barcode Mode Selector */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#F4EFE6]">
            نوع الباركود
          </h2>
          <span className="text-xs text-[#ABA394]">اختر وظيفة المسح</span>
        </div>
        <div
          role="tablist"
          aria-label="نوع الباركود"
          className="grid grid-cols-2 gap-2 sm:grid-cols-3"
        >
          {QR_MODE_OPTIONS.map((option) => {
            const active = option.id === mode;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(option.id)}
                className={`h-11 rounded-xl border px-3 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#C9A45C] bg-[#C9A45C]/14 text-[#E4C98B]'
                    : 'border-[#C9A45C]/14 bg-[#0B0A08]/60 text-[#ABA394] hover:border-[#C9A45C]/35 hover:text-[#F4EFE6]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {mode === 'links' && (
          <div className="mt-2 flex flex-col gap-1.5 border-t border-[#C9A45C]/10 pt-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#ABA394]">
                رابط صفحة الخيارات الذي سيفتحه الباركود
              </span>
              <input
                type="url"
                dir="ltr"
                value={menuUrl}
                onChange={(e) => onMenuUrlChange(e.target.value)}
                placeholder="https://..."
                className="h-11 rounded-xl border border-[#C9A45C]/22 bg-[#0B0A08] px-3.5 font-mono text-xs text-[#F4EFE6] transition-colors focus:border-[#C9A45C] focus:outline-none"
              />
            </label>
            {isPrivatePreviewUrl && (
              <p className="text-xs leading-relaxed text-[#E4C98B]">
                ملاحظة مهمة: هذا رابط المعاينة الخاص بك فقط. بعد نشر الموقع، الصق الرابط العام هنا ثم حمّل الباركود ليعمل على هواتف جميع الزبائن.
              </p>
            )}
          </div>
        )}
      </div>

      {/* 2. Appearance Controls */}
      <div className="flex flex-col gap-5 border-t border-[#C9A45C]/12 pt-6">
        <h2 className="text-sm font-semibold text-[#F4EFE6]">
          مظهر الباركود
        </h2>

        {/* Theme palette */}
        <div className="flex flex-col gap-2.5">
          <span className="text-xs text-[#ABA394]">نظام الألوان</span>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {QR_THEMES.map((item) => {
              const active = item.id === themeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onThemeChange(item.id)}
                  className={`flex h-11 items-center gap-2 rounded-xl border px-2.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#C9A45C] bg-[#C9A45C]/14 text-[#F4EFE6]'
                      : 'border-[#C9A45C]/14 bg-[#0B0A08]/60 text-[#ABA394] hover:border-[#C9A45C]/35 hover:text-[#F4EFE6]'
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 overflow-hidden rounded-full border border-[#C9A45C]/35"
                    aria-hidden="true"
                    style={{
                      background: `linear-gradient(135deg, ${item.swatchTop} 50%, ${item.swatchBottom} 50%)`,
                    }}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Shape + Center Logo */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2.5">
            <span className="text-xs text-[#ABA394]">شكل النقاط</span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#C9A45C]/14 bg-[#0B0A08]/60 p-1">
              {STYLE_OPTIONS.map((opt) => {
                const active = opt.id === style;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onStyleChange(opt.id)}
                    className={`h-9 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-[#C9A45C] text-[#0B0A08]'
                        : 'text-[#ABA394] hover:text-[#F4EFE6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-xs text-[#ABA394]">الشعار وسط الباركود</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#C9A45C]/14 bg-[#0B0A08]/60 p-1">
              <button
                type="button"
                onClick={() => onShowLogoChange(true)}
                className={`h-9 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                  showLogo
                    ? 'bg-[#C9A45C] text-[#0B0A08]'
                    : 'text-[#ABA394] hover:text-[#F4EFE6]'
                }`}
              >
                إظهار الشعار
              </button>
              <button
                type="button"
                onClick={() => onShowLogoChange(false)}
                className={`h-9 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                  !showLogo
                    ? 'bg-[#C9A45C] text-[#0B0A08]'
                    : 'text-[#ABA394] hover:text-[#F4EFE6]'
                }`}
              >
                بدون شعار
              </button>
            </div>
          </div>
        </div>

        {/* Error correction */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#ABA394]">دقة تصحيح الأخطاء</span>
            <span className="text-[11px] text-[#ABA394]">
              يُفضَّل H عند وضع الشعار
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {EC_OPTIONS.map((opt) => {
              const active = opt.id === ecLevel;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onEcLevelChange(opt.id)}
                  className={`h-10 rounded-xl border font-mono text-xs tabular-nums transition-colors duration-150 whitespace-nowrap ${
                    active
                      ? 'border-[#C9A45C] bg-[#C9A45C]/14 text-[#E4C98B]'
                      : 'border-[#C9A45C]/14 bg-[#0B0A08]/60 text-[#ABA394] hover:border-[#C9A45C]/35 hover:text-[#F4EFE6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Contact Fields (Editable + Reset) */}
      <div className="flex flex-col gap-4 border-t border-[#C9A45C]/12 pt-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[#F4EFE6]">
            بيانات جهة الاتصال
          </h2>
          <button
            type="button"
            onClick={onResetContact}
            disabled={!isDirty}
            className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#C9A45C] transition-colors hover:bg-[#C9A45C]/10 disabled:cursor-default disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span>استعادة الأصل</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-[#ABA394]">الاسم (FN)</span>
            <input
              type="text"
              dir="ltr"
              value={contact.fullName}
              onChange={(e) =>
                onContactChange({ ...contact, fullName: e.target.value })
              }
              className="h-11 rounded-xl border border-[#C9A45C]/18 bg-[#0B0A08] px-3.5 text-sm text-[#F4EFE6] transition-colors focus:border-[#C9A45C] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-[#ABA394]">رقم الهاتف (CELL)</span>
            <input
              type="tel"
              dir="ltr"
              value={contact.phone}
              onChange={(e) =>
                onContactChange({ ...contact, phone: e.target.value })
              }
              className="h-11 rounded-xl border border-[#C9A45C]/18 bg-[#0B0A08] px-3.5 font-mono text-sm tabular-nums text-[#F4EFE6] transition-colors focus:border-[#C9A45C] focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-[#ABA394]">رابط إنستغرام (URL)</span>
          <input
            type="url"
            dir="ltr"
            value={contact.instagramUrl}
            onChange={(e) =>
              onContactChange({ ...contact, instagramUrl: e.target.value })
            }
            className="h-11 rounded-xl border border-[#C9A45C]/18 bg-[#0B0A08] px-3.5 font-mono text-xs text-[#F4EFE6] transition-colors focus:border-[#C9A45C] focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-[#ABA394]">
            رابط تيك توك (NOTE)
          </span>
          <input
            type="url"
            dir="ltr"
            value={contact.tiktokUrl}
            onChange={(e) =>
              onContactChange({ ...contact, tiktokUrl: e.target.value })
            }
            className="h-11 rounded-xl border border-[#C9A45C]/18 bg-[#0B0A08] px-3.5 font-mono text-xs text-[#F4EFE6] transition-colors focus:border-[#C9A45C] focus:outline-none"
          />
        </label>
      </div>
    </section>
  );
}
