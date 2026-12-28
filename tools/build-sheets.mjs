#!/usr/bin/env node
/* 학습지 틀 — docs/worksheets/<id>.json → /<id>-worksheet/index.html (인쇄용 A4 학습지 + 정답지) + /worksheets/index.html(목록)
   + /shop/index.html(상점 — docs/shop.json).
   운영자 2026-10-14 「이런 학습지 많이 만들자」 — 수사 학습지(손으로 쓴 쪽)와 같은 모양을 자료 한 파일로 찍어 낸다.
   자료를 늘리는 일은 안티 그래비티 · Claude 가 JSON 만 쓰면 된다(지시 docs/antigravity/antigravity-worksheets-task.md, 검사 check-sheets).
   JSON 모양은 docs/worksheets/_schema.md. 인쇄 단추는 numbers-worksheet.js(id nwPrint · nwAns)를 같이 쓴다.
   node tools/build-sheets.mjs          만들기
   node tools/build-sheets.mjs --check  모양 검사 + 쪽이 자료와 같은지(CI) */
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
    } else if (s.type !== 'text') bad.push(`${sa}: type 은 table · text · practice`);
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
${extra}</head>
<body>
${siteHeaderBlock({ lang: 'en', active: activeOf(url) })}
<main${/^\/(shop|worksheets)\/$/.test(url) ? ' class="wide"' : /-worksheet\/$/.test(url) ? ' class="sheet"' : ''}>
`;
const foot = `</main>
${siteFooterBlock({ mode: 'en' })}
</body>
</html>
`;
// 폰에서 표가 옆으로 밀릴 때 키보드로도 스크롤하게(주간 점검 #701)
const table = (s) => `    <div class="nw-tw" tabindex="0" role="region" aria-label="${esc(s.title?.en || s.cols.join(' · '))}"><table class="nw-t${s.cols.length === 4 ? ' nw-c' : ''}"><tr>${s.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>` +
  s.rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i === 0 ? 'k' : 'l'}">${esc(c)}</td>`).join('')}</tr>`).join('') + '</table></div>\n';
function sheetPage(w) {
  const ad = bookAd(w);
  let n = 0, pn = 0;
  const work = w.sections.map((s) => {
    n++;
    const h = `    <div class="nw-h3">${n} · ${esc(s.title.en)}${s.title.ko ? ` · ${esc(s.title.ko)}` : ''}</div>\n`;
    if (s.type === 'table') return h + table(s) + (s.note ? `    <p class="nw-sub">${esc(s.note)}</p>\n` : '');
    if (s.type === 'text') return h + `    <p class="nw-sub">${esc(s.text)}</p>\n`;
    pn++;
    return h + (s.hint ? `    <p class="nw-sub">${esc(s.hint)}</p>\n` : '') + `    <ol class="nw-q" style="padding:0">${s.items.map((x, i) => `<li>${i + 1}. ${qLine(x.q)}</li>`).join('')}</ol>\n`;
  }).join('\n');
  let pi = 0;
  const ans = w.sections.filter((s) => s.type === 'practice').map((s) =>
    `    <div class="nw-h3">${esc(s.title.en)}</div>\n    <ol class="nw-q" style="padding:0">${s.items.map((x, i) => `<li>${i + 1}. ${esc(x.a)}</li>`).join('')}</ol>\n`).join('');
  const url = `/${w.id}-worksheet/`;
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'LearningResource', name: w.title.en, url: `https://everykoreans.com${url}`, inLanguage: ['en', 'ko'], isAccessibleForFree: true, educationalLevel: w.level, learningResourceType: 'Worksheet' })}</script>\n`;
  const wsFile = `<meta name="ws-file" content="${esc('Cheesepotato_' + (w.level === 'all' ? 'All' : w.level) + '_' + w.title.en.replace(/[^0-9A-Za-z]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40))}">\n`;
  return head(`${w.title.en} (Free PDF)`, w.desc.en, url, ld + wsFile + (ad ? BOOK_AD_CSS : '')) + `<h1>${T(esc(w.title.ko), esc(w.title.en))}</h1>
<p>${T(esc(w.sub.ko), esc(w.sub.en))}</p>
<div class="box">
  <div class="nw-bar no-print"><div class="nw-row"><span>${T('학습지', 'Worksheet')}</span><button class="nw-b dark" id="nwPrint" type="button">${T('인쇄 · PDF', 'Print / PDF')}</button><button class="nw-b" id="nwDocx" type="button">Word</button></div><div class="nw-row"><span>${T('정답지', 'Answer key')}</span><button class="nw-b dark" id="nwAns" type="button">${T('인쇄 · PDF', 'Print / PDF')}</button><button class="nw-b" id="nwAnsDocx" type="button">Word</button></div></div>
  <div class="nw-paper nw-work">
    <div class="nw-top"><span>Name: ______________________</span><span>Date: ____________</span></div>
    <div class="nw-h">${esc(w.title.en)} · ${esc(w.title.ko)}</div>
    <p class="nw-sub">${esc(w.sub.en)}. ${esc(w.sub.ko)}</p>
${work}
    <div class="nw-foot">Free Korean lessons · everykoreans.com · 치즈감자 CheesePotato</div>
  </div>
  <div class="nw-paper nw-ans">
    <div class="nw-top"><span>Answer key · 정답</span><span>${esc(w.title.en)}</span></div>
${ans}    <div class="nw-foot">Free Korean lessons · everykoreans.com · 치즈감자 CheesePotato</div>
  </div>
</div>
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
  void sec; void jump;
  const IC = {
    gram: '<path d="M5 4h11l3 3v13H5zM9 9h6M9 13h6M9 17h3"/>',
    kit: '<path d="M4 8h16v12H4zM9 8V5h6v3M4 13h16"/>',
    test: '<path d="M6 3h12v18H6zM9 8l1.5 1.5L13 7M9 14h6M9 17h4"/>',
    sheet: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',
    print: '<path d="M7 9V3h10v6M5 9h14v8h-3M8 17H5V9M8 14h8v7H8z"/>',
    teach: '<path d="M3 5h18v11H3zM8 20h8M12 16v4M7 9h6M7 12h4"/>',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  const tiles = [
    gram.length ? ['/worksheet/', 'gram', '문법 학습지', 'Grammar', `${gram.length}장`, `초급 ${gl('beginner')} · 중급 ${gl('intermediate')} · 고급 ${gl('advanced')}`] : null,
    kits.length ? ['/lesson-kit/#kits', 'kit', '레슨 키트', 'Lesson kits', `${kits.length}개`, '숙제지 · 수업 화면 · 말하기 카드'] : null,
    tests.length ? ['/tests/', 'test', '시험지', 'Tests', `${tests.length}편`, '수업 끝 문법 시험 · 정답 따로'] : null,
    ['#wl-list', 'sheet', '주제별 학습지', 'Topic worksheets', `${all.length}편`, '숫자 · 날짜 · 한글 · 생활 낱말'],
  ].filter(Boolean);
  const tileHtml = `<div class="wl-tiles">${tiles.map(([u, k, ko, en, n, sub]) => `<a class="wl-tile" href="${u}">${ic(k)}<b>${T(ko, en)} <i>${n.replace(/[^\d,]/g, '')}</i></b><span><span class="l-ko">${sub}</span></span></a>`).join('')}</div>`;
  const lvs = groups.filter(([k]) => cnt(k));
  const tabCss = lvs.map(([k]) => `#wl-${k}:checked~.wl-tabs label[for=wl-${k}]{border-color:var(--ink);background:var(--surface,#fff);box-shadow:inset 0 -3px 0 var(--ink)}#wl-${k}:checked~.wl-rows .wl-card:not([data-lv=${k}]){display:none}`).join('');
  const LVN = Object.fromEntries(groups.map(([k, name]) => [k, name]));
  const lvT = (s) => T(esc(s), esc(String(s).split(' ')[0]));   // 「A1 입문」 → 영어는 「A1」
  const list = `<div class="wl-filter" id="wl-list"><input type="radio" name="wl" id="wl-every" class="wl-r" checked>${lvs.map(([k]) => `<input type="radio" name="wl" id="wl-${k}" class="wl-r">`).join('')}
<div class="wl-tabs"><label for="wl-every">${T('전체', 'All')} <i>${all.length}</i></label>${lvs.map(([k, name]) => `<label for="wl-${k}">${lvT(name)} <i>${cnt(k)}</i></label>`).join('')}</div>
<div class="wl-rows">
${all.map((x) => `<a class="wl-card" data-lv="${x.lv}" href="${x.u}"><b>${T(esc(x.ko), esc(x.en))}</b><em>${T(esc(x.en), esc(x.ko))}</em><span>${lvT(LVN[x.lv] || x.lv)}</span></a>`).join('\n')}
</div></div>`;
  const side = `<aside class="wl-side">
<div class="wl-box"><h3>${ic('print')}${T('인쇄하는 법', 'How to print')}</h3><ol><li>${T('학습지를 열고 <b>Print / PDF</b> 를 눌러요.', 'Open a worksheet and press <b>Print / PDF</b>.')}</li><li>${T('정답지는 <b>Answer key</b> 에서 따로 뽑아요.', 'Print the answers from <b>Answer key</b>.')}</li><li>${T('Word 로 받아 고쳐 써도 돼요.', 'You can also download Word and edit it.')}</li></ol></div>
<div class="wl-box"><h3>${ic('teach')}${T('선생님께', 'For teachers')}</h3><p>${T('없는 주제가 있으면 알려 주세요. 새 학습지를 계속 더하고 있어요.', 'Missing a topic? Tell us. We keep adding new worksheets.')}</p><a class="wl-ln" href="/for-teachers.html">${T('교사용 무료 수업 도구 →', 'Free teaching tools →')}</a></div>
</aside>`;
  const WL2_CSS = `<style>
.wl-hd{margin-top:3px}.wl-hd h1{font-size:44px;line-height:1.15;letter-spacing:-.02em;margin:0 0 4px}.wl-hd h1 small{font-size:20px;color:var(--ink-3);font-weight:600;margin-left:8px}.wl-hd p{margin:0 0 18px;color:var(--ink-3)}
.wl-lay{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:28px;align-items:start}
.wl-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 26px}
.wl-tile{display:flex;flex-direction:column;gap:2px;padding:16px 14px;border:2px solid var(--ink);border-bottom-width:5px;border-radius:12px;background:var(--surface,#fff);color:var(--ink);text-decoration:none}
.wl-tile:active{transform:translateY(3px);border-bottom-width:2px;margin-bottom:3px}.wl-tile:hover{background:var(--tint)}
.wl-tile svg,.wl-box svg{width:28px;height:28px;fill:none;stroke:var(--ink);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;margin-bottom:8px}
.wl-tile b{font-size:16px}.wl-tile b i{font-style:normal;font-weight:600;color:var(--ink-3);font-size:14px}.wl-tile small{font-size:12.5px;color:var(--ink-3)}.wl-tile>span{font-size:12.5px;line-height:1.45;color:var(--ink-2);margin-top:6px}
.wl-r{position:absolute;opacity:0;pointer-events:none}
.wl-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.wl-tabs label{cursor:pointer;padding:9px 14px;border:2px solid var(--line);border-radius:8px;font-weight:700;font-size:14.5px;background:var(--tint)}.wl-tabs label i{font-style:normal;color:var(--ink-3);font-weight:600;margin-left:4px}
#wl-every:checked~.wl-tabs label[for=wl-every]{border-color:var(--ink);background:var(--surface,#fff);box-shadow:inset 0 -3px 0 var(--ink)}
${tabCss}
.wl-rows{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.wl-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;align-items:center;padding:11px 14px;border:2px solid var(--line);border-bottom-width:4px;border-radius:10px;background:var(--surface,#fff);color:var(--ink);text-decoration:none}
.wl-card:hover{border-color:var(--ink)}.wl-card b{font-size:15px;line-height:1.35;word-break:keep-all}.wl-card em{grid-column:1;font-style:normal;font-size:12px;color:var(--ink-3)}.wl-card>span{grid-column:2;grid-row:1/3;font-size:11.5px;font-weight:700;color:var(--ink-3);white-space:nowrap}
.wl-side{display:grid;gap:14px}.wl-box{padding:16px;border:1px solid var(--line);border-radius:10px;background:var(--surface,#fff)}
.wl-box h3{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:15.5px}.wl-box h3 small{font-weight:500;color:var(--ink-3);font-size:12.5px}.wl-box h3 svg{width:20px;height:20px;margin:0;flex:none}
.wl-box ol{margin:0;padding-left:20px;font-size:14px;line-height:1.7}.wl-box ol li::marker{color:var(--ink-3);font-weight:700}.wl-box p{margin:0 0 10px;font-size:14px;line-height:1.55;color:var(--ink-2)}
.wl-ln{display:block;padding:10px 12px;border:2px solid var(--line);border-bottom-width:4px;border-radius:8px;color:var(--ink);text-decoration:none;font-weight:700;font-size:14.5px}.wl-ln:hover{border-color:var(--ink)}
@media(max-width:900px){.wl-hd{margin-top:-24px}.wl-hd h1{font-size:36px}.wl-lay{grid-template-columns:minmax(0,1fr)}.wl-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.wl-hd h1{font-size:30px}.wl-rows{grid-template-columns:1fr}.wl-tile{padding:14px 12px}.wl-tile>span{display:none}.wl-tabs{flex-wrap:nowrap;overflow-x:auto;margin-right:-20px;padding-right:20px;scrollbar-width:none}.wl-tabs label{flex:none;padding:8px 11px;font-size:13.5px}}
</style>
`;
  return head('Free Korean Worksheets (Printable PDF)', 'Free printable Korean worksheets: numbers and counters, dates, hangul, grammar and more — each with an answer key. Print or save as PDF.', '/worksheets/', WL_CSS + WL2_CSS) +
`<div class="wl-hd"><h1>${T('학습지', 'Worksheets')}</h1><p>${T('인쇄하거나 PDF · Word 로 저장하세요. 모든 학습지에 정답지가 있어요.', 'Print, or save as PDF or Word. Every worksheet has an answer key.')}</p></div>
<div class="wl-lay"><div class="wl-main">
${tileHtml}
${list}
</div>
${side}</div>
<style>${HUB_BOOKS_CSS}</style>${hubBooks([...new Set([...booksWithSheets(sheets.map((w) => w.id)), 'particles-workbook'])], 'worksheets-hub')}
` + foot;
}

initShop({ esc, head, foot, sheets });
checkShop(sheets, bad);

if (bad.length) { console.error('학습지 자료에 문제가 있다:\n  - ' + bad.join('\n  - ')); process.exit(1); }
const out = new Map(sheets.map((w) => [`${w.id}-worksheet/index.html`, sheetPage(w)]));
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
