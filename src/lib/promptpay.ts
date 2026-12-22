import QRCode from 'qrcode';

/**
 * Generates EMVCo Thailand PromptPay QR payload string.
 * Supports:
 * - 10-digit Thai mobile number (e.g. 0812345678 or 081-234-5678) -> subtag 01 (0066 + 9 digits)
 * - 13-digit Thai National ID / Tax ID -> subtag 02
 * - 15-digit e-Wallet ID -> subtag 03
 */

function formatTlv(tag: string, value: string): string {
  const length = value.length.toString().padStart(2, '0');
  return `${tag}${length}${value}`;
}

export function sanitizePromptPayTarget(input: string): string {
  return input.replace(/\D/g, '');
}

export function formatPromptPayAccount(rawTarget: string): { subtag: '01' | '02' | '03'; value: string } {
  const digits = sanitizePromptPayTarget(rawTarget);

  if (digits.length === 15) {
    return { subtag: '03', value: digits };
  }

  if (digits.length === 13) {
    return { subtag: '02', value: digits };
  }

  // Thai mobile number: 0XXXXXXXXX (10 digits) or 66XXXXXXXXX (11 digits)
  if (digits.length === 10 && digits.startsWith('0')) {
    return { subtag: '01', value: `0066${digits.slice(1)}` };
  }

  if (digits.length === 11 && digits.startsWith('66')) {
    return { subtag: '01', value: `00${digits}` };
  }

  throw new Error(
    'รูปแบบหมายเลขพร้อมเพย์ไม่ถูกต้อง กรุณาระบุเบอร์มือถือ 10 หลัก เลขบัตรประชาชน/ผู้เสียภาษี 13 หลัก หรือ e-Wallet 15 หลัก',
  );
}

/**
 * Standard CRC-16/CCITT-FALSE (polynomial 0x1021, initial 0xFFFF)
 */
export function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= (payload.charCodeAt(i) & 0xff) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function buildPromptPayPayload(target: string, amount?: number): string {
  const account = formatPromptPayAccount(target);
  const hasAmount = typeof amount === 'number' && Number.isFinite(amount) && amount > 0;

  if (typeof amount === 'number' && (!Number.isFinite(amount) || amount < 0)) {
    throw new Error('จำนวนเงินต้องมากกว่าหรือเท่ากับ 0');
  }

  const merchantAccountInfo = [
    formatTlv('00', 'A000000677010111'),
    formatTlv(account.subtag, account.value),
  ].join('');

  const fields = [
    formatTlv('00', '01'), // Payload Format Indicator
    formatTlv('01', hasAmount ? '12' : '11'), // 11 = Static, 12 = Dynamic
    formatTlv('29', merchantAccountInfo), // Merchant Account Info (PromptPay)
    formatTlv('53', '764'), // Currency Code (THB)
  ];

  if (hasAmount) {
    fields.push(formatTlv('54', amount.toFixed(2)));
  }

  fields.push(formatTlv('58', 'TH')); // Country Code

  const payloadWithoutCrc = `${fields.join('')}6304`;
  const crc = computeCrc16Ccitt(payloadWithoutCrc);
  return `${payloadWithoutCrc}${crc}`;
}

export async function generatePromptPayQrDataUrl(
  target: string,
  amount?: number,
  options?: { width?: number; darkColor?: string; lightColor?: string },
): Promise<{ payload: string; dataUrl: string }> {
  const payload = buildPromptPayPayload(target, amount);
  const dataUrl = await QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: options?.width ?? 320,
    color: {
      dark: options?.darkColor ?? '#111827',
      light: options?.lightColor ?? '#FFFFFF',
    },
  });
  return { payload, dataUrl };
}

export async function generateUrlQrDataUrl(
  url: string,
  options?: { width?: number; darkColor?: string; lightColor?: string },
): Promise<string> {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: options?.width ?? 420,
    color: {
      dark: options?.darkColor ?? '#111827',
      light: options?.lightColor ?? '#FFFFFF',
    },
  });
}

export function maskPromptPayTarget(rawTarget: string): string {
  const digits = sanitizePromptPayTarget(rawTarget);
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-XXX-${digits.slice(6)}`;
  }
  if (digits.length === 13) {
    return `${digits.slice(0, 1)}-XXXX-XXXXX-${digits.slice(10, 12)}-${digits.slice(12)}`;
  }
  return rawTarget;
}
