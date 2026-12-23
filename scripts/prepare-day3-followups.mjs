#!/usr/bin/env node
/**
 * PromptShop Studio — Day-3 Follow-Up Draft Generator (Local Only)
 * Reads outreach/email-sent-log.json, skips bounced addresses, and outputs
 * ready-to-draft Day-3 polite follow-up manifests + UTF-8 Markdown bodies
 * (strictly drafts only — never sends emails without explicit user approval).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outreachDir = path.join(rootDir, 'outreach');
const sentLogPath = path.join(outreachDir, 'email-sent-log.json');
const outBodyDir = path.join(outreachDir, 'followup-bodies');
const outManifestPath = path.join(outreachDir, 'day3-followup-manifest.json');

const BOUNCED_EMAILS = new Set(['monkeybikescnx@gmail.com']);

function flattenSentLog(raw) {
  const list = [];
  for (const entry of Array.isArray(raw) ? raw : [raw]) {
    if (entry && Array.isArray(entry.value)) {
      list.push(...entry.value);
    } else if (entry && entry.to) {
      list.push(entry);
    }
  }
  return list;
}

function cleanSubject(str) {
  return str
    .replace(/[%"]/g, '')
    .replace(/[&|<>]/g, ' and ')
    .replace(/\s+/g, ' ')
    .trim();
}

function main() {
  if (!fs.existsSync(sentLogPath)) {
    console.error('Missing outreach/email-sent-log.json');
    process.exit(1);
  }
  const raw = JSON.parse(fs.readFileSync(sentLogPath, 'utf8'));
  const entries = flattenSentLog(raw);

  fs.mkdirSync(outBodyDir, { recursive: true });
  const seenEmails = new Set();
  const manifest = [];

  for (const item of entries) {
    const email = String(item.to || '').trim().toLowerCase();
    if (!email || BOUNCED_EMAILS.has(email) || seenEmails.has(email)) continue;
    seenEmails.add(email);

    const market = String(item.market || 'thai-high-ticket');
    const isEnglish = market.startsWith('expat') || market.startsWith('global');
    const isGlobalUsd = market.startsWith('global');
    const displayName = item.name || item.slug;

    const subject = cleanSubject(
      isEnglish
        ? `Quick check on the free mobile demo I built for ${displayName}`
        : `สอบถามเพิ่มเติมเรื่องเว็บตัวอย่างฟรีที่ทำไว้ให้ ${displayName} ครับ`,
    );

    const body = isEnglish
      ? [
          `Hi ${displayName} team,`,
          '',
          `Just a quick polite bump in case my earlier email got buried during the busy holiday week.`,
          '',
          `Your custom mobile preview is still live to test on your phone:`,
          `👉 ${item.demoUrl}`,
          '',
          isGlobalUsd
            ? `If you want us to swap in your real photos, prices, and WhatsApp link (**$49–$149 one-time, $0/month hosting forever**), just reply **YES** and we can launch within 24–48 hours.`
            : `If you want us to swap in your real photos, prices, WhatsApp/LINE, and Thai PromptPay QR (**990–2,990 THB one-time, 0 THB/month hosting forever**), just reply **YES** and we can have it live within 24 hours.`,
          '',
          `No worries at all if the timing isn't right — reply **REMOVE** and I will take the preview down immediately.`,
          '',
          'Warm regards,',
          '**PromptShop Studio**',
          'Portfolio & 12-Industry Gallery: https://hiwyamroll.github.io/promptshop/#/en',
        ].join('\n')
      : [
          `สวัสดีครับทีมงาน ${displayName} 🙏`,
          '',
          `ขออนุญาตทักมาสอบถามเพิ่มเติมสั้นๆ จากลิงก์เว็บตัวอย่างฟรีที่ส่งให้ก่อนหน้านี้ครับ เผื่ออีเมลฉบับแรกตกหล่นในช่วงงานยุ่ง:`,
          `👉 ${item.demoUrl}`,
          '',
          `หากทางร้านอยากให้ลองปรับใส่รูปจริง เมนู/ราคาจริง และเชื่อม LINE OA + Google Sheets (จ่ายครั้งเดียวจบเริ่ม 990–2,990 บาท ไม่มีค่ารายเดือน) ตอบกลับ **สนใจ** หรือทัก **LINE ID: \`nuwissanu251148\`** (https://line.me/ti/p/~nuwissanu251148) ได้เลยครับ ส่งงานไวใน 24–48 ชม.`,
          '',
          `แต่หากยังไม่สะดวก แจ้งตอบกลับให้ลบหน้าตัวอย่างออกได้ทันทีเลยครับ ขอบคุณมากครับ 🙏`,
          '',
          '**PromptShop Studio**',
          'https://hiwyamroll.github.io/promptshop/',
        ].join('\n');

    const bodyFile = path.join(outBodyDir, `${item.slug}-day3.md`);
    fs.writeFileSync(bodyFile, body, 'utf8');
    manifest.push({
      slug: item.slug,
      name: displayName,
      market,
      to: item.to,
      followUpDate: item.followUpDate || '2026-12-26',
      subject,
      bodyFile,
      demoUrl: item.demoUrl,
    });
  }

  fs.writeFileSync(outManifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`Prepared ${manifest.length} Day-3 follow-up messages -> ${outManifestPath}`);
}

main();
