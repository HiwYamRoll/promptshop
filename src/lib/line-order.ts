import type { CurrencyCode } from './site-schema';

export interface CartOrderLine {
  name: string;
  quantity: number;
  unitPrice: number;
  selectedOptions?: string[];
}

export interface CafeOrderSummaryInput {
  shopName: string;
  lines: CartOrderLine[];
  orderType: 'dine-in' | 'pickup' | 'delivery';
  tableOrAddress?: string;
  customerName?: string;
  customerPhone?: string;
  note?: string;
  lang?: 'th' | 'en';
  currency?: CurrencyCode;
}

export interface BookingMessageInput {
  shopName: string;
  serviceName: string;
  price: number;
  durationMinutes?: number;
  date: string;
  timeSlot: string;
  customerName: string;
  customerPhone: string;
  note?: string;
  lang?: 'th' | 'en';
  currency?: CurrencyCode;
}

export interface SaleInquiryInput {
  shopName: string;
  packageName: string;
  dayType: 'weekday' | 'weekend';
  guests: number;
  nights: number;
  checkInDate?: string;
  totalThb: number;
  depositThb: number;
  customerName?: string;
  customerPhone?: string;
  note?: string;
  lang?: 'th' | 'en';
  currency?: CurrencyCode;
  unitLabel?: string;
}

const CURRENCY_PREFIX: Record<CurrencyCode, string> = {
  THB: '฿',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AUD: 'A$',
  SGD: 'S$',
};

export function formatMoney(amount: number, currency: CurrencyCode = 'THB'): string {
  const prefix = CURRENCY_PREFIX[currency] ?? '฿';
  const rounded = Math.round(amount);
  const locale = currency === 'THB' ? 'th-TH' : 'en-US';
  return `${prefix}${rounded.toLocaleString(locale)}`;
}

export function formatThb(amount: number): string {
  return formatMoney(amount, 'THB');
}

export function formatCafeOrderMessage(input: CafeOrderSummaryInput): string {
  const lang = input.lang ?? 'th';
  const currency = input.currency ?? 'THB';
  const subtotal = input.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

  const itemLines = input.lines.map((line, index) => {
    const optStr =
      line.selectedOptions && line.selectedOptions.length > 0
        ? ` (${line.selectedOptions.join(', ')})`
        : '';
    return `${index + 1}. ${line.name}${optStr} x${line.quantity} = ${formatMoney(line.unitPrice * line.quantity, currency)}`;
  });

  if (lang === 'en') {
    const typeLabelEn: Record<CafeOrderSummaryInput['orderType'], string> = {
      'dine-in': 'Dine-In',
      pickup: 'Pickup',
      delivery: 'Delivery',
    };
    return [
      `New Order — ${input.shopName}`,
      `Type: ${typeLabelEn[input.orderType]}`,
      ...(input.tableOrAddress ? [`Table / Address: ${input.tableOrAddress}`] : []),
      ...(input.customerName ? [`Name: ${input.customerName}`] : []),
      ...(input.customerPhone ? [`Phone: ${input.customerPhone}`] : []),
      '----------------',
      ...itemLines,
      '----------------',
      `Total: ${formatMoney(subtotal, currency)}`,
      ...(input.note ? [`Note: ${input.note}`] : []),
      'Please confirm my order. Thank you!',
    ].join('\n');
  }

  const typeLabelMap: Record<CafeOrderSummaryInput['orderType'], string> = {
    'dine-in': 'ทานที่ร้าน',
    pickup: 'รับเองที่ร้าน',
    delivery: 'จัดส่ง',
  };

  const parts = [
    `ออเดอร์ใหม่ — ${input.shopName}`,
    `ประเภท: ${typeLabelMap[input.orderType]}`,
    ...(input.tableOrAddress ? [`เลขโต๊ะ/ที่อยู่: ${input.tableOrAddress}`] : []),
    ...(input.customerName ? [`ชื่อผู้สั่ง: ${input.customerName}`] : []),
    ...(input.customerPhone ? [`เบอร์ติดต่อ: ${input.customerPhone}`] : []),
    '----------------',
    ...itemLines,
    '----------------',
    `ยอดรวมทั้งหมด: ${formatMoney(subtotal, currency)}`,
    ...(input.note ? [`หมายเหตุ: ${input.note}`] : []),
    'กรุณายืนยันออเดอร์ให้ด้วยนะครับ/คะ',
  ];

  return parts.join('\n');
}

export function formatBookingMessage(input: BookingMessageInput): string {
  const lang = input.lang ?? 'th';
  const currency = input.currency ?? 'THB';

  if (lang === 'en') {
    const durationLine = input.durationMinutes ? ` (${input.durationMinutes} min)` : '';
    return [
      `Booking Request — ${input.shopName}`,
      `Service: ${input.serviceName}${durationLine}`,
      `Estimated Price: ${formatMoney(input.price, currency)}`,
      `Preferred Date: ${input.date}`,
      `Time Slot: ${input.timeSlot}`,
      `Name: ${input.customerName || '-'}`,
      `Phone / Contact: ${input.customerPhone || '-'}`,
      ...(input.note ? [`Notes: ${input.note}`] : []),
      'Could you please confirm availability? Thank you!',
    ].join('\n');
  }

  const durationLine = input.durationMinutes ? ` (${input.durationMinutes} นาที)` : '';
  const parts = [
    `ขอนัดจองคิว — ${input.shopName}`,
    `บริการ: ${input.serviceName}${durationLine}`,
    `ราคาโดยประมาณ: ${formatMoney(input.price, currency)}`,
    `วันที่ต้องการ: ${input.date}`,
    `ช่วงเวลา: ${input.timeSlot}`,
    `ชื่อลูกค้า: ${input.customerName || '-'}`,
    `เบอร์โทร: ${input.customerPhone || '-'}`,
    ...(input.note ? [`หมายเหตุเพิ่มเติม: ${input.note}`] : []),
    'รบกวนแจ้งยืนยันคิวว่างด้วยนะครับ/คะ',
  ];
  return parts.join('\n');
}

export function formatSaleInquiryMessage(input: SaleInquiryInput): string {
  const lang = input.lang ?? 'th';
  const currency = input.currency ?? 'THB';

  if (lang === 'en') {
    const dayLabel = input.dayType === 'weekday' ? 'Weekday (Mon–Thu)' : 'Weekend / Peak';
    const unit = input.unitLabel || 'night(s)';
    return [
      `Direct Booking Inquiry — ${input.shopName}`,
      `Package: ${input.packageName}`,
      `Rate Tier: ${dayLabel} (${input.nights} ${unit} / ${input.guests} guests)`,
      ...(input.checkInDate ? [`Preferred Date: ${input.checkInDate}`] : []),
      `Estimated Total: ${formatMoney(input.totalThb, currency)}`,
      `Deposit to Lock Date: ${formatMoney(input.depositThb, currency)}`,
      ...(input.customerName ? [`Name: ${input.customerName}`] : []),
      ...(input.customerPhone ? [`Phone / WhatsApp: ${input.customerPhone}`] : []),
      ...(input.note ? [`Notes: ${input.note}`] : []),
      'Please confirm availability and next steps. Thank you!',
    ].join('\n');
  }

  const dayLabel = input.dayType === 'weekday' ? 'วันธรรมดา (จ.-พฤ.)' : 'วันศุกร์-อาทิตย์ / นักขัตฤกษ์';
  const unit = input.unitLabel || 'คืน';
  const parts = [
    `สอบถามจองแพ็กเกจ — ${input.shopName}`,
    `แพ็กเกจ: ${input.packageName}`,
    `ช่วงเข้าพัก: ${dayLabel} (${input.nights} ${unit} / ${input.guests} ท่าน)`,
    ...(input.checkInDate ? [`วันที่ต้องการเช็กอิน: ${input.checkInDate}`] : []),
    `ยอดรวมประมาณการ: ${formatMoney(input.totalThb, currency)}`,
    `มัดจำยืนยันคิว: ${formatMoney(input.depositThb, currency)}`,
    ...(input.customerName ? [`ชื่อติดต่อ: ${input.customerName}`] : []),
    ...(input.customerPhone ? [`เบอร์โทร: ${input.customerPhone}`] : []),
    ...(input.note ? [`รายละเอียดเพิ่มเติม: ${input.note}`] : []),
    'รบกวนเช็กวันว่างและแจ้งยืนยันให้ด้วยนะครับ/คะ',
  ];
  return parts.join('\n');
}

export function buildLineDeepLink(params: {
  lineOaId?: string;
  lineUrl?: string;
  message: string;
}): string {
  const encoded = encodeURIComponent(params.message);
  if (params.lineOaId && params.lineOaId.trim().length > 0) {
    const cleanId = params.lineOaId.trim().startsWith('@')
      ? params.lineOaId.trim()
      : `@${params.lineOaId.trim()}`;
    return `https://line.me/R/oaMessage/${encodeURIComponent(cleanId)}/?${encoded}`;
  }
  return `https://line.me/R/msg/text/?${encoded}`;
}

export function buildWhatsAppDeepLink(params: {
  whatsappNumber?: string;
  message: string;
}): string {
  const encoded = encodeURIComponent(params.message);
  const rawDigits = (params.whatsappNumber ?? '').replace(/\D+/g, '');
  if (!rawDigits) {
    return `https://wa.me/?text=${encoded}`;
  }
  const normalized =
    rawDigits.length === 10 && rawDigits.startsWith('0')
      ? `66${rawDigits.slice(1)}`
      : rawDigits;
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function buildEmailInquiryLink(params: {
  email: string;
  subject: string;
  message: string;
}): string {
  return `mailto:${encodeURIComponent(params.email)}?subject=${encodeURIComponent(params.subject)}&body=${encodeURIComponent(params.message)}`;
}
