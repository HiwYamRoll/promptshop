import { useEffect, useState } from 'react';
import { ArrowLeft, Globe, Printer, QrCode, ShieldCheck } from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import { formatMoney } from '../lib/line-order';
import type { CurrencyCode } from '../lib/site-schema';
import { generatePromptPayQrDataUrl, maskPromptPayTarget } from '../lib/promptpay';

interface InvoiceGeneratorProps {
  onNavigate: (hash: string) => void;
}

const SELLER_STORAGE_KEY = 'promptshop_local_seller_profile';

export function InvoiceGenerator({ onNavigate }: InvoiceGeneratorProps) {
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const isEn = lang === 'en';
  const [currency, setCurrency] = useState<CurrencyCode>('THB');
  const [docType, setDocType] = useState<'quotation' | 'receipt'>('quotation');
  const [docNumber, setDocNumber] = useState(() => {
    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    return `PS-${ymd}-01`;
  });
  const [sellerName, setSellerName] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SELLER_STORAGE_KEY) || '{}');
      return saved.sellerName || AGENCY_CONFIG.brandName;
    } catch {
      return AGENCY_CONFIG.brandName;
    }
  });
  const [sellerAccountName, setSellerAccountName] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SELLER_STORAGE_KEY) || '{}');
      return saved.sellerAccountName || '';
    } catch {
      return '';
    }
  });
  const [promptPayId, setPromptPayId] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SELLER_STORAGE_KEY) || '{}');
      return saved.promptPayId || '';
    } catch {
      return '';
    }
  });
  const [intlPaymentNote, setIntlPaymentNote] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SELLER_STORAGE_KEY) || '{}');
      return saved.intlPaymentNote || '';
    } catch {
      return '';
    }
  });

  const [clientName, setClientName] = useState('ร้านตัวอย่าง (ระบุชื่อร้านลูกค้า)');
  const [packageId, setPackageId] = useState<'lite' | 'pro' | 'business'>('pro');
  const [customPrice, setCustomPrice] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<'deposit50' | 'full100'>('deposit50');
  const [extraNote, setExtraNote] = useState(
    'ส่งงานภายใน 24–48 ชม. หลังรับข้อมูลร้านและมัดจำ โฮสต์ฟรีไม่มีรายเดือน',
  );
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrError, setQrError] = useState('');

  const selectedPkg =
    AGENCY_CONFIG.packages.find((p) => p.id === packageId) ?? AGENCY_CONFIG.packages[1];

  const defaultPkgPrice = currency === 'THB' ? selectedPkg.priceThb : selectedPkg.priceUsd;
  const parsedCustom = Number(customPrice);
  const totalAmount = customPrice.trim() && parsedCustom > 0 ? parsedCustom : defaultPkgPrice;
  const dueNow = paymentMode === 'deposit50' ? Math.round(totalAmount / 2) : totalAmount;

  const switchLang = (next: 'th' | 'en') => {
    setLang(next);
    if (next === 'en') {
      if (clientName.startsWith('ร้านตัวอย่าง')) setClientName('Client Business Name');
      if (extraNote.includes('ส่งงานภายใน')) {
        setExtraNote(
          'Delivery within 24–48 hours upon receiving brand assets and deposit. $0/month lifetime static cloud hosting.',
        );
      }
    } else {
      if (clientName === 'Client Business Name') setClientName('ร้านตัวอย่าง (ระบุชื่อร้านลูกค้า)');
      if (extraNote.startsWith('Delivery within')) {
        setExtraNote('ส่งงานภายใน 24–48 ชม. หลังรับข้อมูลร้านและมัดจำ โฮสต์ฟรีไม่มีรายเดือน');
      }
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        SELLER_STORAGE_KEY,
        JSON.stringify({ sellerName, sellerAccountName, promptPayId, intlPaymentNote }),
      );
    } catch {
      // ignore
    }
  }, [sellerName, sellerAccountName, promptPayId, intlPaymentNote]);

  useEffect(() => {
    if (currency !== 'THB' || !promptPayId.trim()) {
      setQrDataUrl('');
      setQrError('');
      return;
    }
    let active = true;
    setQrError('');
    generatePromptPayQrDataUrl(promptPayId, dueNow, { width: 220 })
      .then((res) => {
        if (active) setQrDataUrl(res.dataUrl);
      })
      .catch((err) => {
        if (active) {
          setQrDataUrl('');
          setQrError(
            err instanceof Error
              ? err.message
              : isEn
                ? 'Invalid PromptPay ID'
                : 'หมายเลขพร้อมเพย์ไม่ถูกต้อง',
          );
        }
      });
    return () => {
      active = false;
    };
  }, [currency, promptPayId, dueNow, isEn]);

  const todayFormatted = new Date().toLocaleDateString(isEn ? 'en-US' : 'th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900">
      {/* Editor Controls (No Print) */}
      <div className="no-print mx-auto mb-6 max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate(isEn ? '#/en' : '#/')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEn ? 'Back to Home' : 'กลับหน้าหลัก'}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => switchLang(isEn ? 'th' : 'en')}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0B2923]"
            >
              <Globe className="h-3.5 w-3.5 text-[#059669]" />
              {isEn ? 'ภาษาไทย' : 'EN / Global Invoice'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B2923] px-4 py-2 text-xs font-bold text-white hover:bg-[#059669]"
            >
              <Printer className="h-4 w-4" />
              {isEn ? 'Save PDF / Print' : 'บันทึกเป็น PDF / พิมพ์'}
            </button>
          </div>
        </div>

        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-800">
          {isEn
            ? 'Privacy: Your PromptPay / Wise / PayPal payment details are saved strictly in local browser storage and never uploaded to GitHub.'
            : 'ความเป็นส่วนตัว: ข้อมูล PromptPay / Wise / PayPal จะถูกบันทึกไว้เฉพาะในเครื่องคุณ (LocalStorage) ไม่ขึ้น GitHub'}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Document Type' : 'ประเภทเอกสาร'}
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as 'quotation' | 'receipt')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="quotation">
                {isEn ? 'Quotation / Deposit Invoice' : 'ใบเสนอราคา / เรียกเก็บมัดจำ'}
              </option>
              <option value="receipt">{isEn ? 'Official Receipt (Paid)' : 'ใบเสร็จรับเงิน'}</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Currency' : 'สกุลเงิน'}
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="THB">THB (฿ — PromptPay)</option>
              <option value="USD">USD ($ — Wise / PayPal)</option>
              <option value="EUR">EUR (€ — Wise / PayPal)</option>
              <option value="SGD">SGD (S$ — Wise / PayPal)</option>
              <option value="AUD">AUD (A$ — Wise / PayPal)</option>
              <option value="GBP">GBP (£ — Wise / PayPal)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Invoice No.' : 'เลขที่เอกสาร'}
            </label>
            <input
              type="text"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Client / Business Name' : 'ชื่อลูกค้า / ชื่อร้าน'}
            </label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Package' : 'แพ็กเกจ'}
            </label>
            <select
              value={packageId}
              onChange={(e) => setPackageId(e.target.value as 'lite' | 'pro' | 'business')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              {AGENCY_CONFIG.packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {isEn ? p.nameEn : p.name} (
                  {formatMoney(currency === 'THB' ? p.priceThb : p.priceUsd, currency)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Custom Price Override (optional)' : 'กำหนดราคาเอง (ไม่บังคับ)'}
            </label>
            <input
              type="number"
              min={0}
              value={customPrice}
              onChange={(e) => setCustomPrice(e.target.value)}
              placeholder={String(defaultPkgPrice)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Payment Milestone' : 'งวดการชำระ'}
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as 'deposit50' | 'full100')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="deposit50">
                {isEn ? '50% Deposit' : 'มัดจำ 50%'} (
                {formatMoney(Math.round(totalAmount / 2), currency)})
              </option>
              <option value="full100">
                {isEn ? '100% Full Payment' : 'ชำระเต็มจำนวน 100%'} (
                {formatMoney(totalAmount, currency)})
              </option>
            </select>
          </div>

          {currency === 'THB' ? (
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                {isEn ? 'Thai PromptPay ID (Local only)' : 'เบอร์พร้อมเพย์ผู้รับเงิน (Local เท่านั้น)'}
              </label>
              <input
                type="text"
                value={promptPayId}
                onChange={(e) => setPromptPayId(e.target.value)}
                placeholder="0812345678"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Wise / PayPal / Bank Link (Local only)
              </label>
              <input
                type="text"
                value={intlPaymentNote}
                onChange={(e) => setIntlPaymentNote(e.target.value)}
                placeholder="wise.com/pay/... or PayPal email"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Recipient / Account Name' : 'ชื่อบัญชีรับโอน'}
            </label>
            <input
              type="text"
              value={sellerAccountName}
              onChange={(e) => setSellerAccountName(e.target.value)}
              placeholder={isEn ? 'Beneficiary Full Name' : 'ชื่อ-นามสกุล บัญชีธนาคาร'}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Provider Name' : 'ชื่อผู้ให้บริการ'}
            </label>
            <input
              type="text"
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {isEn ? 'Terms / Notes' : 'หมายเหตุ'}
            </label>
            <input
              type="text"
              value={extraNote}
              onChange={(e) => setExtraNote(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Printable A4 Invoice Document */}
      <article className="print-sheet mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-lg sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="font-display text-xl font-bold text-[#0B2923]">{sellerName}</p>
            <p className="mt-1 text-xs text-slate-500">
              {isEn
                ? 'Mobile Storefronts, Smart QR Menus & Direct WhatsApp/LINE Booking • $0/mo Hosting'
                : 'บริการออกแบบเว็บไซต์หน้าร้าน เมนูดิจิทัล & ระบบสั่งซื้อ/จองคิวผ่าน LINE'}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Email: {AGENCY_CONFIG.contactEmail} • LINE: {AGENCY_CONFIG.contactLineId}
            </p>
          </div>
          <div className="text-right">
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              {docType === 'quotation'
                ? isEn
                  ? 'QUOTATION / INVOICE'
                  : 'ใบเสนอราคา / Quotation'
                : isEn
                  ? 'OFFICIAL RECEIPT'
                  : 'ใบเสร็จรับเงิน / Receipt'}
            </span>
            <p className="mt-2 font-mono text-xs font-semibold text-slate-700">
              {isEn ? 'No:' : 'เลขที่:'} {docNumber}
            </p>
            <p className="text-xs text-slate-500">
              {isEn ? 'Date:' : 'วันที่:'} {todayFormatted}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-xs">
          <p className="font-semibold text-slate-500">{isEn ? 'Bill To:' : 'เรียน / ลูกค้า:'}</p>
          <p className="mt-1 text-base font-bold text-slate-900">{clientName}</p>
        </div>

        <table className="mt-6 w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-3 font-semibold">{isEn ? 'Service Description' : 'รายการบริการ'}</th>
              <th className="py-3 text-right font-semibold">
                {isEn ? `Amount (${currency})` : `ราคา (${currency})`}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-4 pr-4">
                <p className="text-sm font-bold text-slate-900">
                  {isEn ? selectedPkg.nameEn : selectedPkg.name}
                </p>
                <ul className="mt-2 space-y-1 text-slate-600">
                  {(isEn ? selectedPkg.featuresEn : selectedPkg.features).map((f) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
              </td>
              <td className="py-4 text-right align-top font-display text-base font-bold text-slate-900">
                {formatMoney(totalAmount, currency)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-6 grid items-center gap-6 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <div className="rounded-2xl border border-slate-200 p-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>{isEn ? 'Total Service Value' : 'มูลค่าบริการรวม'}</span>
                <span className="font-display font-semibold">
                  {formatMoney(totalAmount, currency)}
                </span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-sm font-bold text-[#0B2923]">
                <span>
                  {docType === 'receipt'
                    ? isEn
                      ? 'Total Paid'
                      : 'ยอดที่รับชำระแล้ว'
                    : paymentMode === 'deposit50'
                      ? isEn
                        ? '50% Deposit Due Now'
                        : 'ยอดมัดจำที่ต้องชำระรอบนี้ (50%)'
                      : isEn
                        ? 'Total Due Now'
                        : 'ยอดรวมที่ต้องชำระทั้งหมด'}
                </span>
                <span className="font-display text-lg text-[#059669]">
                  {formatMoney(dueNow, currency)}
                </span>
              </div>
              {paymentMode === 'deposit50' && docType === 'quotation' && (
                <p className="mt-1 text-[11px] text-slate-500">
                  {isEn ? 'Remaining 50% upon final approval:' : 'คงเหลือชำระวันส่งมอบงาน:'}{' '}
                  {formatMoney(totalAmount - dueNow, currency)}
                </p>
              )}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              <strong>{isEn ? 'Notes:' : 'หมายเหตุ:'}</strong> {extraNote}
            </p>
          </div>

          <div className="sm:col-span-5">
            {docType === 'quotation' && currency === 'THB' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                <p className="inline-flex items-center gap-1 text-xs font-bold text-[#113566]">
                  <QrCode className="h-3.5 w-3.5" />
                  {isEn
                    ? `Scan PromptPay (${formatMoney(dueNow, 'THB')})`
                    : `สแกนพร้อมเพย์ยอด ${formatMoney(dueNow, 'THB')}`}
                </p>

                {qrDataUrl ? (
                  <>
                    <img
                      src={qrDataUrl}
                      alt="PromptPay Invoice QR"
                      className="mx-auto mt-2 h-36 w-36 rounded-xl bg-white p-1.5"
                    />
                    {sellerAccountName && (
                      <p className="mt-2 text-xs font-bold text-slate-800">{sellerAccountName}</p>
                    )}
                    <p className="text-[11px] text-slate-500">
                      PromptPay: {maskPromptPayTarget(promptPayId)}
                    </p>
                  </>
                ) : qrError ? (
                  <p className="mt-3 text-xs text-rose-600">{qrError}</p>
                ) : (
                  <p className="mt-3 text-xs text-slate-400">
                    {isEn
                      ? 'Enter your PromptPay ID above to auto-embed QR.'
                      : 'กรอกเบอร์พร้อมเพย์ด้านบนเพื่อฝัง QR ลงใบเสนอราคาอัตโนมัติ'}
                  </p>
                )}
              </div>
            )}

            {docType === 'quotation' && currency !== 'THB' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs">
                <p className="font-bold text-[#0B2923]">International Payment ({currency})</p>
                <p className="mt-1 text-slate-600">
                  Amount Due: <strong>{formatMoney(dueNow, currency)}</strong>
                </p>
                {sellerAccountName && (
                  <p className="mt-1 text-slate-700">Beneficiary: {sellerAccountName}</p>
                )}
                <p className="mt-2 break-words rounded-lg bg-white p-2 font-mono text-[11px] text-slate-700">
                  {intlPaymentNote ||
                    'Wise / PayPal payment link will be sent in reply (or enter above).'}
                </p>
              </div>
            )}

            {docType === 'receipt' && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-900">
                <ShieldCheck className="mx-auto h-8 w-8 text-emerald-600" />
                <p className="mt-2 text-sm font-bold">
                  {isEn ? 'PAID IN FULL' : 'ชำระเงินเรียบร้อยแล้ว'}
                </p>
                <p className="mt-1 text-xs">
                  {isEn ? `Thank you for choosing ${sellerName}` : `ขอบคุณที่ไว้วางใจ ${sellerName}`}
                </p>
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
