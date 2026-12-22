import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Database,
  ExternalLink,
  FileText,
  Printer,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import { FLAGSHIP_SHOPS } from '../data/shops';
import { formatThb } from '../lib/line-order';
import { generatePromptPayQrDataUrl } from '../lib/promptpay';

interface AgencyHomeProps {
  onNavigate: (hash: string) => void;
}

const DEMO_TABS = [
  {
    slug: 'baan-khao-cafe',
    label: 'คาเฟ่ & ร้านอาหาร',
    badge: 'Smart QR Menu + ตะกร้าเข้า LINE',
    bullets: [
      'ลูกค้าสแกน QR โต๊ะ เลือกความหวาน/ชนิดนม แล้วส่งออเดอร์เข้า LINE ร้านทันที',
      'เชื่อม Google Sheet แก้ราคาหรือกด "หมดชั่วคราว" เองจากมือถือใน 10 วินาที',
      'แถมไฟล์ป้าย QR ตั้งโต๊ะ A5/A6 พร้อมพิมพ์ส่งร้าน',
    ],
  },
  {
    slug: 'luxe-nail-studio',
    label: 'คลินิก / ทำเล็บ / สปา',
    badge: 'แคตตาล็อกราคา + จองคิวเข้า LINE',
    bullets: [
      'โชว์รายการบริการ ระยะเวลา และราคาโปรโมชันชัดเจน ลดคำถามซ้ำในแชท',
      'ลูกค้าเลือกบริการ + วัน + ช่วงเวลา แล้วส่งข้อความจองคิวเป๊ะๆ เข้า LINE OA',
      'สร้าง QR มัดจำคิวพร้อมเพย์ ป้องกันลูกค้าเทนัด',
    ],
  },
  {
    slug: 'siam-pool-villa',
    label: 'พูลวิลล่า / บริการ',
    badge: 'คำนวณราคาสด + ล็อกมัดจำ 50%',
    bullets: [
      'ลูกค้าเลือกวันธรรมดา/ศุกร์-อาทิตย์ จำนวนคืน-จำนวนคน ระบบคำนวณยอดรวมและมัดจำทันที',
      'โหลดเร็ว < 1 วินาที เหมาะวางบน Google Maps, Bio TikTok/IG และยิงแอด',
      'รองรับสลับ 2 ภาษา ไทย/อังกฤษ สำหรับรับลูกค้าต่างชาติ',
    ],
  },
] as const;

const AGENCY_FAQS = [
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

export function AgencyHome({ onNavigate }: AgencyHomeProps) {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [monthlySaaSFee, setMonthlySaaSFee] = useState(590);
  const [sandboxAmount, setSandboxAmount] = useState(1990);
  const [sandboxQr, setSandboxQr] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedLine, setCopiedLine] = useState(false);

  const handleCopyLineId = async () => {
    try {
      await navigator.clipboard.writeText(AGENCY_CONFIG.contactLineId);
      setCopiedLine(true);
      setTimeout(() => setCopiedLine(false), 1800);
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

  const yearlyCost = monthlySaaSFee * 12;
  const firstYearSavings = yearlyCost - 1990;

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
              <p className="mt-0.5 text-[11px] text-slate-500">เว็บหน้าร้านจบในคลิก • ไม่มีรายเดือน</p>
            </div>
          </div>

          <div className="hidden items-center gap-6 text-xs font-semibold text-slate-600 md:flex">
            <a href="#live-demos" className="hover:text-[#0B2923]">
              ทดลองเล่นเดโม
            </a>
            <a href="#roi-compare" className="hover:text-[#0B2923]">
              เทียบความคุ้มค่า
            </a>
            <a href="#pricing" className="hover:text-[#0B2923]">
              แพ็กเกจราคา
            </a>
            <a href="#faq" className="hover:text-[#0B2923]">
              คำถามที่พบบ่อย
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('#/invoice')}
              className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 lg:inline-flex"
              title="เครื่องมือออกใบเสนอราคา/ใบรับเงิน (Local)"
            >
              <FileText className="h-3.5 w-3.5" />
              ออกใบเสนอราคา
            </button>
            <a
              href="#pricing"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#047857]"
            >
              ขอตัวอย่างฟรี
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
              ทำตัวอย่างเว็บของร้านคุณให้ดูก่อนฟรี — ถูกใจค่อยจ่าย
            </div>

            <h1 className="mt-5 text-3xl leading-[1.18] font-bold tracking-tight text-[#0B2923] sm:text-5xl">
              เว็บหน้าร้าน เมนู QR &amp; จองคิวเข้า LINE{' '}
              <span className="text-[#059669]">จ่ายครั้งเดียวจบ ไม่มีรายเดือน</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              ออกแบบมาเพื่อ <strong>คาเฟ่ ร้านอาหาร คลินิก ร้านทำเล็บ พูลวิลล่า และ SME ไทย</strong>{' '}
              โหลดไวใน 1 วินาที วางบน Google Maps / Bio / ป้าย QR โต๊ะได้ทันที แถมเชื่อม{' '}
              <strong>Google Sheet ให้คุณแก้ราคาหรือกดสินค้าหมดเองจากมือถือฟรีตลอดชีพ</strong>
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#live-demos"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0B2923] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#134238]"
              >
                <Smartphone className="h-4 w-4 text-emerald-300" />
                กดทดลองเล่น 3 เว็บตัวอย่างจริง
              </a>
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
                {copiedLine ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-slate-500" />}
                {copiedLine ? 'คัดลอก LINE ID แล้ว!' : `LINE ID: ${AGENCY_CONFIG.contactLineId}`}
              </button>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-slate-100 pt-6">
              <div>
                <p className="font-display text-2xl font-bold text-[#0B2923]">0 ฿</p>
                <p className="text-xs text-slate-500">ค่าโฮสต์รายเดือนตลอดชีพ</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#059669]">24 ชม.</p>
                <p className="text-xs text-slate-500">ส่งงานพร้อมใช้งานจริง</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#D97706]">990 ฿</p>
                <p className="text-xs text-slate-500">เริ่มต้น จ่ายครั้งเดียวจบ</p>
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
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeShop && (
                <div className="mt-4 overflow-hidden rounded-2xl bg-white text-slate-900">
                  <div className="relative h-48 w-full sm:h-52">
                    <img
                      src={activeShop.heroImage}
                      alt={activeShop.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute right-4 bottom-3 left-4 text-white">
                      <span className="inline-block rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold">
                        {activeTab.badge}
                      </span>
                      <h2 className="font-serif-th mt-1 text-xl font-bold">{activeShop.name}</h2>
                      <p className="line-clamp-1 text-xs text-white/80">{activeShop.tagline}</p>
                    </div>
                  </div>

                  <div className="p-4">
                    <ul className="space-y-1.5">
                      {activeTab.bullets.map((b) => (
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
                        เปิดทดลองเล่นจริง
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate(`#/poster/${activeShop.slug}`)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
                      >
                        <Printer className="h-3.5 w-3.5 text-emerald-700" />
                        ดูป้าย QR ตั้งโต๊ะ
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
              เทียบให้เห็นชัดๆ: หยุดจ่ายค่ารายเดือนทุกปี
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              ระบบเมนูออนไลน์หรือเซลเพจรายเดือนทั่วไปคิด 300–1,500 บาท/เดือน ลองเลื่อนแถบดูว่าใน 1 ปีร้านคุณประหยัดเงินสดไปได้กี่บาท:
            </p>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>ค่าระบบรายเดือนเจ้าอื่น</span>
                <span className="font-display text-base font-bold text-slate-900">
                  {formatThb(monthlySaaSFee)} / เดือน
                </span>
              </div>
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
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-4">
                <p className="text-xs font-semibold text-rose-800">ระบบรายเดือน (รวม 1 ปี)</p>
                <p className="font-display mt-1 text-2xl font-bold text-rose-900">
                  {formatThb(yearlyCost)}
                </p>
                <p className="mt-1 text-[11px] text-rose-700">และต้องจ่ายต่อทุกปี หยุดจ่าย = เว็บปิด</p>
              </div>
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
                <p className="text-xs font-semibold text-emerald-800">PromptShop Pro (จ่ายครั้งเดียว)</p>
                <p className="font-display mt-1 text-2xl font-bold text-emerald-950">฿1,990</p>
                <p className="mt-1 text-[11px] font-semibold text-emerald-800">
                  ปีแรกประหยัดทันที {formatThb(Math.max(0, firstYearSavings))}!
                </p>
              </div>
            </div>
          </div>

          {/* Interactive PromptPay QR Sandbox */}
          <div className="rounded-3xl border border-slate-200 bg-[#0B2923] p-6 text-white shadow-sm lg:col-span-5 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-emerald-300 uppercase">
              <QrCode className="h-4 w-4" />
              Live PromptPay Engine
            </div>
            <h3 className="mt-1 text-xl font-bold">ทดสอบสร้าง QR พร้อมเพย์อัตโนมัติ</h3>
            <p className="mt-1.5 text-xs text-emerald-100/80">
              เมื่อลูกค้ากดสั่งซื้อหรือจองคิวบนเว็บ ระบบจะสร้าง QR EMVCo ตรงตามยอดออเดอร์ให้สแกนจ่ายเข้าบัญชีร้านคุณทันที ไม่มีหัก GP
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
                <p className="font-bold text-[#113566]">Thai QR Payment แท้</p>
                <p className="font-display mt-1 text-xl font-bold text-[#0B2923]">
                  {formatThb(sandboxAmount)}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">
                  เงินโอนตรงเข้าบัญชีร้าน 100% ไม่ผ่านคนกลาง ไม่มีค่าธรรมเนียมรายรายการ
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
              แก้ราคา เพิ่มเมนู กดสินค้าหมดเองได้จากมือถือใน 10 วินาที
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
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
            ].map((step) => {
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

      {/* Pricing Section */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.16em] text-[#059669] uppercase">
            One-Time Pricing
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[#0B2923]">
            แพ็กเกจโปร่งใส จ่ายครั้งเดียวจบ ไม่มีรายเดือน
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            ส่งข้อมูลร้านให้เราทำตัวอย่างดูก่อนฟรี ถูกใจแล้วค่อยมัดจำ 50% ผ่านพร้อมเพย์
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {AGENCY_CONFIG.packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative flex flex-col rounded-3xl border p-6 transition ${
                pkg.highlighted
                  ? 'border-[#059669] bg-[#0B2923] text-white shadow-xl'
                  : 'border-slate-200 bg-white text-[#0B2923] shadow-xs'
              }`}
            >
              {pkg.badge && (
                <span
                  className={`mb-3 inline-block w-fit rounded-full px-3 py-1 text-[11px] font-bold ${
                    pkg.highlighted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {pkg.badge}
                </span>
              )}

              <h3 className="text-lg font-bold">{pkg.name}</h3>
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  pkg.highlighted ? 'text-emerald-100/80' : 'text-slate-500'
                }`}
              >
                {pkg.subtitle}
              </p>

              <div className="mt-5 flex items-baseline gap-2 border-y border-current/10 py-4">
                <span className="font-display text-4xl font-bold">{formatThb(pkg.priceThb)}</span>
                <span
                  className={`text-xs ${pkg.highlighted ? 'text-emerald-200' : 'text-slate-500'}`}
                >
                  ครั้งเดียวจบ • {pkg.turnaround}
                </span>
              </div>

              <ul className="mt-5 flex-1 space-y-2.5">
                {pkg.features.map((feat) => (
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
                href={AGENCY_CONFIG.contactLineUrl}
                target="_blank"
                rel="noreferrer"
                className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold transition ${
                  pkg.highlighted
                    ? 'bg-emerald-500 text-white hover:bg-emerald-400'
                    : 'bg-[#0B2923] text-white hover:bg-[#059669]'
                }`}
              >
                ทักขอตัวอย่างฟรี ({formatThb(pkg.priceThb)})
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-[#0B2923]">คำถามที่เจ้าของร้านถามบ่อย</h2>
        <div className="mt-6 space-y-3">
          {AGENCY_FAQS.map((faq, idx) => {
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

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <p className="font-semibold text-[#0B2923]">
          {AGENCY_CONFIG.brandName} ({AGENCY_CONFIG.brandNameTh})
        </p>
        <p className="mt-1">เว็บหน้าร้าน เมนู QR และระบบจองคิวเข้า LINE สำหรับธุรกิจไทย • จ่ายครั้งเดียว ไม่มีรายเดือน</p>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-3 font-semibold text-emerald-800">
          <span>
            LINE ID:{' '}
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
    </div>
  );
}
