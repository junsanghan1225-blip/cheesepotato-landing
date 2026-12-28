#!/usr/bin/env node
/* TOPIK II 단어장 책(1,000개)의 책 틀(docs/books/topik2-vocab-1000.json)을 만든다 — 운영자 2026-10-25 「TOPIK II 단어장도 책도 만들어줘」(크기: 자주 나오는 1,000개 한 권).
   낱말 = vocab/data/topik2.json 에서 급(3~6) 오름차순 · 많이 나오는 순(freq)으로 1,000개 → 20개씩 50단원. 뜻 · 예문은 그 자료 그대로(새로 짓지 않는다).
   연습은 자료에서 자동으로: 뜻 쓰기 10 · 한국어 쓰기 10 · 빈칸(예문에 낱말이 그대로 있는 것만, 최대 5) · 내 문장 2.
   node tools/build-topik2-vocab-book.mjs [권: 1 | 2]  →  node tools/build-book.mjs topik2-vocab-1000 | topik2-vocab-2000 [--digital|--review]
   1권 = 많이 나오는 순 1~1,000번째 · 2권 = 1,001~2,000번째(운영자 2026-10-25 「다음 책도 같은 걸로 시리즈로 · 2번째 책도 단어장 TOPIK II」).
   지은이 · 소개 · 표지 색 같은 틀은 조사 워크북(docs/books/particles-workbook.json)과 같은 값을 쓴다. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const base = rd('docs/books/particles-workbook.json');
const all = rd('vocab/data/topik2.json');

const VOL = Number(process.argv[2] || 1);
const CFG = {
  /* 2026-10-31 운영자 「급수로 나눠서 · 3~4급 · 5급 · 6급 따로 · 표지 색도 각각」: 1권 3~4급 · 2권 5급 · 3권 6급, 각각 많이 나오는 순 1,000개. 번호는 책마다 1부터. (책 id 는 ISBN · 장부 · 보너스와 얽혀 있어 그대로 둔다) */
  1: { id: 'topik2-vocab-1000', prefix: 'tv', levels: [3, 4], name: '3~4급', nameEn: 'level 3-4', mascot: ['cheese', 4], bg: '#2E9E41', bg2: '#1C6B2B', color: '#2E9E41', tint: '#EAF6EC', next: { en: 'Book 2 covers level 5 and Book 3 covers level 6.', ko: '5급은 2권, 6급은 3권에 있습니다.' } },
  2: { id: 'topik2-vocab-2000', prefix: 'tw', levels: [5], name: '5급', nameEn: 'level 5', mascot: ['cheese', 5], bg: '#9E9E2E', bg2: '#6B6B1C', color: '#9E9E2E', tint: '#F6F6E4', next: { en: 'Levels 3 and 4 are in Book 1, level 6 in Book 3.', ko: '3~4급은 1권, 6급은 3권에 있습니다.' } },
  3: { id: 'topik2-vocab-lv3', prefix: 'tx', levels: [6], name: '6급', nameEn: 'level 6', mascot: ['cheese', 6], bg: '#5F3811', bg2: '#3F2409', color: '#7A4A1E', tint: '#F4ECE4', next: { en: 'Levels 3 and 4 are in Book 1, level 5 in Book 2.', ko: '3~4급은 1권, 5급은 2권에 있습니다.' } },
}[VOL];
if (!CFG) throw new Error('권은 1 또는 2');
const N_WORDS = 1000, PER = 20;
/* 1,000개: 많이 나오는 순으로 뽑은 뒤, 책 안에서는 급 → 많이 나오는 순 */
const picked = [...all].filter((w) => CFG.levels.includes(w.level) && w.examples.length >= 2).sort((a, b) => (b.freq - a.freq) || a.head.localeCompare(b.head, 'ko')).slice(0, N_WORDS)
  .sort((a, b) => (a.level - b.level) || String(a.topics?.[0] || '~').localeCompare(String(b.topics?.[0] || '~')) || (b.freq - a.freq) || a.head.localeCompare(b.head, 'ko'));
/* 책에서 빼기로 한 낱말 → 같은 자리에 넣을 낱말(운영자 2026-12-28). 자리를 지켜 다른 단원 · 쪽 · QR 보너스가 안 밀린다 */
const SWAP = { 강간: '만장일치', 낙태: '마취' };
picked.forEach((w, i) => { if (SWAP[w.head]) picked[i] = all.find((x) => x.head === SWAP[w.head] && x.level === w.level); });
if (picked.some((w) => !w) || new Set(picked).size !== picked.length) throw new Error('SWAP 낱말이 없거나 이미 책에 있다');
if (picked.length < N_WORDS) throw new Error(`낱말이 ${picked.length}개뿐`);

const POS = { 명사: 'noun', 동사: 'verb', 형용사: 'adjective', 부사: 'adverb', 관형사: 'determiner', '의존 명사': 'bound noun', 수사: 'numeral', 대명사: 'pronoun', 감탄사: 'interjection', 조사: 'particle' };
/* 빈출도 감자 1~5: 시리즈 모든 권이 같은 눈금(우리 TOPIK II 낱말 목록에서 나오는 횟수 freq: 30 이상 5개 · 12 이상 4개 · 6 이상 3개 · 3 이상 2개 · 그 아래 1개).
   1권은 2~5개, 2권은 1~2개가 많다. 한 단원 안에 여러 단계가 섞이도록 단원은 주제로 묶는다 */
const fq = (f) => (f <= 0 ? 0 : f >= 30 ? 5 : f >= 12 ? 4 : f >= 6 ? 3 : f >= 3 ? 2 : 1);
/* 안티가 교사 눈으로 판단한 빈출도(docs/vocab-judge/topik2.json, 「최다 빈출」(감자 5)은 우리 자료에서 실제로 많이 나온 낱말만 — 판단값은 4까지, 지시 antigravity-vocab-judge-task.md) — 우리 자료에서 나온 횟수가 거의 없는 낱말(감자 1개 이하)만 이 값으로 채운다. */
const JUDGE = fs.existsSync(path.join(ROOT, 'docs/vocab-judge/topik2.json')) ? rd('docs/vocab-judge/topik2.json') : {};
const fqOf = (w) => { const n = fq(w.freq); return n <= 1 && JUDGE[w.head] ? Math.max(n, Math.min(4, JUDGE[w.head].fq)) : n; };
const glosses = (w) => String(w.en).split(';').map((x) => x.trim());
const bare = (w) => glosses(w).map((x) => x.replace(/\s*\(.*\)/, ''));   // 괄호 설명을 뺀 뜻 — 만약 · 만일, 세계 · 세상처럼 빈칸에 둘 다 맞는 낱말을 가려낸다
const key = (w) => (['수사', '관형사'].includes(w.pos) ? glosses(w) : bare(w));   // 숫자는 괄호(native · Sino)가 있어야 갈린다
const syn = (a, b) => (a.rel?.syn || []).includes(b.head) || (b.rel?.syn || []).includes(a.head);
const same = (a, b, f) => syn(a, b) || f(a).some((g) => f(b).includes(g));   // 뜻이 겹치거나 비슷한 말로 적힌 짝 — 한 문제에 같이 넣으면 답이 둘
/* 문제 · 보기에 쓰는 첫 뜻. 괄호 속에 그 낱말이 들어 있으면(to snore (코를 골다)) 답이 보이므로 괄호를 뺀다(검수 2026-12-28) */
const first = (en, head = '') => { const f = String(en).split(';')[0].trim(), st = head.replace(/다$/, ''); return st ? f.replace(/\s*\([^)]*\)\s*/g, (m) => (m.includes(st) ? ' ' : m)).trim() : f; };
const pick = (arr, f) => arr.filter((_, i) => f(i));
const LV_KO = { 3: '3급', 4: '4급', 5: '5급', 6: '6급' };

const bonusUnits = {};
/* QR 보너스(게임) 자료: 낱말 카드 20 · 퀴즈 6 · 빈칸 6. 빈칸 문장은 책에 안 실린 둘째 예문, 나머지는 뜻 → 한국어 쓰기 */
function bonusFor(ws, id, usedInBook) {
  const fst = (w) => first(w.en, w.head);
  const quiz = [];
  const others = (w) => ws.filter((x) => x !== w && fst(x) !== fst(w));
  [0, 3, 6, 9, 12, 15].forEach((k, n) => {
    const w = ws[k % ws.length], ds = others(w), pickD = [1, 2, 3].map((t) => ds[(k + t * 5 + n) % ds.length]);
    const reverse = n % 2 === 1;
    const opts = reverse ? [w.head, ...pickD.map((x) => x.head)] : [fst(w), ...pickD.map((x) => fst(x))];
    const at = (n + 1) % 4; const arr = [...opts.slice(1)]; arr.splice(at, 0, opts[0]);
    quiz.push({ q: reverse ? `Which Korean word means "${fst(w)}"?` : `What does ${w.head} mean?`, opts: arr, a: at, why: `${w.head} means ${w.en}. ${w.examples[1].ko} (${w.examples[1].en})` });
  });
  const fill = [];
  for (const w of ws.filter((x) => !usedInBook.includes(x))) {
    if (fill.length >= 3) break;
    if (['명사', '부사'].includes(w.pos) && w.head.length >= 2 && w.examples[1] && w.examples[1].ko.split(w.head).length === 2) fill.push({ q: w.examples[1].ko.replace(w.head, '___'), en: w.examples[1].en, a: [w.head] });
  }
  for (const w of ws.filter((x) => !fill.some((f) => f.a[0] === x.head))) {
    if (fill.length >= 6) break;
    if (ws.filter((x) => fst(x) === fst(w)).length === 1) fill.push({ q: `"${fst(w)}" in Korean: ___`, en: w.en, a: [w.head] });
  }
  return { cards: ws.map((w) => ({ ko: w.head, en: `${w.en} (${POS[w.pos] || w.pos})` })), quiz, fill };
}
/* 헷갈리는 낱말(유의어 · 동음이의어 · 비슷한 말) — 안티가 쓴 docs/vocab-book/topik2-vocab-1000.notes.json 이 있으면 단원 끝에 표로 붙인다(지시 docs/antigravity/antigravity-vocab-notes-task.md) */
const NOTES_F = path.join(ROOT, `docs/vocab-book/${CFG.id}.notes.json`);
const NOTES_RAW = fs.existsSync(NOTES_F) ? JSON.parse(fs.readFileSync(NOTES_F, 'utf8')) : {};
/* 메모가 적힌 단원에 그 낱말이 하나도 없으면(4권처럼 단원이 어긋난 경우) 낱말이 모인 단원으로 옮긴다. 짝 낱말만 다른 단원에 있는 메모는 그대로 둔다 */
const NOTE_UNIT = {};
for (let u = 0; u < N_WORDS / PER; u++) for (const w of picked.slice(u * PER, u * PER + PER)) (NOTE_UNIT[w.head] ||= new Set()).add(`${CFG.prefix}-${String(u + 1).padStart(2, '0')}`);
const NOTES = {};
let notesDropped = 0, notesMoved = 0;
for (const [key, arr] of Object.entries(NOTES_RAW)) for (const n of arr || []) {
  const sets = [...new Set(n.words)].map((x) => NOTE_UNIT[x] || new Set());
  let to = sets.some((st) => st.has(key)) ? key : null;
  if (!to) {
    const all = [...(sets[0] || [])].find((id) => sets.every((st) => st.has(id)));
    to = all || [...(sets[0] || [])][0] || null;
    if (to) notesMoved++;
  }
  if (to) (NOTES[to] ||= []).push(n); else notesDropped++;
}
if (notesMoved) console.log(`헷갈리는 낱말 메모 ${notesMoved}개를 낱말이 있는 단원으로 옮겼다`);
if (notesDropped) console.log(`⚠ 헷갈리는 낱말 메모 ${notesDropped}개는 책에 없는 낱말이라 뺐다`);
const KIND = { synonym: 'Similar · 비슷한 말', homonym: 'Same spelling · 동음이의어', contrast: 'Do not mix up · 헷갈림', antonym: 'Opposites · 반대말' };
const AVOID = new Set(['누다', '살인']);
const inline = {};
const unitsOf = [];
for (let u = 0; u < N_WORDS / PER; u++) {
  const ws = picked.slice(u * PER, u * PER + PER);
  const no = u + 1, id = `${CFG.prefix}-${String(no).padStart(2, '0')}`;
  const lvs = [...new Set(ws.map((w) => w.level))];
  const lvKo = lvs.map((l) => LV_KO[l]).join('·'), lvEn = lvs.map((l) => `Level ${l}`).join(' / ');
  const exOf = (w) => (w.examples && w.examples[0]) || null;
  const secs = [];
  secs.push({ type: 'vocab', title: { en: 'Words', ko: '낱말' }, from: (CFG.offset || 0) + u * PER, entries: ws.map((w) => ({ ko: w.head, pos: POS[w.pos] || w.pos, en: w.en, ex: exOf(w), lv: w.level, fq: fqOf(w), ...(JUDGE[w.head]?.d ? { d: JUDGE[w.head].d } : {}) })) });
  const firsts = ws.map((w) => first(w.en, w.head));
  /* 단원 점검(Checkup): 짝짓기 5 + 빈칸 4(낱말 상자). 빈칸 문장은 책에 실린 첫 예문이 아니라 둘째 예문 */
  const clozeW = ws.filter((w) => ['명사', '부사'].includes(w.pos) && w.head.length >= 2 && w.examples[1] && w.examples[1].ko.split(w.head).length === 2)
    .filter((w, i, a) => !a.slice(0, i).some((x) => same(x, w, bare))).slice(0, 4);   // 뜻이 같은 낱말(그럼 · 그러면)이 낱말 상자에 같이 들어가면 답이 둘 — 하나만(검수 2026-12-28)
  const rest = ws.filter((w) => !clozeW.includes(w) && firsts.filter((x) => x === first(w.en, w.head)).length === 1);
  const mCand = [...rest.filter((w) => w.pos !== '명사'), ...rest.filter((w) => w.pos === '명사')].filter((w, i, a) => !a.slice(0, i).some((x) => same(x, w, key)));   // 뜻이 하나라도 같으면(건너다 · 건너가다) 짝짓기에 같이 넣지 않는다
  const matchW = mCand.slice(0, 5);
  const decoy = mCand[5] || rest.find((w) => !matchW.includes(w)) || ws.find((w) => !matchW.includes(w) && !clozeW.includes(w));
  const mean = (w) => { const f = first(w.en, w.head); return f.length > 32 ? f.replace(/\s*\([^)]*\)/g, '') : f; };   // 긴 괄호 설명은 짝짓기 보기에서 두 줄로 넘쳐 다음 줄과 겹친다(검수 2026-12-28)
  const rot = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);
  const mOpts = rot([...matchW, decoy], (u * 2 + 1) % 6);
  const cBank = rot(clozeW, (u + 1) % Math.max(clozeW.length, 1));
  if (matchW.length === 5 && clozeW.length >= 3) secs.push({ type: 'checkup', title: { en: 'Unit Checkup', ko: '단원 점검' },
    match: { words: matchW.map((w) => w.head), options: mOpts.map((w) => mean(w)), answer: matchW.map((w) => 'abcdef'[mOpts.indexOf(w)]) },
    cloze: { items: clozeW.map((w) => ({ q: w.examples[1].ko.replace(w.head, '___'), en: w.examples[1].en, a: w.head })), bank: cBank.map((w) => w.head) } });
  if (Array.isArray(NOTES[id]) && NOTES[id].length) secs.push({ type: 'compare', noIndex: true, title: { en: 'Look-alike words', ko: '헷갈리는 낱말' }, items: NOTES[id] });
  const uniq = (i) => firsts.filter((x) => x === firsts[i]).length === 1;
  secs.push({ type: 'practice', title: { en: 'Write the meaning', ko: '뜻 쓰기' }, hint: 'Cover the word list first, then write the English meaning.', items: pick(ws, (i) => i % 4 === 0).map((w) => ({ q: `${w.head} →`, a: w.en })) });
  secs.push({ type: 'practice', title: { en: 'Write the Korean', ko: '한국어 쓰기' }, hint: 'Cover the word list first, then write the Korean word.', items: ws.map((w, i) => ({ w, i })).filter(({ i }) => i % 4 === 2).map(({ w, i }) => ({ q: `${uniq(i) ? firsts[i] : `${firsts[i]} [${w.head.length > 1 ? `${w.head[0]}${'○'.repeat(w.head.length - 1)}` : 'one syllable'}]`} →`, a: w.head })) });   // 같은 단원에 뜻이 같은 낱말이 있으면 첫 글자 힌트 — 답이 하나뿐이게(검수 2026-12-28)
  const OK = ws.filter((w) => !AVOID.has(w.head));   // 「내 문장 쓰기」에 어울리지 않는 낱말은 건너뛴다
  const mine = [OK[3], OK[12]].filter(Boolean);
  secs.push({ type: 'practice', title: { en: 'Your turn', ko: '내 문장 쓰기' }, hint: 'Use each word in a true sentence about your own life. Say it aloud.', items: mine.map((w) => ({ q: `Write a sentence with ${w.head}. →`, a: '(Your own sentence · 내 문장)' })) });
  inline[id] = {
    id, title: { en: `Words ${no} · ${lvEn}`, ko: `낱말 ${no} · ${lvKo}` },
    sub: { en: `${PER} ${CFG.nameEn} words grouped by topic, with an example sentence for each.`, ko: `주제로 묶은 ${CFG.name} 낱말 ${PER}개와 예문` },
    sections: secs,
  };
  unitsOf.push({ id, lv: ws[0].level });
  bonusUnits[id] = bonusFor(ws, id, secs.find((x) => x.type === 'checkup') ? clozeW : []);
}

/* 부 = 급. 단원 첫 낱말의 급으로 가른다 */
const partNames = { 3: { en: 'Level 3 words', ko: '3급 낱말' }, 4: { en: 'Level 4 words', ko: '4급 낱말' }, 5: { en: 'Level 5 words', ko: '5급 낱말' }, 6: { en: 'Level 6 words', ko: '6급 낱말' } };
const PU = Math.ceil(unitsOf.length / 4), parts = [0, 1, 2, 3].map((k) => { const ids = unitsOf.slice(k * PU, k * PU + PU).map((x) => x.id); const a = k * PU * PER + 1, b = Math.min((k * PU + ids.length) * PER, N_WORDS); return { title: { en: `Words ${a}-${b}`, ko: `낱말 ${a}~${b}` }, units: ids }; }).filter((p) => p.units.length);

const book = {
  _note: `책 한 권의 틀: tools/build-topik2-vocab-book.mjs ${VOL} 이 만든다(손으로 고치지 않는다). node tools/build-book.mjs ${CFG.id}. 낱말 · 뜻 · 예문은 vocab/data/topik2.json. 지은이 · 신고번호 · ISBN · 정가 · 발행일은 비어 있는 자리.`,
  id: CFG.id, edition: 'Draft proof · 시안', theme: 'classic', color: CFG.color, tint: CFG.tint,
  series: base.series,
  title: { en: `Intermediate Vocabulary Workbook ${VOL} (for TOPIK II)`, ko: `중급 단어장 워크북 ${VOL} (TOPIK II 대비)` },
  sub: { en: `The ${N_WORDS.toLocaleString('en-US')} most frequent TOPIK II words of ${CFG.nameEn}, 20 per unit, with example sentences and writing practice.`, ko: `TOPIK II ${CFG.name} 낱말 중 자주 나오는 1,000개 · 20개씩 50단원 · 예문과 쓰기 연습` },
  levelTag: 'VOCAB', level: 'TOPIK II', trim: base.trim,
  author: base.author, authorAbout: base.authorAbout, publisher: base.publisher, web: base.web,
  preface: {
    en: [`These are the ${N_WORDS.toLocaleString('en-US')} most frequent ${CFG.nameEn} words in the TOPIK II word list we use on everykoreans.com, grouped by topic. ${CFG.next.en} Each unit has 20 words, an example sentence for each, and short writing practice.`,
      'Read the table aloud, then cover the English and test yourself. Write your answers on the lines, check the answer key at the back, and come back a few days later.',
      `You do not have to memorize ${N_WORDS.toLocaleString('en-US')} words in one go. One unit a day is a calm pace: ${N_WORDS / PER} units, about ${['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][Math.round(N_WORDS / PER / 7)]} weeks.`],
    ko: [`이 책은 everykoreans.com 의 TOPIK II 낱말 목록에서 ${CFG.name} 낱말 가운데 가장 자주 나오는 ${N_WORDS.toLocaleString('en-US')}개를 주제별로 묶은 것입니다. ${CFG.next.ko} 단원마다 낱말 20개와 낱말마다 예문 하나, 짧은 쓰기 연습이 있습니다.`,
      '표를 소리 내 읽고, 영어를 가리고 스스로 확인하세요. 답은 줄 위에 쓰고, 뒤쪽 정답으로 확인한 뒤 며칠 뒤에 다시 풀어 보세요.',
      `${N_WORDS.toLocaleString('en-US')}개를 한 번에 외울 필요는 없습니다. 하루 한 단원이면 ${N_WORDS / PER}단원, 약 ${Math.round(N_WORDS / PER / 7)}주입니다.`],
  },
  howto: {
    en: ['Read each word and its example sentence aloud.', 'Cover the English column with a card and test yourself, then cover the Korean.', 'Write your answers on the lines. Use pencil: you will want to do the page again.', 'Check the Answer Key at the back, mark the words you missed, and try them again after 1, 3 and 7 days.', 'Look up any word in the Index. It tells you which unit it appears in.', 'Free lessons, games and more worksheets: everykoreans.com'],
    ko: ['낱말과 예문을 소리 내 읽으세요.', '카드로 영어 칸을 가리고 스스로 확인한 뒤, 이번엔 한국어 칸을 가려 보세요.', '답은 줄 위에 직접 쓰세요. 다시 풀고 싶어지니 연필을 쓰세요.', '뒤쪽 정답을 확인하고, 틀린 낱말에 표시한 뒤 1일, 3일, 7일 뒤에 다시 풀어 보세요.', '모르는 낱말은 찾아보기에서 찾으세요. 어느 단원에 있는지 알려 줍니다.', '무료 레슨 · 게임 · 학습지: everykoreans.com'],
  },
  bonusUnits: unitsOf.map((x) => x.id),
  back: { items: [[`${N_WORDS / PER} units · ${N_WORDS / PER}개 단원`, `The ${N_WORDS.toLocaleString('en-US')} most frequent ${CFG.nameEn} words · ${CFG.name} 낱말 중 자주 나오는 ${N_WORDS.toLocaleString('en-US')}개`], ['Example, checkup &amp; look-alike words · 예문 · 단원 점검 · 헷갈리는 낱말', 'Cheese = level, potato = frequency · 치즈는 급수, 감자는 빈출도'], ['Scan the QR for a match game · QR 로 짝 맞추기 게임', 'Practice the same 20 words on your phone · 같은 낱말 20개를 폰으로']], for: `For TOPIK II learners, ${CFG.nameEn} · TOPIK II ${CFG.name} 준비에`, price: '정가 6.9달러' },
  parts, noGuide: true, noArrow: true, crWide: true, padTo: 332, inline, blocks: {}, unitCount: N_WORDS / PER,
  coverAccent: '단어장',
  coverLevel: { code: CFG.name, name: 'TOPIK II 대비', bg: CFG.bg, bg2: CFG.bg2, mascot: CFG.mascot, title: ['중급', '단어장', `워크북 ${VOL}`], sub: `${CFG.name} 자주 나오는 낱말 1,000개` },
  reviewer: base.reviewer, authorBio: base.authorBio,
};
/* 승인된 ISBN(한국서지표준센터 2026-10-27): 1권 979-11-222407-1-9 · 2권 979-11-222407-2-6 · 정가 6.9달러. 3권도 승인(바코드 파일 대기) */
if (CFG.id === 'topik2-vocab-1000') { book.isbn = '979-11-222407-1-9'; book.isbnPrice = '6.9달러'; }
if (CFG.id === 'topik2-vocab-2000') { book.isbn = '979-11-222407-2-6'; book.isbnPrice = '6.9달러'; }
if (CFG.id === 'topik2-vocab-lv3') { book.isbn = '979-11-222407-3-3'; book.isbnPrice = '6.9달러'; }   // 2026-10-27 승인(바코드 파일은 아직)
book.published = '2026.11.10';   // ISBN 신청서 발행일 = 판권지 발행(tools/check-isbn.mjs)
book.sub.ko = book.coverLevel.sub;   // 표지의 한국어 부제목 = 책의 부제목 = ISBN 신청서 부제목(어긋나면 ISBN 보완 요청이 온다 — tools/check-isbn.mjs)
fs.writeFileSync(path.join(ROOT, `docs/books/${CFG.id}.json`), JSON.stringify(book, null, 1) + '\n');
fs.writeFileSync(path.join(ROOT, `docs/bonus/${CFG.id}.json`), JSON.stringify({ _note: '책 QR 보너스 연습(게임) — tools/build-topik2-vocab-book.mjs 가 단어장 자료에서 만든다(손으로 고치지 않는다)', book: CFG.id, game: true, maxCards: 20, units: bonusUnits }, null, 1) + '\n');
console.log(`TOPIK II 단어장: ${N_WORDS}개 · ${N_WORDS / PER}단원 · 부 ${parts.map((p) => p.units.length).join('/')} → docs/books/${CFG.id}.json`);
