import { ArrowLeft, Printer, Sparkles } from 'lucide-react';
import type { ShopConfig } from '../lib/site-schema';

interface PreviewBannerProps {
  shop: ShopConfig;
  lang?: 'th' | 'en';
  onNavigate: (hash: string) => void;
}

export function PreviewBanner({ shop, lang, onNavigate }: PreviewBannerProps) {
  if (!shop.isPreviewDemo) return null;

  const isEn = (lang ?? shop.defaultLang ?? 'th') === 'en';
  const currency = shop.currency ?? 'THB';

  return (
    <div className="no-print sticky top-0 z-40 border-b border-amber-300/60 bg-stone-950 px-3 py-2 text-xs text-amber-100">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 font-semibold text-amber-300">
            <Sparkles className="h-3 w-3" />
            {isEn ? 'Custom Demo Preview' : 'ตัวอย่างออกแบบเฉพาะกิจ (Demo Preview)'}
          </span>
          <span className="hidden truncate text-stone-300 lg:inline">
            {isEn ? (
              <>
                Built for <strong className="text-white">{shop.nameEn || shop.name}</strong> — reply to go live or remove anytime
              </>
            ) : (
              <>
                สำหรับ <strong className="text-white">{shop.name}</strong> — แจ้งปรับแก้หรือลบออกได้ทันที
              </>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate(`#/poster/${shop.slug}`)}
            className="inline-flex items-center gap-1 rounded-full border border-stone-700 bg-stone-900 px-2.5 py-1 text-[11px] font-medium text-stone-200 transition hover:border-amber-400/60 hover:text-white"
          >
            <Printer className="h-3 w-3" />
            {isEn ? 'QR Standee' : 'ดูป้าย QR ตั้งโต๊ะ'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate(isEn ? '#/en' : '#/')}
            className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-500"
          >
            <ArrowLeft className="h-3 w-3" />
            {isEn
              ? currency === 'THB'
                ? 'Launch Yours (฿990 / $49)'
                : 'Launch Yours ($49 one-time)'
              : 'สั่งทำเว็บแบบนี้ (เริ่ม 990฿)'}
          </button>
        </div>
      </div>
    </div>
  );
}
