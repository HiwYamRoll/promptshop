export interface AgencyConfig {
  brandName: string;
  brandNameTh: string;
  tagline: string;
  /** Public LINE ID displayed for direct add-friend */
  contactLineId: string;
  /** Official LINE add-friend URL */
  contactLineUrl: string;
  /** Optional LINE OA ID (e.g. '@promptshop') for prefilled inquiry messages */
  contactLineOaId: string;
  /** Optional Facebook Page / Messenger URL */
  contactMessengerUrl: string;
  /** Public GitHub Pages base URL used when generating shareable QR codes & outreach links */
  publicBaseUrl: string;
  /** Link to the Master Google Sheet CMS template (Make a copy) */
  masterSheetTemplateUrl: string;
  packages: Array<{
    id: 'lite' | 'pro' | 'business';
    name: string;
    badge?: string;
    priceThb: number;
    turnaround: string;
    subtitle: string;
    features: string[];
    highlighted?: boolean;
  }>;
}

export const AGENCY_CONFIG: AgencyConfig = {
  brandName: 'PromptShop Studio',
  brandNameTh: 'พร้อมช็อป สตูดิโอ',
  tagline: 'เว็บหน้าร้าน เมนูดิจิทัล & ระบบจองคิวเข้า LINE — จ่ายครั้งเดียวจบ ไม่มีรายเดือน',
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
      priceThb: 990,
      turnaround: 'ส่งงานใน 24 ชม.',
      subtitle: 'เหมาะสำหรับร้านอาหาร คาเฟ่ ร้านทำเล็บ ที่อยากมีเมนูดิจิทัลและป้าย QR ตั้งโต๊ะแทนการพิมพ์เล่ม',
      features: [
        'เว็บหน้าร้าน/เมนู 1 หน้า ออกแบบเฉพาะโทนสีร้าน (Mobile-First)',
        'ปุ่มกดแอด LINE, โทรด่วน และนำทาง Google Maps ใน 1 แตะ',
        'ไฟล์ป้าย QR Code ตั้งโต๊ะพร้อมพิมพ์ขนาด A5/A6 (PDF)',
        'โฮสต์ฟรี 0 บาท/เดือน ไม่มีค่าต่ออายุรายปี',
        'ปรับแก้ข้อความ/ราคาให้ฟรี 2 ครั้งภายใน 14 วัน',
      ],
    },
    {
      id: 'pro',
      name: 'Pro — สั่งซื้อ/จองคิว + แก้เมนูเองได้',
      badge: 'ยอดนิยม คุ้มที่สุด',
      priceThb: 1990,
      turnaround: 'ส่งงานใน 24–48 ชม.',
      subtitle: 'จบครบสำหรับร้านค้า คาเฟ่ คลินิก และร้านเบเกอรี่ที่ต้องการรับออเดอร์เข้า LINE และแก้ราคาเองได้ตลอดชีพ',
      highlighted: true,
      features: [
        'ทุกอย่างในแพ็กเกจ Lite ครบชุด',
        'ระบบตะกร้าสั่งซื้อ / จองคิว สรุปข้อความส่งเข้า LINE ร้านอัตโนมัติ',
        'สร้าง QR พร้อมเพย์คำนวณยอดโอนตามออเดอร์อัตโนมัติ (EMVCo แท้)',
        'เชื่อม Google Sheets CMS แก้ราคา เพิ่มเมนู กด "หมด" เองจากมือถือฟรีตลอดชีพ',
        'คู่มือการใช้งานภาษาไทย + ป้าย QR ตั้งโต๊ะแบบพรีเมียมพร้อมพิมพ์',
      ],
    },
    {
      id: 'business',
      name: 'Business — 2 ภาษา + ยิงแอด & โดเมน',
      badge: 'สำหรับร้านท่องเที่ยว & ยิงแอด',
      priceThb: 2990,
      turnaround: 'ส่งงานใน 48–72 ชม.',
      subtitle: 'เหมาะกับคลินิกความงาม พูลวิลล่า คาเฟ่ย่านนักท่องเที่ยว และแบรนด์ที่ต้องการยิงแอด Sale Page',
      features: [
        'ทุกอย่างในแพ็กเกจ Pro ครบชุด',
        'รองรับสลับ 2 ภาษา ไทย / อังกฤษ (TH / EN) ในหน้าเดียว',
        'ติดตั้ง Facebook Pixel, TikTok Pixel หรือ Google Analytics 4 พร้อมวัดผลแอด',
        'ช่วยตั้งค่าเชื่อมต่อโดเมนส่วนตัวของร้าน (.com / .th) ฟรีค่าแรง',
        'ดูแลปรับแก้ข้อมูลและให้คำปรึกษาฟรี 30 วันเต็ม',
      ],
    },
  ],
};
