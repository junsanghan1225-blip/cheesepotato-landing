#!/usr/bin/env node
/* 문법 「짚을 점」 — docs/grammar-points.json(안티 · Claude 검토) → grammar-points.js (생성물, 손으로 고치지 말 것).
   운영자 2026-12-21 「문법마다 성격이 다른데 다 때우는 느낌 — 학습 포인트를 개별로 인식하고 세분화」: 문법마다 2~4개의 점
   (모양 · 뜻 · 제약 · 차이 · 쓰는 때 · 짜임)과 맞는/틀린 예 · 확인 문제. 수업 모드가 ① 뜻 다음에 점마다 한 장씩 그린다.
   node tools/build-grammar-points.mjs          ← 만들기
   node tools/build-grammar-points.mjs --check  ← 자료 검사 + 생성물이 원본과 같은지 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/grammar-points.json'), 'utf8'));
const LIST = JSON.parse(fs.readFileSync(path.join(ROOT, 'worksheet/list.json'), 'utf8'));
const IDS = new Set(LIST.map((x) => x.id));
/* --todo N — 안티 N묶음: 아직 점이 없는 문법을 목록 차례대로 20개씩(id · 급 · 이름 · 설명) */
const ti = process.argv.indexOf('--todo');
if (ti > 0) {
  /* 묶음은 목록 차례로 고정(앞 묶음을 채워도 뒤 묶음 번호가 밀리지 않게) — 이미 점이 있는 문법만 뺀다 */
  const n = Number(process.argv[ti + 1]) || 1, todo = LIST.filter((x) => !D[x.id]);
  for (const x of LIST.slice((n - 1) * 20, n * 20).filter((x) => !D[x.id])) console.log(`${x.id}\t${x.l}\t${x.n}\t${x.c}`);
  console.log(`(${n}묶음 · 전체 ${Math.ceil(LIST.length / 20)}묶음 · 남은 문법 ${todo.length}개)`);
  process.exit(0);
}
const KIND = new Set(['particle', 'connector', 'ending', 'aux', 'expression']);
const K = new Set(['form', 'meaning', 'limit', 'contrast', 'use', 'structure']);
const bad = [], out = {};
let np = 0;
for (const [id, g] of Object.entries(D)) {
  if (id.startsWith('_')) continue;
  const at = `grammar-points ${id}`;
  if (!IDS.has(id)) { bad.push(`${at}: 없는 문법 id`); continue; }
  if (!KIND.has(g.kind)) bad.push(`${at}: kind 는 ${[...KIND].join(' · ')}`);
  if (!Array.isArray(g.points) || g.points.length < 2 || g.points.length > 4) bad.push(`${at}: points 는 2~4개`);
  out[id] = { kind: g.kind, points: (g.points || []).map((pt, i) => {
    const pa = `${at} 점 ${i + 1}`;
    if (!K.has(pt.k)) bad.push(`${pa}: k 는 ${[...K].join(' · ')}`);
    if (!String(pt.ko || '').trim() || !String(pt.en || '').trim()) bad.push(`${pa}: ko · en 둘 다`);
    if (!Array.isArray(pt.ex) || !pt.ex.length || pt.ex.some((e) => !Array.isArray(e) || !String(e[0] || '').trim() || !['o', 'x'].includes(e[2]))) bad.push(`${pa}: ex 는 [[한국어, 영어, "o"|"x"]] 하나 이상`);
    if (pt.k === 'limit' && !pt.ex?.some((e) => e[2] === 'x')) bad.push(`${pa}: 제약(limit)은 틀린 예(x) 하나는 있어야`);
    if (!Array.isArray(pt.q) || !pt.q.length || pt.q.some((q) => !String(q.q || '').trim() || !Array.isArray(q.c) || q.c.length < 2 || q.c.length > 3 || !q.c.includes(q.a) || new Set(q.c).size !== q.c.length)) bad.push(`${pa}: q 는 [{q, c(보기 2~3, 겹침 없음), a(보기 중 하나), why}] 하나 이상`);
    np++;
    return { k: pt.k, ko: pt.ko.trim(), en: pt.en.trim(), ex: pt.ex.map((e) => [e[0].trim(), String(e[1] || '').trim(), e[2]]), q: pt.q.map((q) => ({ q: q.q.trim(), c: [...q.c].sort() /* 자료는 정답이 늘 첫 번째라 답이 보였다 → 가나다순 */, a: q.a, why: String(q.why || '').trim() })) };
  }) };
}
const js = `/* 문법 「짚을 점」 — 생성물. 손으로 고치지 말 것.
 *   원본 docs/grammar-points.json → node tools/build-grammar-points.mjs. 문법 ${Object.keys(out).length}개 · 점 ${np}개. */
export const GRAMMAR_POINTS = ${JSON.stringify(out)};
`;
if (bad.length) { console.error('문법 짚을 점에 문제가 있다:\n  - ' + bad.join('\n  - ')); process.exit(1); }
const file = path.join(ROOT, 'grammar-points.js');
if (CHECK) {
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== js) { console.error('grammar-points.js 가 원본과 다르다 — node tools/build-grammar-points.mjs'); process.exit(1); }
  console.log(`문법 짚을 점 — 문법 ${Object.keys(out).length}개 · 점 ${np}개 (맞음)`);
} else {
  fs.writeFileSync(file, js);
  console.log(`문법 짚을 점 — 문법 ${Object.keys(out).length}개 · 점 ${np}개 → grammar-points.js`);
}
