#!/usr/bin/env node
/* 한국어 연결 어미 워크북의 책 틀(docs/books/connectives-workbook.json)을 만든다 — 운영자 2026-12-02
   「접속사 워크북도 우리 가진 내용 바탕으로 · 고 거나 지만 이런 거」 「조사 워크북 툴로 색깔만 다르게」.
   조사 워크북(docs/books/particles-workbook.json)의 판형 · 지은이 · 쪽 모양을 그대로 쓰고, 내용만 사이트 자료에서 가져온다:
     단원 = sentences.js(이름 · 뜻) · grammar-en.js(영어 뜻 · 모양 · 주의) · docs/grammar-sentences.json(문장 30개씩)
     헷갈리는 연결 어미 가르기 = grammar-pairs.js(뜻 차이 · 예 · 퀴즈)
   node tools/build-connectives-book.mjs  →  node tools/build-book.mjs connectives-workbook [--digital|--review] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const { SB_CATS } = await imp('sentences.js');
const { GRAMMAR_EN } = await imp('grammar-en.js');
const { GRAMMAR_PAIRS } = await imp('grammar-pairs.js');
const { grammarMarkRe } = await imp('grammar-mark.js');
const PTS = Object.fromEntries(SB_CATS.flatMap((c) => c.points).map((p) => [p.id, p]));
const SENT = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/grammar-sentences.json'), 'utf8'));

const PART_UNITS = [
  { en: 'Listing & contrast', ko: '나열 · 대조', ids: ['27-1', '27-2', '27-3', '27-4'] },
  { en: 'Reasons & conditions', ko: '이유 · 조건', ids: ['32-1', '32-2', '39-1', '39-2', '39-3'] },
  { en: 'Time & order', ko: '시간 · 순서', ids: ['28-3', '28-4', '28-6', '28-8', '60-2'] },
  { en: 'Purpose & background', ko: '목적 · 배경', ids: ['38-1', '38-2', '37-1'] },
];
/* 빈칸으로 만들 꼴 — grammar-mark.js 가 못 잡는 것(앞머리가 받침 따라 바뀌는 「-고 · -아/어서 · -(으)면 · -아/어도 · -는데」)만 따로.
   「끓여서」처럼 줄어든 꼴(끓이+어서)은 빈칸 앞이 낱말 줄기가 아니게 돼서 뺀다 — 아서 · 어서 · 아도 · 어도만. */
const OWN = {
  '27-1': /(?<=[가-힣])고(?=[\s,])(?!\s*(있|싶|나서))/g,
  '27-4': /(?<=[가-힣])(는데|은데)(?=[\s,])/g, '37-1': /(?<=[가-힣])(는데|은데)(?=[\s,])/g,
  '32-1': /(?<=[가-힣])(아서|어서)(?=[\s,])/g, '28-4': /(?<=[가-힣])(아서|어서)(?=[\s,])/g,
  '39-1': /(?<=[가-힣])(으면|면)(?=[\s,])/g, '39-3': /(?<=[가-힣])(아도|어도)(?=[\s,])/g,
};
const reOf = (id) => OWN[id] || (() => { const r = grammarMarkRe(PTS[id].name); return r && new RegExp(r.source, r.flags.includes('g') ? r.flags : r.flags + 'g'); })();
/* 「-하다」 낱말의 「해서 · 해도」(피곤해서 · 공부해도)는 줄어든 꼴이라 빈칸을 낱말 통째로 두고 기본형을 준다 — 이유 · 순서 · 양보 단원에 문장이 너무 적어지지 않게 */
const HAE = { '32-1': '서', '28-4': '서', '39-3': '도' };
function blank(id, ko) {
  const ms = [...ko.matchAll(reOf(id))];
  if (ms.length === 0 && HAE[id]) {
    const hs = [...ko.matchAll(new RegExp(`(?<=^|\\s)([가-힣]+)해${HAE[id]}(?=[\\s,])`, 'g'))];
    if (hs.length === 1) { const h = hs[0]; return { q: `${ko.slice(0, h.index)}___ (${h[1]}하다)${ko.slice(h.index + h[0].length)}`, a: h[0] }; }
  }
  if (ms.length !== 1) return null;
  const m = ms[0], a = m[0].replace(/\s+(가|오)$/, '');   // 「-(으)러 가다」는 「러」만 빈칸
  return { q: ko.slice(0, m.index) + '___' + ko.slice(m.index + a.length), a: a.replace(/\s+/g, ' ') };
}
/* 받침 · 모음에 따라 꼴이 둘인 어미 — 반대 꼴은 틀린 문장(고치기 문제): 좋어서 ✗ · 있면 ✗ · 좋는데 ✗ */
const SWAP = { '32-1': { 아서: '어서', 어서: '아서' }, '28-4': { 아서: '어서', 어서: '아서' }, '39-3': { 아도: '어도', 어도: '아도' }, '39-1': { 으면: '면' }, '27-4': { 은데: '는데' }, '37-1': { 은데: '는데' } };
function wrong(id, ko) {
  const b = blank(id, ko); if (!b) return null;
  const bad = SWAP[id]?.[b.a]; if (!bad) return null;
  const at = b.q.indexOf('___');
  return { q: `고치기: ${b.q.slice(0, at)}${bad}${b.q.slice(at + 3)} →`, a: b.q.slice(0, at) + b.a + b.q.slice(at + 3) };
}
const stripQ = (s) => String(s || '').replace(/[「」]/g, '');
const short = (name) => name.replace(/^(A\/V|A|V)-/, '-').replace(/\s*[①②③]/g, '');   // 「A/V-지만」 → 「-지만」 (문항 힌트 · 보기용)

const used = {};
function unit(id) {
  const p = PTS[id], en = GRAMMAR_EN[id] || {}, S = SENT[id];
  const u = (used[id] = new Set());
  const take = (lv, n, ok = () => true) => { const out = []; for (let i = 0; i < S.length && out.length < n; i++) { const s = S[i]; if (s.lv === lv && !u.has(i) && ok(s)) { u.add(i); out.push(s); } } return out; };
  /* 입다 · 신다 · 쓰다(모자) 뒤 순서는 「-고」가 자연스럽다(신발을 신고 나가요) — 사이트 문장 중 「신어서 · 입어서」는 책에 넣지 않는다 */
  const odd = (s) => id === '28-4' && /(입어서|신어서|쓰고서)/.test(s.ko);
  S.forEach((s, i) => odd(s) && u.add(i));   // 예문 · 말하기 · 종합 연습 어디에도 안 쓰게 미리 「쓴 것」으로
  const okB = (s) => blank(id, s.ko);
  const ex = [...take(1, 3), ...take(2, 2), ...take(3, 1)];
  const fixes = (SWAP[id] ? [...take(1, 2, (s) => wrong(id, s.ko)), ...take(2, 2, (s) => wrong(id, s.ko))] : []).map((s) => wrong(id, s.ko));
  const fill = [...take(1, 4, okB), ...take(2, 4, okB), ...take(3, 2, okB)];
  const tr = take(1, 2); tr.push(...take(2, 3 - tr.length)); tr.push(...take(3, 3 - tr.length));
  const h = short(p.name);
  const sections = [
    { type: 'text', title: { en: 'Meaning', ko: '뜻' }, text: `${stripQ(en.desc)}\n${p.desc}` },
    { type: 'text', title: { en: 'Form', ko: '모양' }, text: stripQ(en.form) },
    { type: 'table', title: { en: 'Examples', ko: '예문' }, cols: ['Ending · 어미', 'Example · 예', 'English'], rows: ex.map((s) => [(blank(id, s.ko) || { a: h }).a, s.ko, s.en]) },
    { type: 'text', title: { en: 'Watch out', ko: '조심할 것' }, text: stripQ(en.care) },
    { type: 'practice', title: { en: `Fill in the ending · ${h}`, ko: '어미 채우기' }, items: fill.map((s) => { const b = blank(id, s.ko); return { q: `${b.q}  (${s.en})`, a: b.a }; }) },
    ...(fixes.length ? [{ type: 'practice', title: { en: 'Fix the mistake', ko: '틀린 곳 고치기' }, hint: 'Each sentence has one wrong ending. Write the correct sentence.', items: fixes }] : []),
    { type: 'practice', title: { en: 'Say it in Korean', ko: '한국어로 말하기' }, hint: 'Model answers are in the Answer Key.', items: tr.map((s) => ({ q: s.en, a: s.ko })) },
    { type: 'practice', title: { en: 'Your turn', ko: '내 문장 쓰기' }, hint: 'Join two true things about your own life with this ending. Say each one aloud.', items: [{ q: `Write about your day, using ${h}. →`, a: '(Your own sentence · 내 문장)' }, { q: `Write about a friend or your family, using ${h}. →`, a: '(Your own sentence · 내 문장)' }] },
  ];
  return { id: `cn-${id}`, title: { en: p.name, ko: p.name }, sub: { en: stripQ(en.desc).split(/(?<=\.)\s/)[0], ko: p.desc.split(/(?<=[.다요])\s/)[0] }, sections };
}

/* 헷갈리는 연결 어미 — grammar-pairs.js 에서 이 책 단원끼리(또는 한쪽이 이 책 단원인) 짝 */
const ALL = PART_UNITS.flatMap((x) => x.ids);
const pairs = GRAMMAR_PAIRS.filter((x) => ALL.includes(x.a) || ALL.includes(x.b));
const contrast = (c) => ({ id: `cc-${c.id}`, title: { en: c.title.en, ko: c.title.ko }, sub: { en: c.gist.en, ko: c.gist.ko }, sections: [
  { type: 'text', title: { en: 'The difference', ko: '차이' }, text: `${c.gist.en}\n${c.gist.ko}` },
  { type: 'table', title: { en: 'Side by side', ko: '나란히 보기' }, cols: ['Point · 요점', '설명'], rows: c.diff.map((d) => [d.en, d.ko]) },
  { type: 'table', title: { en: 'Examples', ko: '예문' }, cols: ['Ending · 어미', 'Example · 예'], rows: [[short(PTS[c.a]?.name || c.title.ko.split(' vs ')[0]), c.ex.a], [short(PTS[c.b]?.name || c.title.ko.split(' vs ')[1]), c.ex.b]] },
  { type: 'practice', title: { en: 'Choose the ending', ko: '어미 고르기' }, items: c.quiz.map((x) => ({ q: x.q, a: `${x.ok} — ${x.why}` })) },
] });

/* 부마다 미니 테스트(고르기) · 종합 연습(채우기) — 단원에서 안 쓴 문장으로. 보기는 그 부의 어미 이름 넷. */
const left = (id, n) => { const S = SENT[id], u = used[id], out = []; for (let i = S.length - 1; i >= 0 && out.length < n; i--) if (!u.has(i) && blank(id, S[i].ko)) { u.add(i); out.push(S[i]); } return out; };
const optsFor = (id, ids, k) => { const others = ids.filter((x) => x !== id); const pick = others.slice(k % others.length).concat(others.slice(0, k % others.length)).slice(0, 3); const o = [id, ...pick]; const r = k % o.length; return [...o.slice(o.length - r), ...o.slice(0, o.length - r)]; };
const choose = (ids, per, startK = 0) => { let k = startK; const items = []; for (const id of ids) for (const s of left(id, per)) { const o = optsFor(id, ids, k++); items.push({ q: blank(id, s.ko).q, en: s.en, opts: o.map((x) => short(PTS[x].name).replace(/\s*\((이유|순서)\)/, (m) => (o.filter((y) => /아\/어서/.test(PTS[y].name)).length > 1 ? m : ''))), answer: o.indexOf(id) + 1 }); } return items; };
const review = (pt, i) => ({ id: `rv-${i}`, title: { en: `Review test ${i}`, ko: `종합 연습 ${i}` }, sub: { en: `Mixed practice: the endings of “${pt.en}”.`, ko: '방금 배운 어미 섞어서 풀기' }, sections: [
  { type: 'practice', title: { en: `Fill in the ending · ${pt.ids.map((x) => short(PTS[x].name)).join(' · ')}`, ko: '어미 채우기' }, items: pt.ids.flatMap((id) => left(id, 2).map((s) => ({ q: `${blank(id, s.ko).q}  (${s.en})`, a: blank(id, s.ko).a }))) },
] });
const mini = (pt, i) => { const items = choose(pt.ids, pt.ids.length > 4 ? 2 : 3, i); return { id: `mt-${i}`, title: { en: `Mini test · Part ${i}: ${pt.en}`, ko: `${i}부 미니 테스트 · ${pt.ko}` }, sub: { en: 'Which ending fits the sentence?', ko: '문장에 맞는 어미는?' }, sections: [
  { type: 'pchoose', title: { en: 'Choose the ending', ko: '알맞은 어미 고르기' }, hint: 'Read the English line: it tells you which meaning the sentence needs.', items },
  { type: 'text', title: { en: 'Score it', ko: '점수 매기기' }, text: `Score: ____ / ${items.length}\n점수: ____ / ${items.length}` },
] }; };

const GUIDE = { id: 'cn-guide', title: { en: 'How to study connecting endings', ko: '연결 어미, 이렇게 공부하세요' }, sub: { en: 'How endings join two sentences, a five-step loop and a review schedule.', ko: '두 문장을 잇는 법 · 다섯 단계 · 복습 때' }, sections: [
  { type: 'text', title: { en: 'What a connecting ending does', ko: '연결 어미가 하는 일' }, text: 'English joins two sentences with a separate word: and, but, because, if. Korean puts the joining meaning on the end of the first verb or adjective: 먹다 + -고 → 먹고. So you never learn the ending alone — always as a small sentence: 밥을 먹고 자요.\n영어는 and · but · because 같은 낱말로 두 문장을 잇지만, 한국어는 앞 문장 동사 · 형용사의 끝에 어미를 붙여 잇습니다(먹다 → 먹고). 그래서 어미만 외우지 말고 늘 짧은 문장으로 익히세요.' },
  { type: 'table', title: { en: 'Three ways an ending attaches', ko: '어미가 붙는 세 가지 모양' }, cols: ['Type · 모양', 'Rule · 규칙', 'Example · 예'], rows: [
    ['-고 · -거나 · -지만 · -자마자', 'Add to every stem as it is · 줄기에 그대로', '먹고 · 가고 / 먹지만 · 가지만'],
    ['-(으)면 · -(으)니까 · -(으)려고', '으 after a final consonant · 받침이 있으면 「으」', '먹으면 · 가면 / 먹으니까 · 가니까'],
    ['-아/어서 · -아/어도', '아 after ㅏ/ㅗ, 어 after others, 하 → 해 · ㅏ ㅗ 뒤는 「아」, 나머지는 「어」', '좋아서 · 먹어서 · 공부해서'],
  ] },
  { type: 'flow', title: { en: 'The five-step loop · about 20 minutes a unit', ko: '한 단원 다섯 단계 · 약 20분' }, steps: [
    { ko: '① 소리 내어 읽기 — 예문 6개', en: 'Read the six examples aloud', blank: false },
    { ko: '② 가리고 떠올리기 — 영어를 보고 한국어로', en: 'Cover the Korean, say it from the English', blank: false },
    { ko: '③ 채우기 · 고치기 — 연필로', en: 'Do the fill-in and fix-the-mistake sets', blank: true },
    { ko: '④ 내 문장 쓰기 — 내 이야기 2문장', en: 'Join two true things about your own life', blank: true },
    { ko: '⑤ 정답 확인 — 틀린 것에 표시', en: 'Check the key and mark every miss', blank: false },
  ] },
  { type: 'table', title: { en: 'Spaced review · when to come back', ko: '다시 보는 때' }, cols: ['When · 언제', 'What · 무엇을', 'Time · 시간'], rows: [
    ['Next day · 다음 날', 'Redo only the questions you missed', '5 min'],
    ['Day 3 · 3일 뒤', 'Cover the Korean in the example table and say all six aloud', '5 min'],
    ['Day 7 · 7일 뒤', 'Do the review test for that part', '10 min'],
    ['Day 21 · 3주 뒤', 'Redo the matching “Choose the right ending” unit', '10 min'],
  ] },
  { type: 'text', title: { en: 'More practice online', ko: '사이트에서 더 연습' }, text: 'Each ending has more practice sentences, free, at everykoreans.com under Learn → Grammar. Use it for the next-day review.\neverykoreans.com 의 「배우기 → 문법」에서 어미마다 연습 문장을 더 풀 수 있어요(무료). 다음 날 복습에 쓰세요.' },
] };

const inline = { [GUIDE.id]: GUIDE }, blocks = {};
GUIDE.sections.forEach((s, i) => { blocks[`${GUIDE.id}:${i + 1}`] = i === 0 ? 'tip' : 'ref'; });
const parts = [{ title: { en: 'Start here', ko: '시작하기' }, units: [GUIDE.id] }];
const unitsOf = PART_UNITS.map((pt) => pt.ids.map((id) => { const u = unit(id); inline[u.id] = u; blocks[`${u.id}:1`] = 'ref'; blocks[`${u.id}:2`] = 'tip'; blocks[`${u.id}:3`] = 'ref'; blocks[`${u.id}:4`] = 'warn'; return u.id; }));
PART_UNITS.forEach((pt, i) => {   // 단원을 다 만든 뒤에 남은 문장으로 종합 연습 · 미니 테스트
  /* 미니 테스트 번호 = 책의 부 번호(1부는 「시작하기」) */
  const rv = review(pt, i + 1), mt = mini(pt, i + 2); inline[rv.id] = rv; inline[mt.id] = mt;
  parts.push({ title: { en: pt.en, ko: pt.ko }, units: [...unitsOf[i], rv.id, mt.id] });
});
parts.push({ title: { en: 'Choose the right ending', ko: '헷갈리는 어미 가르기' }, units: pairs.map((c) => { const u = contrast(c); inline[u.id] = u; blocks[`${u.id}:1`] = 'ref'; blocks[`${u.id}:2`] = 'warn'; blocks[`${u.id}:3`] = 'ref'; return u.id; }) });
const fin = { id: 'fin-1', title: { en: `Final test · all ${ALL.length} endings`, ko: `최종 연습 · 어미 ${ALL.length}개 시험` }, sub: { en: 'Questions that mix every ending in the book.', ko: '책의 모든 어미를 섞은 문항' }, sections: [] };
const finItems = PART_UNITS.flatMap((pt, i) => choose(pt.ids, 1, i + 7));
fin.sections.push({ type: 'pchoose', title: { en: 'Choose the ending', ko: '알맞은 어미 고르기' }, items: finItems }, { type: 'text', title: { en: 'Score it', ko: '점수 매기기' }, text: `Score: ____ / ${finItems.length}\n점수: ____ / ${finItems.length}` });
inline[fin.id] = fin;
parts.push({ title: { en: 'Final practice', ko: '최종 연습' }, units: [fin.id] });
const lookalike = {};
for (const c of pairs) for (const g of [c.a, c.b]) if (ALL.includes(g) && !lookalike[`cn-${g}`]) { const two = c.title.ko.split(' vs '), other = two.find((x) => !short(PTS[g].name).startsWith(x.trim())) || two[1]; lookalike[`cn-${g}`] = { to: `cc-${c.id}`, en: `Mixing it up with ${other}? Compare them side by side.`, ko: `${two.join(' · ')}, 헷갈리나요? 나란히 견줘 보세요.` }; }

const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/books/particles-workbook.json'), 'utf8'));
const pick = (...ks) => Object.fromEntries(ks.filter((k) => k in base).map((k) => [k, base[k]]));
const book = {
  _note: '책 한 권의 틀 — tools/build-connectives-book.mjs 가 만든다(손으로 고치지 않는다). 판형 · 쪽 모양은 조사 워크북과 같고 색만 다르다. node tools/build-book.mjs connectives-workbook. ISBN · 정가 · 발행일은 비어 있는 자리.',
  id: 'connectives-workbook', ...pick('splitSections', 'theme', 'series', 'trim', 'author', 'authorAbout', 'publisher', 'web', 'howto', 'airy', 'reviewer', 'authorBio'),
  edition: 'Draft proof · 시안', word: { ko: '연결 어미', en: 'ending', ens: 'endings' },
  title: { en: 'Korean Connecting Endings Workbook', ko: '한국어 연결 어미 워크북' },
  sub: { en: `${ALL.length} endings that join sentences — -고, -거나, -지만, -아서, -(으)면 and more.`, ko: `-고 · -거나 · -지만 … 문장을 잇는 어미 ${ALL.length}개` },
  level: 'A1–A2',
  preface: { en: ['Connecting endings are how Korean joins two ideas into one sentence: and, or, but, because, if, while, in order to. English uses a separate word; Korean changes the end of the first verb.', `Each unit takes one ending: its meaning, its form, six examples, the trap to avoid, and practice. The “Choose the right ending” part puts the look-alikes side by side — -아서 vs -(으)니까, -는데 vs -지만 and more — and the mini tests and final test mix everything.`], ko: ['연결 어미는 두 생각을 한 문장으로 잇는 말입니다. 영어는 and · but · because 같은 낱말을 따로 쓰지만, 한국어는 앞 동사의 끝을 바꿔 잇습니다.', '단원마다 어미 하나씩 — 뜻 · 모양 · 예문 여섯 개 · 조심할 것 · 연습입니다. 「헷갈리는 어미 가르기」에서 -아서와 -(으)니까, -는데와 -지만처럼 비슷한 어미를 나란히 놓고 고르고, 미니 테스트와 최종 연습에서 모두 섞어 풀어 봅니다.'] },
  parts, blocks, inline, selfStudy: true, lookalike,
  coverAccent: '연결 어미',
  coverLevel: { code: 'A1–A2', name: '초급', bg: '#9E2E8B', bg2: '#6E1F61', mascot: ['potato', 2], title: ['한국어', '연결 어미', '워크북'], sub: `-고 · -거나 · -지만 … 문장을 잇는 어미 ${ALL.length}개` },
};
fs.writeFileSync(path.join(ROOT, 'docs/books/connectives-workbook.json'), JSON.stringify(book, null, 1) + '\n');
const nq = Object.values(inline).reduce((n, u) => n + u.sections.filter((s) => /practice|pchoose/.test(s.type)).reduce((m, s) => m + s.items.length, 0), 0);
console.log(`연결 어미 책 틀 → docs/books/connectives-workbook.json (단원 ${Object.keys(inline).length}개 · 문항 ${nq}개 · 가르기 ${pairs.length}개)`);
