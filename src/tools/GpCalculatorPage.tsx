import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Copy,
  Globe,
  QrCode,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';

interface GpCalculatorPageProps {
  onNavigate: (hash: string) => void;
}

const PLATFORMS_DELIVERY = [
  { name: 'GrabFood / LINEMAN (~30% + VAT)', gp: 32.1 },
  { name: 'Robinhood / Direct Delivery Promo (~25%)', gp: 25 },
  { name: 'ShopeeFood (~28–32%)', gp: 30 },
  { name: 'Custom GP %', gp: 28 },
];

const PLATFORMS_OTA = [
  { name: 'Viator / GetYourGuide (20–25%)', gp: 22 },
  { name: 'Klook / KKday (18–22%)', gp: 20 },
  { name: 'Agoda / Booking.com (15–18%)', gp: 17 },
  { name: 'Airbnb (14–16% combined)', gp: 15 },
];

export function GpCalculatorPage({ onNavigate }: GpCalculatorPageProps) {
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const isEn = lang === 'en';
  const [mode, setMode] = useState<'delivery' | 'ota'>('delivery');

  // Menu pricing calculator
  const [itemName, setItemName] = useState(isEn ? 'Iced Specialty Latte' : 'ชาเขียวลาเต้ / อเมริกาโน่เย็น');
  const [directPrice, setDirectPrice] = useState(isEn ? 100 : 80);
  const [foodCost, setFoodCost] = useState(isEn ? 32 : 28);
  const [gpPct, setGpPct] = useState(32.1);
  const [monthlyOrders, setMonthlyOrders] = useState(isEn ? 400 : 600);
  const [copied, setCopied] = useState(false);

  // Switch sensible defaults when changing mode
  const switchMode = (next: 'delivery' | 'ota') => {
    setMode(next);
    if (next === 'delivery') {
      setItemName(isEn ? 'Signature Menu Item' : 'เมนูขายดีหน้าร้าน');
      setDirectPrice(80);
      setFoodCost(28);
      setGpPct(32.1);
      setMonthlyOrders(600);
    } else {
      setItemName(isEn ? 'Private Tour / Villa Night' : 'ค่าทัวร์ / พูลวิลล่าต่อคืน');
      setDirectPrice(5000);
      setFoodCost(1800);
      setGpPct(20);
      setMonthlyOrders(25);
    }
  };

  useEffect(() => {
    document.title = isEn
      ? 'Free Delivery GP & OTA Commission Pricing Calculator — PromptShop Studio'
      : 'เครื่องมือคำนวณค่า GP Grab/LINEMAN & ตั้งราคาขายไม่ให้ขาดทุน (ฟรี!) — PromptShop Studio';
  }, [isEn]);

  // Exact formula: to keep the exact same net revenue as directPrice after gpPct deduction:
  // appPrice * (1 - gpPct / 100) = directPrice  =>  appPrice = directPrice / (1 - gpPct / 100)
  const keepRatio = Math.max(0.05, 1 - gpPct / 100);
  const breakEvenAppPrice = Math.ceil(directPrice / keepRatio);
  const profitIfKeepSamePrice = Math.round(directPrice * keepRatio - foodCost);
  const directProfit = Math.round(directPrice - foodCost);
  const feePerOrder = Math.round(directPrice * (gpPct / 100));
  const monthlyFeeLost = Math.round(feePerOrder * monthlyOrders);
  const yearlyFeeLost = monthlyFeeLost * 12;
  const shift35Yearly = Math.round(yearlyFeeLost * 0.35);

  const summaryText = isEn
    ? [
        `📊 ${mode === 'delivery' ? 'Delivery App GP' : 'OTA Commission'} Analysis — ${itemName}`,
        `• Direct Price: ฿${directPrice.toLocaleString()} (Net profit: ฿${directProfit.toLocaleString()})`,
        `• Platform Fee (${gpPct}%): -฿${feePerOrder.toLocaleString()} per order`,
        `• If you keep the same price on the app, profit drops to: ฿${profitIfKeepSamePrice.toLocaleString()}`,
        `• Minimum app price to keep the same revenue: ฿${breakEvenAppPrice.toLocaleString()}`,
        `• Yearly fees lost on ${monthlyOrders}/mo orders: ฿${yearlyFeeLost.toLocaleString()}/year`,
        `• Shifting just 35% direct saves: +฿${shift35Yearly.toLocaleString()}/year!`,
        `Free tool: https://hiwyamroll.github.io/promptshop/#/gp-calc`,
      ].join('\n')
    : [
        `📊 สรุปคำนวณค่า ${mode === 'delivery' ? 'GP แอปเดลิเวอรี่' : 'คอมมิชชัน OTA'} — ${itemName}`,
        `• ราคาขายตรงหน้าร้าน: ฿${directPrice.toLocaleString()} (กำไรขั้นต้น ฿${directProfit.toLocaleString()})`,
        `• โดนหัก ${gpPct}% ต่อออเดอร์: -฿${feePerOrder.toLocaleString()}`,
        `• ถ้าขายราคาเดิมในแอป กำไรจะเหลือแค่: ฿${profitIfKeepSamePrice.toLocaleString()}`,
        `• ต้องตั้งราคาในแอปอย่างน้อย: ฿${breakEvenAppPrice.toLocaleString()} (ถึงจะรับเงินเท่าขายตรง)`,
        `• ค่าธรรมเนียมที่เสียต่อปี (${monthlyOrders} ออเดอร์/เดือน): ฿${yearlyFeeLost.toLocaleString()}/ปี`,
        `• แค่ดึงลูกค้าประจำกลับมาสั่งตรง 35% เก็บกำไรเพิ่มได้: +฿${shift35Yearly.toLocaleString()}/ปี!`,
        `คำนวณฟรีได้ที่: https://hiwyamroll.github.io/promptshop/#/gp-calc`,
      ].join('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(summaryText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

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
              onClick={() => onNavigate('#/try')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#047857]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isEn ? '30s Site Builder' : 'สร้างเว็บ 0% GP ฟรี'}
            </button>
          </div>
        </div>
      </nav>

      <header className="border-b border-slate-200 bg-[#0B2923] px-4 py-8 text-white sm:px-6">
        <div className="mx-auto max-w-5xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
            <Calculator className="h-3.5 w-3.5" />
            {isEn ? '100% Free Merchant Margin Tool — No Sign-Up' : 'แจกฟรี 100% — ไม่ต้องสมัครสมาชิก คำนวณได้ทันที'}
          </span>
          <h1 className="mt-3 text-2xl font-bold sm:text-4xl">
            {isEn
              ? 'Delivery App GP & OTA Commission Break-Even Calculator'
              : 'คำนวณค่า GP Grab / LINEMAN / Agoda & ตั้งราคาขายไม่ให้เข้าเนื้อ'}
          </h1>
          <p className="mt-2 max-w-2xl text-xs text-emerald-100/85 sm:text-sm">
            {isEn
              ? 'Find the exact markup needed to preserve your direct margin on delivery apps or OTAs — and see how much profit you keep yearly by shifting repeat customers to direct WhatsApp/LINE.'
              : 'กรอกราคาขายหน้าร้านและต้นทุน เพื่อเช็กว่า "ต้องบวกราคาในแอปเท่าไหร่ถึงจะไม่ขาดทุน" และรู้ยอดเงินจริงที่เสียไปทุกปีจากการพึ่งแอปตัวกลาง'}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Mode Switcher */}
        <div className="mb-6 grid max-w-md grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xs">
          <button
            type="button"
            onClick={() => switchMode('delivery')}
            className={`rounded-xl px-3 py-2.5 text-xs font-bold transition ${
              mode === 'delivery' ? 'bg-[#0B2923] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {isEn ? '☕ Delivery App GP' : '☕ ร้านอาหาร / แอปเดลิเวอรี่'}
          </button>
          <button
            type="button"
            onClick={() => switchMode('ota')}
            className={`rounded-xl px-3 py-2.5 text-xs font-bold transition ${
              mode === 'ota' ? 'bg-[#0B2923] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {isEn ? '🏝️ Villa / Tour OTA' : '🏝️ พูลวิลล่า / ทัวร์ (OTA)'}
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Inputs */}
          <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-6">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {mode === 'delivery'
                  ? isEn
                    ? 'Menu Item Name'
                    : 'ชื่อเมนู / สินค้า'
                  : isEn
                    ? 'Package / Room Name'
                    : 'ชื่อห้องพัก / แพ็กเกจทัวร์'}
              </label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#059669] focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isEn ? 'Direct Price (THB)' : 'ราคาขายตรงหน้าร้าน (฿)'}
                </label>
                <input
                  type="number"
                  min={1}
                  value={directPrice}
                  onChange={(e) => setDirectPrice(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm font-bold focus:border-[#059669] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isEn ? 'Unit Cost / COGS (THB)' : 'ต้นทุนต่อหน่วย (฿)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={foodCost}
                  onChange={(e) => setFoodCost(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm font-bold focus:border-[#059669] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                {isEn ? 'Quick Platform Presets' : 'เลือกอัตราหักมาตรฐานของแอป'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(mode === 'delivery' ? PLATFORMS_DELIVERY : PLATFORMS_OTA).map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setGpPct(p.gp)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                      Math.abs(gpPct - p.gp) < 0.05
                        ? 'border-[#059669] bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span>{isEn ? 'Fee / GP %' : 'อัตราหัก GP / คอมฯ (%)'}</span>
                  <span className="font-mono text-rose-700">{gpPct}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={40}
                  step={0.1}
                  value={gpPct}
                  onChange={(e) => setGpPct(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isEn ? 'Orders / Bookings per Month' : 'จำนวนออเดอร์/การจองต่อเดือน'}
                </label>
                <input
                  type="number"
                  min={1}
                  value={monthlyOrders}
                  onChange={(e) => setMonthlyOrders(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm font-bold focus:border-[#059669] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied
                ? isEn
                  ? 'Copied Summary!'
                  : 'คัดลอกตารางสรุปแล้ว!'
                : isEn
                  ? 'Copy Summary Report'
                  : 'คัดลอกผลคำนวณส่งทีม/หุ้นส่วน'}
            </button>
          </section>

          {/* Results */}
          <section className="space-y-4 lg:col-span-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-[11px] font-bold text-amber-800">
                  {isEn ? 'Break-Even App Price' : 'ราคาในแอปที่ต้องตั้ง (เพื่อไม่เข้าเนื้อ)'}
                </p>
                <p className="font-display mt-1 text-3xl font-bold text-amber-950">
                  ฿{breakEvenAppPrice.toLocaleString()}
                </p>
                <p className="mt-1 text-[11px] text-amber-900/80">
                  {isEn
                    ? `+฿${(breakEvenAppPrice - directPrice).toLocaleString()} higher than direct price`
                    : `ต้องบวกเพิ่ม +฿${(breakEvenAppPrice - directPrice).toLocaleString()} จากหน้าร้าน`}
                </p>
              </div>

              <div
                className={`rounded-3xl border p-5 ${
                  profitIfKeepSamePrice <= 0
                    ? 'border-rose-300 bg-rose-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <p className="text-[11px] font-bold text-slate-600">
                  {isEn ? 'Profit If You Keep Same Price' : 'กำไรเหลือจริงถ้าไม่บวกราคาในแอป'}
                </p>
                <p
                  className={`font-display mt-1 text-3xl font-bold ${
                    profitIfKeepSamePrice <= 0 ? 'text-rose-700' : 'text-[#0B2923]'
                  }`}
                >
                  ฿{profitIfKeepSamePrice.toLocaleString()}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {isEn
                    ? `vs ฿${directProfit.toLocaleString()} selling direct`
                    : `เทียบกับขายตรงที่ได้กำไร ฿${directProfit.toLocaleString()}`}
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-800">
                <TrendingUp className="h-4 w-4" />
                {isEn ? 'Total Fees Lost Per Year' : 'เงินสดที่จ่ายให้แอปตัวกลางต่อปี (โดยประมาณ)'}
              </div>
              <p className="font-display mt-1 text-3xl font-bold text-rose-900">
                -฿{yearlyFeeLost.toLocaleString()} / {isEn ? 'year' : 'ปี'}
              </p>
              <p className="mt-1 text-xs text-rose-800/85">
                (-฿{monthlyFeeLost.toLocaleString()} / {isEn ? 'month' : 'เดือน'})
              </p>
            </div>

            <div className="rounded-3xl border border-emerald-300 bg-emerald-50 p-5">
              <p className="text-xs font-bold text-emerald-800">
                {isEn
                  ? 'Shift Just 35% of Repeat Customers to Direct QR / LINE / WhatsApp'
                  : 'แค่ดึงลูกค้าประจำ 35% กลับมาสั่ง/จองตรงผ่านเว็บ QR & LINE:'}
              </p>
              <p className="font-display mt-1 text-3xl font-bold text-emerald-950">
                +฿{shift35Yearly.toLocaleString()} / {isEn ? 'year saved' : 'ปี เก็บไว้เอง!'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-emerald-900/85">
                {isEn
                  ? 'PromptShop Studio builds your 0%-commission direct-order storefront for ฿990–฿2,990 ($49–$149) ONCE — ฿0/month hosting forever!'
                  : 'เทียบกับค่าทำเว็บหน้าร้าน 0% GP ของ PromptShop Studio แค่ ฿990–฿2,990 จ่ายครั้งเดียวจบ ไม่มีรายเดือนตลอดชีพ!'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('#/try')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2923] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#059669]"
                >
                  {isEn ? 'Build Your 0% Site Preview (30s)' : 'ลองปั้นเว็บ 0% GP ของร้านคุณฟรี (30 วิ)'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('#/free-qr')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  {isEn ? 'Free QR Card' : 'ทำป้าย QR แนบถุงส่งฟรี'}
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
