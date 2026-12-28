#!/usr/bin/env node
/* 레슨 키트 — docs/lesson-kit/<문법 id>.json 하나로 수업 · 숙제 자료 네 가지 + 갈래 시험지(docs/lesson-kit/test-<갈래>.json).
   계획 docs/plans/lesson-kit.md(운영자 2026-12-14 「프레플리 수업 자료 대량으로 · 디테일하게」).
   ① 숙제지 A4 2쪽 — 1쪽 문법 정리(뜻 · 만들기 · 예문 2 · 조심 · 헷갈리는 짝) / 2쪽 연습(고르기 · 문장 연결 — O/X 는 운영자 2026-12-14 「빼」) + 아래에 거꾸로 정답
   ② 수업 화면 16:9 슬라이드 6장(/lesson-kit/<id>/class/ — ← → 넘기기, 스페이스로 정답 하나씩)
   ③ 말하기 카드 — 질문 8~12 + 역할극 2(A4, 잘라 쓰는 카드)
   ④ 단어 테스트 — 뜻 쓰기 + 빈칸(<보기>), 정답 쪽 따로
   ⑤ 시험지 — 갈래 문법을 섞은 20문항(고르기 15 · 문장 쓰기 5) + 정답
   숙제지 모양은 2026-12-13 Arkah WEEK 2 숙제처럼 흰 바탕 · 검정 글자 · 얇은 줄 · 왼쪽 정렬 제목 · 번호 문항 · <보기> 상자.
   뜻 · 이름 · 급은 sentences.js(+ grammar-en.js)에서 자동, 키트 JSON 의 meaning 이 있으면 그것을 쓴다.
   예문의 from 은 docs/grammar-sentences.json 의 번호 — 고쳐 쓴 것은 was 에 원래 문장을 남긴다(검사가 원본과 맞춰 본다).

   node tools/build-lesson-kit.mjs            사이트 쪽 만들기(/lesson-kit/ 목록 · /lesson-kit/<id>/ · /class/ · list.json)
   node tools/build-lesson-kit.mjs --check    자료 모양 검사 + 쪽이 자료와 같은지(CI — check-lesson-kit)
   node tools/build-lesson-kit.mjs --pdf [id …] [--student "이름" --week N] [--date 2026.12.20] [--out 폴더]
       운영자용 PDF(books-out/lesson-kit/ — 저장소에 안 올림). 이름 · 주차를 주면 머리에 「WEEK N · 이름 · 날짜」가 찍힌다. 날짜는 오늘(한국 시간)이 자동, --date 로 바꾼다. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { HK_HEAD, hkTop, hkFig, hkH, hkPapers, hkFind, HK_NONE, hkBox, hkLinks, hkBookBox, hkBand, hkSteps } from './lib/hub-kit.mjs';   // 목록 쪽 부품(hub.css · hub.js)
import { fileURLToPath, pathToFileURL } from 'node:url';
import { siteHeaderBlock, T } from './lib/site-header.mjs';
import { siteFooterBlock } from './lib/site-footer.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'docs/lesson-kit');
const argv = process.argv.slice(2);
const CHECK = argv.includes('--check');
const PDF = argv.includes('--pdf');
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CIRC = ['①', '②', '③', '④', '⑤'];

/* ── 자료 ── */
const { SB_CATS } = await import(pathToFileURL(path.join(ROOT, 'sentences.js')).href);
const { GRAMMAR_EN } = await import(pathToFileURL(path.join(ROOT, 'grammar-en.js')).href);
const GS = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/grammar-sentences.json'), 'utf8'));
const POINT = new Map(), CAT = new Map();
for (const c of SB_CATS) { CAT.set(c.id, c); for (const p of c.points) POINT.set(p.id, { ...p, cat: c }); }
const LV = { beginner: ['초급', 'Beginner'], intermediate: ['중급', 'Intermediate'], advanced: ['고급', 'Advanced'] };

const files = fs.existsSync(SRC) ? fs.readdirSync(SRC).filter((f) => f.endsWith('.json')).sort() : [];
const kits = [], tests = [], bad = [];
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
  if (f !== `${j.id}.json`) bad.push(`${f}: 파일 이름은 <id>.json`);
  (j.id.startsWith('test-') ? tests : kits).push(j);
}

/* ── 모양 검사 — 정답이 하나뿐인지 사람이 보기 전에, 기계가 볼 수 있는 것만 ── */
const between = (a, lo, hi) => Array.isArray(a) && a.length >= lo && a.length <= hi;
function checkChoose(at, arr, lo, hi) {
  if (!between(arr, lo, hi)) bad.push(`${at}: choose ${lo}~${hi}개`);
  for (const [i, q] of (arr || []).entries()) {
    if (!q.q || !between(q.opts, 3, 4)) bad.push(`${at} choose[${i}]: q · opts 3~4개`);
    if (!(q.a >= 0 && q.a < (q.opts || []).length)) bad.push(`${at} choose[${i}]: a 는 opts 번호(0부터)`);
    if (new Set(q.opts).size !== (q.opts || []).length) bad.push(`${at} choose[${i}]: 같은 보기가 둘`);
  }
}
function checkOx(at, arr, lo, hi) {
  if (!between(arr, lo, hi)) bad.push(`${at}: ox ${lo}~${hi}개`);
  for (const [i, x] of (arr || []).entries()) {
    if (!x.s || typeof x.ok !== 'boolean' || !x.why) bad.push(`${at} ox[${i}]: s · ok · why`);
    if (x.ok === false && !x.fix) bad.push(`${at} ox[${i}]: 틀린 문장은 fix`);
  }
  if (arr && (arr.every((x) => x.ok) || arr.every((x) => !x.ok))) bad.push(`${at}: O/X 가 한쪽으로만`);
}
for (const k of kits) {
  const at = `${k.id}.json`, p = POINT.get(k.id);
  if (!p) { bad.push(`${at}: sentences.js 에 없는 문법 id`); continue; }
  if (!k.title?.ko || !k.title?.en) bad.push(`${at}: title.ko · en`);
  if (!k.form?.rule?.ko || !between(k.form?.rows, 2, 6)) bad.push(`${at}: form.rule · rows 2~6줄`);
  if (!between(k.examples, 2, 2)) bad.push(`${at}: examples 2개`);
  for (const [i, e] of (k.examples || []).entries()) {
    if (!e.ko || !e.en) bad.push(`${at} examples[${i}]: ko · en`);
    if (e.from != null) {   // 원본 번호가 맞는지 — 원본이 바뀌면 여기서 알린다
      const src = GS[k.id]?.[e.from]?.ko;
      if (src !== (e.was || e.ko)) bad.push(`${at} examples[${i}]: grammar-sentences.json ${k.id}[${e.from}] 가 「${src}」 — was 또는 ko 와 달라요`);
    }
  }
  if (!between(k.care, 1, 3) || k.care.some((c) => !c.ko || !c.en || !c.good)) bad.push(`${at}: care 1~3개(ko · en · good)`);
  if (k.pair && (!POINT.get(k.pair.id) || !k.pair.ko || !k.pair.a || !k.pair.b)) bad.push(`${at}: pair.id · ko · a · b`);
  checkChoose(at, k.choose, 4, 6);
  if (!k.connect?.hint?.ko || !k.connect?.example?.ans || !between(k.connect?.items, 3, 5) || k.connect.items.some((x) => !x.a || !x.b || !x.ans)) bad.push(`${at}: connect.hint · example · items 3~5개`);
  if (!between(k.speak, 8, 12)) bad.push(`${at}: speak 8~12개`);
  if (!between(k.roles, 2, 2) || k.roles.some((r) => !r.title?.ko || !r.a || !r.b)) bad.push(`${at}: roles 2개(title · a · b)`);
  if (!between(k.words, 10, 15) || k.words.some((w) => !w.ko || !w.en)) bad.push(`${at}: words 10~15개(ko · en)`);
  const blanks = (k.words || []).filter((w) => w.ex);
  if (blanks.length < 4 || blanks.some((w) => !w.ex.includes('___') || !w.ans)) bad.push(`${at}: 빈칸 낱말(ex 에 ___ · ans) 4개 이상`);
}
for (const t of tests) {
  const at = `${t.id}.json`;
  if (!CAT.get(t.cat)) bad.push(`${at}: cat 이 SB_CATS 갈래 번호가 아니다`);
  if (!Array.isArray(t.points) || t.points.some((id) => !POINT.get(id) || POINT.get(id).cat.id !== t.cat)) bad.push(`${at}: points 는 그 갈래의 문법 id`);
  checkChoose(at, t.choose, 15, 15);   // 고르기 15 + 문장 쓰기 5 = 20(O/X 는 2026-12-14 운영자 「빼」)
  if (!between(t.write, 5, 5) || t.write.some((w) => !t.points.includes(w.g) || !w.q || !w.ans)) bad.push(`${at}: write 5개(g · q · ans)`);
}
if (bad.length) { console.error('레슨 키트 자료에 문제가 있다:\n  - ' + bad.join('\n  - ')); process.exit(1); }

/* ── 종이(A4) 모양 — 우리 책 쪽과 같은 규칙(운영자 2026-12-14 「조금 더 우리 스타일에 가깝고 깔끔하게」)
   · 머리글은 작은 대문자 회색 한 줄(책의 UNIT 머리글처럼), 굵은 검정 줄 없음 · 줄은 머리카락 줄(#d9d2c6)
   · 글자는 잉크(#1d1a17), 보조 글은 #6d655c · #9a9288 두 가지만
   · 주황은 제목 밑 짧은 막대 한 곳만 · 모서리 5px(<보기> · 짝 상자)
   · 영어는 제목 옆 작은 한 마디로만 — 한 줄씩 따라붙지 않게 ── */
const INK = '#1d1a17', MUTE = '#6d655c', FAINT = '#9a9288', RULE = '#d9d2c6', ORANGE = '#E8642C';
const PAPER_CSS = `
.lk-pg{background:#fff;color:${INK};border:1px solid ${RULE};border-radius:5px;max-width:210mm;margin:0 auto 18px;padding:14mm 17mm 18mm;box-sizing:border-box;font:400 10.4pt/1.6 Pretendard,"Pretendard Variable","Apple SD Gothic Neo","Malgun Gothic",sans-serif;position:relative;text-align:left;word-break:keep-all}
.lk-pg *{box-sizing:border-box}
.lk-run{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:7.2pt;font-weight:600;letter-spacing:.12em;color:${FAINT};padding-bottom:3mm;border-bottom:.6px solid ${RULE}}
.lk-run b{color:${INK};font-weight:700;letter-spacing:.04em}
.lk-name{letter-spacing:.02em;font-weight:500}
.lk-date{display:inline-block;min-width:22mm;border-bottom:.6px solid ${FAINT};text-align:center;color:${INK};letter-spacing:.04em}.lk-date:not(:empty){border-bottom:0;min-width:0}
.lk-head{margin:6mm 0 0}
.lk-eye{font-size:8pt;font-weight:700;letter-spacing:.08em;color:${MUTE}}
.lk-h1{font-size:22pt;font-weight:800;letter-spacing:-.01em;line-height:1.2;margin:1.5mm 0 0}
.lk-bar{display:block;width:12mm;height:1.2mm;background:${ORANGE};margin:2.6mm 0 2.6mm}
.lk-lead{font-size:11pt;color:${INK};margin:0}
.lk-lead small{display:block;font-size:8.6pt;color:${MUTE};margin-top:.5mm}
.lk-sec{margin-top:5.6mm;break-inside:avoid}
.lk-sec>h3{display:flex;align-items:center;gap:2.6mm;font-size:11.4pt;font-weight:800;margin:0 0 2.8mm;padding-bottom:1.8mm;border-bottom:1px solid ${INK}}
.lk-sec>h3 .no{display:inline-flex;align-items:center;justify-content:center;width:6mm;height:6mm;border-radius:5px;background:${INK};color:#fff;font-size:8pt;font-weight:700;letter-spacing:0;flex:none}
.lk-sec>h3 small{font-size:8pt;font-weight:500;color:${FAINT};letter-spacing:.02em;margin-left:auto}
.lk-sec p{margin:0 0 1.4mm}
.lk-mute{color:${MUTE}}
.lk-pg table{min-width:0;border-collapse:collapse}
.lk-form{width:auto;margin-top:2mm}
.lk-form td{padding:.8mm 6mm .8mm 0;border:0;border-bottom:.6px solid ${RULE};font-size:10.4pt}
.lk-form td.v{color:${INK};font-weight:600;padding-right:0}
.lk-form td.a{color:${FAINT};padding-right:3mm}
.lk-form tr:first-child td{border-top:.6px solid ${RULE}}
.lk-ex{list-style:none;padding:0;margin:0}
.lk-ex li{display:grid;grid-template-columns:6mm 1fr;margin:0 0 1.8mm}
.lk-ex .n{color:${FAINT};font-weight:700;font-size:9pt;padding-top:.6mm}
.lk-ex .k{font-size:11.4pt;font-weight:600}
.lk-ex .e{display:block;font-size:8.6pt;color:${MUTE}}
.lk-care{list-style:none;padding:0;margin:0}
.lk-care li{margin:0 0 2mm}
.lk-care .r{display:grid;grid-template-columns:auto 1fr;gap:.6mm 3mm;margin-top:1mm;padding-left:3mm;border-left:.8mm solid ${RULE};font-size:10pt}
.lk-care .r i{font-style:normal;font-size:7.6pt;font-weight:700;color:${FAINT};letter-spacing:.06em;padding-top:.5mm}
.lk-care .bad{text-decoration:line-through;text-decoration-color:${FAINT};color:${MUTE}}
.lk-pair{border:.6px solid ${RULE};border-radius:5px;padding:3.4mm 4mm;background:#faf8f3}
.lk-pair p{margin:0 0 1.6mm}
.lk-pair .r{display:grid;grid-template-columns:auto 1fr;gap:1mm 3mm;font-size:10pt}
.lk-pair .r i{font-style:normal;color:${FAINT};font-weight:700;font-size:8pt;padding-top:.4mm}
ol.lk-q{list-style:none;padding:0;margin:0}
ol.lk-q>li{display:grid;grid-template-columns:7mm 1fr;margin:0 0 2.6mm;break-inside:avoid}
ol.lk-q>li>.n{font-weight:700}
.lk-opts{display:flex;flex-wrap:wrap;gap:.6mm 7mm;margin-top:1mm;color:${INK}}
.lk-opts span{white-space:nowrap}
.lk-ln{display:inline-block;border-bottom:.8px solid ${INK};min-width:38mm;height:1.1em;vertical-align:baseline}
.lk-wl{display:flex;align-items:flex-end;margin-top:1mm}.lk-wl .lk-ln{flex:1;min-width:0;height:1.5em}
.lk-ox{display:inline-block;width:9mm;height:5.2mm;border:.8px solid ${INK};border-radius:5px;vertical-align:-1.4mm;margin-left:2mm}
.lk-arrow{color:${FAINT};margin-right:1.4mm}
.lk-oxr{display:flex;flex-wrap:wrap;align-items:flex-end;gap:1mm 5mm}.lk-fix{display:inline-flex;align-items:flex-end;flex:1;min-width:48mm}.lk-fix .lk-ln{flex:1;min-width:0}
.lk-box{border:.8px solid ${INK};border-radius:5px;padding:3.4mm 4mm 2.4mm;margin:3mm 0 4mm;position:relative}
.lk-box>.t{position:absolute;top:-2.2mm;left:3.4mm;background:#fff;padding:0 1.6mm;font-size:8pt;font-weight:700;line-height:1.2}
.lk-foot{display:flex;justify-content:space-between;font-size:7.4pt;letter-spacing:.06em;color:${FAINT};margin-top:8mm}
.lk-foot b{color:${INK};font-weight:700}
.lk-ans ol.lk-q>li{margin-bottom:1.6mm}
/* 거꾸로 넣는 정답(2쪽 아래) — 옅은 바탕 상자 · 두 칸. 돌리면 위쪽 점선이 자르는 선처럼 보인다 */
.lk-flip{transform:rotate(180deg);margin-top:9mm;background:#faf8f3;border:.6px solid ${RULE};border-radius:8px;padding:3.4mm 4.6mm 3.6mm;font-size:8.8pt;line-height:1.5;color:${INK}}
.lk-flip-h{display:flex;align-items:baseline;gap:3mm;padding-bottom:2mm;margin-bottom:2.4mm;border-bottom:.6px dashed #bdb5a8}
.lk-flip-h b{font-size:10pt;font-weight:800}
.lk-flip-h span{font-size:7pt;font-weight:600;letter-spacing:.12em;color:${FAINT}}
.lk-flip-c{display:grid;grid-template-columns:38% 1fr;gap:0 7mm}
.lk-flip-t{font-size:7.6pt;font-weight:700;color:${MUTE};letter-spacing:.06em;margin-bottom:1mm}
.lk-flip ol{list-style:none;margin:0;padding:0}.lk-flip li{display:grid;grid-template-columns:4.4mm 1fr;margin:0 0 .5mm}
.lk-flip li .n{color:${FAINT};font-weight:700}
.lk-flip ol.two{columns:2;column-gap:5mm}.lk-flip ol.two li{break-inside:avoid}
ol.lk-cols{columns:2;column-gap:10mm}ol.lk-cols>li{break-inside:avoid}
.lk-ans .lk-sec{margin-top:5mm}
/* 말하기 카드 — 잘라 쓰는 칸(옅은 점선) */
.lk-cards{display:grid;grid-template-columns:1fr 1fr;margin-top:5mm;border-top:.8px dashed #bdb5a8;border-left:.8px dashed #bdb5a8}
.lk-card{border-right:.8px dashed #bdb5a8;border-bottom:.8px dashed #bdb5a8;padding:5mm 5mm 4mm;min-height:40mm;display:flex;flex-direction:column;gap:2.4mm}
.lk-card .n{font-size:7.4pt;color:${FAINT};font-weight:700;letter-spacing:.1em}
.lk-card .q{font-size:13pt;font-weight:600;line-height:1.5}
.lk-role{border:.8px dashed #bdb5a8;margin-top:6mm;display:grid;grid-template-columns:1fr 1fr}
.lk-role>div{padding:5mm;min-height:56mm}
.lk-role>div+div{border-left:.8px dashed #bdb5a8}
.lk-role .who{font-size:7.4pt;font-weight:700;color:${FAINT};letter-spacing:.1em;display:block;margin-bottom:2mm}
.lk-role h4{margin:0 0 2.4mm;font-size:12pt;font-weight:800}
.lk-role p{font-size:10.6pt;margin:0;line-height:1.65}
.lk-wt{width:100%}
.lk-wt td{border:0;border-bottom:.6px solid ${RULE};padding:3mm 1mm 1mm;vertical-align:bottom;font-size:10.4pt}
.lk-wt td.k{width:27%;font-weight:600;font-size:11.2pt}
.lk-wt td.no{width:6%;color:${FAINT};font-weight:700;font-size:8.6pt}
.lk-chips{display:flex;flex-wrap:wrap;gap:1mm 7mm;font-weight:600}
.lk-score{display:inline-block;margin-left:auto;font-size:9pt;color:${MUTE}}
@media (max-width:600px){.lk-flip-c{grid-template-columns:1fr;gap:3mm}.lk-pg{padding:18px 16px 20px;font-size:14px}.lk-h1{font-size:26px}.lk-cards{grid-template-columns:1fr}.lk-role{grid-template-columns:1fr}.lk-role>div+div{border-left:0;border-top:.8px dashed #bdb5a8}.lk-wt{table-layout:fixed}.lk-wt td.k{width:30%;font-size:14px;word-break:break-all}.lk-wt td.no{width:9%}.lk-opts{gap:2px 14px}}
@media print{
  @page{size:A4;margin:0}
  html,body{background:#fff!important}
  .lk-pg{width:210mm;height:297mm;max-width:none;margin:0;border:0;border-radius:0;page-break-after:always;break-after:page;overflow:hidden;font-size:10.4pt;padding:14mm 17mm 16mm}
  .lk-pg:last-child{page-break-after:auto;break-after:auto}
  .lk-foot{position:absolute;left:17mm;right:17mm;bottom:9mm;margin:0}
  .lk-flip{position:absolute;left:17mm;right:17mm;bottom:16mm;margin:0}
  .lk-cards{grid-template-columns:1fr 1fr}.lk-role{grid-template-columns:1fr 1fr}.lk-role>div+div{border-left:.8px dashed #bdb5a8;border-top:0}
}`;

/* 머리 줄 — 책 머리글처럼 작은 대문자. 운영자 판은 「WEEK N · 숙제 / 이름」, 공개판은 이름 · 날짜 칸 */
/* 날짜는 자동(운영자 2026-12-14 「날짜는 자동으로 찍히게」): PDF 는 만든 날(한국 시간, --date 로 바꿈),
   사이트 쪽은 lesson-kit.js 가 보는 사람의 오늘 날짜를 .lk-date 에 넣는다(빈 채로 두면 인쇄해도 빈칸) */
const dateCell = (o) => `<span class="lk-date">${o.date ? esc(o.date) : ''}</span>`;
const runHead = (left, o) => `<div class="lk-run"><span>${left}</span>${o.student
  ? `<span class="lk-name"><b>${o.week ? `WEEK ${esc(o.week)}` : ''}</b>${o.week ? ' &nbsp;·&nbsp; ' : ''}<b>${esc(o.student)}</b> &nbsp;·&nbsp; ${dateCell(o)}</span>`
  : `<span class="lk-name">이름 ______________ &nbsp; 날짜 ${dateCell(o)}</span>`}</div>`;
const foot = (n) => `<div class="lk-foot"><span>EVERYKOREANS.COM · 치즈감자</span><span><b>${n}</b></span></div>`;
const ln = (w = '') => `<span class="lk-ln${w}"></span>`;
const blankQ = (q) => esc(q).replace(/_{3,}/g, ln());
const levelOf = (id) => LV[POINT.get(id).lv] || ['', ''];
const H3 = (no, ko, en = '') => `<h3><span class="no">${no}</span>${ko}${en ? ` <small>${en}</small>` : ''}</h3>`;
const opts = (q) => `<div class="lk-opts">${q.opts.map((x, j) => `<span>${CIRC[j]} ${esc(x)}</span>`).join('')}</div>`;

function meaningOf(k) {
  const p = POINT.get(k.id);
  return { ko: k.meaning?.ko || p.desc, en: k.meaning?.en || GRAMMAR_EN[k.id]?.desc || '' };
}

/* ① 숙제지 3쪽 */
function homework(k, o = {}) {
  const p = POINT.get(k.id), [lk] = levelOf(k.id), m = meaningOf(k);
  const run = `LESSON KIT · ${esc(k.id)}`;
  const page1 = `<section class="lk-pg">
${runHead(`${run} · 정리`, o)}
<div class="lk-head"><div class="lk-eye">${esc(lk)} · ${esc(p.cat.ko)}</div><h1 class="lk-h1">${esc(k.title.ko)}</h1><span class="lk-bar"></span>
<p class="lk-lead">${esc(m.ko)}<small>${esc(m.en)}</small></p></div>
<div class="lk-sec">${H3(1, '만들기', 'Form')}<p>${esc(k.form.rule.ko)}</p>
<table class="lk-form">${k.form.rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td class="a">→</td><td class="v">${esc(b)}</td></tr>`).join('')}</table></div>
<div class="lk-sec">${H3(2, '예문', 'Examples')}<ol class="lk-ex">${k.examples.map((e, i) => `<li><span class="n">${i + 1}</span><span><span class="k">${esc(e.ko)}</span><span class="e">${esc(e.en)}</span></span></li>`).join('')}</ol></div>
<div class="lk-sec">${H3(3, '조심', 'Watch out')}<ol class="lk-care">${k.care.map((c) => `<li>${esc(c.ko)}<div class="r">${c.bad ? `<i>틀림</i><span class="bad">${esc(c.bad)}</span>` : ''}<i>맞음</i><span>${esc(c.good)}</span></div></li>`).join('')}</ol></div>
${k.pair ? `<div class="lk-sec">${H3(4, `헷갈리는 짝 · ${esc(POINT.get(k.pair.id).name)}`)}<div class="lk-pair"><p>${esc(k.pair.ko)}</p><div class="r"><i>${esc(POINT.get(k.pair.id).name)}</i><span>${esc(k.pair.a)}</span><i>${esc(k.title.ko)}</i><span>${esc(k.pair.b)}</span></div></div></div>` : ''}
${foot(1)}
</section>`;
  const page2 = `<section class="lk-pg">
${runHead(`${run} · 연습`, o)}
<div class="lk-sec" style="margin-top:6mm">${H3(1, '알맞은 것을 고르세요.', 'Choose')}
<ol class="lk-q">${k.choose.map((q, i) => `<li><span class="n">${i + 1}</span><div>${blankQ(q.q)}${opts(q)}</div></li>`).join('')}</ol></div>
<div class="lk-sec">${H3(2, esc(k.connect.hint.ko), 'Join')}
<div class="lk-box"><span class="t">&lt;보기&gt;</span>${esc(k.connect.example.a)} &nbsp;+&nbsp; ${esc(k.connect.example.b)}<br><span class="lk-arrow">→</span>${esc(k.connect.example.ans)}</div>
<ol class="lk-q">${k.connect.items.map((x, i) => `<li><span class="n">${i + 1}</span><div>${esc(x.a)} &nbsp;+&nbsp; ${esc(x.b)}<div class="lk-wl"><span class="lk-arrow">→</span>${ln()}</div></div></li>`).join('')}</ol></div>
${flipBox(k.title.ko, [['1 · 고르기', k.choose.map((q) => `${CIRC[q.a]} ${esc(q.opts[q.a])}`)], ['2 · 문장 연결', k.connect.items.map((x) => esc(x.ans))]])}
${foot(2)}
</section>`;
  /* 정답은 따로 쪽을 두지 않고 2쪽 아래에 거꾸로(운영자 2026-12-14 「정답은 2페이지로 뒤집어서 · 예쁘게」) — 종이를 돌려야 보인다 */
  return { work: page1 + page2, ans: '' };
}

/* ③ 말하기 카드 2쪽 */
function cards(k, o = {}) {
  const run = `LESSON KIT · ${esc(k.id)}`;
  return `<section class="lk-pg">
${runHead(`${run} · 말하기 카드`, o)}
<div class="lk-head"><div class="lk-eye">말하기 카드 · Speaking cards</div><h1 class="lk-h1" style="font-size:18pt">${esc(k.title.ko)}</h1>
<p class="lk-mute" style="margin-top:2mm">대답할 때 「${esc(k.title.ko)}」를 한 번 넣어서 말해요. 점선을 따라 잘라 써요.</p></div>
<div class="lk-cards">${k.speak.map((q, i) => `<div class="lk-card"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="q">${esc(q)}</span></div>`).join('')}</div>
${foot(1)}
</section>
<section class="lk-pg">
${runHead(`${run} · 역할극`, o)}
<div class="lk-head"><div class="lk-eye">역할극 · Role-play</div><h1 class="lk-h1" style="font-size:18pt">${esc(k.title.ko)}</h1></div>
${k.roles.map((r, i) => `<div class="lk-role"><div><span class="who">역할극 ${i + 1} · A</span><h4>${esc(r.title.ko)}</h4><p>${esc(r.a)}</p></div><div><span class="who">역할극 ${i + 1} · B</span><h4>${esc(r.title.ko)}</h4><p>${esc(r.b)}</p></div></div>`).join('')}
${foot(2)}
</section>`;
}

/* 거꾸로 넣는 정답 상자 — 숙제지 · 단어 테스트가 같이 쓴다(운영자 2026-12-14 「정답은 뒤집어서 · 예쁘게」). cols = [[제목, [줄 html…]], …] */
const flipBox = (title, cols, grid = '38% 1fr') => `<div class="lk-flip" aria-label="정답(거꾸로)"><div class="lk-flip-h"><b>정답</b><span>ANSWER KEY · ${esc(title)}</span></div>
<div class="lk-flip-c" style="grid-template-columns:${grid}">${cols.map(([t, rows, cls = '']) => `<div><div class="lk-flip-t">${t}</div><ol${cls ? ` class="${cls}"` : ''}>${rows.map((r, i) => `<li><span class="n">${i + 1}</span><span>${r}</span></li>`).join('')}</ol></div>`).join('')}</div></div>`;

/* ④ 단어 테스트 — 1쪽, 정답은 아래에 거꾸로 */
function wordTest(k, o = {}) {
  const blanks = k.words.filter((w) => w.ex);
  const half = Math.ceil(k.words.length / 2);
  const run = `LESSON KIT · ${esc(k.id)}`;
  const row = (w, i) => `<td class="no">${i + 1}</td><td class="k">${esc(w.ko)}</td><td></td>`;
  const rows = Array.from({ length: half }, (_, i) => `<tr>${row(k.words[i], i)}${k.words[i + half] ? row(k.words[i + half], i + half) : '<td></td><td></td><td></td>'}</tr>`).join('');
  return { work: `<section class="lk-pg">
${runHead(`${run} · 단어 테스트`, o)}
<div class="lk-head"><div class="lk-eye">단어 테스트 · Word test</div><h1 class="lk-h1" style="font-size:18pt">${esc(k.title.ko)}</h1></div>
<div class="lk-sec">${H3(1, '뜻을 쓰세요.', 'Meaning')}<table class="lk-wt">${rows}</table></div>
<div class="lk-sec">${H3(2, '&lt;보기&gt;에서 골라 알맞게 바꿔 쓰세요.', 'Fill in')}
<div class="lk-box"><span class="t">&lt;보기&gt;</span><div class="lk-chips">${blanks.map((w) => `<span>${esc(w.ko)}</span>`).join('')}</div></div>
<ol class="lk-q">${blanks.map((w, i) => `<li><span class="n">${i + 1}</span><div>${blankQ(w.ex)}</div></li>`).join('')}</ol></div>
${flipBox(k.title.ko, [['1 · 뜻', k.words.map((w) => `${esc(w.ko)} <span class="lk-mute">${esc(w.en)}</span>`), 'two'], ['2 · 빈칸', blanks.map((w) => `${esc(w.ans)} <span class="lk-mute">(${esc(w.ko)})</span>`)]], '64% 1fr')}
${foot(1)}
</section>`, ans: '' };
}

/* ⑤ 시험지 — 2쪽 문항(고르기 15 · 문장 쓰기 5 — O/X 는 운영자 2026-12-14 「빼」) + 1쪽 정답 */
function testSheet(t, o = {}) {
  const c = CAT.get(t.cat), names = t.points.map((id) => POINT.get(id).name).join(' · ');
  const run = `UNIT TEST · ${esc(c.ko)}`;
  const nW = t.choose.length, first = t.choose.slice(0, 10), rest = t.choose.slice(10);
  const li = (q, n) => `<li><span class="n">${n}</span><div>${blankQ(q.q)}${opts(q)}</div></li>`;
  return { work: `<section class="lk-pg">
${runHead(run, o)}
<div class="lk-head"><div class="lk-eye">${esc(levelOf(t.points[0])[0])} · 갈래 시험 · 20문항</div><h1 class="lk-h1">${esc(c.ko)}</h1><span class="lk-bar"></span>
<p class="lk-lead">${esc(names)}<small>고르기 ${nW} · 문장 쓰기 ${t.write.length} &nbsp;&nbsp;|&nbsp;&nbsp; 점수 ______ / 20</small></p></div>
<div class="lk-sec">${H3(1, '알맞은 것을 고르세요.', `1–${nW}`)}
<ol class="lk-q">${first.map((q, i) => li(q, i + 1)).join('')}</ol></div>
${foot(1)}
</section>
<section class="lk-pg">
${runHead(run, o)}
${rest.length ? `<div class="lk-sec" style="margin-top:6mm">${H3(1, '알맞은 것을 고르세요.', `${first.length + 1}–${nW}`)}
<ol class="lk-q">${rest.map((q, i) => li(q, i + 11)).join('')}</ol></div>` : ''}
<div class="lk-sec">${H3(2, '주어진 문법으로 문장을 쓰세요.', `${nW + 1}–${nW + t.write.length}`)}
<ol class="lk-q">${t.write.map((w, i) => `<li><span class="n">${i + nW + 1}</span><div><b>${esc(POINT.get(w.g).name)}</b> <span class="lk-mute">· ${esc(w.q)}</span><div class="lk-wl">${ln()}</div></div></li>`).join('')}</ol></div>
${foot(2)}
</section>`, ans: `<section class="lk-pg lk-ans">
${runHead(`${run} · 정답`, o)}
<div class="lk-head"><div class="lk-eye">정답 · Answer key</div><h1 class="lk-h1" style="font-size:18pt">${esc(c.ko)}</h1></div>
<div class="lk-sec">${H3(1, '고르기', `1–${nW}`)}<ol class="lk-q lk-cols">${t.choose.map((q, i) => `<li><span class="n">${i + 1}</span><div>${CIRC[q.a]} ${esc(q.opts[q.a])}</div></li>`).join('')}</ol></div>
<div class="lk-sec">${H3(2, '문장 쓰기', '예시 답 — 그 문법을 바르게 쓰면 맞아요')}<ol class="lk-q">${t.write.map((w, i) => `<li><span class="n">${i + nW + 1}</span><div>${esc(w.ans)}</div></li>`).join('')}</ol></div>
${foot(3)}
</section>` };
}

/* ② 수업 화면 — 16:9. 종이 쪽과 같은 규칙(작은 대문자 머리글 · 회색 보조 글 · 주황은 첫 장 막대 한 곳).
   글자는 슬라이드 폭(cqw)에 맞춰 커진다 → 화면 공유를 폰으로 봐도 읽힌다 */
const SLIDE_CSS = `
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:#2a2622;font-family:Pretendard,"Pretendard Variable","Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:${INK}}
.ls{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
.sl{display:none;container-type:size;width:min(100vw,177.78vh);height:min(56.25vw,100vh);background:#fbf9f4;padding:4.6cqw 7cqw 6cqw;position:relative;word-break:keep-all;overflow:hidden}
.sl.on{display:block}
.sl .run{font-size:1.25cqw;font-weight:600;letter-spacing:.14em;color:${FAINT};border-bottom:.08cqw solid ${RULE};padding-bottom:1.1cqw;display:flex;justify-content:space-between}
.sl .eye{font-size:1.7cqw;font-weight:700;letter-spacing:.08em;color:${MUTE};margin-top:9cqw}
.sl h1{font-size:7.4cqw;margin:1cqw 0 0;line-height:1.15;letter-spacing:-.01em}
.sl .bar{display:block;width:5cqw;height:.55cqw;background:${ORANGE};margin:2.4cqw 0}
.sl h2{display:flex;align-items:baseline;gap:1.6cqw;font-size:3.4cqw;margin:4cqw 0 3cqw;line-height:1.2}
.sl h2 small{font-size:1.5cqw;font-weight:600;color:${FAINT};letter-spacing:.1em}
.sl .big{font-size:3.1cqw;line-height:1.5;margin:0 0 1cqw}
.sl .en{font-size:1.9cqw;color:${MUTE};line-height:1.45;margin:.4cqw 0 0}
.sl table{border-collapse:collapse;font-size:2.8cqw;margin-top:1cqw}
.sl td{border-bottom:.08cqw solid ${RULE};padding:1cqw 4cqw 1cqw 0}
.sl tr:first-child td{border-top:.08cqw solid ${RULE}}
.sl td.a{color:${FAINT};padding-right:2cqw}.sl td.v{font-weight:700}
.sl ol{margin:0;padding:0;list-style:none}
.sl li{display:grid;grid-template-columns:4cqw 1fr;font-size:2.8cqw;line-height:1.45;margin:0 0 2.6cqw}
.sl li>.n{color:${FAINT};font-weight:700}
.sl li .o{font-size:2.3cqw;display:flex;flex-wrap:wrap;gap:.4cqw 3.4cqw;margin-top:.6cqw}
.sl .r{display:grid;grid-template-columns:auto 1fr;gap:.5cqw 2cqw;margin-top:.8cqw;padding-left:1.6cqw;border-left:.35cqw solid ${RULE};font-size:2.5cqw}
.sl .r i{font-style:normal;font-size:1.4cqw;font-weight:700;color:${FAINT};letter-spacing:.08em;padding-top:.5cqw}
.sl .bad{text-decoration:line-through;text-decoration-color:${FAINT};color:${MUTE}}
.sl .ans{visibility:hidden;font-weight:700}
.sl .ans.show{visibility:visible}
.sl .ok-opt.show{text-decoration:underline;text-decoration-thickness:.25cqw;text-underline-offset:.5cqw;font-weight:700}
.sl .pg{position:absolute;right:7cqw;bottom:2.6cqw;font-size:1.3cqw;letter-spacing:.1em;color:${FAINT}}
.sl .help{position:absolute;left:7cqw;bottom:2.6cqw;font-size:1.2cqw;color:#b7afa3}
.nav{position:fixed;right:10px;bottom:10px;display:flex;gap:6px;z-index:2;opacity:.35;transition:opacity .2s}.nav:hover{opacity:1}
.nav button,.nav a{font:600 13px Pretendard,sans-serif;background:#fff;border:1px solid ${INK};border-radius:5px;padding:6px 11px;color:${INK};cursor:pointer;text-decoration:none}
@media print{
  @page{size:1280px 720px;margin:0}
  html,body{background:#fff;height:auto}.ls{position:static;display:block}.nav{display:none}
  .sl{display:block;width:1280px;height:720px;page-break-after:always;break-after:page}
  .sl .ans{visibility:visible}.sl .help{display:none}
  .sl .ok-opt{text-decoration:underline;text-decoration-thickness:.25cqw;text-underline-offset:.5cqw;font-weight:700}
}`;
function slides(k) {
  const p = POINT.get(k.id), [lk] = levelOf(k.id), m = meaningOf(k);
  const run = `<div class="run"><span>LESSON KIT · ${esc(k.id)}</span><span>${esc(k.title.ko)}</span></div>`;
  const h2 = (ko, en) => `<h2>${ko}<small>${en}</small></h2>`;
  const qs = k.choose.slice(0, 3);
  const list = [
    `<div class="run"><span>LESSON KIT · ${esc(k.id)}</span><span>EVERYKOREANS.COM</span></div><div class="eye">${esc(lk)} · ${esc(p.cat.ko)}</div><h1>${esc(k.title.ko)}</h1><span class="bar"></span><p class="big">${esc(m.ko)}</p><p class="en">${esc(m.en)}</p>`,
    `${run}${h2('만들기', 'FORM')}<p class="big">${esc(k.form.rule.ko)}</p><table>${k.form.rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td class="a">→</td><td class="v">${esc(b)}</td></tr>`).join('')}</table>`,
    `${run}${h2('예문', 'EXAMPLES')}<ol>${k.examples.map((e, i) => `<li><span class="n">${i + 1}</span><span>${esc(e.ko)}<div class="en">${esc(e.en)}</div></span></li>`).join('')}</ol>${k.pair ? `<p class="en" style="margin-top:2cqw">${esc(k.pair.ko)}</p><div class="r"><i>${esc(POINT.get(k.pair.id).name)}</i><span>${esc(k.pair.a)}</span><i>${esc(k.title.ko)}</i><span>${esc(k.pair.b)}</span></div>` : ''}`,
    `${run}${h2('조심', 'WATCH OUT')}<ol>${k.care.map((c, i) => `<li><span class="n">${i + 1}</span><span>${esc(c.ko)}<div class="r">${c.bad ? `<i>틀림</i><span class="bad">${esc(c.bad)}</span>` : ''}<i>맞음</i><span>${esc(c.good)}</span></div></span></li>`).join('')}</ol>`,
    `${run}${h2('같이 풀기', 'CHOOSE · SPACE = ANSWER')}<ol>${qs.map((q, i) => `<li><span class="n">${i + 1}</span><span>${esc(q.q)}<div class="o">${q.opts.map((x, j) => `<span${j === q.a ? ' class="ok-opt"' : ''}>${CIRC[j]} ${esc(x)}</span>`).join('')}</div></span></li>`).join('')}</ol>`,
    `${run}${h2('말해 보기', 'YOUR TURN')}<ol>${k.speak.slice(0, 4).map((q, i) => `<li><span class="n">${i + 1}</span><span>${esc(q)}</span></li>`).join('')}</ol><p class="en">역할극 · ${k.roles.map((r) => esc(r.title.ko)).join(' · ')}</p>`,
  ];
  return list.map((h, i) => `<section class="sl${i ? '' : ' on'}">${h}<span class="help">← → 넘기기 · 스페이스 정답 · A 모두 · F 전체 화면</span><span class="pg">${String(i + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}</span></section>`).join('\n');
}

/* ── 사이트 쪽 ── */
const JS = 'lesson-kit.js';
const jsV = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, JS))).digest('hex').slice(0, 8);
const PAGE_CSS = `<style>
.lk-btns{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
.lk-btns button,.lk-btns a{font:700 14px/1 Pretendard,sans-serif;border:1.5px solid var(--ink,#1B1512);background:var(--surface,#fff);color:var(--ink,#1B1512);border-radius:5px;padding:10px 13px;cursor:pointer;text-decoration:none}
.lk-btns .dark{background:var(--ink,#1B1512);color:var(--bg,#fff)}
.lk-docs h2{font-size:18px;margin:30px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--ink,#1B1512)}
.lk-list{list-style:none;padding:0;margin:8px 0 0}.lk-list li{border-bottom:1px solid var(--line,#ddd)}
.lk-list a{display:grid;grid-template-columns:70px 1fr;gap:4px 12px;padding:12px 4px;text-decoration:none;color:var(--ink,#1B1512)}
.lk-list a:hover{background:rgba(0,0,0,.035)}.lk-list b{font-size:16px}.lk-list em{font-style:normal;color:var(--ink-3,#78674F);font-size:13px;display:block}
.lk-list .id{font-weight:700;color:var(--ink-3,#78674F);font-size:13px;padding-top:2px}
${PAPER_CSS}
@media print{body>*:not(main),main>*:not(.lk-docs),.lk-docs>h2,.lk-doc:not(.on){display:none!important}main{padding:0!important;margin:0!important;max-width:none!important}}
</style>`;
const head = (title, desc, url, extra = '') => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | CheesePotato</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://everykoreans.com${url}">
<!-- 생성물 — 손으로 고치지 말 것. docs/lesson-kit/*.json 을 고치고 node tools/build-lesson-kit.mjs -->
<script src="/gtm.js" async></script>
<script src="/analytics.js" defer></script>
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="stylesheet" href="/vendor/pretendard.css">
${extra}</head>
`;
const pageTop = (title, desc, url) => head(title, desc, url, `${HK_HEAD}\n<link rel="stylesheet" href="/page.css">\n<script src="/${JS}?v=${jsV}" defer></script>\n${PAGE_CSS}\n`) +
  `<body>\n${siteHeaderBlock({ lang: 'en', active: 'sheets' })}\n<main class="wide">\n`;
const pageEnd = `</main>\n${siteFooterBlock({ mode: 'en' })}\n</body>\n</html>\n`;

function kitPage(k) {
  const p = POINT.get(k.id), [lk, le] = levelOf(k.id), m = meaningOf(k);
  const hw = homework(k), wt = wordTest(k);
  return pageTop(`${k.title.ko} lesson kit — homework, slides, speaking cards`, `Korean grammar ${k.title.ko} (${k.title.en}): printable homework with answer key, class slides, speaking cards and a word test. Free.`, `/lesson-kit/${k.id}/`) +
`<p><a href="/lesson-kit/">${T('← 레슨 키트', '← Lesson kits')}</a></p>
<h1>${esc(k.title.ko)} <small style="font-size:.55em;font-weight:500">${esc(k.title.en)}</small></h1>
<p>${T(`${esc(lk)} · ${esc(p.cat.ko)} · ${esc(m.ko)}`, `${esc(le)} · ${esc(m.en)}`)}</p>
<p>${T('수업 한 번에 쓰는 자료 네 가지예요. 숙제지(정답 따로) · 수업 화면 · 말하기 카드 · 단어 테스트. 문항은 모두 창작이에요.', 'Everything for one lesson: homework with a separate answer key, class slides, speaking cards and a word test. All questions are original.')}</p>
<div class="lk-btns">
  <a class="dark" href="/lesson-kit/${k.id}/class/">${T('수업 화면 열기', 'Class slides')}</a>
  <button type="button" data-print="hw">${T('숙제지 인쇄', 'Homework')}</button>
  <button type="button" data-print="cards">${T('말하기 카드', 'Speaking cards')}</button>
  <button type="button" data-print="words">${T('단어 테스트', 'Word test')}</button>
</div>
<div class="lk-docs">
<h2>${T('숙제지', 'Homework')}</h2>
<div class="lk-doc" data-doc="hw">${hw.work}</div>
<h2>${T('말하기 카드', 'Speaking cards')}</h2>
<div class="lk-doc" data-doc="cards">${cards(k)}</div>
<h2>${T('단어 테스트', 'Word test')}</h2>
<div class="lk-doc" data-doc="words">${wt.work}</div>
</div>
` + pageEnd;
}
function classPage(k) {
  return head(`${k.title.ko} — class slides`, `Class slides for Korean grammar ${k.title.ko}. Arrow keys to move, space to show answers.`, `/lesson-kit/${k.id}/class/`,
    `<meta name="robots" content="noindex">\n<script src="/${JS}?v=${jsV}" defer></script>\n<style>${SLIDE_CSS}</style>\n`) +
`<body class="lk-slides">
<div class="ls">
${slides(k)}
</div>
<div class="nav"><a href="/lesson-kit/${k.id}/">← 키트</a><button type="button" data-go="-1" aria-label="이전">←</button><button type="button" data-go="1" aria-label="다음">→</button><button type="button" data-fs="1">전체 화면</button></div>
</body>
</html>
`;
}
function testPage(t) {
  const c = CAT.get(t.cat), s = testSheet(t);
  return pageTop(`${t.title.ko} — 20-question test`, `Korean grammar unit test: ${c.en}. 20 questions with answer key. Free printable.`, `/lesson-kit/${t.id}/`) +
`<p><a href="/lesson-kit/">${T('← 레슨 키트', '← Lesson kits')}</a></p>
<h1>${T(esc(t.title.ko), esc(t.title.en))}</h1>
<p>${T(esc(c.ko), esc(c.en))}: ${t.points.map((id) => esc(POINT.get(id).name)).join(' · ')}. ${T('20문항(고르기 15 · 문장 쓰기 5)과 정답. 창작 문항이에요.', '20 original questions (15 multiple choice, 5 writing) with an answer key.')}</p>
<div class="lk-btns"><button class="dark" type="button" data-print="test">${T('시험지 인쇄', 'Print test')}</button><button type="button" data-print="test-ans">${T('정답', 'Answers')}</button></div>
<div class="lk-docs">
<h2>${T('시험지', 'Test')}</h2>
<div class="lk-doc" data-doc="test">${s.work}</div>
<h2>${T('정답', 'Answer key')}</h2>
<div class="lk-doc" data-doc="test-ans">${s.ans}</div>
</div>
` + pageEnd;
}
export function kitList() {
  return [
    ...kits.map((k) => ({ u: `/lesson-kit/${k.id}/`, t: 'kit', id: k.id, ko: k.title.ko, en: k.title.en, l: POINT.get(k.id).lv })),
    ...tests.map((t) => ({ u: `/lesson-kit/${t.id}/`, t: 'test', id: t.id, ko: t.title.ko, en: t.title.en, l: POINT.get(t.points[0]).lv })),
  ];
}
function hubPage() {
  const row = (x) => `<li><a href="${x.u}"><span class="id">${x.t === 'test' ? T(`${x.id.replace('test-', '')} 갈래`, `Unit ${x.id.replace('test-', '')}`) : esc(x.id)}</span><span><b>${x.t === 'test' ? T(esc(x.ko), esc(x.en)) : esc(x.ko)}</b><em>${x.t === 'test' ? '' : `${esc(x.en)} · `}${T(esc(LV[x.l][0]), esc(LV[x.l][1]))}</em></span></a></li>`;
  const L = kitList();
  return pageTop('Korean lesson kits — homework, slides, speaking cards, tests', 'Free Korean grammar lesson kits for teachers: printable homework with answer keys, class slides, speaking cards, word tests and unit tests.', '/lesson-kit/') +
hkTop({ h1: T('레슨 키트', 'Lesson kits'), n: L.length, lead: T('문법 하나로 수업 한 번이에요. 숙제지 · 수업 화면 · 말하기 카드 · 단어 테스트가 한 묶음이라 준비할 것이 없어요. 계속 늘리고 있어요.', 'One grammar point, one lesson. Homework, class slides, speaking cards and a word test come together, so there is nothing to prepare. More are on the way.'),
  btns: [[L.find((x) => x.t === 'kit').u, T('견본 키트 열기', 'Open a sample kit'), 1], [`${L.find((x) => x.t === 'kit').u}class/`, T('수업 화면 보기', 'See the class slides')]], fig: `<div class="hk-pp"><i class="wide"><img src="/assets/sheets/kit-${kits[0].id}-class.jpg" alt="" width="500" height="281"></i></div>`,
  nums: [[4, T('자료 (키트 하나에)', 'materials in each kit')], ['A4', T('숙제지 · 카드 · 테스트 인쇄', 'homework, cards and test to print')], [T('전체 화면', 'Full screen'), T('화면 공유용 수업 슬라이드', 'slides for screen sharing')], [T('무료', 'Free'), T('선생님 누구나', 'for every teacher')]] }) +
`<div id="kits">${L.filter((x) => x.t === 'kit').map((x) => hkH(esc(x.ko), `${esc(x.en)} · ${T(esc(LV[x.l][0]), esc(LV[x.l][1]))}`, `<a href="${x.u}">${T('키트 열기 →', 'Open the kit →')}</a>`) + hkPapers([
    { u: x.u, img: `kit-${x.id}-hw`, b: T('숙제지', 'Homework'), s: T('문법 정리와 연습, 정답 따로', 'Grammar summary and practice, answers separate') },
    { u: `${x.u}class/`, img: `kit-${x.id}-class`, b: T('수업 화면', 'Class slides'), s: T('방향키로 넘기고 스페이스로 정답', 'Arrow keys to move, space for answers') },
    { u: x.u, img: `kit-${x.id}-cards`, b: T('말하기 카드', 'Speaking cards'), s: T('질문 카드와 역할극', 'Questions and role-play') },
    { u: x.u, img: `kit-${x.id}-words`, b: T('단어 테스트', 'Word test'), s: T('수업 처음 5분에', 'For the first five minutes') }])).join('')}</div>
${hkH(T('갈래 시험지', 'Unit tests'), T('한 갈래를 마친 뒤 20문항', '20 questions after each unit'), `<a href="/tests/">${T('시험지 모두 보기 →', 'All tests →')}</a>`, 'tests')}
${hkPapers(L.filter((x) => x.t === 'test').map((x) => ({ u: x.u, img: `kit-${x.id}`, b: T(esc(x.ko), esc(x.en)), s: T('고르기 15 · 문장 쓰기 5', '15 multiple choice, 5 writing'), e: T(esc(LV[x.l][0]), esc(LV[x.l][1])) })))}
${hkH(T('수업 한 번, 이렇게 써요', 'One lesson with a kit'))}
${hkSteps([[T('단어 테스트', 'Word test'), T('지난 수업 낱말을 짧게 확인해요.', 'A quick check of last lesson’s words.')], [T('수업 화면', 'Class slides'), T('화면을 공유하고 뜻 · 꼴 · 예문을 한 장씩 봐요.', 'Share your screen and go through meaning, form and examples.')], [T('말하기 카드', 'Speaking cards'), T('배운 문법으로 서로 묻고 답해요.', 'Ask and answer with the new grammar.')], [T('숙제지', 'Homework'), T('PDF 로 보내고 다음 수업에 정답지로 맞춰요.', 'Send the PDF and check it with the answer key next time.')]])}
` + pageEnd;
}

/* ── 운영자용 PDF ── */
if (PDF) {
  const ids = argv.filter((a, i) => !a.startsWith('--') && !['--student', '--week', '--out', '--date', '--ver'].includes(argv[i - 1]));
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '.');   // 한국 시간 오늘
  const o = { student: opt('--student'), week: opt('--week'), date: opt('--date') || today };
  const out = path.resolve(ROOT, opt('--out') || 'books-out/lesson-kit');
  fs.mkdirSync(out, { recursive: true });
  const VER = opt('--ver') || '0.3';   // 파일 이름 버전 — 모양을 바꿀 때 올린다
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  const slug = (s) => s.replace(/^[AVN/]+-/, '').replace(/[^0-9A-Za-z가-힣]/g, '');
  const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
  const http = await import('node:http');
  let cur = '';   // 지금 찍을 쪽 — setContent 대신 진짜 주소(/__lk.html)로 열어야 Pretendard 가 확실히 들어간다(전에는 대체 글꼴 WenQuanYi 로 찍혔다)
  const srv = http.createServer((q, r) => { if (q.url.startsWith('/__lk.html')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(cur); } const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.css') ? 'text/css' : f.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const base = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  /* vendor/pretendard.css 는 font-display:optional 이라 PDF 를 찍는 순간 글꼴이 덜 왔으면 대체 글꼴(WenQuanYi)로 찍힌다.
     PDF 에서는 같은 파일을 font-display:block 으로 다시 선언해 — 다 받을 때까지 기다렸다 그린다. */
  const FACE = fs.readFileSync(path.join(ROOT, 'vendor/pretendard.css'), 'utf8').replace(/font-display:\s*optional/g, 'font-display: block').replace(/url\(\.\/pretendard\//g, 'url(/vendor/pretendard/');
  const doc = (body, css) => `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><style>${FACE}</style><style>${css}</style></head><body>${body}</body></html>`;
  const name = (no, title, kind, ext = 'pdf') => `에브리코리안즈_레슨키트_${no}_${title}_${kind}${o.student ? `_${o.student.replace(/\s+/g, '')}` : ''}_v${VER}_${day}.${ext}`;
  const made = [];
  async function toPdf(html, file, css = PAPER_CSS) {
    const pg = await browser.newPage();
    cur = doc(html, css); await pg.goto(base + '__lk.html', { waitUntil: 'networkidle' }); await pg.evaluate(() => document.fonts.ready);
    await pg.emulateMedia({ media: 'print' });
    const over = await pg.$$eval('.lk-pg', (els) => els.map((e, i) => e.scrollHeight > e.clientHeight + 1 ? `${i + 1}(+${Math.round((e.scrollHeight - e.clientHeight) / 3.78)}mm)` : 0).filter(Boolean));
    if (over.length) console.warn(`  ⚠ ${file}: ${over.join(', ')}쪽 내용이 A4 를 넘는다 — 문항을 줄이거나 글을 줄일 것`);
    await pg.pdf({ path: path.join(out, file), preferCSSPageSize: true, printBackground: true });
    await pg.close(); made.push(file);
  }
  for (const k of kits.filter((k) => !ids.length || ids.includes(k.id))) {
    const t = slug(k.title.ko), hw = homework(k, o), wt = wordTest(k, o);
    await toPdf(hw.work, name(k.id, t, '숙제지'));
    await toPdf(cards(k, o), name(k.id, t, '말하기카드'));
    await toPdf(wt.work, name(k.id, t, '단어테스트'));
    await toPdf(`<div class="ls">${slides(k)}</div>`, name(k.id, t, '수업화면'), SLIDE_CSS);
    /* 수업 화면 캡처 — 첫 장 · 같이 풀기(정답 보이기 전) */
    const pg = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    cur = doc(`<div class="ls">${slides(k)}</div>`, SLIDE_CSS); await pg.goto(base + '__lk.html', { waitUntil: 'networkidle' }); await pg.evaluate(() => document.fonts.ready);
    for (const n of [1, 5]) {
      await pg.$$eval('.sl', (els, n) => els.forEach((e, i) => e.classList.toggle('on', i === n - 1)), n);
      const f = name(k.id, t, `수업화면${n}`, 'png'); await pg.screenshot({ path: path.join(out, f) }); made.push(f);
    }
    await pg.close();
  }
  for (const s of tests.filter((s) => !ids.length || ids.includes(s.id))) {
    const ts = testSheet(s, o);
    await toPdf(ts.work + ts.ans, `에브리코리안즈_레슨키트_시험지_${s.cat}갈래_${slug(CAT.get(s.cat).ko)}${o.student ? `_${o.student.replace(/\s+/g, '')}` : ''}_v${VER}_${day}.pdf`);
  }
  await browser.close(); srv.close();
  console.log(`레슨 키트 PDF ${made.length}개 → ${path.relative(ROOT, out)}/\n  ` + made.join('\n  '));
  process.exit(0);
}

/* ── 쪽 쓰기 · 검사 ── */
const outFiles = new Map();
for (const k of kits) { outFiles.set(`lesson-kit/${k.id}/index.html`, kitPage(k)); outFiles.set(`lesson-kit/${k.id}/class/index.html`, classPage(k)); }
for (const t of tests) outFiles.set(`lesson-kit/${t.id}/index.html`, testPage(t));
outFiles.set('lesson-kit/index.html', hubPage());
outFiles.set('lesson-kit/list.json', JSON.stringify(kitList()) + '\n');
let diff = 0;
for (const [f, body] of outFiles) {
  const p = path.join(ROOT, f);
  if (CHECK) { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== body) { console.error(`${f} 가 자료와 다르다 — node tools/build-lesson-kit.mjs`); diff++; } continue; }
  fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body);
}
if (CHECK) { if (diff) process.exit(1); console.log(`레슨 키트 검사 — 통과 (키트 ${kits.length} · 시험지 ${tests.length})`); }
else console.log(`레슨 키트 — 키트 ${kits.length} · 시험지 ${tests.length} → lesson-kit/ (학습지 목록에도 넣으려면 node tools/build-sheets.mjs)`);
