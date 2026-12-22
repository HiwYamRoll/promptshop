import type { CatalogItem, CatalogOptionGroup } from './site-schema';

/**
 * RFC-4180 compliant CSV parser supporting UTF-8 Thai text, quoted fields,
 * escaped double quotes (""), embedded commas, and newlines inside quotes.
 */
export function parseCsv(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }

  return rows;
}

function normalizeHeader(header: string): string {
  return header
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[()_-]/g, '');
}

function parseBoolThai(val: string, defaultValue: boolean): boolean {
  const clean = val.trim().toLowerCase();
  if (!clean) return defaultValue;
  if (['หมด', 'soldout', 'sold out', 'false', '0', 'ไม่', 'ปิด', 'no', 'off'].includes(clean)) {
    return false;
  }
  if (['พร้อมขาย', 'พร้อม', 'available', 'true', '1', 'ใช่', 'แนะนำ', 'yes', 'on'].includes(clean)) {
    return true;
  }
  return defaultValue;
}

function parseOptionString(raw: string): CatalogOptionGroup[] | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  // Format: "รูปแบบ:ร้อน:0|เย็น:+10|ปั่น:+15" or "ร้อน:0|เย็น:+10"
  const groups = trimmed.split(';').map((groupStr, idx) => {
    const cleanGroup = groupStr.trim();
    let groupName = idx === 0 ? 'ตัวเลือก' : `ตัวเลือก ${idx + 1}`;
    let choicesPart = cleanGroup;

    const firstColon = cleanGroup.indexOf(':');
    const firstPipe = cleanGroup.indexOf('|');
    if (firstColon !== -1 && (firstPipe === -1 || firstColon < firstPipe)) {
      const maybeName = cleanGroup.slice(0, firstColon).trim();
      const rest = cleanGroup.slice(firstColon + 1).trim();
      // Distinguish "GroupName:Choice:0|Choice2:+10" from "Choice:0|Choice2:+10"
      if (rest.includes(':')) {
        groupName = maybeName;
        choicesPart = rest;
      }
    }

    const choices = choicesPart
      .split('|')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [label, deltaRaw] = part.split(':').map((s) => s.trim());
        const priceDelta = deltaRaw ? Number(deltaRaw.replace(/[^\d.-]/g, '')) || 0 : 0;
        return { label, priceDelta };
      });

    return {
      name: groupName,
      required: true,
      choices,
    };
  });

  const valid = groups.filter((g) => g.choices.length > 0);
  return valid.length > 0 ? valid : undefined;
}

const HEADER_ALIASES: Record<string, string[]> = {
  category: ['หมวดหมู่', 'หมวด', 'category', 'group'],
  categoryEn: ['หมวดหมู่en', 'categoryen'],
  name: ['ชื่อรายการ', 'ชื่อเมนู', 'ชื่อบริการ', 'สินค้า', 'name', 'title'],
  nameEn: ['ชื่อen', 'ชื่อภาษาอังกฤษ', 'nameen', 'titleen'],
  price: ['ราคา', 'ราคาบาท', 'price', 'thb'],
  originalPrice: ['ราคาเดิม', 'originalprice', 'compareprice'],
  description: ['รายละเอียด', 'คำอธิบาย', 'description', 'desc'],
  descriptionEn: ['รายละเอียดen', 'descriptionen'],
  image: ['รูปภาพ', 'รูปภาพurl', 'ลิงก์รูป', 'image', 'imageurl'],
  status: ['สถานะ', 'status', 'available', 'พร้อมขาย'],
  recommended: ['แนะนำ', 'ขายดี', 'recommended', 'featured'],
  badge: ['ป้าย', 'badge', 'tag'],
  duration: ['ระยะเวลา', 'นาที', 'duration', 'durationminutes'],
  options: ['ตัวเลือก', 'options'],
};

function findColIndex(headers: string[], key: keyof typeof HEADER_ALIASES): number {
  const aliases = HEADER_ALIASES[key];
  return headers.findIndex((h) => aliases.includes(h));
}

export function csvRowsToCatalogItems(rows: string[][]): CatalogItem[] {
  if (rows.length < 2) return [];
  const headers = rows[0].map(normalizeHeader);

  const idx = {
    category: findColIndex(headers, 'category'),
    categoryEn: findColIndex(headers, 'categoryEn'),
    name: findColIndex(headers, 'name'),
    nameEn: findColIndex(headers, 'nameEn'),
    price: findColIndex(headers, 'price'),
    originalPrice: findColIndex(headers, 'originalPrice'),
    description: findColIndex(headers, 'description'),
    descriptionEn: findColIndex(headers, 'descriptionEn'),
    image: findColIndex(headers, 'image'),
    status: findColIndex(headers, 'status'),
    recommended: findColIndex(headers, 'recommended'),
    badge: findColIndex(headers, 'badge'),
    duration: findColIndex(headers, 'duration'),
    options: findColIndex(headers, 'options'),
  };

  if (idx.name === -1 || idx.price === -1) {
    return [];
  }

  const items: CatalogItem[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const get = (col: number) => (col >= 0 && col < row.length ? row[col].trim() : '');
    const name = get(idx.name);
    if (!name) continue;

    const rawPrice = get(idx.price).replace(/[^\d.]/g, '');
    const price = Number(rawPrice);
    if (!Number.isFinite(price)) continue;

    const rawOrigPrice = get(idx.originalPrice).replace(/[^\d.]/g, '');
    const originalPrice = rawOrigPrice ? Number(rawOrigPrice) : undefined;
    const rawDuration = get(idx.duration).replace(/[^\d]/g, '');
    const durationMinutes = rawDuration ? Number(rawDuration) : undefined;

    const available = parseBoolThai(get(idx.status), true);
    const recommended = parseBoolThai(get(idx.recommended), false);

    items.push({
      id: `sheet-row-${r}`,
      category: get(idx.category) || 'เมนูทั่วไป',
      categoryEn: get(idx.categoryEn) || undefined,
      name,
      nameEn: get(idx.nameEn) || undefined,
      price,
      originalPrice: originalPrice && Number.isFinite(originalPrice) ? originalPrice : undefined,
      description: get(idx.description),
      descriptionEn: get(idx.descriptionEn) || undefined,
      image: get(idx.image) || undefined,
      badge: get(idx.badge) || (recommended ? 'แนะนำ' : undefined),
      durationMinutes: durationMinutes && durationMinutes > 0 ? durationMinutes : undefined,
      available,
      recommended,
      optionGroups: parseOptionString(get(idx.options)),
    });
  }

  return items;
}

export interface LiveCatalogResult {
  items: CatalogItem[];
  source: 'live' | 'cache' | 'static';
  updatedAt?: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage && typeof window.localStorage.getItem === 'function') {
      return window.localStorage;
    }
  } catch {
    // Restricted storage environment
  }
  return null;
}

export async function fetchLiveCatalog(
  csvUrl: string | undefined,
  fallbackItems: CatalogItem[],
  cacheKey: string,
  fetchImpl: typeof fetch = fetch,
  storage: StorageLike | null = getDefaultStorage(),
): Promise<LiveCatalogResult> {
  if (!csvUrl) {
    return { items: fallbackItems, source: 'static' };
  }

  const storageKey = `promptshop_cms_${cacheKey}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const response = await fetchImpl(csvUrl, { signal: controller.signal });
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const csvText = await response.text();
    const parsedItems = csvRowsToCatalogItems(parseCsv(csvText));
    if (parsedItems.length === 0) {
      throw new Error('Sheet has no valid rows');
    }

    const updatedAt = new Date().toISOString();
    try {
      storage?.setItem(storageKey, JSON.stringify({ items: parsedItems, updatedAt }));
    } catch {
      // Ignore storage quota errors in private browsing mode
    }

    return { items: parsedItems, source: 'live', updatedAt };
  } catch {
    try {
      const cached = storage?.getItem(storageKey);
      if (cached) {
        const parsed = JSON.parse(cached) as { items: CatalogItem[]; updatedAt?: string };
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
          return { items: parsed.items, source: 'cache', updatedAt: parsed.updatedAt };
        }
      }
    } catch {
      // Ignore invalid cache
    }
    return { items: fallbackItems, source: 'static' };
  }
}
