#!/usr/bin/env node
/**
 * Syncs ALL shop configs in src/data/shops/*.json + outreach/email-sent-log.json
 * into outreach/hub.html so the operator has a private 1-click local dashboard
 * covering all Thai, Expat Thailand (PromptPay), and Global USD leads.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const shopsDir = path.join(rootDir, 'src', 'data', 'shops');
const outreachDir = path.join(rootDir, 'outreach');
const sentLogPath = path.join(outreachDir, 'email-sent-log.json');
const hubPath = path.join(outreachDir, 'hub.html');

const BASE_URL = 'https://hiwyamroll.github.io/promptshop';

function flattenSent() {
  const map = new Map();
  if (!fs.existsSync(sentLogPath)) return map;
  try {
    const raw = JSON.parse(fs.readFileSync(sentLogPath, 'utf8'));
    for (const entry of Array.isArray(raw) ? raw : [raw]) {
      if (entry && Array.isArray(entry.value)) {
        for (const sub of entry.value) {
          if (sub.slug) map.set(sub.slug, sub.sentAt || 'sent');
        }
      } else if (entry && entry.slug) {
        map.set(entry.slug, entry.sentAt || 'sent');
      }
    }
  } catch {}
  return map;
}

const sentMap = flattenSent();
const shopFiles = fs.readdirSync(shopsDir).filter((f) => f.endsWith('.json')).sort();

const rows = shopFiles.map((file) => {
  const s = JSON.parse(fs.readFileSync(path.join(shopsDir, file), 'utf8'));
  const currency = s.currency || 'THB';
  const defaultLang = s.defaultLang || 'th';
  const market =
    currency !== 'THB' ? 'global' : defaultLang === 'en' ? 'expat-th' : 'thai';
  const demoUrl = `${BASE_URL}/#/s/${s.slug}`;
  const posterUrl = `${BASE_URL}/#/poster/${s.slug}`;
  const waDigits = String(s.whatsappNumber || '').replace(/\D+/g, '');
  const pitch =
    market === 'thai'
      ? `สวัสดีครับทีมงาน ${s.name} 🙏 ผมลองทำเว็บตัวอย่างเฉพาะของทางร้านมาให้ลองกดเล่นฟรีครับ (จ่ายครั้งเดียวจบเริ่ม 990-2,990฿ ไม่มีรายเดือน แก้ราคาเองผ่าน Google Sheet ได้): 👉 ${demoUrl} หากสนใจติดต่อ LINE: nuwissanu251148 หรือตอบกลับได้เลยครับ`
      : market === 'expat-th'
        ? `Hi ${s.name} team! I built a free working mobile direct-booking & PromptPay QR demo for your business (0% OTA commission, 990-2,990 THB one-time, 0 THB/mo hosting): ${demoUrl} — Reply YES to customize or REMOVE to delete!`
        : `Hi ${s.name} team! I built a free working mobile storefront & WhatsApp booking demo for your business ($49-$149 one-time, $0/mo hosting + Google Sheets CMS): ${demoUrl} — Reply YES to customize or REMOVE to delete!`;

  return {
    slug: s.slug,
    name: s.name,
    district: s.district || '',
    template: s.template,
    market,
    currency,
    email: s.contactEmail || '',
    whatsapp: waDigits,
    demoUrl,
    posterUrl,
    emailSentAt: sentMap.get(s.slug) || '',
    pitch,
  };
});

const html = `<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PromptShop Studio — Revenue &amp; ${rows.length}-Lead Command Center (Private)</title>
  <style>
    :root { --bg:#f4f7f6; --card:#fff; --ink:#0b2923; --muted:#5a6c68; --accent:#059669; --border:#dce4e1; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:'IBM Plex Sans Thai','Segoe UI',system-ui,sans-serif; background:var(--bg); color:var(--ink); }
    .wrap { max-width:1180px; margin:0 auto; padding:20px 16px 64px; }
    .hero { background:#0b2923; color:#fff; border-radius:20px; padding:22px 24px; display:flex; flex-wrap:wrap; justify-content:space-between; gap:14px; align-items:center; }
    .hero h1 { margin:0; font-size:21px; }
    .hero p { margin:4px 0 0; font-size:12.5px; color:#a7f3d0; }
    .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:10px; margin-top:14px; }
    .stat { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:12px 14px; }
    .stat .l { font-size:11.5px; color:var(--muted); }
    .stat .v { font-size:22px; font-weight:800; margin-top:2px; }
    .bar { margin-top:14px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; }
    .pills { display:flex; flex-wrap:wrap; gap:6px; }
    .btn { border:1px solid var(--border); background:#fff; color:var(--ink); padding:7px 12px; border-radius:10px; font-size:12px; font-weight:700; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; gap:5px; }
    .btn:hover { background:#f1f5f9; }
    .btn.active, .btn.dark { background:#0b2923; color:#fff; border-color:#0b2923; }
    .btn.green { background:#059669; color:#fff; border-color:#059669; }
    .btn.wa { background:#25d366; color:#fff; border-color:#25d366; }
    input.search { padding:8px 12px; border:1px solid var(--border); border-radius:10px; font-size:12.5px; min-width:240px; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(330px,1fr)); gap:12px; margin-top:14px; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:14px; display:flex; flex-direction:column; gap:8px; }
    .top { display:flex; justify-content:space-between; gap:8px; align-items:flex-start; }
    .tag { font-size:10.5px; font-weight:700; padding:2px 8px; border-radius:99px; background:#ecfdf5; color:#065f46; white-space:nowrap; }
    .tag.expat { background:#fef3c7; color:#92400e; }
    .tag.global { background:#e0f2fe; color:#075985; }
    .tag.sent { background:#d1fae5; color:#065f46; }
    .meta { font-size:11.5px; color:var(--muted); }
    .acts { display:flex; flex-wrap:wrap; gap:6px; margin-top:auto; padding-top:4px; }
    .toast { position:fixed; bottom:18px; right:18px; background:#0b2923; color:#fff; padding:10px 16px; border-radius:10px; font-size:12.5px; font-weight:700; opacity:0; transition:opacity .2s; pointer-events:none; }
    .toast.show { opacity:1; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <div>
        <h1>PromptShop Studio — Global Revenue Command Center (Private)</h1>
        <p>รวม Spec-Demo ทั้งหมด ${rows.length} ร้าน • ปุ่มกดเปิด WhatsApp / Demo / คัดลอก Pitch ใน 1 คลิก</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn green" href="${BASE_URL}/" target="_blank">เว็บไทย</a>
        <a class="btn green" href="${BASE_URL}/#/en" target="_blank">เว็บ EN</a>
        <a class="btn" href="${BASE_URL}/#/try" target="_blank">30s Builder</a>
        <a class="btn" href="${BASE_URL}/#/free-qr" target="_blank">Free QR Tool</a>
        <a class="btn" href="${BASE_URL}/#/villa" target="_blank">Villas</a>
        <a class="btn" href="${BASE_URL}/#/clinic" target="_blank">Clinics</a>
        <a class="btn" href="${BASE_URL}/#/invoice" target="_blank">ใบเสนอราคา / QR มัดจำ</a>
      </div>
    </div>

    <div class="stats">
      <div class="stat"><div class="l">Spec-Demos ออนไลน์</div><div class="v">${rows.length}</div></div>
      <div class="stat"><div class="l">Expat ไทย (PromptPay)</div><div class="v" style="color:#b45309">${rows.filter((r) => r.market === 'expat-th').length}</div></div>
      <div class="stat"><div class="l">ธุรกิจไทย (PromptPay)</div><div class="v" style="color:#059669">${rows.filter((r) => r.market === 'thai').length}</div></div>
      <div class="stat"><div class="l">ตลาดโลก (USD/SGD/AUD)</div><div class="v" style="color:#0369a1">${rows.filter((r) => r.market === 'global').length}</div></div>
      <div class="stat"><div class="l">มีเบอร์ WhatsApp พร้อมทัก</div><div class="v" style="color:#16a34a">${rows.filter((r) => r.whatsapp).length}</div></div>
    </div>

    <div class="bar">
      <div class="pills" id="filters">
        <button class="btn active" data-f="all">ทั้งหมด (${rows.length})</button>
        <button class="btn" data-f="expat-th">Expat ไทย (PromptPay)</button>
        <button class="btn" data-f="thai">ไทย High-Ticket</button>
        <button class="btn" data-f="global">ตลาดโลก (USD)</button>
        <button class="btn" data-f="wa">มี WhatsApp</button>
        <button class="btn" data-f="unsent">ยังไม่ส่งเมล</button>
      </div>
      <input class="search" id="q" placeholder="ค้นหาชื่อร้าน / เมือง / อีเมล..." />
    </div>

    <div class="grid" id="grid"></div>
  </div>
  <div class="toast" id="toast">คัดลอกข้อความเรียบร้อย!</div>
  <script>
    const DATA = ${JSON.stringify(rows)};
    let activeFilter = 'all';
    const grid = document.getElementById('grid');
    const qInput = document.getElementById('q');
    const toast = document.getElementById('toast');

    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 1600);
    }

    function copyPitch(idx) {
      navigator.clipboard.writeText(DATA[idx].pitch).then(() => showToast('คัดลอกข้อความเสนอขายแล้ว!'));
    }

    function render() {
      const q = qInput.value.trim().toLowerCase();
      const filtered = DATA.map((r, idx) => ({ r, idx })).filter(({ r }) => {
        if (activeFilter === 'wa' && !r.whatsapp) return false;
        if (activeFilter === 'unsent' && r.emailSentAt) return false;
        if (['expat-th', 'thai', 'global'].includes(activeFilter) && r.market !== activeFilter) return false;
        if (!q) return true;
        return (r.name + ' ' + r.district + ' ' + r.email + ' ' + r.slug).toLowerCase().includes(q);
      });

      grid.innerHTML = filtered.map(({ r, idx }) => {
        const mTag = r.market === 'expat-th' ? '<span class="tag expat">Expat TH • PromptPay</span>'
          : r.market === 'global' ? '<span class="tag global">Global • ' + r.currency + '</span>'
          : '<span class="tag">Thai • PromptPay</span>';
        const sTag = r.emailSentAt ? '<span class="tag sent">ส่งเมลแล้ว ✓</span>' : '';
        const waBtn = r.whatsapp
          ? '<a class="btn wa" target="_blank" href="https://wa.me/' + r.whatsapp + '?text=' + encodeURIComponent(r.pitch) + '">WhatsApp ทันที</a>'
          : '';
        return '<div class="card">'
          + '<div class="top"><div><strong>' + r.name + '</strong><div class="meta">' + r.district + (r.email ? ' • ' + r.email : '') + '</div></div><div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;">' + mTag + sTag + '</div></div>'
          + '<div class="acts">'
          + '<a class="btn dark" target="_blank" href="' + r.demoUrl + '">เปิดเดโม</a>'
          + '<a class="btn" target="_blank" href="' + r.posterUrl + '">QR ป้าย</a>'
          + waBtn
          + '<button class="btn" onclick="copyPitch(' + idx + ')">คัดลอก Pitch</button>'
          + '</div></div>';
      }).join('');
    }

    document.getElementById('filters').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-f]');
      if (!btn) return;
      document.querySelectorAll('#filters button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.f;
      render();
    });
    qInput.addEventListener('input', render);
    render();
  </script>
</body>
</html>
`;

fs.writeFileSync(hubPath, html, 'utf8');
console.log(`Synced ${rows.length} live shops (${rows.filter((r) => r.whatsapp).length} with WhatsApp) into ${hubPath}`);
