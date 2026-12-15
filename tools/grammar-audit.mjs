#!/usr/bin/env node
/* 문법 290개 자료 점검표(2026-12-15 「문법 깎기」) — 문법마다 어느 칸이 비었는지 · 색칠이 안 되는 문장 · 어색한 말투 · 문법 사이 같은 문장.
   CI 검사가 아니라 보고서다(고칠 것을 고르는 데 쓴다). 연습 문장의 말투 규칙은 check-grammar-sentences 가 CI 로 지킨다.
   node tools/grammar-audit.mjs                요약
   node tools/grammar-audit.mjs --table        문법별 표(마크다운)
   node tools/grammar-audit.mjs --empty topik  그 칸이 빈 문법 id 목록(topik · usage · pairs · mark) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const [s, d, u, w, gp, tp, en, gm] = await Promise.all(['sentences.js', 'grammar-drill.js', 'grammar-usage.js', 'grammar-words.js', 'grammar-pairs.js', 'grammar-topik.js', 'grammar-en.js', 'grammar-mark.js'].map(imp));
const GS = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/grammar-sentences.json'), 'utf8'));
const P = s.SB_CATS.flatMap((c) => c.points);
const AWK = [[/기로 하지요|기로 하는데요/, '-기로 하지요'], [/데 걸리(?:지요|나요|는데요)/, '데 걸리(시간 없음)'], [/하였(?:습니다|어요)\.$/, '-하였습니다(초급에 딱딱함)']];
const rows = [], all = new Map(), awk = [];
for (const p of P) {
  const more = s.SB_MORE[p.id] || [], re = gm.grammarMarkRe(p.name), E = en.GRAMMAR_EN[p.id] || {};
  const gs = GS[p.id] || [];
  const dl = (p.dlg || []).map((l) => String(l).replace(/^\s*[AB]\s*:\s*/, ''));
  const sents = [p.ex, more[3], ...dl, ...gs.map((x) => x.ko)].map((x) => String(x || '').trim()).filter(Boolean);
  let nomark = 0;
  for (const ko of sents) {
    if (!all.has(ko)) all.set(ko, new Set()); all.get(ko).add(p.id);
    if (re) { re.lastIndex = 0; if (![...ko.matchAll(re)].some((m) => m[0])) nomark++; }
    for (const [rx, why] of AWK) if (rx.test(ko) && !(p.lv === 'advanced' && /하였/.test(why))) awk.push(`${p.id} ${p.name} — ${why}: ${ko}`);
  }
  const has = {
    en: !!E.desc, form: !!more[0], care: !!more[2], ex2: !!more[3], dlg: !!(p.dlg || []).length, practice: gs.length >= 9,
    usage: !!(u.GRAMMAR_USAGE[p.id] || []).length, drill: !!(d.GRAMMAR_DRILL[p.id]?.x || []).length,
    pairs: gp.GRAMMAR_PAIRS.some((x) => x.a === p.id || x.b === p.id), words: !!(w.GRAMMAR_WORDS[p.id] || []).length,
    topik: !!(tp.GRAMMAR_TOPIK[p.id] || []).length, mark: !!re,
  };
  rows.push({ p, has, nomark, empty: Object.keys(has).filter((k) => !has[k]) });
}
const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null);
if (arg('--empty')) { console.log(rows.filter((r) => r.empty.includes(arg('--empty'))).map((r) => `${r.p.id}\t${r.p.lv}\t${r.p.name}`).join('\n')); process.exit(0); }
if (process.argv.includes('--table')) {
  console.log('| id | 단계 | 문법 | 빈 칸 수 | 빈 칸 | 색칠 안 된 문장 |\n|---|---|---|---|---|---|');
  for (const r of rows) console.log(`| ${r.p.id} | ${r.p.lv} | ${r.p.name} | ${r.empty.length} | ${r.empty.join(' · ')} | ${r.nomark} |`);
  process.exit(0);
}
const keys = Object.keys(rows[0].has);
console.log(`문법 ${rows.length}개 — 칸별로 빈 문법 수(초 · 중 · 고)`);
for (const k of keys) {
  const e = rows.filter((r) => !r.has[k]);
  if (e.length) console.log(`  ${k.padEnd(9)} ${String(e.length).padStart(3)}  (${['beginner', 'intermediate', 'advanced'].map((lv) => e.filter((r) => r.p.lv === lv).length).join(' · ')})`);
}
const hist = {}; for (const r of rows) hist[r.empty.length] = (hist[r.empty.length] || 0) + 1;
console.log('빈 칸 수별 문법 수', hist);
console.log(`색칠이 안 되는 문장 ${rows.reduce((a, r) => a + r.nomark, 0)}개(${rows.filter((r) => r.nomark).length}개 문법)`);
const dups = [...all].filter(([, ids]) => ids.size > 1);
console.log(`다른 문법 사이 같은 문장 ${dups.length}개${dups.length ? ': ' + dups.map(([k, ids]) => `${k}(${[...ids].join(', ')})`).join(' / ') : ''}`);
console.log(`어색한 말투 ${awk.length}곳${awk.length ? '\n  ' + awk.slice(0, 20).join('\n  ') : ''}`);
