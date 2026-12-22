#!/usr/bin/env node
/**
 * Embeds outreach/leads.json into outreach/hub.html so opening hub.html directly
 * via file:// works in any browser without CORS restrictions.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outreachDir = path.resolve(__dirname, '..', 'outreach');
const leadsPath = path.join(outreachDir, 'leads.json');
const hubPath = path.join(outreachDir, 'hub.html');

if (!fs.existsSync(leadsPath) || !fs.existsSync(hubPath)) {
  console.error('Missing outreach/leads.json or outreach/hub.html');
  process.exit(1);
}

const leadsRaw = fs.readFileSync(leadsPath, 'utf8').trim();
const hubRaw = fs.readFileSync(hubPath, 'utf8');
const markerStart = '/*__LEADS_START__*/';
const markerEnd = '/*__LEADS_END__*/';

const startIdx = hubRaw.indexOf(markerStart);
const endIdx = hubRaw.indexOf(markerEnd);
if (startIdx === -1 || endIdx === -1) {
  console.error('Markers not found in outreach/hub.html');
  process.exit(1);
}

const updated =
  hubRaw.slice(0, startIdx + markerStart.length) +
  `\n      const INITIAL_LEADS = ${leadsRaw};\n      ` +
  hubRaw.slice(endIdx);

fs.writeFileSync(hubPath, updated, 'utf8');
console.log('Synced outreach/leads.json into outreach/hub.html successfully.');
