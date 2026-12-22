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
}

export function formatThb(amount: number): string {
  return `฿${Math.round(amount).toLocaleString('th-TH')}`;
}

export function formatCafeOrderMessage(input: CafeOrderSummaryInput): string {
  const typeLabelMap: Record<CafeOrderSummaryInput['orderType'], string> = {
    'dine-in': 'ทานที่ร้าน',
    pickup: 'รับเองที่ร้าน',
    delivery: 'จัดส่ง',
  };

  const subtotal = input.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const itemLines = input.lines.map((line, index) => {
    const optStr =
      line.selectedOptions && line.selectedOptions.length > 0
        ? ` (${line.selectedOptions.join(', ')})`
        : '';
    return `${index + 1}. ${line.name}${optStr} x${line.quantity} = ${formatThb(line.unitPrice * line.quantity)}`;
  });

  const parts = [
    `ออเดอร์ใหม่ — ${input.shopName}`,
    `ประเภท: ${typeLabelMap[input.orderType]}`,
    ...(input.tableOrAddress ? [`เลขโต๊ะ/ที่อยู่: ${input.tableOrAddress}`] : []),
    ...(input.customerName ? [`ชื่อผู้สั่ง: ${input.customerName}`] : []),
    ...(input.customerPhone ? [`เบอร์ติดต่อ: ${input.customerPhone}`] : []),
    '----------------',
    ...itemLines,
    '----------------',
    `ยอดรวมทั้งหมด: ${formatThb(subtotal)}`,
    ...(input.note ? [`หมายเหตุ: ${input.note}`] : []),
    'กรุณายืนยันออเดอร์ให้ด้วยนะครับ/คะ',
  ];

  return parts.join('\n');
}

export function formatBookingMessage(input: BookingMessageInput): string {
  const durationLine = input.durationMinutes ? ` (${input.durationMinutes} นาที)` : '';
  const parts = [
    `ขอนัดจองคิว — ${input.shopName}`,
    `บริการ: ${input.serviceName}${durationLine}`,
    `ราคาโดยประมาณ: ${formatThb(input.price)}`,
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
  const dayLabel = input.dayType === 'weekday' ? 'วันธรรมดา (จ.-พฤ.)' : 'วันศุกร์-อาทิตย์ / นักขัตฤกษ์';
  const parts = [
    `สอบถามจองแพ็กเกจ — ${input.shopName}`,
    `แพ็กเกจ: ${input.packageName}`,
    `ช่วงเข้าพัก: ${dayLabel} (${input.nights} คืน / ${input.guests} ท่าน)`,
    ...(input.checkInDate ? [`วันที่ต้องการเช็กอิน: ${input.checkInDate}`] : []),
    `ยอดรวมประมาณการ: ${formatThb(input.totalThb)}`,
    `มัดจำยืนยันคิว: ${formatThb(input.depositThb)}`,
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
