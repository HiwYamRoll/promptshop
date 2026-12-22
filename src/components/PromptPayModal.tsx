import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, QrCode, ShieldCheck, X } from 'lucide-react';
import { generatePromptPayQrDataUrl, maskPromptPayTarget } from '../lib/promptpay';
import { formatThb } from '../lib/line-order';

interface PromptPayModalProps {
  open: boolean;
  onClose: () => void;
  target: string;
  accountName?: string;
  amount: number;
  title?: string;
  lineOrderUrl?: string;
  onCopyOrderText?: () => void;
  copiedOrder?: boolean;
  isPreviewDemo?: boolean;
}

export function PromptPayModal({
  open,
  onClose,
  target,
  accountName,
  amount,
  title = 'สแกนจ่ายผ่านพร้อมเพย์',
  lineOrderUrl,
  onCopyOrderText,
  copiedOrder,
  isPreviewDemo,
}: PromptPayModalProps) {
  const [qrUrl, setQrUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setError('');
    generatePromptPayQrDataUrl(target, amount > 0 ? amount : undefined, { width: 320 })
      .then((res) => {
        if (active) setQrUrl(res.dataUrl);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'ไม่สามารถสร้าง QR ได้');
      });
    return () => {
      active = false;
    };
  }, [open, target, amount]);

  if (!open) return null;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(target.replace(/\D/g, ''));
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white text-stone-900 shadow-2xl">
        <div className="flex items-center justify-between bg-[#113566] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <QrCode className="h-5 w-5 text-sky-300" />
            <div>
              <p className="text-sm font-semibold tracking-wide">{title}</p>
              <p className="text-xs text-sky-200">Thai QR Payment • EMVCo Standard</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 text-center">
          {isPreviewDemo && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-left text-xs text-amber-900">
              <strong>โหมดตัวอย่างเดโม:</strong> QR นี้สร้างด้วยหมายเลขทดสอบ เมื่อเปิดใช้งานจริงจะเปลี่ยนเป็นบัญชีพร้อมเพย์ของร้านคุณโดยตรง
            </div>
          )}

          {amount > 0 && (
            <div className="mb-3">
              <p className="text-xs font-medium text-stone-500">ยอดที่ต้องชำระ</p>
              <p className="font-display text-3xl font-bold text-stone-900">{formatThb(amount)}</p>
            </div>
          )}

          {error ? (
            <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</div>
          ) : qrUrl ? (
            <div className="mx-auto inline-block rounded-2xl border border-stone-200 bg-white p-3 shadow-xs">
              <img src={qrUrl} alt="PromptPay QR Code" className="h-56 w-56 object-contain" />
            </div>
          ) : (
            <div className="mx-auto flex h-56 w-56 items-center justify-center rounded-2xl bg-stone-100 text-sm text-stone-500">
              กำลังสร้าง QR พร้อมเพย์...
            </div>
          )}

          <div className="mt-4 rounded-2xl bg-stone-50 px-4 py-3 text-left text-xs text-stone-700">
            {accountName && (
              <p className="font-semibold text-stone-900">ชื่อบัญชี: {accountName}</p>
            )}
            <div className="mt-1 flex items-center justify-between gap-2">
              <span>พร้อมเพย์: {maskPromptPayTarget(target)}</span>
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
              >
                {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId ? 'คัดลอกแล้ว' : 'คัดลอกเลข'}
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-50/70 px-3 py-2 text-left text-[11px] text-emerald-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>กรุณาตรวจสอบชื่อบัญชีปลายทางบนแอปธนาคารก่อนยืนยันโอน แล้วส่งสลิปพร้อมออเดอร์เข้า LINE ร้านได้เลยครับ</span>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            {lineOrderUrl && (
              <a
                href={lineOrderUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#06C755] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#05b34c]"
              >
                ส่งออเดอร์ & แนบสลิปทาง LINE ร้าน
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {onCopyOrderText && (
              <button
                type="button"
                onClick={onCopyOrderText}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
              >
                {copiedOrder ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copiedOrder ? 'คัดลอกข้อความออเดอร์แล้ว' : 'คัดลอกข้อความสรุปออเดอร์'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
