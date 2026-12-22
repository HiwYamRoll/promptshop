import { useEffect, useState } from 'react';
import { ArrowLeft, Printer, QrCode, ShieldCheck } from 'lucide-react';
import { AGENCY_CONFIG } from '../config/agency';
import { formatThb } from '../lib/line-order';
import { generatePromptPayQrDataUrl, maskPromptPayTarget } from '../lib/promptpay';

interface InvoiceGeneratorProps {
  onNavigate: (hash: string) => void;
}

const SELLER_STORAGE_KEY = 'promptshop_local_seller_profile';

export function InvoiceGenerator({ onNavigate }: InvoiceGeneratorProps) {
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

  const [clientName, setClientName] = useState('ร้านตัวอย่าง (ระบุชื่อร้านลูกค้า)');
  const [packageId, setPackageId] = useState<'lite' | 'pro' | 'business'>('pro');
  const [paymentMode, setPaymentMode] = useState<'deposit50' | 'full100'>('deposit50');
  const [extraNote, setExtraNote] = useState('ส่งงานภายใน 24–48 ชม. หลังรับข้อมูลร้านและมัดจำ โฮสต์ฟรีไม่มีรายเดือน');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrError, setQrError] = useState('');

  const selectedPkg =
    AGENCY_CONFIG.packages.find((p) => p.id === packageId) ?? AGENCY_CONFIG.packages[1];

  const totalAmount = selectedPkg.priceThb;
  const dueNow = paymentMode === 'deposit50' ? Math.round(totalAmount / 2) : totalAmount;

  useEffect(() => {
    try {
      localStorage.setItem(
        SELLER_STORAGE_KEY,
        JSON.stringify({ sellerName, sellerAccountName, promptPayId }),
      );
    } catch {
      // ignore
    }
  }, [sellerName, sellerAccountName, promptPayId]);

  useEffect(() => {
    if (!promptPayId.trim()) {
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
          setQrError(err instanceof Error ? err.message : 'หมายเลขพร้อมเพย์ไม่ถูกต้อง');
        }
      });
    return () => {
      active = false;
    };
  }, [promptPayId, dueNow]);

  const todayFormatted = new Date().toLocaleDateString('th-TH', {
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
            onClick={() => onNavigate('#/')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับหน้าหลัก
          </button>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-medium text-amber-800">
              บันทึกเลขพร้อมเพย์เฉพาะในเครื่องคุณ (LocalStorage) ไม่ขึ้น GitHub
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B2923] px-4 py-2 text-xs font-bold text-white hover:bg-[#059669]"
            >
              <Printer className="h-4 w-4" />
              บันทึกเป็น PDF / พิมพ์
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">ประเภทเอกสาร</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as 'quotation' | 'receipt')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="quotation">ใบเสนอราคา / เรียกเก็บมัดจำ</option>
              <option value="receipt">ใบเสร็จรับเงิน</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">เลขที่เอกสาร</label>
            <input
              type="text"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">ชื่อลูกค้า / ชื่อร้าน</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">แพ็กเกจ</label>
            <select
              value={packageId}
              onChange={(e) => setPackageId(e.target.value as 'lite' | 'pro' | 'business')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              {AGENCY_CONFIG.packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatThb(p.priceThb)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">งวดการชำระ</label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as 'deposit50' | 'full100')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="deposit50">มัดจำ 50% ({formatThb(Math.round(totalAmount / 2))})</option>
              <option value="full100">ชำระเต็มจำนวน 100% ({formatThb(totalAmount)})</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              เบอร์พร้อมเพย์ผู้รับเงิน (Local เท่านั้น)
            </label>
            <input
              type="text"
              value={promptPayId}
              onChange={(e) => setPromptPayId(e.target.value)}
              placeholder="เช่น 0812345678"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">ชื่อผู้ให้บริการ</label>
            <input
              type="text"
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">ชื่อบัญชีรับโอน</label>
            <input
              type="text"
              value={sellerAccountName}
              onChange={(e) => setSellerAccountName(e.target.value)}
              placeholder="ชื่อ-นามสกุล บัญชีธนาคาร"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">หมายเหตุ</label>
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
              บริการออกแบบเว็บไซต์หน้าร้าน เมนูดิจิทัล &amp; ระบบสั่งซื้อ/จองคิวผ่าน LINE
            </p>
          </div>
          <div className="text-right">
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              {docType === 'quotation' ? 'ใบเสนอราคา / Quotation' : 'ใบเสร็จรับเงิน / Receipt'}
            </span>
            <p className="mt-2 font-mono text-xs font-semibold text-slate-700">เลขที่: {docNumber}</p>
            <p className="text-xs text-slate-500">วันที่: {todayFormatted}</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-xs">
          <p className="font-semibold text-slate-500">เรียน / ลูกค้า:</p>
          <p className="mt-1 text-base font-bold text-slate-900">{clientName}</p>
        </div>

        <table className="mt-6 w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-3 font-semibold">รายการบริการ</th>
              <th className="py-3 text-right font-semibold">ราคา (บาท)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-4 pr-4">
                <p className="text-sm font-bold text-slate-900">{selectedPkg.name}</p>
                <ul className="mt-2 space-y-1 text-slate-600">
                  {selectedPkg.features.map((f) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
              </td>
              <td className="py-4 text-right align-top font-display text-base font-bold text-slate-900">
                {formatThb(totalAmount)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-6 grid items-center gap-6 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <div className="rounded-2xl border border-slate-200 p-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>มูลค่าบริการรวม</span>
                <span className="font-display font-semibold">{formatThb(totalAmount)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-sm font-bold text-[#0B2923]">
                <span>
                  {docType === 'receipt'
                    ? 'ยอดที่รับชำระแล้ว'
                    : paymentMode === 'deposit50'
                      ? 'ยอดมัดจำที่ต้องชำระรอบนี้ (50%)'
                      : 'ยอดรวมที่ต้องชำระทั้งหมด'}
                </span>
                <span className="font-display text-lg text-[#059669]">{formatThb(dueNow)}</span>
              </div>
              {paymentMode === 'deposit50' && docType === 'quotation' && (
                <p className="mt-1 text-[11px] text-slate-500">
                  คงเหลือชำระวันส่งมอบงาน: {formatThb(totalAmount - dueNow)}
                </p>
              )}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              <strong>หมายเหตุ:</strong> {extraNote}
            </p>
          </div>

          <div className="sm:col-span-5">
            {docType === 'quotation' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                <p className="inline-flex items-center gap-1 text-xs font-bold text-[#113566]">
                  <QrCode className="h-3.5 w-3.5" />
                  สแกนพร้อมเพย์ยอด {formatThb(dueNow)}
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
                      พร้อมเพย์: {maskPromptPayTarget(promptPayId)}
                    </p>
                  </>
                ) : qrError ? (
                  <p className="mt-3 text-xs text-rose-600">{qrError}</p>
                ) : (
                  <p className="mt-3 text-xs text-slate-400">
                    กรอกเบอร์พร้อมเพย์ด้านบนเพื่อฝัง QR ลงใบเสนอราคาอัตโนมัติ
                  </p>
                )}
              </div>
            )}

            {docType === 'receipt' && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-900">
                <ShieldCheck className="mx-auto h-8 w-8 text-emerald-600" />
                <p className="mt-2 text-sm font-bold">ชำระเงินเรียบร้อยแล้ว</p>
                <p className="mt-1 text-xs">ขอบคุณที่ไว้วางใจ {sellerName}</p>
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
