// Builds the animated DocxToWP profile card for github.com/docxtowp.
// Usage (from this folder's parent): node scripts/build-card.cjs assets/docxtowp-profile.svg
const fs = require('fs');
const out = process.argv[2];
if (!out) { console.error('usage: node scripts/build-card.cjs assets/docxtowp-profile.svg'); process.exit(1); }

const W = 1000, H = 1090;
const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Folded D mark, 64x64 source, from brand/docxtowp-mark.svg.
const mark = (x, y, size, id) => {
  const s = (size / 64).toFixed(4);
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect width="64" height="64" rx="15" fill="url(#${id})"/><path fill-rule="evenodd" fill="#fff" d="M25 12H33C45.2 12 53 20.9 53 32S45.2 52 33 52H17V20ZM24.5 19.5H32.5C40 19.5 45.5 24.6 45.5 32S40 44.5 32.5 44.5H24.5Z"/><path d="M17 20L25 12V17.5A2.5 2.5 0 0 1 22.5 20Z" fill="#f0a32a"/><rect x="28.5" y="26.5" width="11" height="2.8" rx="1.4" fill="#fff"/><rect x="28.5" y="31.2" width="8.5" height="2.8" rx="1.4" fill="#fff" fill-opacity=".85"/><rect x="28.5" y="35.9" width="10" height="2.8" rx="1.4" fill="#fff" fill-opacity=".7"/></g>`;
};

// Slowly rising background particles (deterministic, so rebuilds are identical).
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const particles = Array.from({ length: 46 }, () => {
  const x = (40 + rnd() * 920).toFixed(1);
  const y = (40 + rnd() * 1000).toFixed(1);
  const r = (0.8 + rnd() * 1.8).toFixed(1);
  const dur = (9 + rnd() * 14).toFixed(1);
  const begin = (-rnd() * 20).toFixed(1);
  const fill = rnd() > 0.82 ? '#f0a32a' : (rnd() > 0.5 ? '#7cc0ff' : '#3a8fd3');
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity=".5"><animate attributeName="cy" values="${y};${(y - 60).toFixed(1)}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`;
}).join('');

// Feature chips, two marquee rows moving in opposite directions.
const row1 = ['Headings', 'Bulleted lists', 'Tables with headers', 'Images + alt text', 'Footnotes', 'Footnote pop-ups', 'Captions', 'Links', 'Code blocks', 'Section groups'];
const row2 = ['Word .docx', 'Google Docs link', 'Markdown .md', 'Posts and pages', 'Custom post types', 'Block editor', 'Classic editor', 'Live preview', 'Undo an import', 'Works on Elementor'];
const CHIP_W = 190, CHIP_GAP = 12, PITCH = CHIP_W + CHIP_GAP;
const chips = (labels, y) => [...labels, ...labels].map((t, i) => {
  const x = 50 + i * PITCH;
  return `<g><rect x="${x}" y="${y}" width="${CHIP_W}" height="38" rx="19" fill="#2271b1" fill-opacity=".16" stroke="#7cc0ff" stroke-opacity=".35"/><circle cx="${x + 19}" cy="${y + 19}" r="4" fill="#f0a32a"/><text x="${x + 32}" y="${y + 24}" font-size="14.5" fill="#dbe7ff">${esc(t)}</text></g>`;
}).join('');
const SET = row1.length * PITCH;

// Free and Pro tiles.
const tiles = [
  ['FREE', 'Unlimited imports', 'One file at a time,', 'no account needed'],
  ['PRO', 'Bulk imports','Up to 100 files a run,', 'undo the whole batch'],
  ['PRO', 'Elementor layouts', 'A container per section,', 'free Elementor included'],
  ['PRO', 'AI agent drafts', 'Your AI agent writes', 'drafts, you publish'],
];
const TILE_W = 207, TILE_GAP = 16, TILE_Y = 826, TILE_H = 128;
const tileSvg = tiles.map(([tag, title, l1, l2], i) => {
  const x = 62 + i * (TILE_W + TILE_GAP);
  const free = tag === 'FREE';
  const tagW = free ? 50 : 42;
  return `<g class="r" style="--d:${(1.1 + i * 0.12).toFixed(2)}s"><rect x="${x}" y="${TILE_Y}" width="${TILE_W}" height="${TILE_H}" rx="14" fill="url(#tile)" stroke="${free ? '#34d399' : '#7cc0ff'}" stroke-opacity=".35"/><rect x="${x + 18}" y="${TILE_Y + 18}" width="${tagW}" height="22" rx="11" fill="${free ? '#34d399' : '#7cc0ff'}" fill-opacity=".16"/><text x="${x + 18 + tagW / 2}" y="${TILE_Y + 33}" font-size="11" font-weight="700" letter-spacing="1.2" text-anchor="middle" fill="${free ? '#34d399' : '#7cc0ff'}">${tag}</text><text x="${x + 18}" y="${TILE_Y + 70}" font-size="16" font-weight="700" fill="#ffffff">${esc(title)}</text><text x="${x + 18}" y="${TILE_Y + 94}" font-size="13" fill="#b9c8e6">${esc(l1)}</text><text x="${x + 18}" y="${TILE_Y + 112}" font-size="13" fill="#b9c8e6">${esc(l2)}</text></g>`;
}).join('');

// One editor block on the right-hand side.
const block = (cls, y, h, label, inner) => `<g class="${cls}"><rect x="612" y="${y}" width="292" height="${h}" rx="6" fill="#ffffff" stroke="#2271b1" stroke-opacity=".55"/><text x="896" y="${y + 15}" font-size="10.5" font-weight="700" text-anchor="end" fill="#2271b1">${label}</text>${inner}</g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="DocxToWP: a WordPress plugin that imports Word (.docx), Google Docs and Markdown into WordPress posts and pages as real blocks, with headings, lists, tables, images, alt text and footnotes. Free on WordPress.org; DocxToWP Pro adds folder imports, Elementor layouts and AI agent drafts." font-family="${SANS}">
<title>DocxToWP: import Word, Google Docs and Markdown into WordPress</title>
<style>
.r{opacity:0;animation:up .8s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}
@keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.pulse{animation:pulse 2.2s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}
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
.mq{animation:mq 46s linear infinite}.mqr{animation:mq 46s linear infinite reverse}
@keyframes mq{from{transform:translateX(0)}to{transform:translateX(-${SET}px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}.scan,.flow{display:none}}
</style>
<defs>
<linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a8fd3"/><stop offset="1" stop-color="#16507f"/></linearGradient>
<linearGradient id="bg" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#04101f"/><stop offset=".5" stop-color="#071a33"/><stop offset="1" stop-color="#041122"/></linearGradient>
<linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1f3a"/><stop offset="1" stop-color="#06152b"/></linearGradient>
<linearGradient id="neon" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0"><stop offset="0" stop-color="#7cc0ff"/><stop offset=".55" stop-color="#2271b1"/><stop offset="1" stop-color="#f0a32a"/></linearGradient>
<linearGradient id="tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".07"/><stop offset="1" stop-color="#ffffff" stop-opacity=".02"/></linearGradient>
<linearGradient id="scanG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc0ff" stop-opacity="0"/><stop offset=".5" stop-color="#7cc0ff" stop-opacity=".28"/><stop offset="1" stop-color="#7cc0ff" stop-opacity="0"/></linearGradient>
<linearGradient id="edgeG" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="950" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<radialGradient id="gBlue"><stop offset="0" stop-color="#2271b1" stop-opacity=".55"/><stop offset="1" stop-color="#2271b1" stop-opacity="0"/></radialGradient>
<radialGradient id="gSky"><stop offset="0" stop-color="#7cc0ff" stop-opacity=".25"/><stop offset="1" stop-color="#7cc0ff" stop-opacity="0"/></radialGradient>
<radialGradient id="gAmber"><stop offset="0" stop-color="#f0a32a" stop-opacity=".22"/><stop offset="1" stop-color="#f0a32a" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#7cc0ff" stroke-opacity=".06"/></pattern>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<clipPath id="all"><rect width="${W}" height="${H}" rx="26"/></clipPath>
<clipPath id="page"><rect x="82" y="266" width="320" height="330" rx="4"/></clipPath>
<mask id="edge" maskUnits="userSpaceOnUse" x="50" y="0" width="900" height="${H}"><rect x="50" width="900" height="${H}" fill="url(#edgeG)"/></mask>
</defs>
<g clip-path="url(#all)">
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="url(#grid)"/>
<circle class="d1" cx="180" cy="260" r="300" fill="url(#gBlue)"/>
<circle class="d2" cx="860" cy="860" r="280" fill="url(#gAmber)"/>
<circle class="d1" cx="760" cy="300" r="240" fill="url(#gSky)"/>
${particles}

<g class="r" style="--d:0s">
<rect x="30" y="24" width="940" height="1042" rx="22" fill="none" stroke="url(#neon)" stroke-width="3" opacity=".5" filter="url(#glow)"/>
<rect x="30" y="24" width="940" height="1042" rx="22" fill="url(#win)" fill-opacity=".93"/>
<rect x="30.5" y="24.5" width="939" height="1041" rx="21.5" fill="none" stroke="url(#neon)" stroke-width="1.6"/>
</g>

<g class="r" style="--d:.1s">
${mark(62, 54, 80, 'mk')}
<text x="164" y="100" font-size="44" font-weight="800" letter-spacing="-1" fill="#ffffff">DocxTo<tspan fill="#7cc0ff">WP</tspan></text>
<text x="166" y="130" font-size="17" fill="#c8d6f0" fill-opacity=".85">Word, Google Docs and Markdown into WordPress posts and pages</text>
<rect x="740" y="62" width="198" height="34" rx="17" fill="#2271b1" fill-opacity=".2" stroke="#7cc0ff" stroke-opacity=".45"/>
<circle class="pulse" cx="760" cy="79" r="5" fill="#34d399"/>
<text x="774" y="84.5" font-size="14" font-weight="600" fill="#e6efff">Free on WordPress.org</text>
</g>
<rect x="50" y="160" width="900" height="1" fill="#7cc0ff" fill-opacity=".25"/>

<g class="r" style="--d:.3s">
<text x="62" y="198" font-size="12" font-weight="700" letter-spacing="3" fill="#7cc0ff">LIVE IMPORT</text>
<text x="938" y="198" font-size="12.5" text-anchor="end" fill="#8fa6cc">your document in, real blocks out</text>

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
${mark(476, 348, 48, 'mk')}
<text x="500" y="452" font-size="13" font-weight="700" text-anchor="middle" fill="#e6efff">DocxToWP</text>
<text x="500" y="470" font-size="11.5" text-anchor="middle" fill="#8fa6cc">one click</text>

<rect x="578" y="214" width="360" height="400" rx="12" fill="#081a31" stroke="#7cc0ff" stroke-opacity=".3"/>
<circle cx="598" cy="232" r="4.5" fill="#f87171"/><circle cx="614" cy="232" r="4.5" fill="#fbbf24"/><circle cx="630" cy="232" r="4.5" fill="#34d399"/>
<text x="758" y="236" font-size="11.5" font-weight="600" text-anchor="middle" fill="#c8d6f0">Block editor</text>
<rect x="878" y="222" width="46" height="20" rx="5" fill="#2271b1"/>
<text x="901" y="236" font-size="10.5" font-weight="700" text-anchor="middle" fill="#ffffff">Draft</text>
<rect x="598" y="266" width="320" height="330" rx="4" fill="#eef2f7"/>
${block('b1', 276, 42, 'HEADING', '<rect x="626" y="292" width="180" height="13" rx="3" fill="#1e293b"/>')}
${block('b2', 326, 48, 'PARAGRAPH', '<rect x="626" y="340" width="230" height="7" rx="3" fill="#94a3b8"/><rect x="626" y="354" width="200" height="7" rx="3" fill="#94a3b8"/>')}
${block('b3', 382, 72, 'IMAGE', '<rect x="626" y="390" width="100" height="56" rx="4" fill="#dbeafe"/><circle cx="706" cy="404" r="7" fill="#f0a32a"/><path d="M626 446L656 414L678 434L692 422L726 446Z" fill="#3a8fd3"/><text x="740" y="424" font-size="11" fill="#475569">alt="Launch chart"</text><text x="740" y="440" font-size="11" fill="#475569">caption kept</text>')}
${block('b4', 462, 62, 'TABLE', '<rect x="626" y="476" width="230" height="40" fill="#ffffff" stroke="#94a3b8"/><rect x="626.5" y="476.5" width="229" height="13" fill="#bfdbfe"/><path d="M626 490H856M626 503H856M703 476V516M780 476V516" stroke="#94a3b8"/><text x="864" y="500" font-size="9.5" fill="#475569">th</text>')}
${block('b5', 532, 56, 'FOOTNOTES', '<rect x="626" y="548" width="190" height="7" rx="3" fill="#94a3b8"/><text x="820" y="554" font-size="11" font-weight="700" fill="#2271b1">1</text><rect x="626" y="566" width="40" height="1.2" fill="#94a3b8"/><text x="626" y="580" font-size="10.5" fill="#475569">1. Source note, linked both ways ↩</text>')}
<g class="tip"><path d="M812 538L822 528H832Z" fill="#ffffff"/><rect x="722" y="492" width="196" height="38" rx="8" fill="#ffffff" stroke="#cbd5e1"/><text x="736" y="507" font-size="9.5" font-weight="700" letter-spacing="1" fill="#64748b">NOTE 1</text><text x="736" y="522" font-size="11" fill="#1e1e1e">Pops up on hover or tap</text></g>
</g>

<g class="r" style="--d:.7s">
<text x="62" y="664" font-size="12" font-weight="700" letter-spacing="3" fill="#7cc0ff">WHAT COMES THROUGH</text>
<g mask="url(#edge)">
<g class="mq">${chips(row1, 680)}</g>
<g class="mqr">${chips(row2, 730)}</g>
</g>
</g>

<g class="r" style="--d:1s">
<text x="62" y="810" font-size="12" font-weight="700" letter-spacing="3" fill="#7cc0ff">FREE AND PRO</text>
<text x="938" y="810" font-size="12.5" text-anchor="end" fill="#8fa6cc">Pro plans at docxtowp.com/pricing</text>
</g>
${tileSvg}

<g class="r" style="--d:1.6s">
<rect x="62" y="984" width="876" height="56" rx="10" fill="#020b18" stroke="#7cc0ff" stroke-opacity=".25"/>
<text x="86" y="1018" font-family="${MONO}" font-size="16" fill="#dbe7ff"><tspan fill="#f0a32a">$</tspan> wp plugin install docxtowp --activate <tspan fill="#7cc0ff">▋<animate attributeName="fill-opacity" values="1;0" dur="1.1s" calcMode="discrete" repeatCount="indefinite"/></tspan></text>
<text x="914" y="1017" font-size="13" text-anchor="end" fill="#8fa6cc">Built by one independent developer</text>
</g>
</g>
</svg>
`;

fs.writeFileSync(out, svg);
console.log(`wrote ${out}: ${Buffer.byteLength(svg)} bytes, marquee set ${SET}px`);
