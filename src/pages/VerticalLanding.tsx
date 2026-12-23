import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  Mail,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import { GALLERY_SHOPS } from '../data/shops';
import { formatMoney, formatThb } from '../lib/line-order';

export type VerticalKind = 'tourism' | 'restaurant' | 'villa' | 'clinic';

interface VerticalLandingProps {
  vertical: VerticalKind;
  onNavigate: (hash: string) => void;
}

const VERTICAL_META: Record<
  VerticalKind,
  {
    defaultLang: 'th' | 'en';
    defaultMonthly: number;
    defaultRate: number;
    rateLabelEn: string;
    rateLabelTh: string;
    monthlyLabelEn: string;
    monthlyLabelTh: string;
    heroImg: string;
    titleEn: string;
    titleTh: string;
    badgeEn: string;
    badgeTh: string;
    h1En: string;
    h1Th: string;
    subEn: string;
    subTh: string;
    calcTitleEn: string;
    calcTitleTh: string;
    lossLabelEn: string;
    lossLabelTh: string;
    saveLabelEn: string;
    saveLabelTh: string;
    saveRatio: number;
    featuredSlugs: string[];
  }
> = {
  tourism: {
    defaultLang: 'en',
    defaultMonthly: 120000,
    defaultRate: 20,
    rateLabelEn: 'OTA Commission Rate (Viator / GYG / Klook)',
    rateLabelTh: 'อัตราค่าคอมมิชชัน OTA (Viator / Klook / GYG)',
    monthlyLabelEn: 'Monthly Sales via OTAs',
    monthlyLabelTh: 'ยอดขายต่อเดือนผ่านแพลตฟอร์ม OTA',
    heroImg: './images/tourism-hero.jpg',
    titleEn: 'PromptShop Studio — 0%-Commission Direct Booking Websites for Thailand Tourism & Tours',
    titleTh: 'PromptShop Studio — เว็บจองทัวร์ เรือ ดำน้ำ & ท่องเที่ยว ไม่เสียค่าคอมฯ OTA',
    badgeEn: 'Built for Dive Shops, Yachts, Muay Thai, Cooking Schools, Villas & Transfers',
    badgeTh: 'ออกแบบเฉพาะสำหรับ ทัวร์เรือ ดำน้ำ พูลวิลล่า ค่ายมวย รถรับส่ง และธุรกิจท่องเที่ยว',
    h1En: 'Stop Losing 20% to OTA Commissions — Capture Direct WhatsApp & PromptPay Bookings',
    h1Th: 'หยุดเสียค่าคอมฯ OTA 15–25% — รับยอดจองตรงผ่าน WhatsApp / LINE พร้อม QR มัดจำ',
    subEn:
      'One single direct group booking pays back your entire website. One-time ฿990–฿2,990 ($49–$149), $0/month hosting forever, live in 24–48 hours.',
    subTh:
      'ปิดการจองตรงเพียงแค่ 1 ทริปก็คืนทุนค่าทำเว็บทันที! จ่ายครั้งเดียว ฿990–฿2,990 ไม่มีค่ารายเดือน โหลดไวใน 1 วินาที เหมาะวางบน Google Maps และ Instagram Bio',
    calcTitleEn: 'How Much Are OTAs (Viator, GetYourGuide, Klook) Taking From You?',
    calcTitleTh: 'คุณเสียค่าคอมมิชชันให้แพลตฟอร์มตัวกลางปีละกี่บาท?',
    lossLabelEn: 'Estimated Commission Lost Every Month',
    lossLabelTh: 'ค่าคอมมิชชันที่เสียไปทุกเดือน',
    saveLabelEn: 'Yearly Cash Saved If Just 35% Book Direct (via Maps / IG / WhatsApp)',
    saveLabelTh: 'เงินสดที่เก็บไว้เองได้ต่อปี (แค่ดึงลูกค้ากลับมาจองตรง 35%)',
    saveRatio: 0.35,
    featuredSlugs: [
      'phuket-diving-club',
      'go-krabi-tours',
      'surin-phuket-muaythai',
      'smile-organic-cooking',
      'siam-pool-villa',
      'ubud-surf-school',
    ],
  },
  restaurant: {
    defaultLang: 'th',
    defaultMonthly: 80000,
    defaultRate: 25,
    rateLabelEn: 'Delivery App GP / Platform Fee',
    rateLabelTh: 'อัตราค่า GP แอปเดลิเวอรี่ / แพลตฟอร์ม',
    monthlyLabelEn: 'Monthly Sales via Delivery Apps',
    monthlyLabelTh: 'ยอดขายต่อเดือนผ่านแอปเดลิเวอรี่',
    heroImg: './images/cafe-hero.jpg',
    titleEn: 'PromptShop Studio — Smart Tabletop QR Menu & WhatsApp/LINE Ordering ($0/mo)',
    titleTh: 'PromptShop Studio — เมนู QR ออนไลน์ & ระบบสั่งเข้า LINE/WhatsApp สำหรับร้านอาหารและคาเฟ่ (ไม่มีรายเดือน)',
    badgeEn: 'Built for Cafés, Restaurants, Bakeries, Beach Bars & Specialty Roasters',
    badgeTh: 'ออกแบบเฉพาะสำหรับ คาเฟ่ ร้านอาหาร เบเกอรี่ บาร์ และร้านเครื่องดื่ม',
    h1En: 'Smart Tabletop QR Menu & WhatsApp/LINE Ordering — Zero Monthly App Fees',
    h1Th: 'เมนูดิจิทัล QR ตั้งโต๊ะ + ตะกร้าสั่งเข้า LINE & พร้อมเพย์ — จ่ายครั้งเดียวจบ ไม่มีรายเดือน',
    subEn:
      'Replace blurry PDF menus and expensive monthly SaaS subscriptions. Guests scan your tabletop QR, customize options, and send structured orders directly to your phone.',
    subTh:
      'เปลี่ยนเมนู PDF ซูมยากและระบบรายเดือนแพงๆ ให้เป็นเว็บเมนูสวยหรู แก้ราคาหรือกด "หมดชั่วคราว" เองได้จากมือถือผ่าน Google Sheets ฟรีตลอดชีพ แถมไฟล์ป้าย QR ตั้งโต๊ะพร้อมพิมพ์',
    calcTitleEn: 'How Much Are Delivery Apps & Monthly Menu Subscriptions Costing Your Café?',
    calcTitleTh: 'ร้านอาหาร/คาเฟ่ของคุณเสียค่า GP แอปและค่ารายเดือนปีละกี่บาท?',
    lossLabelEn: 'Estimated GP Lost Every Month',
    lossLabelTh: 'ค่า GP ที่เสียไปทุกเดือน',
    saveLabelEn: 'Yearly Cash Saved If Just 35% of Regulars Re-Order Direct via QR / LINE',
    saveLabelTh: 'เงินสดที่เก็บไว้เองได้ต่อปี (แค่ดึงลูกค้าประจำกลับมาสั่งตรง 35%)',
    saveRatio: 0.35,
    featuredSlugs: ['baan-khao-cafe', 'peekabrew-sg', 'smile-organic-cooking', 'luxe-nail-studio'],
  },
  villa: {
    defaultLang: 'th',
    defaultMonthly: 180000,
    defaultRate: 18,
    rateLabelEn: 'Agoda / Airbnb / Booking.com Commission',
    rateLabelTh: 'อัตราค่าคอมฯ Agoda / Airbnb / Booking.com',
    monthlyLabelEn: 'Monthly Villa / Resort Room Revenue',
    monthlyLabelTh: 'ยอดจองห้องพัก/พูลวิลล่าต่อเดือนผ่าน OTA',
    heroImg: './images/villa-hero.jpg',
    titleEn: 'PromptShop Studio — 0%-Commission Direct Booking Website for Pool Villas & Resorts',
    titleTh: 'PromptShop Studio — เว็บจองพูลวิลล่า & รีสอร์ตโดยตรง ไม่เสียค่าคอมฯ Agoda/Airbnb (ไม่มีรายเดือน)',
    badgeEn: 'Built for Private Pool Villas, Boutique Resorts, Glamping & Holiday Rentals',
    badgeTh: 'ออกแบบเฉพาะสำหรับ พูลวิลล่าหัวหิน พัทยา เขาใหญ่ ภูเก็ต สมุย รีสอร์ต และโฮมสเตย์',
    h1En: 'Keep 100% of Every Direct Villa Stay — Stop Paying 15–18% to Airbnb & Agoda',
    h1Th: 'หยุดโดนหักค่าคอมฯ Agoda / Airbnb 15–18% — ปิดยอดจองพูลวิลล่าตรงพร้อม QR มัดจำ 50%',
    subEn:
      'Saving commission on just ONE peak-season stay pays for your entire website! Showcase weekday/weekend rates, calculate total & 50% PromptPay deposit live, and lock guests via WhatsApp/LINE.',
    subTh:
      'ประหยัดค่าคอมฯ แค่ 1 คืนช่วงไฮซีซันก็คืนทุนค่าทำเว็บแล้ว! โชว์ราคาวันธรรมดา/ศุกร์-เสาร์ คำนวณยอดมัดจำ 50% พร้อม QR พร้อมเพย์อัตโนมัติ รองรับ 2 ภาษา ไทย/อังกฤษ',
    calcTitleEn: 'How Much Commission Are Agoda & Airbnb Taking From Your Villa Every Year?',
    calcTitleTh: 'พูลวิลล่า/รีสอร์ตของคุณเสียค่าคอมฯ ให้ Agoda / Airbnb ปีละเท่าไหร่?',
    lossLabelEn: 'Commission Lost to OTAs Every Month',
    lossLabelTh: 'ค่าคอมมิชชัน OTA ที่เสียไปทุกเดือน',
    saveLabelEn: 'Yearly Profit Kept When 40% of Repeat & Social Guests Book Direct',
    saveLabelTh: 'กำไรที่เก็บไว้เองได้ต่อปี (แค่ลูกค้าจากเพจ/TikTok/ลูกค้าเก่าจองตรง 40%)',
    saveRatio: 0.4,
    featuredSlugs: ['siam-pool-villa', 'phuket-diving-club', 'go-krabi-tours', 'ubud-surf-school'],
  },
  clinic: {
    defaultLang: 'th',
    defaultMonthly: 150000,
    defaultRate: 15,
    rateLabelEn: 'Estimated Lost DM Leads & No-Show Rate',
    rateLabelTh: 'อัตราแชทหลุด (รอตอบราคา) & ลูกค้าเทนัดโดยประมาณ',
    monthlyLabelEn: 'Monthly Clinic / Salon / Spa Revenue',
    monthlyLabelTh: 'ยอดขายคลินิก / ร้านทำเล็บ / สปาต่อเดือน',
    heroImg: './images/salon-hero.jpg',
    titleEn: 'PromptShop Studio — Bilingual Price Catalog & 30-Sec Booking Site for Clinics & Salons',
    titleTh: 'PromptShop Studio — เว็บแคตตาล็อกราคา & จองคิวพร้อมมัดจำ สำหรับคลินิก ร้านทำเล็บ และสปา',
    badgeEn: 'Built for Dental, Aesthetic Clinics, Nail Studios, Spas, Physio & Barbers',
    badgeTh: 'ออกแบบเฉพาะสำหรับ คลินิกทันตกรรม ความงาม กายภาพ ร้านทำเล็บ และสปา',
    h1En: 'Turn IG, TikTok & Google Maps Visitors Into Paid-Deposit Bookings in 30 Seconds',
    h1Th: 'เปลี่ยนคนกดลิงก์ Bio & Google Maps ให้เป็นคิวจองพร้อมมัดจำภายใน 30 วินาที',
    subEn:
      'End repetitive "How much is this?" DMs. Show transparent treatment menus in English & Thai, let clients pick date + time slot, and lock appointments with instant PromptPay deposit QR.',
    subTh:
      'ลดภาระแอดมินตอบคำถามซ้ำเรื่องราคาและเวลาว่าง ลูกค้าดูรายการหัตถการ + เลือกวัน/ช่วงเวลา + ส่งสรุปเข้า LINE พร้อมสแกน QR มัดจำคิวป้องกันเทนัด จ่ายครั้งเดียวเริ่ม ฿990',
    calcTitleEn: 'How Much Revenue Are You Losing to Slow DM Replies & Unconfirmed No-Shows?',
    calcTitleTh: 'คลินิก/ร้านของคุณเสียโอกาสยอดขายจากแชทหลุดและลูกค้าเทนัดปีละกี่บาท?',
    lossLabelEn: 'Estimated Revenue Leaked Every Month',
    lossLabelTh: 'ยอดขายที่รั่วไหลต่อเดือน (แชทหลุด/เทนัด)',
    saveLabelEn: 'Extra Yearly Revenue Recovered By Recovering Just 45% of Those Bookings',
    saveLabelTh: 'ยอดขายที่ดึงกลับมาได้ต่อปี (แค่ปิดคิวและกันเทนัดได้เพิ่ม 45%)',
    saveRatio: 0.45,
    featuredSlugs: ['luxe-nail-studio', 'smile-organic-cooking', 'baan-khao-cafe', 'siam-pool-villa'],
  },
};

export function VerticalLanding({ vertical, onNavigate }: VerticalLandingProps) {
  const meta = VERTICAL_META[vertical];
  const [lang, setLang] = useState<'th' | 'en'>(meta.defaultLang);
  const isEn = lang === 'en';

  const [monthlyBookings, setMonthlyBookings] = useState(meta.defaultMonthly);
  const [commissionPct, setCommissionPct] = useState(meta.defaultRate);

  useEffect(() => {
    document.title = isEn ? meta.titleEn : meta.titleTh;
  }, [isEn, meta.titleEn, meta.titleTh]);

  const monthlyCommissionLost = Math.round((monthlyBookings * commissionPct) / 100);
  const shiftDirectSavingsYear = Math.round(monthlyCommissionLost * meta.saveRatio * 12);
  const featuredShops = GALLERY_SHOPS.filter((s) => meta.featuredSlugs.includes(s.slug));

  const mailtoHref = `mailto:${AGENCY_CONFIG.contactEmail}?subject=${encodeURIComponent(
    `Free ${vertical.toUpperCase()} Mobile Demo Request — PromptShop Studio`,
  )}&body=${encodeURIComponent(
    isEn
      ? `Hi PromptShop Studio,\n\nPlease build a free live mobile demo for my ${vertical} business:\n- Business Name:\n- City / Island:\n- Website / Instagram / Google Maps:\n\nThank you!`
      : `สวัสดีครับ PromptShop Studio ขอให้ช่วยทำตัวอย่างเว็บฟรีสำหรับธุรกิจของผมครับ:\n- ชื่อร้าน/ธุรกิจ:\n- ย่าน/จังหวัด:\n- ลิงก์เพจ/IG/Google Maps:\n`,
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

          <div className="hidden items-center gap-2 md:flex">
            {(['restaurant', 'villa', 'clinic', 'tourism'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => onNavigate(`#/${v}`)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  vertical === v ? 'bg-[#0B2923] text-white' : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                {v === 'restaurant'
                  ? isEn
                    ? 'Café/QR'
                    : 'คาเฟ่/อาหาร'
                  : v === 'villa'
                    ? isEn
                      ? 'Villas'
                      : 'พูลวิลล่า'
                    : v === 'clinic'
                      ? isEn
                        ? 'Clinic/Spa'
                        : 'คลินิก/สปา'
                      : isEn
                        ? 'Tourism'
                        : 'ทัวร์/ดำน้ำ'}
              </button>
            ))}
          </div>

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
              onClick={() => onNavigate('#/try')}
              className="hidden items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isEn ? '30s Live Builder' : 'ลองสร้างเว็บเอง'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('#/deck')}
              className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:inline-flex"
            >
              <Printer className="h-3.5 w-3.5" />
              {isEn ? 'Brochure' : 'โบรชัวร์'}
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
              {isEn ? meta.badgeEn : meta.badgeTh}
            </span>

            <h1 className="mt-4 text-3xl leading-tight font-bold sm:text-5xl">
              {isEn ? meta.h1En : meta.h1Th}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              {isEn ? meta.subEn : meta.subTh}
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
                onClick={() => onNavigate('#/try')}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <Sparkles className="h-4 w-4 text-emerald-300" />
                {isEn ? 'Try Interactive Live Sandbox' : 'ลองพิมพ์ชื่อร้านสร้างเว็บสด (30 วิ)'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-3 shadow-2xl">
              <img
                src={meta.heroImg}
                alt={meta.h1En}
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

      {/* ROI Savings Calculator */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#059669] uppercase">
            <TrendingUp className="h-4 w-4" />
            {isEn ? 'Direct-Booking ROI Calculator' : 'คำนวณเงินที่ร้านประหยัด/เก็บเพิ่มได้ต่อปี'}
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[#0B2923]">
            {isEn ? meta.calcTitleEn : meta.calcTitleTh}
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-2xl bg-slate-50 p-5">
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>{isEn ? meta.monthlyLabelEn : meta.monthlyLabelTh}</span>
                  <span className="font-display text-sm text-[#0B2923]">
                    {formatThb(monthlyBookings)}
                  </span>
                </div>
                <input
                  type="range"
                  min={20000}
                  max={600000}
                  step={10000}
                  value={monthlyBookings}
                  onChange={(e) => setMonthlyBookings(Number(e.target.value))}
                  className="mt-2 w-full accent-[#059669]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>{isEn ? meta.rateLabelEn : meta.rateLabelTh}</span>
                  <span className="font-display text-sm text-rose-700">{commissionPct}%</span>
                </div>
                <input
                  type="range"
                  min={5}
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
                  {isEn ? meta.lossLabelEn : meta.lossLabelTh}
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-rose-900">
                  {formatThb(monthlyCommissionLost)} / {isEn ? 'mo' : 'เดือน'}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
                <p className="text-xs font-semibold text-emerald-800">
                  {isEn ? meta.saveLabelEn : meta.saveLabelTh}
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-[#0B2923]">
            {isEn ? 'Tap & Test Real Interactive Demos' : 'กดทดลองเล่นเว็บตัวอย่างจริงได้เลย'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('#/free-qr')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <QrCode className="h-3.5 w-3.5" />
            {isEn ? 'Free PromptPay QR Standee Tool' : 'แจกฟรี: เครื่องมือทำป้าย QR พร้อมเพย์'}
          </button>
        </div>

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
                {isEn
                  ? `${p.nameEn.split('—')[0].trim()}: $${p.priceUsd} / ฿${p.priceThb.toLocaleString()}`
                  : `${p.name.split('—')[0].trim()}: ฿${p.priceThb.toLocaleString()}`}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
