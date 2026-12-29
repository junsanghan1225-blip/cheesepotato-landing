#!/usr/bin/env node
/* 학습지 틀 — docs/worksheets/<id>.json → /<id>-worksheet/index.html (인쇄용 A4 학습지 + 정답지) + /worksheets/index.html(목록)
   + /shop/index.html(상점 — docs/shop.json).
   운영자 2026-10-14 「이런 학습지 많이 만들자」 — 수사 학습지(손으로 쓴 쪽)와 같은 모양을 자료 한 파일로 찍어 낸다.
   자료를 늘리는 일은 안티 그래비티 · Claude 가 JSON 만 쓰면 된다(지시 docs/antigravity/antigravity-worksheets-task.md, 검사 check-sheets).
   JSON 모양은 docs/worksheets/_schema.md. 인쇄 단추는 numbers-worksheet.js(id nwPrint · nwAns)를 같이 쓴다.
   node tools/build-sheets.mjs          만들기
   node tools/build-sheets.mjs --check  모양 검사 + 쪽이 자료와 같은지(CI) */
import { HK_HEAD, PAPER_LINK, hkDoc, hkBtn, hkTop, hkFig, hkH, hkPapers, hkFind, HK_NONE, hkBox, hkLinks, hkBookBox, hkBand, hkSteps } from './lib/hub-kit.mjs';   // 목록 쪽 부품(hub.css · hub.js)
import { siteHeaderBlock, activeOf, T } from './lib/site-header.mjs';   // 공통 메뉴줄(docs/plans/web-frame.md)
import { siteFooterBlock } from './lib/site-footer.mjs';   // 공통 꼬리말(기본 틀 6번)
import { hubBooks, booksWithSheets, HUB_BOOKS_CSS } from './lib/hub-books.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { init as initShop, checkShop, SHOP, shopPage, bookPage, thanksPage, bookAd, BOOK_AD_CSS } from './lib/sheets-shop.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'docs/worksheets');
const CHECK = process.argv.includes('--check');
const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const blank = '<span class="nw-line"></span>';
/* 문제 줄 — 글 속에 「___」가 있으면 그 자리에 빈칸(끝의 「→」는 뺀다), 없으면 끝에 빈칸 */
const qLine = (q) => q.includes('___') ? esc(q.replace(/\s*→\s*$/, '')).replace('___', blank) : `${esc(q)} ${blank}`;
const bad = [];

export function loadSheets() {
  return fs.readdirSync(SRC).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()
    .map((f) => ({ file: f, ...JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8')) }));
}
const sheets = loadSheets();

/* ── 모양 검사 ── */
const ids = new Set();
for (const w of sheets) {
  const at = `${w.file}`;
  if (!/^[a-z0-9-]+$/.test(w.id || '')) bad.push(`${at}: id 는 영문 소문자 · 숫자 · -`);
  if (w.file !== `${w.id}.json`) bad.push(`${at}: 파일 이름은 <id>.json`);
  if (ids.has(w.id)) bad.push(`${at}: id 가 겹친다`); ids.add(w.id);
  for (const k of ['title', 'sub']) if (!w[k]?.en || !w[k]?.ko) bad.push(`${at}: ${k}.en · ${k}.ko`);
  if (!w.desc?.en || w.desc.en.length > 300) bad.push(`${at}: desc.en(300자 이내)`);
  if (!['A1', 'A2', 'B1', 'B2', 'C1', 'all'].includes(w.level)) bad.push(`${at}: level 은 A1 A2 B1 B2 C1 all`);   // C1 은 2026-11-29 운영자 「C1 레벨로 난이도 높게」
  if (!Array.isArray(w.sections) || !w.sections.length) bad.push(`${at}: sections`);
  let practice = 0;
  for (const [i, s] of (w.sections || []).entries()) {
    const sa = `${at} sections[${i}]`;
    if (!s.title?.en) bad.push(`${sa}: title.en`);
    if (s.type === 'table') {
      if (!Array.isArray(s.cols) || !s.cols.length) bad.push(`${sa}: cols`);
      if (!Array.isArray(s.rows) || !s.rows.length || s.rows.some((r) => !Array.isArray(r) || r.length !== s.cols.length)) bad.push(`${sa}: 줄마다 칸 수가 cols 와 같아야 한다`);
    } else if (s.type === 'practice') {
      practice++;
      if (!Array.isArray(s.items) || s.items.length < 3 || s.items.length > 12) bad.push(`${sa}: items 3~12개`);
      if ((s.items || []).some((x) => !x.q || !x.a)) bad.push(`${sa}: 문제마다 q · a`);
    } else if (s.type === 'words') {
      if (!Array.isArray(s.items) || !s.items.length || s.items.some((x) => !Array.isArray(x) || x.length !== 2 || !x[0] || !x[1])) bad.push(`${sa}: items 는 [한국어, 영어]`);
    } else if (s.type === 'dialogue') {
      practice++;
      if (!s.a || !s.b) bad.push(`${sa}: a · b(묻는 사람 · 대답하는 사람 이름)`);
      if (!Array.isArray(s.items) || s.items.length < 3 || s.items.length > 8 || s.items.some((x) => !x.q || !x.en || !x.a)) bad.push(`${sa}: items 3~8개, 줄마다 q · en · a`);
    } else if (s.type !== 'text') bad.push(`${sa}: type 은 table · text · practice · words · dialogue`);
    if (s.type === 'text' && !s.text) bad.push(`${sa}: text`);
  }
  if (!practice) bad.push(`${at}: 연습(practice)이 하나는 있어야 한다`);
  if (!Array.isArray(w.howto) || !w.howto.length) bad.push(`${at}: howto`);
  if (!w.koSummary) bad.push(`${at}: koSummary`);
}

/* ── 쪽 만들기 ── */
const CSS = fs.readFileSync(path.join(ROOT, 'numbers-worksheet/index.html'), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
const head = (title, desc, url, extra = '') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | CheesePotato</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://everykoreans.com${url}">
<!-- 생성물 — 손으로 고치지 말 것. docs/worksheets/*.json 을 고치고 node tools/build-sheets.mjs -->
<script src="/gtm.js" async></script>
<script src="/analytics.js" defer></script>
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://everykoreans.com${url}">
<meta property="og:image" content="https://everykoreans.com/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<link rel="stylesheet" href="/vendor/pretendard.css">
<link rel="stylesheet" href="/page.css">
<script src="/numbers-worksheet.js" defer></script>
<style>${CSS}</style>
${/^\/(worksheets)\/$|-worksheet\/$/.test(url) ? HK_HEAD + '\n' + PAPER_LINK + '\n' : ''}${extra}</head>
<body>
${siteHeaderBlock({ lang: 'en', active: activeOf(url) })}
<main${/^\/(shop|worksheets)\/$|-worksheet\/$/.test(url) ? ' class="wide"' : ''}>
`;
const foot = `</main>
${siteFooterBlock({ mode: 'en' })}
</body>
</html>
`;
// 폰에서 표가 옆으로 밀릴 때 키보드로도 스크롤하게(주간 점검 #701)
/* 칸마다 가장 긴 낱말(어림: 한글 12.5px · 그 밖 6.8px)의 합이 360px 폰의 표 폭보다 크면 폰에서만 한 줄씩 묶음(.nw-stack)으로 — 확인은 폰 폭 360 · 390 화면 */
const cellW = (t) => Math.max(...String(t).split(/\s+/).map((w) => [...w].reduce((a, c) => a + (/[ㄱ-힣]/.test(c) ? 12.5 : 6.8), 0)));
const stack = (s) => s.cols.reduce((a, c, i) => a + 8 + Math.max(cellW(c), ...s.rows.map((r) => cellW(r[i] ?? ''))), 0) > 284;
const table = (s) => `    <div class="nw-tw" tabindex="0" role="region" aria-label="${esc(s.title?.en || s.cols.join(' · '))}"><table class="nw-t nw-l${stack(s) ? ' nw-stack' : ''}"><tr>${s.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>` +
  s.rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i === 0 ? 'k' : 'l'}"${i && stack(s) ? ` data-l="${esc(s.cols[i])}"` : ''}>${esc(c)}</td>`).join('')}</tr>`).join('') + '</table></div>\n';
/* 같은 급에서 바로 뒤에 오는 다섯 편(끝이면 앞에서) */
const near = (w) => { const l = sheets.filter((x) => x.level === w.level || x.level === 'A2'), i = l.indexOf(w); return [1, 2, 3, 4, 5].map((k) => l[(i + k) % l.length]).filter((x, k, a) => x && x !== w && a.indexOf(x) === k); };
const LVN = { A1: '초급 A1', A2: '초급 A2', B1: '중급 B1', B2: '중급 B2', C1: '고급 C1', all: '모든 급' };
const DL_CSS = `<style>
.nw-wd{display:grid;grid-template-columns:repeat(3,1fr);gap:0 16px}.nw-wd p{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin:0;padding:2px 0;border-bottom:1px solid #d9d2c6;font-size:13px}.nw-wd span{font-size:11.5px;color:#6d655c;text-align:right}
.nw-dl{list-style:none;margin:0;padding:0}.nw-dl li{margin:0 0 12px;break-inside:avoid;font-size:14px;line-height:1.5}.nw-dl small{display:block;font-size:14px;color:inherit}.nw-dl .w{display:inline-block;width:44px;font-weight:700}.nw-dl small{padding-left:44px;text-indent:-44px}.nw-dl small .w{text-indent:0}.nw-dl .ws-wl{margin-left:44px;height:26px;border-bottom:1px solid #1d1a17}
.nw-ans .nw-q small{color:#6d655c}
@media (max-width:600px){.nw-wd{grid-template-columns:1fr}}
.nw-ans ol.nw-q{display:block;columns:auto}
/* 인쇄는 A4 한 쪽에 여섯 문장이 다 들어가게 — 안내 줄을 빼고 간격을 줄인다 */
@media print{.nw-wd{grid-template-columns:repeat(3,1fr)}.nw-work .lk-lead{display:none}.nw-dl li{margin-bottom:6px}.nw-dl .ws-wl{height:22.5px}}
</style>\n`;
function sheetPage(w) {
  const ad = bookAd(w);
  let n = 0, pn = 0;
  const work = w.sections.map((s) => {
    n++;
    const h = `    <div class="nw-h3 pp-h"><span class="no">${n}</span>${esc(s.title.ko || s.title.en)}${s.title.ko ? `<small>${esc(s.title.en)}</small>` : ''}</div>\n`;
    if (s.type === 'table') return h + table(s) + (s.note ? `    <p class="nw-sub">${esc(s.note)}</p>\n` : '');
    if (s.type === 'text') return h + `    <p class="nw-sub">${esc(s.text)}</p>\n`;
    if (s.type === 'words') return h + `    <div class="nw-wd">${s.items.map(([k, e]) => `<p><b>${esc(k)}</b> <span>${esc(e)}</span></p>`).join('')}</div>\n`;
    /* 대화 번역(운영자 2026-12-29 「이런 느낌으로 올리자」) — 질문은 한국어로 적혀 있고 대답(영어)을 한국어로. ws-q · ws-wl 은 Word 받기(numbers-worksheet.js)가 아는 이름 */
    if (s.type === 'dialogue') return h + (s.hint ? `    <p class="nw-sub">${esc(s.hint)}</p>\n` : '') + `    <ol class="ws-q nw-dl">${s.items.map((x) => `<li><span class="w">${esc(s.a)}</span> ${esc(x.q)}<small><span class="w">${esc(s.b)}</span> ${esc(x.en)}</small><div class="ws-wl"></div><div class="ws-wl"></div></li>`).join('')}</ol>\n`;
    pn++;
    return h + (s.hint ? `    <p class="nw-sub">${esc(s.hint)}</p>\n` : '') + `    <ol class="nw-q" style="padding:0">${s.items.map((x, i) => `<li><span class="n">${i + 1}.</span> ${qLine(x.q)}</li>`).join('')}</ol>\n`;
  }).join('\n');
  let pi = 0;
  const ans = w.sections.filter((s) => s.type === 'practice' || s.type === 'dialogue').map((s) =>
    `    <div class="nw-h3 pp-h"><span class="no">${w.sections.indexOf(s) + 1}</span>${esc(s.title.ko || s.title.en)}${s.title.ko ? `<small>${esc(s.title.en)}</small>` : ''}</div>\n    <ol class="nw-q" style="padding:0">${s.items.map((x, i) => `<li><span class="n">${i + 1}.</span> ${esc(x.a)}${x.en ? `<br><small>${esc(x.en)}</small>` : ''}</li>`).join('')}</ol>\n${s.type === 'dialogue' ? '    <p class="nw-sub">뜻과 문법이 맞으면 다르게 써도 돼요. Other wordings are fine if the meaning and grammar are right.</p>\n' : ''}`).join('');
  const url = `/${w.id}-worksheet/`;
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'LearningResource', name: w.title.en, url: `https://everykoreans.com${url}`, inLanguage: ['en', 'ko'], isAccessibleForFree: true, educationalLevel: w.level, learningResourceType: 'Worksheet' })}</script>\n`;
  const wsFile = `<meta name="ws-file" content="${esc('Cheesepotato_' + (w.level === 'all' ? 'All' : w.level) + '_' + w.title.en.replace(/[^0-9A-Za-z]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40))}">\n`;
  return head(`${w.title.en} (Free PDF)`, w.desc.en, url, ld + wsFile + (w.sections.some((x) => x.type === 'dialogue') ? DL_CSS : '') + (ad ? BOOK_AD_CSS : '')) + hkDoc({ crumb: [['/worksheets/', T('학습지', 'Worksheets')]], h1: T(esc(w.title.ko), esc(w.title.en)), lead: T(esc(w.sub.ko), esc(w.sub.en)),
  acts: hkBtn('id="nwPrint"', T('학습지 인쇄', 'Print worksheet'), 1) + hkBtn('id="nwAns"', T('정답 인쇄', 'Print answers')) + hkBtn('id="nwDocx"', 'Word') + hkBtn('id="nwAnsDocx"', T('정답 Word', 'Answers in Word')) }) + `<div class="hk-lay nw-lay"><div>
  <div class="pp nw-paper nw-work">
    <div class="nw-top lk-run"><span>WORKSHEET · 학습지</span><span class="lk-name">이름 Name ______________ &nbsp; 날짜 Date <span class="lk-date"></span></span></div>
    <div class="lk-head"><div class="lk-eye">${esc(LVN[w.level] || w.level)}</div><div class="nw-h lk-h1">${esc(w.title.ko)}<small>${esc(w.title.en)}</small></div><span class="lk-bar"></span><p class="lk-lead">${esc(w.sub.ko)}<small>${esc(w.sub.en)}</small></p></div>
${work}
    <div class="nw-foot lk-foot"><span>EVERYKOREANS.COM · 치즈감자</span><span>창작 문항 · Original practice</span></div>
  </div>
  <div class="pp nw-paper nw-ans">
    <div class="nw-top lk-run"><span>ANSWER KEY · 정답</span><span class="lk-name">${esc(w.title.ko)}</span></div>
${ans}    <div class="nw-foot lk-foot"><span>EVERYKOREANS.COM · 치즈감자</span><span>창작 문항 · Original practice</span></div>
  </div>
</div>
<aside class="hk-side no-print">
${hkBox(T('이 학습지에 있는 것', 'On this sheet'), `<ol class="n">${w.sections.map((x) => `<li>${T(esc(x.title.ko || x.title.en), esc(x.title.en))}${x.items ? ` <small>(${x.items.length})</small>` : ''}</li>`).join('')}</ol>`)}
${hkBox(T('이어서 풀 학습지', 'Do these next'), hkLinks(near(w).map((x) => [`/${x.id}-worksheet/`, T(esc(x.title.ko), esc(x.title.en)), esc(x.level === 'all' ? '' : x.level)])))}
${ad ? '' : hkBookBox('first-steps-workbook', `ws_${w.id}`)}
</aside></div>
<div class="no-print">
<h2>${T('이렇게 쓰세요', 'How to use it')}</h2>
<ul class="l-en">
${w.howto.map((x) => `  <li>${esc(x)}</li>`).join('\n')}
</ul>
<p class="l-ko">${esc(w.koSummary)}</p>
${ad}<div class="next">
  <h3>${T('이어서 공부하기', 'Keep learning Korean')}</h3>
  <p>${T('무료 레슨 · 연습 · 게임이 있어요. 내 수준에서 시작하세요.', 'Free lessons, practice and games. Start where you are.')}</p>
  <div class="btns">
    <a class="btn main" href="/?utm_source=tool&amp;utm_medium=worksheet_${w.id}#learn/path/basic">${T('무료로 시작하기 →', 'Start learning, free →')}</a>
    <a class="btn sub" href="/worksheets/">${T('학습지 더 보기', 'More worksheets')}</a>
  </div>
</div>
</div>
` + foot;
}
const hand = [
  ['/numbers-worksheet/', 'Korean numbers & counters', '수사 · 세는 말', 'A1'],
  ['/hangul-worksheet/', 'Hangul name tracing', '내 이름 따라 쓰기', 'A1'],
];
/* 학습지 목록 시안 B(운영자 2026-11-22 「학습지 부분 엄청 지저분해」 → 「B로」): 번호 · 급 표시 · 긴 설명 · 「전체 2」 칸을 걷고
   급마다 두 칸(PC) · 한 칸(폰) 목록(한국어 제목 + 영어 한 줄). 문법 학습지 290장은 맨 위 한 줄로 꺼내고, 책 상자는 목록 아래로.
   설명 문장(sub)은 각 학습지 쪽 · 메타 설명에 있다 */
const WL_CSS = `<style>
.wl-jump{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 6px}.wl-jump a{font-size:13px;font-weight:800;color:var(--ink);text-decoration:none;border:1.5px solid var(--ink);border-radius:5px;padding:5px 11px;background:var(--surface)}.wl-jump a:hover{background:var(--ink);color:var(--bg)}
.wl-gram{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 16px;align-items:center;margin:18px 0 8px;padding:16px 18px;border:1px solid var(--ink);border-radius:8px;text-decoration:none;color:var(--ink)}
.wl-gram b{font-size:17px}.wl-gram small{color:var(--ink-3)}.wl-gram span span{display:block;font-size:13.5px;color:var(--ink-2,var(--ink-3));margin-top:2px}.wl-gram em{font-style:normal;font-weight:700;color:var(--orange-deep,#AE4710);white-space:nowrap}
.wl h2{display:flex;align-items:baseline;gap:10px;margin:30px 0 4px;padding-bottom:6px;border-bottom:2px solid var(--ink);font-size:19px}.wl h2 small{font-size:12px;font-weight:700;color:var(--ink-3)}
.wl-grid{display:grid;grid-template-columns:1fr 1fr;column-gap:32px}
.wl-row{display:block;padding:11px 4px;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)}
.wl-row:hover{background:rgba(0,0,0,.035)}
.wl-row b{display:block;font-size:15.5px;line-height:1.35;word-break:keep-all}.wl-row em{display:block;font-style:normal;font-size:12px;color:var(--ink-3);line-height:1.35;margin-top:1px}
@media(max-width:600px){.wl-grid{grid-template-columns:1fr}.wl-row{padding:12px 2px}.wl-gram{grid-template-columns:1fr}}
</style>
`;
function hubPage() {
  const all = [...hand.map(([u, en, ko, lv]) => ({ u, en, ko, lv })), ...sheets.map((w) => ({ u: `/${w.id}-worksheet/`, en: w.title.en, ko: w.title.ko, lv: w.level }))];
  const groups = [['A1', 'A1 입문', '한글 · 생활 낱말 · 기본 문법'], ['A2', 'A2 초급', '연결 · 높임 · 불규칙 · 간접 인용'], ['B1', 'B1 중급', ''], ['B2', 'B2 중상급', ''], ['C1', 'C1 고급', '뉘앙스 · 글말'], ['all', '여러 급', '']];
  const sec = groups.map(([k, name, note]) => {
    const rows = all.filter((x) => x.lv === k); if (!rows.length) return '';
    return `<h2 id="${k.toLowerCase()}">${name} <small>${rows.length}편${note ? ` · ${note}` : ''}</small></h2>\n<div class="wl-grid">\n` + rows.map((x) => `<a class="wl-row" href="${x.u}"><b>${esc(x.ko)}</b><em>${esc(x.en)}</em></a>`).join('\n') + '\n</div>';
  }).join('\n');
  const cnt = (k) => all.filter((x) => x.lv === k).length;
  /* 문법 학습지 수 — worksheet/list.json(build-worksheets 가 만든다)에서 */
  const gram = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'worksheet/list.json'), 'utf8')); } catch (e) { return []; } })();
  const gl = (l) => gram.filter((x) => x.l === l).length;
  const gramBox = gram.length ? `<a class="wl-gram" id="grammar" href="/worksheet/"><span><b>문법 학습지 ${gram.length}장</b> <small>· Grammar worksheets</small><span>초급 ${gl('beginner')} · 중급 ${gl('intermediate')} · 고급 ${gl('advanced')} — 문법 하나에 한 장 · 설명 · 예문은 무료, 연습 · 정답은 Pro</span></span><em>보기 →</em></a>` : '';
  /* 레슨 키트 · 시험지(운영자 2026-12-14 「학습지 탭에도」) — lesson-kit/list.json(build-lesson-kit 가 만든다)에서 */
  const kit = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'lesson-kit/list.json'), 'utf8')); } catch (e) { return []; } })();
  /* 시험지는 /tests/ 한 곳으로(운영자 2026-12-15 「따로 시험지 섹션」) — tests/list.json(build-tests 가 만든다)에 레슨 키트 갈래 시험도 들어 있다 */
  const tests = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/list.json'), 'utf8')); } catch (e) { return kit.filter((x) => x.t === 'test'); } })();
  const kits = kit.filter((x) => x.t === 'kit');
  const kitBox = (kit.length || tests.length) ? `<a class="wl-gram" id="lesson-kit" href="/lesson-kit/#kits"><span><b>레슨 키트 ${kits.length}개</b> <small>· Lesson kits</small><span>문법 하나에 숙제지(정답 따로) · 수업 화면 · 말하기 카드 · 단어 테스트 — ${kits.map((x) => esc(x.ko)).join(' · ')}</span></span><em>보기 →</em></a>` +
    (tests.length ? `<a class="wl-gram" id="tests" href="/tests/"><span><b>시험지 ${tests.length}편</b> <small>· Tests</small><span>수업 끝에 보는 문법 시험 — 고르기 · O/X 고치기 · 빈칸 · 문장 만들기, 정답 따로 인쇄 · 수업 모드 — ${tests.map((x) => esc(x.ko)).join(' · ')}</span></span><em>보기 →</em></a>` : '') : '';
  const jump = groups.filter(([k]) => cnt(k)).map(([k, name]) => `<a href="#${k.toLowerCase()}">${name} ${cnt(k)}</a>`).join('') + (gram.length ? `<a href="#grammar">문법 ${gram.length}</a>` : '') +
    (kits.length ? `<a href="#lesson-kit">레슨 키트 ${kits.length}</a>` : '') + (tests.length ? `<a href="#tests">시험지 ${tests.length}</a>` : '');
  /* 상위 4개 통일(운영자 2026-12-18 「Words 처럼 다 통일」): 단어 「오늘」 틀 — 짧은 제목 · 급 탭(라디오 + CSS, 스크립트 없음) ·
     왼쪽 큰 아이콘 칸 넷(문법 · 레슨 키트 · 시험지 · 급별) + 누르는 칸 목록 · 오른쪽 곁칸(인쇄하는 법 · 선생님께). 위 sec · jump(옛 목록)는 쓰지 않는다 */
  void sec; void jump; void gramBox; void kitBox;
  /* 2026-12-28(운영자 「너무 빈다 · 다른 사이트 참고」): 글자 칸 대신 실제 종이 그림(assets/sheets — tools/build-sheet-thumbs.mjs). 급 단추 · 찾기는 hub.js */
  const lvs = groups.filter(([k]) => cnt(k)), LVN = Object.fromEntries(groups.map(([k, name]) => [k, name])), lvT = (x) => T(esc(x), esc(String(x).split(' ')[0]));
  const thumb = (x) => { const id = x.u.replace(/^\/|-worksheet\/$/g, ''); if (!fs.existsSync(path.join(ROOT, `assets/sheets/${id}.jpg`))) throw new Error(`종이 그림이 없다: ${id} — node tools/build-sheet-thumbs.mjs`); return id; };
  const kinds = [
    ['/worksheet/', 'gram-26-1', T('문법 학습지', 'Grammar worksheets'), T(`문법 하나에 한 장씩 ${gram.length}장. 설명 · 예문 · 연습 · 정답`, `${gram.length} sheets, one per grammar point`)],
    ['/tests/', `test-${tests.find((x) => x.t === 'test')?.id}`, T('시험지', 'Tests'), T(`수업 끝에 보는 문법 시험 ${tests.length}편, 정답 따로`, `${tests.length} end-of-lesson tests with answers`)],
    ['/lesson-kit/', `kit-${kits[0]?.id}-class`, T('레슨 키트', 'Lesson kits'), T('숙제지 · 수업 화면 · 말하기 카드 · 단어 테스트 한 묶음', 'Homework, slides, speaking cards and a word test')],
    ['#wl-list', 'food-ordering-taste', T('주제별 학습지', 'Topic worksheets'), T(`숫자 · 날짜 · 음식 · 병원처럼 주제로 고르는 ${all.length}편`, `${all.length} sheets by topic: numbers, dates, food, hospital`)],
  ].filter(([, img]) => fs.existsSync(path.join(ROOT, `assets/sheets/${img}.jpg`)));
  return head('Free Korean Worksheets (Printable PDF)', 'Free printable Korean worksheets: numbers and counters, dates, hangul, grammar and more — each with an answer key. Print or save as PDF.', '/worksheets/') +
hkTop({ h1: T('학습지', 'Worksheets'), n: all.length + gram.length + tests.length, lead: T('인쇄하거나 PDF · Word 로 저장하세요. 모든 학습지에 정답지가 있어요. 수업 중에는 화면에 크게 띄워 같이 풀 수 있어요.', 'Print, or save as PDF or Word. Every worksheet has an answer key, and you can show it full screen in class.'),
  btns: [['#wl-list', T('학습지 고르기', 'Choose a worksheet'), 1], ['/for-teachers.html', T('선생님용 숙제 도구', 'Homework tools for teachers')]], fig: hkFig(['gram-38-5', 'korean-particles']),
  nums: [[gram.length, T('문법 학습지', 'grammar worksheets')], [all.length, T('주제별 학습지', 'topic worksheets')], [tests.length, T('시험지', 'tests')], [T('정답지', 'Answers'), T('모든 장에 따로 있어요', 'on a separate sheet, every time')]] }) +
hkH(T('종류로 고르기', 'By type')) + hkPapers(kinds.map(([u, img, b, x]) => ({ u, img, b, s: x }))) +
hkH(T('주제별 학습지', 'Topic worksheets'), T(`${all.length}편`, `${all.length} sheets`), '', 'wl-list') + hkFind('주제로 찾기 (예: 숫자, 병원, 형용사)', 'Search (e.g. numbers, hospital, adjectives)') +
`<div class="hk-tabs" style="margin-bottom:22px"><button type="button" class="on" data-l="">${T('전체', 'All')} <small>${all.length}</small></button>${lvs.map(([k, name]) => `<button type="button" data-l="${k}">${lvT(name)} <small>${cnt(k)}</small></button>`).join('')}</div>` + HK_NONE +
hkPapers(all.map((x) => ({ u: x.u, img: thumb(x), ...(/^(test|kit|gram)/.test(thumb(x)) ? {} : { t: { A1: 0, A2: 2, B1: 1, B2: 1, C1: 3 }[x.lv] || 0 }), b: T(esc(x.ko), esc(x.en)), s: T(esc(x.en), esc(x.ko)), e: lvT(LVN[x.lv] || x.lv), at: `data-l="${x.lv}" data-s="${esc((x.ko + ' ' + x.en).toLowerCase())}"` }))) +
hkH(T('이렇게 쓰세요', 'How to use them')) + hkSteps([[T('고르고 열기', 'Pick and open'), T('종이 그림을 보고 고르세요. 누르면 전체가 보여요.', 'Choose by the preview. Click to see the whole sheet.')], [T('인쇄하거나 저장', 'Print or save'), T('A4 에 맞춰 두었어요. PDF 와 Word 로도 저장돼요.', 'Laid out for A4. You can also save as PDF or Word.')], [T('풀고 맞춰 보기', 'Do it and check'), T('정답지는 따로 인쇄돼요. 틀린 문법은 설명 쪽에서 다시 보세요.', 'The answer key prints separately. Look up what you missed on the grammar page.')]]) +
hkBand([...new Set(['particles-workbook', ...booksWithSheets(sheets.map((w) => w.id))])].slice(0, 3), 'worksheets-hub', T('한 권으로 이어서 풀기', 'Prefer one book?'), T('낱장을 단원 차례대로 묶고 복습과 정답을 넣은 PDF 책이에요. 인쇄해도 되고 태블릿에 써도 돼요.', 'The same kind of practice in unit order, with reviews and answers in one PDF. Print it or write on a tablet.')) +
`
` + foot;
}

initShop({ esc, head, foot, sheets });
checkShop(sheets, bad);

if (bad.length) { console.error('학습지 자료에 문제가 있다:\n  - ' + bad.join('\n  - ')); process.exit(1); }
const out = new Map(sheets.map((w) => [`${w.id}-worksheet/index.html`, sheetPage(w)]));
/* 새 학습지는 목록보다 먼저 써 둔다 — 목록은 종이 그림이 있어야 하고, 그림(build-sheet-thumbs)은 쪽이 있어야 찍힌다 */
if (!CHECK) for (const [f, body] of out) { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), body); }
out.set('worksheets/index.html', hubPage());
out.set('shop/index.html', shopPage());
for (const k of SHOP.books) out.set(`shop/${k.id}/index.html`, bookPage(k));
out.set('shop/thanks/index.html', thanksPage());
/* 자료실(#library)이 한 번에 펼쳐 보여 주는 목록 — 손으로 쓴 쪽 + 만든 쪽 */
out.set('worksheets/list.json', JSON.stringify([...hand.map(([u, en, ko, lv]) => ({ u, en, ko, lv })), ...sheets.map((w) => ({ u: `/${w.id}-worksheet/`, en: w.title.en, ko: w.title.ko, lv: w.level }))]) + '\n');
let diff = 0;
for (const [f, body] of out) {
  const p = path.join(ROOT, f);
  if (CHECK) { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== body) { console.error(`${f} 가 자료와 다르다 — node tools/build-sheets.mjs`); diff++; } continue; }
  fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body);
}
if (CHECK) {
  if (diff) process.exit(1);
  console.log(`학습지 검사 — 통과 (${sheets.length}편 + 목록)`);
  /* 첫 화면 책 코너도 같은 자료(shop.json)에서 나온다 — 어긋나면 여기서 막는다 */
  const { execFileSync } = await import('node:child_process');
  try { execFileSync(process.execPath, [path.join(ROOT, 'tools/build-home-books.mjs'), '--check'], { stdio: 'inherit' }); } catch { process.exit(1); }
} else {
  console.log(`학습지 — ${sheets.length}편 + 목록 → <id>-worksheet/ · worksheets/`);
  await import('./build-home-books.mjs');
}
