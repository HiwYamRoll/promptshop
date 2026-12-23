import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Mail,
  Maximize2,
  QrCode,
  Sparkles,
  X,
} from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import type { CurrencyCode, ShopConfig } from '../lib/site-schema';
import { formatMoney } from '../lib/line-order';
import { CafeMenuTemplate } from '../templates/CafeMenuTemplate';
import { ClinicSalonTemplate } from '../templates/ClinicSalonTemplate';
import { SalePageTemplate } from '../templates/SalePageTemplate';

type TemplateKind = ShopConfig['template'];

interface LiveSandboxPageProps {
  onNavigate: (hash: string) => void;
}

const THEME_PRESETS = [
  { id: 'emerald', label: 'Emerald', primary: '#0B2923', accent: '#059669', surface: '#F8FAFC', ink: '#0F172A' },
  { id: 'espresso', label: 'Espresso', primary: '#2C1E18', accent: '#C87D32', surface: '#FAF7F2', ink: '#1F1612' },
  { id: 'rose', label: 'Rose Clinic', primary: '#4A1D33', accent: '#D6457C', surface: '#FFF9FB', ink: '#2B1420' },
  { id: 'ocean', label: 'Island Blue', primary: '#0F2A43', accent: '#0284C7', surface: '#F4F9FD', ink: '#0F172A' },
  { id: 'terracotta', label: 'Warm Craft', primary: '#3B1F16', accent: '#D95D39', surface: '#FDF8F5', ink: '#26140E' },
  { id: 'obsidian', label: 'Luxury Gold', primary: '#141416', accent: '#C9A227', surface: '#FAFAF9', ink: '#141416' },
] as const;

interface DraftItem {
  name: string;
  price: number;
  desc: string;
}

const TEMPLATE_DEFAULTS: Record<
  TemplateKind,
  {
    nameTh: string;
    nameEn: string;
    districtTh: string;
    districtEn: string;
    heroImage: string;
    itemsTh: DraftItem[];
    itemsEn: DraftItem[];
  }
> = {
  'cafe-menu': {
    nameTh: 'คาเฟ่บ้านสวน สเปเชียลตี้',
    nameEn: 'Baan Suan Specialty Coffee',
    districtTh: 'อารีย์, กรุงเทพฯ',
    districtEn: 'Nimman, Chiang Mai',
    heroImage: './images/cafe-hero.jpg',
    itemsTh: [
      { name: 'Iced Dirty House Blend', price: 115, desc: 'เอสเปรสโซ่คั่วกลางเข้ม ราดนมเย็นสูตรพิเศษ' },
      { name: 'Yuzu Cold Brew Tonic', price: 130, desc: 'ส้มยูซุญี่ปุ่นคั้นสด ผสมกาแฟสกัดเย็น 18 ชม.' },
      { name: 'Croissant Butter Almond', price: 105, desc: 'ครัวซองต์เนยฝรั่งเศสอบสดใหม่ทุกเช้า' },
    ],
    itemsEn: [
      { name: 'Iced Dirty Signature', price: 115, desc: 'Double ristretto poured over chilled house cream' },
      { name: 'Yuzu Cold Brew Tonic', price: 130, desc: '18-hour cold brew with bright Japanese yuzu' },
      { name: 'French Butter Almond Croissant', price: 105, desc: 'Baked fresh every morning with toasted almonds' },
    ],
  },
  'clinic-salon': {
    nameTh: 'ออร่า บิวตี้ & สปา สตูดิโอ',
    nameEn: 'Aura Wellness & Nail Studio',
    districtTh: 'ทองหล่อ, กรุงเทพฯ',
    districtEn: 'Thonglor, Bangkok',
    heroImage: './images/salon-hero.jpg',
    itemsTh: [
      { name: 'ทาสีเจลพรีเมียม + ตัดหนัง (60 นาที)', price: 590, desc: 'สีเจลออร์แกนิกญี่ปุ่น รับประกัน 7 วัน' },
      { name: 'ทรีตเมนต์หน้าใส Glass Skin (75 นาที)', price: 1490, desc: 'เติมวิตามินเข้มข้น พร้อมนวดยกกระชับ' },
      { name: 'นวดอโรมาผ่อนคลาย (90 นาที)', price: 990, desc: 'น้ำมันหอมระเหยแท้เลือกกลิ่นได้ 6 สูตร' },
    ],
    itemsEn: [
      { name: 'Japanese Gel Manicure (60 min)', price: 590, desc: 'Cuticle care + long-wear organic gel polish' },
      { name: 'Glass Skin Glow Facial (75 min)', price: 1490, desc: 'Deep hydration infusion + LED therapy' },
      { name: 'Signature Aroma Massage (90 min)', price: 990, desc: 'Full-body therapeutic oil massage' },
    ],
  },
  'sale-page': {
    nameTh: 'เดอะ ฮอไรซอน พูลวิลล่า & ทัวร์',
    nameEn: 'Horizon Private Pool Villa & Charter',
    districtTh: 'หัวหิน / ภูเก็ต',
    districtEn: 'Phuket / Koh Samui',
    heroImage: './images/villa-hero.jpg',
    itemsTh: [
      { name: 'พูลวิลล่า 3 ห้องนอน (สูงสุด 8 ท่าน)', price: 6900, desc: 'สระเกลือส่วนตัว คาราโอเกะ ปิ้งย่างครบ จองตรงไม่ผ่านตัวกลาง' },
      { name: 'พูลวิลล่า 5 ห้องนอน (สูงสุด 14 ท่าน)', price: 11900, desc: 'รวมอาหารเช้าลอยน้ำ + ฟรีน้ำแข็งและถ่านปิ้งย่าง' },
      { name: 'เหมาเรือยอชต์ครึ่งวัน (ส่วนตัว 1-8 ท่าน)', price: 14500, desc: 'รวมกัปตัน ผลไม้ น้ำดื่ม อุปกรณ์ดำน้ำตื้น' },
    ],
    itemsEn: [
      { name: '3BR Private Pool Villa (Up to 8 Guests)', price: 6900, desc: 'Ocean-view salt pool, full kitchen & BBQ lounge — 0% OTA fee' },
      { name: '5BR Executive Villa (Up to 14 Guests)', price: 11900, desc: 'Direct rate saves 18% vs Airbnb/Agoda — includes breakfast' },
      { name: 'Private Half-Day Catamaran Charter', price: 14500, desc: 'Captain, snorkel gear, tropical fruit & sunset drinks' },
    ],
  },
};

export function LiveSandboxPage({ onNavigate }: LiveSandboxPageProps) {
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const isEn = lang === 'en';

  const [template, setTemplate] = useState<TemplateKind>('cafe-menu');
  const [shopName, setShopName] = useState(TEMPLATE_DEFAULTS['cafe-menu'].nameTh);
  const [district, setDistrict] = useState(TEMPLATE_DEFAULTS['cafe-menu'].districtTh);
  const [currency, setCurrency] = useState<CurrencyCode>('THB');
  const [themeId, setThemeId] = useState<(typeof THEME_PRESETS)[number]['id']>('emerald');
  const [contactHandle, setContactHandle] = useState('yourshop');
  const [items, setItems] = useState<DraftItem[]>(TEMPLATE_DEFAULTS['cafe-menu'].itemsTh);
  const [fullScreenPreview, setFullScreenPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const theme = THEME_PRESETS.find((t) => t.id === themeId) ?? THEME_PRESETS[0];

  useEffect(() => {
    document.title = isEn
      ? 'Interactive 30-Second Live Website Builder — PromptShop Studio'
      : 'ลองปั้นเว็บหน้าร้านของคุณเองสดๆ ใน 30 วิ (ฟรี) — PromptShop Studio';
  }, [isEn]);

  const switchTemplate = (next: TemplateKind) => {
    setTemplate(next);
    const def = TEMPLATE_DEFAULTS[next];
    setShopName(isEn ? def.nameEn : def.nameTh);
    setDistrict(isEn ? def.districtEn : def.districtTh);
    setItems(isEn ? def.itemsEn : def.itemsTh);
    if (next === 'clinic-salon') setThemeId('rose');
    else if (next === 'sale-page') setThemeId('ocean');
    else setThemeId('emerald');
  };

  const updateItem = (idx: number, patch: Partial<DraftItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const sandboxShop: ShopConfig = useMemo(() => {
    const def = TEMPLATE_DEFAULTS[template];
    const cleanPhone = contactHandle.replace(/\D/g, '');
    const isWa = cleanPhone.length >= 9;
    return {
      slug: 'sandbox-preview',
      template,
      isPreviewDemo: true,
      defaultLang: lang,
      currency,
      bilingual: true,
      unitLabelTh: template === 'sale-page' ? 'คืน' : undefined,
      unitLabelEn: template === 'sale-page' ? 'night' : undefined,
      name: shopName.trim() || (isEn ? 'Your Business Name' : 'ชื่อร้านของคุณ'),
      nameEn: shopName.trim() || 'Your Business Name',
      categoryLabel:
        template === 'cafe-menu'
          ? isEn
            ? 'Smart QR Menu'
            : 'เมนูดิจิทัล QR'
          : template === 'clinic-salon'
            ? isEn
              ? 'Booking & Catalog'
              : 'จองคิว & แคตตาล็อก'
            : isEn
              ? 'Direct Booking'
              : 'จองตรงไม่ผ่านตัวกลาง',
      tagline: isEn
        ? 'Live custom mobile storefront preview — $0/month hosting'
        : 'ตัวอย่างเว็บหน้าร้านจริงของคุณ — โหลดไวใน 1 วินาที ไม่มีรายเดือน',
      taglineEn: 'Live custom mobile storefront preview — $0/month hosting',
      district: district.trim() || (isEn ? 'Thailand' : 'กรุงเทพฯ'),
      phone: isWa ? cleanPhone : '0812345678',
      lineUrl: AGENCY_CONFIG.contactLineUrl,
      whatsappNumber: isWa ? cleanPhone : undefined,
      openHours: isEn ? 'Open Daily 09:00 – 20:00' : 'เปิดบริการทุกวัน 09:00 – 20:00 น.',
      address: district.trim() || (isEn ? 'Your City / Location' : 'ที่ตั้งร้านของคุณ'),
      googleMapsUrl: 'https://maps.google.com',
      heroImage: def.heroImage,
      theme: {
        primary: theme.primary,
        accent: theme.accent,
        surface: theme.surface,
        ink: theme.ink,
      },
      promptPayTarget: currency === 'THB' ? '0812345678' : undefined,
      promptPayAccountName: shopName.trim() || 'Your Shop Account',
      bookingTimeSlots: ['10:00', '11:30', '13:30', '15:00', '17:00', '18:30'],
      highlights: isEn
        ? ['0% OTA / App Commission', 'Edit Prices Live via Google Sheets', 'Instant WhatsApp / LINE Orders']
        : ['ไม่หักค่า GP / ค่าคอมฯ 0%', 'แก้ราคาเองผ่าน Google Sheets', 'สรุปออเดอร์เข้า LINE อัตโนมัติ'],
      items: items.map((it, i) => ({
        id: `custom-${i + 1}`,
        category:
          template === 'cafe-menu'
            ? isEn
              ? 'Signature'
              : 'เมนูแนะนำ'
            : template === 'clinic-salon'
              ? isEn
                ? 'Popular Treatments'
                : 'บริการยอดนิยม'
              : isEn
                ? 'Direct Packages'
                : 'แพ็กเกจจองตรง',
        name: it.name || `Item ${i + 1}`,
        nameEn: it.name || `Item ${i + 1}`,
        description: it.desc || '',
        descriptionEn: it.desc || '',
        price: Number.isFinite(it.price) && it.price > 0 ? it.price : 0,
        badge: i === 0 ? (isEn ? 'Best Seller' : 'ยอดนิยม') : undefined,
        durationMinutes: template === 'clinic-salon' ? 60 : undefined,
        available: true,
        recommended: i === 0,
      })),
      salePackages:
        template === 'sale-page'
          ? items.map((it, i) => {
              const basePrice = Number.isFinite(it.price) && it.price > 0 ? it.price : 4900;
              return {
                id: `pkg-${i + 1}`,
                name: it.name || `Package ${i + 1}`,
                nameEn: it.name || `Package ${i + 1}`,
                subtitle: it.desc || '',
                priceWeekday: basePrice,
                priceWeekend: Math.round(basePrice * 1.25),
                maxGuests: i === 1 ? 14 : 8,
                extraGuestFee: currency === 'THB' ? 500 : 25,
                depositPercent: 50,
                highlights: [
                  it.desc || (isEn ? 'Direct 0%-commission rate' : 'ราคาจองตรงไม่ผ่านตัวกลาง'),
                  isEn ? 'Instant WhatsApp / LINE confirmation' : 'ยืนยันวันว่างไวผ่าน LINE / WhatsApp',
                ],
                recommended: i === 0,
              };
            })
          : undefined,
    };
  }, [template, lang, currency, shopName, district, contactHandle, theme, items, isEn]);

  const orderSummaryText = useMemo(() => {
    const itemLines = items.map((it, i) => `${i + 1}. ${it.name} — ${formatMoney(it.price, currency)}`).join('\n');
    return isEn
      ? `Hi PromptShop Studio! I just customized my live preview on /#/try and want to launch it:\n- Business: ${shopName}\n- Location: ${district}\n- Style: ${template} (${theme.label}, ${currency})\n- Contact: ${contactHandle}\n- Sample items:\n${itemLines}\n\nPlease send the next steps!`
      : `สวัสดีครับ PromptShop Studio ผมลองสร้างตัวอย่างเว็บใน /#/try แล้วอยากสั่งเปิดเว็บจริงครับ:\n- ชื่อร้าน: ${shopName}\n- ย่าน/จังหวัด: ${district}\n- รูปแบบ: ${template} (โทนสี ${theme.label}, ${currency})\n- ช่องทางรับออเดอร์ร้าน: ${contactHandle}\n- รายการตัวอย่าง:\n${itemLines}\n\nแจ้งรายละเอียดแพ็กเกจและขั้นตอนต่อได้เลยครับ`;
  }, [items, currency, isEn, shopName, district, template, theme.label, contactHandle]);

  const handleCopySpec = () => {
    navigator.clipboard.writeText(orderSummaryText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const mailtoHref = `mailto:${AGENCY_CONFIG.contactEmail}?subject=${encodeURIComponent(
    `Launch My Custom PromptShop Site: ${shopName}`,
  )}&body=${encodeURIComponent(orderSummaryText)}`;

  if (fullScreenPreview) {
    return (
      <div className="relative min-h-screen">
        <div className="fixed right-4 bottom-20 z-50 flex items-center gap-2 sm:bottom-6">
          <button
            type="button"
            onClick={() => setFullScreenPreview(false)}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2.5 text-xs font-bold text-white shadow-xl ring-2 ring-white/30 hover:bg-emerald-700"
          >
            <X className="h-4 w-4" />
            {isEn ? 'Back to Editor' : 'กลับไปแก้ไขข้อมูล'}
          </button>
        </div>
        {sandboxShop.template === 'cafe-menu' ? (
          <CafeMenuTemplate shop={sandboxShop} onNavigate={() => setFullScreenPreview(false)} />
        ) : sandboxShop.template === 'clinic-salon' ? (
          <ClinicSalonTemplate shop={sandboxShop} onNavigate={() => setFullScreenPreview(false)} />
        ) : (
          <SalePageTemplate shop={sandboxShop} onNavigate={() => setFullScreenPreview(false)} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B2923]">
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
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
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold"
            >
              <Globe className="h-3.5 w-3.5 text-[#059669]" />
              {isEn ? 'ไทย' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('#/free-qr')}
              className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:inline-flex"
            >
              <QrCode className="h-3.5 w-3.5 text-[#059669]" />
              {isEn ? 'Free QR Standee' : 'ทำป้าย QR ฟรี'}
            </button>
            <button
              type="button"
              onClick={() => setFullScreenPreview(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#047857]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              {isEn ? 'Test Full Screen' : 'ลองกดเล่นเต็มจอ'}
            </button>
          </div>
        </div>
      </nav>

      <header className="border-b border-slate-200 bg-[#0B2923] px-4 py-8 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            {isEn ? 'Interactive Live Sandbox — Zero Sign-Up' : 'ทดลองสร้างเว็บหน้าร้านของคุณเองสดๆ ใน 30 วิ!'}
          </span>
          <h1 className="mt-3 text-2xl font-bold sm:text-4xl">
            {isEn
              ? 'Type Your Business Name & See Your Live Website Instantly'
              : 'พิมพ์ชื่อร้านและเมนูของคุณ — เห็นหน้าเว็บจริงบนมือถือทันที!'}
          </h1>
          <p className="mt-2 max-w-2xl text-xs text-emerald-100/85 sm:text-sm">
            {isEn
              ? 'Customize colors, currency, and sample items below, tap "Test Full Screen" to experience the real interactive cart & booking engine, then launch permanently for ฿990–฿2,990 ($49–$149) one-time.'
              : 'ปรับชื่อร้าน โทนสี และราคา 3 รายการด้านล่าง แล้วกด "ลองกดเล่นเต็มจอ" เพื่อทดลองตะกร้าสั่งซื้อ/จองคิว/QR พร้อมเพย์จริง ถูกใจค่อยสั่งเปิดเว็บจริงเริ่ม ฿990 จ่ายครั้งเดียวจบ!'}
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left Builder Controls */}
        <section className="space-y-5 lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <p className="text-xs font-bold tracking-[0.14em] text-[#059669] uppercase">
              {isEn ? 'Step 1 — Pick Your Industry Template' : 'ขั้นที่ 1 — เลือกรูปแบบธุรกิจ'}
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
              {[
                { id: 'cafe-menu' as const, th: '☕ คาเฟ่ & เมนู QR', en: '☕ Café & QR Menu' },
                { id: 'clinic-salon' as const, th: '💅 คลินิก / สปา / เล็บ', en: '💅 Clinic / Salon' },
                { id: 'sale-page' as const, th: '🏝️ วิลล่า / ทัวร์ / เหมาลำ', en: '🏝️ Villa / Tour / Charter' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTemplate(t.id)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    template === t.id
                      ? 'border-[#0B2923] bg-[#0B2923] text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {isEn ? t.en : t.th}
                </button>
              ))}
            </div>

            <p className="mt-5 text-xs font-bold tracking-[0.14em] text-[#059669] uppercase">
              {isEn ? 'Step 2 — Brand & Contact' : 'ขั้นที่ 2 — ชื่อร้าน โทนสี และสกุลเงิน'}
            </p>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isEn ? 'Business Name' : 'ชื่อร้านของคุณ'}
                </label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#059669] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isEn ? 'City / Island / District' : 'ย่าน / จังหวัด'}
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#059669] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isEn ? 'LINE ID or WhatsApp Number' : 'LINE ID หรือเบอร์ WhatsApp ร้าน'}
                </label>
                <input
                  type="text"
                  value={contactHandle}
                  onChange={(e) => setContactHandle(e.target.value)}
                  placeholder="e.g. @myshop or 66812345678"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#059669] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isEn ? 'Currency' : 'สกุลเงิน'}
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold focus:border-[#059669] focus:outline-none"
                >
                  <option value="THB">THB (฿) — Thailand &amp; PromptPay</option>
                  <option value="USD">USD ($) — Global</option>
                  <option value="EUR">EUR (€) — Europe</option>
                  <option value="SGD">SGD (S$) — Singapore</option>
                  <option value="AUD">AUD (A$) — Australia</option>
                  <option value="GBP">GBP (£) — UK</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {THEME_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setThemeId(p.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
                    themeId === p.id ? 'border-[#0B2923] bg-slate-100' : 'border-slate-200 bg-white'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ background: `linear-gradient(135deg, ${p.primary} 50%, ${p.accent} 50%)` }}
                  />
                  {p.label}
                </button>
              ))}
            </div>

            <p className="mt-5 text-xs font-bold tracking-[0.14em] text-[#059669] uppercase">
              {isEn ? 'Step 3 — Edit 3 Sample Items / Packages' : 'ขั้นที่ 3 — ลองแก้ชื่อและราคา 3 รายการแรก'}
            </p>
            <div className="mt-2.5 space-y-2.5">
              {items.map((it, idx) => (
                <div key={idx} className="grid gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12">
                  <input
                    type="text"
                    value={it.name}
                    onChange={(e) => updateItem(idx, { name: e.target.value })}
                    placeholder="Item name"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold sm:col-span-5"
                  />
                  <input
                    type="number"
                    value={it.price}
                    onChange={(e) => updateItem(idx, { price: Number(e.target.value) })}
                    placeholder="Price"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-bold sm:col-span-3"
                  />
                  <input
                    type="text"
                    value={it.desc}
                    onChange={(e) => updateItem(idx, { desc: e.target.value })}
                    placeholder="Short description"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs sm:col-span-4"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Launch / Order CTA Box */}
          <div className="rounded-3xl border border-emerald-300 bg-emerald-50 p-5 shadow-xs">
            <h2 className="text-base font-bold text-emerald-950">
              {isEn
                ? 'Love How Your Business Looks? Launch It Live in 24 Hours!'
                : 'ถูกใจหน้าตาเว็บนี้ไหม? สั่งเปิดเว็บจริงพร้อมลิงก์และป้าย QR ภายใน 24 ชม.!'}
            </h2>
            <p className="mt-1 text-xs text-emerald-900/85">
              {isEn
                ? 'One-time ฿990–฿2,990 ($49–$149) • $0/month hosting forever • Google Sheets live CMS included on Pro.'
                : 'จ่ายครั้งเดียวจบ ฿990 / ฿1,990 / ฿2,990 — ไม่มีรายเดือนตลอดชีพ เชื่อม Google Sheets แก้ราคาเองจากมือถือได้'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFullScreenPreview(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2923] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#059669]"
              >
                <Eye className="h-4 w-4" />
                {isEn ? 'Test Full Interactive Site' : 'กดทดลองเล่นเว็บนี้เต็มจอ'}
              </button>
              <a
                href={isEn ? mailtoHref : AGENCY_CONFIG.contactLineUrl}
                target={isEn ? undefined : '_blank'}
                rel={isEn ? undefined : 'noreferrer'}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#047857]"
              >
                {isEn ? <Mail className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
                {isEn ? 'Order via Email (Send My Spec)' : `ส่งสเปกสั่งทำทาง LINE (${AGENCY_CONFIG.contactLineId})`}
              </a>
              <button
                type="button"
                onClick={handleCopySpec}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? (isEn ? 'Copied Spec!' : 'คัดลอกสเปกแล้ว!') : isEn ? 'Copy My Spec' : 'คัดลอกสเปกส่งแชท'}
              </button>
            </div>
          </div>
        </section>

        {/* Right Live Mobile Phone Preview */}
        <section className="flex flex-col items-center lg:col-span-5">
          <div className="sticky top-20 w-full max-w-[360px]">
            <div className="overflow-hidden rounded-[2.6rem] border-[8px] border-slate-900 bg-white shadow-2xl">
              {/* Notch */}
              <div className="flex items-center justify-center bg-slate-900 py-2">
                <div className="h-1.5 w-20 rounded-full bg-slate-700" />
              </div>

              {/* Live Phone Screen */}
              <div style={{ backgroundColor: theme.surface }}>
                <div className="relative h-36 w-full overflow-hidden">
                  <img
                    src={sandboxShop.heroImage}
                    alt={sandboxShop.name}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-4 text-white"
                    style={{
                      background: `linear-gradient(to top, ${theme.primary}ee, ${theme.primary}55, transparent)`,
                    }}
                  >
                    <span
                      className="w-fit rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                      style={{ backgroundColor: theme.accent }}
                    >
                      {sandboxShop.categoryLabel}
                    </span>
                    <h3 className="font-serif-th mt-1 text-lg leading-tight font-bold">{sandboxShop.name}</h3>
                    <p className="text-[11px] text-white/80">{sandboxShop.district}</p>
                  </div>
                </div>

                <div className="space-y-2.5 p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {sandboxShop.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold shadow-2xs"
                        style={{ color: theme.primary }}
                      >
                        ✓ {h}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-2 pt-1">
                    {sandboxShop.items.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">{it.name}</p>
                          <p className="mt-0.5 line-clamp-2 text-[10px] text-slate-500">{it.description}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-display text-xs font-bold" style={{ color: theme.accent }}>
                            {formatMoney(it.price, currency)}
                          </p>
                          <span
                            className="mt-1 inline-block rounded-lg px-2 py-0.5 text-[9px] font-bold text-white"
                            style={{ backgroundColor: theme.primary }}
                          >
                            {template === 'cafe-menu'
                              ? '+ Add'
                              : template === 'clinic-salon'
                                ? isEn
                                  ? 'Book'
                                  : 'จองคิว'
                                : isEn
                                  ? 'Select'
                                  : 'เลือก'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setFullScreenPreview(true)}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl py-3 text-xs font-bold text-white shadow-md transition hover:opacity-95"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    {isEn ? 'Open Full Interactive Demo →' : 'กดเปิดทดลองสั่งซื้อ / จองคิวเต็มจอ →'}
                  </button>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-[11px] font-semibold text-slate-500">
              {isEn ? 'Live preview updates as you type' : 'ตัวอย่างอัปเดตสดทันทีขณะที่คุณพิมพ์'}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
