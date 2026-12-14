#!/usr/bin/env node
/* 레슨 키트 — docs/lesson-kit/<문법 id>.json 하나로 수업 · 숙제 자료 네 가지 + 갈래 시험지(docs/lesson-kit/test-<갈래>.json).
   계획 docs/plans/lesson-kit.md(운영자 2026-12-14 「프레플리 수업 자료 대량으로 · 디테일하게」).
   ① 숙제지 A4 — 1쪽 문법 정리(뜻 · 만들기 · 예문 2 · 조심 · 헷갈리는 짝) / 2쪽 연습(고르기 · O/X 고치기 · 문장 연결) / 3쪽 정답
   ② 수업 화면 16:9 슬라이드 7장(/lesson-kit/<id>/class/ — ← → 넘기기, 스페이스로 정답 하나씩)
   ③ 말하기 카드 — 질문 8~12 + 역할극 2(A4, 잘라 쓰는 카드)
   ④ 단어 테스트 — 뜻 쓰기 + 빈칸(<보기>), 정답 쪽 따로
   ⑤ 시험지 — 갈래 문법을 섞은 20문항(고르기 10 · O/X 고치기 5 · 문장 쓰기 5) + 정답
   숙제지 모양은 2026-12-13 Arkah WEEK 2 숙제처럼 흰 바탕 · 검정 글자 · 얇은 줄 · 왼쪽 정렬 제목 · 번호 문항 · <보기> 상자.
   뜻 · 이름 · 급은 sentences.js(+ grammar-en.js)에서 자동, 키트 JSON 의 meaning 이 있으면 그것을 쓴다.
   예문의 from 은 docs/grammar-sentences.json 의 번호 — 고쳐 쓴 것은 was 에 원래 문장을 남긴다(검사가 원본과 맞춰 본다).

   node tools/build-lesson-kit.mjs            사이트 쪽 만들기(/lesson-kit/ 목록 · /lesson-kit/<id>/ · /class/ · list.json)
   node tools/build-lesson-kit.mjs --check    자료 모양 검사 + 쪽이 자료와 같은지(CI — check-lesson-kit)
   node tools/build-lesson-kit.mjs --pdf [id …] [--student "이름" --week N] [--out 폴더]
       운영자용 PDF(books-out/lesson-kit/ — 저장소에 안 올림). 이름 · 주차를 주면 머리에 「WEEK N · 숙제 / 이름」이 찍힌다. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { siteHeaderBlock } from './lib/site-header.mjs';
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
  checkOx(at, k.ox, 4, 6);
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
  checkChoose(at, t.choose, 10, 10);
  checkOx(at, t.ox, 5, 5);
  if (!between(t.write, 5, 5) || t.write.some((w) => !t.points.includes(w.g) || !w.q || !w.ans)) bad.push(`${at}: write 5개(g · q · ans)`);
}
if (bad.length) { console.error('레슨 키트 자료에 문제가 있다:\n  - ' + bad.join('\n  - ')); process.exit(1); }

/* ── 종이(A4) 모양 — 화면에서는 폭에 맞게, 인쇄 · PDF 에서는 A4 한 장씩 ── */
const PAPER_CSS = `
.lk-pg{background:#fff;color:#111;border:1px solid #d6d1c6;border-radius:5px;max-width:210mm;margin:0 auto 18px;padding:13mm 15mm 16mm;box-sizing:border-box;font:10.5pt/1.55 Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;position:relative;text-align:left;word-break:keep-all}
.lk-top{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:9pt;color:#333;border-bottom:1.5px solid #111;padding-bottom:5px}
.lk-top b{color:#111}
.lk-h1{font-size:19pt;font-weight:800;margin:9px 0 2px;line-height:1.25}
.lk-h1 small{font-size:10pt;font-weight:500;color:#555;margin-left:8px}
.lk-sec{margin-top:10px;break-inside:avoid}
.lk-sec h3{font-size:11pt;margin:0 0 5px;font-weight:800;border-bottom:1px solid #bbb;padding-bottom:2px}
.lk-sec h3 small,.lk-en{font-weight:400;color:#555;font-size:8.8pt}
.lk-sec p{margin:0 0 3px}
table.lk-t{border-collapse:collapse;margin:4px 0 2px;min-width:60%}
.lk-t th,.lk-t td{border:1px solid #999;padding:3px 10px;text-align:left;font-weight:500}
.lk-t th{background:#f2f0ec;font-weight:700}
.lk-ex{list-style:none;padding:0;margin:0}.lk-ex li{margin:0 0 4px}
.lk-ex .k{font-size:11.5pt;font-weight:600}
.lk-bad{text-decoration:line-through;color:#666}
.lk-box{border:1px solid #111;border-radius:5px;padding:9px 11px 6px;margin:9px 0 8px;position:relative}
.lk-box>.t{position:absolute;top:-8px;left:10px;background:#fff;padding:0 5px;font-size:8.8pt;font-weight:700}
ol.lk-q{list-style:none;padding:0;margin:0}
ol.lk-q>li{margin:0 0 6px;break-inside:avoid;display:grid;grid-template-columns:22px 1fr}
ol.lk-q>li>.n{font-weight:700}
.lk-opts{display:flex;flex-wrap:wrap;gap:1px 18px;margin-top:2px}
.lk-ln{display:inline-block;border-bottom:1px solid #111;min-width:42mm;height:1.1em;vertical-align:baseline}
.lk-ln.w{min-width:0;width:calc(100% - 1.6em);height:1.5em}
.lk-par{font-weight:500;margin-left:6px}
.lk-foot{display:flex;justify-content:space-between;font-size:8pt;color:#777;margin-top:14px;border-top:1px solid #ddd;padding-top:4px}
.lk-ans ol.lk-q>li{margin-bottom:3px}
.lk-ans .lk-sec h3{font-size:10pt}
/* 말하기 카드 — 잘라 쓰는 칸(점선) */
.lk-cards{display:grid;grid-template-columns:1fr 1fr;gap:0;margin-top:9px}
.lk-card{border:1px dashed #888;padding:10px 12px;min-height:40mm;box-sizing:border-box;display:flex;flex-direction:column;gap:4px}
.lk-card .n{font-size:8.5pt;color:#666;font-weight:700}
.lk-card .q{font-size:13pt;font-weight:600;line-height:1.45}
.lk-role{border:1px dashed #888;margin-top:10px;display:grid;grid-template-columns:1fr 1fr}
.lk-role>div{padding:10px 12px;min-height:52mm;box-sizing:border-box}
.lk-role>div+div{border-left:1px dashed #888}
.lk-role h4{margin:0 0 6px;font-size:11.5pt}
.lk-role .who{font-size:8.5pt;font-weight:700;color:#555;display:block;margin-bottom:3px}
.lk-role p{font-size:11pt;margin:0;line-height:1.55}
.lk-pg table{min-width:0}.lk-wt{border-collapse:collapse;width:100%}.lk-wt td{border-bottom:1px solid #bbb;padding:7px 4px 3px;vertical-align:bottom}
.lk-wt td.k{width:30%;font-weight:600;font-size:11.5pt}.lk-wt td.no{width:7%;color:#555}
.lk-chips{display:flex;flex-wrap:wrap;gap:4px 18px;font-weight:600}
@media (max-width:600px){.lk-pg{padding:16px 14px 18px;font-size:14px}.lk-cards{grid-template-columns:1fr}.lk-role{grid-template-columns:1fr}.lk-role>div+div{border-left:0;border-top:1px dashed #888}table.lk-t{min-width:0;width:100%}.lk-wt{table-layout:fixed}.lk-wt td.k{width:30%;font-size:14px;word-break:break-all}.lk-wt td.no{width:9%}}
@media print{
  @page{size:A4;margin:0}
  html,body{background:#fff!important}
  .lk-pg{width:210mm;height:297mm;max-width:none;margin:0;border:0;border-radius:0;page-break-after:always;break-after:page;overflow:hidden;font-size:10.5pt;padding:13mm 15mm 16mm}
  .lk-pg:last-child{page-break-after:auto;break-after:auto}
  .lk-foot{position:absolute;left:15mm;right:15mm;bottom:8mm;margin:0}
  .lk-cards{grid-template-columns:1fr 1fr}.lk-role{grid-template-columns:1fr 1fr}.lk-role>div+div{border-left:1px dashed #888;border-top:0}
}`;

/* 머리 줄 — 운영자 판은 「WEEK N · 숙제」 + 학생 이름, 공개판은 이름 · 날짜 칸 */
const topLine = (kind, o, right = '') => o.student
  ? `<div class="lk-top"><span><b>${o.week ? `WEEK ${esc(o.week)} · ` : ''}${esc(kind)}</b>${right ? ` · ${esc(right)}` : ''}</span><span>이름 Name: <b>${esc(o.student)}</b></span></div>`
  : `<div class="lk-top"><span><b>${esc(kind)}</b>${right ? ` · ${esc(right)}` : ''}</span><span>이름 Name ________________ &nbsp; 날짜 Date __________</span></div>`;
const foot = (left, n, all) => `<div class="lk-foot"><span>${esc(left)}</span><span>${n} / ${all}</span></div>`;
const ln = (w = '') => `<span class="lk-ln${w}"></span>`;
const blankQ = (q) => esc(q).replace(/_{3,}/g, ln());
const levelOf = (id) => LV[POINT.get(id).lv] || ['', ''];

function meaningOf(k) {
  const p = POINT.get(k.id);
  return { ko: k.meaning?.ko || p.desc, en: k.meaning?.en || GRAMMAR_EN[k.id]?.desc || '' };
}

/* ① 숙제지 3쪽 */
function homework(k, o = {}) {
  const p = POINT.get(k.id), [lk, le] = levelOf(k.id), m = meaningOf(k);
  const tag = `${lk} ${le} · ${p.cat.ko} · ${k.id}`;
  const brand = 'everykoreans.com · 치즈감자 레슨 키트 · 창작 문항(기출 아님)';
  const page1 = `<section class="lk-pg">
${topLine('숙제 Homework', o, tag)}
<h1 class="lk-h1">${esc(k.title.ko)}<small>${esc(k.title.en)}</small></h1>
<div class="lk-sec"><h3>1 · 뜻 <small>Meaning</small></h3><p>${esc(m.ko)}</p><p class="lk-en">${esc(m.en)}</p></div>
<div class="lk-sec"><h3>2 · 만들기 <small>Form</small></h3><p>${esc(k.form.rule.ko)}</p><p class="lk-en">${esc(k.form.rule.en)}</p>
<table class="lk-t">${k.form.rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>→ ${esc(b)}</td></tr>`).join('')}</table></div>
<div class="lk-sec"><h3>3 · 예문 <small>Examples</small></h3><ol class="lk-ex">${k.examples.map((e, i) => `<li><span class="k">${CIRC[i]} ${esc(e.ko)}</span><br><span class="lk-en">${esc(e.en)}</span></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>4 · 조심 <small>Watch out</small></h3><ol class="lk-ex">${k.care.map((c) => `<li>· ${esc(c.ko)} <span class="lk-en">${esc(c.en)}</span><br>${c.bad ? `&nbsp;&nbsp;✗ <span class="lk-bad">${esc(c.bad)}</span> &nbsp;→&nbsp; ` : '&nbsp;&nbsp;'}○ ${esc(c.good)}</li>`).join('')}</ol></div>
${k.pair ? `<div class="lk-sec"><h3>5 · 헷갈리는 짝 <small>Compare with ${esc(POINT.get(k.pair.id).name)}</small></h3><p>${esc(k.pair.ko)}</p><p class="lk-en">${esc(k.pair.en || '')}</p><ol class="lk-ex"><li>· ${esc(k.pair.a)}</li><li>· ${esc(k.pair.b)}</li></ol></div>` : ''}
${foot(brand, 1, 2)}
</section>`;
  const page2 = `<section class="lk-pg">
${topLine('숙제 Homework', o, `연습 Practice · ${k.title.ko}`)}
<div class="lk-sec"><h3>1 · 알맞은 것을 고르세요. <small>Choose the right one.</small></h3>
<ol class="lk-q">${k.choose.map((q, i) => `<li><span class="n">${i + 1}.</span><div>${blankQ(q.q)}<div class="lk-opts">${q.opts.map((x, j) => `<span>${CIRC[j]} ${esc(x)}</span>`).join('')}</div></div></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>2 · 맞으면 O, 틀리면 X 하고 바르게 고치세요. <small>Mark O or X. Correct the wrong ones.</small></h3>
<ol class="lk-q">${k.ox.map((x, i) => `<li><span class="n">${i + 1}.</span><div>${esc(x.s)} <span class="lk-par">(&nbsp;&nbsp;&nbsp;&nbsp;)</span><br>→ ${ln()}</div></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>3 · 문장 연결 <small>${esc(k.connect.hint.en)}</small></h3><p>${esc(k.connect.hint.ko)}</p>
<div class="lk-box"><span class="t">&lt;보기&gt;</span>${esc(k.connect.example.a)} + ${esc(k.connect.example.b)}<br>→ ${esc(k.connect.example.ans)}</div>
<ol class="lk-q">${k.connect.items.map((x, i) => `<li><span class="n">${i + 1}.</span><div>${esc(x.a)} + ${esc(x.b)}<br>→ ${ln(' w')}</div></li>`).join('')}</ol></div>
${foot('everykoreans.com · 치즈감자 레슨 키트', 2, 2)}
</section>`;
  const page3 = `<section class="lk-pg lk-ans">
${topLine('정답 Answer key', o, k.title.ko)}
<div class="lk-sec"><h3>1 · 고르기</h3><ol class="lk-q">${k.choose.map((q, i) => `<li><span class="n">${i + 1}.</span><div>${CIRC[q.a]} ${esc(q.opts[q.a])}</div></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>2 · O/X 고치기</h3><ol class="lk-q">${k.ox.map((x, i) => `<li><span class="n">${i + 1}.</span><div>${x.ok ? 'O' : `X → ${esc(x.fix)}`} <span class="lk-en">${esc(x.why)}</span></div></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>3 · 문장 연결</h3><ol class="lk-q">${k.connect.items.map((x, i) => `<li><span class="n">${i + 1}.</span><div>${esc(x.ans)}</div></li>`).join('')}</ol></div>
${foot('everykoreans.com · 치즈감자 레슨 키트', '정답', 1)}
</section>`;
  return { work: page1 + page2, ans: page3 };
}

/* ③ 말하기 카드 2쪽 */
function cards(k, o = {}) {
  const tag = `${k.title.ko} · ${k.id}`;
  return `<section class="lk-pg">
${topLine('말하기 카드 Speaking cards', o, tag)}
<p class="lk-en" style="margin-top:6px">대답할 때 「${esc(k.title.ko)}」를 꼭 한 번 쓰세요. Use ${esc(k.title.ko)} in every answer. 점선을 따라 잘라 쓰세요.</p>
<div class="lk-cards">${k.speak.map((q, i) => `<div class="lk-card"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="q">${esc(q)}</span></div>`).join('')}</div>
${foot('everykoreans.com · 치즈감자 레슨 키트', 1, 2)}
</section>
<section class="lk-pg">
${topLine('역할극 Role-play', o, tag)}
${k.roles.map((r, i) => `<div class="lk-role"><div><span class="who">역할극 ${i + 1} · A</span><h4>${esc(r.title.ko)} <span class="lk-en">${esc(r.title.en)}</span></h4><p>${esc(r.a)}</p></div><div><span class="who">역할극 ${i + 1} · B</span><h4>${esc(r.title.ko)}</h4><p>${esc(r.b)}</p></div></div>`).join('')}
${foot('everykoreans.com · 치즈감자 레슨 키트', 2, 2)}
</section>`;
}

/* ④ 단어 테스트 — 1쪽 시험 + 1쪽 정답 */
function wordTest(k, o = {}) {
  const blanks = k.words.filter((w) => w.ex);
  const half = Math.ceil(k.words.length / 2);
  const row = (w, i) => `<td class="no">${i + 1}.</td><td class="k">${esc(w.ko)}</td><td></td>`;
  const rows = Array.from({ length: half }, (_, i) => `<tr>${row(k.words[i], i)}${k.words[i + half] ? row(k.words[i + half], i + half) : '<td></td><td></td><td></td>'}</tr>`).join('');
  return { work: `<section class="lk-pg">
${topLine('단어 테스트 Word test', o, `${k.title.ko} · ${k.id}`)}
<div class="lk-sec"><h3>1 · 뜻을 쓰세요. <small>Write the meaning.</small></h3><table class="lk-wt">${rows}</table></div>
<div class="lk-sec"><h3>2 · &lt;보기&gt;에서 골라 알맞게 바꿔 쓰세요. <small>Fill in the blank with a word from the box.</small></h3>
<div class="lk-box"><span class="t">&lt;보기&gt;</span><div class="lk-chips">${blanks.map((w) => `<span>${esc(w.ko)}</span>`).join('')}</div></div>
<ol class="lk-q">${blanks.map((w, i) => `<li><span class="n">${i + 1}.</span><div>${blankQ(w.ex)}</div></li>`).join('')}</ol></div>
${foot('everykoreans.com · 치즈감자 레슨 키트', 1, 1)}
</section>`, ans: `<section class="lk-pg lk-ans">
${topLine('단어 테스트 정답 Answer key', o, k.title.ko)}
<div class="lk-sec"><h3>1 · 뜻</h3><ol class="lk-q">${k.words.map((w, i) => `<li><span class="n">${i + 1}.</span><div>${esc(w.ko)} — ${esc(w.en)}</div></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>2 · 빈칸</h3><ol class="lk-q">${blanks.map((w, i) => `<li><span class="n">${i + 1}.</span><div>${esc(w.ans)} <span class="lk-en">(${esc(w.ko)})</span></div></li>`).join('')}</ol></div>
${foot('everykoreans.com · 치즈감자 레슨 키트', '정답', 1)}
</section>` };
}

/* ⑤ 시험지 — 2쪽 문항 + 1쪽 정답 */
function testSheet(t, o = {}) {
  const c = CAT.get(t.cat), names = t.points.map((id) => POINT.get(id).name).join(' · ');
  const brand = 'everykoreans.com · 치즈감자 레슨 키트 · 창작 문항(기출 아님)';
  const chooseLi = (q, i) => `<li><span class="n">${i + 1}.</span><div>${blankQ(q.q)}<div class="lk-opts">${q.opts.map((x, j) => `<span>${CIRC[j]} ${esc(x)}</span>`).join('')}</div></div></li>`;
  return { work: `<section class="lk-pg">
${topLine('시험 Test', o, `${c.ko} · ${c.en}`)}
<h1 class="lk-h1">${esc(t.title.ko)}</h1>
<p>${esc(names)}</p>
<p class="lk-en">20문항 · 고르기 10 · O/X 고치기 5 · 문장 쓰기 5 &nbsp;&nbsp; 점수 Score ______ / 20</p>
<div class="lk-sec"><h3>1 · 알맞은 것을 고르세요. <small>Choose the right one. (1~10)</small></h3>
<ol class="lk-q">${t.choose.map(chooseLi).join('')}</ol></div>
${foot(brand, 1, 2)}
</section>
<section class="lk-pg">
${topLine('시험 Test', o, t.title.ko)}
<div class="lk-sec"><h3>2 · 맞으면 O, 틀리면 X 하고 바르게 고치세요. <small>(11~15)</small></h3>
<ol class="lk-q">${t.ox.map((x, i) => `<li><span class="n">${i + 11}.</span><div>${esc(x.s)} <span class="lk-par">(&nbsp;&nbsp;&nbsp;&nbsp;)</span><br>→ ${ln()}</div></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>3 · 주어진 문법으로 문장을 쓰세요. <small>Write a sentence with the grammar. (16~20)</small></h3>
<ol class="lk-q">${t.write.map((w, i) => `<li><span class="n">${i + 16}.</span><div><b>${esc(POINT.get(w.g).name)}</b> &nbsp;—&nbsp; ${esc(w.q)}<br>${ln(' w')}</div></li>`).join('')}</ol></div>
${foot(brand, 2, 2)}
</section>`, ans: `<section class="lk-pg lk-ans">
${topLine('정답 Answer key', o, t.title.ko)}
<div class="lk-sec"><h3>1 · 고르기 (1~10)</h3><ol class="lk-q">${t.choose.map((q, i) => `<li><span class="n">${i + 1}.</span><div>${CIRC[q.a]} ${esc(q.opts[q.a])}</div></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>2 · O/X 고치기 (11~15)</h3><ol class="lk-q">${t.ox.map((x, i) => `<li><span class="n">${i + 11}.</span><div>${x.ok ? 'O' : `X → ${esc(x.fix)}`} <span class="lk-en">${esc(x.why)}</span></div></li>`).join('')}</ol></div>
<div class="lk-sec"><h3>3 · 문장 쓰기 (16~20) <small>예시 답 — 그 문법을 바르게 쓰면 맞아요.</small></h3><ol class="lk-q">${t.write.map((w, i) => `<li><span class="n">${i + 16}.</span><div>${esc(w.ans)}</div></li>`).join('')}</ol></div>
${foot('everykoreans.com · 치즈감자 레슨 키트', '정답', 1)}
</section>` };
}

/* ② 수업 화면 — 16:9 슬라이드. 글자는 슬라이드 폭(cqw)에 맞춰 커진다 → 화면 공유를 폰으로 봐도 읽힌다 */
const SLIDE_CSS = `
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:#2b2622;font-family:Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#111}
.ls{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
.sl{display:none;container-type:size;width:min(100vw,177.78vh);height:min(56.25vw,100vh);background:#fbfaf7;padding:5cqw 6cqw 6cqw;position:relative;word-break:keep-all;overflow:hidden}
.sl.on{display:block}
.sl .tag{font-size:1.7cqw;color:#666;font-weight:600;border-bottom:.15cqw solid #111;padding-bottom:.8cqw;display:flex;justify-content:space-between}
.sl h1{font-size:7cqw;margin:5cqw 0 1cqw;line-height:1.15}
.sl h1 u{text-decoration:none;border-bottom:.6cqw solid #FF914D}
.sl h2{font-size:3.6cqw;margin:2.4cqw 0 2cqw;line-height:1.2}
.sl .big{font-size:3.3cqw;line-height:1.5;margin:0 0 1cqw}
.sl .en{font-size:2.2cqw;color:#555;line-height:1.45;margin:0 0 1.4cqw}
.sl table{border-collapse:collapse;font-size:2.9cqw}
.sl td{border:.12cqw solid #999;padding:.8cqw 2.4cqw}
.sl ol{margin:0;padding:0;list-style:none}
.sl li{font-size:2.9cqw;line-height:1.45;margin:0 0 2cqw}
.sl li .o{font-size:2.4cqw;color:#333;display:flex;flex-wrap:wrap;gap:.4cqw 3cqw;margin-top:.4cqw}
.sl .bad{text-decoration:line-through;color:#777}
.sl .ans{visibility:hidden;color:#AE4710;font-weight:700}
.sl .ans.show{visibility:visible}
.sl .ok-opt.show{outline:.25cqw solid #AE4710;outline-offset:.3cqw;border-radius:.4cqw}
.sl .pg{position:absolute;right:3cqw;bottom:2.2cqw;font-size:1.6cqw;color:#888}
.sl .help{position:absolute;left:6cqw;bottom:2.2cqw;font-size:1.5cqw;color:#999}
.nav{position:fixed;right:10px;bottom:10px;display:flex;gap:6px;z-index:2}
.nav button,.nav a{font:600 13px Pretendard,sans-serif;background:#fff;border:1px solid #111;border-radius:5px;padding:6px 11px;color:#111;cursor:pointer;text-decoration:none}
@media print{
  @page{size:1280px 720px;margin:0}
  html,body{background:#fff;height:auto}.ls{position:static;display:block}.nav{display:none}
  .sl{display:block;width:1280px;height:720px;page-break-after:always;break-after:page}
  .sl .ans{visibility:visible}.sl .help{display:none}
  .sl .ok-opt{outline:.25cqw solid #AE4710;outline-offset:.3cqw;border-radius:.4cqw}
}`;
function slides(k) {
  const p = POINT.get(k.id), [lk] = levelOf(k.id), m = meaningOf(k);
  const tag = `<div class="tag"><span>${esc(lk)} · ${esc(p.cat.ko)} · ${esc(k.id)}</span><span>치즈감자 레슨 키트</span></div>`;
  const qs = k.choose.slice(0, 3), oxs = k.ox.slice(0, 3);
  const list = [
    `${tag}<h1><u>${esc(k.title.ko)}</u></h1><p class="big">${esc(m.ko)}</p><p class="en">${esc(m.en)}</p>`,
    `${tag}<h2>만들기 <span class="en">Form</span></h2><p class="big">${esc(k.form.rule.ko)}</p><table>${k.form.rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>→ ${esc(b)}</td></tr>`).join('')}</table>`,
    `${tag}<h2>예문 <span class="en">Examples</span></h2><ol>${k.examples.map((e, i) => `<li>${CIRC[i]} ${esc(e.ko)}<div class="en">${esc(e.en)}</div></li>`).join('')}</ol>${k.pair ? `<p class="en" style="margin-top:2cqw">${esc(k.pair.ko)}</p><p class="big" style="font-size:2.6cqw">${esc(k.pair.a)}<br>${esc(k.pair.b)}</p>` : ''}`,
    `${tag}<h2>조심 <span class="en">Watch out</span></h2><ol>${k.care.map((c) => `<li>${esc(c.ko)}<br>${c.bad ? `✗ <span class="bad">${esc(c.bad)}</span> → ` : ''}○ ${esc(c.good)}</li>`).join('')}</ol>`,
    `${tag}<h2>같이 풀기 <span class="en">Choose — space shows the answer</span></h2><ol>${qs.map((q, i) => `<li>${i + 1}. ${esc(q.q)}<div class="o">${q.opts.map((x, j) => `<span${j === q.a ? ' class="ok-opt"' : ''}>${CIRC[j]} ${esc(x)}</span>`).join('')}</div></li>`).join('')}</ol>`,
    `${tag}<h2>O일까요, X일까요? <span class="en">Right or wrong?</span></h2><ol>${oxs.map((x, i) => `<li>${i + 1}. ${esc(x.s)}<br><span class="ans">${x.ok ? 'O' : `X → ${esc(x.fix)}`}</span></li>`).join('')}</ol>`,
    `${tag}<h2>말해 보기 <span class="en">Your turn</span></h2><ol>${k.speak.slice(0, 4).map((q) => `<li>· ${esc(q)}</li>`).join('')}</ol><p class="en">역할극: ${k.roles.map((r) => esc(r.title.ko)).join(' · ')}</p>`,
  ];
  return list.map((h, i) => `<section class="sl${i ? '' : ' on'}">${h}<span class="help">← → 넘기기 · 스페이스 정답 · A 모두 보기 · F 전체 화면</span><span class="pg">${i + 1} / ${list.length}</span></section>`).join('\n');
}

/* ── 사이트 쪽 ── */
const JS = 'lesson-kit.js';
const jsV = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, JS))).digest('hex').slice(0, 8);
const PAGE_CSS = `<style>
.lk-btns{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
.lk-btns button,.lk-btns a{font:700 14px/1 Pretendard,sans-serif;border:1.5px solid var(--ink,#1B1512);background:var(--surface,#fff);color:var(--ink,#1B1512);border-radius:5px;padding:10px 13px;cursor:pointer;text-decoration:none}
.lk-btns .dark{background:var(--ink,#1B1512);color:#fff}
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
const pageTop = (title, desc, url) => head(title, desc, url, `<link rel="stylesheet" href="/page.css">\n<script src="/${JS}?v=${jsV}" defer></script>\n${PAGE_CSS}\n`) +
  `<body>\n${siteHeaderBlock({ lang: 'en', active: 'sheets' })}\n<main>\n`;
const pageEnd = `</main>\n${siteFooterBlock({ mode: 'en' })}\n</body>\n</html>\n`;

function kitPage(k) {
  const p = POINT.get(k.id), [lk, le] = levelOf(k.id), m = meaningOf(k);
  const hw = homework(k), wt = wordTest(k);
  return pageTop(`${k.title.ko} lesson kit — homework, slides, speaking cards`, `Korean grammar ${k.title.ko} (${k.title.en}): printable homework with answer key, class slides, speaking cards and a word test. Free.`, `/lesson-kit/${k.id}/`) +
`<p><a href="/lesson-kit/">← 레슨 키트 Lesson kits</a></p>
<h1>${esc(k.title.ko)} <small style="font-size:.55em;font-weight:500">${esc(k.title.en)}</small></h1>
<p>${esc(lk)} ${esc(le)} · ${esc(p.cat.ko)} · ${esc(m.ko)} <span style="color:var(--ink-3)">${esc(m.en)}</span></p>
<p>수업 한 번에 쓰는 자료 네 가지 — 숙제지(정답 따로) · 수업 화면 · 말하기 카드 · 단어 테스트. 모든 문항은 창작이에요(기출 아님).</p>
<div class="lk-btns">
  <a class="dark" href="/lesson-kit/${k.id}/class/">수업 화면 열기 · Class slides</a>
  <button type="button" data-print="hw">숙제지 인쇄 · Homework</button>
  <button type="button" data-print="hw-ans">숙제 정답 · Answers</button>
  <button type="button" data-print="cards">말하기 카드 · Speaking cards</button>
  <button type="button" data-print="words">단어 테스트 · Word test</button>
  <button type="button" data-print="words-ans">단어 정답</button>
</div>
<div class="lk-docs">
<h2>① 숙제지 Homework</h2>
<div class="lk-doc" data-doc="hw">${hw.work}</div>
<h2>정답 Answer key</h2>
<div class="lk-doc" data-doc="hw-ans">${hw.ans}</div>
<h2>③ 말하기 카드 Speaking cards</h2>
<div class="lk-doc" data-doc="cards">${cards(k)}</div>
<h2>④ 단어 테스트 Word test</h2>
<div class="lk-doc" data-doc="words">${wt.work}</div>
<div class="lk-doc" data-doc="words-ans">${wt.ans}</div>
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
`<p><a href="/lesson-kit/">← 레슨 키트 Lesson kits</a></p>
<h1>${esc(t.title.ko)}</h1>
<p>${esc(c.ko)} · ${esc(c.en)} — ${t.points.map((id) => esc(POINT.get(id).name)).join(' · ')}. 20문항(고르기 10 · O/X 고치기 5 · 문장 쓰기 5) + 정답. 창작 문항(기출 아님).</p>
<div class="lk-btns"><button class="dark" type="button" data-print="test">시험지 인쇄 · Print test</button><button type="button" data-print="test-ans">정답 · Answers</button></div>
<div class="lk-docs">
<h2>시험지 Test</h2>
<div class="lk-doc" data-doc="test">${s.work}</div>
<h2>정답 Answer key</h2>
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
  const row = (x) => `<li><a href="${x.u}"><span class="id">${esc(x.t === 'test' ? `${x.id.replace('test-', '')} 갈래` : x.id)}</span><span><b>${esc(x.ko)}</b><em>${esc(x.en)} · ${esc(LV[x.l][0])}</em></span></a></li>`;
  const L = kitList();
  return pageTop('Korean lesson kits — homework, slides, speaking cards, tests', 'Free Korean grammar lesson kits for teachers: printable homework with answer keys, class slides, speaking cards, word tests and unit tests.', '/lesson-kit/') +
`<h1>레슨 키트 <small style="font-size:.55em;font-weight:500">Lesson kits</small></h1>
<p>문법 하나에 키트 하나 — 숙제지(정답 따로) · 수업 화면 · 말하기 카드 · 단어 테스트. 갈래가 끝나면 시험지 한 장. 선생님 수업 · 혼자 복습 모두에 쓸 수 있어요. 지금은 견본이고, 계속 늘려요.</p>
<h2 id="kits">레슨 키트 <small style="font-size:13px;font-weight:600;color:var(--ink-3)">${L.filter((x) => x.t === 'kit').length}개</small></h2>
<ul class="lk-list">${L.filter((x) => x.t === 'kit').map(row).join('')}</ul>
<h2 id="tests">시험지 <small style="font-size:13px;font-weight:600;color:var(--ink-3)">${L.filter((x) => x.t === 'test').length}장</small></h2>
<ul class="lk-list">${L.filter((x) => x.t === 'test').map(row).join('')}</ul>
<p style="margin-top:24px"><a href="/worksheets/">← 학습지 모음 Worksheets</a></p>
` + pageEnd;
}

/* ── 운영자용 PDF ── */
if (PDF) {
  const ids = argv.filter((a, i) => !a.startsWith('--') && !['--student', '--week', '--out'].includes(argv[i - 1]));
  const o = { student: opt('--student'), week: opt('--week') };
  const out = path.resolve(ROOT, opt('--out') || 'books-out/lesson-kit');
  fs.mkdirSync(out, { recursive: true });
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  const slug = (s) => s.replace(/^[AVN/]+-/, '').replace(/[^0-9A-Za-z가-힣]/g, '');
  const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
  const http = await import('node:http');
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.css') ? 'text/css' : f.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const base = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  const doc = (body, css) => `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><base href="${base}"><link rel="stylesheet" href="vendor/pretendard.css"><style>${css}</style></head><body>${body}</body></html>`;
  const name = (no, title, kind, ext = 'pdf') => `에브리코리안즈_레슨키트_${no}_${title}_${kind}${o.student ? `_${o.student.replace(/\s+/g, '')}` : ''}_v${'0.1'}_${day}.${ext}`;
  const made = [];
  async function toPdf(html, file, css = PAPER_CSS) {
    const pg = await browser.newPage();
    await pg.setContent(doc(html, css), { waitUntil: 'networkidle' });
    await pg.emulateMedia({ media: 'print' });
    const over = await pg.$$eval('.lk-pg', (els) => els.map((e, i) => e.scrollHeight > e.clientHeight + 1 ? i + 1 : 0).filter(Boolean));
    if (over.length) console.warn(`  ⚠ ${file}: ${over.join(', ')}쪽 내용이 A4 를 넘는다 — 문항을 줄이거나 글을 줄일 것`);
    await pg.pdf({ path: path.join(out, file), preferCSSPageSize: true, printBackground: true });
    await pg.close(); made.push(file);
  }
  for (const k of kits.filter((k) => !ids.length || ids.includes(k.id))) {
    const t = slug(k.title.ko), hw = homework(k, o), wt = wordTest(k, o);
    await toPdf(hw.work + hw.ans, name(k.id, t, '숙제지'));
    await toPdf(cards(k, o), name(k.id, t, '말하기카드'));
    await toPdf(wt.work + wt.ans, name(k.id, t, '단어테스트'));
    await toPdf(`<div class="ls">${slides(k)}</div>`, name(k.id, t, '수업화면'), SLIDE_CSS);
    /* 수업 화면 캡처 — 첫 장 · 같이 풀기(정답 보이기 전) */
    const pg = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await pg.setContent(doc(`<div class="ls">${slides(k)}</div>`, SLIDE_CSS), { waitUntil: 'networkidle' });
    for (const n of [1, 5]) {
      await pg.$$eval('.sl', (els, n) => els.forEach((e, i) => e.classList.toggle('on', i === n - 1)), n);
      const f = name(k.id, t, `수업화면${n}`, 'png'); await pg.screenshot({ path: path.join(out, f) }); made.push(f);
    }
    await pg.close();
  }
  for (const s of tests.filter((s) => !ids.length || ids.includes(s.id))) {
    const ts = testSheet(s, o);
    await toPdf(ts.work + ts.ans, `에브리코리안즈_레슨키트_시험지_${s.cat}갈래_${slug(CAT.get(s.cat).ko)}${o.student ? `_${o.student.replace(/\s+/g, '')}` : ''}_v0.1_${day}.pdf`);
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
