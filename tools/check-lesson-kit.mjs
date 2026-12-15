#!/usr/bin/env node
/* CI 검사 — ① docs/lesson-kit/*.json 모양(문항 수 · 정답 번호 · 예문 원본 번호) + /lesson-kit/ 쪽이 자료와 같은지(build-lesson-kit --check)
   ② 안티 결과 docs/lesson-kit/ag/batch-<N>.json(지시 docs/antigravity/antigravity-lesson-kit-task.md) —
      새로 쓰는 칸만 있는지 · 칸 수(고르기 5 · 문장 연결 4 · 말하기 10 · 역할극 2 · 낱말 12) · 정답이 보기 안에 있는지 ·
      빈칸 수 · 영어 섞임. 「정답이 하나뿐인지 · 자연스러운지」는 기계가 못 보니 Claude 가 검토 때 본다.
   node tools/check-lesson-kit.mjs [docs/lesson-kit/ag/batch-1.json …]   (파일을 안 주면 ag/ 의 묶음 전부) */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [path.join(ROOT, 'tools/build-lesson-kit.mjs'), '--check'], { stdio: 'inherit' });

/* 묶음 = 초급 문법을 sentences.js 차례대로 10개씩(견본이 있는 38-5 · 28-6 은 뺌). 이슈 본문과 같다 — 바꾸면 이슈도 고친다. */
const BATCHES = {
  1: ['23-1', '23-2', '23-3', '23-4', '23-5', '24-1', '24-2', '24-3', '24-4', '24-5'],
  2: ['24-6', '25-1', '25-2', '25-3', '26-1', '26-2', '26-3', '26-4', '26-5', '26-6'],
  3: ['26-7', '26-8', '26-9', '26-10', '26-11', '26-12', '26-13', '26-14', '26-15', '26-16'],
};
const KEYS = ['id', 'choose', 'connect', 'speak', 'roles', 'words', 'notes'];   // 안티가 쓰는 칸 — 뜻 · 모양 · 예문 · 조심 · 짝은 Claude 가 넣는다
const N = { choose: 5, connect: 4, speak: 10, roles: 2, words: 12, blanks: [4, 6] };
const LATIN_OK = /\b(TV|KTX|PC|SNS)\b/g;   // 한국 사람이 실제로 쓰는 로마자 낱말만
const BLANK = /_{3,}/g;
const SPEAKER = /(^|\s)[AB]:/g;            // 대화 문항의 「A: … B: …」 말하는 사람 표시(견본 38-5 와 같은 꼴)
const hasLatin = (s) => /[A-Za-z]/.test(String(s).replace(LATIN_OK, '').replace(SPEAKER, ' '));

const AG = path.join(ROOT, 'docs/lesson-kit/ag');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const files = args.length ? args.map((f) => path.resolve(f))
  : fs.existsSync(AG) ? fs.readdirSync(AG).filter((f) => /^batch-\d+\.json$/.test(f)).sort().map((f) => path.join(AG, f)) : [];

const bad = [];
let kitsSeen = 0;
for (const file of files) {
  const name = path.relative(ROOT, file);
  let j;
  try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { bad.push(`${name}: JSON 이 깨졌다 — ${e.message}`); continue; }
  const want = BATCHES[j.batch];
  if (!want) { bad.push(`${name}: batch 는 ${Object.keys(BATCHES).join(' · ')} 중 하나`); continue; }
  if (path.basename(file) !== `batch-${j.batch}.json`) bad.push(`${name}: 파일 이름은 batch-${j.batch}.json`);
  const kits = Array.isArray(j.kits) ? j.kits : [];
  const got = kits.map((k) => k.id);
  const missing = want.filter((id) => !got.includes(id)), extra = got.filter((id) => !want.includes(id));
  if (missing.length) bad.push(`${name}: 빠진 문법 ${missing.join(' · ')}`);
  if (extra.length) bad.push(`${name}: 이 묶음이 아닌 문법 ${extra.join(' · ')}`);
  if (new Set(got).size !== got.length) bad.push(`${name}: 같은 id 가 두 번`);

  for (const k of kits) {
    kitsSeen++;
    const at = `${name} ${k.id}`;
    const ko = (where, s) => { if (typeof s !== 'string' || !s.trim()) bad.push(`${at} ${where}: 비었다`); else if (hasLatin(s)) bad.push(`${at} ${where}: 영어(로마자)가 섞였다 — 「${s}」`); };
    const odd = Object.keys(k).filter((x) => !KEYS.includes(x));
    if (odd.length) bad.push(`${at}: 안티가 쓰지 않는 칸 ${odd.join(' · ')} — 쓰는 칸은 ${KEYS.join(' · ')}`);

    // 고르기 5 — 보기 4개 · 정답 번호 0~3 · 같은 보기 없음 · 빈칸 하나(「…문장을 고르세요.」만 빈칸 없음) · 정답 자리가 한쪽으로만 몰리지 않게
    const ch = Array.isArray(k.choose) ? k.choose : [];
    if (ch.length !== N.choose) bad.push(`${at}: choose ${N.choose}개(지금 ${ch.length})`);
    for (const [i, q] of ch.entries()) {
      const w = `choose[${i}]`;
      ko(`${w}.q`, q.q);
      if (!Array.isArray(q.opts) || q.opts.length !== 4) { bad.push(`${at} ${w}: opts 4개`); continue; }
      q.opts.forEach((o, n) => ko(`${w}.opts[${n}]`, o));
      if (!Number.isInteger(q.a) || q.a < 0 || q.a > 3) bad.push(`${at} ${w}: a 는 정답 보기 번호 0~3`);
      if (new Set(q.opts.map((o) => String(o).replace(/\s+/g, ''))).size !== 4) bad.push(`${at} ${w}: 같은 보기가 둘`);
      const nb = (String(q.q).match(BLANK) || []).length;
      const whole = /고르세요\.?$/.test(String(q.q).trim());
      if (whole ? nb !== 0 : nb !== 1) bad.push(`${at} ${w}: 빈칸(________)은 하나 — 「맞는 문장을 고르세요.」 문항만 빈칸 없이`);
    }
    if (ch.length === N.choose && new Set(ch.map((q) => q.a)).size < 3) bad.push(`${at}: 고르기 정답 자리가 ${[...new Set(ch.map((q) => q.a + 1))].join(' · ')}번뿐 — 세 자리 이상으로 섞기`);

    // 문장 연결 — hint · 보기 하나 · 문항 4
    const c = k.connect || {};
    ko('connect.hint.ko', c.hint?.ko);
    if (!c.hint?.en) bad.push(`${at} connect.hint.en: 비었다`);
    for (const [w, x] of [['connect.example', c.example], ...(Array.isArray(c.items) ? c.items : []).map((x, i) => [`connect.items[${i}]`, x])]) {
      if (!x) { bad.push(`${at} ${w}: 비었다`); continue; }
      ko(`${w}.a`, x.a); ko(`${w}.b`, x.b); ko(`${w}.ans`, x.ans);
      if (BLANK.test(String(x.ans))) bad.push(`${at} ${w}.ans: 정답에 빈칸`);
      BLANK.lastIndex = 0;
    }
    if (!Array.isArray(c.items) || c.items.length !== N.connect) bad.push(`${at}: connect.items ${N.connect}개`);

    // 말하기 10 — 질문(물음표) · 겹치지 않게
    const sp = Array.isArray(k.speak) ? k.speak : [];
    if (sp.length !== N.speak) bad.push(`${at}: speak ${N.speak}개(지금 ${sp.length})`);
    sp.forEach((s, i) => { ko(`speak[${i}]`, s); if (!/\?$/.test(String(s).trim())) bad.push(`${at} speak[${i}]: 질문은 「?」로 끝`); });
    if (new Set(sp).size !== sp.length) bad.push(`${at}: 같은 말하기 질문이 둘`);

    // 역할극 2 — title(ko · en) · a · b
    const ro = Array.isArray(k.roles) ? k.roles : [];
    if (ro.length !== N.roles) bad.push(`${at}: roles ${N.roles}개`);
    ro.forEach((r, i) => { ko(`roles[${i}].title.ko`, r.title?.ko); if (!r.title?.en) bad.push(`${at} roles[${i}].title.en: 비었다`); ko(`roles[${i}].a`, r.a); ko(`roles[${i}].b`, r.b); });

    // 낱말 12 — ko · en, 그중 4~6개는 빈칸 문장(ex 에 ___ 하나 · ans)
    const wd = Array.isArray(k.words) ? k.words : [];
    if (wd.length !== N.words) bad.push(`${at}: words ${N.words}개(지금 ${wd.length})`);
    wd.forEach((w, i) => {
      ko(`words[${i}].ko`, w.ko);
      if (!w.en) bad.push(`${at} words[${i}].en: 비었다`);
      if (w.ex != null || w.ans != null) {
        ko(`words[${i}].ex`, w.ex); ko(`words[${i}].ans`, w.ans);
        if ((String(w.ex).match(BLANK) || []).length !== 1) bad.push(`${at} words[${i}].ex: 빈칸(___)은 하나`);
      }
    });
    if (new Set(wd.map((w) => w.ko)).size !== wd.length) bad.push(`${at}: 같은 낱말이 둘`);
    const nb = wd.filter((w) => w.ex).length;
    if (nb < N.blanks[0] || nb > N.blanks[1]) bad.push(`${at}: 빈칸 낱말 ${N.blanks[0]}~${N.blanks[1]}개(지금 ${nb})`);

    if (k.notes != null && (!Array.isArray(k.notes) || k.notes.some((x) => typeof x !== 'string'))) bad.push(`${at}: notes 는 글 목록`);
  }
}
if (bad.length) { console.error('레슨 키트 안티 결과에 문제가 있다:\n  - ' + bad.join('\n  - ')); process.exit(1); }
if (files.length) console.log(`레슨 키트 안티 결과 ${files.length}묶음 · 문법 ${kitsSeen}개 이상 없음`);
