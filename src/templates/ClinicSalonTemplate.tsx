import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { CatalogItem, ShopConfig } from '../lib/site-schema';
import { fetchLiveCatalog } from '../lib/sheets-cms';
import {
  buildEmailInquiryLink,
  buildLineDeepLink,
  buildWhatsAppDeepLink,
  formatBookingMessage,
  formatMoney,
} from '../lib/line-order';
import { PreviewBanner } from '../components/PreviewBanner';
import { PromptPayModal } from '../components/PromptPayModal';

interface ClinicSalonTemplateProps {
  shop: ShopConfig;
  onNavigate: (hash: string) => void;
}

export function ClinicSalonTemplate({ shop, onNavigate }: ClinicSalonTemplateProps) {
  const [lang, setLang] = useState<'th' | 'en'>(shop.defaultLang ?? 'th');
  const currency = shop.currency ?? 'THB';
  const isEn = lang === 'en';
  const showPromptPay = Boolean(shop.promptPayTarget) && currency === 'THB';
  const showWhatsApp = Boolean(shop.whatsappNumber) || isEn;
  const showLine = Boolean(shop.lineOaId || shop.lineUrl) || !isEn;

  const [items, setItems] = useState<CatalogItem[]>(shop.items);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [selectedService, setSelectedService] = useState<CatalogItem | null>(
    shop.items[0] ?? null,
  );

  useEffect(() => {
    setLang(shop.defaultLang ?? 'th');
  }, [shop.slug, shop.defaultLang]);

  const defaultTomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const slots = shop.bookingTimeSlots ?? [
    '10:30 – 12:00',
    '13:00 – 14:30',
    '15:00 – 16:30',
    '17:00 – 18:30',
  ];

  const [bookingDate, setBookingDate] = useState(defaultTomorrow);
  const [timeSlot, setTimeSlot] = useState(slots[0]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [depositQrOpen, setDepositQrOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchLiveCatalog(shop.googleSheetCsvUrl, shop.items, shop.slug).then((res) => {
      if (!mounted) return;
      setItems(res.items);
      if (res.items.length > 0 && !selectedService) {
        setSelectedService(res.items[0]);
      }
    });
    return () => {
      mounted = false;
    };
  }, [shop]);

  const categories = useMemo(() => {
    const seen = new Map<string, string | undefined>();
    items.forEach((item) => {
      if (!seen.has(item.category)) seen.set(item.category, item.categoryEn);
    });
    return Array.from(seen.entries()).map(([th, en]) => ({ th, en }));
  }, [items]);

  const visibleItems = useMemo(
    () =>
      activeCategory === 'ALL' ? items : items.filter((item) => item.category === activeCategory),
    [items, activeCategory],
  );

  const displayName = isEn && shop.nameEn ? shop.nameEn : shop.name;

  const bookingMessage = useMemo(() => {
    if (!selectedService) return '';
    return formatBookingMessage({
      shopName: displayName,
      lang,
      currency,
      serviceName:
        isEn && selectedService.nameEn ? selectedService.nameEn : selectedService.name,
      price: selectedService.price,
      durationMinutes: selectedService.durationMinutes,
      date: bookingDate,
      timeSlot,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      note: note.trim() || undefined,
    });
  }, [displayName, lang, currency, isEn, selectedService, bookingDate, timeSlot, customerName, customerPhone, note]);

  const lineBookingUrl = useMemo(
    () => buildLineDeepLink({ lineOaId: shop.lineOaId, lineUrl: shop.lineUrl, message: bookingMessage }),
    [shop.lineOaId, shop.lineUrl, bookingMessage],
  );

  const whatsAppBookingUrl = useMemo(
    () => buildWhatsAppDeepLink({ whatsappNumber: shop.whatsappNumber, message: bookingMessage }),
    [shop.whatsappNumber, bookingMessage],
  );

  const emailBookingUrl = useMemo(
    () =>
      shop.contactEmail
        ? buildEmailInquiryLink({
            email: shop.contactEmail,
            subject: `Booking Request — ${displayName}`,
            message: bookingMessage,
          })
        : '',
    [shop.contactEmail, displayName, bookingMessage],
  );

  const handleCopyBooking = async () => {
    try {
      await navigator.clipboard.writeText(bookingMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const selectAndScrollToBooking = (item: CatalogItem) => {
    setSelectedService(item);
    const el = document.getElementById('booking-composer');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="min-h-screen pb-20"
      style={{ backgroundColor: shop.theme.surface, color: shop.theme.ink }}
    >
      <PreviewBanner shop={shop} lang={lang} onNavigate={onNavigate} />

      {/* Editorial Asymmetric Hero */}
      <header className="mx-auto max-w-5xl px-4 pt-6 sm:pt-10">
        <div className="grid items-center gap-6 overflow-hidden rounded-[2rem] border border-[#E7DCD5] bg-white p-5 shadow-xs lg:grid-cols-12 lg:p-8">
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-[0.2em] text-[#A8586B] uppercase">
                {shop.categoryLabel}
              </span>
              {shop.bilingual && (
                <button
                  type="button"
                  onClick={() => setLang((p) => (p === 'th' ? 'en' : 'th'))}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E7DCD5] bg-[#FCF9F7] px-2.5 py-1 text-xs font-medium text-[#271C24] hover:bg-[#EFE6E0]"
                >
                  <Globe className="h-3.5 w-3.5 text-[#A8586B]" />
                  {lang === 'th' ? 'EN' : 'ไทย'}
                </button>
              )}
            </div>

            <h1 className="font-editorial mt-3 text-3xl leading-tight font-semibold text-[#271C24] [word-break:keep-all] sm:text-4xl">
              {displayName}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#735C66]">
              {isEn && shop.taglineEn ? shop.taglineEn : shop.tagline}
            </p>

            <div className="mt-5 space-y-2 border-y border-[#F2E9E4] py-4 text-xs text-[#57424B]">
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#A8586B]" />
                {shop.openHours}
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A8586B]" />
                {shop.address}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href="#booking-composer"
                className="inline-flex items-center gap-2 rounded-full bg-[#271C24] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#A8586B]"
              >
                <Calendar className="h-4 w-4" />
                {isEn ? 'Book Appointment' : 'เลือกบริการ & จองคิว'}
              </a>
              {shop.googleMapsUrl && (
                <a
                  href={shop.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E0D2CA] px-4 py-2.5 text-xs font-semibold text-[#271C24] transition hover:bg-[#FCF9F7]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#A8586B]" />
                  Google Maps
                </a>
              )}
              {shop.phone && (
                <a
                  href={`tel:${shop.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E0D2CA] px-4 py-2.5 text-xs font-semibold text-[#271C24] transition hover:bg-[#FCF9F7]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#A8586B]" />
                  {shop.phone}
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl bg-[#EFE6E0]">
              <img
                src={shop.heroImage}
                alt={displayName}
                className="aspect-[16/11] w-full object-cover"
              />
            </div>
            {shop.highlights.length > 0 && (
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {shop.highlights.map((hl) => (
                  <div
                    key={hl}
                    className="flex items-start gap-1.5 rounded-2xl bg-[#FCF9F7] p-2.5 text-[11px] leading-snug text-[#57424B]"
                  >
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A8586B]" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Split: Service Menu + Interactive 3-Step Booking Composer */}
      <main className="mx-auto mt-10 grid max-w-5xl gap-8 px-4 lg:grid-cols-12">
        {/* Service Price Menu */}
        <section className="lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#A8586B] uppercase">
                {isEn ? 'Service Menu' : 'Treatment Menu'}
              </p>
              <h2 className="font-serif-th mt-1 text-2xl font-bold text-[#271C24]">
                {isEn ? 'Services & Transparent Pricing' : 'รายการบริการ & อัตราค่าบริการ'}
              </h2>
            </div>
          </div>

          <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeCategory === 'ALL'
                  ? 'bg-[#271C24] text-white'
                  : 'border border-[#E7DCD5] bg-white text-[#57424B] hover:bg-[#EFE6E0]'
              }`}
            >
              {isEn ? 'All Services' : 'ทั้งหมด'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.th}
                type="button"
                onClick={() => setActiveCategory(cat.th)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat.th
                    ? 'bg-[#271C24] text-white'
                    : 'border border-[#E7DCD5] bg-white text-[#57424B] hover:bg-[#EFE6E0]'
                }`}
              >
                {isEn && cat.en ? cat.en : cat.th}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-3">
            {visibleItems.map((item) => {
              const isSelected = selectedService?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => item.available && selectAndScrollToBooking(item)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    isSelected
                      ? 'border-[#A8586B] bg-white ring-2 ring-[#A8586B]/15'
                      : 'border-[#E7DCD5] bg-white hover:border-[#A8586B]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif-th text-base font-bold text-[#271C24]">
                          {isEn && item.nameEn ? item.nameEn : item.name}
                        </h3>
                        {item.badge && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F8E9EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#A8586B]">
                            <Sparkles className="h-2.5 w-2.5" />
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#735C66]">
                        {isEn && item.descriptionEn ? item.descriptionEn : item.description}
                      </p>
                      {item.durationMinutes && (
                        <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#735C66]">
                          <Clock className="h-3 w-3 text-[#A8586B]" />
                          {isEn
                            ? `Approx. ${item.durationMinutes} min`
                            : `ใช้เวลาประมาณ ${item.durationMinutes} นาที`}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 text-right">
                      {item.originalPrice && (
                        <p className="font-display text-xs text-stone-400 line-through">
                          {formatMoney(item.originalPrice, currency)}
                        </p>
                      )}
                      <p className="font-display text-lg font-bold text-[#A8586B]">
                        {formatMoney(item.price, currency)}
                      </p>
                      <span
                        className={`mt-2 inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${
                          isSelected
                            ? 'bg-[#A8586B] text-white'
                            : 'bg-[#FCF9F7] text-[#271C24]'
                        }`}
                      >
                        {isSelected
                          ? isEn
                            ? 'Selected ✓'
                            : 'เลือกอยู่ ✓'
                          : isEn
                            ? 'Select'
                            : 'เลือกจอง'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive 3-Step Appointment Slot Composer */}
        <aside id="booking-composer" className="lg:col-span-5">
          <div className="sticky top-14 rounded-3xl border border-[#E7DCD5] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#A8586B] uppercase">
              {isEn ? 'Direct Instant Booking' : 'Quick LINE Booking'}
            </p>
            <h3 className="font-serif-th mt-1 text-xl font-bold text-[#271C24]">
              {isEn ? 'Book in 30 Seconds' : 'จองคิวใน 30 วินาที'}
            </h3>
            <p className="mt-1 text-xs text-[#735C66]">
              {isEn
                ? 'Pick your service, preferred date & time slot to send a ready-made booking message directly.'
                : 'เลือกบริการและวันเวลาที่สะดวก ระบบจะจัดข้อความจองคิวส่งเข้า LINE ร้านให้ทันที'}
            </p>

            {/* Selected Treatment */}
            <div className="mt-4 rounded-2xl bg-[#FCF9F7] p-3.5">
              <p className="text-[11px] font-semibold text-[#A8586B]">
                {isEn ? 'Selected Service' : 'บริการที่เลือก'}
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#271C24]">
                {selectedService
                  ? isEn && selectedService.nameEn
                    ? selectedService.nameEn
                    : selectedService.name
                  : isEn
                    ? 'Please choose a service'
                    : 'กรุณาเลือกรายการบริการ'}
              </p>
              {selectedService && (
                <p className="font-display mt-1 text-xs font-semibold text-[#735C66]">
                  {isEn ? 'Price' : 'ราคา'} {formatMoney(selectedService.price, currency)}
                  {selectedService.durationMinutes
                    ? isEn
                      ? ` • ${selectedService.durationMinutes} min`
                      : ` • ${selectedService.durationMinutes} นาที`
                    : ''}
                </p>
              )}
            </div>

            {/* Date & Time Slots */}
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#271C24]">
                  {isEn ? 'Preferred Date' : 'เลือกวันที่ต้องการเข้ารับบริการ'}
                </label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full rounded-xl border border-[#E0D2CA] bg-white px-3.5 py-2.5 text-xs text-[#271C24] focus:border-[#A8586B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#271C24]">
                  {isEn ? 'Preferred Time Slot' : 'เลือกช่วงเวลาที่สะดวก'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        timeSlot === slot
                          ? 'border-[#A8586B] bg-[#A8586B] text-white'
                          : 'border-[#E7DCD5] bg-[#FCF9F7] text-[#57424B] hover:border-[#A8586B]/50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={isEn ? 'Your Name' : 'ชื่อเล่นของคุณ'}
                  className="rounded-xl border border-[#E0D2CA] px-3.5 py-2.5 text-xs focus:border-[#A8586B] focus:outline-none"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder={isEn ? 'Phone / WhatsApp' : 'เบอร์โทรติดต่อ'}
                  className="rounded-xl border border-[#E0D2CA] px-3.5 py-2.5 text-xs focus:border-[#A8586B] focus:outline-none"
                />
              </div>

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  isEn
                    ? 'Notes (e.g. guests count, therapist preference)'
                    : 'หมายเหตุ เช่น มีถอดสีเจลเดิม / รีเควสช่าง'
                }
                className="w-full rounded-xl border border-[#E0D2CA] px-3.5 py-2.5 text-xs focus:border-[#A8586B] focus:outline-none"
              />
            </div>

            {/* CTAs */}
            <div className="mt-5 space-y-2">
              {showWhatsApp && (
                <a
                  href={whatsAppBookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {isEn ? 'Book Directly via WhatsApp' : 'ส่งข้อความจองคิวทาง WhatsApp'}
                </a>
              )}

              {showLine && (
                <a
                  href={lineBookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#06C755] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#05b34c]"
                >
                  {isEn ? 'Book via LINE' : 'ส่งข้อความจองคิวเข้า LINE ร้าน'}
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyBooking}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E0D2CA] bg-white px-3 py-2.5 text-xs font-semibold text-[#271C24] hover:bg-[#FCF9F7]"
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
                      ? 'Copy Message'
                      : 'คัดลอกข้อความ'}
                </button>
                {showPromptPay ? (
                  <button
                    type="button"
                    onClick={() => setDepositQrOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#271C24] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#A8586B]"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    {isEn ? 'PromptPay QR' : 'QR มัดจำ 200฿'}
                  </button>
                ) : emailBookingUrl ? (
                  <a
                    href={emailBookingUrl}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#271C24] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#A8586B]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {isEn ? 'Email Request' : 'ส่งอีเมล'}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </aside>
      </main>

      {showPromptPay && shop.promptPayTarget && (
        <PromptPayModal
          open={depositQrOpen}
          onClose={() => setDepositQrOpen(false)}
          target={shop.promptPayTarget}
          accountName={shop.promptPayAccountName}
          amount={200}
          lang={lang}
          viaWhatsApp={showWhatsApp}
          title={isEn ? 'Scan PromptPay Deposit (฿200)' : 'สแกนมัดจำล็อกคิว (200 บาท)'}
          lineOrderUrl={showWhatsApp ? whatsAppBookingUrl : lineBookingUrl}
          onCopyOrderText={handleCopyBooking}
          copiedOrder={copied}
          isPreviewDemo={shop.isPreviewDemo}
        />
      )}
    </div>
  );
}
