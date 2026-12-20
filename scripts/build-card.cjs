// Builds the animated DocxToWP profile card for github.com/docxtowp.
// Usage (from the github-profile folder): node scripts/build-card.cjs assets/docxtowp-profile.svg
//
// Facts on the card come from the free plugin's readme.txt and the Pro docs.
// Reviews are quoted word for word from wordpress.org/plugins/docxtowp/#reviews
// (fetched 20 Dec 2026). No prices on the card: they change on 1 Feb 2027.
const fs = require('fs');
const out = process.argv[2];
if (!out) { console.error('usage: node scripts/build-card.cjs assets/docxtowp-profile.svg'); process.exit(1); }

const W = 1000;
const CX = W / 2;
const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Rough text width, used to size chips and wrap reviews. Chip labels also get
// textLength, so the padding stays exact whatever font GitHub's viewer has.
const em = (ch) => {
  if (" ilj.,'|!:;".includes(ch)) return 0.28;
  if ('ftr()[]/'.includes(ch)) return 0.37;
  if ('mwMW'.includes(ch)) return 0.86;
  if (/[A-Z]/.test(ch)) return 0.64;
  if (/[0-9]/.test(ch)) return 0.56;
  return 0.54;
};
const textW = (s, size, bold = false) => [...s].reduce((a, c) => a + em(c), 0) * size * (bold ? 1.06 : 1);
const wrap = (s, size, max) => {
  const lines = []; let line = '';
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (textW(next, size) > max && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
};

// Folded D mark, 64x64 source, from brand/docxtowp-mark.svg.
const mark = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${(size / 64).toFixed(4)})"><rect width="64" height="64" rx="15" fill="url(#mk)"/><path fill-rule="evenodd" fill="#fff" d="M25 12H33C45.2 12 53 20.9 53 32S45.2 52 33 52H17V20ZM24.5 19.5H32.5C40 19.5 45.5 24.6 45.5 32S40 44.5 32.5 44.5H24.5Z"/><path d="M17 20L25 12V17.5A2.5 2.5 0 0 1 22.5 20Z" fill="#f0a32a"/><rect x="28.5" y="26.5" width="11" height="2.8" rx="1.4" fill="#fff"/><rect x="28.5" y="31.2" width="8.5" height="2.8" rx="1.4" fill="#fff" fill-opacity=".85"/><rect x="28.5" y="35.9" width="10" height="2.8" rx="1.4" fill="#fff" fill-opacity=".7"/></g>`;

// Centred section label with a short rule on each side.
const eyebrow = (y, label, d) => {
  const w = textW(label, 12, true) + label.length * 3; // letter-spacing 3
  return `<g class="r" style="--d:${d}s"><rect x="${(CX - w / 2 - 44).toFixed(1)}" y="${y - 5}" width="30" height="1.4" fill="#7cc0ff" fill-opacity=".6"/><rect x="${(CX + w / 2 + 14).toFixed(1)}" y="${y - 5}" width="30" height="1.4" fill="#7cc0ff" fill-opacity=".6"/><text x="${CX}" y="${y}" font-size="12" font-weight="700" letter-spacing="3" text-anchor="middle" fill="#7cc0ff">${esc(label)}</text></g>`;
};

const ACCENTS = ['#7cc0ff', '#f0a32a', '#34d399', '#a78bfa', '#f472b6', '#22d3ee'];
let y = 0; // layout cursor
const parts = [];

/* ── Header ─────────────────────────────────────────────────────────────── */
y = 50;
parts.push(`<g class="r" style="--d:.1s">
<circle cx="${CX}" cy="${y + 36}" r="46" fill="#2271b1" opacity=".5" filter="url(#soft)" class="pulse"/>
${mark(CX - 36, y, 72)}
<text x="${CX}" y="${y + 132}" font-size="48" font-weight="800" letter-spacing="-1" text-anchor="middle" fill="#ffffff">DocxTo<tspan fill="#7cc0ff">WP</tspan></text>
<text x="${CX}" y="${y + 166}" font-size="18" text-anchor="middle" fill="#c8d6f0">Import Word, Google Docs and Markdown into WordPress posts and pages</text>
<text xml:space="preserve" x="${CX}" y="${y + 204}" font-size="14.5" text-anchor="middle" fill="#dbe7ff"><tspan fill="#f0a32a" letter-spacing="1">★★★★★</tspan>  5 out of 5 on WordPress.org<tspan fill="#4b6a99">     |     </tspan>200+ active installs<tspan fill="#4b6a99">     |     </tspan>Free, no account needed</text>
</g>`);
y += 236;
parts.push(`<rect x="50" y="${y}" width="900" height="1" fill="#7cc0ff" fill-opacity=".22"/>`);

/* ── Live import demo ───────────────────────────────────────────────────── */
y += 44;
parts.push(eyebrow(y, 'LIVE IMPORT', 0.3));
parts.push(`<text x="${CX}" y="${y + 24}" font-size="14" text-anchor="middle" fill="#8fa6cc" class="r" style="--d:.3s">Your document in, real WordPress blocks out</text>`);
y += 44;
const DY = y - 214; // the demo was drawn with its windows at y=214
parts.push(`<g class="r" style="--d:.4s"><g transform="translate(0 ${DY})">
<rect x="62" y="214" width="360" height="400" rx="12" fill="#081a31" stroke="#7cc0ff" stroke-opacity=".3"/>
<circle cx="82" cy="232" r="4.5" fill="#f87171"/><circle cx="98" cy="232" r="4.5" fill="#fbbf24"/><circle cx="114" cy="232" r="4.5" fill="#34d399"/>
<rect x="196" y="221" width="62" height="22" rx="6" fill="#2271b1" fill-opacity=".45"/>
<text x="227" y="236" font-size="11.5" font-weight="700" text-anchor="middle" fill="#ffffff">.docx</text>
<text x="290" y="236" font-size="11.5" text-anchor="middle" fill="#8fa6cc">.md</text>
<text x="360" y="236" font-size="11.5" text-anchor="middle" fill="#8fa6cc">Docs link</text>
<rect x="82" y="266" width="320" height="330" rx="4" fill="#f8fafc"/>
<rect x="100" y="286" width="200" height="14" rx="3" fill="#1e293b"/>
<rect x="100" y="314" width="270" height="7" rx="3" fill="#94a3b8"/>
<rect x="100" y="328" width="250" height="7" rx="3" fill="#94a3b8"/>
<rect x="100" y="342" width="180" height="7" rx="3" fill="#94a3b8"/>
<rect x="100" y="362" width="130" height="80" rx="4" fill="#dbeafe"/>
<circle cx="204" cy="382" r="9" fill="#f0a32a"/>
<path d="M100 442L140 398L168 424L186 408L230 442Z" fill="#3a8fd3"/>
<rect x="100" y="450" width="96" height="6" rx="3" fill="#cbd5e1"/>
<circle cx="252" cy="374" r="3.5" fill="#475569"/><rect x="262" y="371" width="110" height="7" rx="3" fill="#94a3b8"/>
<circle cx="252" cy="394" r="3.5" fill="#475569"/><rect x="262" y="391" width="90" height="7" rx="3" fill="#94a3b8"/>
<circle cx="268" cy="414" r="3" fill="#64748b"/><rect x="278" y="411" width="80" height="7" rx="3" fill="#94a3b8"/>
<rect x="100" y="470" width="284" height="66" rx="3" fill="#ffffff" stroke="#94a3b8"/>
<rect x="100.5" y="470.5" width="283" height="21" fill="#bfdbfe"/>
<path d="M100 492H384M100 514H384M195 470V536M290 470V536" stroke="#94a3b8"/>
<rect x="100" y="550" width="220" height="7" rx="3" fill="#94a3b8"/>
<text x="325" y="556" font-size="11" font-weight="700" fill="#2271b1">1</text>
<rect x="100" y="572" width="60" height="1.2" fill="#94a3b8"/>
<rect x="100" y="580" width="170" height="5" rx="2.5" fill="#cbd5e1"/>
<g clip-path="url(#page)"><rect class="scan" x="82" y="250" width="320" height="44" fill="url(#scanG)"/></g>

<path d="M432 414H566" stroke="#7cc0ff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="4 6"/>
<path d="M560 406L570 414L560 422" fill="none" stroke="#7cc0ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<circle class="flow" style="--f:0s" cx="440" cy="414" r="4" fill="#7cc0ff"/>
<circle class="flow" style="--f:.6s" cx="440" cy="414" r="4" fill="#f0a32a"/>
<circle class="flow" style="--f:1.2s" cx="440" cy="414" r="4" fill="#7cc0ff"/>
<circle cx="500" cy="372" r="30" fill="#2271b1" opacity=".45" filter="url(#soft)" class="pulse"/>
${mark(476, 348, 48)}
<text x="500" y="452" font-size="13" font-weight="700" text-anchor="middle" fill="#e6efff">DocxToWP</text>
<text x="500" y="470" font-size="11.5" text-anchor="middle" fill="#8fa6cc">one click</text>

<rect x="578" y="214" width="360" height="400" rx="12" fill="#081a31" stroke="#7cc0ff" stroke-opacity=".3"/>
<circle cx="598" cy="232" r="4.5" fill="#f87171"/><circle cx="614" cy="232" r="4.5" fill="#fbbf24"/><circle cx="630" cy="232" r="4.5" fill="#34d399"/>
<text x="758" y="236" font-size="11.5" font-weight="600" text-anchor="middle" fill="#c8d6f0">Block editor</text>
<rect x="878" y="222" width="46" height="20" rx="5" fill="#2271b1"/>
<text x="901" y="236" font-size="10.5" font-weight="700" text-anchor="middle" fill="#ffffff">Draft</text>
<rect x="598" y="266" width="320" height="330" rx="4" fill="#eef2f7"/>
${[
  ['b1', 276, 42, 'HEADING', '<rect x="626" y="292" width="180" height="13" rx="3" fill="#1e293b"/>'],
  ['b2', 326, 48, 'PARAGRAPH', '<rect x="626" y="340" width="230" height="7" rx="3" fill="#94a3b8"/><rect x="626" y="354" width="200" height="7" rx="3" fill="#94a3b8"/>'],
  ['b3', 382, 72, 'IMAGE', '<rect x="626" y="390" width="100" height="56" rx="4" fill="#dbeafe"/><circle cx="706" cy="404" r="7" fill="#f0a32a"/><path d="M626 446L656 414L678 434L692 422L726 446Z" fill="#3a8fd3"/><text x="740" y="424" font-size="11" fill="#475569">alt="Launch chart"</text><text x="740" y="440" font-size="11" fill="#475569">caption kept</text>'],
  ['b4', 462, 62, 'TABLE', '<rect x="626" y="476" width="230" height="40" fill="#ffffff" stroke="#94a3b8"/><rect x="626.5" y="476.5" width="229" height="13" fill="#bfdbfe"/><path d="M626 490H856M626 503H856M703 476V516M780 476V516" stroke="#94a3b8"/><text x="864" y="500" font-size="9.5" fill="#475569">th</text>'],
  ['b5', 532, 56, 'FOOTNOTES', '<rect x="626" y="548" width="190" height="7" rx="3" fill="#94a3b8"/><text x="820" y="554" font-size="11" font-weight="700" fill="#2271b1">1</text><rect x="626" y="566" width="40" height="1.2" fill="#94a3b8"/><text x="626" y="580" font-size="10.5" fill="#475569">1. Source note, linked both ways ↩</text>'],
].map(([cls, by, h, label, inner]) => `<g class="${cls}"><rect x="612" y="${by}" width="292" height="${h}" rx="6" fill="#ffffff" stroke="#2271b1" stroke-opacity=".55"/><text x="896" y="${by + 15}" font-size="10.5" font-weight="700" text-anchor="end" fill="#2271b1">${label}</text>${inner}</g>`).join('\n')}
<g class="tip"><path d="M812 538L822 528H832Z" fill="#ffffff"/><rect x="722" y="492" width="196" height="38" rx="8" fill="#ffffff" stroke="#cbd5e1"/><text x="736" y="507" font-size="9.5" font-weight="700" letter-spacing="1" fill="#64748b">NOTE 1</text><text x="736" y="522" font-size="11" fill="#1e1e1e">Pops up on hover or tap</text></g>
</g></g>`);
y += 400;

/* ── Feature chips, in the reference's style ────────────────────────────── */
y += 64;
parts.push(eyebrow(y, 'WHAT COMES THROUGH', 0.6));
y += 24;
const row1 = [['H1', 'Headings'], ['1.', 'Numbered lists'], ['TH', 'Tables with headers'], ['ALT', 'Images + alt text'], ['FN', 'Footnotes'], ['FN', 'Footnote pop-ups'], ['Cc', 'Captions'], ['§', 'Section groups'], ['</>', 'Code blocks'], ['URL', 'Links']];
const row2 = [['DOC', 'Word .docx'], ['GD', 'Google Docs link'], ['MD', 'Markdown .md'], ['WP', 'Posts and pages'], ['CPT', 'Custom post types'], ['BLK', 'Block editor'], ['HTML', 'Classic editor'], ['UNDO', 'Undo an import'], ['E', 'Works on Elementor']];
const CHIP_H = 54, CHIP_GAP = 14;
const chipRow = (items, top, shift) => {
  let x = 0; const svg = [];
  const one = items.map(([code, label], i) => {
    const accent = ACCENTS[(i + shift) % ACCENTS.length];
    const tileW = Math.max(32, Math.round(textW(code, 12.5, true) + 16));
    const labelW = Math.round(textW(label, 16, true));
    const w = 14 + tileW + 12 + labelW + 22;
    return { code, label, accent, tileW, labelW, w };
  });
  const setW = one.reduce((a, c) => a + c.w + CHIP_GAP, 0);
  for (const pass of [0, 1, 2]) {
    for (const c of one) {
      svg.push(`<g><rect x="${x}" y="${top}" width="${c.w}" height="${CHIP_H}" rx="${CHIP_H / 2}" fill="url(#chip)" stroke="${c.accent}" stroke-opacity=".6" stroke-width="1.4"/><rect x="${x + 14}" y="${top + 12}" width="${c.tileW}" height="30" rx="8" fill="${c.accent}" fill-opacity=".2"/><text x="${x + 14 + c.tileW / 2}" y="${top + 32}" font-size="12.5" font-weight="800" text-anchor="middle" fill="${c.accent}">${esc(c.code)}</text><text x="${x + 14 + c.tileW + 12}" y="${top + 33}" font-size="16" font-weight="600" fill="#eef4ff" textLength="${c.labelW}" lengthAdjust="spacing">${esc(c.label)}</text></g>`);
      x += c.w + CHIP_GAP;
    }
    void pass;
  }
  return { svg: svg.join(''), setW };
};
const r1 = chipRow(row1, y, 0);
const r2 = chipRow(row2, y + CHIP_H + 14, 3);
parts.push(`<g class="r" style="--d:.7s"><g mask="url(#edge)"><g transform="translate(40 0)"><g class="mq1">${r1.svg}</g></g><g transform="translate(-60 0)"><g class="mq2">${r2.svg}</g></g></g></g>`);
y += CHIP_H * 2 + 14;

/* ── Pro features ───────────────────────────────────────────────────────── */
y += 66;
parts.push(eyebrow(y, 'DOCXTOWP PRO', 0.9));
parts.push(`<text x="${CX}" y="${y + 34}" font-size="24" font-weight="800" text-anchor="middle" fill="#ffffff" class="r" style="--d:.9s">For folders of documents, Elementor sites and AI drafts</text>`);
y += 60;
const icons = {
  files: '<path d="M9 3h7l4 4v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M16 3v4h4"/><path d="M4 7v12a2 2 0 0 0 2 2h9"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15v4M17 17h4"/>',
};
const pro = [
  ['files', 'Bulk import', 'Up to 100 .docx and .md', 'files, one-click undo'],
  ['lock', 'Private Google Docs', 'Pick them from your Drive,', 'several at once'],
  ['layout', 'Elementor layouts', 'A container per section,', 'free Elementor included'],
  ['search', 'Yoast and Rank Math', 'SEO title, keyphrase and', 'meta for a whole batch'],
  ['calendar', 'Drip publishing', 'Spread a batch over days', 'or weeks, not all at once'],
  ['sparkle', 'AI agent drafts', 'Your AI agent writes', 'drafts; you publish'],
];
const PC_W = 281, PC_H = 104, PC_GAP = 16;
pro.forEach(([icon, title, l1, l2], i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = 62 + col * (PC_W + PC_GAP);
  const top = y + row * (PC_H + PC_GAP);
  parts.push(`<g class="r" style="--d:${(1 + i * 0.08).toFixed(2)}s"><rect x="${x}" y="${top}" width="${PC_W}" height="${PC_H}" rx="16" fill="url(#tile)" stroke="#7cc0ff" stroke-opacity=".28"/><rect x="${x + 18}" y="${top + 20}" width="44" height="44" rx="12" fill="url(#mk)"/><g transform="translate(${x + 29} ${top + 31}) scale(.92)" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[icon]}</g><text x="${x + 76}" y="${top + 40}" font-size="16" font-weight="700" fill="#ffffff">${esc(title)}</text><text x="${x + 76}" y="${top + 63}" font-size="13" fill="#b9c8e6">${esc(l1)}</text><text x="${x + 76}" y="${top + 81}" font-size="13" fill="#b9c8e6">${esc(l2)}</text></g>`);
});
y += PC_H * 2 + PC_GAP;
parts.push(`<text x="${CX}" y="${y + 36}" font-size="14" text-anchor="middle" fill="#8fa6cc" class="r" style="--d:1.4s">Plans for 1 site, 5 sites or unlimited sites at <tspan fill="#7cc0ff" font-weight="600">docxtowp.com/pricing</tspan></text>`);
y += 36;

/* ── Reviews ────────────────────────────────────────────────────────────── */
y += 72;
parts.push(eyebrow(y, 'REVIEWS', 1.5));
parts.push(`<text xml:space="preserve" x="${CX}" y="${y + 32}" font-size="15" text-anchor="middle" fill="#dbe7ff" class="r" style="--d:1.5s"><tspan fill="#f0a32a" letter-spacing="1">★★★★★</tspan>  Every review on WordPress.org gives 5 stars</text>`);
y += 56;
const reviews = [
  ['I saved so much time thanks to this plug-in!', 'This plug-in allows me to upload documents that can become posts drafts in a click. Very well done, considering it also work with Elementor. On top of this the support has been fast and very helpful! Much recommended.', 'November 2026'],
  ['Great for Markdown Files', "This plugin is saving me heaps of time. It is especially useful for uploading markdown files I've created in Joplin.", 'September 2026'],
  ['Great app', 'works great when i transfer article for my news website!', 'August 2026'],
  ['Great plugin', 'Great plugin, thank you.', 'July 2026'],
];
const RV_W = 430, RV_GAP = 16, LINE = 21;
for (let row = 0; row < 2; row++) {
  const pair = reviews.slice(row * 2, row * 2 + 2).map(([t, b, d]) => ({ t, d, lines: wrap(`“${b}”`, 14.5, RV_W - 72) }));
  const h = 84 + Math.max(...pair.map((p) => p.lines.length)) * LINE + 34;
  pair.forEach((p, i) => {
    const x = 62 + i * (RV_W + RV_GAP);
    const body = p.lines.map((l, k) => `<text x="${x + 24}" y="${y + 86 + k * LINE}" font-size="14.5" fill="#c8d6f0">${esc(l)}</text>`).join('');
    parts.push(`<g class="r" style="--d:${(1.6 + (row * 2 + i) * 0.1).toFixed(2)}s"><rect x="${x}" y="${y}" width="${RV_W}" height="${h}" rx="16" fill="url(#tile)" stroke="#f0a32a" stroke-opacity=".3"/><text x="${x + RV_W - 24}" y="${y + 62}" font-size="72" font-weight="800" text-anchor="end" fill="#f0a32a" fill-opacity=".12">”</text><text x="${x + 24}" y="${y + 34}" font-size="15" letter-spacing="1.5" fill="#f0a32a">★★★★★</text><text x="${x + 24}" y="${y + 60}" font-size="15" font-weight="700" fill="#ffffff">${esc(p.t)}</text>${body}<text x="${x + 24}" y="${y + h - 20}" font-size="12" fill="#8fa6cc">WordPress.org review, ${p.d}</text></g>`);
  });
  y += h + RV_GAP;
}
y -= RV_GAP;

/* ── Social links ───────────────────────────────────────────────────────── */
y += 72;
parts.push(eyebrow(y, 'FOLLOW DOCXTOWP', 2));
y += 24;
const social = [
  ['x', '@DocxToWp'],
  ['instagram', '@docxtowp'],
  ['youtube', '@docxtowp'],
  ['facebook', 'DocxToWP'],
  ['globe', 'docxtowp.com'],
];
const sIcon = {
  x: '<path fill="#ffffff" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
  instagram: '<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="url(#ig)" stroke-width="2.2"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="url(#ig)" stroke-width="2.2"/><circle cx="17.4" cy="6.6" r="1.3" fill="#f472b6"/>',
  youtube: '<rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#ff0033"/><path d="M10 8.8v6.4l5.4-3.2z" fill="#ffffff"/>',
  facebook: '<circle cx="12" cy="12" r="11" fill="#1877f2"/><path d="M13.4 21v-6.9h2.3l.4-2.7h-2.7V9.7c0-.8.2-1.3 1.4-1.3h1.4V6c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v1.9H8.3v2.7h2.3V21z" fill="#ffffff"/>',
  globe: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="#7cc0ff" stroke-width="2"/><ellipse cx="12" cy="12" rx="4" ry="9.5" fill="none" stroke="#7cc0ff" stroke-width="2"/><path d="M2.5 12h19" stroke="#7cc0ff" stroke-width="2"/>',
};
const S_H = 50, S_GAP = 14;
const sItems = social.map(([k, label]) => ({ k, label, lw: Math.round(textW(label, 15, true)), w: 16 + 24 + 10 + Math.round(textW(label, 15, true)) + 20 }));
const sTotal = sItems.reduce((a, s) => a + s.w, 0) + S_GAP * (sItems.length - 1);
let sx = CX - sTotal / 2;
for (const [i, s] of sItems.entries()) {
  parts.push(`<g class="r" style="--d:${(2 + i * 0.06).toFixed(2)}s"><rect x="${sx.toFixed(1)}" y="${y}" width="${s.w}" height="${S_H}" rx="14" fill="url(#chip)" stroke="#7cc0ff" stroke-opacity=".35"/><g transform="translate(${(sx + 16).toFixed(1)} ${y + 13})">${sIcon[s.k]}</g><text x="${(sx + 50).toFixed(1)}" y="${y + 31}" font-size="15" font-weight="600" fill="#eef4ff" textLength="${s.lw}" lengthAdjust="spacing">${esc(s.label)}</text></g>`);
  sx += s.w + S_GAP;
}
y += S_H;

/* ── Terminal line ──────────────────────────────────────────────────────── */
y += 36;
parts.push(`<g class="r" style="--d:2.2s"><rect x="62" y="${y}" width="876" height="56" rx="12" fill="#020b18" stroke="#7cc0ff" stroke-opacity=".25"/><text x="86" y="${y + 34}" font-family="${MONO}" font-size="16" fill="#dbe7ff"><tspan fill="#f0a32a">$</tspan> wp plugin install docxtowp --activate <tspan fill="#7cc0ff">▋<animate attributeName="fill-opacity" values="1;0" dur="1.1s" calcMode="discrete" repeatCount="indefinite"/></tspan></text><text x="914" y="${y + 33}" font-size="13" text-anchor="end" fill="#8fa6cc">Built by one independent developer</text></g>`);
y += 56;

const CARD_BOTTOM = y + 30;
const H = CARD_BOTTOM + 24;

// Slowly rising background particles (deterministic, so rebuilds are identical).
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const particles = Array.from({ length: 70 }, () => {
  const px = (40 + rnd() * 920).toFixed(1);
  const py = (40 + rnd() * (H - 80)).toFixed(1);
  const r = (0.8 + rnd() * 1.8).toFixed(1);
  const dur = (9 + rnd() * 14).toFixed(1);
  const begin = (-rnd() * 20).toFixed(1);
  const fill = rnd() > 0.82 ? '#f0a32a' : (rnd() > 0.5 ? '#7cc0ff' : '#3a8fd3');
  return `<circle cx="${px}" cy="${py}" r="${r}" fill="${fill}" opacity=".5"><animate attributeName="cy" values="${py};${(py - 60).toFixed(1)}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`;
}).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="DocxToWP: a WordPress plugin that imports Word (.docx), Google Docs and Markdown into WordPress posts and pages as real blocks, with headings, lists, tables, images, alt text and footnotes. Free on WordPress.org, rated 5 out of 5. DocxToWP Pro adds bulk import, private Google Docs, Elementor layouts, Yoast and Rank Math fields, drip publishing and AI agent drafts. Follow @DocxToWp on X, and docxtowp on Instagram, YouTube and Facebook." font-family="${SANS}">
<title>DocxToWP: import Word, Google Docs and Markdown into WordPress</title>
<style>
.r{opacity:0;animation:up .8s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}
@keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.pulse{animation:pulse 2.4s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:.35}50%{opacity:.9}}
.d1{animation:d1 22s ease-in-out infinite alternate}@keyframes d1{to{transform:translate(90px,70px)}}
.d2{animation:d2 26s ease-in-out infinite alternate}@keyframes d2{to{transform:translate(-110px,-60px)}}
.scan{animation:scan 10s linear infinite}
@keyframes scan{0%{transform:translateY(0);opacity:0}3%{opacity:1}30%{transform:translateY(290px);opacity:1}34%,100%{transform:translateY(290px);opacity:0}}
.flow{animation:flow 1.8s linear infinite;animation-delay:var(--f,0s)}
@keyframes flow{0%{transform:translateX(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateX(118px);opacity:0}}
.b1,.b2,.b3,.b4,.b5,.tip{opacity:0;animation-duration:10s;animation-iteration-count:infinite;animation-timing-function:ease-out}
.b1{animation-name:b1}.b2{animation-name:b2}.b3{animation-name:b3}.b4{animation-name:b4}.b5{animation-name:b5}.tip{animation-name:tip}
@keyframes b1{0%,4%{opacity:0;transform:translateY(8px)}9%,86%{opacity:1;transform:none}92%,100%{opacity:0}}
@keyframes b2{0%,9%{opacity:0;transform:translateY(8px)}14%,86%{opacity:1;transform:none}92%,100%{opacity:0}}
@keyframes b3{0%,14%{opacity:0;transform:translateY(8px)}19%,86%{opacity:1;transform:none}92%,100%{opacity:0}}
@keyframes b4{0%,19%{opacity:0;transform:translateY(8px)}24%,86%{opacity:1;transform:none}92%,100%{opacity:0}}
@keyframes b5{0%,24%{opacity:0;transform:translateY(8px)}29%,86%{opacity:1;transform:none}92%,100%{opacity:0}}
@keyframes tip{0%,36%{opacity:0;transform:translateY(6px)}40%,82%{opacity:1;transform:none}88%,100%{opacity:0}}
.mq1{animation:mq1 50s linear infinite}@keyframes mq1{from{transform:translateX(0)}to{transform:translateX(-${r1.setW}px)}}
.mq2{animation:mq2 56s linear infinite}@keyframes mq2{from{transform:translateX(-${r2.setW}px)}to{transform:translateX(0)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}.scan,.flow{display:none}}
</style>
<defs>
<linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a8fd3"/><stop offset="1" stop-color="#16507f"/></linearGradient>
<linearGradient id="bg" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#04101f"/><stop offset=".5" stop-color="#071a33"/><stop offset="1" stop-color="#041122"/></linearGradient>
<linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1f3a"/><stop offset="1" stop-color="#06152b"/></linearGradient>
<linearGradient id="neon" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0"><stop offset="0" stop-color="#7cc0ff"/><stop offset=".55" stop-color="#2271b1"/><stop offset="1" stop-color="#f0a32a"/></linearGradient>
<linearGradient id="tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".08"/><stop offset="1" stop-color="#ffffff" stop-opacity=".02"/></linearGradient>
<linearGradient id="chip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3a63"/><stop offset="1" stop-color="#0c1d38"/></linearGradient>
<linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fdb34a"/><stop offset=".5" stop-color="#ff4f93"/><stop offset="1" stop-color="#9b5cff"/></linearGradient>
<linearGradient id="scanG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc0ff" stop-opacity="0"/><stop offset=".5" stop-color="#7cc0ff" stop-opacity=".28"/><stop offset="1" stop-color="#7cc0ff" stop-opacity="0"/></linearGradient>
<linearGradient id="edgeG" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="950" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<radialGradient id="gBlue"><stop offset="0" stop-color="#2271b1" stop-opacity=".55"/><stop offset="1" stop-color="#2271b1" stop-opacity="0"/></radialGradient>
<radialGradient id="gSky"><stop offset="0" stop-color="#7cc0ff" stop-opacity=".22"/><stop offset="1" stop-color="#7cc0ff" stop-opacity="0"/></radialGradient>
<radialGradient id="gAmber"><stop offset="0" stop-color="#f0a32a" stop-opacity=".2"/><stop offset="1" stop-color="#f0a32a" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#7cc0ff" stroke-opacity=".06"/></pattern>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<clipPath id="all"><rect width="${W}" height="${H}" rx="26"/></clipPath>
<clipPath id="page"><rect x="82" y="266" width="320" height="330" rx="4"/></clipPath>
<mask id="edge" maskUnits="userSpaceOnUse" x="50" y="0" width="900" height="${H}"><rect x="50" width="900" height="${H}" fill="url(#edgeG)"/></mask>
</defs>
<g clip-path="url(#all)">
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="url(#grid)"/>
<circle class="d1" cx="180" cy="260" r="320" fill="url(#gBlue)"/>
<circle class="d2" cx="860" cy="${Math.round(H * 0.55)}" r="300" fill="url(#gAmber)"/>
<circle class="d1" cx="760" cy="300" r="240" fill="url(#gSky)"/>
<circle class="d2" cx="200" cy="${Math.round(H * 0.85)}" r="280" fill="url(#gBlue)"/>
${particles}
<g class="r" style="--d:0s">
<rect x="30" y="24" width="940" height="${CARD_BOTTOM - 24}" rx="22" fill="none" stroke="url(#neon)" stroke-width="3" opacity=".5" filter="url(#glow)"/>
<rect x="30" y="24" width="940" height="${CARD_BOTTOM - 24}" rx="22" fill="url(#win)" fill-opacity=".93"/>
<rect x="30.5" y="24.5" width="939" height="${CARD_BOTTOM - 25}" rx="21.5" fill="none" stroke="url(#neon)" stroke-width="1.6"/>
</g>
${parts.join('\n')}
</g>
</svg>
`;

fs.writeFileSync(out, svg);
console.log(`wrote ${out}: ${Buffer.byteLength(svg)} bytes, ${W}x${H}, chip rows ${r1.setW}px / ${r2.setW}px`);
