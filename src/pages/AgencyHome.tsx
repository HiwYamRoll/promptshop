import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import { FLAGSHIP_SHOPS, GALLERY_SHOPS, TOTAL_SHOP_COUNT } from '../data/shops';
import { buildLineDeepLink, formatMoney, formatThb } from '../lib/line-order';
import { generatePromptPayQrDataUrl } from '../lib/promptpay';

interface AgencyHomeProps {
  initialLang?: 'th' | 'en';
  onNavigate: (hash: string) => void;
}

const DEMO_TABS = [
  {
    slug: 'baan-khao-cafe',
    label: 'คาเฟ่ & ร้านอาหาร',
    labelEn: 'Café & Restaurant',
    badge: 'Smart QR Menu + ตะกร้าเข้า LINE',
    badgeEn: 'Smart QR Menu + WhatsApp / LINE Cart',
    bullets: [
      'ลูกค้าสแกน QR โต๊ะ เลือกความหวาน/ชนิดนม แล้วส่งออเดอร์เข้า LINE ร้านทันที',
      'เชื่อม Google Sheet แก้ราคาหรือกด "หมดชั่วคราว" เองจากมือถือใน 10 วินาที',
      'แถมไฟล์ป้าย QR ตั้งโต๊ะ A5/A6 พร้อมพิมพ์ส่งร้าน',
    ],
    bulletsEn: [
      'Guests scan the tabletop QR, customize options, and fire structured orders via WhatsApp or LINE',
      'Live Google Sheets CMS — edit prices or toggle Sold Out from your phone in 10 seconds',
      'Includes print-ready A5/A6 tabletop QR standee PDF at zero extra cost',
    ],
  },
  {
    slug: 'luxe-nail-studio',
    label: 'คลินิก / ทำเล็บ / สปา',
    labelEn: 'Salon, Clinic & Wellness',
    badge: 'แคตตาล็อกราคา + จองคิวเข้า LINE',
    badgeEn: 'Service Menu + 30-Sec Slot Booking',
    bullets: [
      'โชว์รายการบริการ ระยะเวลา และราคาโปรโมชันชัดเจน ลดคำถามซ้ำในแชท',
      'ลูกค้าเลือกบริการ + วัน + ช่วงเวลา แล้วส่งข้อความจองคิวเป๊ะๆ เข้า LINE OA',
      'สร้าง QR มัดจำคิวพร้อมเพย์ ป้องกันลูกค้าเทนัด',
    ],
    bulletsEn: [
      'Showcase transparent prices & treatment durations — cut repetitive DM questions in half',
      'Clients pick service + date + time slot and send a clean booking request to WhatsApp/LINE',
      'Supports instant PromptPay deposit QR in Thailand or direct invoice confirmation globally',
    ],
  },
  {
    slug: 'siam-pool-villa',
    label: 'พูลวิลล่า / ทัวร์ / บริการ',
    labelEn: 'Villas, Tours & Charters',
    badge: 'คำนวณราคาสด + ล็อกมัดจำ 50%',
    badgeEn: '0%-Commission Direct Quote Engine',
    bullets: [
      'ลูกค้าเลือกวันธรรมดา/ศุกร์-อาทิตย์ จำนวนคืน-จำนวนคน ระบบคำนวณยอดรวมและมัดจำทันที',
      'โหลดเร็ว < 1 วินาที เหมาะวางบน Google Maps, Bio TikTok/IG และยิงแอด',
      'รองรับสลับ 2 ภาษา ไทย/อังกฤษ สำหรับรับลูกค้าต่างชาติ',
    ],
    bulletsEn: [
      'Stop paying 15–25% OTA / Viator / Airbnb commissions on repeat & Instagram/Maps traffic',
      'Live weekday/peak price & deposit calculator loads under 1 second on mobile',
      'Built-in Bilingual EN/TH switcher ready for international tourists & expats',
    ],
  },
] as const;

const AGENCY_FAQS_TH = [
  {
    q: 'จ่ายครั้งเดียวจบจริงๆ ไหม? มีค่าโฮสติ้งรายเดือนหรือรายปีแอบแฝงหรือเปล่า?',
    a: 'จ่ายครั้งเดียวจบ 100% ครับ เว็บของคุณโฮสต์บนโครงสร้าง Static Cloud มาตรฐานโลก (GitHub Pages / Cloudflare) ซึ่งไม่มีค่ารายเดือนหรือค่าต่ออายุรายปี ยกเว้นกรณีที่คุณอยากซื้อชื่อโดเมน .com ส่วนตัวเพิ่มเองในอนาคต (ประมาณ 350–450 บาท/ปี จ่ายตรงกับผู้ให้บริการโดเมนได้เลย)',
  },
  {
    q: 'ถ้าอยากเปลี่ยนราคาเมนู เพิ่มสินค้าใหม่ หรือกดสินค้าหมด ต้องจ้างแก้ทุกครั้งไหม?',
    a: 'สำหรับแพ็กเกจ Pro (1,990฿) และ Business (2,990฿) เราเชื่อมเว็บเข้ากับ Google Sheets ส่วนตัวของร้านคุณ คุณเปิดแอป Google Sheets บนมือถือแก้ราคาหรือเปลี่ยนสถานะเป็น "หมด" หน้าเว็บจะอัปเดตตามทันทีโดยไม่ต้องเขียนโค้ดและไม่เสียค่าบริการเพิ่มครับ',
  },
  {
    q: 'ทำไมถึงกล้าทำตัวอย่างให้ดูก่อนฟรี?',
    a: 'เพราะเราอยากให้เจ้าของร้านเห็นหน้าตาเว็บของร้านตัวเองบนมือถือจริงๆ กดลองสั่ง/จองคิวได้จริงก่อนตัดสินใจครับ ถ้าไม่ถูกใจไม่ต้องจ่ายเงินแม้แต่บาทเดียว ไม่มีข้อผูกมัดใดๆ',
  },
  {
    q: 'ใช้เวลาทำกี่วัน และรับชำระเงินแบบไหน?',
    a: 'แพ็กเกจ Lite ส่งงานพร้อมใช้ภายใน 24 ชม. และแพ็กเกจ Pro ภายใน 24–48 ชม. หลังส่งข้อมูลร้าน ชำระเงินผ่านพร้อมเพย์/โอนบัญชีธนาคารไทย (มัดจำ 50% เริ่มปรับแต่งข้อมูลจริง และจ่ายอีก 50% เมื่อตรวจงานเสร็จ พร้อมออกใบเสนอราคา/ใบรับเงินให้ครบถ้วน)',
  },
];

const AGENCY_FAQS_EN = [
  {
    q: 'Is it genuinely a one-time payment with $0/month hosting?',
    a: 'Yes — 100%. Your site runs on global static edge infrastructure (GitHub Pages / Cloudflare Pages) with zero monthly server or SaaS fees. The only optional cost is if you buy a custom .com domain (~$10–$12/yr paid directly to your registrar).',
  },
  {
    q: 'Can I update prices, add dishes/packages, or mark items Sold Out myself?',
    a: 'Yes! On Pro ($99 / ฿1,990) and Business ($149 / ฿2,990), your live website connects directly to your private Google Sheet. Open Google Sheets on your phone, edit a price or switch Available to Sold Out, and your live page updates automatically — no developer needed.',
  },
  {
    q: 'Why do you build a free live demo preview first?',
    a: 'Because we want you to tap through your actual mobile site, test the WhatsApp/LINE order flow, and feel the speed before spending a single dollar or baht. If you do not love it, you owe nothing.',
  },
  {
    q: 'How fast is delivery and what payment methods do you accept?',
    a: 'Starter goes live within 24 hours; Pro within 24–48 hours. For businesses in Thailand (including Expat-owned cafés, dive shops, gyms, and villas), we accept instant Thai PromptPay / Bank Transfer (฿990–฿2,990). For global clients, we accept international transfer / Wise / PayPal invoice (50% deposit to customize, 50% upon final approval).',
  },
];

export function AgencyHome({ initialLang = 'th', onNavigate }: AgencyHomeProps) {
  const [lang, setLang] = useState<'th' | 'en'>(initialLang);
  const [priceCurrency, setPriceCurrency] = useState<'THB' | 'USD'>(
    initialLang === 'en' ? 'USD' : 'THB',
  );
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [monthlySaaSFee, setMonthlySaaSFee] = useState(590);
  const [monthlySaaSFeeUsd, setMonthlySaaSFeeUsd] = useState(49);
  const [sandboxAmount, setSandboxAmount] = useState(1990);
  const [sandboxQr, setSandboxQr] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedLine, setCopiedLine] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'cafe-menu' | 'clinic-salon' | 'sale-page'>('all');
  const [reqBizName, setReqBizName] = useState('');
  const [reqBizType, setReqBizType] = useState('');
  const [reqBizLink, setReqBizLink] = useState('');
  const [copiedReq, setCopiedReq] = useState(false);

  useEffect(() => {
    setLang(initialLang);
    if (initialLang === 'en') {
      setPriceCurrency('USD');
    }
  }, [initialLang]);

  const isEn = lang === 'en';

  useEffect(() => {
    document.title = isEn
      ? 'PromptShop Studio — Mobile Storefronts, QR Menus & WhatsApp Booking ($0/mo Hosting)'
      : 'PromptShop Studio — เว็บหน้าร้าน เมนู QR & จองคิวเข้า LINE ไม่มีรายเดือน';
  }, [isEn]);

  const switchLang = (next: 'th' | 'en') => {
    setLang(next);
    setPriceCurrency(next === 'en' ? 'USD' : 'THB');
    onNavigate(next === 'en' ? '#/en' : '#/');
  };

  const handleCopyLineId = async () => {
    try {
      await navigator.clipboard.writeText(AGENCY_CONFIG.contactLineId);
      setCopiedLine(true);
      setTimeout(() => setCopiedLine(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(AGENCY_CONFIG.contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // ignore
    }
  };

  const activeTab = DEMO_TABS[activeTabIdx];
  const activeShop = FLAGSHIP_SHOPS.find((s) => s.slug === activeTab.slug) ?? FLAGSHIP_SHOPS[0];

  useEffect(() => {
    let active = true;
    generatePromptPayQrDataUrl('0899999999', sandboxAmount > 0 ? sandboxAmount : 100, { width: 220 })
      .then((res) => {
        if (active) setSandboxQr(res.dataUrl);
      })
      .catch(() => {
        if (active) setSandboxQr('');
      });
    return () => {
      active = false;
    };
  }, [sandboxAmount]);

  const yearlyCost = isEn ? monthlySaaSFeeUsd * 12 : monthlySaaSFee * 12;
  const firstYearSavings = isEn ? yearlyCost - 99 : yearlyCost - 1990;
  const faqs = isEn ? AGENCY_FAQS_EN : AGENCY_FAQS_TH;

  const emailSubject = encodeURIComponent('Free Custom Mobile Site Demo Request — PromptShop Studio');
  const emailBody = encodeURIComponent(
    'Hi PromptShop Studio,\n\nI would like a free custom mobile storefront / QR menu demo for my business:\n- Business Name:\n- Location / City:\n- Type (Cafe / Dive / Tour / Villa / Salon / Other):\n- Preferred WhatsApp / LINE / Website link:\n\nThank you!',
  );
  const mailtoUrl = `mailto:${AGENCY_CONFIG.contactEmail}?subject=${emailSubject}&body=${emailBody}`;

  const filteredGallery =
    galleryFilter === 'all'
      ? GALLERY_SHOPS
      : GALLERY_SHOPS.filter((s) => s.template === galleryFilter);

  const customDemoMessage = isEn
    ? [
        'Hi PromptShop Studio! Please build a FREE custom mobile demo for my business:',
        `• Business Name: ${reqBizName.trim() || '(my business)'}`,
        `• Category / Niche: ${reqBizType.trim() || 'Cafe / Tour / Salon / Clinic'}`,
        `• Website / IG / Maps: ${reqBizLink.trim() || '(will share in chat)'}`,
        'Thank you!',
      ].join('\n')
    : [
        'สวัสดีครับ PromptShop Studio ขอให้ช่วยทำเว็บตัวอย่างฟรีสำหรับร้านของผมครับ:',
        `• ชื่อร้าน/ธุรกิจ: ${reqBizName.trim() || '(แจ้งชื่อร้าน)'}`,
        `• ประเภทธุรกิจ: ${reqBizType.trim() || 'คาเฟ่ / คลินิก / พูลวิลล่า / ทัวร์'}`,
        `• ลิงก์เพจ / IG / Google Maps: ${reqBizLink.trim() || '(ส่งให้ในแชท)'}`,
        'ขอบคุณครับ!',
      ].join('\n');

  const customEmailHref = `mailto:${AGENCY_CONFIG.contactEmail}?subject=${encodeURIComponent(
    isEn
      ? `Free Demo Request — ${reqBizName.trim() || 'My Business'}`
      : `ขอตัวอย่างเว็บฟรี — ${reqBizName.trim() || 'ร้านของฉัน'}`,
  )}&body=${encodeURIComponent(customDemoMessage)}`;

  const customLineShareHref = buildLineDeepLink({ message: customDemoMessage });

  const handleCopyReq = async () => {
    try {
      await navigator.clipboard.writeText(customDemoMessage);
      setCopiedReq(true);
      setTimeout(() => setCopiedReq(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B2923]">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#F8FAFC]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B2923] font-display text-sm font-bold text-emerald-300">
              PS
            </div>
            <div>
              <p className="font-display text-sm leading-none font-bold tracking-tight text-[#0B2923]">
                {AGENCY_CONFIG.brandName}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {isEn
                  ? 'Zero-Monthly Storefronts • Global & Thailand'
                  : 'เว็บหน้าร้านจบในคลิก • ไม่มีรายเดือน'}
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-5 text-xs font-semibold text-slate-600 md:flex">
            <a href="#live-demos" className="hover:text-[#0B2923]">
              {isEn ? 'Live Demos' : 'ทดลองเล่นเดโม'}
            </a>
            <button
              type="button"
              onClick={() => onNavigate('#/try')}
              className="font-bold text-[#059669] hover:text-[#047857]"
            >
              {isEn ? '✨ 30s Live Builder' : '✨ ลองสร้างเว็บเอง (30 วิ)'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('#/free-qr')}
              className="hover:text-[#0B2923]"
            >
              {isEn ? 'Free QR Standee' : 'ป้าย QR ฟรี'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('#/gp-calc')}
              className="hover:text-[#0B2923]"
            >
              {isEn ? 'GP Calculator' : 'คำนวณ GP ฟรี'}
            </button>
            <a href="#pricing" className="hover:text-[#0B2923]">
              {isEn ? 'Pricing' : 'แพ็กเกจราคา'}
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => switchLang(isEn ? 'th' : 'en')}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-[#0B2923] transition hover:bg-slate-50"
              title="Switch Thai / English"
            >
              <Globe className="h-3.5 w-3.5 text-[#059669]" />
              {isEn ? 'ไทย' : 'EN / Global'}
            </button>
            {!isEn && (
              <button
                type="button"
                onClick={() => onNavigate('#/invoice')}
                className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 lg:inline-flex"
                title="เครื่องมือออกใบเสนอราคา/ใบรับเงิน (Local)"
              >
                <FileText className="h-3.5 w-3.5" />
                ออกใบเสนอราคา
              </button>
            )}
            <a
              href="#pricing"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#047857]"
            >
              {isEn ? 'Get Free Demo' : 'ขอตัวอย่างฟรี'}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-900">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              {isEn
                ? 'We build your custom mobile demo FIRST for free — pay only if you love it'
                : 'ทำตัวอย่างเว็บของร้านคุณให้ดูก่อนฟรี — ถูกใจค่อยจ่าย'}
            </div>

            <h1 className="mt-5 text-3xl leading-[1.18] font-bold tracking-tight text-[#0B2923] sm:text-5xl">
              {isEn ? (
                <>
                  Mobile Storefront, Smart QR Menu &amp; WhatsApp Booking —{' '}
                  <span className="text-[#059669]">One-Time Fee, $0/mo Hosting</span>
                </>
              ) : (
                <>
                  เว็บหน้าร้าน เมนู QR &amp; จองคิวเข้า LINE{' '}
                  <span className="text-[#059669]">จ่ายครั้งเดียวจบ ไม่มีรายเดือน</span>
                </>
              )}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {isEn ? (
                <>
                  Built for{' '}
                  <strong>
                    Cafés, Dive Shops, Yacht Tours, Muay Thai Gyms, Salons, Villas &amp; Local
                    Businesses
                  </strong>{' '}
                  in Thailand &amp; Worldwide. Loads in under 1 second, captures{' '}
                  <strong>0%-commission WhatsApp &amp; LINE orders</strong>, and lets you edit
                  prices from your phone via <strong>Google Sheets forever</strong>.
                </>
              ) : (
                <>
                  ออกแบบมาเพื่อ <strong>คาเฟ่ ร้านอาหาร คลินิก ร้านทำเล็บ พูลวิลล่า และ SME ไทย</strong>{' '}
                  โหลดไวใน 1 วินาที วางบน Google Maps / Bio / ป้าย QR โต๊ะได้ทันที แถมเชื่อม{' '}
                  <strong>Google Sheet ให้คุณแก้ราคาหรือกดสินค้าหมดเองจากมือถือฟรีตลอดชีพ</strong>
                </>
              )}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('#/try')}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0B2923] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#134238]"
              >
                <Sparkles className="h-4 w-4 text-emerald-300" />
                {isEn ? 'Build Your Live Preview (30s)' : 'ลองพิมพ์ชื่อร้านสร้างเว็บสด (ฟรี!)'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#/free-qr')}
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 sm:text-sm"
              >
                <QrCode className="h-4 w-4 text-[#059669]" />
                {isEn ? 'Free QR Standee' : 'ทำป้าย QR พร้อมเพย์ฟรี'}
              </button>

              {isEn ? (
                <>
                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#059669] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#047857]"
                  >
                    <Mail className="h-4 w-4" />
                    Email for Free Demo
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                  >
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Copy className="h-4 w-4 text-slate-500" />
                    )}
                    {copiedEmail ? 'Email Copied!' : AGENCY_CONFIG.contactEmail}
                  </button>
                  <a
                    href={AGENCY_CONFIG.contactLineUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#06C755] px-4 py-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#05b34c]"
                  >
                    LINE (Thailand)
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </>
              ) : (
                <>
                  <a
                    href={AGENCY_CONFIG.contactLineUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#06C755] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#05b34c]"
                  >
                    แอด LINE ขอตัวอย่างฟรี
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  {AGENCY_CONFIG.contactMessengerUrl && (
                    <a
                      href={AGENCY_CONFIG.contactMessengerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#1877F2] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#1465d1]"
                    >
                      เพจ Facebook
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyLineId}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                  >
                    {copiedLine ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Copy className="h-4 w-4 text-slate-500" />
                    )}
                    {copiedLine ? 'คัดลอก LINE ID แล้ว!' : `LINE ID: ${AGENCY_CONFIG.contactLineId}`}
                  </button>
                </>
              )}
            </div>

            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-slate-100 pt-6">
              <div>
                <p className="font-display text-2xl font-bold text-[#0B2923]">
                  {isEn ? '$0 / mo' : '0 ฿'}
                </p>
                <p className="text-xs text-slate-500">
                  {isEn ? 'Lifetime static hosting' : 'ค่าโฮสต์รายเดือนตลอดชีพ'}
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#059669]">
                  {isEn ? '24 hrs' : '24 ชม.'}
                </p>
                <p className="text-xs text-slate-500">
                  {isEn ? 'Fast turnaround delivery' : 'ส่งงานพร้อมใช้งานจริง'}
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#D97706]">
                  {isEn ? '$49 / ฿990' : '990 ฿'}
                </p>
                <p className="text-xs text-slate-500">
                  {isEn ? 'One-time, no subscription' : 'เริ่มต้น จ่ายครั้งเดียวจบ'}
                </p>
              </div>
            </div>
          </div>

          {/* Signature Interactive Live Demo Showcase Card */}
          <div id="live-demos" className="lg:col-span-6">
            <div className="rounded-[2rem] border border-slate-200 bg-[#0B2923] p-4 text-white shadow-2xl sm:p-5">
              {/* Niche Switcher */}
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white/10 p-1">
                {DEMO_TABS.map((tab, idx) => (
                  <button
                    key={tab.slug}
                    type="button"
                    onClick={() => setActiveTabIdx(idx)}
                    className={`rounded-xl px-2 py-2 text-[11px] font-bold transition sm:text-xs ${
                      activeTabIdx === idx
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'text-emerald-100/80 hover:text-white'
                    }`}
                  >
                    {isEn ? tab.labelEn : tab.label}
                  </button>
                ))}
              </div>

              {activeShop && (
                <div className="mt-4 overflow-hidden rounded-2xl bg-white text-slate-900">
                  <div className="relative h-48 w-full sm:h-52">
                    <img
                      src={activeShop.heroImage}
                      alt={isEn && activeShop.nameEn ? activeShop.nameEn : activeShop.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute right-4 bottom-3 left-4 text-white">
                      <span className="inline-block rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold">
                        {isEn ? activeTab.badgeEn : activeTab.badge}
                      </span>
                      <h2 className="font-serif-th mt-1 text-xl font-bold">
                        {isEn && activeShop.nameEn ? activeShop.nameEn : activeShop.name}
                      </h2>
                      <p className="line-clamp-1 text-xs text-white/80">
                        {isEn && activeShop.taglineEn ? activeShop.taglineEn : activeShop.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="p-4">
                    <ul className="space-y-1.5">
                      {(isEn ? activeTab.bulletsEn : activeTab.bullets).map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-slate-700">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate(`#/s/${activeShop.slug}`)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B2923] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#059669]"
                      >
                        {isEn ? 'Open Live Demo' : 'เปิดทดลองเล่นจริง'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate(`#/poster/${activeShop.slug}`)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
                      >
                        <Printer className="h-3.5 w-3.5 text-emerald-700" />
                        {isEn ? 'View QR Standee' : 'ดูป้าย QR ตั้งโต๊ะ'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ROI Savings Calculator + Live PromptPay QR Sandbox */}
      <section id="roi-compare" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Cost Comparison */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7 sm:p-8">
            <p className="text-xs font-bold tracking-[0.16em] text-[#059669] uppercase">
              Zero Monthly Trap
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#0B2923]">
              {isEn
                ? 'Stop Paying Monthly Website & Menu Subscriptions'
                : 'เทียบให้เห็นชัดๆ: หยุดจ่ายค่ารายเดือนทุกปี'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {isEn
                ? 'Typical SaaS menu builders, Wix/Squarespace plans, or booking apps charge $29–$120/month forever. Slide to see your Year-1 cash savings:'
                : 'ระบบเมนูออนไลน์หรือเซลเพจรายเดือนทั่วไปคิด 300–1,500 บาท/เดือน ลองเลื่อนแถบดูว่าใน 1 ปีร้านคุณประหยัดเงินสดไปได้กี่บาท:'}
            </p>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>{isEn ? 'Typical Monthly SaaS / Wix Plan' : 'ค่าระบบรายเดือนเจ้าอื่น'}</span>
                <span className="font-display text-base font-bold text-slate-900">
                  {isEn ? `$${monthlySaaSFeeUsd} / mo` : `${formatThb(monthlySaaSFee)} / เดือน`}
                </span>
              </div>
              {isEn ? (
                <>
                  <input
                    type="range"
                    min={19}
                    max={129}
                    step={5}
                    value={monthlySaaSFeeUsd}
                    onChange={(e) => setMonthlySaaSFeeUsd(Number(e.target.value))}
                    className="mt-3 w-full accent-[#059669]"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                    <span>$19/mo</span>
                    <span>$69/mo</span>
                    <span>$129/mo</span>
                  </div>
                </>
              ) : (
                <>
                  <input
                    type="range"
                    min={300}
                    max={1500}
                    step={50}
                    value={monthlySaaSFee}
                    onChange={(e) => setMonthlySaaSFee(Number(e.target.value))}
                    className="mt-3 w-full accent-[#059669]"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                    <span>฿300/เดือน</span>
                    <span>฿900/เดือน</span>
                    <span>฿1,500/เดือน</span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-4">
                <p className="text-xs font-semibold text-rose-800">
                  {isEn ? 'Subscription SaaS (Year 1)' : 'ระบบรายเดือน (รวม 1 ปี)'}
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-rose-900">
                  {isEn ? formatMoney(yearlyCost, 'USD') : formatThb(yearlyCost)}
                </p>
                <p className="mt-1 text-[11px] text-rose-700">
                  {isEn
                    ? 'Stop paying = your site & QR links go offline'
                    : 'และต้องจ่ายต่อทุกปี หยุดจ่าย = เว็บปิด'}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
                <p className="text-xs font-semibold text-emerald-800">
                  {isEn ? 'PromptShop Pro (One-Time)' : 'PromptShop Pro (จ่ายครั้งเดียว)'}
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-emerald-950">
                  {isEn ? '$99 (or ฿1,990)' : '฿1,990'}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-emerald-800">
                  {isEn
                    ? `Save ${formatMoney(Math.max(0, firstYearSavings), 'USD')} in Year 1 alone!`
                    : `ปีแรกประหยัดทันที ${formatThb(Math.max(0, firstYearSavings))}!`}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive PromptPay QR Sandbox */}
          <div className="rounded-3xl border border-slate-200 bg-[#0B2923] p-6 text-white shadow-sm lg:col-span-5 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-emerald-300 uppercase">
              <QrCode className="h-4 w-4" />
              {isEn ? 'Live Thai PromptPay & Direct Pay' : 'Live PromptPay Engine'}
            </div>
            <h3 className="mt-1 text-xl font-bold">
              {isEn
                ? 'Instant PromptPay QR for Thailand Businesses'
                : 'ทดสอบสร้าง QR พร้อมเพย์อัตโนมัติ'}
            </h3>
            <p className="mt-1.5 text-xs text-emerald-100/80">
              {isEn
                ? 'Operating in Thailand (Phuket, Samui, Chiang Mai, Bangkok)? Your site auto-generates real EMVCo Thai QR Payment codes with 0% gateway fees. Global clients use direct WhatsApp/Invoice flow.'
                : 'เมื่อลูกค้ากดสั่งซื้อหรือจองคิวบนเว็บ ระบบจะสร้าง QR EMVCo ตรงตามยอดออเดอร์ให้สแกนจ่ายเข้าบัญชีร้านคุณทันที ไม่มีหัก GP'}
            </p>

            <div className="mt-4 flex items-center gap-2">
              {[250, 990, 1990].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSandboxAmount(amt)}
                  className={`rounded-xl px-3 py-1.5 font-display text-xs font-bold transition ${
                    sandboxAmount === amt
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                  }`}
                >
                  {formatThb(amt)}
                </button>
              ))}
              <input
                type="number"
                min={1}
                value={sandboxAmount}
                onChange={(e) => setSandboxAmount(Math.max(1, Number(e.target.value) || 0))}
                className="w-24 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 font-display text-xs font-bold text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="mt-4 flex items-center gap-4 rounded-2xl bg-white p-3.5 text-slate-900">
              {sandboxQr ? (
                <img src={sandboxQr} alt="Live PromptPay QR Demo" className="h-28 w-28 shrink-0" />
              ) : (
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">
                  Loading...
                </div>
              )}
              <div className="text-xs">
                <p className="font-bold text-[#113566]">Official EMVCo Thai QR</p>
                <p className="font-display mt-1 text-xl font-bold text-[#0B2923]">
                  {formatThb(sandboxAmount)}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">
                  {isEn
                    ? '100% direct to your Thai bank account — zero middleman, zero GP cut.'
                    : 'เงินโอนตรงเข้าบัญชีร้าน 100% ไม่ผ่านคนกลาง ไม่มีค่าธรรมเนียมรายรายการ'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Google Sheets CMS 3-Step Workflow */}
      <section className="border-y border-slate-200/80 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.16em] text-[#059669] uppercase">
              Google Sheets CMS
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#0B2923] sm:text-3xl">
              {isEn
                ? 'Edit Prices, Packages, or Sold-Out Status From Your Phone in 10 Seconds'
                : 'แก้ราคา เพิ่มเมนู กดสินค้าหมดเองได้จากมือถือใน 10 วินาที'}
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {(isEn
              ? [
                  {
                    icon: Database,
                    title: '1. Open Your Private Google Sheet',
                    desc: 'We hand you a clean, pre-formatted spreadsheet (Category • Name • Price • Available / Sold Out).',
                  },
                  {
                    icon: Zap,
                    title: '2. Edit Any Price or Toggle Sold Out',
                    desc: 'Update straight from the Google Sheets mobile app — no WordPress logins, no code, no broken plugins.',
                  },
                  {
                    icon: ShieldCheck,
                    title: '3. Your Live Website Updates Automatically',
                    desc: 'Customers scanning your QR code or clicking your Maps/IG link instantly see live prices at $0/mo.',
                  },
                ]
              : [
                  {
                    icon: Database,
                    title: '1. เปิด Google Sheet ของร้านคุณ',
                    desc: 'เราเตรียมตารางภาษาไทยสำเร็จรูปให้ครบ (หมวดหมู่ • ชื่อเมนู • ราคา • สถานะพร้อมขาย/หมด)',
                  },
                  {
                    icon: Zap,
                    title: '2. แก้ราคาหรือเลือก "หมด"',
                    desc: 'พิมพ์แก้จากแอป Google Sheets บนมือถือได้เลย ไม่ต้องจำรหัสหลังบ้านซับซ้อน',
                  },
                  {
                    icon: ShieldCheck,
                    title: '3. หน้าเว็บอัปเดตให้ทันที',
                    desc: 'ลูกค้าที่สแกน QR ดูเมนูจะเห็นราคาและสถานะล่าสุดทันที โฮสต์ฟรี 0 บาทตลอดชีพ',
                  },
                ]
            ).map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#0B2923]">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12-Industry Live Showcase Gallery */}
      <section id="gallery" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-[#059669] uppercase">
              {isEn
                ? `${TOTAL_SHOP_COUNT}+ Built Industry Prototypes`
                : `ตัวอย่างจริงกว่า ${TOTAL_SHOP_COUNT}+ ธุรกิจ`}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#0B2923] sm:text-3xl">
              {isEn
                ? 'Explore Live Storefronts Across 12 Industries'
                : 'ดูตัวอย่างเว็บจริงแยกตามประเภทธุรกิจ (กดเล่นได้ทุกหน้า)'}
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', isEn ? 'All (12)' : 'ทั้งหมด (12)'],
                ['cafe-menu', isEn ? 'Cafés & Food' : 'คาเฟ่ & อาหาร'],
                ['clinic-salon', isEn ? 'Clinics, Salons & Gyms' : 'คลินิก / ทำเล็บ / ค่ายมวย'],
                ['sale-page', isEn ? 'Tours, Villas & Solar' : 'ทัวร์ / วิลล่า / โซล่า'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setGalleryFilter(key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  galleryFilter === key
                    ? 'bg-[#0B2923] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredGallery.map((shop) => (
            <button
              key={shop.slug}
              type="button"
              onClick={() => onNavigate(`#/s/${shop.slug}`)}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-md"
            >
              <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                <img
                  src={shop.heroImage}
                  alt={isEn && shop.nameEn ? shop.nameEn : shop.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#0B2923]">
                  {shop.currency} • {shop.defaultLang === 'en' ? 'EN / WhatsApp' : 'TH / LINE'}
                </span>
              </div>
              <div className="p-3.5">
                <p className="truncate text-[11px] font-semibold text-[#059669]">
                  {shop.categoryLabel}
                </p>
                <h3 className="mt-0.5 truncate text-sm font-bold text-[#0B2923]">
                  {isEn && shop.nameEn ? shop.nameEn : shop.name}
                </h3>
                <p className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="truncate">{shop.district}</span>
                  <span className="shrink-0 font-bold text-[#059669] group-hover:underline">
                    {isEn ? 'Preview →' : 'ทดลองเล่น →'}
                  </span>
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.16em] text-[#059669] uppercase">
            One-Time Pricing
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[#0B2923]">
            {isEn
              ? 'Simple One-Time Pricing — Zero Monthly Hosting'
              : 'แพ็กเกจโปร่งใส จ่ายครั้งเดียวจบ ไม่มีรายเดือน'}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {isEn
              ? 'Request a free live preview of your business first. Pay 50% deposit only when you want to go live.'
              : 'ส่งข้อมูลร้านให้เราทำตัวอย่างดูก่อนฟรี ถูกใจแล้วค่อยมัดจำ 50% ผ่านพร้อมเพย์'}
          </p>

          {isEn && (
            <div className="mt-5 inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs">
              <button
                type="button"
                onClick={() => setPriceCurrency('USD')}
                className={`rounded-xl px-4 py-1.5 text-xs font-bold transition ${
                  priceCurrency === 'USD'
                    ? 'bg-[#0B2923] text-white'
                    : 'text-slate-600 hover:text-[#0B2923]'
                }`}
              >
                Global USD (Wise / PayPal)
              </button>
              <button
                type="button"
                onClick={() => setPriceCurrency('THB')}
                className={`rounded-xl px-4 py-1.5 text-xs font-bold transition ${
                  priceCurrency === 'THB'
                    ? 'bg-[#059669] text-white'
                    : 'text-slate-600 hover:text-[#0B2923]'
                }`}
              >
                Thailand Local THB (PromptPay)
              </button>
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {AGENCY_CONFIG.packages.map((pkg) => {
            const displayPrice =
              priceCurrency === 'USD'
                ? formatMoney(pkg.priceUsd, 'USD')
                : formatThb(pkg.priceThb);
            const ctaHref = isEn ? mailtoUrl : AGENCY_CONFIG.contactLineUrl;
            return (
              <div
                key={pkg.id}
                className={`relative flex flex-col rounded-3xl border p-6 transition ${
                  pkg.highlighted
                    ? 'border-[#059669] bg-[#0B2923] text-white shadow-xl'
                    : 'border-slate-200 bg-white text-[#0B2923] shadow-xs'
                }`}
              >
                {(isEn ? pkg.badgeEn : pkg.badge) && (
                  <span
                    className={`mb-3 inline-block w-fit rounded-full px-3 py-1 text-[11px] font-bold ${
                      pkg.highlighted
                        ? 'bg-emerald-500 text-white'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {isEn ? pkg.badgeEn : pkg.badge}
                  </span>
                )}

                <h3 className="text-lg font-bold">{isEn ? pkg.nameEn : pkg.name}</h3>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    pkg.highlighted ? 'text-emerald-100/80' : 'text-slate-500'
                  }`}
                >
                  {isEn ? pkg.subtitleEn : pkg.subtitle}
                </p>

                <div className="mt-5 flex items-baseline gap-2 border-y border-current/10 py-4">
                  <span className="font-display text-4xl font-bold">{displayPrice}</span>
                  <span
                    className={`text-xs ${pkg.highlighted ? 'text-emerald-200' : 'text-slate-500'}`}
                  >
                    {isEn
                      ? `one-time • ${pkg.turnaroundEn}`
                      : `ครั้งเดียวจบ • ${pkg.turnaround}`}
                  </span>
                </div>

                <ul className="mt-5 flex-1 space-y-2.5">
                  {(isEn ? pkg.featuresEn : pkg.features).map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs leading-relaxed">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          pkg.highlighted ? 'text-emerald-400' : 'text-emerald-600'
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={ctaHref}
                  target={isEn ? undefined : '_blank'}
                  rel={isEn ? undefined : 'noreferrer'}
                  className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold transition ${
                    pkg.highlighted
                      ? 'bg-emerald-500 text-white hover:bg-emerald-400'
                      : 'bg-[#0B2923] text-white hover:bg-[#059669]'
                  }`}
                >
                  {isEn
                    ? `Request Free Demo (${displayPrice})`
                    : `ทักขอตัวอย่างฟรี (${displayPrice})`}
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-[#0B2923]">
          {isEn ? 'Frequently Asked Questions' : 'คำถามที่เจ้าของร้านถามบ่อย'}
        </h2>
        <div className="mt-6 space-y-3">
          {faqs.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-[#0B2923]"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <div className="border-t border-slate-100 px-5 py-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 60-Second Free Custom Demo Request Builder */}
      <section id="free-demo-form" className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <div className="rounded-[2rem] border border-emerald-200 bg-[#0B2923] p-6 text-white shadow-xl sm:p-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.16em] text-emerald-300 uppercase">
              {isEn ? 'Zero-Risk 24h Preview' : 'ขอทำเว็บตัวอย่างฟรีใน 24 ชม.'}
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              {isEn
                ? 'Want to See Your Own Business Live First? Takes 30 Seconds.'
                : 'อยากเห็นหน้าเว็บของร้านคุณเองบนมือถือ? กรอก 3 ช่องส่งให้เราทำตัวอย่างฟรี!'}
            </h2>
            <p className="mt-1.5 text-xs text-emerald-100/80 sm:text-sm">
              {isEn
                ? 'Fill in your business name & link below — we generate your ready-to-send brief and reply with a working live demo link.'
                : 'กรอกชื่อร้านและประเภทธุรกิจ ระบบจะจัดข้อความให้กดส่งเข้า LINE หรืออีเมลได้ทันที ไม่มีค่าใช้จ่ายใดๆ ครับ'}
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={reqBizName}
              onChange={(e) => setReqBizName(e.target.value)}
              placeholder={isEn ? 'Business Name (e.g. Blue Bay Dive)' : 'ชื่อร้าน / ธุรกิจของคุณ'}
              className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-3 text-xs text-white placeholder:text-emerald-100/60 focus:border-emerald-400 focus:outline-none"
            />
            <input
              type="text"
              value={reqBizType}
              onChange={(e) => setReqBizType(e.target.value)}
              placeholder={isEn ? 'Type (Cafe / Dive / Villa / Salon)' : 'ประเภท (คาเฟ่ / คลินิก / วิลล่า / ทัวร์)'}
              className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-3 text-xs text-white placeholder:text-emerald-100/60 focus:border-emerald-400 focus:outline-none"
            />
            <input
              type="text"
              value={reqBizLink}
              onChange={(e) => setReqBizLink(e.target.value)}
              placeholder={isEn ? 'Instagram / Google Maps / Website' : 'ลิงก์เพจ FB / IG / Google Maps'}
              className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-3 text-xs text-white placeholder:text-emerald-100/60 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {isEn ? (
              <>
                <a
                  href={customEmailHref}
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-xs font-bold text-white transition hover:bg-emerald-400 sm:text-sm"
                >
                  <Mail className="h-4 w-4" />
                  Send Free Demo Request via Email
                </a>
                <a
                  href={AGENCY_CONFIG.contactLineUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#06C755] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#05b34c] sm:text-sm"
                >
                  Chat on LINE (Thailand)
                  <ExternalLink className="h-4 w-4" />
                </a>
              </>
            ) : (
              <>
                <a
                  href={AGENCY_CONFIG.contactLineUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#06C755] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#05b34c] sm:text-sm"
                >
                  แอด LINE ({AGENCY_CONFIG.contactLineId}) ขอตัวอย่างฟรี
                  <ExternalLink className="h-4 w-4" />
                </a>
                <a
                  href={customLineShareHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-500 sm:text-sm"
                >
                  ส่งข้อความนี้ผ่าน LINE
                </a>
                <a
                  href={customEmailHref}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-bold text-white transition hover:bg-white/20 sm:text-sm"
                >
                  <Mail className="h-4 w-4" />
                  ส่งทางอีเมล
                </a>
              </>
            )}
            <button
              type="button"
              onClick={handleCopyReq}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-bold text-emerald-100 transition hover:bg-white/20"
            >
              {copiedReq ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              {copiedReq
                ? isEn
                  ? 'Brief Copied!'
                  : 'คัดลอกข้อความแล้ว!'
                : isEn
                  ? 'Copy Brief'
                  : 'คัดลอกข้อความ'}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white pb-20 pt-8 text-center text-xs text-slate-500 sm:pb-8">
        <p className="font-semibold text-[#0B2923]">
          {AGENCY_CONFIG.brandName} ({AGENCY_CONFIG.brandNameTh})
        </p>
        <p className="mt-1">
          {isEn
            ? 'Zero-Monthly Mobile Storefronts, QR Menus & WhatsApp/LINE Direct Booking • Thailand & Worldwide'
            : 'เว็บหน้าร้าน เมนู QR และระบบจองคิวเข้า LINE สำหรับธุรกิจไทย • จ่ายครั้งเดียว ไม่มีรายเดือน'}
        </p>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-3 font-semibold text-emerald-800">
          <button
            type="button"
            onClick={() => onNavigate('#/try')}
            className="underline hover:text-emerald-600"
          >
            {isEn ? '30s Interactive Builder' : 'ลองสร้างเว็บเอง (30 วิ)'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onNavigate('#/free-qr')}
            className="underline hover:text-emerald-600"
          >
            {isEn ? 'Free PromptPay QR Standee' : 'ทำป้าย QR พร้อมเพย์ฟรี'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onNavigate('#/gp-calc')}
            className="underline hover:text-emerald-600"
          >
            {isEn ? 'GP & OTA Calculator' : 'คำนวณค่า GP / OTA ฟรี'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onNavigate('#/villa')}
            className="underline hover:text-emerald-600"
          >
            {isEn ? 'Pool Villas & Resorts' : 'พูลวิลล่า / รีสอร์ต'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onNavigate('#/clinic')}
            className="underline hover:text-emerald-600"
          >
            {isEn ? 'Clinics & Salons' : 'คลินิก / ร้านทำเล็บ / สปา'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onNavigate('#/tourism')}
            className="underline hover:text-emerald-600"
          >
            {isEn ? 'Tourism & Expat' : 'ทัวร์ / ดำน้ำ / เรือยอชต์'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onNavigate('#/restaurant')}
            className="underline hover:text-emerald-600"
          >
            {isEn ? 'Restaurant & Café' : 'ร้านอาหาร / คาเฟ่'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onNavigate('#/deck')}
            className="underline hover:text-emerald-600"
          >
            {isEn ? '1-Page PDF Brochure' : 'โบรชัวร์ PDF'}
          </button>
        </p>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-3 font-semibold text-emerald-800">
          <span>
            Email:{' '}
            <a
              href={`mailto:${AGENCY_CONFIG.contactEmail}`}
              className="underline hover:text-emerald-600"
            >
              {AGENCY_CONFIG.contactEmail}
            </a>
          </span>
          <span>
            • LINE ID:{' '}
            <a
              href={AGENCY_CONFIG.contactLineUrl}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-emerald-600"
            >
              {AGENCY_CONFIG.contactLineId}
            </a>
          </span>
          {AGENCY_CONFIG.contactMessengerUrl && (
            <span>
              •{' '}
              <a
                href={AGENCY_CONFIG.contactMessengerUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#1877F2] underline hover:text-blue-700"
              >
                Facebook Page: PromptShop Studio
              </a>
            </span>
          )}
        </p>
      </footer>

      {/* Sticky Mobile Bottom CTA Bar */}
      <div className="no-print fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-md sm:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#0B2923]">
              {isEn ? 'Free Custom Demo First' : 'ทำเว็บตัวอย่างให้ดูก่อนฟรี'}
            </p>
            <p className="truncate text-[10px] text-slate-500">
              {isEn ? 'From $49 / ฿990 • $0/mo' : 'เริ่ม 990฿ จ่ายครั้งเดียวจบ'}
            </p>
          </div>
          <a
            href={isEn ? mailtoUrl : AGENCY_CONFIG.contactLineUrl}
            target={isEn ? undefined : '_blank'}
            rel={isEn ? undefined : 'noreferrer'}
            className="shrink-0 rounded-xl bg-[#059669] px-4 py-2 text-xs font-bold text-white shadow-xs"
          >
            {isEn ? 'Request Free Demo' : 'ทักขอตัวอย่างฟรี'}
          </a>
        </div>
      </div>
    </div>
  );
}
