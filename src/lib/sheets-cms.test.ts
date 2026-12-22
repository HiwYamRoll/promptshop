import { describe, expect, it, vi } from 'vitest';
import { csvRowsToCatalogItems, fetchLiveCatalog, parseCsv } from './sheets-cms';
import type { CatalogItem } from './site-schema';

describe('Google Sheets CSV CMS Engine', () => {
  it('parses UTF-8 Thai CSV with quoted commas and escaped quotes', () => {
    const csv = [
      '\uFEFFหมวดหมู่,ชื่อรายการ,ราคา,รายละเอียด,สถานะ,แนะนำ,ตัวเลือก',
      'กาแฟ,"เดอร์ตี้ คอฟฟี่, สูตรพิเศษ",125,"นมเย็นจัด ""หอมมัน"" ราดช็อตเอสเปรสโซ่",พร้อมขาย,ใช่,"ความหวาน:หวานปกติ:0|หวานน้อย:0|ไม่หวาน:0"',
      'เบเกอรี่,ครัวซองต์เนยฝรั่งเศส,95,อบสดใหม่ทุกเช้า,หมด,ไม่,',
    ].join('\r\n');

    const rows = parseCsv(csv);
    expect(rows).toHaveLength(3);
    const items = csvRowsToCatalogItems(rows);
    expect(items).toHaveLength(2);

    expect(items[0]).toMatchObject({
      category: 'กาแฟ',
      name: 'เดอร์ตี้ คอฟฟี่, สูตรพิเศษ',
      price: 125,
      description: 'นมเย็นจัด "หอมมัน" ราดช็อตเอสเปรสโซ่',
      available: true,
      recommended: true,
    });
    expect(items[0].optionGroups?.[0].name).toBe('ความหวาน');
    expect(items[0].optionGroups?.[0].choices).toHaveLength(3);

    expect(items[1]).toMatchObject({
      category: 'เบเกอรี่',
      name: 'ครัวซองต์เนยฝรั่งเศส',
      price: 95,
      available: false,
      recommended: false,
    });
  });

  it('fetches live CSV, caches it, and falls back to cache on network failure', async () => {
    const store = new Map<string, string>();
    const memoryStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    const fallback: CatalogItem[] = [
      {
        id: 'fallback-1',
        category: 'กาแฟ',
        name: 'อเมริกาโน่',
        price: 75,
        description: '',
        available: true,
        recommended: false,
      },
    ];

    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => 'หมวดหมู่,ชื่อรายการ,ราคา,สถานะ\nกาแฟ,ลาเต้เย็น,85,พร้อมขาย',
    }) as unknown as typeof fetch;

    const liveRes = await fetchLiveCatalog(
      'https://example.com/sheet.csv',
      fallback,
      'test-shop',
      okFetch,
      memoryStorage,
    );
    expect(liveRes.source).toBe('live');
    expect(liveRes.items[0].name).toBe('ลาเต้เย็น');
    expect(liveRes.items[0].price).toBe(85);

    const failFetch = vi.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch;
    const cachedRes = await fetchLiveCatalog(
      'https://example.com/sheet.csv',
      fallback,
      'test-shop',
      failFetch,
      memoryStorage,
    );
    expect(cachedRes.source).toBe('cache');
    expect(cachedRes.items[0].name).toBe('ลาเต้เย็น');
  });

  it('returns static fallback immediately when csvUrl is omitted', async () => {
    const fallback: CatalogItem[] = [
      {
        id: 's1',
        category: 'ชา',
        name: 'มัทฉะลาเต้',
        price: 110,
        description: '',
        available: true,
        recommended: true,
      },
    ];
    const res = await fetchLiveCatalog(undefined, fallback, 'static-only');
    expect(res.source).toBe('static');
    expect(res.items).toEqual(fallback);
  });
});
