import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Globe, Printer, QrCode } from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import { generateUrlQrDataUrl } from '../lib/promptpay';
import { formatMoney, formatThb } from '../lib/line-order';

interface SalesDeckPageProps {
  onNavigate: (hash: string) => void;
}

export function SalesDeckPage({ onNavigate }: SalesDeckPageProps) {
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const isEn = lang === 'en';
  const [qrHome, setQrHome] = useState('');

  const shareUrl = isEn
    ? `${AGENCY_CONFIG.publicBaseUrl}/#/en`
    : `${AGENCY_CONFIG.publicBaseUrl}/`;

  useEffect(() => {
    let active = true;
    generateUrlQrDataUrl(shareUrl, { width: 220, darkColor: '#0B2923' }).then((url) => {
      if (active) setQrHome(url);
    });
    return () => {
      active = false;
    };
  }, [shareUrl]);

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 text-[#0B2923]">
      <div className="no-print mx-auto mb-5 flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <button
          type="button"
          onClick={() => onNavigate(isEn ? '#/en' : '#/')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isEn ? 'Back to Storefront' : 'กลับหน้าหลัก'}
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang((p) => (p === 'th' ? 'en' : 'th'))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
          >
            <Globe className="h-3.5 w-3.5 text-[#059669]" />
            {isEn ? 'สลับเป็นภาษาไทย' : 'Switch to English Brochure'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-xs font-bold text-white hover:bg-[#047857]"
          >
            <Printer className="h-4 w-4" />
            {isEn ? 'Print / Save 1-Page PDF' : 'พิมพ์ / บันทึกเป็น PDF 1 หน้า'}
          </button>
        </div>
      </div>

      {/* Printable A4 1-Page Brochure */}
      <article className="print-sheet mx-auto max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B2923] px-8 py-7 text-white">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-[0.2em] text-emerald-300 uppercase">
              {AGENCY_CONFIG.brandName} • {isEn ? 'Official Service Brochure' : 'เอกสารแนะนำบริการและอัตราค่าบริการ'}
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              {isEn
                ? 'Mobile Storefronts, Smart QR Menus & Direct WhatsApp/LINE Booking'
                : 'เว็บหน้าร้าน เมนู QR Code และระบบจองคิวเข้า LINE — จ่ายครั้งเดียวจบ ไม่มีรายเดือน'}
            </h1>
            <p className="mt-2 text-xs text-emerald-100/85">
              {isEn
                ? 'Zero monthly hosting fees • Edit prices via Google Sheets • Free live custom demo before you pay'
                : 'โฮสต์ฟรี 0 บาท/เดือนตลอดชีพ • แก้ราคาเองผ่าน Google Sheets • ทำตัวอย่างร้านคุณให้ดูก่อนฟรี ถูกใจค่อยจ่าย'}
            </p>
          </div>
          {qrHome && (
            <div className="rounded-2xl bg-white p-2.5 text-center text-[#0B2923]">
              <img src={qrHome} alt="Scan for Live Demos" className="h-24 w-24" />
              <p className="mt-1 flex items-center justify-center gap-1 text-[10px] font-bold">
                <QrCode className="h-3 w-3 text-[#059669]" />
                {isEn ? 'Scan Live Demos' : 'สแกนดูตัวอย่าง'}
              </p>
            </div>
          )}
        </div>

        <div className="p-8">
          <div className="grid gap-4 md:grid-cols-3">
            {AGENCY_CONFIG.packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`rounded-2xl border p-5 ${
                  pkg.highlighted
                    ? 'border-[#059669] bg-emerald-50/50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <p className="text-xs font-bold text-[#059669]">
                  {isEn ? pkg.turnaroundEn : pkg.turnaround}
                </p>
                <h2 className="mt-1 text-base font-bold">{isEn ? pkg.nameEn : pkg.name}</h2>
                <p className="font-display mt-2 text-2xl font-bold text-[#0B2923]">
                  {isEn
                    ? `${formatMoney(pkg.priceUsd, 'USD')} / ${formatThb(pkg.priceThb)}`
                    : formatThb(pkg.priceThb)}
                </p>
                <p className="text-[11px] text-slate-500">
                  {isEn ? 'One-time fee • $0/mo hosting' : 'จ่ายครั้งเดียวจบ • ไม่มีรายเดือน'}
                </p>
                <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                  {(isEn ? pkg.featuresEn : pkg.features).map((f) => (
                    <li key={f} className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-700">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-bold text-[#0B2923]">
                {isEn ? 'Simple 3-Step Launch (24–48 Hours)' : 'ขั้นตอนเริ่มงานง่ายๆ ใน 3 ขั้นตอน'}
              </h3>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-slate-700">
                <li>
                  {isEn
                    ? 'Send your business name, prices/menu & WhatsApp/LINE — we build a free working preview.'
                    : 'ส่งชื่อร้าน เมนู/ราคา และช่องทางติดต่อ — เราทำตัวอย่างเว็บจริงให้ลองกดเล่นฟรีก่อน'}
                </li>
                <li>
                  {isEn
                    ? 'Pay 50% deposit (Thai PromptPay / Bank Transfer in Thailand, or Wise / PayPal globally).'
                    : 'ถูกใจค่อยโอนมัดจำ 50% (พร้อมเพย์/โอนบัญชีไทย พร้อมใบเสนอราคาชัดเจน)'}
                </li>
                <li>
                  {isEn
                    ? 'Receive live site, private Google Sheet editor & printable QR standee PDF; pay final 50% on approval.'
                    : 'ตรวจรับเว็บจริง + Google Sheet แก้เมนูเอง + ป้าย QR ตั้งโต๊ะ แล้วค่อยชำระส่วนที่เหลือ 50%'}
                </li>
              </ol>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
              <h3 className="font-bold text-[#0B2923]">
                {isEn ? 'Direct Contact & Live Portfolio' : 'ช่องทางติดต่อโดยตรง'}
              </h3>
              <ul className="mt-2 space-y-1 text-slate-700">
                <li>
                  <strong>Website:</strong> {shareUrl}
                </li>
                <li>
                  <strong>LINE ID:</strong> {AGENCY_CONFIG.contactLineId}
                </li>
                <li>
                  <strong>Email:</strong> {AGENCY_CONFIG.contactEmail}
                </li>
                <li>
                  <strong>Facebook Page:</strong> PromptShop Studio
                </li>
              </ul>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
