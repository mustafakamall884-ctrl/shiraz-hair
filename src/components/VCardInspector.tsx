import { Check, Copy, Download } from 'lucide-react';

interface VCardInspectorProps {
  vcardText: string;
  copied: boolean;
  onCopy: () => void;
  onDownloadVcf: () => void;
}

export function VCardInspector({
  vcardText,
  copied,
  onCopy,
  onDownloadVcf,
}: VCardInspectorProps) {
  return (
    <section
      id="vcard-data"
      aria-label="نص بطاقة vCard الخام"
      className="no-print flex flex-col gap-5 border-t border-[#C9A45C]/14 pt-14"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-xl font-semibold text-[#F4EFE6]">
            بيانات ملف vCard 3.0
          </h2>
          <p className="text-sm text-[#ABA394]">
            النص القياسي المضمّن داخل الباركود مطابق تماماً للبيانات التي أرسلتها.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCopy}
            className="flex h-10 items-center gap-2 rounded-xl border border-[#C9A45C]/25 bg-[#14120F] px-4 text-xs font-medium text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/60 hover:text-[#E4C98B] whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0 text-[#E4C98B]" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 shrink-0" />
                <span>نسخ النص</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownloadVcf}
            className="flex h-10 items-center gap-2 rounded-xl border border-[#C9A45C]/25 bg-[#14120F] px-4 text-xs font-medium text-[#F4EFE6] transition-colors duration-150 hover:border-[#C9A45C]/60 hover:text-[#E4C98B] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>تحميل ملف .vcf</span>
          </button>
        </div>
      </div>

      <pre
        dir="ltr"
        className="overflow-x-auto rounded-2xl border border-[#C9A45C]/16 bg-[#14120F] p-5 font-mono text-xs leading-relaxed text-[#E4C98B] sm:p-6 sm:text-[13px]"
      >
        <code>{vcardText}</code>
      </pre>
    </section>
  );
}
