import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Database,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import type { CatalogItem, ShopConfig } from '../lib/site-schema';
import { fetchLiveCatalog } from '../lib/sheets-cms';
import {
  buildEmailInquiryLink,
  buildLineDeepLink,
  buildWhatsAppDeepLink,
  formatCafeOrderMessage,
  formatMoney,
} from '../lib/line-order';
import { PromptPayModal } from '../components/PromptPayModal';
import { PreviewBanner } from '../components/PreviewBanner';

interface CartEntry {
  key: string;
  item: CatalogItem;
  selectedOptions: string[];
  unitPrice: number;
  quantity: number;
}

interface CafeMenuTemplateProps {
  shop: ShopConfig;
  onNavigate: (hash: string) => void;
}

export function CafeMenuTemplate({ shop, onNavigate }: CafeMenuTemplateProps) {
  const [lang, setLang] = useState<'th' | 'en'>(shop.defaultLang ?? 'th');
  const currency = shop.currency ?? 'THB';
  const isEn = lang === 'en';
  const showPromptPay = Boolean(shop.promptPayTarget) && currency === 'THB';
  const showWhatsApp = Boolean(shop.whatsappNumber) || isEn;
  const showLine = Boolean(shop.lineOaId || shop.lineUrl) || !isEn;

  const [items, setItems] = useState<CatalogItem[]>(shop.items);
  const [cmsSource, setCmsSource] = useState<'live' | 'cache' | 'static'>('static');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [configuringItem, setConfiguringItem] = useState<CatalogItem | null>(null);
  const [selectedChoices, setSelectedChoices] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [orderType, setOrderType] = useState<'dine-in' | 'pickup' | 'delivery'>('dine-in');
  const [tableOrAddress, setTableOrAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  useEffect(() => {
    setLang(shop.defaultLang ?? 'th');
  }, [shop.slug, shop.defaultLang]);

  useEffect(() => {
    let mounted = true;
    fetchLiveCatalog(shop.googleSheetCsvUrl, shop.items, shop.slug).then((res) => {
      if (!mounted) return;
      setItems(res.items);
      setCmsSource(res.source);
    });
    return () => {
      mounted = false;
    };
  }, [shop]);

  const categories = useMemo(() => {
    const map = new Map<string, string | undefined>();
    for (const item of items) {
      if (!map.has(item.category)) {
        map.set(item.category, item.categoryEn);
      }
    }
    return Array.from(map.entries()).map(([th, en]) => ({ th, en }));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const catMatch = activeCategory === 'ALL' || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.nameEn?.toLowerCase().includes(q) ?? false) ||
        item.description.toLowerCase().includes(q) ||
        (item.descriptionEn?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, activeCategory, searchQuery]);

  const totalCount = useMemo(() => cart.reduce((sum, entry) => sum + entry.quantity, 0), [cart]);
  const totalPrice = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cart],
  );

  const openItemConfig = (item: CatalogItem) => {
    if (!item.available) return;
    if (!item.optionGroups || item.optionGroups.length === 0) {
      addToCart(item, [], item.price);
      return;
    }
    const defaults: Record<number, number> = {};
    item.optionGroups.forEach((_, gIdx) => {
      defaults[gIdx] = 0;
    });
    setSelectedChoices(defaults);
    setConfiguringItem(item);
  };

  const addToCart = (item: CatalogItem, selectedOptions: string[], unitPrice: number) => {
    const key = `${item.id}::${selectedOptions.join('|')}`;
    setCart((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) => (e.key === key ? { ...e, quantity: e.quantity + 1 } : e));
      }
      return [...prev, { key, item, selectedOptions, unitPrice, quantity: 1 }];
    });
  };

  const confirmConfiguredItem = () => {
    if (!configuringItem) return;
    const labels: string[] = [];
    let extra = 0;
    (configuringItem.optionGroups ?? []).forEach((group, gIdx) => {
      const choiceIdx = selectedChoices[gIdx] ?? 0;
      const choice = group.choices[choiceIdx] ?? group.choices[0];
      if (choice) {
        labels.push(isEn && choice.labelEn ? choice.labelEn : choice.label);
        extra += choice.priceDelta;
      }
    });
    addToCart(configuringItem, labels, configuringItem.price + extra);
    setConfiguringItem(null);
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.key === key ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0),
    );
  };

  const displayName = isEn && shop.nameEn ? shop.nameEn : shop.name;

  const orderMessage = useMemo(
    () =>
      formatCafeOrderMessage({
        shopName: displayName,
        lang,
        currency,
        orderType,
        tableOrAddress: tableOrAddress.trim() || undefined,
        customerName: customerName.trim() || undefined,
        note: orderNote.trim() || undefined,
        lines: cart.map((entry) => ({
          name: isEn && entry.item.nameEn ? entry.item.nameEn : entry.item.name,
          quantity: entry.quantity,
          unitPrice: entry.unitPrice,
          selectedOptions: entry.selectedOptions,
        })),
      }),
    [displayName, lang, currency, isEn, orderType, tableOrAddress, customerName, orderNote, cart],
  );

  const lineOrderUrl = useMemo(
    () => buildLineDeepLink({ lineOaId: shop.lineOaId, lineUrl: shop.lineUrl, message: orderMessage }),
    [shop.lineOaId, shop.lineUrl, orderMessage],
  );

  const whatsAppOrderUrl = useMemo(
    () => buildWhatsAppDeepLink({ whatsappNumber: shop.whatsappNumber, message: orderMessage }),
    [shop.whatsappNumber, orderMessage],
  );

  const emailOrderUrl = useMemo(
    () =>
      shop.contactEmail
        ? buildEmailInquiryLink({
            email: shop.contactEmail,
            subject: `New Order — ${displayName}`,
            message: orderMessage,
          })
        : '',
    [shop.contactEmail, displayName, orderMessage],
  );

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopiedOrder(true);
      setTimeout(() => setCopiedOrder(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="min-h-screen pb-28"
      style={{ backgroundColor: shop.theme.surface, color: shop.theme.ink }}
    >
      <PreviewBanner shop={shop} lang={lang} onNavigate={onNavigate} />

      {/* Hero Editorial Section */}
      <header className="relative overflow-hidden">
        <div className="relative h-72 w-full sm:h-96">
          <img
            src={shop.heroImage}
            alt={displayName}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#231914] via-[#231914]/45 to-black/20" />

          {/* Top Floating Lang & CMS indicator */}
          <div className="absolute top-4 right-4 left-4 mx-auto flex max-w-4xl items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-amber-100 backdrop-blur-md">
              <Database className="h-3.5 w-3.5 text-amber-300" />
              {cmsSource === 'live'
                ? isEn
                  ? 'Live Google Sheets Menu'
                  : 'ซิงก์เมนูสดจาก Google Sheet'
                : isEn
                  ? shop.district
                  : shop.district}
            </span>

            {shop.bilingual && (
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'th' ? 'en' : 'th'))}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-stone-900 shadow-sm backdrop-blur-md transition hover:bg-white"
              >
                <Globe className="h-3.5 w-3.5 text-amber-700" />
                {lang === 'th' ? 'EN' : 'ไทย'}
              </button>
            )}
          </div>

          <div className="absolute right-0 bottom-0 left-0 mx-auto max-w-4xl px-5 pb-6 text-white">
            <p className="text-xs font-medium tracking-[0.18em] text-amber-200/90 uppercase">
              {shop.categoryLabel}
            </p>
            <h1 className="font-serif-th mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              {displayName}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-stone-200/95">
              {isEn && shop.taglineEn ? shop.taglineEn : shop.tagline}
            </p>
          </div>
        </div>

        {/* Store Info Strip */}
        <div className="mx-auto max-w-4xl px-4 pt-4">
          <div className="rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-xs backdrop-blur-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600 sm:text-sm">
              <div className="space-y-1">
                <p className="flex items-center gap-2 font-medium text-stone-800">
                  <Clock className="h-4 w-4 text-amber-700" />
                  {shop.openHours}
                </p>
                <p className="flex items-start gap-2 text-stone-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  {shop.address}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {shop.googleMapsUrl && (
                  <a
                    href={shop.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100"
                  >
                    <MapPin className="h-3.5 w-3.5 text-amber-700" />
                    {isEn ? 'Directions' : 'นำทาง'}
                  </a>
                )}
                {shop.phone && (
                  <a
                    href={`tel:${shop.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100"
                  >
                    <Phone className="h-3.5 w-3.5 text-amber-700" />
                    {shop.phone}
                  </a>
                )}
                {shop.whatsappNumber && (
                  <a
                    href={buildWhatsAppDeepLink({
                      whatsappNumber: shop.whatsappNumber,
                      message: `Hi ${displayName}, I'd like to ask about your menu.`,
                    })}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                )}
                {shop.lineUrl && (
                  <a
                    href={shop.lineUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#06C755] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#05b34c]"
                  >
                    {isEn ? 'LINE Chat' : 'LINE ร้าน'}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            {shop.highlights.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                {shop.highlights.map((hl) => (
                  <span
                    key={hl}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900"
                  >
                    <Sparkles className="h-3 w-3 text-amber-700" />
                    {hl}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Sticky Category Filter + Search */}
      <div
        className="sticky z-30 mt-5 border-y border-stone-200/80 py-3 backdrop-blur-md"
        style={{
          top: shop.isPreviewDemo ? '36px' : '0px',
          backgroundColor: 'rgba(250, 246, 240, 0.94)',
        }}
      >
        <div className="mx-auto max-w-4xl px-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setActiveCategory('ALL')}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeCategory === 'ALL'
                    ? 'bg-[#231914] text-amber-50 shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100'
                }`}
              >
                {isEn ? 'All Menu' : 'เมนูทั้งหมด'} ({items.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.th}
                  type="button"
                  onClick={() => setActiveCategory(cat.th)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeCategory === cat.th
                      ? 'bg-[#231914] text-amber-50 shadow-xs'
                      : 'bg-white text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {isEn && cat.en ? cat.en : cat.th}
                </button>
              ))}
            </div>

            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search menu...' : 'ค้นหาเมนู...'}
                className="w-full rounded-full border border-stone-200 bg-white py-1.5 pr-3 pl-8 text-xs text-stone-800 placeholder:text-stone-400 focus:border-amber-700 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <main className="mx-auto max-w-4xl px-4 pt-6">
        <div className="grid gap-3.5 sm:grid-cols-2">
          {filteredItems.map((item) => {
            const qtyInCart = cart
              .filter((c) => c.item.id === item.id)
              .reduce((sum, c) => sum + c.quantity, 0);

            return (
              <article
                key={item.id}
                onClick={() => openItemConfig(item)}
                className={`group relative flex gap-3.5 rounded-2xl border p-3.5 transition ${
                  item.available
                    ? 'cursor-pointer border-stone-200/90 bg-white hover:border-amber-700/40 hover:shadow-md'
                    : 'cursor-not-allowed border-stone-200/60 bg-stone-100/80 opacity-65'
                }`}
              >
                {item.image && (
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    {!item.available && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-bold text-white">
                        {isEn ? 'Sold Out' : 'หมดชั่วคราว'}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif-th text-[15px] leading-snug font-bold text-stone-900">
                        {isEn && item.nameEn ? item.nameEn : item.name}
                      </h3>
                      {item.badge && item.available && (
                        <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          {item.badge}
                        </span>
                      )}
                      {!item.available && !item.image && (
                        <span className="shrink-0 rounded-full bg-stone-300 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                          {isEn ? 'Sold Out' : 'หมดชั่วคราว'}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">
                      {isEn && item.descriptionEn ? item.descriptionEn : item.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-base font-bold text-[#B45309]">
                        {formatMoney(item.price, currency)}
                      </span>
                      {item.optionGroups && item.optionGroups.length > 0 && (
                        <span className="text-[11px] text-stone-400">
                          • {isEn ? 'Customizable' : 'เลือกตัวเลือกได้'}
                        </span>
                      )}
                    </div>

                    {item.available && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openItemConfig(item);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#231914] px-3 py-1.5 text-xs font-semibold text-amber-50 transition hover:bg-[#B45309]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {qtyInCart > 0
                          ? isEn
                            ? `Add (${qtyInCart})`
                            : `เพิ่ม (${qtyInCart})`
                          : isEn
                            ? 'Add'
                            : 'เพิ่ม'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Item Option Config Modal */}
      {configuringItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-amber-700">
                  {isEn && configuringItem.categoryEn
                    ? configuringItem.categoryEn
                    : configuringItem.category}
                </p>
                <h3 className="font-serif-th text-lg font-bold text-stone-900">
                  {isEn && configuringItem.nameEn ? configuringItem.nameEn : configuringItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfiguringItem(null)}
                className="rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 max-h-72 space-y-4 overflow-y-auto pr-1">
              {(configuringItem.optionGroups ?? []).map((group, gIdx) => (
                <div key={group.name}>
                  <p className="text-xs font-semibold text-stone-800">
                    {isEn && group.nameEn ? group.nameEn : group.name}
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {group.choices.map((choice, cIdx) => {
                      const active = (selectedChoices[gIdx] ?? 0) === cIdx;
                      return (
                        <button
                          key={choice.label}
                          type="button"
                          onClick={() =>
                            setSelectedChoices((prev) => ({ ...prev, [gIdx]: cIdx }))
                          }
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                            active
                              ? 'border-amber-700 bg-amber-50 text-amber-950'
                              : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                          }`}
                        >
                          <span>{isEn && choice.labelEn ? choice.labelEn : choice.label}</span>
                          <span className="font-display font-semibold">
                            {choice.priceDelta > 0
                              ? `+${formatMoney(choice.priceDelta, currency)}`
                              : isEn
                                ? 'Free'
                                : 'ฟรี'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={confirmConfiguredItem}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#231914] py-3.5 text-sm font-semibold text-amber-50 transition hover:bg-[#B45309]"
            >
              <ShoppingBag className="h-4 w-4" />
              {isEn ? 'Add to Order' : 'เพิ่มลงตะกร้า'} •{' '}
              {formatMoney(
                configuringItem.price +
                  (configuringItem.optionGroups ?? []).reduce((sum, group, gIdx) => {
                    const c = group.choices[selectedChoices[gIdx] ?? 0];
                    return sum + (c?.priceDelta ?? 0);
                  }, 0),
                currency,
              )}
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom Cart Bar */}
      {totalCount > 0 && (
        <div className="no-print fixed right-0 bottom-4 left-0 z-40 mx-auto max-w-4xl px-4">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-[#231914] px-5 py-3.5 text-white shadow-xl transition hover:bg-stone-900"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 font-display text-xs font-bold text-stone-950">
                {totalCount}
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold">
                  {isEn
                    ? showWhatsApp
                      ? 'Review Order & Send via WhatsApp'
                      : 'Review Order & Send'
                    : 'ดูตะกร้าและส่งออเดอร์เข้า LINE'}
                </p>
                <p className="text-[11px] text-amber-200/80">
                  {isEn
                    ? showPromptPay
                      ? 'Instant PromptPay QR & direct chat supported'
                      : '0% commission direct order to the shop'
                    : 'รองรับสแกน QR พร้อมเพย์ทันที'}
                </p>
              </div>
            </div>
            <span className="font-display text-lg font-bold text-amber-300">
              {formatMoney(totalPrice, currency)}
            </span>
          </button>
        </div>
      )}

      {/* Cart Checkout Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white text-stone-900 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <div>
                <h3 className="font-serif-th text-lg font-bold">
                  {isEn ? 'Your Order Summary' : 'สรุปออเดอร์ของคุณ'}
                </h3>
                <p className="text-xs text-stone-500">{displayName}</p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-full p-1.5 text-stone-400 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {/* Order Type Selector */}
              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-stone-100 p-1">
                {(
                  [
                    ['dine-in', isEn ? 'Dine-In' : 'ทานที่ร้าน'],
                    ['pickup', isEn ? 'Pickup' : 'รับเอง'],
                    ['delivery', isEn ? 'Delivery' : 'จัดส่ง'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setOrderType(val)}
                    className={`rounded-xl py-2 text-xs font-semibold transition ${
                      orderType === val
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Cart Items */}
              <div className="space-y-2.5">
                {cart.map((entry) => (
                  <div
                    key={entry.key}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-stone-100 bg-stone-50/70 p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-900">
                        {isEn && entry.item.nameEn ? entry.item.nameEn : entry.item.name}
                      </p>
                      {entry.selectedOptions.length > 0 && (
                        <p className="text-xs text-stone-500">{entry.selectedOptions.join(', ')}</p>
                      )}
                      <p className="font-display mt-0.5 text-xs font-bold text-amber-800">
                        {formatMoney(entry.unitPrice * entry.quantity, currency)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(entry.key, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center font-display text-sm font-bold">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(entry.key, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#231914] text-white hover:bg-amber-800"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Details */}
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={tableOrAddress}
                  onChange={(e) => setTableOrAddress(e.target.value)}
                  placeholder={
                    isEn
                      ? orderType === 'dine-in'
                        ? 'Table No. (e.g. Table 4)'
                        : orderType === 'pickup'
                          ? 'Pickup Time (e.g. 12:30)'
                          : 'Delivery Address / Hotel'
                      : orderType === 'dine-in'
                        ? 'เลขโต๊ะ (เช่น โต๊ะ 4)'
                        : orderType === 'pickup'
                          ? 'เวลาที่จะมารับ (เช่น 12:30)'
                          : 'ที่อยู่จัดส่ง / หมุด'
                  }
                  className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs focus:border-amber-700 focus:outline-none"
                />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={isEn ? 'Your Name (optional)' : 'ชื่อเล่น / เบอร์โทร (ไม่บังคับ)'}
                  className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs focus:border-amber-700 focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder={
                  isEn
                    ? 'Special note (e.g. less ice, allergies)'
                    : 'หมายเหตุถึงร้าน (เช่น แยกน้ำแข็ง, ไม่ใส่หลอด)'
                }
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs focus:border-amber-700 focus:outline-none"
              />
            </div>

            <div className="border-t border-stone-100 bg-stone-50/70 p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-medium text-stone-600">
                  {isEn ? 'Order Total' : 'ยอดรวมทั้งหมด'}
                </span>
                <span className="font-display text-2xl font-bold text-stone-950">
                  {formatMoney(totalPrice, currency)}
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {showWhatsApp && (
                  <a
                    href={whatsAppOrderUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {isEn ? 'Order via WhatsApp' : 'ส่งออเดอร์ทาง WhatsApp'}
                  </a>
                )}

                {showLine && (
                  <a
                    href={lineOrderUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#06C755] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#05b34c]"
                  >
                    {isEn ? 'Send via LINE' : 'ส่งออเดอร์เข้า LINE'}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}

                {showPromptPay && (
                  <button
                    type="button"
                    onClick={() => setQrModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#113566] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0d284d]"
                  >
                    <QrCode className="h-4 w-4" />
                    {isEn ? 'PromptPay QR' : 'สร้าง QR พร้อมเพย์'}
                  </button>
                )}

                {emailOrderUrl && !showPromptPay && (
                  <a
                    href={emailOrderUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#231914] px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
                  >
                    <Mail className="h-4 w-4" />
                    {isEn ? 'Send by Email' : 'ส่งทางอีเมล'}
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopyOrder}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium text-stone-600 transition hover:bg-stone-200/70"
              >
                {copiedOrder ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedOrder
                  ? isEn
                    ? 'Order text copied!'
                    : 'คัดลอกข้อความออเดอร์เรียบร้อย'
                  : isEn
                    ? 'Copy order text for any chat app'
                    : 'คัดลอกข้อความออเดอร์ไว้ส่งแชทอื่น'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPromptPay && shop.promptPayTarget && (
        <PromptPayModal
          open={qrModalOpen}
          onClose={() => setQrModalOpen(false)}
          target={shop.promptPayTarget}
          accountName={shop.promptPayAccountName}
          amount={totalPrice}
          lang={lang}
          viaWhatsApp={showWhatsApp}
          lineOrderUrl={showWhatsApp ? whatsAppOrderUrl : lineOrderUrl}
          onCopyOrderText={handleCopyOrder}
          copiedOrder={copiedOrder}
          isPreviewDemo={shop.isPreviewDemo}
        />
      )}
    </div>
  );
}
