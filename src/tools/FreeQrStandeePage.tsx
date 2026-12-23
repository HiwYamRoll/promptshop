import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Globe,
  Link2,
  Lock,
  Printer,
  QrCode,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import { generatePromptPayQrDataUrl, generateUrlQrDataUrl, maskPromptPayTarget } from '../lib/promptpay';

interface FreeQrStandeePageProps {
  onNavigate: (hash: string) => void;
}

const PALETTES = [
  { id: 'emerald', name: 'Emerald Jade', nameTh: 'เขียวมรกต', primary: '#0B2923', accent: '#059669', surface: '#F8FAFC' },
  { id: 'espresso', name: 'Espresso Gold', nameTh: 'กาแฟทองหรู', primary: '#2C1E18', accent: '#C87D32', surface: '#FAF7F2' },
  { id: 'rose', name: 'Rose Salon', nameTh: 'ชมพูคลินิก/สปา', primary: '#4A1D33', accent: '#D6457C', surface: '#FFF9FB' },
  { id: 'ocean', name: 'Ocean Island', nameTh: 'ฟ้าทะเลรีสอร์ต', primary: '#0F2A43', accent: '#0284C7', surface: '#F4F9FD' },
  { id: 'terracotta', name: 'Sunset Craft', nameTh: 'ส้มอิฐคาเฟ่', primary: '#3B1F16', accent: '#D95D39', surface: '#FDF8F5' },
  { id: 'obsidian', name: 'Midnight Gold', nameTh: 'ดำทองพรีเมียม', primary: '#141416', accent: '#C9A227', surface: '#FAFAF9' },
] as const;

export function FreeQrStandeePage({ onNavigate }: FreeQrStandeePageProps) {
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const isEn = lang === 'en';

  const [mode, setMode] = useState<'promptpay' | 'url'>('promptpay');
  const [shopName, setShopName] = useState('ร้านกาแฟบ้านข้าว');
  const [subtitle, setSubtitle] = useState('Specialty Coffee & Homemade Bakery');
  const [tableLabel, setTableLabel] = useState('เคาน์เตอร์ชำระเงิน / โต๊ะ 1');
  const [promptPayId, setPromptPayId] = useState('0812345678');
  const [accountName, setAccountName] = useState('ชื่อบัญชีร้านของคุณ');
  const [fixedAmount, setFixedAmount] = useState('');
  const [targetUrl, setTargetUrl] = useState('https://hiwyamroll.github.io/promptshop/#/s/baan-khao-cafe');
  const [paletteId, setPaletteId] = useState<(typeof PALETTES)[number]['id']>('emerald');
  const [showCredit, setShowCredit] = useState(true);

  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrError, setQrError] = useState('');

  const palette = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0];

  useEffect(() => {
    document.title = isEn
      ? 'Free PromptPay & Menu QR Standee Generator — PromptShop Studio'
      : 'เครื่องมือสร้างป้าย QR พร้อมเพย์ & เมนูตั้งโต๊ะ ฟรี 100% — PromptShop Studio';
  }, [isEn]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        setQrError('');
        if (mode === 'promptpay') {
          const parsedAmt = fixedAmount.trim() ? Number(fixedAmount) : undefined;
          if (fixedAmount.trim() && (Number.isNaN(parsedAmt) || (parsedAmt ?? 0) < 0)) {
            setQrError(isEn ? 'Please enter a valid positive THB amount.' : 'กรุณากรอกจำนวนเงินเป็นตัวเลขที่ถูกต้อง');
            setQrDataUrl('');
            return;
          }
          const { dataUrl } = await generatePromptPayQrDataUrl(promptPayId, parsedAmt, {
            width: 480,
            darkColor: palette.primary,
            lightColor: '#FFFFFF',
          });
          if (active) setQrDataUrl(dataUrl);
        } else {
          const cleanUrl = targetUrl.trim();
          if (!cleanUrl) {
            setQrError(isEn ? 'Please enter a website, LINE, or menu URL.' : 'กรุณากรอกลิงก์เว็บไซต์ เมนู หรือ LINE ของร้าน');
            setQrDataUrl('');
            return;
          }
          const dataUrl = await generateUrlQrDataUrl(cleanUrl, {
            width: 480,
            darkColor: palette.primary,
            lightColor: '#FFFFFF',
          });
          if (active) setQrDataUrl(dataUrl);
        }
      } catch (err) {
        if (active) {
          setQrError(
            err instanceof Error
              ? err.message
              : isEn
                ? 'Invalid PromptPay ID (use 10-digit Thai mobile or 13-digit Tax/Citizen ID).'
                : 'หมายเลขพร้อมเพย์ไม่ถูกต้อง (ใช้เบอร์มือถือ 10 หลัก หรือเลข 13 หลัก)',
          );
          setQrDataUrl('');
        }
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [mode, promptPayId, fixedAmount, targetUrl, palette.primary, isEn]);

  const numericAmt = fixedAmount.trim() ? Number(fixedAmount) : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B2923]">
      {/* Top Bar */}
      <nav className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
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
              onClick={() => onNavigate('#/try')}
              className="hidden items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isEn ? 'Try Live Site Sandbox' : 'ลองปั้นเว็บหน้าร้านฟรี'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#047857]"
            >
              <Printer className="h-3.5 w-3.5" />
              {isEn ? 'Print / PDF' : 'พิมพ์ / เซฟ PDF'}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Intro (Hidden on print) */}
      <div className="no-print border-b border-slate-200 bg-[#0B2923] px-4 py-8 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <QrCode className="h-3.5 w-3.5" />
              {isEn ? '100% Free Tool — No Sign-Up Required' : 'แจกฟรี 100% — ไม่ต้องสมัครสมาชิก ไม่มีลายน้ำบังคับ'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-100">
              <Lock className="h-3 w-3" />
              {isEn ? 'Runs 100% locally in your browser' : 'ทำงานบนเครื่องคุณ 100% ไม่ส่งข้อมูลไปเซิร์ฟเวอร์'}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold sm:text-4xl">
            {isEn
              ? 'Free PromptPay & Menu QR Counter Standee Maker'
              : 'สร้างป้าย QR พร้อมเพย์ & ป้ายเมนูตั้งโต๊ะสวยๆ พิมพ์ได้ทันที (ฟรี!)'}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-emerald-100/85 sm:text-sm">
            {isEn
              ? 'Design a luxury printable A5/A6 table tent or counter QR card for Thai PromptPay (real EMVCo standard) or your menu/LINE/WhatsApp link in 15 seconds.'
              : 'ออกแบบป้ายตั้งโต๊ะ A5/A6 สไตล์คาเฟ่/คลินิกหรู พร้อม QR พร้อมเพย์มาตรฐานธนาคาร (EMVCo แท้) หรือ QR ลิงก์เมนู/LINE พิมพ์เคลือบแข็งวางหน้าร้านได้ทันที'}
          </p>
        </div>
      </div>

      {/* Main Split Workspace */}
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left Editor Panel (Hidden on print) */}
        <section className="no-print space-y-5 lg:col-span-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() => setMode('promptpay')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                  mode === 'promptpay' ? 'bg-[#0B2923] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Wallet className="h-4 w-4" />
                {isEn ? 'Thai PromptPay QR' : 'ป้าย QR พร้อมเพย์รับโอน'}
              </button>
              <button
                type="button"
                onClick={() => setMode('url')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                  mode === 'url' ? 'bg-[#0B2923] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Link2 className="h-4 w-4" />
                {isEn ? 'Menu / LINE / Web QR' : 'ป้าย QR ลิงก์เมนู / LINE'}
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isEn ? 'Business / Shop Name' : 'ชื่อร้าน / แบรนด์ของคุณ'}
                </label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#059669] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {isEn ? 'Tagline / Category' : 'คำโปรยใต้ชื่อร้าน'}
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-[#059669] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {isEn ? 'Table / Counter Badge' : 'ป้ายระบุจุดวาง (เช่น โต๊ะ 1)'}
                  </label>
                  <input
                    type="text"
                    value={tableLabel}
                    onChange={(e) => setTableLabel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-[#059669] focus:outline-none"
                  />
                </div>
              </div>

              {mode === 'promptpay' ? (
                <div className="space-y-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-emerald-950">
                      {isEn ? 'PromptPay Number (10-digit Mobile or 13-digit Tax/ID)' : 'หมายเลขพร้อมเพย์ (เบอร์มือถือ 10 หลัก หรือเลข 13 หลัก)'}
                    </label>
                    <input
                      type="text"
                      value={promptPayId}
                      onChange={(e) => setPromptPayId(e.target.value)}
                      placeholder="0812345678"
                      className="w-full rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 font-mono text-sm focus:border-[#059669] focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-emerald-950">
                        {isEn ? 'Account Holder Name (shown on card)' : 'ชื่อบัญชี (แสดงบนป้ายให้ลูกค้าเช็ก)'}
                      </label>
                      <input
                        type="text"
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs focus:border-[#059669] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-emerald-950">
                        {isEn ? 'Fixed Amount THB (leave blank = open)' : 'ล็อกยอดโอน ฿ (เว้นว่าง = ลูกค้ากรอกเอง)'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={fixedAmount}
                        onChange={(e) => setFixedAmount(e.target.value)}
                        placeholder={isEn ? 'Optional e.g. 500' : 'ไม่บังคับ เช่น 500'}
                        className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs focus:border-[#059669] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <label className="mb-1 block text-xs font-bold text-slate-800">
                    {isEn ? 'Target URL (Menu, Website, LINE, WhatsApp, Instagram)' : 'ลิงก์ปลายทาง (เว็บเมนู, LINE OA, Google Maps, IG)'}
                  </label>
                  <input
                    type="url"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs focus:border-[#059669] focus:outline-none"
                  />
                </div>
              )}

              {/* Palette Picker */}
              <div>
                <label className="mb-2 block text-xs font-bold text-slate-700">
                  {isEn ? 'Boutique Color Theme' : 'เลือกโทนสีป้ายให้เข้ากับร้าน'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPaletteId(p.id)}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] font-bold transition ${
                        paletteId === p.id
                          ? 'border-[#0B2923] bg-slate-50 ring-1 ring-[#0B2923]'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-white shadow-xs"
                        style={{ background: `linear-gradient(135deg, ${p.primary} 50%, ${p.accent} 50%)` }}
                      />
                      <span className="truncate">{isEn ? p.name : p.nameTh}</span>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={showCredit}
                  onChange={(e) => setShowCredit(e.target.checked)}
                  className="rounded accent-[#059669]"
                />
                {isEn
                  ? 'Keep tiny "Powered by PromptShop Studio" footer (optional)'
                  : 'แสดงเครดิตเล็กๆ "PromptShop Studio" ท้ายป้าย (เอาออกได้)'}
              </label>

              {qrError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {qrError}
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  disabled={!qrDataUrl}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-[#047857] disabled:opacity-50"
                >
                  <Printer className="h-4 w-4" />
                  {isEn ? 'Print A5/A6 Standee / Save PDF' : 'สั่งพิมพ์ / บันทึกเป็น PDF'}
                </button>
                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`qr-${mode}-${shopName.replace(/\s+/g, '-').slice(0, 24) || 'shop'}.png`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <Download className="h-4 w-4" />
                    {isEn ? 'QR PNG' : 'โหลดเฉพาะรูป QR'}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Soft Upsell Card (Lead Magnet -> Paid Funnel) */}
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-xs font-bold text-emerald-800">
              {isEn ? 'Want a Full Online Menu & WhatsApp/LINE Ordering Website?' : 'อยากได้เว็บเมนู QR ออนไลน์ + ตะกร้าสั่งเข้า LINE ด้วยไหม?'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-900/85">
              {isEn
                ? 'Customers scan your table QR, pick items, and auto-generate exact PromptPay totals — one-time ฿990–฿1,990 ($49–$99), 0฿/mo hosting!'
                : 'ลูกค้าสแกน QR สั่งอาหาร/จองคิว + ขึ้น QR พร้อมเพย์ตรงตามยอดบิลอัตโนมัติ แก้ราคาเองผ่าน Google Sheets จ่ายครั้งเดียวจบเริ่ม ฿990 ไม่มีรายเดือน!'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('#/try')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2923] px-4 py-2 text-xs font-bold text-white hover:bg-[#059669]"
              >
                {isEn ? 'Build Your Free Site Preview (30s)' : 'ลองสร้างเว็บตัวอย่างร้านคุณฟรี (30 วิ)'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <a
                href={AGENCY_CONFIG.contactLineUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                <Check className="h-3.5 w-3.5" />
                LINE: {AGENCY_CONFIG.contactLineId}
              </a>
            </div>
          </div>
        </section>

        {/* Right Live Printable Standee Preview */}
        <section className="flex flex-col items-center justify-start lg:col-span-6">
          <div
            className="print-sheet flex w-full max-w-[440px] flex-col items-center overflow-hidden rounded-[2.25rem] border border-slate-200 text-center shadow-2xl"
            style={{ backgroundColor: palette.surface }}
          >
            {/* Header */}
            <div className="w-full px-8 pt-8 pb-7 text-white" style={{ backgroundColor: palette.primary }}>
              <p className="text-[11px] font-bold tracking-[0.2em] text-white/75 uppercase">
                {mode === 'promptpay'
                  ? isEn
                    ? 'THAI QR PAYMENT • PROMPTPAY'
                    : 'สแกนจ่ายพร้อมเพย์ • THAI QR PAYMENT'
                  : isEn
                    ? 'SCAN WITH PHONE CAMERA'
                    : 'สแกนด้วยกล้องมือถือได้เลย'}
              </p>
              <h2 className="font-serif-th mt-2 text-2xl font-bold">{shopName || 'Your Shop Name'}</h2>
              {subtitle && <p className="mt-1 text-xs text-white/80">{subtitle}</p>}
              {tableLabel && (
                <span
                  className="mt-3 inline-block rounded-full px-4 py-1 text-xs font-bold text-white shadow-xs"
                  style={{ backgroundColor: palette.accent }}
                >
                  {tableLabel}
                </span>
              )}
            </div>

            {/* Body */}
            <div className="flex w-full flex-col items-center px-8 py-7">
              {mode === 'promptpay' && numericAmt > 0 && (
                <div
                  className="mb-4 rounded-2xl px-5 py-2 text-white shadow-xs"
                  style={{ backgroundColor: palette.accent }}
                >
                  <span className="text-[11px] font-semibold opacity-90">{isEn ? 'Amount' : 'ยอดชำระ'}</span>{' '}
                  <span className="font-display text-lg font-bold">฿{numericAmt.toLocaleString('en-US')}</span>
                </div>
              )}

              <div className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-sm">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="Generated QR Standee" className="h-56 w-56 object-contain" />
                ) : (
                  <div className="flex h-56 w-56 items-center justify-center text-xs text-slate-400">
                    {isEn ? 'Enter valid details to generate QR' : 'กรอกข้อมูลให้ครบเพื่อสร้าง QR'}
                  </div>
                )}
              </div>

              {mode === 'promptpay' ? (
                <div className="mt-5 space-y-1">
                  {accountName && <p className="text-sm font-bold text-slate-900">{accountName}</p>}
                  <p className="font-mono text-xs font-semibold text-slate-500">
                    PromptPay: {maskPromptPayTarget(promptPayId)}
                  </p>
                  <p className="pt-1 text-[11px] text-slate-500">
                    {isEn ? 'Supports all Thai mobile banking apps' : 'รองรับแอปธนาคารทุกธนาคารในประเทศไทย'}
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-1">
                  <p className="text-xs font-bold text-slate-800">
                    {isEn ? 'No app download needed — instant mobile view' : 'ไม่ต้องโหลดแอป เปิดกล้องสแกนใช้งานได้ทันที'}
                  </p>
                  <p className="max-w-xs truncate font-mono text-[10px] text-slate-400">{targetUrl}</p>
                </div>
              )}

              {showCredit && (
                <p className="mt-6 border-t border-slate-200/80 pt-3 text-[10px] font-semibold text-slate-400">
                  Free QR Standee by PromptShop Studio • hiwyamroll.github.io/promptshop
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
