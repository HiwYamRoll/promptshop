import { describe, expect, it } from 'vitest';
import {
  buildEmailInquiryLink,
  buildLineDeepLink,
  buildWhatsAppDeepLink,
  formatBookingMessage,
  formatCafeOrderMessage,
  formatMoney,
  formatSaleInquiryMessage,
} from './line-order';

describe('LINE, WhatsApp & Multi-Currency Order Engine', () => {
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

  it('formats English cafe order message with USD currency', () => {
    const msg = formatCafeOrderMessage({
      shopName: 'Andaman Roast Phuket',
      lang: 'en',
      currency: 'USD',
      orderType: 'pickup',
      tableOrAddress: '10:30 AM',
      lines: [{ name: 'Flat White', quantity: 2, unitPrice: 5, selectedOptions: ['Oat Milk'] }],
    });

    expect(msg).toContain('New Order — Andaman Roast Phuket');
    expect(msg).toContain('Type: Pickup');
    expect(msg).toContain('Flat White (Oat Milk) x2 = $10');
    expect(msg).toContain('Total: $10');
  });

  it('formats salon booking message cleanly in Thai and English', () => {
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

    const enMsg = formatBookingMessage({
      shopName: 'Phuket Dive Pro',
      lang: 'en',
      currency: 'THB',
      serviceName: 'Phi Phi 2-Dive Day Trip',
      price: 3900,
      durationMinutes: 420,
      date: '2026-12-28',
      timeSlot: '08:00 - 15:00',
      customerName: 'Alex',
      customerPhone: '+447700900123',
    });

    expect(enMsg).toContain('Booking Request — Phuket Dive Pro');
    expect(enMsg).toContain('Estimated Price: ฿3,900');
  });

  it('formats sale page package inquiry message in Thai and English', () => {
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

    const enMsg = formatSaleInquiryMessage({
      shopName: 'Samui Yacht Charter',
      lang: 'en',
      currency: 'EUR',
      unitLabel: 'trip(s)',
      packageName: 'Full-Day Private Catamaran',
      dayType: 'weekend',
      guests: 10,
      nights: 1,
      totalThb: 950,
      depositThb: 475,
    });
    expect(enMsg).toContain('Direct Booking Inquiry — Samui Yacht Charter');
    expect(enMsg).toContain('1 trip(s) / 10 guests');
    expect(enMsg).toContain('Estimated Total: €950');
  });

  it('builds LINE, WhatsApp, and Email deep links and formats currencies', () => {
    expect(formatMoney(149, 'AUD')).toBe('A$149');
    expect(formatMoney(89, 'GBP')).toBe('£89');
    expect(formatMoney(120, 'SGD')).toBe('S$120');

    const oaLink = buildLineDeepLink({ lineOaId: 'baankhao', message: 'สวัสดี' });
    expect(oaLink).toContain('https://line.me/R/oaMessage/%40baankhao/?');

    const fallbackLink = buildLineDeepLink({ message: 'สวัสดี' });
    expect(fallbackLink).toContain('https://line.me/R/msg/text/?');

    const waThai = buildWhatsAppDeepLink({ whatsappNumber: '081-234-5678', message: 'Hello' });
    expect(waThai).toBe('https://wa.me/66812345678?text=Hello');

    const waIntl = buildWhatsAppDeepLink({ whatsappNumber: '+65 9123 4567', message: 'Book now' });
    expect(waIntl).toBe('https://wa.me/6591234567?text=Book%20now');

    const mailLink = buildEmailInquiryLink({
      email: 'hiwyamroll@gmail.com',
      subject: 'Booking',
      message: 'Hi there',
    });
    expect(mailLink).toContain('mailto:hiwyamroll%40gmail.com?subject=Booking');
  });
});
