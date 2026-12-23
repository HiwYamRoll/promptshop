import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Sparkles,
  Users,
} from 'lucide-react';
import type { SalePackage, ShopConfig } from '../lib/site-schema';
import {
  buildEmailInquiryLink,
  buildLineDeepLink,
  buildWhatsAppDeepLink,
  formatMoney,
  formatSaleInquiryMessage,
} from '../lib/line-order';
import { PreviewBanner } from '../components/PreviewBanner';
import { PromptPayModal } from '../components/PromptPayModal';

interface SalePageTemplateProps {
  shop: ShopConfig;
  onNavigate: (hash: string) => void;
}

export function SalePageTemplate({ shop, onNavigate }: SalePageTemplateProps) {
  const packages: SalePackage[] =
    shop.salePackages && shop.salePackages.length > 0
      ? shop.salePackages
      : [
          {
            id: 'default-pkg',
            name: 'Standard Package',
            subtitle: 'All-inclusive direct rate',
            priceWeekday: 3900,
            priceWeekend: 4900,
            maxGuests: 6,
            extraGuestFee: 500,
            depositPercent: 50,
            highlights: shop.highlights,
            recommended: true,
          },
        ];

  const [lang, setLang] = useState<'th' | 'en'>(shop.defaultLang ?? 'th');
  const currency = shop.currency ?? 'THB';
  const isEn = lang === 'en';
  const unitLabel = isEn ? (shop.unitLabelEn || 'night') : (shop.unitLabelTh || 'คืน');
  const unitPluralEn = unitLabel.endsWith('s') ? unitLabel : `${unitLabel}s`;
  const showPromptPay = Boolean(shop.promptPayTarget) && currency === 'THB';
  const showWhatsApp = Boolean(shop.whatsappNumber) || isEn;
  const showLine = Boolean(shop.lineOaId || shop.lineUrl) || !isEn;

  const [selectedPkgId, setSelectedPkgId] = useState<string>(packages[0].id);
  const [dayType, setDayType] = useState<'weekday' | 'weekend'>('weekend');
  const [nights, setNights] = useState<number>(1);
  const [guests, setGuests] = useState<number>(packages[0].maxGuests);
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    setLang(shop.defaultLang ?? 'th');
  }, [shop.slug, shop.defaultLang]);

  const activePkg = useMemo(
    () => packages.find((p) => p.id === selectedPkgId) ?? packages[0],
    [packages, selectedPkgId],
  );

  const pricing = useMemo(() => {
    const baseRate = dayType === 'weekday' ? activePkg.priceWeekday : activePkg.priceWeekend;
    const extraGuests = Math.max(0, guests - activePkg.maxGuests);
    const extraCostPerNight = extraGuests * activePkg.extraGuestFee;
    const totalThb = (baseRate + extraCostPerNight) * nights;
    const depositThb = Math.round((totalThb * activePkg.depositPercent) / 100);
    return { baseRate, extraGuests, extraCostPerNight, totalThb, depositThb };
  }, [activePkg, dayType, guests, nights]);

  const displayName = isEn && shop.nameEn ? shop.nameEn : shop.name;

  const inquiryMessage = useMemo(
    () =>
      formatSaleInquiryMessage({
        shopName: displayName,
        lang,
        currency,
        unitLabel: isEn ? (nights > 1 ? unitPluralEn : unitLabel) : unitLabel,
        packageName: isEn && activePkg.nameEn ? activePkg.nameEn : activePkg.name,
        dayType,
        guests,
        nights,
        checkInDate: checkInDate || undefined,
        totalThb: pricing.totalThb,
        depositThb: pricing.depositThb,
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
      }),
    [
      displayName,
      lang,
      currency,
      isEn,
      unitLabel,
      unitPluralEn,
      activePkg,
      dayType,
      guests,
      nights,
      checkInDate,
      pricing,
      customerName,
      customerPhone,
    ],
  );

  const lineUrl = useMemo(
    () => buildLineDeepLink({ lineOaId: shop.lineOaId, lineUrl: shop.lineUrl, message: inquiryMessage }),
    [shop.lineOaId, shop.lineUrl, inquiryMessage],
  );

  const whatsAppUrl = useMemo(
    () => buildWhatsAppDeepLink({ whatsappNumber: shop.whatsappNumber, message: inquiryMessage }),
    [shop.whatsappNumber, inquiryMessage],
  );

  const emailUrl = useMemo(
    () =>
      shop.contactEmail
        ? buildEmailInquiryLink({
            email: shop.contactEmail,
            subject: `Direct Booking Inquiry — ${displayName}`,
            message: inquiryMessage,
          })
        : '',
    [shop.contactEmail, displayName, inquiryMessage],
  );

  const lowestRate = Math.min(...packages.map((p) => p.priceWeekday));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inquiryMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="min-h-screen pb-24"
      style={{ backgroundColor: shop.theme.surface, color: shop.theme.ink }}
    >
      <PreviewBanner shop={shop} lang={lang} onNavigate={onNavigate} />

      {/* Atmospheric Twilight Hero */}
      <header className="relative overflow-hidden bg-[#0D2C34] text-white">
        <div className="relative h-[420px] w-full sm:h-[480px]">
          <img
            src={shop.heroImage}
            alt={displayName}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D2C34] via-[#0D2C34]/45 to-black/25" />

          <div className="absolute top-4 right-4 left-4 mx-auto flex max-w-5xl items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-amber-100 backdrop-blur-md">
              <MapPin className="h-3.5 w-3.5 text-[#F6B08E]" />
              {shop.district}
            </span>
            {shop.bilingual && (
              <button
                type="button"
                onClick={() => setLang((p) => (p === 'th' ? 'en' : 'th'))}
                className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#0D2C34]"
              >
                <Globe className="h-3.5 w-3.5" />
                {lang === 'th' ? 'EN' : 'ไทย'}
              </button>
            )}
          </div>

          <div className="absolute right-0 bottom-0 left-0 mx-auto max-w-5xl px-5 pb-8">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D95D39] px-3 py-1 text-xs font-bold text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {isEn
                ? `Direct Rate From ${formatMoney(lowestRate, currency)} / ${unitLabel}`
                : `เริ่มต้นเพียง ${formatMoney(lowestRate, currency)} / ${unitLabel}`}
            </div>
            <h1 className="font-serif-th mt-3 text-3xl leading-tight font-bold sm:text-5xl">
              {displayName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-teal-50/90 sm:text-base">
              {isEn && shop.taglineEn ? shop.taglineEn : shop.tagline}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="#price-estimator"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#D95D39] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#c34f2d]"
              >
                {isEn ? 'Calculate Price & Check Availability' : 'คำนวณราคา & เช็กวันว่างทันที'}
              </a>
              {shop.phone && (
                <a
                  href={`tel:${shop.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  <Phone className="h-4 w-4" />
                  {isEn ? `Call ${shop.phone}` : `โทร ${shop.phone}`}
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Highlights Strip */}
      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shop.highlights.map((hl) => (
            <div
              key={hl}
              className="flex items-start gap-2.5 rounded-2xl border border-[#DCE6E6] bg-white p-4 shadow-2xs"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E4EFEF] text-[#0D2C34]">
                <Check className="h-3.5 w-3.5" />
              </span>
              <p className="text-xs leading-relaxed font-medium text-[#24424A]">{hl}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages + Interactive Price & Deposit Estimator */}
      <main id="price-estimator" className="mx-auto max-w-5xl px-4 pb-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Package Cards */}
          <div className="space-y-4 lg:col-span-7">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#D95D39] uppercase">
                Transparent Direct Packages
              </p>
              <h2 className="font-serif-th mt-1 text-2xl font-bold text-[#0D2C34]">
                {isEn ? 'Choose Your Package (0% OTA Markup)' : 'เลือกแพ็กเกจที่เหมาะกับทริปของคุณ'}
              </h2>
            </div>

            {packages.map((pkg) => {
              const selected = pkg.id === activePkg.id;
              return (
                <div
                  key={pkg.id}
                  onClick={() => {
                    setSelectedPkgId(pkg.id);
                    setGuests(pkg.maxGuests);
                  }}
                  className={`cursor-pointer rounded-3xl border p-5 transition ${
                    selected
                      ? 'border-[#0D2C34] bg-white shadow-md ring-2 ring-[#0D2C34]/10'
                      : 'border-[#DCE6E6] bg-white/80 hover:border-[#0D2C34]/40'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif-th text-lg font-bold text-[#0D2C34]">
                          {isEn && pkg.nameEn ? pkg.nameEn : pkg.name}
                        </h3>
                        {pkg.recommended && (
                          <span className="rounded-full bg-[#FDECE6] px-2.5 py-0.5 text-[10px] font-bold text-[#D95D39]">
                            {isEn ? 'Popular' : 'แนะนำ'}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#4A656B]">{pkg.subtitle}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[#4A656B]">
                        {isEn ? 'Weekday / Peak' : 'จ.–พฤ. / ศ.–อา.'}
                      </p>
                      <p className="font-display text-lg font-bold text-[#0D2C34]">
                        {formatMoney(pkg.priceWeekday, currency)}{' '}
                        <span className="text-sm font-medium text-[#D95D39]">
                          / {formatMoney(pkg.priceWeekend, currency)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 border-t border-stone-100 pt-3">
                    {pkg.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2 text-xs text-[#24424A]">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#D95D39]" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            {/* Location + FAQs */}
            <div className="rounded-3xl border border-[#DCE6E6] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif-th text-base font-bold text-[#0D2C34]">
                    {isEn ? 'Location & Hours' : 'ที่ตั้งและเวลาเช็กอิน'}
                  </h3>
                  <p className="mt-1 text-xs text-[#4A656B]">{shop.address}</p>
                  <p className="mt-0.5 text-xs text-[#4A656B]">{shop.openHours}</p>
                </div>
                {shop.googleMapsUrl && (
                  <a
                    href={shop.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#E4EFEF] px-3.5 py-2 text-xs font-bold text-[#0D2C34] hover:bg-[#d4e7e7]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {isEn ? 'Open Google Maps' : 'เปิดแผนที่ Google Maps'}
                  </a>
                )}
              </div>
            </div>

            {shop.faqs && shop.faqs.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-serif-th text-lg font-bold text-[#0D2C34]">
                  {isEn ? 'Frequently Asked Questions' : 'คำถามที่พบบ่อย'}
                </h3>
                {shop.faqs.map((faq, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.q}
                      className="overflow-hidden rounded-2xl border border-[#DCE6E6] bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        className="flex w-full items-center justify-between px-4 py-3.5 text-left text-xs font-bold text-[#0D2C34] sm:text-sm"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition ${open ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {open && (
                        <div className="border-t border-stone-100 px-4 py-3 text-xs leading-relaxed text-[#4A656B]">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Instant Price & Deposit Calculator */}
          <aside className="lg:col-span-5">
            <div className="sticky top-14 rounded-3xl border border-[#0D2C34]/15 bg-white p-6 shadow-lg">
              <p className="text-xs font-bold tracking-[0.14em] text-[#D95D39] uppercase">
                Instant Price Calculator
              </p>
              <h3 className="font-serif-th mt-1 text-xl font-bold text-[#0D2C34]">
                {isEn ? 'Instant Quote & Direct Booking' : 'คำนวณค่าที่พัก & เช็กวันว่าง'}
              </h3>

              <div className="mt-4 space-y-4">
                {/* Day Type */}
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F0F4F4] p-1">
                  <button
                    type="button"
                    onClick={() => setDayType('weekday')}
                    className={`rounded-xl py-2.5 text-xs font-bold transition ${
                      dayType === 'weekday'
                        ? 'bg-[#0D2C34] text-white shadow-xs'
                        : 'text-[#4A656B] hover:text-[#0D2C34]'
                    }`}
                  >
                    {isEn ? 'Weekday (Mon–Thu)' : 'วันธรรมดา (จ.–พฤ.)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDayType('weekend')}
                    className={`rounded-xl py-2.5 text-xs font-bold transition ${
                      dayType === 'weekend'
                        ? 'bg-[#0D2C34] text-white shadow-xs'
                        : 'text-[#4A656B] hover:text-[#0D2C34]'
                    }`}
                  >
                    {isEn ? 'Weekend / Peak' : 'ศุกร์–อาทิตย์ / หยุด'}
                  </button>
                </div>

                {/* Units & Guests */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#DCE6E6] p-3">
                    <label className="flex items-center gap-1 text-[11px] font-semibold text-[#4A656B]">
                      <Calendar className="h-3.5 w-3.5 text-[#D95D39]" />
                      {isEn ? `Number of ${unitPluralEn}` : `จำนวน${unitLabel}`}
                    </label>
                    <div className="mt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setNights((n) => Math.max(1, n - 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F0F4F4] font-bold text-[#0D2C34]"
                      >
                        -
                      </button>
                      <span className="font-display text-base font-bold">
                        {nights} {isEn ? (nights > 1 ? unitPluralEn : unitLabel) : unitLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNights((n) => Math.min(14, n + 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D2C34] font-bold text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#DCE6E6] p-3">
                    <label className="flex items-center gap-1 text-[11px] font-semibold text-[#4A656B]">
                      <Users className="h-3.5 w-3.5 text-[#D95D39]" />
                      {isEn ? 'Guests' : 'จำนวนผู้เข้าพัก'}
                    </label>
                    <div className="mt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F0F4F4] font-bold text-[#0D2C34]"
                      >
                        -
                      </button>
                      <span className="font-display text-base font-bold">
                        {guests} {isEn ? 'pax' : 'ท่าน'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.min(30, g + 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D2C34] font-bold text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0D2C34]">
                    {isEn ? 'Preferred Date (optional)' : 'วันที่ต้องการเช็กอิน (ไม่บังคับ)'}
                  </label>
                  <input
                    type="date"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE6E6] px-3.5 py-2.5 text-xs focus:border-[#0D2C34] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isEn ? 'Your Name' : 'ชื่อติดต่อ'}
                    className="rounded-xl border border-[#DCE6E6] px-3 py-2 text-xs focus:border-[#0D2C34] focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={isEn ? 'WhatsApp / Phone' : 'เบอร์โทร'}
                    className="rounded-xl border border-[#DCE6E6] px-3 py-2 text-xs focus:border-[#0D2C34] focus:outline-none"
                  />
                </div>

                {/* Live Calculation Breakdown */}
                <div className="rounded-2xl bg-[#0D2C34] p-4 text-white">
                  <div className="flex justify-between text-xs text-teal-100/80">
                    <span>
                      {isEn
                        ? `Base (${nights} × ${formatMoney(pricing.baseRate, currency)})`
                        : `ค่าแพ็กเกจ (${nights} ${unitLabel} × ${formatMoney(pricing.baseRate, currency)})`}
                    </span>
                    <span className="font-display">
                      {formatMoney(pricing.baseRate * nights, currency)}
                    </span>
                  </div>
                  {pricing.extraGuests > 0 && (
                    <div className="mt-1 flex justify-between text-xs text-teal-100/80">
                      <span>
                        {isEn
                          ? `Extra ${pricing.extraGuests} guest(s)`
                          : `เสริม ${pricing.extraGuests} ท่าน`}
                      </span>
                      <span className="font-display">
                        {formatMoney(pricing.extraCostPerNight * nights, currency)}
                      </span>
                    </div>
                  )}
                  <div className="mt-3 flex items-baseline justify-between border-t border-white/15 pt-3">
                    <span className="text-xs font-semibold">
                      {isEn ? 'Estimated Total' : 'ยอดรวมประมาณการ'}
                    </span>
                    <span className="font-display text-2xl font-bold text-amber-300">
                      {formatMoney(pricing.totalThb, currency)}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between text-[11px] text-teal-200">
                    <span>
                      {isEn
                        ? `Deposit to lock date (${activePkg.depositPercent}%)`
                        : `มัดจำล็อกวัน (${activePkg.depositPercent}%)`}
                    </span>
                    <span className="font-display font-bold">
                      {formatMoney(pricing.depositThb, currency)}
                    </span>
                  </div>
                </div>

                {showWhatsApp && (
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {isEn ? 'Send Quote via WhatsApp' : 'ส่งสรุปเช็กวันว่างทาง WhatsApp'}
                  </a>
                )}

                {showLine && (
                  <a
                    href={lineUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#06C755] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#05b34c]"
                  >
                    {isEn ? 'Send Quote via LINE' : 'ส่งสรุปเช็กวันว่างทาง LINE ทันที'}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE6E6] py-2.5 text-xs font-semibold text-[#0D2C34] hover:bg-[#F6F4EE]"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied
                      ? isEn
                        ? 'Copied'
                        : 'คัดลอกแล้ว'
                      : isEn
                        ? 'Copy Quote'
                        : 'คัดลอกสรุป'}
                  </button>
                  {showPromptPay ? (
                    <button
                      type="button"
                      onClick={() => setQrOpen(true)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D95D39] py-2.5 text-xs font-semibold text-white hover:bg-[#c34f2d]"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      {isEn ? 'PromptPay QR' : 'ดู QR มัดจำ'}
                    </button>
                  ) : emailUrl ? (
                    <a
                      href={emailUrl}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D95D39] py-2.5 text-xs font-semibold text-white hover:bg-[#c34f2d]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {isEn ? 'Email Inquiry' : 'ส่งอีเมล'}
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {showPromptPay && shop.promptPayTarget && (
        <PromptPayModal
          open={qrOpen}
          onClose={() => setQrOpen(false)}
          target={shop.promptPayTarget}
          accountName={shop.promptPayAccountName}
          amount={pricing.depositThb}
          lang={lang}
          viaWhatsApp={showWhatsApp}
          title={
            isEn
              ? `Scan PromptPay Deposit (${activePkg.depositPercent}%)`
              : `สแกนโอนมัดจำ ${activePkg.depositPercent}%`
          }
          lineOrderUrl={showWhatsApp ? whatsAppUrl : lineUrl}
          onCopyOrderText={handleCopy}
          copiedOrder={copied}
          isPreviewDemo={shop.isPreviewDemo}
        />
      )}
    </div>
  );
}
