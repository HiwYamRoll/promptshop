import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Printer, Smartphone, Sparkles } from 'lucide-react';
import type { ShopConfig } from '../lib/site-schema';
import { generateUrlQrDataUrl } from '../lib/promptpay';
import { AGENCY_CONFIG } from '../config/agency';

interface QrPosterPageProps {
  shop: ShopConfig;
  onNavigate: (hash: string) => void;
}

export function QrPosterPage({ shop, onNavigate }: QrPosterPageProps) {
  const isEn = (shop.defaultLang ?? 'th') === 'en';
  const [tableLabel, setTableLabel] = useState('');
  const [customHeadline, setCustomHeadline] = useState(
    isEn
      ? shop.template === 'clinic-salon'
        ? 'Scan for Menu & Instant Booking'
        : shop.template === 'sale-page'
          ? 'Scan for Direct Rates & Booking'
          : 'Scan to View Menu & Order'
      : shop.template === 'clinic-salon'
        ? 'สแกนดูรายการบริการ & จองคิว'
        : shop.template === 'sale-page'
          ? 'สแกนดูแพ็กเกจ & เช็กวันว่าง'
          : 'สแกนดูเมนู & สั่งอาหาร',
  );
  const [qrDataUrl, setQrDataUrl] = useState('');

  const targetUrl = useMemo(() => {
    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const base = isLocal
      ? AGENCY_CONFIG.publicBaseUrl
      : window.location.origin + window.location.pathname.replace(/\/$/, '');
    return `${base}/#/s/${shop.slug}`;
  }, [shop.slug]);

  useEffect(() => {
    let active = true;
    generateUrlQrDataUrl(targetUrl, {
      width: 440,
      darkColor: shop.theme.primary,
      lightColor: '#FFFFFF',
    }).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [targetUrl, shop.theme.primary]);

  return (
    <div className="min-h-screen bg-stone-100 px-4 py-6 text-stone-900">
      {/* Control Bar (Hidden on Print) */}
      <div className="no-print mx-auto mb-6 max-w-2xl rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate(`#/s/${shop.slug}`)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEn ? `Back to ${shop.nameEn || shop.name}` : `กลับหน้าเว็บ ${shop.name}`}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
          >
            <Printer className="h-4 w-4" />
            {isEn ? 'Print / Save PDF (A5/A6)' : 'พิมพ์ / บันทึกเป็น PDF (A5/A6)'}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-stone-600">
              {isEn ? 'Standee Headline' : 'ข้อความหัวป้าย'}
            </label>
            <input
              type="text"
              value={customHeadline}
              onChange={(e) => setCustomHeadline(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-stone-600">
              {isEn ? 'Table / Counter Label (optional)' : 'ป้ายระบุโต๊ะ / จุดวาง (ไม่บังคับ เช่น โต๊ะ 1)'}
            </label>
            <input
              type="text"
              value={tableLabel}
              onChange={(e) => setTableLabel(e.target.value)}
              placeholder={isEn ? 'e.g. Table 1 or Reception Desk' : 'เช่น โต๊ะ 1 หรือ เคาน์เตอร์หน้าร้าน'}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Printable Standee Card (A5 proportion) */}
      <div
        className="print-sheet mx-auto flex w-full max-w-[460px] flex-col items-center overflow-hidden rounded-[2.25rem] border border-stone-200 bg-white text-center shadow-xl"
        style={{ backgroundColor: shop.theme.surface }}
      >
        <div
          className="w-full px-8 pt-8 pb-7 text-white"
          style={{ backgroundColor: shop.theme.primary }}
        >
          <p className="text-[11px] font-semibold tracking-[0.22em] text-white/75 uppercase">
            {shop.categoryLabel}
          </p>
          <h1 className="font-serif-th mt-2 text-2xl font-bold">
            {isEn && shop.nameEn ? shop.nameEn : shop.name}
          </h1>
          {!isEn && shop.nameEn && <p className="mt-0.5 text-xs text-white/75">{shop.nameEn}</p>}
          {tableLabel && (
            <span
              className="mt-3 inline-block rounded-full px-4 py-1 text-xs font-bold text-white"
              style={{ backgroundColor: shop.theme.accent }}
            >
              {tableLabel}
            </span>
          )}
        </div>

        <div className="flex flex-col items-center px-8 py-8">
          <div
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-white"
            style={{ backgroundColor: shop.theme.accent }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {customHeadline}
          </div>

          <div className="mt-5 rounded-3xl border-2 border-stone-200 bg-white p-4 shadow-sm">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt={`QR Code ${shop.name}`} className="h-56 w-56 object-contain" />
            ) : (
              <div className="flex h-56 w-56 items-center justify-center text-xs text-stone-400">
                {isEn ? 'Generating QR...' : 'กำลังสร้าง QR...'}
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-stone-700">
            <Smartphone className="h-4 w-4" style={{ color: shop.theme.accent }} />
            <span>
              {isEn
                ? 'Point your phone camera to scan — no app required'
                : 'เปิดกล้องมือถือสแกนได้เลย ไม่ต้องโหลดแอป'}
            </span>
          </div>

          <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-stone-500">
            {shop.openHours} • {shop.district}
          </p>
          <p className="mt-3 break-all font-mono text-[10px] text-stone-400">{targetUrl}</p>
        </div>
      </div>
    </div>
  );
}
