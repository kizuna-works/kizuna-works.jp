// Builds dist/plugins/search-index.json: the sentences of every product page, for the
// keyword boxes on /plugins/ and /plugins/problems/.
//
// Why (2026-11-30): the boxes only searched the card copy (name, description, problem
// statement). Features that are described only on the product page — the UPDATE box,
// "主な機能", the FAQ — could not be found, so visitors asked by mail instead
// (e.g. "ふりがな" lived only in the lookup-add v1.2.0 UPDATE box).
//
// Runs after `astro build` (postbuild) and reads the built HTML, so it sees exactly the
// text a visitor sees. Sections that are the same on every page (install steps, plans,
// security, share, CTA, related products) are dropped: they would make words such as
// 「読み込む」 or 「無料」 match every product.
//
// Output: { generated, pages: { <slug>: [sentence, ...] } }. The client normalises the
// text itself (kana, width, case), so the file keeps the sentences as written for the
// hit snippet. Set DIST to read a build written somewhere else (default: ./dist).
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = process.env.DIST || join(root, 'dist');
const pluginsDir = join(dist, 'plugins');
const outFile = join(pluginsDir, 'search-index.json');

// Directories under /plugins/ that are not product pages.
const NOT_PRODUCTS = new Set([
  'problems', 'ranking', 'supporter', 'premium-trial', 'kizuna-pro', 'compare', 'en',
]);

// h2 headings whose section is boilerplate (same wording on every product page).
const BOILERPLATE_H2 =
  /インストール|導入手順|プランについて|料金|価格|セキュリティ|データの取り扱い|関連|シェア|あわせて|ダウンロード|更新方法|動作環境/;

// Per-page cap. A few long pages would otherwise dominate the file size.
const MAX_SENTENCES = 400;
const MIN_LEN = 6;

if (!existsSync(pluginsDir)) {
  console.log('[gen-plugin-search-index] dist/plugins not found — skipped');
  process.exit(0);
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rarr: '→', larr: '←', times: '×', yen: '¥', hellip: '…', mdash: '—', ndash: '–' };
function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

/** Removes every element with the given tag (non-nested use only: script, style, svg...). */
function dropTag(html, tag) {
  return html.replace(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}>`, 'gi'), ' ');
}

/** Removes the element that opens at `start` (a `<section` / `<div` / `<ol`...), honouring nesting. */
function dropElementAt(html, start) {
  const tag = /^<([a-z0-9]+)/i.exec(html.slice(start))[1].toLowerCase();
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
  re.lastIndex = start;
  let depth = 0;
  let m;
  while ((m = re.exec(html))) {
    if (m[1]) depth--;
    else if (!m[0].endsWith('/>')) depth++;
    if (depth === 0) return html.slice(0, start) + ' ' + html.slice(re.lastIndex);
  }
  return html.slice(0, start);
}

/** Drops every element whose opening tag matches `openRe` (e.g. a class name). */
function dropElements(html, openRe) {
  let guard = 0;
  for (;;) {
    const m = openRe.exec(html);
    openRe.lastIndex = 0;
    if (!m || ++guard > 200) return html;
    html = dropElementAt(html, m.index);
  }
}

function extract(html) {
  const main = /<main\b[\s\S]*<\/main>/i.exec(html);
  if (!main) return [];
  let h = main[0];
  for (const t of ['script', 'style', 'svg', 'noscript', 'template', 'button']) h = dropTag(h, t);
  // Shared components and the install steps.
  h = dropElements(h, /<(?:section|div|ol|nav|aside)\b[^>]*class="[^"]*\b(?:sb-section|share-section|plugin-articles|afp-cta|steps-list|related[\w-]*|supporter-cta[\w-]*|scta[\w-]*|trial-banner[\w-]*|ext-notice[\w-]*|breadcrumb[\w-]*)\b[^"]*"[^>]*>/i);

  // Split into h2 blocks and drop the boilerplate ones.
  const blocks = h.split(/(?=<h2\b)/i);
  const kept = blocks.filter((b) => {
    const m = /^<h2\b[^>]*>([\s\S]*?)<\/h2>/i.exec(b);
    if (!m) return true;
    const title = decode(m[1].replace(/<[^>]+>/g, '')).trim();
    return !BOILERPLATE_H2.test(title);
  });

  const text = decode(
    kept
      .join(' ')
      // Block boundaries become sentence boundaries.
      .replace(/<\/?(?:p|li|h[1-6]|dt|dd|tr|td|th|figcaption|summary|div|section|blockquote|br)\b[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  );

  const out = [];
  const seen = new Set();
  for (const line of text.split('\n')) {
    // Keep the 。 with its sentence; split after ！？ too.
    for (let s of line.split(/(?<=[。！？])/)) {
      s = s.replace(/\s+/g, ' ').trim();
      if (s.length < MIN_LEN || seen.has(s)) continue;
      seen.add(s);
      out.push(s);
      if (out.length >= MAX_SENTENCES) return out;
    }
  }
  return out;
}

const pages = {};
let count = 0;
for (const e of readdirSync(pluginsDir, { withFileTypes: true })) {
  if (!e.isDirectory() || NOT_PRODUCTS.has(e.name)) continue;
  const file = join(pluginsDir, e.name, 'index.html');
  if (!existsSync(file)) continue;
  const sentences = extract(readFileSync(file, 'utf8'));
  if (!sentences.length) continue;
  pages[e.name] = sentences;
  count++;
}

const json = JSON.stringify({ generated: new Date().toISOString(), pages });
writeFileSync(outFile, json);
console.log(`[gen-plugin-search-index] ${count} pages, ${(json.length / 1024).toFixed(0)} KB → dist/plugins/search-index.json`);
