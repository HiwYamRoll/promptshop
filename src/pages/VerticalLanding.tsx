import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  Mail,
  Printer,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import { GALLERY_SHOPS } from '../data/shops';
import { formatMoney, formatThb } from '../lib/line-order';

interface VerticalLandingProps {
  vertical: 'tourism' | 'restaurant';
  onNavigate: (hash: string) => void;
}

export function VerticalLanding({ vertical, onNavigate }: VerticalLandingProps) {
  const isTourism = vertical === 'tourism';
  const [lang, setLang] = useState<'th' | 'en'>(isTourism ? 'en' : 'th');
  const isEn = lang === 'en';

  // Interactive commission-bleed savings calculator
  const [monthlyBookings, setMonthlyBookings] = useState(isTourism ? 120000 : 80000);
  const [commissionPct, setCommissionPct] = useState(isTourism ? 20 : 25);

  useEffect(() => {
    document.title = isTourism
      ? 'PromptShop Studio — 0%-Commission Direct Booking Websites for Thailand Tourism & Tours'
      : 'PromptShop Studio — เมนู QR ออนไลน์ & ระบบสั่งเข้า LINE/WhatsApp สำหรับร้านอาหารและคาเฟ่ (ไม่มีรายเดือน)';
  }, [isTourism]);

  const monthlyCommissionLost = Math.round((monthlyBookings * commissionPct) / 100);
  const shiftDirectSavingsYear = Math.round(monthlyCommissionLost * 0.35 * 12);

  const featuredSlugs = isTourism
    ? ['phuket-diving-club', 'go-krabi-tours', 'surin-phuket-muaythai', 'smile-organic-cooking', 'siam-pool-villa', 'ubud-surf-school']
    : ['baan-khao-cafe', 'peekabrew-sg', 'smile-organic-cooking', 'luxe-nail-studio'];

  const featuredShops = GALLERY_SHOPS.filter((s) => featuredSlugs.includes(s.slug));

  const mailtoHref = `mailto:${AGENCY_CONFIG.contactEmail}?subject=${encodeURIComponent(
    isTourism
      ? 'Free Direct-Booking Tourism Demo Request — PromptShop Studio'
      : 'Free Smart QR Menu Demo Request — PromptShop Studio',
  )}&body=${encodeURIComponent(
    isEn
      ? 'Hi PromptShop Studio,\n\nPlease build a free live mobile demo for my business:\n- Business Name:\n- City / Island:\n- Website / Instagram / Google Maps:\n\nThank you!'
      : 'สวัสดีครับ PromptShop Studio ขอให้ช่วยทำตัวอย่างเว็บฟรีสำหรับร้านของผมครับ:\n- ชื่อร้าน:\n- ย่าน/จังหวัด:\n- ลิงก์เพจ/IG/Google Maps:\n',
  )}`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B2923]">
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#F8FAFC]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate(isEn ? '#/en' : '#/')}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0B2923] hover:text-[#059669]"
          >
            <ArrowLeft className="h-4 w-4" />
            {AGENCY_CONFIG.brandName}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((p) => (p === 'en' ? 'th' : 'en'))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0B2923]"
            >
              <Globe className="h-3.5 w-3.5 text-[#059669]" />
              {isEn ? 'ไทย' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('#/deck')}
              className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex"
            >
              <Printer className="h-3.5 w-3.5" />
              {isEn ? '1-Page Brochure' : 'โบรชัวร์ PDF'}
            </button>
            <a
              href={isEn ? mailtoHref : AGENCY_CONFIG.contactLineUrl}
              target={isEn ? undefined : '_blank'}
              rel={isEn ? undefined : 'noreferrer'}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#047857]"
            >
              {isEn ? 'Get Free Demo' : 'ขอตัวอย่างฟรี'}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="relative overflow-hidden bg-[#0B2923] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              {isTourism
                ? isEn
                  ? 'Built for Dive Shops, Yachts, Muay Thai, Cooking Schools, Villas & Transfers'
                  : 'ออกแบบเฉพาะสำหรับ ทัวร์เรือ ดำน้ำ พูลวิลล่า ค่ายมวย รถรับส่ง และธุรกิจท่องเที่ยว'
                : isEn
                  ? 'Built for Cafés, Restaurants, Bakeries, Beach Bars & Specialty Roasters'
                  : 'ออกแบบเฉพาะสำหรับ คาเฟ่ ร้านอาหาร เบเกอรี่ บาร์ และร้านเครื่องดื่ม'}
            </span>

            <h1 className="mt-4 text-3xl leading-tight font-bold sm:text-5xl">
              {isTourism
                ? isEn
                  ? 'Stop Losing 20% to OTA Commissions — Capture Direct WhatsApp & PromptPay Bookings'
                  : 'หยุดเสียค่าคอมฯ OTA 15–25% — รับยอดจองตรงผ่าน WhatsApp / LINE พร้อม QR มัดจำ'
                : isEn
                  ? 'Smart Tabletop QR Menu & WhatsApp/LINE Ordering — Zero Monthly App Fees'
                  : 'เมนูดิจิทัล QR ตั้งโต๊ะ + ตะกร้าสั่งเข้า LINE & พร้อมเพย์ — จ่ายครั้งเดียวจบ ไม่มีรายเดือน'}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              {isTourism
                ? isEn
                  ? 'One single direct group booking pays back your entire website. One-time ฿990–฿2,990 ($49–$149), $0/month hosting forever, live in 24–48 hours.'
                  : 'ปิดการจองตรงเพียงแค่ 1 ทริปก็คืนทุนค่าทำเว็บทันที! จ่ายครั้งเดียว ฿990–฿2,990 ไม่มีค่ารายเดือน โหลดไวใน 1 วินาที เหมาะวางบน Google Maps และ Instagram Bio'
                : isEn
                  ? 'Replace blurry PDF menus and expensive monthly SaaS subscriptions. Guests scan your tabletop QR, customize options, and send structured orders directly to your phone.'
                  : 'เปลี่ยนเมนู PDF ซูมยากและระบบรายเดือนแพงๆ ให้เป็นเว็บเมนูสวยหรู แก้ราคาหรือกด "หมดชั่วคราว" เองได้จากมือถือผ่าน Google Sheets ฟรีตลอดชีพ แถมไฟล์ป้าย QR ตั้งโต๊ะพร้อมพิมพ์'}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={isEn ? mailtoHref : AGENCY_CONFIG.contactLineUrl}
                target={isEn ? undefined : '_blank'}
                rel={isEn ? undefined : 'noreferrer'}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-400"
              >
                {isEn ? <Mail className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
                {isEn ? 'Request Your Free Live Demo First' : 'แอด LINE ขอทำตัวอย่างร้านคุณฟรี'}
              </a>
              <button
                type="button"
                onClick={() => onNavigate(isEn ? '#/en' : '#/')}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                {isEn ? 'See All Pricing ($49–$149 / ฿990–฿2,990)' : 'ดูแพ็กเกจทั้งหมด (990–2,990฿)'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-3 shadow-2xl">
              <img
                src={isTourism ? './images/tourism-hero.jpg' : './images/cafe-hero.jpg'}
                alt={isTourism ? 'Thailand Tourism Direct Booking' : 'Smart QR Cafe Menu'}
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-white/10 p-2.5">
                  <p className="font-display text-lg font-bold text-emerald-300">0%</p>
                  <p className="text-[10px] text-emerald-100/80">{isEn ? 'Commission' : 'หัก GP / คอมฯ'}</p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <p className="font-display text-lg font-bold text-amber-300">0 ฿/mo</p>
                  <p className="text-[10px] text-emerald-100/80">{isEn ? 'Hosting Fee' : 'ค่าโฮสต์รายเดือน'}</p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <p className="font-display text-lg font-bold text-white">24h</p>
                  <p className="text-[10px] text-emerald-100/80">{isEn ? 'Go Live' : 'ส่งงานพร้อมใช้'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Commission Bleed Savings Calculator */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#059669] uppercase">
            <TrendingUp className="h-4 w-4" />
            {isEn ? 'Direct-Booking ROI Calculator' : 'คำนวณเงินที่ร้านประหยัดได้ต่อปี'}
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[#0B2923]">
            {isTourism
              ? isEn
                ? 'How Much Are OTAs (Viator, GetYourGuide, Airbnb, Klook) Taking From You?'
                : 'คุณเสียค่าคอมมิชชันให้แพลตฟอร์มตัวกลางปีละกี่บาท?'
              : isEn
                ? 'How Much Are Delivery Apps & Monthly Menu Subscriptions Costing Your Café?'
                : 'ร้านอาหาร/คาเฟ่ของคุณเสียค่า GP แอปและค่ารายเดือนปีละกี่บาท?'}
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-2xl bg-slate-50 p-5">
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>{isEn ? 'Monthly Sales via Apps / OTAs' : 'ยอดขายต่อเดือนผ่านแอป / OTA'}</span>
                  <span className="font-display text-sm text-[#0B2923]">
                    {formatThb(monthlyBookings)}
                  </span>
                </div>
                <input
                  type="range"
                  min={20000}
                  max={500000}
                  step={10000}
                  value={monthlyBookings}
                  onChange={(e) => setMonthlyBookings(Number(e.target.value))}
                  className="mt-2 w-full accent-[#059669]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>{isEn ? 'Platform Commission / GP Rate' : 'อัตราค่าคอมมิชชัน / GP'}</span>
                  <span className="font-display text-sm text-rose-700">{commissionPct}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={35}
                  step={1}
                  value={commissionPct}
                  onChange={(e) => setCommissionPct(Number(e.target.value))}
                  className="mt-2 w-full accent-rose-600"
                />
              </div>
            </div>

            <div className="grid gap-3">
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                <p className="text-xs font-semibold text-rose-800">
                  {isEn ? 'Estimated Commission Lost Every Month' : 'ค่าคอมมิชชันที่เสียไปทุกเดือน'}
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-rose-900">
                  {formatThb(monthlyCommissionLost)} / {isEn ? 'mo' : 'เดือน'}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
                <p className="text-xs font-semibold text-emerald-800">
                  {isEn
                    ? 'Yearly Cash Saved If Just 35% Book Direct (via Maps / IG / QR)'
                    : 'เงินสดที่เก็บไว้เองได้ต่อปี (แค่ดึงลูกค้าประจำกลับมาสั่งตรง 35%)'}
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-emerald-950">
                  +{formatThb(shiftDirectSavingsYear)} / {isEn ? 'year' : 'ปี'}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-emerald-800">
                  {isEn
                    ? `PromptShop Pro costs only ฿1,990 (${formatMoney(99, 'USD')}) ONCE!`
                    : 'เทียบกับค่าทำเว็บ PromptShop Pro แค่ ฿1,990 จ่ายครั้งเดียวจบ!'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Live Demos */}
      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0B2923]">
          {isEn ? 'Tap & Test Real Interactive Demos' : 'กดทดลองเล่นเว็บตัวอย่างจริงได้เลย'}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredShops.map((shop) => (
            <div
              key={shop.slug}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
            >
              <img src={shop.heroImage} alt={shop.name} className="h-36 w-full object-cover" />
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-bold text-[#059669]">{shop.categoryLabel}</p>
                <h3 className="mt-0.5 text-base font-bold text-[#0B2923]">
                  {isEn && shop.nameEn ? shop.nameEn : shop.name}
                </h3>
                <p className="mt-1 flex-1 text-xs text-slate-600">{shop.district}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`#/s/${shop.slug}`)}
                    className="rounded-xl bg-[#0B2923] px-3 py-2 text-xs font-bold text-white hover:bg-[#059669]"
                  >
                    {isEn ? 'Try Live Demo' : 'เปิดเล่นเดโม'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`#/poster/${shop.slug}`)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    {isEn ? 'QR Standee' : 'ดูป้าย QR'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" />
            {isEn ? '100% Risk-Free Preview Guarantee' : 'รับประกันความพอใจ เห็นตัวอย่างร้านจริงก่อนจ่าย'}
          </p>
          <p className="mt-2 text-sm text-emerald-950">
            {isEn
              ? `Email ${AGENCY_CONFIG.contactEmail} or add LINE ${AGENCY_CONFIG.contactLineId} — we build your custom live preview first for free.`
              : `ทัก LINE ID: ${AGENCY_CONFIG.contactLineId} หรืออีเมล ${AGENCY_CONFIG.contactEmail} — ส่งชื่อร้านให้เราทำตัวอย่างฟรีให้ดูก่อน ถูกใจค่อยจ่ายมัดจำ 50%`}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {AGENCY_CONFIG.packages.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B2923] shadow-2xs"
              >
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                {isEn ? `${p.nameEn.split('—')[0].trim()}: $${p.priceUsd} / ฿${p.priceThb.toLocaleString()}` : `${p.name.split('—')[0].trim()}: ฿${p.priceThb.toLocaleString()}`}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
