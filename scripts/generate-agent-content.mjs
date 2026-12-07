#!/usr/bin/env node
/**
 * AXYM PORTAL — agent content generator (T-072/T-073 agentic support).
 *
 * Emits machine-readable companions for every portal page so AI agents can
 * read the documentation without a browser or JS evaluation:
 *
 *   site/data/pages.json    — full page content as pure JSON (one object per page)
 *   site/pages/<id>.md      — per-page markdown (title, description, text)
 *   site/llms.txt           — agent-discovery index (llms.txt convention)
 *   site/llms-full.txt      — full content, markdown
 *   site/agents.json        — machine index: every consumable endpoint + format
 *
 * Sources: site/assets/content.js (window.AXYM_PAGES) + site/data/releases.json
 * + site/data/capabilities.manifest.json. Run after any content edit; idempotent.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'site', 'assets', 'content.js');
const PAGES_DIR = join(ROOT, 'site', 'pages');
const DATA_DIR = join(ROOT, 'site', 'data');

// Load content.js with a window shim (it assigns window.AXYM_PAGES).
const windowShim = {};
const fn = new Function('window', readFileSync(CONTENT, 'utf8') + '\n;return window.AXYM_PAGES;');
const pages = fn.call({ window: windowShim }, windowShim) ?? (() => {
  globalThis.window = windowShim;
  return (new Function(readFileSync(CONTENT, 'utf8') + '\n;return window.AXYM_PAGES;'))();
})();

// Minimal, dependency-free HTML → text (tags stripped, entities decoded).
function htmlToText(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

mkdirSync(PAGES_DIR, { recursive: true });
mkdirSync(dirname(join(DATA_DIR, 'pages.json')), { recursive: true });

const pagesJson = {};
const llmsIndex = [];
const llmsFull = [];

for (const [id, page] of Object.entries(pages)) {
  const text = htmlToText(page.html ?? '');
  const title = page.title ?? id;
  const description = page.description ?? '';
  pagesJson[id] = {
    id,
    layout: page.layout ?? 'docs',
    nav: page.nav ?? '',
    title,
    description,
    html: page.html ?? '',
    text,
  };
  llmsFull.push(`# ${title}\n\n${description}\n\n${text}\n`);
  llmsIndex.push(`- [${title}](pages/${id}.md): ${description.slice(0, 110)}`);
}

// Per-page markdown files
for (const [id, page] of Object.entries(pagesJson)) {
  const md = `---\nid: ${page.id}\nlayout: ${page.layout}\ntitle: ${page.title}\n---\n\n${page.description}\n\n${page.text}\n`;
  writeFileSync(join(PAGES_DIR, `${id}.md`), md);
}

// pages.json — pure JSON, no JS evaluation needed
writeFileSync(join(DATA_DIR, 'pages.json'), JSON.stringify({
  generatedFrom: 'site/assets/content.js',
  pages: Object.fromEntries(Object.entries(pagesJson).map(([id, p]) => [id, {
    id: p.id, layout: p.layout, nav: p.nav, title: p.title, description: p.description, text: p.text,
  }])),
}, null, 2) + '\n');

// releases.json is already pure JSON; include it in the agent index later.

// llms.txt — agent discovery index
const capabilityManifest = JSON.parse(readFileSync(join(DATA_DIR, 'capabilities.manifest.json'), 'utf8'));
const releases = JSON.parse(readFileSync(join(DATA_DIR, 'releases.json'), 'utf8'));

// Interaction tiers — exploration safety. A capability is `read-only` only when
// every runnable `axym …` command is a whitelisted non-mutating invocation;
// anything else (and by default) is `action`. The audit fail-closes on
// over-labelling: a read-only capability must never contain an action command.
const MANIFEST_PATH = join(DATA_DIR, 'capabilities.manifest.json');
const READ_ONLY_CMD = /^axym\s+(--features\b|--help\b|-h\b|--version\b|-v\b|doctor\b|rsi\s+doctor\b)/;
function classifyInteraction(cap) {
  const cmds = [...(cap.commands ?? []), ...(cap.command ? [cap.command] : [])].map((c) => String(c).trim());
  const axymCmds = cmds.filter((c) => /^axym\s/.test(c));
  if (axymCmds.length === 0) return 'action';
  return axymCmds.every((c) => READ_ONLY_CMD.test(c)) ? 'read-only' : 'action';
}
for (const cap of capabilityManifest.capabilities ?? []) {
  cap.interaction = classifyInteraction(cap);
}
writeFileSync(MANIFEST_PATH, JSON.stringify(capabilityManifest, null, 2) + '\n');

// Atom release feed — for feed readers, notification bots and anything that
// wants releases pushed rather than polled.
const SITE_BASE = 'https://www.irshadpc.in/axym-release/';
const escXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const history = (releases.history ?? []).slice(0, 20);
const feedEntries = history.map((h) => `  <entry>
    <id>${SITE_BASE}#releases-${escXml(h.tag ?? h.version)}</id>
    <title>${escXml(h.name ?? h.tag ?? h.version)}</title>
    <updated>${escXml(h.date)}T00:00:00Z</updated>
    <link rel="alternate" href="${SITE_BASE}#releases"/>
    <summary>${escXml(h.note ?? '')}</summary>
  </entry>`).join('\n');
const feedXml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Axym releases</title>
  <id>${SITE_BASE}</id>
  <updated>${escXml(history[0]?.date ?? releases.generatedAt?.slice(0, 10) ?? '1970-01-01')}T00:00:00Z</updated>
  <link rel="self" href="${SITE_BASE}feed.xml"/>
  <link rel="alternate" href="${SITE_BASE}#releases"/>
${feedEntries}
</feed>
`;
writeFileSync(join(ROOT, 'site', 'feed.xml'), feedXml);

const llmsTxt = [
  '# Axym — local-first autonomous engineering system',
  '',
  'Axym is a local-first autonomous engineering system: give it a goal in plain',
  'English and it plans, implements, reviews, secures and tests the work under',
  'governed approval gates, on your machine. The TUI is a standalone terminal',
  'agent; the Desktop app is the full engineering pipeline.',
  '',
  'This portal documents the released TUI and the governed RSI',
  '(recursive self-improvement) capability: autonomous improvement cycles with',
  'provider choice, private holdouts, statistical acceptance proof and',
  'Ed25519-signed receipts.',
  '',
  '## Machine-readable data',
  '',
  '- [Capabilities manifest](data/capabilities.manifest.json): every user-facing capability with what/why/how/commands/surfaces/limitations and an interaction tier (read-only vs action) per entry (pure JSON).',
  '- [Releases](data/releases.json): released versions, dates, platforms, SHA-256 digests (pure JSON).',
  '- [Page content](data/pages.json): every documentation page as pure JSON (title, description, text).',
  '- [Full pages](llms-full.txt): all documentation pages as plain text.',
  '- [Release feed](feed.xml): Atom feed of published releases.',
  '- [Security contact](.well-known/security.txt): how to report security issues.',
  '',
  '## Documentation pages',
  '',
  ...llmsIndex,
  '',
  '## How to verify a download',
  '',
  'Each release publishes SHA256SUMS.txt; verify archives before running them.',
  'The TUI is a single static binary — no installer, no Node.js required.',
  '',
].join('\n') + '\n';
const SITE_DIR = join(ROOT, 'site');
writeFileSync(join(SITE_DIR, 'llms.txt'), llmsTxt);
writeFileSync(join(SITE_DIR, 'llms-full.txt'), llmsFull.join('\n\n') + '\n');

// agents.json — machine index of every consumable endpoint
const agentsIndex = {
  schemaVersion: 1,
  site: 'https://www.irshadpc.in/axym-release/',
  description: 'Machine-readable companions for the Axym documentation portal. All endpoints are static files — no auth, no JS evaluation required.',
  endpoints: [
    { path: 'data/capabilities.manifest.json', format: 'json', description: 'Every user-facing capability: what_it_is, why_it_matters, use_it, commands, surfaces, limitations per entry.' },
    { path: 'data/releases.json', format: 'json', description: 'Released versions, dates, platforms, SHA-256 digests.' },
    { path: 'data/pages.json', format: 'json', description: 'Every documentation page as pure JSON (title, description, text).' },
    { path: 'data/proofs.manifest.json', format: 'json', description: 'Captured proof sequences (story chapters) for the verified races.' },
    { path: 'llms-full.txt', format: 'text', description: 'All documentation pages as plain text.' },
    { path: 'llms.txt', format: 'text', description: 'Agent-discovery index (this file lists pages and data endpoints).' },
    { path: 'feed.xml', format: 'xml', description: 'Atom feed of published releases — subscribe instead of polling releases.json.' },
    { path: '.well-known/security.txt', format: 'text', description: 'Security contact and reporting policy.' },
    ...Object.keys(pagesJson).map((id) => ({ path: `pages/${id}.md`, format: 'markdown', description: pagesJson[id]?.title ?? id })),
  ],
  notes: 'content.js is the human SPA data (JS assignment); prefer the JSON endpoints for machine reads.',
};
writeFileSync(join(ROOT, 'site', 'agents.json'), JSON.stringify(agentsIndex, null, 2) + '\n');

console.log(`agent content generated: ${Object.keys(pagesJson).length} pages, llms.txt, llms-full.txt, agents.json`);
