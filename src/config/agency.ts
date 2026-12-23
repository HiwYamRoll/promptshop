export interface AgencyPackage {
  id: 'lite' | 'pro' | 'business';
  name: string;
  nameEn: string;
  badge?: string;
  badgeEn?: string;
  priceThb: number;
  priceUsd: number;
  turnaround: string;
  turnaroundEn: string;
  subtitle: string;
  subtitleEn: string;
  features: string[];
  featuresEn: string[];
  highlighted?: boolean;
}

export interface AgencyConfig {
  brandName: string;
  brandNameTh: string;
  tagline: string;
  taglineEn: string;
  /** Public business contact email */
  contactEmail: string;
  /** Public LINE ID displayed for direct add-friend */
  contactLineId: string;
  /** Official LINE add-friend URL */
  contactLineUrl: string;
  /** Optional LINE OA ID (e.g. '@promptshop') for prefilled inquiry messages */
  contactLineOaId: string;
  /** Official Facebook Page URL */
  contactMessengerUrl: string;
  /** Public GitHub Pages base URL used when generating shareable QR codes & outreach links */
  publicBaseUrl: string;
  /** Link to the Master Google Sheet CMS template (Make a copy) */
  masterSheetTemplateUrl: string;
  packages: AgencyPackage[];
}

export const AGENCY_CONFIG: AgencyConfig = {
  brandName: 'PromptShop Studio',
  brandNameTh: 'พร้อมช็อป สตูดิโอ',
  tagline: 'เว็บหน้าร้าน เมนูดิจิทัล & ระบบจองคิวเข้า LINE — จ่ายครั้งเดียวจบ ไม่มีรายเดือน',
  taglineEn: 'Mobile Storefront, Smart QR Menu & WhatsApp/LINE Direct Booking — One-Time Fee, $0/mo Hosting',
  contactEmail: 'hiwyamroll@gmail.com',
  contactLineId: 'nuwissanu251148',
  contactLineUrl: 'https://line.me/ti/p/~nuwissanu251148',
  contactLineOaId: '',
  contactMessengerUrl: 'https://www.facebook.com/profile.php?id=61598107132438',
  publicBaseUrl: 'https://hiwyamroll.github.io/promptshop',
  masterSheetTemplateUrl: '',
  packages: [
    {
      id: 'lite',
      name: 'Lite — หน้าร้านพร้อมใช้',
      nameEn: 'Starter — Instant Mobile Storefront',
      priceThb: 990,
      priceUsd: 49,
      turnaround: 'ส่งงานใน 24 ชม.',
      turnaroundEn: 'Live in 24h',
      subtitle: 'เหมาะสำหรับร้านอาหาร คาเฟ่ ร้านทำเล็บ ที่อยากมีเมนูดิจิทัลและป้าย QR ตั้งโต๊ะแทนการพิมพ์เล่ม',
      subtitleEn: 'Ideal for cafés, beach bars, local shops & studios replacing slow PDF menus or Instagram-only links.',
      features: [
        'เว็บหน้าร้าน/เมนู 1 หน้า ออกแบบเฉพาะโทนสีร้าน (Mobile-First)',
        'ปุ่มกดแอด LINE, โทรด่วน และนำทาง Google Maps ใน 1 แตะ',
        'ไฟล์ป้าย QR Code ตั้งโต๊ะพร้อมพิมพ์ขนาด A5/A6 (PDF)',
        'โฮสต์ฟรี 0 บาท/เดือน ไม่มีค่าต่ออายุรายปี',
        'ปรับแก้ข้อความ/ราคาให้ฟรี 2 ครั้งภายใน 14 วัน',
      ],
      featuresEn: [
        'Bespoke 1-page mobile-first storefront / QR menu matching your brand palette',
        '1-tap WhatsApp, LINE, Call, and Google Maps directions buttons',
        'Print-ready A5/A6 tabletop QR standee PDF included',
        '$0/month lifetime static cloud hosting — zero recurring SaaS fees',
        '2 free content/price revisions within 14 days',
      ],
    },
    {
      id: 'pro',
      name: 'Pro — สั่งซื้อ/จองคิว + แก้เมนูเองได้',
      nameEn: 'Pro — Direct Booking + Google Sheets CMS',
      badge: 'ยอดนิยม คุ้มที่สุด',
      badgeEn: 'Most Popular',
      priceThb: 1990,
      priceUsd: 99,
      turnaround: 'ส่งงานใน 24–48 ชม.',
      turnaroundEn: 'Live in 24–48h',
      subtitle: 'จบครบสำหรับร้านค้า คาเฟ่ คลินิก และร้านเบเกอรี่ที่ต้องการรับออเดอร์เข้า LINE และแก้ราคาเองได้ตลอดชีพ',
      subtitleEn: 'Built for restaurants, dive shops, Muay Thai camps, salons & tours to capture 0%-commission direct orders.',
      highlighted: true,
      features: [
        'ทุกอย่างในแพ็กเกจ Lite ครบชุด',
        'ระบบตะกร้าสั่งซื้อ / จองคิว สรุปข้อความส่งเข้า LINE ร้านอัตโนมัติ',
        'สร้าง QR พร้อมเพย์คำนวณยอดโอนตามออเดอร์อัตโนมัติ (EMVCo แท้)',
        'เชื่อม Google Sheets CMS แก้ราคา เพิ่มเมนู กด "หมด" เองจากมือถือฟรีตลอดชีพ',
        'คู่มือการใช้งานภาษาไทย + ป้าย QR ตั้งโต๊ะแบบพรีเมียมพร้อมพิมพ์',
      ],
      featuresEn: [
        'Everything in Starter included',
        'Interactive Cart / Slot Booking / Trip Price Calculator sending structured orders to WhatsApp & LINE',
        'Live PromptPay QR deposit generator (for Thailand businesses) or direct invoice flow',
        'Live Google Sheets CMS — edit prices, menus, or toggle Sold Out from your phone in 10 seconds',
        'Print-ready premium QR tabletop standee + simple setup guide',
      ],
    },
    {
      id: 'business',
      name: 'Business — 2 ภาษา + ยิงแอด & โดเมน',
      nameEn: 'Business — Bilingual + Custom Domain & Ads',
      badge: 'สำหรับร้านท่องเที่ยว & ยิงแอด',
      badgeEn: 'Tourism & High-Ticket',
      priceThb: 2990,
      priceUsd: 149,
      turnaround: 'ส่งงานใน 48–72 ชม.',
      turnaroundEn: 'Live in 48–72h',
      subtitle: 'เหมาะกับคลินิกความงาม พูลวิลล่า คาเฟ่ย่านนักท่องเที่ยว และแบรนด์ที่ต้องการยิงแอด Sale Page',
      subtitleEn: 'Tailored for luxury villas, yacht charters, dental/wellness clinics, and international tourism operators.',
      features: [
        'ทุกอย่างในแพ็กเกจ Pro ครบชุด',
        'รองรับสลับ 2 ภาษา ไทย / อังกฤษ (TH / EN) ในหน้าเดียว',
        'ติดตั้ง Facebook Pixel, TikTok Pixel หรือ Google Analytics 4 พร้อมวัดผลแอด',
        'ช่วยตั้งค่าเชื่อมต่อโดเมนส่วนตัวของร้าน (.com / .th) ฟรีค่าแรง',
        'ดูแลปรับแก้ข้อมูลและให้คำปรึกษาฟรี 30 วันเต็ม',
      ],
      featuresEn: [
        'Everything in Pro included',
        'Full Bilingual switcher (English + Thai or secondary language) in a single lightning-fast page',
        'Meta Pixel, TikTok Pixel & Google Analytics 4 conversion tracking setup',
        'Free custom domain connection (.com / .co.th / .io) on Cloudflare / GitHub Pages',
        '30 days priority support & content updates',
      ],
    },
  ],
};
