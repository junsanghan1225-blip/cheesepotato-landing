#!/usr/bin/env node
/* 시험지 — docs/tests/<id>.json 하나로 수업용 시험지 한 편(운영자 2026-12-15 「이런 것 좀 많이 만들어줘 · 따로 시험지 섹션에서」).
   모양은 운영자가 2026-12-15 최종으로 정한 「초급 문법 시험 40」 · 「초급 조사 시험 20」 그대로:
   흰 바탕 · 검정 글자 · 얇은 줄, 제목 옆 영어 한 마디, 목표 문법 한 줄, 「점수 Score: __ / N」,
   문제 제목 · 설명은 한국어 + 영어 한 줄, 1~2쪽을 빈 곳 없이, 정답은 마지막 쪽(틀린 문장 정답에는 짧은 이유).
   레슨 키트의 갈래 시험(docs/lesson-kit/test-<갈래>.json → /lesson-kit/test-<갈래>/)도 목록 /tests/ 에 같이 보인다 — 자료는 그대로 레슨 키트에.

   문항 묶음(sections[].type)
     choose  알맞은 것 고르기 — { q: "어제 친구를 {}.", opts: [...2~4], a: 정답 번호(0부터) }   q 의 {} 자리에 ( 보기 / 보기 )
     ox      O/X 고치기      — { s: 문장, ok: true|false, fix: 고친 문장(틀린 것만), why: 짧은 이유 }
     fill    빈칸 쓰기        — { q: "… {} …", base?: "먹다"(바꿔 쓸 말), ans: "먹었어요" }   조사 쓰기도 이것(base 없이)
     make    문장 만들기      — { q: 주어진 말, cue?: 쓸 문법(「안」 「-고」), ans: 예시 답 }
   묶음마다 title · desc({ ko, en })로 제목 · 설명을 바꿀 수 있다(없으면 아래 기본).

   node tools/build-tests.mjs           사이트 쪽(/tests/ 목록 · /tests/<id>/ · tests/list.json)
   node tools/build-tests.mjs --check   자료 검사 + 쪽이 자료와 같은지(CI — check-tests)
   node tools/build-tests.mjs --pdf [id …] [--out 폴더]   운영자용 A4 PDF(시험지 + 마지막 쪽 정답, books-out/tests/ — 저장소에 안 올림) */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { SB_CATS } from '../sentences.js';
import { HK_HEAD, hkTop, hkFig, hkH, hkPapers, hkFind, HK_NONE, hkBox, hkLinks, hkBookBox, hkBand, hkSteps } from './lib/hub-kit.mjs';   // 목록 쪽 부품(hub.css · hub.js)
import { fileURLToPath } from 'node:url';
import { siteHeaderBlock, T } from './lib/site-header.mjs';
import { siteFooterBlock } from './lib/site-footer.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'docs/tests');
const argv = process.argv.slice(2);
const CHECK = argv.includes('--check');
const PDF = argv.includes('--pdf');
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LV = { beginner: ['초급', 'Beginner'], intermediate: ['중급', 'Intermediate'], advanced: ['고급', 'Advanced'] };
const SEC = {
  choose: { ko: '알맞은 것 고르기', en: 'Choose the correct answer', dko: '괄호 안에서 가장 자연스러운 것을 고르세요.', den: 'Circle the most natural option in the brackets.' },
  ox: { ko: '맞으면 O, 틀리면 X 고치기', en: 'Correct or incorrect?', dko: '맞으면 O, 틀리면 X 에 동그라미하고 틀린 곳을 고치세요.', den: 'Circle O or X. If X, correct the mistake.' },
  fill: { ko: '빈칸 쓰기', en: 'Fill in the blank', dko: '( ) 안의 말을 알맞게 바꿔 빈칸에 쓰세요.', den: 'Write the correct form of the word in brackets.' },
  make: { ko: '문장 만들기', en: 'Make a sentence', dko: '주어진 말로 문장을 만드세요.', den: 'Make a sentence with the given words.' },
};

/* ── 자료 ── */
const files = fs.existsSync(SRC) ? fs.readdirSync(SRC).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort() : [];
const tests = [], bad = [];
for (const f of files) {
  let j; try { j = JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8')); } catch (e) { bad.push(`${f}: JSON 이 깨졌다 — ${e.message}`); continue; }
  if (f !== `${j.id}.json`) bad.push(`${f}: 파일 이름은 <id>.json`);
  tests.push(j);
}
const count = (t) => t.sections.reduce((n, s) => n + s.items.length, 0);

/* ── 검사 — 사람이 보기 전에 기계가 볼 수 있는 것(정답 번호 · 보기 · 칸 수 · 빈칸 표시) ──
   「정답이 하나뿐인지 · 자연스러운지 · 기출이 아닌지」는 사람(Claude 검토)이 본다 */
for (const t of tests) {
  const at = `${t.id}.json`;
  if (!/^[a-z0-9-]+$/.test(t.id || '')) bad.push(`${at}: id 는 소문자 · 숫자 · - 만`);
  if (!LV[t.level]) bad.push(`${at}: level 은 beginner · intermediate · advanced`);
  for (const k of ['title', 'topic', 'target']) if (!t[k]?.ko || !t[k]?.en) bad.push(`${at}: ${k}.ko · en`);
  /* points — 이 시험지에 들어간 문법 id(sentences.js). 문법 화면 「시험지로 확인」 칸이 이것으로 짝을 찾는다(문법 리빌딩 2026-12-24) */
  if (t.points && (!Array.isArray(t.points) || t.points.some((id) => !/^\d+-\d+$/.test(id)))) bad.push(`${at}: points 는 문법 id 목록(「27-1」 꼴)`);
  if (!Array.isArray(t.sections) || !t.sections.length) { bad.push(`${at}: sections`); continue; }
  const n = count(t);
  if (n < 20 || n > 40) bad.push(`${at}: 문항은 20~40개(지금 ${n})`);
  for (const [si, s] of t.sections.entries()) {
    const sa = `${at} sections[${si}](${s.type})`;
    if (!SEC[s.type]) { bad.push(`${sa}: type 은 choose · ox · fill · make`); continue; }
    if ((s.title && (!s.title.ko || !s.title.en)) || (s.desc && (!s.desc.ko || !s.desc.en))) bad.push(`${sa}: title · desc 는 ko · en 둘 다`);
    /* 문장 만들기 · 바꿔 쓰기는 1~2개만(운영자 2026-12-15 「노가다는 1, 2개만 · 학습에 효과적인 섹션 위주로」) — 나머지는 상황을 보고 고르는 문제로 */
    if (!Array.isArray(s.items) || (s.type === 'make' ? s.items.length < 1 || s.items.length > 2 : s.items.length < 3)) { bad.push(`${sa}: items ${s.type === 'make' ? '1~2개(바꿔 쓰기는 조금만)' : '3개 이상'}`); continue; }
    for (const [i, x] of s.items.entries()) {
      const ia = `${sa} [${i}]`;
      if (s.type === 'choose') {
        if (!x.q || !Array.isArray(x.opts) || x.opts.length < 2 || x.opts.length > 4) bad.push(`${ia}: q · opts 2~4개`);
        else {
          if (!(Number.isInteger(x.a) && x.a >= 0 && x.a < x.opts.length)) bad.push(`${ia}: a 는 opts 번호(0부터)`);
          if (new Set(x.opts).size !== x.opts.length) bad.push(`${ia}: 같은 보기가 둘`);
          if (x.opts.some((o) => !String(o).trim() || o.includes('/'))) bad.push(`${ia}: 빈 보기 · 보기 안의 「/」`);
          if ((x.q.match(/\{\}/g) || []).length > 1) bad.push(`${ia}: {} 는 한 번만`);
        }
      } else if (s.type === 'ox') {
        if (!x.s || typeof x.ok !== 'boolean' || !x.why) bad.push(`${ia}: s · ok · why`);
        if (x.ok === false && (!x.fix || x.fix === x.s)) bad.push(`${ia}: 틀린 문장은 fix(원래 문장과 달라야)`);
        if (x.ok === true && x.fix) bad.push(`${ia}: 맞는 문장에 fix`);
      } else if (s.type === 'fill') {
        if (!x.q || (x.q.match(/\{\}/g) || []).length !== 1 || !x.ans) bad.push(`${ia}: q 에 {} 한 번 · ans`);
      } else if (s.type === 'make') {
        if (!x.q || !x.ans) bad.push(`${ia}: q · ans`);
      }
    }
    if (s.type === 'ox' && (s.items.every((x) => x.ok) || s.items.every((x) => !x.ok))) bad.push(`${sa}: O/X 가 한쪽으로만`);
    if (s.type === 'choose' && s.items.length >= 6) {   // 정답 자리가 한쪽으로 몰리지 않게(두 보기면 한쪽이 3/4 넘으면)
      const first = s.items.filter((x) => x.a === 0).length / s.items.length;
      if (first > 0.75 || first < 0.25) bad.push(`${sa}: 정답이 한 자리로 몰렸다(첫 보기 ${Math.round(first * 100)}%)`);
    }
  }
}
if (new Set(tests.map((t) => t.id)).size !== tests.length) bad.push('id 가 겹친다');
if (bad.length) { console.error('시험지 자료에 문제가 있다:\n  - ' + bad.join('\n  - ')); process.exit(1); }

/* ── 종이(A4) — 흰 바탕 · 검정 글자 · 얇은 줄. 주황은 쓰지 않는다(운영자 확정본 모양) ── */
const INK = '#1d1a17', MUTE = '#6d655c', FAINT = '#9a9288', RULE = '#d9d2c6';
const PAPER_CSS = `
.ts-pg{background:#fff;color:${INK};border:1px solid ${RULE};border-radius:5px;max-width:210mm;margin:0 auto 18px;padding:13mm 16mm 12mm;box-sizing:border-box;font:400 11pt/1.55 Pretendard,"Pretendard Variable","Apple SD Gothic Neo","Malgun Gothic",sans-serif;text-align:left;word-break:keep-all}
.ts-pg *{box-sizing:border-box}
.ts-top{display:flex;justify-content:space-between;align-items:flex-end;gap:4mm 10mm;flex-wrap:wrap;padding-bottom:2.6mm;border-bottom:1.2px solid ${INK}}
.ts-h1{margin:0;font-size:19pt;font-weight:800;line-height:1.2;letter-spacing:-.01em}
.ts-h1 small{font-size:10.5pt;font-weight:500;color:${MUTE};letter-spacing:0;margin-left:2.4mm}
.ts-who{font-size:9.6pt;color:${MUTE};white-space:nowrap}
.ts-who .ln{display:inline-block;width:34mm;border-bottom:.8px solid ${INK};margin-left:1.6mm}
.ts-date{display:inline-block;min-width:20mm;border-bottom:.8px solid ${INK};text-align:center;color:${INK};margin-left:1.6mm}
.ts-meta{display:flex;justify-content:space-between;gap:3mm 10mm;flex-wrap:wrap;padding:2.2mm 0;border-bottom:.6px solid ${RULE};font-size:9.8pt}
.ts-meta b{font-weight:700;margin-right:1.6mm}
.ts-meta .en{color:${MUTE};font-size:8.8pt}
.ts-score{white-space:nowrap;font-weight:700}
.ts-score .ln{display:inline-block;width:12mm;border-bottom:.8px solid ${INK}}
.ts-sec{margin-top:5mm}
.ts-sec>h3{margin:0;font-size:12pt;font-weight:800;line-height:1.35}
.ts-sec>h3 small{font-size:9.4pt;font-weight:600;color:${MUTE};margin-left:2mm}
.ts-desc{margin:.6mm 0 2.6mm;font-size:9.4pt;color:${MUTE}}
.ts-desc i{font-style:normal;color:${FAINT}}
ol.ts-q{list-style:none;padding:0;margin:0}
ol.ts-q>li{display:grid;grid-template-columns:8mm 1fr;padding:var(--gap,1.5mm) 0;border-bottom:.6px solid ${RULE};break-inside:avoid}
ol.ts-q>li:first-child{border-top:.6px solid ${RULE}}
ol.ts-q>li>.n{font-weight:700}
.ts-br{white-space:nowrap}
.ts-br i{font-style:normal;color:${FAINT};margin:0 1.6mm}
.ts-opts{display:flex;flex-wrap:wrap;gap:.4mm 8mm;margin-top:.6mm}
.ts-blank{display:inline-block;min-width:30mm;border-bottom:.8px solid ${INK};height:1.1em;vertical-align:baseline}
.ts-base{color:${MUTE};margin-left:1.4mm}
.ts-ox{float:right;margin-left:4mm;white-space:nowrap}
.ts-wl{display:flex;align-items:flex-end;gap:2mm;margin-top:2.6mm;color:${FAINT}}
.ts-wl span{flex:1;border-bottom:.8px solid ${INK};height:1.2em}
.ts-cue{display:inline-block;font-weight:700;border:.8px solid ${INK};border-radius:5px;padding:0 1.6mm;margin-right:2mm;font-size:9.6pt;line-height:1.45}
.ts-end{margin-top:4mm;font-size:8pt;color:${FAINT};display:flex;justify-content:space-between;gap:4mm}
/* 정답 쪽 — 고르기 · 빈칸은 두 줄로 흐르게, 틀린 문장은 한 줄씩(고친 문장 + 짧은 이유) */
.ts-ans .ts-top{border-bottom-width:.8px}
.ts-ak{margin-top:4mm}
.ts-ak h4{margin:0 0 1.2mm;font-size:10.4pt;font-weight:800}
.ts-ak h4 small{font-weight:500;color:${MUTE};margin-left:1.6mm;font-size:8.8pt}
.ts-flow{margin:0;font-size:10pt;line-height:1.75}
.ts-flow span{white-space:nowrap;margin-right:4.4mm}
.ts-flow b{color:${FAINT};margin-right:1.2mm;font-weight:700}
.ts-ak ol{list-style:none;margin:0;padding:0;font-size:10pt}
.ts-ak ol li{display:grid;grid-template-columns:8mm 1fr;padding:.8mm 0;border-bottom:.6px solid ${RULE}}
.ts-ak ol li .n{color:${FAINT};font-weight:700}
.ts-ak .why{color:${MUTE};font-size:9pt}
@media (max-width:600px){.ts-pg{padding:18px 16px;font-size:15px}.ts-h1{font-size:24px}.ts-h1 small{display:block;margin:2px 0 0}.ts-who .ln{width:90px}.ts-ox{float:none;display:block;margin:4px 0 0}.ts-br{white-space:normal}.ts-flow span{white-space:normal}}
@media print{
  @page{size:A4;margin:12mm 0 11mm}
  html,body{background:#fff!important}
  .ts-pg{max-width:none;width:210mm;margin:0;border:0;border-radius:0;padding:0 16mm}
  .ts-pg+.ts-pg{break-before:page;page-break-before:always}
}`;

const brackets = (q, opts) => {
  const b = `<span class="ts-br">( ${opts.map((o) => esc(o)).join('<i>/</i>')} )</span>`;
  return q.includes('{}') ? esc(q).replace('{}', b) : `${esc(q)}<div class="ts-opts">${opts.map((o, j) => `<span>${'①②③④'[j]} ${esc(o)}</span>`).join('')}</div>`;
};
const blank = '<span class="ts-blank"></span>';
const secHead = (no, s) => {
  const d = SEC[s.type], ti = s.title || { ko: d.ko, en: d.en }, de = s.desc || { ko: d.dko, en: d.den };
  return `<h3>${no}. ${esc(ti.ko)}<small>${esc(ti.en)}</small></h3><p class="ts-desc">${esc(de.ko)} <i>·</i> ${esc(de.en)}</p>`;
};
const dateCell = (o) => `<span class="ts-date lk-date">${o.date ? esc(o.date) : ''}</span>`;
function top(t, o, ans) {
  const [lk, le] = LV[t.level];
  return `<div class="ts-top"><h1 class="ts-h1">${esc(t.title.ko)}${ans ? ' — 정답' : ''}<small>${esc(t.title.en)}${ans ? ' · Answer key' : ''}</small></h1>` +
    (ans ? `<span class="ts-who">${esc(lk)} ${esc(le)} · ${count(t)}문항</span>` : `<span class="ts-who">이름 Name<span class="ln"></span> &nbsp; 날짜 Date${dateCell(o)}</span>`) + '</div>';
}
/* 시험지 — 문항 번호는 묶음을 넘어 이어진다 */
function paper(t, o = {}) {
  let n = 0;
  const secs = t.sections.map((s, si) => {
    const li = s.items.map((x) => {
      n++;
      let body = '';
      if (s.type === 'choose') body = brackets(x.q, x.opts);
      else if (s.type === 'ox') body = `<span class="ts-ox">(&nbsp;&nbsp;O&nbsp;/&nbsp;X&nbsp;&nbsp;)</span>${esc(x.s)}`;   // 줄 없이 문장 끝에 ( O / X ) — 운영자 2026-12-15 「밑에 줄은 왜 넣고」
      else if (s.type === 'fill') body = `${esc(x.q).replace('{}', blank)}${x.base ? `<span class="ts-base">(${esc(x.base)})</span>` : ''}`;
      else body = `${x.cue ? `<span class="ts-cue">${esc(x.cue)}</span>` : ''}${esc(x.q)}<div class="ts-wl">→<span></span></div>`;
      return `<li><span class="n">${n}.</span><div>${body}</div></li>`;
    }).join('');
    return `<div class="ts-sec">${secHead(si + 1, s)}<ol class="ts-q">${li}</ol></div>`;
  }).join('\n');
  const N = count(t);
  return `<section class="ts-pg">
${top(t, o, false)}
<div class="ts-meta"><span><b>목표 문법</b>${esc(t.target.ko)} <span class="en">· ${esc(t.target.en)}</span></span><span class="ts-score">점수 Score: <span class="ln"></span> / ${N}</span></div>
${secs}
<div class="ts-end"><span>치즈감자 · everykoreans.com/tests/</span><span>창작 문항(기출 아님) · Original questions</span></div>
</section>`;
}
/* 정답 — 마지막 쪽. 고르기 · 빈칸은 흐르는 두 줄, O/X 는 틀린 것만 한 줄씩(고친 문장 + 이유), 문장 만들기는 예시 답 */
function answers(t, o = {}) {
  let n = 0;
  const parts = t.sections.map((s, si) => {
    const from = n + 1;
    const nums = s.items.map(() => ++n);
    const head = (extra = '') => `<h4>${si + 1}. ${esc((s.title || SEC[s.type]).ko)} <small>${from}–${n}${extra}</small></h4>`;
    if (s.type === 'choose') return `<div class="ts-ak">${head()}<p class="ts-flow">${s.items.map((x, i) => `<span><b>${nums[i]}</b>${esc(x.opts[x.a])}</span>`).join(' ')}</p></div>`;
    if (s.type === 'fill') return `<div class="ts-ak">${head()}<p class="ts-flow">${s.items.map((x, i) => `<span><b>${nums[i]}</b>${esc(x.ans)}</span>`).join(' ')}</p></div>`;
    if (s.type === 'ox') {
      const oks = s.items.map((x, i) => (x.ok ? nums[i] : 0)).filter(Boolean);
      return `<div class="ts-ak">${head(` · O: ${oks.join(', ')}`)}<ol>${s.items.map((x, i) => x.ok ? '' : `<li><span class="n">${nums[i]}</span><span>X → ${esc(x.fix)} <span class="why">— ${esc(x.why)}</span></span></li>`).join('')}</ol></div>`;
    }
    return `<div class="ts-ak">${head(' · 예시 답 Model answers')}<ol>${s.items.map((x, i) => `<li><span class="n">${nums[i]}</span><span>${esc(x.ans)}</span></li>`).join('')}</ol></div>`;
  }).join('\n');
  return `<section class="ts-pg ts-ans">
${top(t, o, true)}
${parts}
<div class="ts-end"><span>문장 만들기는 문법 모양과 뜻이 맞으면 맞아요. · Any answer with the right form and meaning is correct.</span></div>
</section>`;
}

/* 수업 모드 덱 — class-mode.js(문법 화면 · 학습지와 같은 것). 한 장에 네 문항(번호는 수업 모드가 붙인다), 정답은 숨김이 기본 */
function deck(t) {
  const [lk, le] = LV[t.level];
  const slides = [{ kind: 'cover', title: `${lk} ${le} · ${count(t)}문항`, name: t.title.ko, tag: t.title.en, lines: [esc(t.target.ko)], en: t.target.en }];
  for (const [si, s] of t.sections.entries()) {
    const d = SEC[s.type], ti = s.title || d, de = s.desc || { ko: d.dko, en: d.den };
    const items = s.items.map((x) => {
      if (s.type === 'choose') return { q: `${esc(x.q.includes('{}') ? x.q.replace('{}', '( ______ )') : x.q)}`, choices: x.opts.map((o, j) => ({ k: String(j), label: o })), ans: String(x.a) };
      if (s.type === 'ox') return { q: esc(x.s), choices: [{ k: 'O', label: 'O' }, { k: 'X', label: 'X' }], ans: x.ok ? 'O' : 'X', why: x.ok ? x.why : `${x.fix} — ${x.why}` };
      if (s.type === 'fill') return { q: `${esc(x.q).replace('{}', '{_}')}${x.base ? ` <small>(${esc(x.base)})</small>` : ''}`, ans: x.ans };
      return { q: `${x.cue ? `<b>${esc(x.cue)}</b> · ` : ''}${esc(x.q)}`, ans: x.ans };
    });
    for (let i = 0; i < items.length; i += 4) {
      slides.push({ kind: 'quiz', title: `${si + 1}. ${ti.ko} · ${ti.en}`, sub: `${de.ko} · ${de.en}`, items: items.slice(i, i + 4) });
    }
  }
  return { title: t.title.ko, slides };
}

/* ── 사이트 쪽 ── */
const vOf = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8);
/* 인쇄 단추 · 날짜 칸은 레슨 키트 쪽의 lesson-kit.js 그대로(data-print · .lk-doc · .lk-date), 수업 모드는 학습지 쪽의 class-mode-page.js 그대로(#wsClass · #cmDeck) */
const JS_TAGS = `<script src="/lesson-kit.js?v=${vOf('lesson-kit.js')}" defer></script>
<script src="/class-mode-page.js?v=${vOf('class-mode-page.js')}" data-cm-js="/class-mode.js?v=${vOf('class-mode.js')}" data-cm-css="/class-mode.css?v=${vOf('class-mode.css')}" defer></script>`;
const PAGE_CSS = `<style>
.ts-btns{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 18px}
.ts-btns button,.ts-btns a{font:600 14px/1 Pretendard,sans-serif;height:44px;display:inline-flex;align-items:center;border:1px solid rgba(27,21,18,.14);background:rgba(27,21,18,.06);color:var(--ink,#1B1512);border-radius:8px;padding:0 14px;cursor:pointer;text-decoration:none}
.ts-btns .dark{background:var(--ink,#1B1512);border-color:var(--ink,#1B1512);color:var(--bg,#fff)}
.lk-doc[data-doc="ans"]{display:none}
details.ts-show{margin:6px 0 24px;border-top:1px solid var(--line,#d9d2c6)}
details.ts-show>summary{cursor:pointer;font-weight:700;padding:12px 0;font-size:15px}
.ts-list{list-style:none;padding:0;margin:8px 0 0}.ts-list li{border-bottom:1px solid var(--line,#ddd)}
.ts-list li:first-child{border-top:1px solid var(--line,#ddd)}
.ts-list a{display:grid;grid-template-columns:110px 1fr auto;gap:4px 14px;padding:12px 4px;text-decoration:none;color:var(--ink,#1B1512);align-items:baseline}
.ts-list a:hover{background:rgba(0,0,0,.035)}.ts-list b{font-size:16px}.ts-list em{font-style:normal;color:var(--ink-3,#78674F);font-size:13px;display:block}
.ts-list .tp{font-weight:700;font-size:13px;color:var(--ink-3,#78674F)}.ts-list .c{font-size:13px;color:var(--ink-3,#78674F);white-space:nowrap}
.ts-jump{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px;font-size:14px}.ts-jump a{padding:7px 13px;border:1px solid var(--ink);border-radius:5px;color:var(--ink);font-size:14px;font-weight:700;text-decoration:none;background:var(--surface)}.ts-jump a:hover{background:var(--ink);color:var(--bg)}
@media(max-width:600px){.ts-list a{grid-template-columns:1fr auto}.ts-list .tp{grid-column:1 / -1}}
${PAPER_CSS}
@media print{
  body>*:not(main),main>*:not(.hk-lay),.hk-lay>*:not(:first-child),.hk-lay>div>*:not(.lk-docs){display:none!important}
  main{padding:0!important;margin:0!important;max-width:none!important}
  .lk-doc[data-doc="ans"]{display:none}
  body:has(.lk-doc.on) .lk-doc:not(.on){display:none!important}
  .lk-doc.on{display:block!important}
}
</style>`;
/* 화면 틀 A(웹 정리 2, 2026-12-15): 목록은 넓은 쪽(main.wide), 한 편은 main.sheet — 둘 다 글 시작선 80(page.css). 전엔 가운데 820(시작선 252) */
const head = (title, desc, url) => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | CheesePotato</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://everykoreans.com${url}">
<!-- 생성물 — 손으로 고치지 말 것. docs/tests/*.json 을 고치고 node tools/build-tests.mjs -->
<script src="/gtm.js" async></script>
<script src="/analytics.js" defer></script>
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="stylesheet" href="/vendor/pretendard.css">
<link rel="stylesheet" href="/page.css">
${JS_TAGS}
${HK_HEAD}
${PAGE_CSS}
</head>
<body>
${siteHeaderBlock({ lang: 'en', active: 'sheets' })}
<main class="wide">
`;
const end = `</main>\n${siteFooterBlock({ mode: 'en' })}\n</body>\n</html>\n`;

const NAME = new Map(SB_CATS.flatMap((c) => c.points).map((p) => [p.id, p.name]));
function testPage(t) {
  const [lk, le] = LV[t.level], N = count(t);
  const kinds = t.sections.map((s) => `${(s.title || SEC[s.type]).ko} ${s.items.length}`).join(' · ');
  const dk = JSON.stringify(deck(t)).replace(/</g, '\\u003c');
  return head(`${t.title.en} — ${t.title.ko} (${N} questions, printable)`, `Printable Korean ${t.topic.en.toLowerCase()} test for ${le.toLowerCase()} learners: ${N} questions (${t.target.en}) with an answer key. Free A4 PDF for teachers.`, `/tests/${t.id}/`) +
`<p><a href="/tests/">${T('← 시험지', '← Tests')}</a></p>
<h1>${T(esc(t.title.ko), esc(t.title.en))}</h1>
<p>${T(`${esc(lk)} · ${N}문항(${esc(kinds)}). ${esc(t.target.ko)}. 문항은 모두 창작이에요.`, `${esc(le)} · ${N} original questions on ${esc(t.target.en)}, with an answer key.`)}</p>
<div class="ts-btns">
  <button class="dark" type="button" data-print="test">${T('시험지 인쇄', 'Print test')}</button>
  <button type="button" data-print="ans">${T('정답 인쇄', 'Print answers')}</button>
  <button type="button" id="wsClass" title="화면 공유용 — 한 장씩 크게, 정답은 숨김 · For screen sharing">${T('수업 모드', 'Class mode')}</button>
</div>
<div class="hk-lay"><div>
<div class="lk-docs">
<div class="lk-doc" data-doc="test">${paper(t)}</div>
<div class="lk-doc" data-doc="ans">${answers(t)}</div>
</div>
<details class="ts-show"><summary>${T('정답 보기', 'Show answers')}</summary>${answers(t)}</details>
</div><aside class="hk-side">
${hkBox(T('시험지 구성', 'What is on the test'), `<ol class="n">${t.sections.map((x) => { const q = x.title || SEC[x.type]; return `<li>${T(esc(q.ko), esc(q.en || q.ko))} <small>(${x.items.length})</small></li>`; }).join('')}</ol>`)}
${(t.points || []).length ? hkBox(T('나오는 문법', 'Grammar covered'), hkLinks(t.points.map((id) => [`/sentence/${id}.html`, esc(NAME.get(id) || id), T('설명', 'Review')]))) : ''}
${hkBox(T('다른 시험지', 'More tests'), hkLinks(testList().filter((x) => x.id !== t.id).slice(0, 5).map((x) => [x.u, T(esc(x.ko), esc(x.en)), T(`${x.n}문항`, `${x.n}`)])))}
${hkBookBox('particles-workbook', 'test_side')}
</aside></div>
<script type="application/json" id="cmDeck">${dk}</script>
` + end;
}

/* 목록 — 우리 시험지(docs/tests) + 레슨 키트 갈래 시험(lesson-kit/list.json, build-lesson-kit 가 만든다)을 급별로 */
const kitTests = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'lesson-kit/list.json'), 'utf8')).filter((x) => x.t === 'test'); } catch (e) { return []; } })();
export function testList() {
  return [
    ...tests.map((t) => ({ u: `/tests/${t.id}/`, t: 'test', id: t.id, ko: t.title.ko, en: t.title.en, tp: t.topic.ko, te: t.topic.en, l: t.level, n: count(t), p: t.points || [] })),
    ...kitTests.map((x) => ({ u: x.u, t: 'kit', id: x.id, ko: x.ko, en: x.en, tp: '레슨 키트 갈래', te: 'Lesson kit unit', l: x.l, n: 20, c: +x.id.replace('test-', '') })),
  ];
}
function hubPage() {
  const L = testList();
  const row = (x) => `<li><a href="${x.u}"><span class="tp">${T(esc(x.tp), esc(x.te))}</span><span><b>${T(esc(x.ko), esc(x.en))}</b></span><span class="c">${T(`${x.n}문항`, `${x.n} questions`)}</span></a></li>`;
  const lv = Object.keys(LV).filter((l) => L.some((x) => x.l === l));
  return head('Korean grammar tests — printable, with answer keys', 'Free printable Korean grammar tests for teachers and learners: beginner, intermediate and advanced, 20–40 questions each, answer key on the last page.', '/tests/') +
hkTop({ h1: T('시험지', 'Tests'), n: L.length, lead: T('수업 끝에 보는 문법 시험지예요. A4 1~2쪽이고 정답은 따로 인쇄해요. 화면에 크게 띄우는 「수업 모드」도 있어요. 문항은 모두 창작이에요.', 'Printable grammar tests for the end of a lesson: one or two A4 pages, answers printed separately, and a class mode for screen sharing. All questions are original.'),
  btns: [[L[0].u, T('첫 시험지 열기', 'Open the first test'), 1], ['/lesson-kit/', T('레슨 키트 보기', 'See lesson kits')]], fig: hkFig(L.filter((x) => x.t === 'test').slice(0, 2).map((x) => `test-${x.id}`)),
  nums: [[L.length, T('시험지', 'tests')], [L.reduce((q, x) => q + x.n, 0), T('창작 문항', 'original questions')], [T('4가지', '4 types'), T('고르기 · O/X · 빈칸 · 문장 만들기', 'choice, true or false, blanks, sentences')], [T('정답 따로', 'Answers'), T('학생용과 나눠 인쇄', 'on a separate page')]] }) +
`${lv.map((l) => `${hkH(T(LV[l][0], LV[l][1]), T(`${L.filter((x) => x.l === l).length}편`, `${L.filter((x) => x.l === l).length} tests`), '', l)}
${hkPapers(L.filter((x) => x.l === l).map((x) => ({ u: x.u, img: `${x.t}-${x.id}`, b: T(esc(x.ko), esc(x.en)), s: T(esc(x.tp), esc(x.te)), e: T(`${x.n}문항`, `${x.n} questions`) })))}`).join('\n')}
${hkH(T('이렇게 쓰세요', 'How to use them'))}
${hkSteps([[T('시험지 인쇄', 'Print the test'), T('A4 에 맞춰 두었어요. 온라인 수업이면 수업 모드로 띄우세요.', 'Laid out for A4. Teaching online? Open class mode.')], [T('10~15분 풀기', 'Give it 10–15 minutes'), T('고르기부터 문장 만들기까지 차례로 어려워져요.', 'It gets harder from choosing to writing sentences.')], [T('정답으로 맞추기', 'Mark it'), T('정답은 다른 장에 있어요. 틀린 문법은 설명 쪽으로 이어져요.', 'Answers are on another page, with links back to the grammar.')]])}
` + end;
}

/* ── 운영자용 PDF — 시험지 + 마지막 쪽 정답 한 파일. 파일 이름은 업무 형식 ── */
if (PDF) {
  const ids = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--out');
  const out = path.resolve(ROOT, opt('--out') || 'books-out/tests');
  fs.mkdirSync(out, { recursive: true });
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
  const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
  const http = await import('node:http');
  let cur = '';   // 진짜 주소로 열어야 Pretendard 가 확실히 들어간다(build-lesson-kit 과 같은 방법)
  const srv = http.createServer((q, r) => { if (q.url.startsWith('/__ts.html')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(cur); } const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.css') ? 'text/css' : f.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const base = `http://localhost:${srv.address().port}/`;
  const FACE = fs.readFileSync(path.join(ROOT, 'vendor/pretendard.css'), 'utf8').replace(/font-display:\s*optional/g, 'font-display: block').replace(/url\(\.\/pretendard\//g, 'url(/vendor/pretendard/');
  const browser = await chromium.launch();
  const made = [];
  for (const t of tests.filter((t) => !ids.length || ids.includes(t.id))) {
    const pg = await browser.newPage();
    cur = `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><style>${FACE}</style><style>${PAPER_CSS}</style></head><body style="margin:0">${paper(t)}${answers(t)}</body></html>`;
    await pg.goto(base + '__ts.html', { waitUntil: 'networkidle' }); await pg.evaluate(() => document.fonts.ready);
    await pg.emulateMedia({ media: 'print' });
    /* 빈 곳 없이(운영자 확정본 「1~2쪽을 빈 곳 없이」): 마지막 쪽이 덜 차면 문항 사이 간격(--gap)을 넓혀 쪽 끝까지 채운다.
       쪽 수가 늘지 않는 가장 큰 간격을 찾는다(쪽 높이 274mm = 297 - 위아래 여백 23mm, 문항이 쪽에 걸쳐 넘어가는 몫으로 4% 남김) */
    const fit = await pg.evaluate(() => {
      const el = document.querySelector('.ts-pg'), page = 274 * 96 / 25.4;
      const h = (g) => { el.style.setProperty('--gap', g + 'mm'); return el.getBoundingClientRect().height; };
      const pages = Math.ceil(h(1.5) / page), room = pages * page * 0.96;
      let lo = 1.5, hi = 6;
      for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (h(m) <= room) lo = m; else hi = m; }
      el.style.setProperty('--gap', lo.toFixed(2) + 'mm');
      return { pages, gap: +lo.toFixed(2) };
    });
    const file = `에브리코리안즈_시험지_${t.id}_${t.title.ko.replace(/[^0-9A-Za-z가-힣]/g, '')}_v${t.ver || '1.0'}_${day}.pdf`;
    await pg.pdf({ path: path.join(out, file), preferCSSPageSize: true, printBackground: true });
    await pg.close(); made.push(`${file}  (${fit.pages}쪽 + 정답 · 간격 ${fit.gap}mm)`);
  }
  await browser.close(); srv.close();
  console.log(`시험지 PDF ${made.length}개 → ${path.relative(ROOT, out)}/\n  ` + made.join('\n  '));
  process.exit(0);
}

/* ── 쪽 쓰기 · 검사 ── */
const outFiles = new Map();
for (const t of tests) outFiles.set(`tests/${t.id}/index.html`, testPage(t));
outFiles.set('tests/index.html', hubPage());
outFiles.set('tests/list.json', JSON.stringify(testList()) + '\n');
let diff = 0;
for (const [f, body] of outFiles) {
  const p = path.join(ROOT, f);
  if (CHECK) { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== body) { console.error(`${f} 가 자료와 다르다 — node tools/build-tests.mjs`); diff++; } continue; }
  fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body);
}
/* 자료에서 지운 시험지의 쪽이 남아 있으면 알린다(지우는 것은 사람이) */
const dirs = fs.existsSync(path.join(ROOT, 'tests')) ? fs.readdirSync(path.join(ROOT, 'tests')).filter((d) => fs.statSync(path.join(ROOT, 'tests', d)).isDirectory()) : [];
for (const d of dirs) if (!tests.some((t) => t.id === d)) { console.error(`tests/${d}/ 는 자료(docs/tests/${d}.json)가 없다`); if (CHECK) diff++; }
if (CHECK) { if (diff) process.exit(1); console.log(`시험지 검사 — 통과 (시험지 ${tests.length} · 레슨 키트 갈래 시험 ${kitTests.length})`); }
else console.log(`시험지 — ${tests.length}편 + 레슨 키트 갈래 시험 ${kitTests.length} → tests/ (학습지 목록에도 넣으려면 node tools/build-sheets.mjs)`);
