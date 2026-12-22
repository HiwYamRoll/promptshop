import { describe, expect, it } from 'vitest';
import {
  buildLineDeepLink,
  formatBookingMessage,
  formatCafeOrderMessage,
  formatSaleInquiryMessage,
} from './line-order';

describe('LINE Order & Booking Message Engine', () => {
  it('formats Thai cafe order message with options and exact total', () => {
    const msg = formatCafeOrderMessage({
      shopName: 'บ้านข้าว คาเฟ่',
      orderType: 'dine-in',
      tableOrAddress: 'โต๊ะ 4',
      lines: [
        { name: 'เดอร์ตี้ คอฟฟี่', quantity: 2, unitPrice: 125, selectedOptions: ['หวานน้อย'] },
        { name: 'ครัวซองต์', quantity: 1, unitPrice: 95 },
      ],
      note: 'แยกน้ำแข็งครับ',
    });

    expect(msg).toContain('บ้านข้าว คาเฟ่');
    expect(msg).toContain('โต๊ะ 4');
    expect(msg).toContain('เดอร์ตี้ คอฟฟี่ (หวานน้อย) x2 = ฿250');
    expect(msg).toContain('ยอดรวมทั้งหมด: ฿345');
    expect(msg).toContain('แยกน้ำแข็งครับ');
  });

  it('formats salon booking message cleanly', () => {
    const msg = formatBookingMessage({
      shopName: 'Luxe Nail Studio',
      serviceName: 'ทาสีเจลมือ + สปา',
      price: 690,
      durationMinutes: 60,
      date: '2026-12-26',
      timeSlot: '14:00 - 15:00',
      customerName: 'คุณมายด์',
      customerPhone: '0891112222',
    });

    expect(msg).toContain('ทาสีเจลมือ + สปา (60 นาที)');
    expect(msg).toContain('฿690');
    expect(msg).toContain('14:00 - 15:00');
  });

  it('formats sale page package inquiry message', () => {
    const msg = formatSaleInquiryMessage({
      shopName: 'Siam Pool Villa',
      packageName: 'Villa 3 ห้องนอน',
      dayType: 'weekend',
      guests: 8,
      nights: 2,
      totalThb: 13800,
      depositThb: 6900,
    });

    expect(msg).toContain('Villa 3 ห้องนอน');
    expect(msg).toContain('฿13,800');
    expect(msg).toContain('มัดจำยืนยันคิว: ฿6,900');
  });

  it('builds LINE OA deep link when lineOaId is present and share fallback otherwise', () => {
    const oaLink = buildLineDeepLink({ lineOaId: 'baankhao', message: 'สวัสดี' });
    expect(oaLink).toContain('https://line.me/R/oaMessage/%40baankhao/?');

    const fallbackLink = buildLineDeepLink({ message: 'สวัสดี' });
    expect(fallbackLink).toContain('https://line.me/R/msg/text/?');
  });
});
