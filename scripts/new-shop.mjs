#!/usr/bin/env node
/**
 * PromptShop Studio — Site-Factory CLI
 * Usage:
 *   node scripts/new-shop.mjs --check
 *   node scripts/new-shop.mjs --slug "aroma-cafe-cm" --template "cafe-menu" --name "Aroma Cafe" --district "เชียงใหม่" --contact "https://facebook.com/..."
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const shopsDir = path.join(rootDir, 'src', 'data', 'shops');
const outreachDir = path.join(rootDir, 'outreach');
const leadsFile = path.join(outreachDir, 'leads.json');

const BASE_PUBLIC_URL = 'https://hiwyamroll.github.io/promptshop';
const AGENCY_LINE_ID = 'nuwissanu251148';
const AGENCY_LINE_URL = 'https://line.me/ti/p/~nuwissanu251148';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function getTemplatePreset(template) {
  if (template === 'clinic-salon') {
    return {
      categoryLabel: 'Beauty & Wellness Studio',
      heroImage: './images/salon-hero.jpg',
      theme: { primary: '#271C24', accent: '#A8586B', surface: '#FCF9F7', ink: '#271C24' },
      bookingTimeSlots: ['10:30 – 12:00', '13:00 – 14:30', '15:00 – 16:30', '17:00 – 18:30'],
      highlights: ['ดูราคาชัดเจนก่อนนัด', 'จองคิวส่งตรงเข้า LINE ร้าน', 'โฮสต์ฟรี ไม่มีค่ารายเดือน'],
      items: [
        {
          id: 'srv-1',
          category: 'บริการยอดนิยม',
          name: 'แพ็กเกจบริการหลัก (ปรับแก้ราคาได้)',
          price: 590,
          durationMinutes: 60,
          description: 'สามารถปรับชื่อรายการ ราคา และระยะเวลาได้เองผ่าน Google Sheet',
          badge: 'ยอดนิยม',
          available: true,
          recommended: true,
        },
        {
          id: 'srv-2',
          category: 'บริการยอดนิยม',
          name: 'แพ็กเกจพรีเมียม + บำรุงพิเศษ',
          price: 990,
          durationMinutes: 90,
          description: 'รองรับเพิ่มรายละเอียดโปรโมชันและปุ่มมัดจำผ่านพร้อมเพย์',
          available: true,
          recommended: false,
        },
      ],
    };
  }

  if (template === 'sale-page') {
    return {
      categoryLabel: 'Private Villa & Service',
      heroImage: './images/villa-hero.jpg',
      theme: { primary: '#0D2C34', accent: '#D95D39', surface: '#F6F4EE', ink: '#0D2C34' },
      highlights: [
        'คำนวณราคาวันธรรมดา-วันหยุดอัตโนมัติ',
        'ส่งสรุปเช็กวันว่างเข้า LINE ใน 1 คลิก',
        'สร้าง QR มัดจำพร้อมเพย์ตรงตามยอด',
        'โหลดไว เหมาะลง Google Maps และยิงแอด',
      ],
      items: [],
      salePackages: [
        {
          id: 'pkg-standard',
          name: 'แพ็กเกจมาตรฐาน',
          subtitle: 'ปรับจำนวนผู้เข้าพักและเงื่อนไขได้ตามจริง',
          priceWeekday: 4500,
          priceWeekend: 6500,
          maxGuests: 8,
          extraGuestFee: 500,
          depositPercent: 50,
          highlights: ['ปรับรายละเอียดสิ่งอำนวยความสะดวกได้ครบ', 'แสดงราคาโปร่งใส ลดการตอบแชทซ้ำ'],
          recommended: true,
        },
      ],
    };
  }

  return {
    categoryLabel: 'Cafe & Eatery',
    heroImage: './images/cafe-hero.jpg',
    secondaryImage: './images/cafe-signature.jpg',
    theme: { primary: '#231914', accent: '#B45309', surface: '#FAF6F0', ink: '#231914' },
    highlights: ['สแกน QR ดูเมนูได้ทันทีไม่ต้องโหลดแอป', 'กดสั่งเข้า LINE ร้านพร้อม QR พร้อมเพย์', 'แก้ราคาเองผ่าน Google Sheet ฟรี'],
    items: [
      {
        id: 'menu-1',
        category: 'เมนูซิกเนเจอร์',
        name: 'เมนูแนะนำประจำร้าน (ปรับแก้ได้)',
        price: 95,
        description: 'สามารถปรับชื่อเมนู รูปภาพ ราคา และกดหมดชั่วคราวเองได้ผ่าน Google Sheet',
        image: './images/cafe-hero.jpg',
        badge: 'แนะนำ',
        available: true,
        recommended: true,
        optionGroups: [
          {
            name: 'ระดับความหวาน',
            required: true,
            choices: [
              { label: 'หวานปกติ', priceDelta: 0 },
              { label: 'หวานน้อย', priceDelta: 0 },
              { label: 'ไม่หวาน', priceDelta: 0 },
            ],
          },
        ],
      },
      {
        id: 'menu-2',
        category: 'เครื่องดื่ม',
        name: 'เครื่องดื่มเย็นสูตรร้าน',
        price: 75,
        description: 'ลูกค้าเลือกตัวเลือกแล้วส่งสรุปออเดอร์เข้า LINE ร้านได้ทันที',
        available: true,
        recommended: false,
      },
    ],
  };
}

function buildPitchVariants(shopName, demoUrl, template) {
  const valueHook =
    template === 'clinic-salon'
      ? 'หน้าเว็บรายการบริการ + ปุ่มจองคิวเลือกวันเวลาส่งเข้า LINE ร้านอัตโนมัติ'
      : template === 'sale-page'
        ? 'หน้าเว็บแพ็กเกจ + ตัวคำนวณราคาวันธรรมดา/วันหยุดและมัดจำส่งเข้า LINE ร้าน'
        : 'หน้าเว็บเมนูดิจิทัล QR Code + ระบบสั่งอาหารส่งเข้า LINE และแก้ราคาเองผ่าน Google Sheet';

  return {
    variantA: `สวัสดีครับ ทางร้าน ${shopName} 🙏\nผมเห็นร้านน่าสนใจมากบน Google Maps / เพจ แต่ยังไม่มีหน้าเว็บ${valueHook}แบบเปิดดูง่ายบนมือถือ\n\nผมเลยลองทำตัวอย่างหน้าเว็บเฉพาะของทางร้านมาให้ลองกดเล่นฟรีครับ:\n👉 ${demoUrl}\n\nจุดเด่นคือจ่ายครั้งเดียวจบ ไม่มีค่ารายเดือน (เริ่ม 990–1,990฿) แถมป้าย QR ตั้งโต๊ะพร้อมพิมพ์ให้ด้วยครับ ถ้าถูกใจแอด LINE: ${AGENCY_LINE_ID} (${AGENCY_LINE_URL}) หรือตอบแชทนี้ได้เลยครับ หรือถ้ายังไม่สะดวกแจ้งลบตัวอย่างออกได้ทันทีครับ 🙏`,
    variantB: `สวัสดีครับแอดมินร้าน ${shopName} 🙏\nขออนุญาตส่งตัวอย่างเว็บเมนูดิจิทัล / จองคิวผ่าน LINE ที่ผมลองออกแบบเฉพาะให้ทางร้านดูฟรีครับ เผื่อช่วยลดเวลาตอบคำถามราคาในแชท:\n👉 ${demoUrl}\n\nเปิดดูบนมือถือได้เลยครับ (ไม่มีค่ารายเดือน แก้ราคาเองผ่าน Google Sheet ได้ตลอดชีพ) หากสนใจติดต่อ LINE: ${AGENCY_LINE_ID} หรือตอบแชทนี้ได้เลยครับ หากไม่สะดวกต้องขออภัยที่รบกวนนะครับ 🙏`,
    followUpDay3: `สวัสดีครับทางร้าน ${shopName} 🙏 ขออนุญาตทักมาสอบถามเพิ่มเติมจากลิงก์เว็บตัวอย่างที่ส่งให้ก่อนหน้านี้ครับ (${demoUrl}) ไม่ทราบว่าทางร้านได้ลองกดดูบนมือถือแล้วหรือยังครับ ถ้าอยากให้ลองปรับเพิ่มเมนูจริงหรือเปลี่ยนโทนสีให้ดูก่อนฟรี แจ้งผมได้เลยหรือแอด LINE: ${AGENCY_LINE_ID} นะครับ ไม่มีค่าใช้จ่ายครับ 😊`,
  };
}

function runCheck() {
  const files = fs.readdirSync(shopsDir).filter((f) => f.endsWith('.json'));
  if (files.length < 3) {
    console.error(`Expected at least 3 shop configs in ${shopsDir}, found ${files.length}`);
    process.exit(1);
  }
  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(shopsDir, file), 'utf8'));
    if (!raw.slug || !raw.name || !raw.template) {
      console.error(`Invalid shop config: ${file}`);
      process.exit(1);
    }
  }
  console.log(`Site-Factory check passed: ${files.length} valid shop configs found.`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.check) {
    runCheck();
    return;
  }

  const slug = String(args.slug || '').trim().toLowerCase();
  const name = String(args.name || '').trim();
  const template = String(args.template || 'cafe-menu').trim();

  if (!slug || !/^[a-z0-9-]+$/.test(slug) || !name) {
    console.error(
      'Usage: npm run new-shop -- --slug "shop-slug" --name "ชื่อร้าน" [--template cafe-menu|clinic-salon|sale-page] [--district "กทม."] [--contact "https://..."]',
    );
    process.exit(1);
  }

  const preset = getTemplatePreset(template);
  const shopConfig = {
    slug,
    template,
    isPreviewDemo: true,
    name,
    tagline: String(args.tagline || `หน้าเว็บตัวอย่างเฉพาะกิจสำหรับ ${name} — เปิดดูง่ายบนมือถือ ไม่มีรายเดือน`),
    categoryLabel: preset.categoryLabel,
    heroImage: preset.heroImage,
    ...(preset.secondaryImage ? { secondaryImage: preset.secondaryImage } : {}),
    address: String(args.address || `${args.district || 'ประเทศไทย'} (ปรับใส่ที่อยู่จริงของร้านได้ทันที)`),
    district: String(args.district || 'ประเทศไทย'),
    openHours: String(args.hours || 'เปิดบริการทุกวัน 09:00 – 20:00 น.'),
    phone: args.phone ? String(args.phone) : undefined,
    lineUrl: args.line ? String(args.line) : undefined,
    googleMapsUrl: args.maps ? String(args.maps) : undefined,
    promptPayTarget: '0899999999',
    promptPayAccountName: `${name} (ตัวอย่างเดโม)`,
    bilingual: false,
    ...(preset.bookingTimeSlots ? { bookingTimeSlots: preset.bookingTimeSlots } : {}),
    highlights: preset.highlights,
    theme: preset.theme,
    items: preset.items,
    ...(preset.salePackages ? { salePackages: preset.salePackages } : {}),
  };

  const outPath = path.join(shopsDir, `${slug}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify(shopConfig, null, 2)}\n`, 'utf8');

  fs.mkdirSync(outreachDir, { recursive: true });
  let leads = [];
  if (fs.existsSync(leadsFile)) {
    try {
      leads = JSON.parse(fs.readFileSync(leadsFile, 'utf8'));
    } catch {
      leads = [];
    }
  }

  const demoUrl = `${BASE_PUBLIC_URL}/#/s/${slug}`;
  const posterUrl = `${BASE_PUBLIC_URL}/#/poster/${slug}`;
  const pitches = buildPitchVariants(name, demoUrl, template);

  const entry = {
    id: slug,
    shopName: name,
    niche: template,
    district: shopConfig.district,
    contactChannel: String(args.contact || ''),
    demoUrl,
    posterUrl,
    createdAt: new Date().toISOString().slice(0, 10),
    ...pitches,
  };

  const existingIdx = leads.findIndex((l) => l.id === slug);
  if (existingIdx >= 0) {
    leads[existingIdx] = entry;
  } else {
    leads.push(entry);
  }
  fs.writeFileSync(leadsFile, `${JSON.stringify(leads, null, 2)}\n`, 'utf8');

  console.log(`Created shop config: ${outPath}`);
  console.log(`Demo URL after deploy: ${demoUrl}`);
  console.log(`Updated private outreach queue: ${leadsFile} (total ${leads.length} leads)`);
}

main();
