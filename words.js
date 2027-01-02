/* 「단어」 화면(#words) — docs/plans/vocab-plan.md 2단계(1차).
 *
 * 사전은 「찾는」 곳, 내 단어장은 「모으는」 곳이었다. 여기는 **외우는 길**이다:
 *   검색(맨 위) · 오늘 할 일(복습 먼저) · 외우기(주제 → 세션 10개) · 복습(간격 반복) · 별표 · 기록.
 *
 * 자료는 vocab-topik1.js(tools/build-vocab.mjs 가 굽는다). 검색은 거기에 사전(glossary.js)까지 더해
 * 한 겹으로 찾는다 — 활용형 · 영어 · 로마자 · 초성 · 오타 · 예문.
 *
 * 공부 기록은 이 브라우저(localStorage)에만 둔다. 로그인해 계정으로 옮기는 것은 2단계 2차(내 단어장
 * 연동)에서 한다 — 그때 이 모양을 그대로 올린다.
 *
 * app.module.js 가 이 모듈을 화면을 열 때 받아 wordsInit(deps) 로 붙인다. 사이트의 공용 도구(t · esc ·
 * say · track · 사전)는 deps 로 받는다 — 여기서 따로 만들면 언어 · 소리 · 분석이 두 벌이 된다. */

const SESSION = 10;                       // 한 세션 낱말 수 — 하루 분량이 작고 끝이 보이게
const INTERVAL = [1, 1, 3, 7, 14, 30, 60];    // 상자 번호 → 다음 복습까지 날 수 (0 = 새로 · 몰라요) — 아래 grade 가 낱말마다 기억 정도로 늘리고 줄인다
/* 하루 양(Anki 의 「하루 복습 수 · 새 카드 수」처럼) — 기기마다 저장. rev = 한 번에 하는 복습 수(0 = 전부), add = 하루에 새로 외울 낱말 수(0 = 제한 없음, 넘어도 막지 않고 알려만 준다). */
const CAP_KEY = 'cp-words-cap', NEW_KEY = 'cp-words-new';
const CAP_REV = [10, 20, 30, 50, 0], CAP_ADD = [0, 10, 20, 30];
function caps() {
  try { const c = JSON.parse(localStorage.getItem(CAP_KEY) || '{}'); return { rev: CAP_REV.includes(c.rev) ? c.rev : 30, add: CAP_ADD.includes(c.add) ? c.add : 0 }; } catch (e) { return { rev: 30, add: 0 }; }
}
function setCap(k, v) { try { localStorage.setItem(CAP_KEY, JSON.stringify({ ...caps(), [k]: v })); } catch (e) { /* 막힌 브라우저 — 기본값으로 */ } }
const newToday = () => { try { const n = JSON.parse(localStorage.getItem(NEW_KEY) || '{}'); return n.d === today() ? n.n || 0 : 0; } catch (e) { return 0; } };
function bumpNew() { try { localStorage.setItem(NEW_KEY, JSON.stringify({ d: today(), n: newToday() + 1 })); } catch (e) { /* 세지 못해도 공부는 계속 */ } }
const KEY = 'cp-words-v1';
const RECENT = 'cp-words-recent';

/* ── 한글 도구 ───────────────────────────────────────────── */
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const R_CHO = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const R_JUNG = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const R_JONG = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
const syl = (ch) => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? c : -1; };

/* 로마자(국어의 로마자 표기법 뼈대 — 소리 바뀜은 안 본다). 찾을 때는 g/k · d/t · b/p · r/l 을 같게 보고
   겹글자를 줄여서 비교한다(romKey) — 「meokda」 「mogda」 어느 쪽으로 쳐도 먹다가 나오게. */
function roman(s) {
  let out = '';
  for (const ch of s) {
    const c = syl(ch);
    if (c < 0) { out += ch; continue; }
    out += R_CHO[Math.floor(c / 588)] + R_JUNG[Math.floor((c % 588) / 28)] + R_JONG[c % 28];
  }
  return out;
}
const romKey = (s) => String(s).toLowerCase().replace(/[^a-z]/g, '')
  .replace(/g/g, 'k').replace(/d/g, 't').replace(/b/g, 'p').replace(/r/g, 'l').replace(/(.)\1+/g, '$1');
const choOf = (s) => [...s].map((ch) => { const c = syl(ch); return c < 0 ? ch : CHO[Math.floor(c / 588)]; }).join('');
const isCho = (q) => /^[ㄱ-ㅎ]+$/.test(q);
/* 자모로 풀기 — 오타 거리를 글자가 아니라 자모로 잰다(먹따 → 먹다 는 한 칸). */
const jamo = (s) => [...s].map((ch) => {
  const c = syl(ch);
  return c < 0 ? ch : String.fromCharCode(0x1100 + Math.floor(c / 588), 0x1161 + Math.floor((c % 588) / 28)) +
    (c % 28 ? String.fromCharCode(0x11a7 + (c % 28)) : '');
}).join('');
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
const norm = (s) => String(s).replace(/[\s.,!?~'"“”‘’·]/g, '');

/* ── 기록(이 브라우저) ─────────────────────────────────────── */
function today() { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5); }
const dayStr = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
/* 모양: w[낱말 id] = [상자, 다음 복습 날, 맞은 수, 틀린 수, 고친 시각(ms)] · star[id] = 고친 시각(ms, 뺀 것은 음수) ·
   days[날 번호] = 그날 답한 수 · dir = 방향.
   고친 시각을 낱말마다 들고 있는 까닭 — 두 기기의 기록을 합칠 때(syncVocab) 늦게 고친 쪽이 이기게.
   별표를 빼도 지우지 않고 음수로 남긴다 — 그냥 지우면 다른 기기가 가진 별표가 되살아난다.
   fd[폴더 id] = { n 이름, c 색 번호, at 만든 시각, t 이름 · 색 · 지움을 고친 시각, del 지웠나, w{낱말: 넣은 시각(뺀 것은 음수)} } —
   단어장 폴더(운영자 요청, 웹에서만 — 앱과 같은 words 표에는 폴더 칸이 없다). 별표처럼 지워도 흔적을 남긴다. */
function shape(s) {
  s = s && typeof s === 'object' ? s : {};
  let star = s.star || {};
  if (Array.isArray(star)) star = Object.fromEntries(star.map((id) => [id, 1]));   // 2-1 때의 배열 모양
  return { w: s.w && typeof s.w === 'object' ? s.w : {}, star, days: s.days && typeof s.days === 'object' ? s.days : {},
    dir: s.dir === 'en' ? 'en' : 'ko', track: s.track === 'topik2' ? 'topik2' : 'topik1',
    fd: s.fd && typeof s.fd === 'object' ? s.fd : {} };
}
function load() {
  try { return shape(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return shape({}); }
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 막힌 브라우저 — 이번 방문 동안만 */ } }

/* 두 기록을 하나로. 낱말 · 별표는 늦게 고친 쪽, 날마다 답한 수는 큰 쪽, 방향은 이 기기 것. */
export function mergeVocab(a, b) {
  a = shape(a); b = shape(b);
  const w = { ...a.w };
  for (const [id, v] of Object.entries(b.w)) if (!w[id] || (v[4] || 0) > (w[id][4] || 0)) w[id] = v;
  const star = { ...a.star };
  for (const [id, v] of Object.entries(b.star)) if (!(id in star) || Math.abs(v) > Math.abs(star[id])) star[id] = v;
  const days = { ...a.days };
  for (const [d, n] of Object.entries(b.days)) days[d] = Math.max(days[d] || 0, n);
  /* 폴더 — 이름 · 색 · 지움은 늦게 고친 쪽, 안의 낱말은 낱말마다 늦게 고친 쪽(별표와 같은 방식). */
  const fd = { ...a.fd };
  for (const [id, f] of Object.entries(b.fd)) {
    const m = fd[id];
    if (!m) { fd[id] = f; continue; }
    const fw = { ...(m.w || {}) };
    for (const [h, v] of Object.entries(f.w || {})) if (!(h in fw) || Math.abs(v) > Math.abs(fw[h])) fw[h] = v;
    fd[id] = { ...((f.t || 0) > (m.t || 0) ? f : m), w: fw };
  }
  return { w, star, days, dir: a.dir, track: a.track, fd };
}
/* 로그인한 사람의 기록을 서버(settings.vocab)와 맞춘다. get · put 은 app.module.js 가 넘긴다. */
export async function syncVocab(get, put) {
  const server = await get();
  if (server === undefined) return false;   // 표 칸이 아직 없다(db/add_words_vocab.sql 전) — 조용히 넘어간다
  S = mergeVocab(load(), server);
  save();
  await put(S);
  return true;
}

/* 한 낱말을 채점해 상자를 옮긴다. know = 한 칸 위로, unsure = 그 자리(내일 다시), no = 처음으로(내일). */
function grade(id, how) {
  const now = today();
  if (!S.w[id]) bumpNew();   // 처음 채점하는 낱말 = 오늘 새로 외운 낱말
  const [box = 0, , ok = 0, bad = 0] = S.w[id] || [];
  const nb = how === 'know' ? Math.min(box + 1, INTERVAL.length - 1) : how === 'unsure' ? Math.max(box, 1) : 0;
  const ok2 = ok + (how === 'know' ? 1 : 0), bad2 = bad + (how === 'no' ? 1 : 0);
  /* 낱말마다 간격을 늘리고 줄인다(Anki 처럼): 네 번 넘게 맞히고 틀린 적이 없으면 1.5배, 틀린 게 맞힌 것보다 많으면 0.7배. 모든 낱말이 같은 간격이던 것을 고침. */
  const ease = ok2 >= 4 && bad2 === 0 ? 1.5 : bad2 >= 2 && bad2 > ok2 ? 0.7 : 1;
  const due = now + (how === 'know' ? Math.max(1, Math.round(INTERVAL[nb] * ease)) : 1);
  S.w[id] = [nb, due, ok2, bad2, Date.now()];
  S.days[now] = (S.days[now] || 0) + 1;
  save();
}
const learned = (id) => (S.w[id]?.[0] || 0) >= 1;
const isStar = (id) => (S.star[id] || 0) > 0;
const starIds = () => Object.entries(S.star).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([id]) => id);
function toggleStar(id) { S.star[id] = isStar(id) ? -Date.now() : Date.now(); save(); }
/* 단어장 폴더 */
const folders = () => Object.entries(S.fd).filter(([, f]) => !f.del).map(([id, f]) => ({ id, ...f })).sort((a, b) => (a.at || 0) - (b.at || 0));
const folderHeads = (f) => Object.entries(f.w || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([h]) => h);
function newFolder(name) {
  const id = 'f' + Date.now().toString(36), now = Date.now();
  S.fd[id] = { n: name, c: folders().length % 6, at: now, t: now, w: {} };
  save(); return id;
}
function putInFolder(id, heads, on) {
  const f = S.fd[id]; if (!f) return;
  f.w = f.w || {}; const now = Date.now();
  heads.forEach((h) => { const cur = f.w[h] || 0; if (on && cur <= 0) f.w[h] = now; if (!on && cur > 0) f.w[h] = -now; });
  save();
}
function streak() {
  let d = today();
  if (!S.days[d]) d--;
  let n = 0;
  while (S.days[d]) { n++; d--; }
  return n;
}

export function wordsInit(D) {
  const { t, esc, TOPICS } = D;
  /* 과정 둘 — TOPIK I(1 · 2급) · TOPIK II(3~6급, 안 그래비티가 채우는 대로 늘어난다). 「오늘」 · 외우기 · 기록은 고른 과정만,
     찾기 · 낱말 화면 · 별표 · 복습은 둘 다 본다. VOCAB 은 지금 고른 과정의 목록이다(고르면 바뀐다). */
  /* TOPIK II 목록(압축 323KB)은 나중에 붙인다(addTrack2) — 처음 온 사람의 「오늘」은 TOPIK I 낱말만으로 그려진다(2027-01-02). */
  const TRACKS = { topik1: D.VOCAB || [], topik2: [] };
  const ALL = [...TRACKS.topik1];
  const trackOf = (w) => (w.l >= 3 ? 'topik2' : 'topik1');
  const trackName = (k) => (k === 'topik2' ? 'TOPIK II' : 'TOPIK I');
  let VOCAB = TRACKS[S.track];
  function setTrack(k) { if (!TRACKS[k]?.length) return; S.track = k; save(); VOCAB = TRACKS[k]; }
  /* ── 내 길(운영자 결정 2026-09-29: TOPIK 공부하는 학생인지 아닌지로 확실히 나눈다) ────────────
     TOPIK 길 — 내 코스 레벨이 과정을 정한다(L0~L5 TOPIK I 필수 · L6~L7 TOPIK II 필수, 레벨이 없으면 TOPIK I).
     일반 길 — 생활에서 자주 쓰는 낱말(목적 표시 life)을 급수 섞어 자주 나오는 차례로(운영자: 딱 두 길만 — 일반 · TOPIK).
     길은 레벨테스트 목표(cp_level.goal)로만 정한다 — 「TOPIK 준비」면 TOPIK 길, 그 밖 · 테스트 전은 일반 길.
     「오늘」 · 외우기 탭 맨 위 · 내 코스 단어 칸이 모두 이 길 하나를 따른다(입구 하나 → 한 줄 길). */
  const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  /* 운영자 결정(2026-09-29): 길은 레벨테스트 목표로만 — TOPIK 준비면 TOPIK 길, 그 밖 · 테스트 전은 일반 길. */
  function myPath() {
    const lv = readJSON('cp_level');
    const p = lv?.goal === 'topik' ? 'topik' : 'gen';
    if (p === 'topik') return { kind: 'topik', topic: `all:${(lv?.lv ?? 0) >= 6 ? 'topik2' : 'topik1'}` };
    /* 일반 길 — 내 감자 레벨의 낱말(낱말마다 넣은 우리 레벨 v, tools/vocab-level.mjs). 테스트 전(L0)은 L1 첫 낱말부터.
       예전에 고른 여행 · EPS · 드라마(p:…)도 일반으로. */
    return { kind: 'level', topic: `lv:${Math.max(1, Math.min(7, lv?.lv ?? 1))}` };
  }
  { const p0 = myPath(); if (p0?.kind === 'topik') setTrack(p0.topic.slice(4)); }   // 둘러보기(외우기 탭)도 처음엔 내 과정으로
  /* TOPIK II 예문은 처음엔 비어 있다 — 낱말 화면 · 카드가 그 낱말을 그릴 때 그 낱말이 든 조각(500개)만 받아 채우고
     다시 그린다. 받는 동안에도 예문 칸만 비고 나머지는 그대로 보인다. 예문으로 찾기(검색 7순위)는 받은 조각만 본다. */
  const EX_N = 500, exGot = new Set(), exWait = new Map();
  const exOf = (w) => (D.loadEx2 && w.l >= 3 ? Math.floor(TRACKS.topik2.indexOf(w) / EX_N) : -1);
  function exLoad(k) {
    if (k < 0 || exGot.has(k)) return Promise.resolve(false);
    if (!exWait.has(k)) exWait.set(k, D.loadEx2(k).then((EX) => {
      TRACKS.topik2.slice(k * EX_N, (k + 1) * EX_N).forEach((v, j) => { v.x = EX[j] || []; });
      exGot.add(k); return true;
    }).finally(() => exWait.delete(k)));   // 못 받으면 다음에 다시 시도한다
    return exWait.get(k);
  }
  function needEx(w) { exLoad(exOf(w)).then((got) => { if (got) draw(); }).catch(() => {}); }
  /* 여러 낱말의 예문을 한꺼번에 — PDF 로 찍기 전에. 못 받은 조각은 예문 없이 찍는다. */
  const ensureEx = (ws) => Promise.all([...new Set(ws.map(exOf))].map((k) => exLoad(k).catch(() => false)));
  const root = D.root;
  const idOf = (w) => w.i || w.h;
  const byId = new Map(ALL.map((w) => [idOf(w), w]));
  const byHead = new Map();
  ALL.forEach((w) => { if (!byHead.has(w.h)) byHead.set(w.h, w); });
  const order = new Map(ALL.map((w, i) => [idOf(w), i]));
  let more = null;   // TOPIK II 를 받는 중(또는 다 받은) 약속 — 못 받으면 비워 다음에 다시 받는다
  const addTrack2 = () => (more ??= D.loadVocab2().then((list) => {
    list.forEach((w) => {
      if (!w.x) w.x = [];
      byId.set(idOf(w), w); if (!byHead.has(w.h)) byHead.set(w.h, w);
      order.set(idOf(w), ALL.length); ALL.push(w); TRACKS.topik2.push(w);
    });
    IDX = null; HJ = null; groupCache.clear(); subCount.clear();   // TOPIK I 만으로 세어 둔 것은 버린다
    const p = myPath(); if (p.kind === 'topik') setTrack(p.topic.slice(4));
  }).catch((e) => { more = null; throw e; }));
  /* TOPIK I 만으로 지금 그려도 맞는 화면인가 — 「오늘」 첫 화면이고, 내 길이 TOPIK I 안이고, 내 기록 · 별표에 TOPIK II 낱말이 없을 때. */
  const topik1Enough = (sub) => {
    const tp = myPath().topic;
    return !sub && S.track === 'topik1' && (tp === 'all:topik1' || /^lv:[1-5]$/.test(tp)) &&
      Object.keys(S.w).every((id) => byId.has(id)) && starIds().every((id) => byId.has(id));
  };
  const mean = (w) => w.s || w.e;
  const topicOf = (id) => TOPICS.find((x) => x.id === id);
  const inTopic = (w, id) => w.t.some((x) => x.split('/')[0] === id);
  const chunk = (list) => { const out = []; for (let i = 0; i < list.length; i += SESSION) out.push(list.slice(i, i + SESSION)); return out; };
  /* 목적별 단어장(EPS · 생활 · 직장 …) — 「p:<목적>」 꼴의 주제로 다룬다. 목적은 급수를 가리지 않으니 두 과정을 다 본다
     (TOPIK I 먼저 · 자주 나오는 차례). 표시는 안 그래비티가 채울 때 단 purposes(u) 그대로. */
  const PURP_LOOK = { life: 150, work: 215, medical: 0, campus: 225, travel: 195, kculture: 320 };   // EPS 는 따로 선 갈래라 뺀다(운영자 결정)   // 목적마다 색(hue) — 그림은 IC
  const isPurp = (id) => String(id).startsWith('p:');
  /* 레벨별 단어장 — 「lv:<1~7>」. 우리 레벨(감자) 이름은 levels.js 에서 받는다(app.module.js 가 deps 로). */
  const isLv = (id) => /^lv:[1-7]$/.test(String(id));
  /* 레벨 ↔ TOPIK 급(levels.js CHEESE_OF_LEVEL 과 같은 짝) — 레벨 카드에 한 줄로. */
  const LV_TOPIK = [null, ['첫 낱말', 'first words'], ['TOPIK 1급 앞 반', 'TOPIK 1, first half'], ['TOPIK 1급 뒤 반', 'TOPIK 1, second half'],
    ['TOPIK 2급 앞 반', 'TOPIK 2, first half'], ['TOPIK 2급 뒤 반', 'TOPIK 2, second half'], ['TOPIK 3 · 4급', 'TOPIK 3–4'], ['TOPIK 5 · 6급', 'TOPIK 5–6']];
  const potName = (L) => { const p = D.potatoLevel?.(L); return p ? t(`L${L} ${p.ko}`, `L${L} ${p.en}`) : `L${L}`; };
  /* 낱말 한 개의 레벨 표 — 우리 레벨(감자)은 늘, 공식 TOPIK 급은 표준 목록에 있는 낱말만(o = 공식 급 없음). */
  const lvTag = (w) => [w.v ? potName(w.v) : '', w.o ? '' : t(`TOPIK ${w.l}급`, `TOPIK ${w.l}`)].filter(Boolean);
  const purpOf = (id) => (D.PURPOSES || []).find((x) => `p:${x.id}` === id);
  /* 묶음 주제 — TOPIK 쓰기 표현 · 콩글리시(운영자 요청 2026-10-04). 그러므로(2급) · 볼펜(1급)처럼 TOPIK I 낱말도 들어가니
     두 과정을 다 보고, 세션을 10개씩 자르지 않고 「비슷한 것끼리」(덧붙이기 · 반대 … / 집 · 옷 · 차 …) 묶는다.
     묶음 차례는 vocab/taxonomy.json 의 subs. */
  const WRITE = 'writing';
  const GROUPED = new Set([WRITE, 'konglish']);
  const subOf = (w, id) => (w.t.find((x) => x.split('/')[0] === id) || '').split('/')[1];
  const groupCache = new Map();
  function writeGroups(id) {
    if (groupCache.has(id)) return groupCache.get(id);
    const tp = topicOf(id);
    if (!tp) return [];
    const words = ALL.filter((w) => inTopic(w, id));
    const out = tp.subs.flatMap((sb) => {
      const g = words.filter((w) => subOf(w, id) === sb.id);
      if (!g.length) return [];
      /* 한 묶음이 10개를 넘으면 고르게 나눈다(24 → 8 · 8 · 8) — 끝에 서너 개만 남는 세션이 없게. */
      const n = Math.ceil(g.length / SESSION), size = Math.ceil(g.length / n);
      return Array.from({ length: n }, (_, k) => ({ sub: sb, k, n, words: g.slice(k * size, (k + 1) * size) }));
    });
    groupCache.set(id, out);
    return out;
  }
  /* 작은 주제(「feelings/joy」 꼴, 운영자 2026-10-07 「주제를 잘게」) — 두 과정을 다 본다(TOPIK I 먼저). 주소에는 「feelings~joy」로 */
  const isSub = (topic) => String(topic).includes('/') && !String(topic).startsWith('all');
  const topicHash = (topic) => String(topic).replace('/', '~');
  /* 작은 주제도 큰 주제처럼 지금 고른 과정(TOPIK I · II)의 낱말로 — 그 과정에 한 세션(10개)도 안 되면 두 과정을 다 본다 */
  const subList = (id) => { const v = VOCAB.filter((w) => w.t.includes(id)); return v.length >= SESSION ? v : ALL.filter((w) => w.t.includes(id)); };
  const subCount = new Map();
  const subN = (id) => { const k = `${S.track}:${id}`; if (!subCount.has(k)) subCount.set(k, subList(id).length); return subCount.get(k); };
  const listFor = (topic) => (isSub(topic) ? subList(topic) : topic === 'all' ? VOCAB : String(topic).startsWith('all:') ? TRACKS[topic.slice(4)] || []
    : topic === 'gen' ? ALL.filter((w) => w.u.includes('life'))
    : isLv(topic) ? ALL.filter((w) => w.v === +topic.slice(3))
    : GROUPED.has(topic) ? writeGroups(topic).flatMap((g) => g.words)
    : isPurp(topic) ? ALL.filter((w) => w.u.includes(topic.slice(2))) : VOCAB.filter((w) => inTopic(w, topic)));
  /* 세션 나누기 — 묶음 주제는 묶음대로, 나머지는 10개씩. */
  const sessionsOf = (topic) => (GROUPED.has(topic) ? writeGroups(topic).map((g) => g.words) : chunk(listFor(topic)));
  /* 세션 이름 — 묶음 주제는 묶음 이름(「원인 · 결과 2/2」), 나머지는 「세션 N」. */
  const sessionName = (topic, i) => {
    const g = GROUPED.has(topic) ? writeGroups(topic)[i] : null;
    return g ? t(g.sub.ko, g.sub.en) + (g.n > 1 ? ` ${g.k + 1}/${g.n}` : '') : t(`세션 ${i + 1}`, `Session ${i + 1}`);
  };
  const sayWord = (h) => D.say(h, D.audioFor(h));
  const icon = D.ICON;

  /* 검색 색인. 사전(glossary.js)은 늦게 오므로 처음 찾을 때 붙인다. */
  let IDX = null;
  function index() {
    if (IDX) return IDX;
    /* stem: 「-다」를 뗀 로마자 — 활용형을 로마자로 친 것(saranghae · meogeoyo)도 줄기로 잡으려고. */
    const make = (h, p, en, w) => ({ h, p, en: String(en || '').toLowerCase(), w, n: norm(h), cho: choOf(h),
      rom: romKey(roman(h)), stem: romKey(roman(h.replace(/다$/, ''))), j: null });
    IDX = ALL.map((w) => make(w.h, w.p, `${w.e}; ${w.s}`, w));
    const G = D.gloss();
    const seen = new Set(ALL.map((w) => w.h));
    Object.values(G).forEach((v) => { if (!seen.has(v.head)) { seen.add(v.head); IDX.push(make(v.head, v.pos, v.en, null)); } });
    return IDX;
  }

  /* 찾기. 순위: 정확히 → 앞부분 → 활용형 → 영어 뜻 → 로마자 → 초성 → 가운데 → 예문.
     같은 순위면 TOPIK I 낱말(자주 나오는 차례)이 먼저, 사전 낱말은 가나다순. */
  function search(raw) {
    const q = raw.trim();
    if (!q) return { list: [], fix: null };
    const idx = index();
    const qn = norm(q), ql = q.toLowerCase();
    const latin = /^[a-z\s'-]+$/i.test(q);
    /* 사전 열쇠에는 활용형 · 토씨 붙은 꼴(집에서)도 있다 — 찾은 열쇠를 표제어로 한 번 더 옮긴다. */
    const G = D.gloss();
    const found = !latin && D.glossFind((k) => byHead.has(k) || Object.prototype.hasOwnProperty.call(G, k), qn);
    const inflect = found && (byHead.has(found) ? found : G[found]?.head || found);
    const qr = latin ? romKey(q) : '';
    /* 영어 뜻은 낱말 단위로 — 「eat」이 「great」 속에서 걸리지 않게. 정규식은 한 번만 만든다. */
    const enRe = latin ? new RegExp(`(^|[^a-z])${ql.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`) : null;
    const hits = [];
    for (const e of idx) {
      let r = -1;
      if (e.n === qn) r = 0;
      else if (!latin && e.n.startsWith(qn)) r = 1;
      else if (inflect && e.h === inflect) r = 2;
      else if (latin && enRe.test(e.en)) r = 3;
      else if (latin && qr.length >= 3 && (e.rom === qr || e.rom.startsWith(qr) || (qr.length >= 6 && e.rom.startsWith(qr.slice(0, -2))) ||
        (e.stem.length >= 4 && qr.startsWith(e.stem)))) r = 4;
      else if (isCho(qn) && e.cho.startsWith(qn)) r = 5;
      else if (!latin && qn.length >= 2 && e.n.includes(qn)) r = 6;
      else if (!latin && qn.length >= 2 && e.w && e.w.x.some(([ko]) => norm(ko).includes(qn))) r = 7;
      if (r >= 0) hits.push([r, e]);
    }
    const rank = (e) => (e.w ? order.get(idOf(e.w)) : 1e5);
    hits.sort((a, b) => a[0] - b[0] || rank(a[1]) - rank(b[1]) || (a[1].w ? 0 : a[1].h.localeCompare(b[1].h, 'ko')));
    let fix = null;
    if (!hits.some(([r]) => r <= 4) && !latin && !isCho(qn) && qn.length >= 2) {
      /* 오타 — 자모로 한두 칸 다른 것 중 가장 가까운 것. 목록이 비었을 때만 묻는다. */
      const qj = jamo(qn);
      let best = 3;
      for (const e of idx) {
        e.j ??= jamo(e.n);
        const d = dist(qj, e.j, 2);
        if (d < best || (d === best && fix && rank(e) < rank(fix))) { best = d; fix = e; }
      }
      if (best > 2) fix = null;
    }
    return { list: hits.map(([, e]) => e), fix };
  }

  /* ── 상태 ─────────────────────────────────────────────── */
  let view = { tab: 'home' };   // home | learn | topic | pick | study | review | star | stats | word | search
  let query = '', sel = -1, lastHits = [];
  let run = null;               // 공부 중인 판
  let tick = null;              // 짝 맞추기 시계

  function mark(sub) { D.mark(sub || ''); }
  function recent() { try { return JSON.parse(localStorage.getItem(RECENT) || '[]'); } catch (e) { return []; } }
  function addRecent(h) { try { localStorage.setItem(RECENT, JSON.stringify([h, ...recent().filter((x) => x !== h)].slice(0, 8))); } catch (e) {} }

  /* 「내 코스」가 읽는 짧은 요약(cp-words-sum) — 급수별 외운 수 · 전체 수 · 복습 · 연속 일수. 내 코스는 무거운 단어 자료를
     받지 않고 이것만 읽는다(운영자 요청: 내 코스에 단어 진도). 그릴 때마다 새로 쓴다. */
  function writeSum() {
    if (!TRACKS.topik2.length) return;   // 아직 TOPIK I 뿐 — 반쪽 숫자를 남기지 않는다(곧 다시 그린다)
    try {
      const lv = {}, tot = {};
      const pv = {}, ptot = {};   // 우리 레벨(감자)별 — 일반 길의 「이 레벨 단어 목표」
      ALL.forEach((w) => {
        tot[w.l] = (tot[w.l] || 0) + 1; ptot[w.v] = (ptot[w.v] || 0) + 1;
        if (learned(idOf(w))) { lv[w.l] = (lv[w.l] || 0) + 1; pv[w.v] = (pv[w.v] || 0) + 1; }
      });
      const p = myPath(), pl = p ? listFor(p.topic) : [];
      const path = p ? { kind: p.kind, name: topicName(p.topic), got: pl.filter((w) => learned(idOf(w))).length, tot: pl.length } : null;
      localStorage.setItem('cp-words-sum', JSON.stringify({ at: Date.now(), lv, tot, pv, ptot, due: due().length, streak: streak(), today: S.days[today()] || 0, folders: folders().length, path }));
    } catch (e) { /* 막힌 브라우저 — 내 코스는 요약 없이 그린다 */ }
  }
  const due = () => Object.entries(S.w).filter(([id, v]) => v[1] <= today() && byId.has(id))
    .sort((a, b) => a[1][1] - b[1][1]).map(([id]) => byId.get(id));
  function nextSession(topic = 'all') {
    const ss = sessionsOf(topic);
    const i = ss.findIndex((s) => !s.every((w) => learned(idOf(w))));
    return i < 0 ? null : i;
  }

  /* ── 그리기 ───────────────────────────────────────────── */
  /* 탭 이름은 그릴 때마다 만든다 — 한 번만 만들면 언어를 바꿔도 예전 말로 남는다. */
  /* 탭은 넷 — 처음 온 학생이 고민 없이 「오늘」을 누르게(운영자 요청: 덜어내기). 복습은 「오늘」에, 별표는 「내 단어장」에 합쳤다. */
  const tabs = () => [
    ['home', t('오늘', 'Today')], ['learn', t('외우기', 'Learn')],
    /* 사자성어 · 속담 · 관용표현은 탭 「표현」 하나로 합치고 안에서 고른다(운영자 2026-12-18 「정신없어」 — 탭 8개 → 5개, 폰에서 탭이 잘렸다).
       키는 그대로 x:<갈래>(주소 #words/idiom4 등도 그대로). 팟캐스트는 「오늘」 맨 아래 글 링크로(탭 키 pod 는 남겨 둔다). */
    ['x:' + (xs?.ty || 'idiom4'), t('표현', 'Expressions')],
    ['mine', t('내 단어장', 'My wordbook')], ['stats', t('기록', 'Progress')],
  ];
  /* 선 아이콘(SVG) — 이모지는 기기마다 모양 · 색이 달라 화면이 어수선해진다(운영자 요청: 이모지 → SVG). 24칸 · 글자 색을 따른다. */
  const IC = {
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.4 5 2.8 5 5.8"/>',
    daily: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    transport: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21v-4M16 21v-4"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/>',
    concepts: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
    food: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3"/>',
    leisure: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.9 1.5-1.6 0-1-.8-1.4-.8-2.4s.8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    feelings: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    talk: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>',
    school: '<path d="M4 19V6a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2z"/><path d="M8 8h8"/>',
    society: '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
    body: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
    nature: '<path d="M5 19C5 11 11 5 20 5c0 9-6 15-14 15z"/><path d="M5 19l8-8"/>',
    tech: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17h2"/>',
    culture: '<path d="M12 20L4 9a11 11 0 0 1 16 0z"/><path d="M12 20V8M8.5 15.2L7 8.6M15.5 15.2L17 8.6"/>',
    function: '<path d="M9 4H7a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M15 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2"/>',
    writing: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4M14 20h6"/>',
    konglish: '<path d="M4 6h9v7H8l-4 3z"/><path d="M13 9h7v7l-3-2h-4z"/>',
    eps: '<path d="M3 20V11l6 4v-4l6 4V4h4v16z"/>',
    life: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    medical: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
    campus: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
    travel: '<path d="M21 3L3 11l7 3 3 7z"/><path d="M10 14L21 3"/>',
    kculture: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 8l3-4h3L6 8M10 8l3-4h3l-3 4"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4v4"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.5l-5.5 2.9 1-6.3L3 9.7l6.2-.9z"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    ear: '<path d="M7 10a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 10a2 2 0 0 1 4 0"/>',
    stack: '<path d="M6 7c3-4 10-4 13 0s2 10-3 12-12 1-12-4 0-5 2-8z"/><circle cx="10" cy="10" r=".8"/><circle cx="14.5" cy="13" r=".8"/><circle cx="10.5" cy="15" r=".8"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    up: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    book: '<path d="M4 19V6a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2z"/>',
    card: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    learn: '<path d="M4 6h16M4 12h10M4 18h7"/><path d="M15 17l2 2 4-4"/>',
    write: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    dict: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    match: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    test: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pdf: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z" fill="currentColor"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    flip: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    q: '<path d="M9.2 9a3 3 0 1 1 4.3 2.7c-.9.5-1.5 1.2-1.5 2.3"/><path d="M12 18h.01"/>',
    sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
  };
  const ico = (k) => `<svg class="wd-i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k] || IC.book}</svg>`;
  /* 주제마다 그림 하나와 색 하나(hue) — 카드 목록이 한눈에 갈리게. 색은 --h 로 넘기고 CSS 가 섞는다. */
  const TOPIC_LOOK = {
    people: 20, daily: 40, transport: 205, concepts: 260, food: 15, leisure: 300, feelings: 350, talk: 190, home: 30,
    school: 225, society: 170, body: 0, work: 215, nature: 130, tech: 240, culture: 330, function: 280, writing: 45, konglish: 10,
  };
  const look = (id) => {
    if (String(id).startsWith('all')) return [ico('trophy'), 25];
    if (id === 'gen') return [ico('life'), 150];
    if (isLv(id)) return [D.potatoLevel?.(+id.slice(3))?.icon || ico('up'), 30];
    if (isSub(id)) return look(id.split('/')[0]);
    const k = isPurp(id) ? id.slice(2) : id, h = isPurp(id) ? PURP_LOOK[k] : TOPIC_LOOK[k];
    return [ico(k), h ?? 25];
  };
  /* 주제 · 목적 · 과정 전체의 이름 하나로 — 세션 제목과 주제 화면이 같이 쓴다. */
  const topicName = (topic) => {
    if (String(topic).startsWith('all:')) { const k = topic.slice(4); return t(`${trackName(k)} 필수`, `${trackName(k)} essentials`); }
    if (topic === 'gen') return t('일반 한국어', 'Everyday Korean');
    if (isLv(topic)) return t(`${potName(+topic.slice(3))} 낱말`, `${potName(+topic.slice(3))} words`);
    if (isSub(topic)) { const [a, b] = topic.split('/'), tp = topicOf(a), sb = tp?.subs.find((x) => x.id === b); if (tp && sb) return t(`${tp.ko} · ${sb.ko}`, `${tp.en} · ${sb.en}`); }
    const tp = topic === 'all' ? null : isPurp(topic) ? purpOf(topic) : topicOf(topic);
    return tp ? t(tp.ko, tp.en) : t(`${trackName(S.track)} 필수`, `${trackName(S.track)} essentials`);
  };
  const SEARCH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  /* 둥근 진도 — conic-gradient 한 겹. 숫자는 가운데에. */
  const ring = (n, of, label) => {
    const pct = of ? Math.round((n / of) * 100) : 0;
    return `<div class="wd-ring" style="--p:${pct}"><div><b>${pct}%</b><span>${esc(label)}</span></div></div>`;
  };

  function shell(body) {
    const tabOn = view.tab === 'xone' ? 'x:' + (xById(view.id)?.ty || xs.ty) : view.tab === 'expr' ? 'x:' + xs.ty : view.tab === 'topic' || view.tab === 'pick' ? 'learn' : view.tab === 'review' ? 'home' : view.tab === 'star' ? 'mine' : view.tab;
    return `<div class="wd-top">
      <div class="wd-hero">
        <h2 class="wd-h">${esc(t('단어', 'Words'))}</h2>
        <label class="wd-searchbox">${SEARCH_ICON}
          <input class="wd-search" id="wdQ" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search"
            aria-label="${esc(t('낱말 찾기', 'Search words'))}"
            placeholder="${esc(matchMedia?.('(max-width:600px)').matches ? t('낱말 찾기 — 먹다 · eat', 'Search — 먹다, eat') : t('낱말 찾기 — 먹었어요 · eat · meokda · ㅅㄹ', 'Search — 먹었어요, eat, meokda, ㅅㄹ'))}" value="${esc(query)}">
          <button type="button" class="wd-clear" data-act="qclear" aria-label="${esc(t('지우기', 'Clear'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
        </label>
      </div>
      <nav class="wd-tabs" role="tablist">${tabs().map(([k, l]) =>
        `<button type="button" role="tab" class="wd-tab${tabOn === k ? ' on' : ''}" data-tab="${k}" aria-selected="${tabOn === k}">${esc(l)}</button>`).join('')}
      </nav>
    </div>
    <div class="wd-body" id="wdBody">${body}</div>
    ${/* 출처 줄은 「기록」 탭 맨 아래에만(운영자 2026-12-18 「다른 데 놔 · 정신없어」) — 모든 단어 화면 본문 밑에 떠 있었다.
         출처는 꼬리말(한국어기초사전 CC BY-SA)과 「사용한 오픈소스」 쪽(notices.html — 교육과정 공공누리 1유형)에 그대로 있다. */
    view.tab === 'stats' ? `<p class="wd-src">${esc(t('어휘 급수: 국립국어원 「국제 통용 한국어 표준 교육과정」(공공누리 1유형) · 뜻풀이 일부: 국립국어원 한국어기초사전(CC BY-SA 2.0 KR) · 예문: 치즈감자',
      'Word levels: National Institute of Korean Language, International Standard Curriculum (KOGL Type 1) · some definitions: Basic Korean Dictionary (CC BY-SA 2.0 KR) · examples: Cheesepotato'))}</p>` : ''}`;
  }
  const bar = (n, of) => `<span class="wd-bar"><i style="width:${of ? Math.round((n / of) * 100) : 0}%"></i></span>`;
  const wordRow = (w, extra = '') =>
    `<button type="button" class="wd-row" data-word="${esc(w.h)}"><b>${esc(w.h)}</b><span class="wd-pos">${esc(w.p || '')}</span>` +
    `<span class="wd-mean">${esc(mean(w) || '')}</span>${extra}</button>`;

  /* 오늘 — 할 일 하나만 크게: 오늘의 새 낱말 10개와 시작 단추. 복습할 것이 있으면 그 위에 한 줄. */
  /* 「오늘」 — ① 복습 → ② 내 길의 다음 역 10개(운영자 결정 A: 섞은 10개 대신). 길이 없으면 먼저 하나만 묻는다.
     레퍼런스(여백 · 큰 글씨 · 카드 하나)를 치즈감자 색(베이지 · 짙은 갈색 띠 · 치즈 주황)으로. */
  function drawHome() {
    const d = due();
    const path = myPath();
    const hr = new Date().getHours();
    const hello = hr < 5 || hr >= 18 ? t('좋은 저녁이에요!', 'Good evening!') : hr < 12 ? t('좋은 아침이에요!', 'Good morning!') : t('좋은 오후예요!', 'Good afternoon!');
    const dueLine = d.length ? `<button type="button" class="wd-due" data-act="review"><span>${esc(t('① 오늘 복습', '① Review today'))}</span><b>${caps().rev && d.length > caps().rev ? caps().rev : d.length}${caps().rev && d.length > caps().rev ? `<small> / ${d.length}</small>` : ''}</b><em>${esc(t('먼저 하기 →', 'Do first →'))}</em></button>` : '';
    if (!path) return `<div class="wd-today"><div class="wd-hello"><p class="wd-hello-k">${esc(hello)}</p></div>
      <div class="wd-day wd-first"><span class="wd-day-k">${esc(t('처음이라면', 'New here?'))}</span>
        <b class="wd-choose-t">${esc(t('쉬운 낱말 10개부터 바로 시작해요', 'Start with 10 easy words'))}</b>
        <div class="wd-day-btns"><button type="button" class="wd-day-go" data-act="session" data-topic="gen" data-n="0">${esc(t('바로 시작', 'Start now'))}</button>
          <button type="button" class="wd-more wd-path-x" data-act="pathchange">${esc(t('레벨테스트로 내 길 찾기', 'Find my path with the level test'))}</button></div></div>
      ${dueLine}${potHero()}</div>`;
    const list = listFor(path.topic), ss = sessionsOf(path.topic), n = nextSession(path.topic);
    const ws = n == null ? [] : ss[n];
    const got = ws.filter((w) => learned(idOf(w))).length;
    const w = ws.find((x) => !learned(idOf(x))) || ws[0];
    const pathName = topicName(path.topic), doneAll = list.filter((x) => learned(idOf(x))).length;
    const tops = TOPICS.map((tp) => [tp, listFor(tp.id)]).filter(([, l]) => l.length).sort((a, b) => b[1].length - a[1].length).slice(0, 4);
    /* 「사전 한 장」(운영자 2026-11-22 시안 B): 왼쪽 — 복습 줄 · 오늘의 낱말(사전처럼 크게) · 주제 표와 게임 표 나란히,
       오른쪽 곁칸 — 내 길 진도 · 책. 전에는 가운데 좁은 한 칸에 검정 카드 · 갈색 게임 띠 · 색 아이콘 카드였다. */
    /* 2026-12-18 운영자 「정신없어」: 오른쪽 곁칸(인사 · 내 길 막대 · 책 두 권)을 빼고 한 줄 기둥으로 — 복습 → 오늘의 낱말 → 게임 → 주제.
       내 길 진도는 오늘의 낱말 머리 줄 오른쪽에 숫자 한 줄로, 책 · 팟캐스트는 맨 아래 글 링크 한 줄로. 「세션 N」 같은 속말은 뺐다. */
    /* 2026-12-18 운영자 「글만 너무 많다 · 다른 사전 웹사이트나 앱 참고」 → 「너무 별로야 다시」: 단어 앱(사전 단어장 · 플래시카드 앱)처럼
       글을 줄이고 모양으로 — ① 복습은 숫자 하나 크게 ② 오늘의 낱말은 카드 한 장(낱말 · 소리 · 뜻 · 예문 한 줄 · 큰 시작 단추, 진도는 막대)
       ③ 게임은 아이콘 칸(이름만, 설명은 마우스를 올리면) ④ 주제도 아이콘 칸 + 얇은 진도 막대. 줄글 설명 · 「세션」 · 「하기」 반복은 없앴다. */
    const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
    const cap = caps().rev && d.length > caps().rev ? caps().rev : d.length;
    const goTx = caps().add && newToday() >= caps().add ? t('더 외우기', 'Keep going') : got ? t(`이어서 · ${ws.length - got}개 남음`, `Continue · ${ws.length - got} left`) : t(`오늘 ${ws.length}개 시작`, `Start today’s ${ws.length}`);
    /* PC 오른쪽 곁칸(운영자 2026-12-18 「옆이 너무 빈다」): 내 기록(외운 낱말 · 연속 · 오늘 푼 수 + 이번 주 막대) · 단어 워크북 · 팟캐스트. 폰은 아래로 */
    const now = today(), wk = Array.from({ length: 7 }, (_, i) => now - 6 + i), wkMax = Math.max(1, ...wk.map((x) => S.days[x] || 0));
    const gotAll = VOCAB.filter((x) => learned(idOf(x))).length;
    const side = `<aside class="wh-side wd-aside">
      <section class="wh-box"><div class="wh-box-h">${ico('trophy')}<b>${esc(t('내 기록', 'My progress'))}</b><button type="button" class="wh-link" data-tab="stats">${esc(t('자세히', 'More'))}</button></div>
        <div class="wh-stats"><div><b>${gotAll.toLocaleString()}</b><span>${esc(t('외운 낱말', 'Learned'))}</span></div><div><b>${streak()}</b><span>${esc(t('연속 일수', 'Day streak'))}</span></div><div><b>${S.days[now] || 0}</b><span>${esc(t('오늘 푼 수', 'Today'))}</span></div></div>
        <div class="wh-week" aria-label="${esc(t('최근 7일', 'Last 7 days'))}">${wk.map((x) => `<span title="${dayStr(x)} · ${S.days[x] || 0}"><i style="height:${Math.max(4, Math.round(((S.days[x] || 0) / wkMax) * 100))}%"${x === now ? ' class="on"' : ''}></i></span>`).join('')}</div><p class="wh-week-k">${esc(t('최근 7일 · 푼 문제 수', 'Last 7 days · answers'))}</p></section>
      ${D.bookBox ? `<div class="wh-books">${D.bookBox(['topik1-vocab', 'topik2-vocab-1000'], 'words', t('단어 워크북', 'Vocabulary workbooks'))}</div>` : ''}
      <button type="button" class="wh-box wh-pod" data-tab="pod"><span class="wh-ic" aria-hidden="true">${ico('play')}</span><span><b>${esc(t('팟캐스트', 'Podcast'))}</b><small>${esc(t('듣기로 낱말 익히기', 'Learn words by listening'))}</small></span></button>
    </aside>`;
    return `<div class="wd-today wd-lay wh"><div class="wh-main">
      ${d.length ? `<button type="button" class="wh-due" data-act="review"><span class="wh-ic" aria-hidden="true">${ico('flip')}</span><span class="wh-due-n">${cap}</span><span class="wh-due-t"><b>${esc(t('복습할 낱말', 'Words to review'))}</b><small>${esc(t('잊기 전에 먼저', 'Before they fade'))}</small></span><span class="wh-due-go">${esc(t('복습', 'Review'))} ${ico('arrow')}</span></button>` : ''}
      ${w ? `<section class="wh-card">
        <div class="wh-top"><span class="wh-k">${ico('card')}${esc(t('오늘의 낱말', 'Today’s words'))}</span><span class="wh-bar"><i style="width:${pct(got, ws.length)}%"></i></span><span class="wh-cnt">${got} / ${ws.length}</span></div>
        <div class="wh-word"><button type="button" class="wh-w" data-word="${esc(w.h)}">${esc(w.h)}</button>
          <button type="button" class="dict-say wh-say" data-say="${esc(w.h)}" aria-label="${esc(t('발음 듣기', 'Play'))}">${icon}</button></div>
        <p class="wh-rom">${esc(roman(w.h))}</p>
        <p class="wh-mean">${esc(mean(w))}</p>
        ${w.x?.[0] ? `<p class="wh-ex">${esc(w.x[0][0])}${w.x[0][1] ? `<small>${esc(w.x[0][1])}</small>` : ''}</p>` : ''}
        <button type="button" class="wh-start" data-act="session" data-topic="${esc(path.topic)}" data-n="${n}">${esc(goTx)} ${ico('arrow')}</button>
      </section>` : `<section class="wh-card"><span class="wh-k">${esc(pathName)}</span><p class="wh-mean">${esc(t('이 길의 낱말을 다 봤어요!', 'You have seen every word on this path!'))}</p></section>`}
      <p class="wh-path">${ico('up')}${esc(pathName)} <b>${doneAll.toLocaleString()}</b> / ${list.length.toLocaleString()} <button type="button" class="wh-link" data-act="pathchange">${esc(t('바꾸기', 'Change'))}</button></p>
      ${homeGames()}
      <div class="wh-hd"><h3>${esc(t('주제', 'Topics'))}</h3><button type="button" class="wh-link" data-tab="learn">${esc(t('모두 보기', 'See all'))}</button></div>
      <div class="wh-topics">${tops.map(([tp, l]) => {
        const g = l.filter((x) => learned(idOf(x))).length;
        return `<button type="button" class="wh-topic" data-act="topic" data-topic="${esc(tp.id)}" title="${esc(t(`${l.length}개`, `${l.length} words`))}"><span class="wh-ic" aria-hidden="true">${look(tp.id)[0]}</span><b>${esc(t(tp.ko, tp.en))}</b><span class="wh-bar"><i style="width:${pct(g, l.length)}%"></i></span></button>`;
      }).join('')}</div>
    </div>${side}</div>`;
  }
  /* 게임으로 공부(운영자 2026-10-07 「밑에 게임 학습도 — 학습하고 있는 단어로 바로」): 오늘 외우는 세션 낱말로 바로 판을 연다.
     블록 쌓기 · 스피드 퀴즈는 제 화면(레벨 낱말 · 내 단어장)으로 간다. */
  const gameSrc = () => { try { return localStorage.getItem('cp_wd_gsrc') || 'now'; } catch (e) { return 'now'; } };
  /* 랜덤 10개 — 내 레벨(감자 L, 레벨테스트 · 선생님이 정한 것; 없으면 L1) 또는 아무 레벨 */
  function randomWords(src) {
    const L = Math.max(1, Math.min(7, D.myLv?.() ?? 1));
    const pool = src === 'lv' ? ALL.filter((w) => w.v === L) : ALL;
    const a = pool.length >= SESSION ? pool.slice() : ALL.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, SESSION);
  }
  /* 단어 감자 — 「단어」 첫 화면 맨 위 큰 카드(운영자 2026-10-07 「사과 게임 재미있다 — 메인으로, words 첫 번째에」). */
  function potHero() {
    let best = 0; try { best = parseInt(localStorage.getItem('cp_pot_best') || '0', 10) || 0; } catch (e) {}
    return `<button type="button" class="wd-pot" data-act="hgame" data-k="blocks">
      <span class="wd-pot-art" aria-hidden="true"><i class="ko">사과</i><i class="en">apple</i><i class="ko">학교</i></span>
      <span class="wd-pot-txt"><small>${esc(t('오늘의 게임', 'Game of the day'))}</small><b>${esc(t('단어 감자', 'Word potatoes'))}</b>
        <span>${esc(t('낱말 감자와 뜻 감자를 네모로 묶어 캐요 · 2분', 'Box a word potato with its meaning · 2 minutes'))}</span>
        ${best ? `<em>${esc(t(`내 최고 ${best}점`, `My best ${best}`))}</em>` : ''}</span>
      <span class="wd-pot-go">${esc(t('바로 하기', 'Play'))}</span>
    </button>`;
  }
  function homeGames() {
    /* 아이콘은 게임마다 다르게(아이콘 칸으로 바꾸니 같은 그림이 둘씩 보였다) */
    const G = [['blocks', 'stack', t('단어 감자', 'Word potatoes'), t('낱말과 뜻 감자를 묶어 캐기', 'Box a word with its meaning')],
      ['match', 'link', t('짝 맞추기', 'Match'), t('오늘 낱말 · 시간 재기', 'Today’s words, timed')],
      ['dict', 'ear', t('받아쓰기', 'Dictation'), t('듣고 한국어로 쓰기', 'Hear it, type it')],
      ['test', 'test', t('미니 시험', 'Mini test'), t('섞어서 풀고 점수', 'Mixed, scored')],
      ['potdle', 'grid', t('오늘의 감자들', 'Potato Wordle'), t('하루 한 낱말 · 한글 워들', 'One word a day · Korean Wordle')],
      ['chosung', 'q', t('초성 퀴즈', 'Initials quiz'), t('ㅎㄱ → 학교 떠올려 쓰기', 'ㅎㄱ → type 학교')],
      ['quiz', 'timer', t('스피드 퀴즈', 'Speed quiz'), t('60초 동안 많이', 'As many as you can in 60s')]];
    /* 어떤 낱말로 — 지금 외우는 세션 · 내 레벨에서 랜덤 10 · 아무 레벨 랜덤 10(운영자 2026-10-07) */
    const src = gameSrc();
    const SRC = [['now', t('오늘 낱말', 'Today’s')], ['lv', t('내 레벨', 'My level')], ['any', t('전체', 'All')]];
    /* 아이콘 칸 — 이름만 보이고 설명은 title(마우스를 올리면). 어떤 낱말로는 제목 줄 오른쪽 작은 세 칸 고르개(운영자 2026-12-18 「글만 너무 많다」) */
    return `<div class="wh-hd"><h3>${esc(t('게임', 'Games'))}</h3>
      <div class="wh-seg" role="radiogroup" aria-label="${esc(t('어떤 낱말로', 'Which words'))}">${SRC.map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === src}" class="${k === src ? 'on' : ''}" data-act="gsrc" data-k="${k}">${esc(l)}</button>`).join('')}</div></div>
      <div class="wh-games">${G.map(([k, ic, n, d]) => `<button type="button" class="wh-game" data-act="hgame" data-k="${k}" title="${esc(d)}"><span class="wh-ic" aria-hidden="true">${ico(ic)}</span><b>${esc(n)}</b></button>`).join('')}</div>`;
  }

  /* 외우기 탭의 보기 — 주제별(기본) · 목적별. 이 브라우저에만 기억한다. */
  let group = 'topic';
  try { const g0 = localStorage.getItem('cp-words-group'); group = g0 === 'goal' || g0 === 'level' ? g0 : 'topic'; } catch (e) {}
  /* 과정 고르기 — TOPIK II 가 채워진 뒤에만 보인다. */
  const trackBar = () => (TRACKS.topik2.length ? `<div class="wd-track" role="group" aria-label="${esc(t('과정', 'Level'))}">${['topik1', 'topik2'].map((k) =>
    `<button type="button" class="wd-chip${S.track === k ? ' on' : ''}" data-act="track" data-track="${k}">${trackName(k)} <small>${TRACKS[k].length.toLocaleString()}</small></button>`).join('')}</div>` : '');
  function drawLearn() {
    const all = VOCAB.length, got = VOCAB.filter((w) => learned(idOf(w))).length;
    const cards = TOPICS.map((tp) => {
      const list = listFor(tp.id);
      if (!list.length) return '';
      const g = list.filter((w) => learned(idOf(w))).length;
      const [ico, h] = look(tp.id);
      return `<button type="button" class="wd-topic" style="--h:${h}" data-act="topic" data-topic="${esc(tp.id)}">
        <span class="wd-topic-ico" aria-hidden="true">${ico}</span>
        <b>${esc(t(tp.ko, tp.en))}</b>
        <span class="wd-meta">${esc(t(`${list.length}개 · 세션 ${sessionsOf(tp.id).length}`, `${list.length} words · ${sessionsOf(tp.id).length} sessions`))}</span>${bar(g, list.length)}</button>`;
    }).join('');
    /* 목적별 — 10개(한 세션)가 안 되는 목적은 아직 싣지 않는다. 주제 카드와 같은 모양, 토글로 둘 중 하나만 보인다. */
    const purps = Object.keys(PURP_LOOK).map((k) => {
      const id = `p:${k}`, pp = purpOf(id), list = listFor(id);
      if (!pp || list.length < SESSION) return '';
      const g = list.filter((w) => learned(idOf(w))).length;
      const [ico, h] = look(id);
      return `<button type="button" class="wd-topic" style="--h:${h}" data-act="topic" data-topic="${esc(id)}">
        <span class="wd-topic-ico" aria-hidden="true">${ico}</span>
        <b>${esc(t(pp.ko, pp.en))}</b>
        <span class="wd-meta">${esc(t(`${list.length}개 · TOPIK I · II`, `${list.length} words · TOPIK I & II`))}</span>${bar(g, list.length)}</button>`;
    }).join('');
    const byGoal = purps && group === 'goal';
    /* 레벨별 — 우리 레벨(감자 L1 ~ L7)마다 한 장. 레벨이 곧 「이 레벨에서 외울 낱말」(내 코스 · 승급 조건과 같은 셈). */
    const byLv = group === 'level';
    const lvCards = byLv ? [1, 2, 3, 4, 5, 6, 7].map((L) => {
      const id = `lv:${L}`, list = listFor(id);
      if (!list.length) return '';
      const g = list.filter((w) => learned(idOf(w))).length;
      return `<button type="button" class="wd-topic" style="--h:30" data-act="topic" data-topic="${id}">
        <span class="wd-topic-ico wd-topic-lv" aria-hidden="true">${D.potatoLevel?.(L)?.icon || ico('up')}</span>
        <b>${esc(potName(L))}</b>
        <span class="wd-meta">${esc(t(`${list.length.toLocaleString()}개 · ${LV_TOPIK[L][0]}`, `${list.length.toLocaleString()} words · ${LV_TOPIK[L][1]}`))}</span>${bar(g, list.length)}</button>`;
    }).join('') : '';
    /* 맨 위는 내 길 로드맵 한 장(운영자 결정 F). 과정 칩은 아래 「둘러보기」에서 주제를 볼 때만(B). */
    const path = myPath();
    const pl = path ? listFor(path.topic) : VOCAB, pg = pl.filter((w) => learned(idOf(w))).length;
    return `<button type="button" class="wd-topic wd-topic-main" style="--h:${path ? look(path.topic)[1] : 25}" data-act="topic" data-topic="${esc(path ? path.topic : 'all')}">
        <span class="wd-topic-ico" aria-hidden="true">${path ? look(path.topic)[0] : ico('trophy')}</span>
        <b>${esc(t('내 길 · ', 'My path · '))}${esc(path ? topicName(path.topic) : t(`${trackName(S.track)} 필수`, `${trackName(S.track)} essentials`))}</b>
        <span class="wd-meta">${esc(t(`${pl.length.toLocaleString()}개 · 세션 ${Math.ceil(pl.length / SESSION)} · 로드맵 보기`, `${pl.length.toLocaleString()} words · ${Math.ceil(pl.length / SESSION)} sessions · open the map`))}</span>${bar(pg, pl.length)}</button>
      <h3 class="wd-h3">${esc(t('둘러보기', 'Explore'))}</h3>
      <div class="wd-tsearch"><input type="search" id="wdTopicQ" autocomplete="off" placeholder="${esc(t('주제 찾기 — 예: 감정, 학용품, 전자기기, 정치', 'Find a topic — e.g. emotions, school supplies, devices'))}"></div>
      <div class="wd-tres" id="wdTopicRes"></div>
      ${purps ? `<div class="wd-group" role="group" aria-label="${esc(t('보기', 'View'))}">
        <button type="button" class="wd-chip${byGoal || byLv ? '' : ' on'}" data-act="group" data-group="topic">${esc(t('주제별', 'By topic'))}</button>
        <button type="button" class="wd-chip${byLv ? ' on' : ''}" data-act="group" data-group="level">${esc(t('레벨별', 'By level'))}</button>
        <button type="button" class="wd-chip${byGoal ? ' on' : ''}" data-act="group" data-group="goal">${esc(t('목적별', 'By goal'))}</button>
      </div>` : ''}
      ${byGoal || byLv ? '' : trackBar()}
      <div class="wd-topics">${byLv ? lvCards : byGoal ? purps : cards}</div>
      <h3 class="wd-h3">${esc(t('게임으로 연습', 'Practice with games'))}</h3>
      <div class="wd-games">
        <button type="button" class="wd-game" data-act="game-quiz"><b>${ico('timer')}${esc(t('스피드 퀴즈', 'Speed quiz'))}</b><span>${esc(t('60초 동안 뜻 보고 고르기', '60 seconds, pick the word'))}</span></button>
        <button type="button" class="wd-game" data-act="game-match"><b>${ico('grid')}${esc(t('짝 맞추기', 'Match'))}</b><span>${esc(t('오늘의 낱말로 시간 재기', 'Today’s words, against the clock'))}</span></button>
      </div>`;
  }

  /* 주제 찾기 — 큰 주제 · 작은 주제 이름(한국어 · 영어)에서 찾는다. 낱말이 있는 칸만 */
  function topicSearchHtml(q) {
    const n = String(q || '').toLowerCase().replace(/\s|·/g, '');
    if (!n) return '';
    const hit = (x) => `${x.ko}${x.en}`.toLowerCase().replace(/\s|·/g, '').includes(n);
    const out = [];
    for (const tp of TOPICS) {
      if (hit(tp) && listFor(tp.id).length) out.push({ id: tp.id, name: t(tp.ko, tp.en), n: listFor(tp.id).length });
      for (const sb of tp.subs) { const id = `${tp.id}/${sb.id}`; if ((hit(sb) || hit(tp)) && subN(id)) out.push({ id, name: t(`${tp.ko} · ${sb.ko}`, `${tp.en} · ${sb.en}`), n: subN(id) }); }
    }
    return out.length ? out.slice(0, 24).map((x) => `<button type="button" class="wd-chip" data-act="topic" data-topic="${esc(x.id)}">${esc(x.name)} <em>${x.n}</em></button>`).join('')
      : `<p class="wd-none">${esc(t('그런 주제가 아직 없어요. 낱말 이름으로 찾으려면 위 검색 칸을 써 주세요.', 'No topic like that yet — use the search box above to find a word.'))}</p>`;
  }
  /* 주제 · 목적 · 과정 전체 화면 — 위는 표지(큰 제목 · 숫자 둘 · 단추 둘), 아래는 로드맵: 세션을 역처럼 한 줄로 잇고
     10역마다 구간(깃발)으로 끊는다. 지나온 역은 초록, 지금 역은 주황으로 크게, 앞으로 갈 역은 회색. 지금 구간만 펴 둔다 —
     193역을 다 펴면 끝이 안 보인다(운영자 요청: 지하철 · 게임 맵처럼 하나씩 클리어). */
  const STAGE = 10;
  const openStages = new Map();   // 주제 → 사람이 펴거나 접은 구간 번호들
  function drawTopic(topic) {
    const list = listFor(topic), ss = sessionsOf(topic);
    const name = topicName(topic);
    const gotW = list.filter((w) => learned(idOf(w))).length;
    const done = ss.map((s) => s.every((w) => learned(idOf(w))));
    const cur = done.indexOf(false);   // -1 이면 다 끝남
    const nStage = Math.ceil(ss.length / STAGE);
    const opened = openStages.get(topic) || new Set([Math.max(0, cur < 0 ? nStage - 1 : Math.floor(cur / STAGE))]);
    openStages.set(topic, opened);
    const [ic, h] = look(topic);
    const pct = list.length ? Math.round((gotW / list.length) * 100) : 0;
    const stop = (s, i) => {
      const g = s.filter((w) => learned(idOf(w))).length, st = done[i] ? 'done' : i === cur ? 'cur' : g ? 'part' : 'todo';
      return `<li class="wd-stop ${st}"><button type="button" data-act="session" data-topic="${esc(topic)}" data-n="${i}">
        <span class="wd-dot">${done[i] ? ico('check') : i + 1}</span>
        <span class="wd-stop-t"><b>${esc(sessionName(topic, i))}${i === cur ? `<em>${esc(t('지금 여기', 'You are here'))}</em>` : ''}</b>
          <small>${esc(s.slice(0, 5).map((w) => w.h).join(' · '))}${s.length > 5 ? ' …' : ''}</small></span>
        ${g && !done[i] ? `<span class="wd-stop-c">${g}/${s.length}</span>` : ''}</button></li>`;
    };
    const stages = Array.from({ length: nStage }, (_, k) => {
      const a = k * STAGE, b = Math.min(ss.length, a + STAGE), n = done.slice(a, b).filter(Boolean).length;
      const open = opened.has(k), clear = n === b - a;
      return `<section class="wd-stage${open ? ' open' : ''}${clear ? ' clear' : ''}">
        <button type="button" class="wd-stage-hd" data-act="stage" data-topic="${esc(topic)}" data-k="${k}" aria-expanded="${open}">
          <span class="wd-flag">${clear ? ico('check') : ico('flag')}</span>
          <b>${esc(t(`구간 ${k + 1}`, `Stage ${k + 1}`))}</b><small>${esc(t(`세션 ${a + 1}–${b}`, `Sessions ${a + 1}–${b}`))}</small>
          <span class="wd-stage-dots">${done.slice(a, b).map((x, j) => `<i class="${x ? 'on' : a + j === cur ? 'cur' : ''}"></i>`).join('')}</span>
          <span class="wd-stage-n">${n}/${b - a}</span></button>
        ${open ? `<ol class="wd-line">${ss.slice(a, b).map((s, j) => stop(s, a + j)).join('')}</ol>` : ''}
      </section>`;
    }).join('');
    /* 큰 주제 안의 작은 주제 — 칩으로 골라 그것만 외운다(낱말이 있는 칸만) */
    const tpo = !isSub(topic) && !GROUPED.has(topic) ? topicOf(topic) : null;
    const subs = tpo ? tpo.subs.map((sb) => ({ sb, n: subN(`${tpo.id}/${sb.id}`) })).filter((x) => x.n) : [];
    const back = isSub(topic) ? `<button type="button" class="wd-back" data-act="topic" data-topic="${esc(topic.split('/')[0])}">← ${esc(topicName(topic.split('/')[0]))}</button>`
      : `<button type="button" class="wd-back" data-tab="learn">← ${esc(t('주제', 'Topics'))}</button>`;
    return `${back}
      <div class="wd-cover" style="--h:${h}">
        <span class="wd-cover-ico" aria-hidden="true">${ic}</span>
        <h2 class="wd-cover-t">${esc(name)}</h2>
        <div class="wd-cover-nums">
          <div><b>${pct}%</b><span>${esc(t('외운 낱말', 'Words learnt'))}</span></div>
          <div><b>${list.length.toLocaleString()}</b><span>${esc(t('낱말', 'Words'))}</span></div>
          <div><b>${done.filter(Boolean).length}<small>/${ss.length}</small></b><span>${esc(t('클리어한 세션', 'Sessions cleared'))}</span></div>
        </div>
        <div class="wd-cover-btns">
          ${cur >= 0 ? `<button type="button" class="wd-btn wd-btn-big" data-act="session" data-topic="${esc(topic)}" data-n="${cur}">${esc(t(`${sessionName(topic, cur)} 시작`, `Start ${sessionName(topic, cur)}`))}${ico('arrow')}</button>` : `<p class="wd-cover-done">${esc(t('모든 세션을 클리어했어요!', 'Every session cleared!'))}</p>`}
        </div>
        <p class="wd-cover-d">${esc(topic === 'konglish' ? t('영어처럼 보이지만 영어로는 다르게 말하는 낱말이에요 — 집 · 옷 · 차 · 학교 · 가게 · 말로 묶었어요. 낱말마다 「영어로는」을 같이 보여 줘요.', 'Words that look English but are said differently in English — grouped into home, clothes, cars, school, shops and talk. Each word shows what to say in English.')
          : topic === WRITE ? t('비슷한 표현끼리 한 역이에요 — 덧붙이기 · 반대 · 원인 · 그래프 · 의견처럼 글에서 하는 일로 묶었어요.', 'Each stop groups similar expressions by what they do in an essay — adding, contrasting, cause, graphs, opinions.')
          : t('자주 나오는 낱말부터 10개씩 한 역이에요. 한 역씩 클리어해 나가요.', 'Ten words per stop, most frequent first. Clear them one stop at a time.'))}</p>
      </div>
      ${subs.length > 1 ? `<div class="wd-subs"><b>${esc(t('작은 주제로 골라 외우기', 'Pick a smaller topic'))}</b><div>${subs.map((x) => `<button type="button" class="wd-chip" data-act="topic" data-topic="${esc(`${tpo.id}/${x.sb.id}`)}">${esc(t(x.sb.ko, x.sb.en))} <em>${x.n}</em></button>`).join('')}</div></div>` : ''}
      <div class="wd-map">${stages}</div>`;
  }


  /* 세션을 고른 뒤: 낱말 미리 보기 + 공부 방식 셋 + 방향. */
  /* 낱말 묶음 화면 — 위에서부터 「무엇을 · 어떻게 · 무슨 낱말」. 방향(한국어 → 뜻)은 공부 방식의 설정이라 방식 바로 위에
     이름을 붙여 둔다 — 낱말 목록 위에 두었더니 눌러도 목록이 안 바뀌어 고장 난 것처럼 보였다(운영자 지적). */
  function drawPick() {
    const { words, title, back } = view.pick;
    /* 공부 방식은 셋만 크게 — 배우는 차례(보기 → 외우기 → 확인)로 번호를 붙인다(운영자 요청: 여섯은 많다).
       쓰기 · 받아쓰기 · 짝 맞추기는 지우지 않고 아래 「다른 방법」 한 줄로. */
    const MODES = [
      ['card', t('카드로 보기', 'Cards'), t('뒤집어 보며 처음 익히기', 'Flip through to meet the words')],
      ['learn', t('외우기', 'Learn'), t('고르기 → 직접 쓰기로 굳히기', 'Choose, then type to lock them in')],
      words.length >= 2 ? ['test', t('시험 보기', 'Test'), t('섞어서 풀고 점수 확인', 'Mixed questions, scored')] : ['write', t('쓰기', 'Write'), t('뜻 보고 한국어로', 'Type the Korean')],
    ];
    const MORE = [['write', t('쓰기', 'Write')], ['dict', t('받아쓰기', 'Dictation')], ['match', t('짝 맞추기', 'Match')]].filter(([k]) => !MODES.some((m) => m[0] === k));
    const shareable = words.some((w) => byHead.get(w.h) === w);
    return `<button type="button" class="wd-back" ${back}>← ${esc(t('뒤로', 'Back'))}</button>
      <div class="wd-pick-hd">${view.pick.folder ? `<span class="wd-folder-ico c${S.fd[view.pick.folder]?.c || 0}">${FOLDER_SVG}</span>` : ''}<h3 class="wd-h3 wd-h3-big">${esc(title)}</h3>
        ${view.pick.folder ? `<span class="wd-pick-tools"><button type="button" class="wd-link" data-act="frename">${ico('edit')}${esc(t('이름', 'Rename'))}</button><button type="button" class="wd-link" data-act="fdel">${ico('trash')}${esc(t('지우기', 'Delete'))}</button></span>` : ''}</div>
      ${view.pick.folder && !words.length ? `<p class="wd-none">${esc(t('아직 비어 있어요. 낱말 화면이나 세션에서 「+ 내 단어장」을 눌러 이 폴더를 고르세요.', 'Empty for now. Tap “+ My wordbook” on a word or session and pick this folder.'))}</p>` : ''}
      ${view.pick.intro ? `<p class="wd-pick-ask">${esc(t('미리보기 끝! 이제 어떻게 공부할까요?', 'Preview done — how do you want to study?'))}</p>` : ''}
      <div class="wd-pick-set">
        <span>${esc(t('문제 방향', 'Question side'))}</span>
        <div class="wd-seg" role="group" aria-label="${esc(t('문제 방향', 'Question side'))}">
          <button type="button" class="${S.dir === 'ko' ? 'on' : ''}" data-act="dir" data-dir="ko">${esc(t('한국어 → 뜻', 'Korean → meaning'))}</button>
          <button type="button" class="${S.dir === 'en' ? 'on' : ''}" data-act="dir" data-dir="en">${esc(t('뜻 → 한국어', 'Meaning → Korean'))}</button>
        </div>
      </div>
      <div class="wd-modes wd-modes3">${MODES.map(([k, name, sub], i) =>
        `<button type="button" class="wd-mode" data-act="go" data-mode="${k}"><span class="wd-mode-top">${ico(k)}<em>${i + 1}</em></span><b>${esc(name)}</b><span>${esc(sub)}</span></button>`).join('')}</div>
      <p class="wd-more-modes">${esc(t('다른 방법', 'Other ways'))}: ${MORE.map(([k, name]) => `<button type="button" class="wd-link" data-act="go" data-mode="${k}">${esc(name)}</button>`).join('<span aria-hidden="true">·</span>')}</p>
      <p class="wd-pick-n">${esc(t(`낱말 ${words.length}개`, `${words.length} words`))}</p>
      <div class="wd-list">${words.map((w) => wordRow(w, learned(idOf(w)) ? `<span class="wd-ok">${ico('check')}</span>` : '')).join('')}</div>
      <div class="wd-pick-foot">
        ${view.pick.folder ? '' : `<button type="button" class="wd-link" data-act="addall">${ico('plus')}${esc(t('모두 단어장에 담기', 'Save all to a wordbook'))}</button>`}
        <button type="button" class="wd-link" data-act="pdf">${ico('pdf')}${esc(t('PDF로 저장 · 인쇄', 'Save as PDF / print'))}</button>
        ${shareable ? `<button type="button" class="wd-link" data-act="share">${ico('link')}${esc(t('링크로 보내기', 'Share as a link'))}</button>` : ''}
      </div>`;
  }

  /* ── 단어장 폴더(운영자 레퍼런스: 폴더 고르기 창) ─────────────────────
     담기(+ 내 단어장)를 누르면 아래에서 「단어장 선택」 창이 올라와 여러 폴더에 한꺼번에 담는다. 낱말은 예전처럼 계정의
     단어장(words 표)에도 들어가고, 폴더는 외우기 기록(settings.vocab)에 붙어 기기 사이에 맞춰진다. */
  const FOLDER_SVG = '<svg class="wd-fsvg" viewBox="0 0 48 40" aria-hidden="true"><path d="M3 9a4 4 0 0 1 4-4h11.5l4 4.5H41a4 4 0 0 1 4 4V33a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path class="wd-fsvg-front" d="M3 15.5h42V33a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/></svg>';
  let sheet = null;   // { heads, sel:Set(폴더 id), had:Set(처음부터 다 들어 있던 폴더) }
  /* 사이트 안에서 뜨는 작은 창 — 브라우저 prompt · confirm 대신(운영자 요청: 따로 팝업 띄우지 말고 홈페이지 안에서).
     { title, msg?, input?: 처음 값, ro?: 읽기만, ok: 단추 글, danger?: 빨간 단추, done(값) } */
  let dlg = null;
  function ask(o) { dlg = o; draw(); }
  function drawDlg() {
    return `<div class="wd-dlg-bg" data-act="dlgx"></div>
      <div class="wd-dlg" role="dialog" aria-modal="true" aria-label="${esc(dlg.title)}">
        <b class="wd-dlg-t">${esc(dlg.title)}</b>
        ${dlg.msg ? `<p class="wd-dlg-m">${esc(dlg.msg)}</p>` : ''}
        ${dlg.input != null ? `<input class="wd-dlg-in" id="wdDlgIn" type="text" maxlength="${dlg.ro ? 500 : 30}" value="${esc(dlg.input)}"${dlg.ro ? ' readonly' : ''} autocomplete="off">` : ''}
        <div class="wd-dlg-b">
          ${dlg.ro ? '' : `<button type="button" class="wd-btn ghost" data-act="dlgx">${esc(t('취소', 'Cancel'))}</button>`}
          <button type="button" class="wd-btn${dlg.danger ? ' danger' : ''}" data-act="dlgok">${esc(dlg.ok)}</button>
        </div>
      </div>`;
  }
  const wordObj = (h) => byHead.get(h) || mineWords.find((w) => w.h === h) || (() => {
    const g = Object.values(D.gloss()).find((x) => x.head === h);
    return { h, p: g?.pos || '', l: 0, e: g?.en || '', s: '', t: [], u: [], x: [] };
  })();
  function openSheet(heads) {
    const had = new Set(folders().filter((f) => heads.every((h) => (f.w?.[h] || 0) > 0)).map((f) => f.id));
    const ids = heads.map((h) => byHead.get(h)).filter(Boolean).map(idOf);
    if (ids.length && ids.every(isStar)) had.add('*star');   // 별표도 폴더 하나로(운영자 결정 C)
    sheet = { heads, sel: new Set(had), had };
    draw();
  }
  function drawSheet() {
    const fs = folders();
    return `<div class="wd-sheet-bg" data-act="sheetx"></div>
      <div class="wd-sheet" role="dialog" aria-modal="true" aria-label="${esc(t('단어장 선택', 'Choose wordbooks'))}">
        <div class="wd-sheet-hd"><b>${esc(t('단어장 선택', 'Choose wordbooks'))}</b>
          <small>${esc(sheet.heads.length === 1 ? sheet.heads[0] : t(`낱말 ${sheet.heads.length}개`, `${sheet.heads.length} words`))}</small>
          <button type="button" class="wd-sheet-x" data-act="sheetx" aria-label="${esc(t('닫기', 'Close'))}">${ico('x')}</button></div>
        <div class="wd-folders">
          <button type="button" class="wd-folder new" data-act="fnew">${FOLDER_SVG}<span class="wd-fplus">${ico('plus')}</span><b>${esc(t('새 단어장', 'New'))}</b></button>
          ${sheet.heads.some((h) => byHead.has(h)) ? `<button type="button" class="wd-folder cstar${sheet.sel.has('*star') ? ' on' : ''}" data-act="fpick" data-id="*star" aria-pressed="${sheet.sel.has('*star')}">
            ${FOLDER_SVG}<span class="wd-fstar">${ico('star')}</span><span class="wd-fchk">${ico('check')}</span><b>${esc(t('별표', 'Starred'))}</b><small>${starIds().length}</small></button>` : ''}
          ${fs.map((f) => `<button type="button" class="wd-folder c${f.c}${sheet.sel.has(f.id) ? ' on' : ''}" data-act="fpick" data-id="${esc(f.id)}" aria-pressed="${sheet.sel.has(f.id)}">
            ${FOLDER_SVG}<span class="wd-fchk">${ico('check')}</span><b>${esc(f.n)}</b><small>${folderHeads(f).length}</small></button>`).join('')}
        </div>
        ${fs.length ? '' : `<p class="wd-sheet-p">${esc(t('「새 단어장」으로 폴더를 만들어 보세요 — 시험 대비 · 드라마 · 일할 때처럼 나눠 두면 좋아요.', 'Make a folder — e.g. exam prep, dramas, work.'))}</p>`}
        <button type="button" class="wd-btn wd-btn-big wd-sheet-save" data-act="fsave">${esc(t('저장하기', 'Save'))}</button>
      </div>`;
  }
  function toast(msg) {
    root.querySelector('.wd-toast')?.remove();
    const el = document.createElement('div'); el.className = 'wd-toast'; el.textContent = msg;
    root.appendChild(el); setTimeout(() => el.remove(), 2200);
  }
  function openFolder(id) {
    const f = S.fd[id]; if (!f || f.del) return;
    const words = folderHeads(f).map(wordObj).filter((w) => w.h);
    view = { tab: 'pick', pick: { words, from: null, folder: id, title: f.n, back: 'data-tab="mine"' } };
    mark('mine'); draw();
  }
  const folderTiles = () => `<div class="wd-sec-hd"><h3 class="wd-h3">${esc(t('내 단어장 폴더', 'My folders'))}</h3></div>
    <div class="wd-folders wd-folders-mine">
      <button type="button" class="wd-folder new" data-act="fnew">${FOLDER_SVG}<span class="wd-fplus">${ico('plus')}</span><b>${esc(t('새 단어장', 'New'))}</b></button>
      <button type="button" class="wd-folder cstar" data-act="starstudy">${FOLDER_SVG}<span class="wd-fstar">${ico('star')}</span><b>${esc(t('별표', 'Starred'))}</b><small>${esc(t(`${starIds().length}개`, `${starIds().length}`))}</small></button>
      ${folders().map((f) => `<button type="button" class="wd-folder c${f.c}" data-act="fopen" data-id="${esc(f.id)}">${FOLDER_SVG}<b>${esc(f.n)}</b><small>${esc(t(`${folderHeads(f).length}개`, `${folderHeads(f).length}`))}</small></button>`).join('')}
    </div>`;

  /* 낱말 묶음을 PDF(인쇄)로 — 노트 인쇄와 같은 자리(#ntPrintView · body.nt-printing, app.module.js)를 빌린다.
     라이브러리 없이 브라우저 인쇄 창의 「PDF로 저장」으로 — 한글 글꼴을 따로 심지 않아도 된다.
     1쪽 단어장(낱말 · 로마자 · 뜻 · 예문 · 외움 칸), 2쪽 스스로 시험(뜻 → 한국어 빈칸, 정답은 맨 아래 작게). */
  async function printSet(btn) {
    const box = document.getElementById('ntPrintView');
    if (!box) return;
    const { words, title } = view.pick;
    const old = btn.innerHTML;
    btn.innerHTML = ico('pdf') + esc(t('준비하는 중…', 'Preparing…'));
    await ensureEx(words);
    btn.innerHTML = old;
    const heads = words.filter((w) => byHead.get(w.h) === w).slice(0, SET_MAX).map((w) => w.h);
    /* 종이에 찍힐 주소 — 사람이 읽고 칠 수 있게 한글 그대로, 길면(12개 넘게) 「단어」 화면 주소만. */
    const link = heads.length && heads.length <= 12 ? `everykoreans.com/#words/set/${heads.join('.')}` : 'everykoreans.com/#words';
    const lv = (w) => lvTag(w).join(' · ');
    const rows = words.map((w, i) => `<tr>
        <td class="wdp-n">${i + 1}</td>
        <td class="wdp-w"><b>${esc(w.h)}</b><i>${esc(roman(w.h))}</i><small>${esc([w.p, lv(w)].filter(Boolean).join(' · '))}</small></td>
        <td class="wdp-m">${esc(mean(w))}</td>
        <td class="wdp-x">${w.x?.[0] ? `${esc(w.x[0][0])}<small>${esc(w.x[0][1] || '')}</small>` : ''}</td>
        <td class="wdp-c"><span></span></td></tr>`).join('');
    box.innerHTML = `<div class="wdp">
      <div class="wdp-hd"><span class="wdp-brand">${esc(t('치즈감자 단어장', 'CheesePotato wordbook'))}</span><span>${esc(new Date().toLocaleDateString(t('ko-KR', 'en-US')))}</span></div>
      <h1 class="wdp-title">${esc(title)}</h1>
      <p class="wdp-sub">${esc(t(`낱말 ${words.length}개 · 외운 낱말은 오른쪽 칸에 표시하세요`, `${words.length} words · tick the box when you know it`))}</p>
      <table class="wdp-t"><thead><tr><th></th><th>${esc(t('낱말', 'Word'))}</th><th>${esc(t('뜻', 'Meaning'))}</th><th>${esc(t('예문', 'Example'))}</th><th class="wdp-c">✓</th></tr></thead><tbody>${rows}</tbody></table>
      <section class="wdp-quiz">
        <h2>${esc(t('스스로 시험', 'Self-test'))}</h2>
        <p class="wdp-sub">${esc(t('뜻을 보고 한국어로 써 보세요.', 'Write the Korean word for each meaning.'))}</p>
        <ol>${words.map((w) => `<li><span>${esc(mean(w))}</span><em></em></li>`).join('')}</ol>
        <p class="wdp-ans">${esc(t('정답', 'Answers'))}: ${words.map((w, i) => `${i + 1} ${esc(w.h)}`).join(' · ')}</p>
      </section>
      <div class="wdp-ft"><span>${esc(t('치즈감자에서 소리 듣고 외우기', 'Listen and learn on CheesePotato'))} — ${esc(link)}</span></div>
    </div>`;
    D.track('단어PDF');
    document.body.classList.add('nt-printing');
    window.cpPdfName?.('단어장', title);   // PDF 파일 이름 — 치즈감자_단어장_<제목>(운영자 2026-12-18)
    window.print();
  }

  /* 낱말 묶음 공유 — 목록에 있는 낱말만 주소에 싣는다(#words/set/<낱말>.<낱말>…). 받은 사람은 로그인 없이 그 묶음을 바로 공부한다.
     서버에 아무것도 남기지 않는다 — 주소가 곧 묶음이다. 주소가 너무 길어지지 않게 SET_MAX 개까지. */
  const SET_MAX = 60;
  async function shareSet(btn) {
    const heads = view.pick.words.filter((w) => byHead.get(w.h) === w).slice(0, SET_MAX).map((w) => w.h);
    const url = `${location.origin}/#words/set/${heads.map(encodeURIComponent).join('.')}`;
    const title = t(`치즈감자 낱말 ${heads.length}개`, `${heads.length} Korean words — 치즈감자`);
    D.track('단어공유');
    try { if (navigator.share) { await navigator.share({ title, url }); return; } } catch (e) { if (e?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); btn.innerHTML = ico('check') + esc(t('링크를 복사했어요', 'Link copied')); }
    catch (e) { ask({ title: t('이 링크를 복사하세요', 'Copy this link'), input: url, ro: true, ok: t('닫기', 'Close'), done: () => draw() }); }
  }
  function openSet(raw) {
    const words = [...new Set(raw.split('.').map((x) => { try { return decodeURIComponent(x); } catch (e) { return ''; } }))]
      .map((h) => byHead.get(h)).filter(Boolean).slice(0, SET_MAX);
    if (!words.length) { view = { tab: 'home' }; return; }
    view = { tab: 'pick', pick: { words, from: null, title: t(`받은 낱말 ${words.length}개`, `Shared set — ${words.length} words`), back: 'data-tab="home"' } };
  }

  /* 담을 모양 — 원본 낱말 id(vocab_id)와 담은 곳을 같이 적는다(docs/plans/vocab-plan.md 5층 「내 단어장 연동」). */
  function toSave(h) {
    const w = byHead.get(h), g = w ? null : Object.values(D.gloss()).find((x) => x.head === h);
    return { word: h, meaning: w ? w.e : (g?.en || ''), tag: w?.p || g?.pos || null, vocab_id: w ? idOf(w) : null, source: 'words' };
  }

  /* 내 단어장 탭. 로그인했으면 계정의 단어장(앱과 같은 words 표), 아니면 이 브라우저에 담아 둔 것.
     목록을 받아 오는 동안 자리만 그려 두고, 오면 채운다. */
  let mineWords = [];
  function drawMine() {
    D.myWords().then((res) => {
      const box = root.querySelector('#wdMine');
      if (!box) return;
      const rows = res.rows || [];
      /* 공부 판은 VOCAB 모양을 쓴다. 목록에 있는 낱말은 그대로, 없는 것(직접 적은 낱말)은 뜻만 가진 모양으로. */
      mineWords = rows.map((r) => byHead.get(r.word) || { h: r.word, p: r.tag || '', l: 0, e: r.meaning || '', s: '', t: [], u: [], x: [] })
        .filter((w) => mean(w));
      box.innerHTML = `<div class="wd-sec-hd"><h3 class="wd-h3">${esc(t(`담은 낱말 ${rows.length}개`, `Saved words — ${rows.length}`))}</h3>${res.signedIn ? `<button type="button" class="wd-more" data-act="wordbook">${esc(t('편집하기', 'Edit'))}${ico('chev')}</button>` : ''}</div>` +
        (res.signedIn ? '' : `<div class="wd-card hot"><p>${esc(t('로그인하지 않아도 담을 수 있어요. 로그인하면 계정으로 옮겨져서 다른 기기와 앱에서도 보여요.', 'You can save without signing in. Sign in and they move to your account — on every device and in the app.'))}</p>
          <button type="button" class="wd-btn" data-act="login">${esc(t('로그인', 'Sign in'))}</button></div>`) +
        (rows.length ? `${mineWords.length ? `<button type="button" class="wd-play" data-act="mystudy"><span class="wd-play-i">${ico('play')}</span>${esc(t('공부하기', 'Study'))}</button>` : ''}
          <div class="wd-list">${rows.map((r) => { const w = byHead.get(r.word); return `<button type="button" class="wd-row" data-word="${esc(r.word)}"><b>${esc(r.word)}</b><span class="wd-pos">${esc(r.tag || '')}</span>${w ? `<span class="wd-lv">${trackName(trackOf(w))}</span>` : ''}<span class="wd-mean">${esc(r.meaning || '')}</span></button>`; }).join('')}</div>`
          : `<p class="wd-none">${esc(t('아직 담은 낱말이 없어요. 낱말 화면이나 세션에서 「+ 내 단어장」을 눌러 보세요.', 'Nothing saved yet. Tap “+ My wordbook” on a word or a session.'))}</p>`) +
        '';
    }).catch(() => { const box = root.querySelector('#wdMine'); if (box) box.innerHTML = `<p class="wd-none">${esc(t('단어장을 불러오지 못했어요.', 'Could not load your wordbook.'))}</p>`; });
    return folderTiles() + `<div id="wdMine"><p class="wd-none">${esc(t('불러오는 중…', 'Loading…'))}</p></div>`;
  }

  /* 콩글리시 한 줄 — 「hand phone 처럼 보이지만 영어로는 cell phone」. 헷갈림을 바로 잡는 게 이 낱말의 핵심이라 뜻 바로 아래에 둔다. */
  const kgLine = (w) => (w.k ? `<p class="wd-kg"><em>${esc(t('콩글리시', 'Konglish'))}</em>${esc(t(`「${w.k[0]}」처럼 보이지만 영어로는 「${w.k[1]}」`, `Looks like “${w.k[0]}”, but in English say “${w.k[1]}”`))}</p>` : '');
  function drawWord(h) {
    const w = byHead.get(h);
    if (!w) {
      const g = D.gloss();
      const v = Object.values(g).find((x) => x.head === h);
      if (!v) return `<p class="wd-none">${esc(t('이 낱말은 아직 없어요.', 'We don’t have this word yet.'))}</p>`;
      setTimeout(() => moreFromDict(h), 0);
      return `<div class="wd-word">
        <div class="wd-word-h"><b>${esc(h)}</b><button type="button" class="dict-say" data-say="${esc(h)}" aria-label="${esc(t('발음 듣기', 'Play'))}">${icon}</button></div>
        <div class="wd-word-meta">${esc(v.pos || '')}</div>
        <p class="wd-word-en">${esc(v.en || '')}</p>
        <div id="wdMore"></div>
        <div class="wd-word-act"><button type="button" class="wd-btn ghost" data-act="add" data-h="${esc(h)}">${esc(t('+ 내 단어장', '+ My wordbook'))}</button></div>
        <p class="wd-note">${esc(t('사전 낱말이에요. TOPIK 필수 목록에는 없어요.', 'A dictionary word — not on the TOPIK essentials lists.'))}</p>
      </div>`;
    }
    const id = idOf(w);
    needEx(w);
    /* 단어 한 장 — 탭(뜻 · 여러 뜻 · 어원 · 관련 말 · AI 질문) + 아래 고정 단추(발음 연습 · 다음 낱말)
       (운영자 2026-10-07 참고 이미지: 단어 앱의 뜻 · 하이라이트 · 어원 · AI 질문 답변). 없는 탭은 안 보인다. */
    const tab = view.wtab || 'mean';
    const rel = w.r ? Object.entries(w.r).map(([k, v]) => `<div class="wd-relrow"><em>${esc({ syn: t('비슷한 말', 'Similar'), ant: t('반대말', 'Opposite'), hon: t('높임말', 'Honorific') }[k])}</em><div>${
      v.map((x) => byHead.has(x) || Object.values(D.gloss()).some((g) => g.head === x) ? `<button type="button" class="wd-chip" data-word="${esc(x)}">${esc(x)}</button>` : `<span class="wd-chip off">${esc(x)}</span>`).join('')}</div></div>`).join('') : '';
    const topics = w.t.map((x) => { const [a, b] = x.split('/'); const tp = topicOf(a); const sb = tp?.subs.find((y) => y.id === b); return tp ? `<button type="button" class="wd-chip" data-act="topic" data-topic="${esc(sb ? x : a)}">${esc(t(tp.ko, tp.en))}${sb ? ' · ' + esc(t(sb.ko, sb.en)) : ''}</button>` : ''; }).join('');
    const pos = TRACKS[trackOf(w)].indexOf(w);
    const [, hue] = look(w.t[0]?.split('/')[0]);
    const senses = sensesCache.get(w.h);
    if (tab === 'senses' && senses === undefined) loadSenses(w.h);
    /* 우리 TOPIK 문항에서 쓰인 문장(topik-refs/, tools/build-topik-refs.mjs) — 낱말을 열 때 받아 두고, 있으면 탭이 생긴다 */
    const refs = refsCache.get(w.h);
    if (refs === undefined) loadRefs(w.h);
    const sameHanja = w.j ? [...w.j].map((ch, k) => ({ ch, rd: [...w.h][k] || '', others: hanjaWords(ch, w.h) })) : [];
    const tabs = [['mean', t('뜻', 'Meaning')], refs ? ['topik', t(`TOPIK에서 · ${refs.n}`, `In TOPIK · ${refs.n}`)] : null, ['senses', t('여러 뜻', 'More senses')], w.j ? ['origin', t('어원 · 한자', 'Origin')] : null,
      rel || topics ? ['rel', t('관련 말', 'Related')] : null, ['ai', t('AI 질문', 'Ask AI')]].filter(Boolean);
    let body = '';
    if (tab === 'mean') body = `<div class="wd-mcard"><p class="wd-word-en">${esc(w.e)}</p>${w.s && w.s !== w.e ? `<p class="wd-word-s">${esc(w.s)}</p>` : ''}${kgLine(w)}
        <ul class="wd-ex">${w.x.map(([ko, en]) => `<li><span>${esc(ko)}<button type="button" class="dict-say" data-say="${esc(ko)}" aria-label="${esc(t('예문 듣기', 'Play example'))}">${icon}</button></span><small>${esc(en)}</small></li>`).join('')}</ul>
        ${w.r?.syn?.length ? `<div class="wd-relrow mini"><em>${esc(t('비슷한 말', 'Similar'))}</em><div>${w.r.syn.slice(0, 3).map((x) => `<button type="button" class="wd-chip" data-word="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}</div>`;
    if (tab === 'senses') body = senses === undefined ? `<p class="wd-none">${esc(t('불러오는 중…', 'Loading…'))}</p>`
      : senses?.length ? `<ol class="wd-senses">${senses.map(([ko, en]) => `<li><b>${esc(ko)}</b>${en ? `<small>${esc(en)}</small>` : ''}</li>`).join('')}</ol><p class="wd-note">${esc(t('국립국어원 사전 뜻풀이에서 왔어요.', 'From the National Institute of Korean Language dictionary.'))}</p>`
      : `<p class="wd-none">${esc(t('이 낱말은 뜻이 하나예요 — 「뜻」 탭을 봐 주세요.', 'This word has one main sense — see “Meaning”.'))}</p>`;
    if (tab === 'topik' && refs) {
      const SK = { reading: t('읽기', 'Reading'), listening: t('듣기', 'Listening'), writing: t('쓰기', 'Writing') };
      const key = /^(동사|형용사)$/.test(w.p) && w.h.endsWith('다') ? w.h.slice(0, -1) : w.h;
      const mark = (txt) => esc(txt).split(esc(key)).join(`<mark>${esc(key)}</mark>`);
      body = `<p class="wd-note">${esc(t(`치즈감자 TOPIK 문항 ${refs.n}곳에 나와요. 누르면 그 문제를 풀어 볼 수 있어요.`, `Appears in ${refs.n} of our TOPIK questions. Tap one to try it.`))}</p>` +
        `<ul class="wd-tref">${refs.r.map(([e, sk, id, txt]) => `<li><button type="button" data-act="topikref" data-p="topik/${esc(e)}/${esc(sk)}/${esc(id)}"><span class="wd-tref-k">TOPIK ${esc(e)} · ${esc(SK[sk] || sk)}</span><span class="wd-tref-s">${mark(txt)}</span><span class="wd-tref-go">${esc(t('문제 풀기', 'Try it'))} →</span></button></li>`).join('')}</ul>` +
        `<p class="wd-note">${esc(t('문항은 모두 치즈감자가 만든 연습 문제예요(기출 아님).', 'All questions are original practice items (not past papers).'))}</p>`;
    }
    if (tab === 'origin') body = `<div class="wd-origin"><div class="wd-hanja">${esc(w.j)}</div><p class="wd-note">${esc(t('한자어예요 — 글자마다 다른 낱말에도 나와요. 같은 한자를 알면 새 낱말을 짐작할 수 있어요.', 'A Sino-Korean word — each character shows up in other words too.'))}</p>` +
      sameHanja.map((x) => `<div class="wd-hj"><span class="wd-hj-ch">${esc(x.ch)}<small>${esc(x.rd)}</small></span><div>${x.others.length ? x.others.map((o) => `<button type="button" class="wd-chip" data-word="${esc(o.h)}">${esc(o.h)} <em>${esc(o.j)}</em></button>`).join('') : `<span class="wd-none">${esc(t('같은 한자를 쓰는 낱말이 아직 없어요', 'No other words with this character yet'))}</span>`}</div></div>`).join('') + '</div>';
    if (tab === 'rel') body = (rel ? `<div class="wd-rels2">${rel}</div>` : '') + (topics ? `<div class="wd-relrow"><em>${esc(t('주제', 'Topics'))}</em><div>${topics}</div></div>` : '');
    if (tab === 'ai') {
      const qs = [t(`「${w.h}」는 언제 써요?`, `When do I use “${w.h}”?`), t(`「${w.h}」로 예문을 더 만들어 주세요.`, `Give me more examples with “${w.h}”.`),
        w.r?.syn?.[0] ? t(`「${w.h}」와 「${w.r.syn[0]}」는 어떻게 달라요?`, `How is “${w.h}” different from “${w.r.syn[0]}”?`) : t(`「${w.h}」와 비슷한 말은 뭐예요?`, `What words are similar to “${w.h}”?`)];
      const a = aiCache.get(w.h);
      body = `<div class="wd-ai"><div class="wd-ai-qs">${qs.map((q) => `<button type="button" class="wd-chip" data-act="askai" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>` +
        `<form class="wd-ai-f" data-act="askform"><input id="wdAiQ" type="text" autocomplete="off" placeholder="${esc(t(`「${w.h}」에 대해 물어보기`, `Ask about “${w.h}”`))}"><button type="submit" class="wd-btn">${esc(t('묻기', 'Ask'))}</button></form>` +
        (a ? `<div class="wd-ai-a"><b>${esc(a.q)}</b><p>${esc(a.text)}</p></div>` : '') +
        `<p class="wd-note">${esc(t('한국어 도우미와 같은 AI예요(하루 한도 같이 씀).', 'Same AI as the Korean helper (shares the daily limit).'))}</p></div>`;
    }
    const nextH = TRACKS[trackOf(w)][pos + 1]?.h;
    /* 낱말 한 장(운영자 2026-11-22 시안 D): 왼쪽 본문(낱말 · 탭 · 단추 한 줄), 오른쪽 곁칸(관련 말 · 주제 · 책) */
    const relList = w.r ? Object.entries(w.r).flatMap(([k, v]) => v.map((x) => [k, x])) : [];
    const RK = { syn: t('비슷한 말', 'Similar'), ant: t('반대말', 'Opposite'), hon: t('높임말', 'Honorific') };
    const side = '<aside class="wd-aside">' +
      (relList.length ? `<section class="wd-box"><h3>${esc(t('관련 말', 'Related words'))}</h3><ul class="wd-go">${relList.slice(0, 6).map(([k, x]) =>
        `<li><button type="button" data-word="${esc(x)}">${esc(x)} <small>${esc(RK[k] || '')}</small><span>→</span></button></li>`).join('')}</ul></section>` : '') +
      (w.t.length ? `<section class="wd-box"><h3>${esc(t('같은 주제', 'Same topic'))}</h3><ul class="wd-go">${w.t.slice(0, 3).map((x) => { const [a, b] = x.split('/'); const tp = topicOf(a); const sb = tp?.subs.find((y) => y.id === b);
        return tp ? `<li><button type="button" data-act="topic" data-topic="${esc(sb ? x : a)}">${esc(t(tp.ko, tp.en))}${sb ? ' · ' + esc(t(sb.ko, sb.en)) : ''}<span>→</span></button></li>` : ''; }).join('')}</ul></section>` : '') +
      (D.bookBox ? D.bookBox([trackOf(w) === 'topik2' ? 'topik2-vocab-1000' : 'topik1-vocab'], 'word', t('책으로 이어서', 'Workbook')) : '') + '</aside>';
    return `<div class="wd-lay wd-lay-w"><div class="wd-word wd-word2" style="--h:${hue}">
      <div class="wd-word-top">
        <div class="wd-w2-head"><div><b class="wd-w2-h">${esc(w.h)}</b><span class="wd-rom">[${esc(roman(w.h))}]</span></div>
          <div class="wd-w2-ic"><button type="button" class="dict-say wd-say-big" data-say="${esc(w.h)}" aria-label="${esc(t('발음 듣기', 'Play'))}">${icon}</button>
          <button type="button" class="wd-star${isStar(id) ? ' on' : ''}" data-act="star" data-id="${esc(id)}" aria-label="${esc(t('별표', 'Star'))}">${isStar(id) ? '★' : '☆'}</button></div></div>
        <div class="wd-word-meta"><span class="wd-pill pos">${esc(w.p || '')}</span>${lvTag(w).map((x, k) => `<span class="wd-pill ${k ? 'tp' : 'lv'}">${esc(x)}</span>`).join('')}${learned(id) ? `<span class="wd-pill ok">✓ ${esc(t('외움', 'Learned'))}</span>` : ''}</div>
      </div>
      <div class="wd-w2-tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" data-act="wtab" data-k="${k}">${esc(l)}</button>`).join('')}</div>
      <div class="wd-w2-body">${body}</div>
      <div class="wd-w2-more">
        <button type="button" class="wd-btn ghost" data-act="session" data-topic="all" data-track="${trackOf(w)}" data-n="${Math.floor(pos / SESSION)}">${esc(t('이 낱말이 든 세션 외우기', 'Learn its session'))}</button>
        <button type="button" class="wd-btn ghost" data-act="add" data-h="${esc(w.h)}">${esc(t('+ 내 단어장', '+ My wordbook'))}</button>
      </div>
      <div class="wd-w2-bar">
        <button type="button" class="wd-w2-pron" data-act="pron" data-h="${esc(w.h)}">${esc(t('발음 연습', 'Pronounce'))}</button>
        ${nextH ? `<button type="button" class="wd-w2-next" data-word="${esc(nextH)}">${esc(t('다음 낱말', 'Next word'))} →</button>` : ''}
      </div>
    </div>${side}</div>`;
  }
  /* 여러 뜻 — 국어사전 뜻풀이(glossary-senses). 한 번 받으면 기억 */
  const sensesCache = new Map(), aiCache = new Map(), refsCache = new Map();
  /* TOPIK 쓰임 — 낱말 이름으로 나눈 조각 하나만 받는다(build-topik-refs 와 같은 나눔) */
  const refBucket = (h) => { let s = 0; for (const c of h) s = (s * 31 + c.codePointAt(0)) >>> 0; return String(s % 40).padStart(2, '0'); };
  function loadRefs(h) { refsCache.set(h, null); D.loadRefs?.(refBucket(h)).then((R) => { refsCache.set(h, R?.[h] || null); if (R?.[h] && view.tab === 'word' && view.h === h) draw(); }, () => {}); }
  function loadSenses(h) { D.loadSenses().then((all) => { sensesCache.set(h, all?.[h] || null); if (view.tab === 'word' && view.h === h) draw(); }, () => { sensesCache.set(h, null); draw(); }); }
  /* 같은 한자를 쓰는 낱말 — 그 글자가 든 한자어(자주 나오는 차례), 8개까지 */
  let HJ = null;
  function hanjaWords(ch, self) {
    if (!HJ) { HJ = new Map(); for (const w of ALL) if (w.j) for (const c of new Set(w.j)) { if (!HJ.has(c)) HJ.set(c, []); HJ.get(c).push(w); } }
    return (HJ.get(ch) || []).filter((w) => w.h !== self).slice(0, 8).map((w) => ({ h: w.h, j: w.j }));
  }
  /* 사전 낱말은 국어사전 화면이 쓰던 뜻풀이 · 예문을 그대로 붙인다. */
  async function moreFromDict(h) {
    const [ex, senses] = await Promise.all([D.loadExamples(), D.loadSenses()]);
    const box = root.querySelector('#wdMore');
    if (!box) return;
    const e = ex[h], s = senses[h];
    box.innerHTML = (e ? `<ul class="wd-ex"><li><span>${esc(e.ex)}<button type="button" class="dict-say" data-say="${esc(e.ex)}">${icon}</button></span><small>${esc(e.en)}</small></li></ul>` : '') +
      (s && s.length ? `<ol class="dict-sense-list">${s.map(([ko, en]) => `<li><span class="dict-sense-ko">${esc(ko)}</span>${en ? `<span class="dict-sense-en">${esc(en)}</span>` : ''}</li>`).join('')}</ol>` : '');
  }

  function drawSearch() {
    if (!query.trim()) return drawHome();
    const { list, fix } = search(query);
    lastHits = list.slice(0, 60);
    if (sel >= lastHits.length) sel = lastHits.length - 1;
    /* 친 글자가 표제어 안에 그대로 있으면 그 부분을 칠해 준다 — 왜 이 낱말이 나왔는지 보이게. */
    const qn = norm(query);
    const hl = (h) => { const i = qn ? h.indexOf(qn) : -1; return i < 0 ? esc(h) : `${esc(h.slice(0, i))}<mark>${esc(h.slice(i, i + qn.length))}</mark>${esc(h.slice(i + qn.length))}`; };
    const rows = lastHits.map((e, i) => `<button type="button" class="wd-row${i === sel ? ' sel' : ''}" data-word="${esc(e.h)}">
      <b>${hl(e.h)}</b><span class="wd-pos">${esc(e.p || '')}</span>${e.w ? `<span class="wd-lv">${trackName(trackOf(e.w))}</span>` : ''}
      <span class="wd-mean">${esc(e.w ? mean(e.w) : e.en.split(';')[0])}</span></button>`).join('');
    return (fix ? `<p class="wd-fix">${esc(t('이것을 찾으셨나요?', 'Did you mean'))} <button type="button" class="wd-chip" data-word="${esc(fix.h)}">${esc(fix.h)}</button></p>` : '') +
      (list.length ? `<p class="wd-count">${esc(t(`${list.length}개 찾음`, `${list.length} found`))}${list.length > lastHits.length ? esc(t(' · 앞 60개', ' · first 60')) : ''}</p><div class="wd-list" id="wdHits">${rows}</div>`
        : `<p class="wd-none">${esc(t(`"${query}" 와 맞는 낱말이 없어요.`, `Nothing matches "${query}".`))}</p>`);
  }

  function drawStar() {
    const list = starIds().map((id) => byId.get(id)).filter(Boolean);
    if (!list.length) return `<p class="wd-none">${esc(t('별표한 낱말이 없어요. 카드나 낱말 화면에서 ☆ 를 누르면 여기 모여요.', 'No starred words yet. Tap ☆ on a card or word page to collect hard ones here.'))}</p>`;
    return `<button type="button" class="wd-btn" data-act="starstudy">${esc(t(`별표 ${list.length}개 공부하기`, `Study ${list.length} starred`))}</button>
      <div class="wd-list">${list.map((w) => wordRow(w)).join('')}</div>`;
  }

  /* 하루 양 — 「한 번에 복습」 · 「하루 새 낱말」. 눌러서 바꾼다(기기에 저장). */
  function capsHtml() {
    const c = caps();
    const row = (k, label, opts, cur, fmt) => `<div class="wd-cap"><span>${esc(label)}</span>${opts.map((v) => `<button type="button" class="${v === cur ? 'on' : ''}" data-act="cap" data-k="${k}" data-v="${v}">${esc(fmt(v))}</button>`).join('')}</div>`;
    return `<div class="wd-caps"><h3 class="wd-h3">${esc(t('하루 양 정하기', 'Daily amount'))}</h3>
      ${row('rev', t('한 번에 복습', 'Review per round'), CAP_REV, c.rev, (v) => (v ? String(v) : t('전부', 'All')))}
      ${row('add', t('하루 새 낱말', 'New words a day'), CAP_ADD, c.add, (v) => (v ? String(v) : t('제한 없음', 'No limit')))}
      <p class="wd-cap-note">${esc(t('복습이 너무 쌓이면 한 번에 하는 양을 줄여 보세요. 새 낱말 목표를 넘어도 막지는 않고 알려만 드려요.', 'If reviews pile up, lower the round size. Passing the new-word goal never blocks you — you just get a note.'))}</p></div>`;
  }

  function drawReview() {
    const d = due();
    if (!d.length) return `<p class="wd-none">${esc(t('오늘 복습할 낱말이 없어요. 새 낱말을 외우면 1 · 3 · 7 · 14 · 30일 뒤에 다시 불러 드려요(잘 아는 낱말은 더 길게, 자주 틀리는 낱말은 더 짧게).', 'Nothing due today. New words come back after 1, 3, 7, 14 and 30 days (longer for words you know well, shorter for ones you miss).'))}</p>`;
    return `<p class="wd-lead">${esc(t(`오늘 다시 볼 낱말 ${d.length}개`, `${d.length} words due today`))}</p>${capsHtml()}
      <button type="button" class="wd-btn" data-act="review">${esc(t('복습 시작', 'Start review'))}</button>
      <div class="wd-list">${d.slice(0, 50).map((w) => wordRow(w)).join('')}</div>`;
  }

  function drawStats() {
    const total = VOCAB.length, got = VOCAB.filter((w) => learned(idOf(w))).length;
    const now = today();
    const week = Array.from({ length: 14 }, (_, i) => now - 13 + i);
    const max = Math.max(1, ...week.map((d) => S.days[d] || 0));
    const weak = Object.entries(S.w).filter(([id, v]) => v[3] >= 2 && v[3] > v[2] && byId.has(id))
      .sort((a, b) => b[1][3] - a[1][3]).slice(0, 20).map(([id]) => byId.get(id));
    return `${capsHtml()}<div class="wd-stats">
      <div><b>${got.toLocaleString()}</b><span>${esc(t('외운 낱말', 'Words learned'))}</span></div>
      <div><b>${streak()}</b><span>${esc(t('연속 일수', 'Day streak'))}</span></div>
      <div><b>${S.days[now] || 0}</b><span>${esc(t('오늘 푼 수', 'Answered today'))}</span></div>
      <div><b>${due().length}</b><span>${esc(t('오늘 복습', 'Due today'))}</span></div>
    </div>
    <div class="wd-week" aria-label="${esc(t('최근 14일', 'Last 14 days'))}">${week.map((d) => `<i style="height:${Math.round(((S.days[d] || 0) / max) * 100)}%" title="${dayStr(d)} · ${S.days[d] || 0}"></i>`).join('')}</div>
    <h3 class="wd-h3">${esc(t('주제별 진도', 'By topic'))}</h3>
    <div class="wd-tprog">${[['all', t(`${trackName(S.track)} 필수`, `${trackName(S.track)} essentials`)], ...TOPICS.map((x) => [x.id, t(x.ko, x.en)])].map(([id, name]) => {
      const list = listFor(id); if (!list.length) return '';
      const g = list.filter((w) => learned(idOf(w))).length;
      return `<button type="button" data-act="topic" data-topic="${esc(id)}"><span>${esc(name)}</span><em>${g} / ${list.length}</em>${bar(g, list.length)}</button>`;
    }).join('')}</div>
    ${weak.length ? `<h3 class="wd-h3">${esc(t('자주 틀리는 낱말', 'Words you often miss'))}</h3><div class="wd-list">${weak.map((w) => wordRow(w)).join('')}</div>` : ''}
    <button type="button" class="wd-open-wb" data-act="dash"><b>${esc(t('단어장 대시보드', 'Wordbook dashboard'))}</b><span>${esc(t('담은 낱말 통계 · 목표 D-day · 앱과 같은 기록(로그인)', 'Saved-word stats, goal countdown — same as the app (sign in)'))}</span><em>→</em></button>
    <p class="wd-note">${esc(t('외우기 기록은 로그인하면 다른 기기에서도 이어져요.', 'Sign in and your progress follows you to other devices.'))}</p>`;
  }

  /* ── 공부 판 ───────────────────────────────────────────── */
  /* 판이 끝났다 — 「오늘」 카드(app.module.js tdMark)에 알린다. 내 길 세션(from 이 있는 판)은 「오늘의 낱말」,
     복습 · 별표 · 폴더 판은 「복습」 칸. */
  function sessionEnd() { D.track('단어세션끝'); D.today?.(run?.from ? 'words' : 'review', run?.from?.topic && run.from.topic !== 'all' ? run.from.topic : null); }
  function startRun(words, mode, from) {
    if (!words.length) return;
    run = { mode, from, words, dir: S.dir, i: 0, flip: false, res: {}, q: [], cur: null, fb: null, answered: 0, score: 0 };
    if (mode === 'card') run.q = words.map((w) => ({ w }));
    else if (mode === 'test') run.q = makeTest(words);
    else if (mode !== 'match') run.q = words.map((w) => ({ w, stage: mode === 'learn' ? 0 : 1, miss: 0, dict: mode === 'dict' }));
    run.total = mode === 'test' ? run.q.length : words.length;
    if (mode === 'match') run.match = makeMatch(words);
    else { run.cur = run.q.shift(); if (mode !== 'card') makeChoices(); }
    view = { tab: 'study' };
    D.track(from === 'review' ? '단어복습시작' : '단어세션시작');
    draw();
    window.scrollTo({ top: 0 });   // 방식 단추가 아래쪽에 있어서, 안 올리면 판의 머리(✕ · 진도 · 시계)가 화면 밖에서 시작한다
  }
  /* 시험 보기 — 유형을 섞은 문제(뜻 고르기 · 낱말 고르기 · 쓰기 · 받아쓰기). 낱말이 적으면 한 낱말이 두 유형으로
     나온다. 한 번씩만 묻고(틀려도 다시 넣지 않는다) 끝에 점수를 낸다. */
  function makeTest(words) {
    const kinds = ['mc-ko', 'mc-en', 'type', 'dict'];
    const n = words.length >= 10 ? 20 : Math.max(words.length * 2, 4);
    const items = [];
    for (let i = 0; i < n; i++) {
      const w = words[i % words.length], k = kinds[(i + Math.floor(i / words.length)) % 4];
      items.push({ w, stage: k.startsWith('mc') ? 0 : 1, dir: k === 'mc-en' ? 'en' : 'ko', dict: k === 'dict', miss: 0, test: true });
    }
    return items.sort(() => Math.random() - 0.5);
  }
  /* 짝 맞추기 — 낱말 6개(12칸). 시간을 잰다. 외우기 기록(상자)은 건드리지 않는다 — 보고 맞히는 놀이라서. */
  function makeMatch(words) {
    const pick = words.length > 6 ? [...words].sort(() => Math.random() - 0.5).slice(0, 6) : words;
    const tiles = pick.flatMap((w) => [{ k: idOf(w), text: w.h, ko: true }, { k: idOf(w), text: mean(w), ko: false }])
      .sort(() => Math.random() - 0.5);
    return { pick, tiles, sel: -1, gone: new Set(), bad: null, miss: 0, t0: Date.now(), end: 0 };
  }
  function makeChoices() {
    const c = run.cur;
    if (!c || c.stage !== 0 || c.opts) return;
    const w = c.w;
    const same = VOCAB.filter((x) => x !== w && x.p === w.p && mean(x) !== mean(w) && x.h !== w.h);
    const pool = same.length >= 3 ? same : VOCAB.filter((x) => x !== w && mean(x) !== mean(w));
    const pick = [];
    while (pick.length < 3) { const x = pool[Math.floor(Math.random() * pool.length)]; if (!pick.includes(x)) pick.push(x); }
    c.opts = [w, ...pick].sort(() => Math.random() - 0.5);
  }
  /* 진도는 「끝낸 낱말 수」로 센다 — 틀려서 다시 넣은 차례까지 세면 막대가 뒤로 간다. */
  const doneCount = () => (run.mode === 'test' ? run.answered : Object.keys(run.res).length);

  function drawMatch() {
    const m = run.match;
    const secs = ((m.end || Date.now()) - m.t0) / 1000;
    /* 머리 — 짝 점(맞춘 만큼 채움) · 큰 시계 칩. 막대 대신 점이라 「몇 개 남았나」가 바로 보인다(퀴즐릿 매치 · 듀오링고 짝 맞추기 참고) */
    const head = `<div class="wd-study-hd wm-hd"><button type="button" class="wd-x" data-act="quit" aria-label="${esc(t('그만하기', 'Quit'))}">✕</button>
      <span class="wm-dots" aria-label="${esc(t(`짝 ${m.gone.size / 2} / ${m.pick.length}`, `${m.gone.size / 2} of ${m.pick.length} pairs`))}">${m.pick.map((_, j) => `<i class="${j < m.gone.size / 2 ? 'on' : ''}"></i>`).join('')}</span>
      <span class="wm-clock" id="wdTimer">${ico('timer')}<b>${secs.toFixed(1)}${esc(t('초', 's'))}</b></span></div>`;
    if (m.end) {
      const key = 'cp-words-match-best';
      let best = null;
      try { best = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
      const isBest = m.newBest;
      return `<div class="wd-done"><b class="wd-big wd-big-ico">${ico(isBest ? 'trophy' : 'bolt')}</b>
        <h3>${esc(t(`${secs.toFixed(1)}초!`, `${secs.toFixed(1)} s!`))}</h3>
        <p>${esc(isBest ? t('새 최고 기록이에요!', 'New personal best!') : best ? t(`최고 기록 ${best.toFixed(1)}초`, `Best: ${best.toFixed(1)} s`) : '')}${m.miss ? esc(t(` · 틀린 짝 ${m.miss}번`, ` · ${m.miss} wrong tries`)) : ''}</p>
        <div class="wd-word-act">
          <button type="button" class="wd-btn" data-act="rematch">${esc(t('한 번 더', 'Play again'))}</button>
          <button type="button" class="wd-btn ghost" data-tab="home">${esc(t('오늘 화면으로', 'Back to Today'))}</button>
        </div></div>`;
    }
    /* 두 줄(낱말 | 뜻)로 나눠 보인다 — 단어 앱의 짝 맞추기처럼(운영자 2026-12-18 「여기도 다시」). 섞인 12칸 격자는 어디가 낱말이고 어디가 뜻인지 한 번 더 봐야 했다.
       맞춘 칸은 사라지지 않고 흐려지며 ✓ — 칸이 빠지면 나머지가 움직여 헷갈렸다. 칸 번호(data-i)는 그대로라 누르는 셈은 같다. */
    /* 정사각형 칸(운영자 「깔끔하고 정사각형 · 재미있게」 · 「다른 사이트 참고」): 누르면 쑥 들어가는 두꺼운 아래 테두리(듀오링고식 버튼),
       맞추면 초록으로 한 번 「톡」 → 흐린 칸 + ✓, 틀리면 빨갛게 흔들기. 칸 구석에 자판 글자(낱말 1~6 · 뜻 A~F) — 자판으로도 논다. */
    const keyOf = (ko, n) => (ko ? String(n + 1) : 'ABCDEFGH'[n]);
    const tile = (x, i, n) => {
      const k = keyOf(!!x.ko, n);
      if (m.gone.has(i)) return `<span class="wm-sq${x.ko ? ' ko' : ''} done${m.just && m.just.includes(i) ? ' pop' : ''}"><em>${ico('check')}</em><span>${esc(x.text)}</span></span>`;
      return `<button type="button" class="wm-sq${x.ko ? ' ko' : ''}${m.sel === i ? ' sel' : ''}${m.bad && m.bad.includes(i) ? ' bad' : ''}" data-act="tile" data-i="${i}" data-key="${k}"><kbd>${k}</kbd><span>${esc(x.text)}</span></button>`;
    };
    const col = (ko) => m.tiles.map((x, i) => [x, i]).filter(([x]) => !!x.ko === ko).map(([x, i], n) => tile(x, i, n)).join('');
    return head + `<p class="wm-lead">${esc(t('낱말 하나, 뜻 하나 — 짝을 찾아 누르세요', 'Tap a word, then its meaning'))}</p>
      <div class="wm-board"><div class="wm-grp"><span class="wm-h">${esc(t('낱말', 'Korean'))}</span><div class="wm-grid">${col(true)}</div></div>
      <div class="wm-grp"><span class="wm-h">${esc(t('뜻', 'Meaning'))}</span><div class="wm-grid">${col(false)}</div></div></div>`;
  }
  /* 짝 맞추기 자판 — 낱말 1~6 · 뜻 A~F(칸 구석 글자). 짝 맞추기 판이 떠 있을 때만, 글 칸에 쓰는 중이면 건너뛴다 */
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
    if (!run?.match || run.match.end || view.tab !== 'study') return;
    const b = root.querySelector(`.wm-sq[data-key="${CSS.escape(e.key.toUpperCase())}"]`);
    if (!b) return;
    e.preventDefault(); tapTile(+b.dataset.i);
  });
  function tapTile(i) {
    const m = run.match;
    if (!m || m.end || m.gone.has(i)) return;
    m.bad = null; m.just = null;
    if (m.sel < 0 || m.sel === i) { m.sel = m.sel === i ? -1 : i; return draw(); }
    const a = m.tiles[m.sel], b = m.tiles[i];
    if (a.k === b.k && a.ko !== b.ko) {
      m.gone.add(m.sel); m.gone.add(i); m.just = [m.sel, i];   // 방금 맞춘 두 칸 — 한 번만 「톡」 튀는 움직임
    } else { m.miss++; m.bad = [m.sel, i]; }
    m.sel = -1;
    if (m.gone.size === m.tiles.length) {
      m.end = Date.now();
      const secs = (m.end - m.t0) / 1000;
      S.days[today()] = (S.days[today()] || 0) + m.pick.length; save();
      try {
        const key = 'cp-words-match-best', best = JSON.parse(localStorage.getItem(key) || 'null');
        if (m.pick.length >= 6 && (best == null || secs < best)) { localStorage.setItem(key, JSON.stringify(secs)); m.newBest = true; }
      } catch (e) {}
      sessionEnd();
    }
    draw();
  }

  function drawStudy() {
    const r = run;
    if (r.mode === 'match') return drawMatch();
    if (!r.cur) return drawDone();
    const w = r.cur.w, id = idOf(w);
    const head = `<div class="wd-study-hd"><button type="button" class="wd-x" data-act="quit" aria-label="${esc(t('그만하기', 'Quit'))}">✕</button>
      ${bar(doneCount(), r.total)}<span class="wd-n">${doneCount()} / ${r.total}</span>
      <button type="button" class="wd-star${isStar(id) ? ' on' : ''}" data-act="star" data-id="${esc(id)}" aria-label="${esc(t('별표', 'Star'))}">${isStar(id) ? '★' : '☆'}</button></div>`;
    /* 카드 — 틴더처럼(운영자 요청): 겹쳐 쌓인 카드, 오른쪽으로 밀면 알아요 · 왼쪽 몰라요(밀수록 기울고 도장이 진해진다),
       눌러서 뒤집기. 아래 동그란 단추 넷(몰라요 · 헷갈려요 · 듣기 · 알아요). 밀기는 아래 pointer 처리. */
    if (r.mode === 'card') {
      needEx(w);
      /* 두 번째 레퍼런스(틴더 카드) — 어두운 카드 위쪽에 스토리처럼 칸 진도, 낱말은 왼쪽 아래 크게, 급수는 작은 칩. */
      const segN = Math.min(r.total, 20), segOn = Math.round((doneCount() / Math.max(1, r.total)) * segN);
      const segs = `<span class="wd-segs" aria-hidden="true">${Array.from({ length: segN }, (_, i) => `<i class="${i < segOn ? 'on' : ''}"></i>`).join('')}</span>`;
      const meta = `<span class="wd-card-meta">${esc([lvTag(w)[0] || '', w.p || ''].filter(Boolean).join(' · '))}</span>`;
      const front = r.dir === 'ko'
        ? `<span class="wd-card-body">${meta}<b class="wd-big">${esc(w.h)}</b><span class="wd-rom">${esc(roman(w.h))}</span></span>`
        : `<span class="wd-card-body">${meta}<b class="wd-big wd-big-en">${esc(mean(w))}</b></span>`;
      const back = `<span class="wd-card-body">${meta}<b class="wd-big">${esc(w.h)}</b><span class="wd-rom">${esc(roman(w.h))}</span>
        <span class="wd-word-en">${esc(w.e)}</span>
        ${w.x[0] ? `<span class="wd-cex">${esc(w.x[0][0])}<small>${esc(w.x[0][1])}</small></span>` : ''}</span>`;
      const b = (how, k, label, extra = '') => `<span class="wd-act-i"><button type="button" class="wd-act-b ${how}" ${extra || `data-act="rate" data-how="${how}"`} aria-label="${esc(label)}">${ico(k)}</button><small>${esc(label)}</small></span>`;
      return head + `<div class="wd-deck">
          <div class="wd-flash${r.flip ? ' flip' : ''}" id="wdCard" data-act="flip" role="button" tabindex="0" aria-label="${esc(t('카드 뒤집기', 'Flip card'))}">
            ${segs}
            <span class="wd-stamp know">${esc(t('알아요', 'KNOW'))}</span><span class="wd-stamp no">${esc(t('몰라요', 'NOPE'))}</span>
            ${r.flip ? back : front}
            <span class="wd-flipb" aria-hidden="true">${ico('flip')}</span>

          </div>
        </div>
        <div class="wd-acts">
          ${b('no', 'x', t('몰라요', 'Nope'))}${b('unsure', 'q', t('헷갈려요', 'Unsure'))}${b('say', 'sound', t('듣기', 'Listen'), `data-say="${esc(w.h)}"`)}${b('know', 'check', t('알아요', 'Know it'))}
        </div>`;
    }
    const c = r.cur, fb = r.fb;
    const dir = c.dir || r.dir;
    if (c.stage === 0) {
      const prompt = dir === 'ko' ? `<b class="wd-big">${esc(w.h)}</b>` : `<b class="wd-big wd-big-en">${esc(mean(w))}</b>`;
      return head + `<div class="wd-q">${prompt}<span class="wd-pos">${esc(w.p || '')}</span></div>
        <div class="wd-opts">${c.opts.map((o, i) => {
          const cls = fb ? (o === w ? ' right' : fb.pick === i ? ' wrong' : '') : '';
          return `<button type="button" class="wd-opt${cls}" data-act="opt" data-i="${i}" ${fb ? 'disabled' : ''}><kbd>${i + 1}</kbd>${esc(dir === 'ko' ? mean(o) : o.h)}</button>`;
        }).join('')}</div>
        ${fb && !fb.ok ? `<button type="button" class="wd-btn" data-act="next">${esc(t('다음', 'Next'))} ↵</button>` : ''}`;
    }
    /* 받아쓰기는 뜻 대신 소리가 문제다 — 뜻은 답한 뒤에 보인다. */
    const q = c.dict
      ? `<div class="wd-q"><button type="button" class="wd-listen" data-say="${esc(w.h)}" aria-label="${esc(t('듣기', 'Play'))}">${icon}</button>
          <span class="wd-pos">${fb ? esc(mean(w)) : esc(t('소리 단추를 눌러 듣고, 한국어로 쓰세요', 'Tap to listen, then type it in Korean'))}</span></div>`
      : `<div class="wd-q"><b class="wd-big wd-big-en">${esc(mean(w))}</b><span class="wd-pos">${esc(w.p || '')}${w.e !== mean(w) ? ' · ' + esc(w.e) : ''}</span></div>`;
    return head + q + `
<form class="wd-type" data-act="type">
        <input id="wdType" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="ko"
          aria-label="${esc(t('한국어로 쓰기', 'Type in Korean'))}" placeholder="${esc(t('한국어로 쓰세요', 'Type it in Korean'))}" ${fb ? 'disabled' : ''} value="${esc(fb?.said || '')}">
        ${fb ? '' : `<button type="submit" class="wd-btn">${esc(t('확인', 'Check'))}</button>`}
      </form>
      ${fb ? `<p class="wd-fb ${fb.ok ? 'ok' : 'bad'}">${fb.ok ? (fb.near ? esc(t(`거의 맞았어요 — 「${w.h}」`, `Almost — it’s 「${w.h}」`)) : esc(t('맞았어요!', 'Correct!'))) : esc(t(`정답: ${w.h}`, `Answer: ${w.h}`))}
          <button type="button" class="dict-say" data-say="${esc(w.h)}">${icon}</button></p>
        <button type="button" class="wd-btn" data-act="next">${esc(t('다음', 'Next'))} ↵</button>`
        : `<button type="button" class="wd-link" data-act="giveup">${esc(t('모르겠어요', 'I don’t know'))}</button>`}`;
  }

  function drawDone() {
    const r = run;
    const miss = r.words.filter((w) => r.res[idOf(w)] && r.res[idOf(w)] !== 'know');
    const next = r.from && r.from.topic != null ? nextSession(r.from.topic) : null;
    const pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
    return `<div class="wd-done">
      <b class="wd-big wd-big-ico">${ico(r.mode === 'test' ? (pct >= 90 ? 'trophy' : pct >= 70 ? 'spark' : 'up') : 'spark')}</b>
      <h3>${esc(r.mode === 'test' ? t(`${r.score} / ${r.total} · ${pct}점`, `${r.score} / ${r.total} · ${pct}%`) : t('세션 끝!', 'Session done!'))}</h3>
      <p>${esc(r.mode === 'test' ? t(`시험 끝! 틀린 낱말 ${miss.length}개는 내일 다시 불러 드려요.`, `Test done! The ${miss.length} you missed come back tomorrow.`)
        : t(`${r.words.length}개 중 ${r.words.length - miss.length}개를 바로 알았어요. 헷갈린 낱말은 내일 다시 불러 드려요.`, `You knew ${r.words.length - miss.length} of ${r.words.length} right away. The tricky ones come back tomorrow.`))}</p>
      <div class="wd-word-act">
        ${miss.length ? `<button type="button" class="wd-btn ghost" data-act="again">${esc(t(`틀린 ${miss.length}개 다시`, `Redo ${miss.length} missed`))}</button>` : ''}
        ${next != null ? `<button type="button" class="wd-btn" data-act="session" data-topic="${esc(r.from.topic)}" data-n="${next}">${esc(t('다음 세션', 'Next session'))}</button>` : ''}
        ${r.from && r.from.topic != null ? `<button type="button" class="wd-btn ghost" data-act="topic" data-topic="${esc(r.from.topic)}">${esc(t('로드맵으로', 'Back to the map'))}</button>` : `<button type="button" class="wd-btn ghost" data-tab="home">${esc(t('오늘 화면으로', 'Back to Today'))}</button>`}
      </div>
      ${miss.length ? `<div class="wd-list">${miss.map((w) => wordRow(w)).join('')}</div>` : ''}
    </div>`;
  }

  function finishWord(c) {
    const how = c.miss === 0 ? 'know' : c.miss === 1 ? 'unsure' : 'no';
    run.res[idOf(c.w)] = how;
    grade(idOf(c.w), how);
  }
  function advance() {
    run.fb = null; run.flip = false;
    run.cur = run.q.shift() || null;
    if (run.cur && run.mode !== 'card') makeChoices();
    if (!run.cur) sessionEnd();
    draw();
  }
  function answerOpt(i) {
    const c = run.cur;
    if (!c || c.stage !== 0 || run.fb) return;
    const ok = c.opts[i] === c.w;
    run.fb = { ok, pick: i };
    if (!c.test) logW(c, 'pick', ok);
    if (c.test) {
      testMark(c, ok);
      draw();
      if (ok) setTimeout(() => { if (run && run.fb && run.cur === c) { run.cur = null; run.fb = null; advanceKeep(); } }, 700);
      return;
    }
    if (ok) { c.stage = 1; run.q.push(c); }
    else { c.miss++; run.q.splice(Math.min(3, run.q.length), 0, c); }
    if (ok) { sayIf(c.w); draw(); setTimeout(() => { if (run && run.fb && run.cur === c) { run.cur = null; run.fb = null; advanceKeep(); } }, 700); }
    else draw();
  }
  /* 맞힌 보기 문제는 같은 낱말을 쓰기로 다시 넣었으므로(위 push) 지금 자리를 비우고 넘어간다. */
  function advanceKeep() {
    run.flip = false; run.cur = run.q.shift() || null;
    if (run.cur) makeChoices();
    else { if (run.mode === 'test') testGrade(); sessionEnd(); }
    draw();
  }
  /* 시험: 문제마다 적고, 끝에 낱말마다 한 번 채점한다(한 낱말이 두 문제로 나와도 기록은 한 번). */
  /* 풀이 기록(운영자 2026-10-17) — 섹션은 아직 'other'(answer_events 의 sec 검사 값에 없어서 새 값을 보내면 묶음 전체가 거절된다). 항목 머리 w: 가 낱말. 낱말 하나의 한 답. 내용은 낱말 머리와 맞음 · 틀림뿐 */
  const logW = (c, kind, ok) => { try { D.alog?.({ sec: 'other', item: 'w:' + idOf(c.w), kind, ok, tries: (c.miss || 0) + 1, label: c.w.h, tags: c.w.l ? ['l:' + c.w.l] : null }); } catch (e) { /* 기록은 화면을 막지 않는다 */ } };
  function testMark(c, ok) {
    logW(c, 'pick', ok);
    run.answered++; if (ok) run.score++;
    const id = idOf(c.w);
    run.res[id] = run.res[id] === 'no' || !ok ? 'no' : 'know';
  }
  function testGrade() { for (const [id, how] of Object.entries(run.res)) grade(id, how); }
  /* 저절로 나오는 목소리는 뺐다(운영자 2026-12-18 「목소리는 빼줘 · 소리 나는 건」) — 소리는 소리 단추를 누를 때만.
     카드 뒤집기 · 맞힘 · 짝 맞춤 · 받아쓰기 첫 문제 · 표현 퀴즈 답에서 읽어 주던 것을 모두 끔 */
  function sayIf() {}
  function answerType(said) {
    const c = run.cur;
    if (!c || run.fb) return;
    const a = norm(said), h = norm(c.w.h);
    const exact = a === h;
    const near = !exact && a.length > 1 && dist(jamo(a), jamo(h), 1) <= 1;
    const ok = exact || near;
    run.fb = { ok, near, said };
    if (!c.test) logW(c, 'type', ok);
    if (c.test) testMark(c, ok);
    else if (!ok) { c.miss++; run.q.splice(Math.min(3, run.q.length), 0, c); }
    else finishWord(c);
    draw();
  }
  function nextAfterFb() {
    if (!run?.fb) return;
    const c = run.cur;
    if (c && c.stage === 0 && run.fb.ok) return;   // 보기 맞힘은 저절로 넘어간다
    run.cur = null; run.fb = null; advanceKeep();
  }
  function rate(how) {
    const c = run.cur;
    if (!c) return;
    run.res[idOf(c.w)] = how;
    if (!c.again) logW(c, 'card', how === 'know' ? true : how === 'no' ? false : null);
    grade(idOf(c.w), how);
    if (how === 'no') run.q.push({ w: c.w, again: true });
    advance();
  }


  /* ── 팟캐스트(운영자 2026-10-20 「단어 › 표현 탭 안에, 한 편씩 깔끔하게」) ──
     올라온 편은 스포티파이가 읽는 방송 목록(feed.xml, 공개 저장 칸)에서 그대로 읽는다 — 편이 늘면 손대지 않아도 목록이 자란다.
     소리는 같은 칸의 공개 파일이라 <audio> 로 바로 튼다(CSP media-src 에 이미 있음). 탭을 열 때만 받는다. */
  const POD_FEED = 'https://tjgoevtvobvmlyefgxel.supabase.co/storage/v1/object/public/podcast/feed.xml';
  let POD = null, podP = null;
  function podNeed() {
    if (podP) return;
    podP = fetch(POD_FEED, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((xml) => {
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      const tx = (it, tag) => (it.getElementsByTagName(tag)[0]?.textContent || '').trim();
      POD = [...doc.getElementsByTagName('item')].map((it) => ({
        ep: tx(it, 'itunes:episode'), title: tx(it, 'title'), desc: tx(it, 'description'),
        src: it.getElementsByTagName('enclosure')[0]?.getAttribute('url') || '', sec: +tx(it, 'itunes:duration') || 0,
      })).filter((e) => /^https:\/\/tjgoevtvobvmlyefgxel\.supabase\.co\//.test(e.src)).sort((a, b) => (+b.ep || 0) - (+a.ep || 0));
      if (view.tab === 'pod') draw();
    }, () => { POD = []; podP = null; if (view.tab === 'pod') draw(); });
  }
  function drawPod() {
    const head = `<p class="wd-pod-desc">${esc(t('3분 한국어 — 표현 하나를 뜻 · 예문 · 짧은 대화로. 한 편씩 들어 보세요.', 'Three-minute Korean — one expression per episode: meaning, examples and a short dialogue.'))}</p>`;
    if (!POD) { podNeed(); return head + `<p class="wd-none">${esc(t('불러오는 중…', 'Loading…'))}</p>`; }
    if (!POD.length) return head + `<p class="wd-none">${esc(t('아직 올라온 편이 없어요. 곧 올라와요!', 'No episodes yet — coming soon!'))}</p>`;
    return head + `<div class="wd-pod">${POD.map((e) => `<article class="wd-pod-ep">
      <b class="wd-pod-n">EP ${esc(e.ep)}${e.sec ? ` · ${Math.max(1, Math.round(e.sec / 60))} min` : ''}</b>
      <h3>${esc(e.title)}</h3><p>${esc(e.desc.split('\n').filter((l) => !/^(More |#)/.test(l)).join('\n').replace(/\s*More at everykoreans\.com.*$/, '').trim())}</p>
      <audio controls preload="none" src="${esc(e.src)}"></audio></article>`).join('')}</div>`;
  }

  /* ── 표현: 사자성어 · 속담 · 관용 표현(운영자 2026-10-07 「사자성어 · 속담 · 관용 표현도 — 뜻 · 예문 · 퀴즈」) ──
     자료는 expressions.js(tools/build-expressions.mjs ← vocab/data/expressions.json, 안티 · Claude 검토). 이 탭을 열 때만 받는다.
     속담 · 관용 표현은 아직 자료가 없다 — 칸은 보여 주고 「준비 중」으로. */
  let EXPR = null, exprP = null;
  const isEn = () => document.documentElement.lang !== 'ko';
  const xs = { ty: 'idiom4', lv: 0, q: '', quiz: null };
  const X_TYPES = [['idiom4', t('사자성어', 'Four-character idioms')], ['proverb', t('속담', 'Proverbs')], ['idiom', t('관용 표현', 'Idiomatic phrases')]];
  const X_BACK = { idiom4: ['사자성어', 'Four-char idioms'], proverb: ['속담', 'Proverbs'], idiom: ['관용표현', 'Phrases'] };
  const X_DESC = {
    idiom4: ['한자 네 글자로 된 말 — 뜻과 한자를 보고 퀴즈로 굳혀요.', 'Four-character sayings — see the meaning and hanja, then lock them in with a quiz.'],
    proverb: ['오래 전해 온 짧은 말 — 뜻과 예문을 보고 퀴즈로 굳혀요.', 'Short traditional sayings — read the meaning and examples, then quiz yourself.'],
    idiom: ['낱말을 따로 풀면 뜻이 안 나오는 말(예: 발이 넓다) — 뜻과 예문을 보고 퀴즈로 굳혀요.', 'Set phrases you cannot decode word by word (e.g. 발이 넓다) — read, then quiz yourself.'],
  };
  function exprNeed() {
    if (EXPR || exprP) return;
    exprP = D.loadExpr().then((a) => { EXPR = a; if (view.tab === 'expr' || view.tab === 'xone') draw(); }, () => { exprP = null; });
  }
  const xById = (id) => EXPR?.find((x) => x.id === id);
  const xByHead = (h) => EXPR?.find((x) => x.h === h);
  function xList() {
    const q = xs.q.trim().toLowerCase();
    return (EXPR || []).filter((x) => x.ty === xs.ty && (!xs.lv || x.lv === xs.lv) &&
      (!q || x.h.includes(q) || x.m.includes(q) || x.en.toLowerCase().includes(q) || (x.hj || '').includes(q)));
  }
  function drawExpr() {
    if (!EXPR) { exprNeed(); return `<p class="wd-none">${esc(t('불러오는 중…', 'Loading…'))}</p>`; }
    if (xs.quiz) return drawExprQuiz();
    const n = (ty) => EXPR.filter((x) => x.ty === ty).length;
    const list = xList();
    const lvs = [...new Set(EXPR.filter((x) => x.ty === xs.ty).map((x) => x.lv))].sort();
    /* 탭 「표현」 하나 안에서 갈래를 고른다(2026-12-18 탭 셋을 하나로) */
    return `<div class="wd-x">
      <div class="wd-group wd-x-ty" role="radiogroup" aria-label="${esc(t('갈래', 'Type'))}">${Object.keys(X_BACK).map((k) => `<button type="button" role="radio" aria-checked="${xs.ty === k}" class="wd-chip${xs.ty === k ? ' on' : ''}" data-act="xty" data-k="${k}">${esc(t(...X_BACK[k]))} <small>${n(k)}</small></button>`).join('')}</div>
      <div class="wd-x-hero"><b>${esc(t(...X_BACK[xs.ty]))} <small>${n(xs.ty)}</small></b><span>${esc(t(...X_DESC[xs.ty]))}</span>
        ${n(xs.ty) >= 4 ? `<button type="button" class="wd-day-go" data-act="xquiz">${esc(t('퀴즈 10문제', '10-question quiz'))}${ico('arrow')}</button>` : ''}</div>
      ${n(xs.ty) ? `<div class="wd-group wd-x-lv">${[0, ...lvs].map((L) => `<button type="button" class="wd-chip${xs.lv === L ? ' on' : ''}" data-act="xlv" data-k="${L}">${L ? `L${L}` : esc(t('모든 레벨', 'All levels'))}</button>`).join('')}</div>
      <input class="wd-x-q" id="wdXQ" type="search" autocomplete="off" value="${esc(xs.q)}" placeholder="${esc(t('찾기 — 일석이조 · two birds · 一石', 'Search — 일석이조, two birds, 一石'))}" aria-label="${esc(t('표현 찾기', 'Search idioms'))}">
      <div class="wd-x-list" id="wdXList">${xListHtml(list)}</div>`
      : `<div class="wd-x-soon">${esc(t('이 갈래는 준비 중이에요. 곧 150개가 들어와요!', 'Coming soon — 150 on the way!'))}</div>`}
    </div>`;
  }
  function xListHtml(list) {
    if (!list.length) return `<p class="wd-none">${esc(t('찾는 표현이 없어요.', 'No matches.'))}</p>`;
    return list.map((x) => `<button type="button" class="wd-x-row" data-act="xone" data-k="${esc(x.id)}">
      <span class="wd-x-h"><b>${esc(x.h)}</b>${x.hj ? `<i>${esc(x.hj)}</i>` : ''}</span>
      <span class="wd-x-m">${esc(isEn() ? x.en : x.m)}</span><em>L${x.lv}${x.tk ? ' · TOPIK' : ''}</em></button>`).join('');
  }
  function drawExprOne(id) {
    if (!EXPR) { exprNeed(); return `<p class="wd-none">${esc(t('불러오는 중…', 'Loading…'))}</p>`; }
    const x = xById(id);
    if (!x) return `<p class="wd-none">${esc(t('표현을 찾지 못했어요.', 'Not found.'))}</p>`;
    const toneL = { formal: t('격식 · 글', 'Formal · written'), neutral: t('두루 써요', 'Everyday'), casual: t('친한 사이 말', 'Casual') }[x.tone] || '';
    const rel = (arr, lab) => arr?.length ? `<div class="wd-relrow"><em>${esc(lab)}</em><div>${arr.map((h) => xByHead(h) ? `<button type="button" class="wd-chip" data-act="xone" data-k="${esc(xByHead(h).id)}">${esc(h)}</button>` : `<span class="wd-chip">${esc(h)}</span>`).join('')}</div></div>` : '';
    return `<div class="wd-x-one">
      <button type="button" class="wd-back" data-tab="x:${esc(x.ty)}">← ${esc(t(...(X_BACK[x.ty] || ['표현', 'Idioms'])))}</button>
      <div class="wd-x-card">
        <div class="wd-word-h"><b>${esc(x.h)}</b><button type="button" class="dict-say" data-say="${esc(x.h)}" aria-label="${esc(t('발음 듣기', 'Play'))}">${icon}</button></div>
        ${x.hj ? `<div class="wd-x-hanja">${[...x.hj].map((c, i) => `<span><b>${esc(c)}</b><small>${esc(x.he?.[i] || '')}</small></span>`).join('')}</div>` : ''}
        <p class="wd-x-mean">${esc(x.m)}</p>
        <p class="wd-x-en">${esc(x.en)}${x.eq ? ` <small>≈ ${esc(x.eq)}</small>` : ''}</p>
        <p class="wd-x-lit">${esc(t('글자 그대로', 'Literally'))}: ${esc(x.lit)}</p>
        <p class="wd-x-tags"><span>L${x.lv}</span>${x.tk ? '<span>TOPIK</span>' : ''}${toneL ? `<span>${esc(toneL)}</span>` : ''}</p>
      </div>
      <h3 class="wd-h3">${esc(t('예문', 'Examples'))}</h3>
      <div class="wd-x-ex">${x.ex.map(([k, e]) => `<div><p>${esc(k).split(esc(x.h)).join(`<mark>${esc(x.h)}</mark>`)} <button type="button" class="dict-say" data-say="${esc(k)}" aria-label="${esc(t('듣기', 'Play'))}">${icon}</button></p><small>${esc(e)}</small></div>`).join('')}</div>
      ${x.dl ? `<h3 class="wd-h3">${esc(t('대화로 보기', 'In a conversation'))}</h3><div class="wd-x-dl">${x.dl.map(([who, line]) => `<p><b>${esc(who)}</b>${esc(line)}</p>`).join('')}</div>` : ''}
      ${x.note ? `<p class="wd-x-note">${esc(x.note)}</p>` : ''}
      ${rel(x.syn, t('비슷한 표현', 'Similar'))}${rel(x.ant, t('반대 표현', 'Opposite'))}
      ${x.wd?.length ? `<div class="wd-relrow"><em>${esc(t('같이 보면 좋은 낱말', 'Related words'))}</em><div>${x.wd.map((h) => `<button type="button" class="wd-chip" data-word="${esc(h)}">${esc(h)}</button>`).join('')}</div></div>` : ''}
      <div class="wd-x-btns"><button type="button" class="wd-btn" data-act="xsave" data-k="${esc(x.id)}">${esc(t('내 단어장에 담기', 'Save to my wordbook'))}</button></div>
    </div>`;
  }
  /* 퀴즈 10문제 — 둘을 번갈아: ① 표현 → 뜻 고르기 ② 예문 빈칸 → 표현 고르기(예문 속 표현을 ___ 로). 오답 보기는 같은 갈래에서. */
  function xQuizStart() {
    const pool = (EXPR || []).filter((x) => x.ty === xs.ty && (!xs.lv || x.lv === xs.lv));
    const src = pool.length >= 4 ? pool : (EXPR || []).filter((x) => x.ty === xs.ty);
    const pick = src.slice().sort(() => Math.random() - 0.5).slice(0, 10);
    xs.quiz = { qs: pick.map((x, i) => {
      const others = src.filter((y) => y !== x && y.m !== x.m).sort(() => Math.random() - 0.5).slice(0, 3);
      const ex = x.ex.find(([k]) => k.includes(x.h));
      const kind = i % 2 && ex ? 'fill' : 'mean';
      const opts = [x, ...others].sort(() => Math.random() - 0.5);
      return { x, kind, ex: ex?.[0], opts };
    }), i: 0, right: 0, picked: null, miss: [] };
    D.track('표현퀴즈');
  }
  function drawExprQuiz() {
    const Q = xs.quiz, q = Q.qs[Q.i];
    if (!q) {
      return `<div class="wd-x-end"><p class="wd-x-score"><b>${Q.right}</b> / ${Q.qs.length}</p>
        ${Q.miss.length ? `<h3 class="wd-h3">${esc(t('다시 볼 표현', 'Review these'))}</h3><div class="wd-x-list">${xListHtml(Q.miss)}</div>` : `<p>${esc(t('다 맞혔어요!', 'Perfect!'))}</p>`}
        <div class="wd-x-btns"><button type="button" class="wd-btn" data-act="xquiz">${esc(t('다시 하기', 'Again'))}</button><button type="button" class="wd-btn ghost" data-act="xqend">${esc(t('목록으로', 'Back to list'))}</button></div></div>`;
    }
    const ask = q.kind === 'fill'
      ? `<p class="wd-x-qk">${esc(t('빈칸에 알맞은 표현은?', 'Which idiom fits the blank?'))}</p><p class="wd-x-qs">${esc(q.ex.split(q.x.h).join('＿＿＿＿'))}</p>`
      : `<p class="wd-x-qk">${esc(t('이 표현의 뜻은?', 'What does it mean?'))}</p><p class="wd-x-qh">${esc(q.x.h)}${q.x.hj ? `<small>${esc(q.x.hj)}</small>` : ''}</p>`;
    const lab = (o) => (q.kind === 'fill' ? o.h : (isEn() ? o.en : o.m));
    return `<div class="wd-x-quiz"><div class="wd-x-qtop"><span>${Q.i + 1} / ${Q.qs.length}</span><button type="button" class="wd-more" data-act="xqend">${esc(t('그만하기', 'Quit'))}</button></div>
      ${ask}
      <div class="wd-x-opts">${q.opts.map((o, k) => {
        const st = Q.picked == null ? '' : o === q.x ? ' ok' : k === Q.picked ? ' no' : '';
        return `<button type="button" class="wd-x-opt${st}" data-act="xans" data-k="${k}"${Q.picked != null ? ' disabled' : ''}>${esc(lab(o))}</button>`;
      }).join('')}</div>
      ${Q.picked != null ? `<div class="wd-x-why"><b>${esc(q.x.h)}</b> — ${esc(q.x.m)}<br><small>${esc(q.x.en)}</small></div><button type="button" class="wd-day-go" data-act="xnext">${esc(t('다음', 'Next'))}${ico('arrow')}</button>` : ''}
    </div>`;
  }

  /* ── 한 화면 그리기 ─────────────────────────────────────── */
  function draw() {
    let body;
    if (query.trim() && view.tab !== 'study') body = drawSearch();
    else if (view.tab === 'home') body = drawHome();
    else if (view.tab === 'learn') body = drawLearn();
    else if (view.tab === 'topic') body = drawTopic(view.topic);
    else if (view.tab === 'pick') body = drawPick();
    else if (view.tab === 'intro') body = drawIntro();
    else if (view.tab === 'study') body = drawStudy();
    else if (view.tab === 'review') body = drawReview();
    else if (view.tab === 'star') body = drawStar();
    else if (view.tab === 'stats') body = drawStats();
    else if (view.tab === 'mine') body = drawMine();
    else if (view.tab === 'word') body = drawWord(view.h);
    else if (view.tab === 'expr') body = drawExpr();
    else if (view.tab === 'pod') body = drawPod();
    else if (view.tab === 'xone') body = drawExprOne(view.id);
    else body = drawHome();
    const hadFocus = document.activeElement?.id === 'wdQ';
    const pos = hadFocus ? document.activeElement.selectionStart : null;
    root.innerHTML = shell(body) + (sheet ? drawSheet() : '') + (dlg ? drawDlg() : '');
    /* 탭이 일곱이라 폰에서는 줄이 옆으로 밀린다 — 켜진 탭이 잘리지 않게 가운데로 */
    try { const on = root.querySelector('.wd-tab.on'); if (on && on.parentElement.scrollWidth > on.parentElement.clientWidth) on.parentElement.scrollLeft = on.offsetLeft - (on.parentElement.clientWidth - on.offsetWidth) / 2; } catch (e) {}
    writeSum();
    /* 새 낱말 카드는 소리를 저절로 내지 않는다 — 스피커를 누를 때만(운영자 요청 2026-09-30). */
    if (dlg) { const inp = root.querySelector('#wdDlgIn'); if (inp) { inp.focus(); inp.select(); } else root.querySelector('.wd-dlg [data-act="dlgok"]')?.focus(); }
    root.classList.toggle('wd-studying', view.tab === 'study' || view.tab === 'intro');
    if (hadFocus) { const q = root.querySelector('#wdQ'); q.focus(); try { q.setSelectionRange(pos, pos); } catch (e) {} }
    const ty = root.querySelector('#wdType');
    if (ty && !ty.disabled) ty.focus();
    // 받아쓰기도 저절로 읽지 않는다 — 큰 소리 단추를 눌러 듣는다(운영자 2026-12-18 「목소리는 빼줘」)
    /* 짝 맞추기 시계 — 판 전체를 다시 그리지 않고 숫자만 바꾼다. */
    clearInterval(tick);
    if (run?.match && !run.match.end && view.tab === 'study') {
      tick = setInterval(() => {
        const el = root.querySelector('#wdTimer b') || root.querySelector('#wdTimer');   // 시계 아이콘은 두고 숫자만 바꾼다
        if (!el || !run?.match || run.match.end) return clearInterval(tick);
        el.textContent = ((Date.now() - run.match.t0) / 1000).toFixed(1) + t('초', 's');
      }, 200);
    }
  }
  /* 검색 결과만 다시 그린다 — 글자를 칠 때마다 전체를 다시 그리면 IME 조합이 끊긴다. */
  function drawResults() {
    const body = root.querySelector('#wdBody');
    if (!body) return draw();
    body.innerHTML = query.trim() ? drawSearch() : (view.tab === 'study' ? drawStudy() : drawHome());
  }

  /* 세션 열기 — 먼저 새 낱말을 카드로 한 장씩 미리 보여 주고(운영자 요청: 천천히 소개한 뒤에), 다 보면 「이제 어떻게 공부할까요?」
     (공부 방식 셋), 공부가 끝나면 끝 화면의 「로드맵으로」로 돌아가 다음 역. 미리보기는 「건너뛰기」로 넘길 수 있다. */
  const sessionPick = (topic, n, words, intro) => ({ tab: 'pick', pick: { words, from: { topic, n }, intro,
    title: `${topicName(topic)} · ${sessionName(topic, n)}`,
    back: `data-act="topic" data-topic="${esc(topic)}"` } });
  function openSession(topic, n) {
    if (window.cpGateRecords?.()) return;   // 둘째 날부터는 로그인(외운 기록을 잃지 않게 — app.module.js gateRecords)
    const ss = sessionsOf(topic);
    const words = ss[n];
    if (!words) return;
    view = { tab: 'intro', intro: { words, i: 0, topic, n } };
    query = '';
    mark(`topic/${topic}/${n + 1}`);
    window.scrollTo({ top: 0 });
    draw();
  }
  function drawIntro() {
    const it = view.intro, w = it.words[it.i], last = it.i === it.words.length - 1;
    /* 뜻은 처음에 가린다 — 먼저 떠올려 보고 눌러서 확인(운영자 요청 2026-10-03). 예문의 영어도 뜻을 알려 주므로 같이 가린다.
       한 번 연 낱말은 앞뒤로 다시 와도 열린 채로. */
    const open = (it.open ||= new Set()).has(it.i);
    needEx(w);
    return `<div class="wd-study-hd">
        <button type="button" class="wd-x" data-act="topic" data-topic="${esc(it.topic)}" aria-label="${esc(t('로드맵으로', 'Back to the map'))}">✕</button>
        <span class="wd-segs wd-segs-hd" aria-hidden="true">${it.words.map((_, j) => `<i class="${j <= it.i ? 'on' : ''}"></i>`).join('')}</span>
        <button type="button" class="wd-link" data-act="introskip">${esc(t('건너뛰기', 'Skip'))}</button></div>
      <p class="wd-intro-k">${esc(topicName(it.topic))} · ${esc(t('새 낱말', 'New words'))} <b>${it.i + 1} / ${it.words.length}</b></p>
      <div class="wd-intro">
        <span class="wd-card-meta">${esc([lvTag(w)[0] || '', w.p || ''].filter(Boolean).join(' · '))}</span>
        <div class="wd-intro-w"><b>${esc(w.h)}</b><button type="button" class="wd-intro-say" data-say="${esc(w.h)}" aria-label="${esc(t('발음 듣기', 'Play'))}">${ico('sound')}</button></div>
        <span class="wd-intro-rom">${esc(roman(w.h))}</span>
        ${open ? `<p class="wd-intro-m">${esc(w.e)}</p>${kgLine(w)}`
          : `<button type="button" class="wd-intro-hide" data-act="introshow">${esc(t('뜻 보기 · 눌러서 확인', 'Tap to see the meaning'))}</button>`}
        ${w.x[0] ? `<div class="wd-intro-x"><p>${esc(w.x[0][0])}<button type="button" class="wd-intro-say sm" data-say="${esc(w.x[0][0])}" aria-label="${esc(t('예문 듣기', 'Play example'))}">${ico('sound')}</button></p>${open ? `<small>${esc(w.x[0][1])}</small>` : ''}</div>` : ''}
      </div>
      <div class="wd-intro-nav">
        <button type="button" class="wd-btn ghost" data-act="introprev"${it.i ? '' : ' disabled'}>← ${esc(t('이전', 'Back'))}</button>
        <button type="button" class="wd-btn wd-btn-big" data-act="intronext">${esc(last ? t('다 봤어요 — 공부 방법 고르기', 'Done — choose how to study') : t('다음', 'Next'))} →</button>
      </div>`;
  }
  function introStep(d) {
    const it = view.intro;
    if (d > 0 && it.i === it.words.length - 1) { view = sessionPick(it.topic, it.n, it.words, true); window.scrollTo({ top: 0 }); return draw(); }
    it.i = Math.max(0, Math.min(it.words.length - 1, it.i + d));
    draw();
  }
  function openWord(h) {
    addRecent(h);
    query = ''; sel = -1;
    view = { tab: 'word', h, wtab: 'mean' };
    mark(`w/${encodeURIComponent(h)}`);
    draw();
    window.scrollTo({ top: 0 });
  }

  /* ── 손짓 ─────────────────────────────────────────────── */
  root.addEventListener('click', (ev) => {
    const say = ev.target.closest('[data-say]');
    if (say) { ev.stopPropagation(); const s = say.dataset.say; return D.say(s, byHead.has(s) || D.gloss()[s] ? D.audioFor(s) : undefined); }
    const tab = ev.target.closest('[data-tab]');
    if (tab) {
      const go = () => {
        query = ''; run = null;
        if (tab.dataset.tab.startsWith('x:')) { xs.ty = tab.dataset.tab.slice(2); xs.lv = 0; xs.q = ''; xs.quiz = null; view = { tab: 'expr' }; mark(xs.ty); exprNeed(); return draw(); }
        view = { tab: tab.dataset.tab }; mark(view.tab === 'home' ? '' : view.tab); if (view.tab === 'pod') podNeed(); draw();
      };
      if (view.tab === 'study' && run?.cur) return ask({ title: t('공부를 그만할까요?', 'Stop now?'), msg: t('푼 것은 기록돼요.', 'What you answered is saved.'), ok: t('그만하기', 'Stop'), done: go });
      /* 누른 탭에 밑줄을 먼저 그리고, 무거운 다시 그리기(외우기 · 기록은 주제마다 진도를 센다)는 한 장면 뒤에 — 누른 뒤 화면이 굳어 보이던 것(INP 0.3~0.45초, 2026-11-27) */
      if (tab.classList.contains('wd-tab')) {
        root.querySelectorAll('.wd-tab').forEach((x) => { const on = x === tab; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
        return requestAnimationFrame(() => setTimeout(go, 0));
      }
      return go();
    }
    const wd = ev.target.closest('[data-word]');
    if (wd) return openWord(wd.dataset.word);
    const a = ev.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'wordbook') return D.openWordbook();
    if (act === 'dash') return D.openDashboard?.();
    if (act === 'game-quiz') return D.openQuiz();
    if (act === 'gsrc') { try { localStorage.setItem('cp_wd_gsrc', a.dataset.k); } catch (e) {} return draw(); }
    if (act === 'xty') { xs.ty = a.dataset.k; xs.lv = 0; xs.q = ''; return draw(); }
    if (act === 'xlv') { xs.lv = +a.dataset.k; return draw(); }
    if (act === 'xone') { const xi = xById(a.dataset.k); if (xi) xs.ty = xi.ty; view = { tab: 'xone', id: a.dataset.k }; mark('expr/' + a.dataset.k); D.track('표현보기'); draw(); return window.scrollTo?.(0, 0); }
    if (act === 'xquiz') { xQuizStart(); view = { tab: 'expr' }; return draw(); }
    if (act === 'xqend') { xs.quiz = null; return draw(); }
    if (act === 'xans') { const Q = xs.quiz; if (!Q || Q.picked != null) return; Q.picked = +a.dataset.k; const q = Q.qs[Q.i]; if (q.opts[Q.picked] === q.x) Q.right++; else Q.miss.push(q.x); return draw(); }
    if (act === 'xnext') { const Q = xs.quiz; if (Q) { Q.i++; Q.picked = null; } return draw(); }
    if (act === 'xsave') { const x = xById(a.dataset.k); if (x) D.saveWords([{ word: x.h, meaning: x.en, tag: x.ty === 'idiom4' ? '사자성어' : x.ty === 'proverb' ? '속담' : '관용 표현', vocab_id: x.id, source: 'expr' }], a); return; }
    if (act === 'hgame') {
      const k = a.dataset.k; D.track('단어게임_' + k);
      if (k === 'blocks') return D.openBlocks?.();
      if (k === 'chosung') return D.openChosung?.();
      if (k === 'potdle') return D.openPotdle?.();
      if (k === 'quiz') return D.openQuiz();
      const src = gameSrc();
      if (src !== 'now') return startRun(randomWords(src), k, null);
      const p = myPath(), topic = p?.topic || 'all', ss = sessionsOf(topic), n = Math.min(nextSession(topic) ?? 0, Math.max(0, ss.length - 1));
      return startRun(ss[n] || chunk(VOCAB)[0], k, { topic, n });
    }
    if (act === 'game-match') { const n = nextSession() ?? 0; return startRun(chunk(VOCAB)[n], 'match', { topic: 'all', n }); }
    if (act === 'wtab') { view = { ...view, wtab: a.dataset.k }; D.track('단어탭_' + a.dataset.k); return draw(); }
    if (act === 'topikref') { D.track('단어TOPIK쓰임'); return D.openTopik?.(a.dataset.p); }
    if (act === 'pron') { D.track('단어발음연습'); return D.pron?.(a.dataset.h); }
    if (act === 'askai') return wdAsk(a.dataset.q);
    if (act === 'topic') { query = ''; view = { tab: 'topic', topic: a.dataset.topic }; mark(`topic/${topicHash(a.dataset.topic)}`); draw(); return window.scrollTo({ top: 0 }); }
    if (act === 'session') { if (a.dataset.track) setTrack(a.dataset.track); return openSession(a.dataset.topic, +a.dataset.n); }
    if (act === 'track') { setTrack(a.dataset.track); return draw(); }
    if (act === 'dir') { S.dir = a.dataset.dir; save(); return draw(); }
    if (act === 'go') return startRun(view.pick.words, a.dataset.mode, view.pick.from);
    if (act === 'stage') { const o = openStages.get(a.dataset.topic) || new Set(), k = +a.dataset.k; o.has(k) ? o.delete(k) : o.add(k); openStages.set(a.dataset.topic, o); return draw(); }
    if (act === 'qclear') { const q = root.querySelector('#wdQ'); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); q.focus(); return; }
    if (act === 'group') { group = ['goal', 'level'].includes(a.dataset.group) ? a.dataset.group : 'topic'; try { localStorage.setItem('cp-words-group', group); } catch (e) {} return draw(); }
    if (act === 'cap') { const k = a.dataset.k, v = +a.dataset.v; if ((k === 'rev' && CAP_REV.includes(v)) || (k === 'add' && CAP_ADD.includes(v))) { setCap(k, v); D.track?.('단어하루양'); } return draw(); }
    if (act === 'pathchange') return D.openTest?.();   // 길은 레벨테스트 목표로 바꾼다
    if (act === 'review') { if (window.cpGateRecords?.()) return; const d = due().slice(0, caps().rev || Infinity); view = { tab: 'pick', pick: { words: d, from: null, title: t(`복습 ${d.length}개`, `Review ${d.length}`), back: 'data-tab="home"' } }; mark('review'); return draw(); }
    if (act === 'starstudy') { const d = starIds().map((id) => byId.get(id)).filter(Boolean); view = { tab: 'pick', pick: { words: d, from: null, title: t(`별표 ${d.length}개`, `Starred ${d.length}`), back: 'data-tab="mine"' } }; return draw(); }
    if (act === 'star') {
      const id = a.dataset.id;
      toggleStar(id);
      if (isStar(id)) D.track('단어별표');
      a.classList.toggle('on', isStar(id)); a.textContent = isStar(id) ? '★' : '☆';
      return;
    }
    if (act === 'add') return openSheet([a.dataset.h]);
    if (act === 'addall') return openSheet(view.pick.words.map((w) => w.h));
    if (act === 'sheetx') { sheet = null; return draw(); }
    if (act === 'fpick') { const id = a.dataset.id; sheet.sel.has(id) ? sheet.sel.delete(id) : sheet.sel.add(id); return draw(); }
    if (act === 'fnew') {
      return ask({ title: t('새 단어장', 'New wordbook'), input: t(`단어장 ${folders().length + 1}`, `Wordbook ${folders().length + 1}`), ok: t('만들기', 'Create'),
        done: (name) => { if (name) { const id = newFolder(name.slice(0, 30)); D.syncSoon?.(); if (sheet) sheet.sel.add(id); } draw(); } });
    }
    if (act === 'fsave') {
      const { heads, sel, had } = sheet;
      sheet = null;
      const ids = heads.map((h) => byHead.get(h)).filter(Boolean).map(idOf);
      if (sel.has('*star') && !had.has('*star')) ids.forEach((id) => { if (!isStar(id)) toggleStar(id); });
      if (had.has('*star') && !sel.has('*star')) ids.forEach((id) => { if (isStar(id)) toggleStar(id); });
      sel.forEach((id) => { if (id !== '*star') putInFolder(id, heads, true); });
      had.forEach((id) => { if (id !== '*star' && !sel.has(id)) putInFolder(id, heads, false); });
      const nSel = [...sel].length;
      D.syncSoon?.();
      draw();
      toast(nSel ? t(`단어장 ${nSel}곳에 담았어요`, `Saved to ${nSel} wordbook${nSel > 1 ? 's' : ''}`) : t('내 단어장에 담았어요', 'Saved to your wordbook'));
      return D.saveWords(heads.map(toSave), null);
    }
    if (act === 'fopen') return openFolder(a.dataset.id);
    if (act === 'frename') {
      const f = S.fd[view.pick.folder]; if (!f) return;
      const id = view.pick.folder;
      return ask({ title: t('단어장 이름 바꾸기', 'Rename wordbook'), input: f.n, ok: t('바꾸기', 'Rename'),
        done: (name) => { if (name) { f.n = name.slice(0, 30); f.t = Date.now(); save(); D.syncSoon?.(); } openFolder(id); } });
    }
    if (act === 'fdel') {
      const f = S.fd[view.pick.folder]; if (!f) return;
      return ask({ title: t(`「${f.n}」 폴더를 지울까요?`, `Delete “${f.n}”?`), msg: t('낱말은 내 단어장에 그대로 남아요.', 'The words stay in your wordbook.'), ok: t('지우기', 'Delete'), danger: true,
        done: () => { f.del = true; f.t = Date.now(); save(); D.syncSoon?.(); view = { tab: 'mine' }; draw(); } });
    }
    if (act === 'share') return shareSet(a);
    if (act === 'pdf') return printSet(a);
    if (act === 'mystudy') { view = { tab: 'pick', pick: { words: mineWords, from: null, title: t(`내 단어장 ${mineWords.length}개`, `My wordbook — ${mineWords.length}`), back: 'data-tab="mine"' } }; return draw(); }
    if (act === 'login') return D.openAccount();
    if (act === 'quit') {
      const stop = () => { run = null; view = { tab: 'home' }; mark(''); draw(); };
      return run?.cur ? ask({ title: t('공부를 그만할까요?', 'Stop now?'), msg: t('푼 것은 기록돼요.', 'What you answered is saved.'), ok: t('그만하기', 'Stop'), done: stop }) : stop();
    }
    if (act === 'intronext') return introStep(1);
    if (act === 'introprev') return introStep(-1);
    if (act === 'introshow') { view.intro.open.add(view.intro.i); return draw(); }
    if (act === 'introskip') { const it = view.intro; view = sessionPick(it.topic, it.n, it.words, true); return draw(); }
    if (act === 'dlgx') { dlg = null; return draw(); }
    if (act === 'dlgok') { const v = root.querySelector('#wdDlgIn')?.value.trim() ?? ''; const cb = dlg?.done; dlg = null; return cb ? cb(v) : draw(); }
    if (act === 'flip') { if (run) { run.flip = !run.flip; if (run.flip) sayIf(run.cur.w); draw(); } return; }
    if (act === 'rate') return rate(a.dataset.how);
    if (act === 'tile') return tapTile(+a.dataset.i);
    if (act === 'rematch') return startRun(run.words, 'match', run.from);
    if (act === 'opt') return answerOpt(+a.dataset.i);
    if (act === 'next') return nextAfterFb();
    if (act === 'giveup') return answerType('');
    if (act === 'again') { const miss = run.words.filter((w) => run.res[idOf(w)] !== 'know'); return startRun(miss, run.mode, run.from); }
  });
  root.addEventListener('submit', (ev) => {
    const f = ev.target.closest('[data-act="type"]');
    if (!f) return;
    ev.preventDefault();
    answerType(root.querySelector('#wdType')?.value || '');
  });
  /* AI 질문 — 답이 올 때까지 「생각하는 중」, 낱말마다 마지막 답 하나를 기억 */
  async function wdAsk(q) {
    q = String(q || '').trim(); if (!q || !view.h) return;
    const h = view.h;
    aiCache.set(h, { q, text: t('생각하는 중…', 'Thinking…') }); draw();
    const r = await D.askAI?.(q);
    aiCache.set(h, { q, text: r?.text || t('지금은 답할 수 없어요.', 'No answer right now.') });
    if (view.tab === 'word' && view.h === h) draw();
  }
  root.addEventListener('submit', (ev) => {
    if (!ev.target.matches('[data-act="askform"]')) return;
    ev.preventDefault(); wdAsk(root.querySelector('#wdAiQ')?.value);
  });
  root.addEventListener('input', (ev) => {
    if (ev.target.id === 'wdXQ') { xs.q = ev.target.value; const box = root.querySelector('#wdXList'); if (box) box.innerHTML = xListHtml(xList()); return; }
    if (ev.target.id === 'wdTopicQ') { const box = root.querySelector('#wdTopicRes'); if (box) box.innerHTML = topicSearchHtml(ev.target.value); return; }
    if (ev.target.id !== 'wdQ') return;
    query = ev.target.value; sel = -1;
    if (view.tab === 'study') { view = { tab: 'home' }; run = null; draw(); return; }
    drawResults();
  });
  root.addEventListener('keydown', (ev) => {
    if (dlg && (ev.key === 'Enter' || ev.key === 'Escape') && !ev.isComposing) {
      ev.preventDefault(); root.querySelector(`.wd-dlg [data-act="${ev.key === 'Enter' ? 'dlgok' : 'dlgx'}"]`)?.click(); return;
    }
    if (ev.target.id !== 'wdQ') return;
    if (ev.isComposing) return;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (!lastHits.length) return;
      ev.preventDefault();
      sel = ev.key === 'ArrowDown' ? Math.min(lastHits.length - 1, sel + 1) : Math.max(-1, sel - 1);
      root.querySelectorAll('#wdHits .wd-row').forEach((b, i) => b.classList.toggle('sel', i === sel));
      root.querySelector('#wdHits .wd-row.sel')?.scrollIntoView({ block: 'nearest' });
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      const q = query.trim();
      if (!q) return;
      D.track('단어검색');
      const hit = lastHits[sel >= 0 ? sel : 0];
      if (hit && (sel >= 0 || norm(hit.h) === norm(q) || lastHits.length === 1)) openWord(hit.h);
      else mark(`search/${encodeURIComponent(q)}`);
    } else if (ev.key === 'Escape') { query = ''; ev.target.value = ''; drawResults(); }
  });
  /* 공부 판의 손가락 · 글쇠. 글을 치는 칸 안에서는 가로채지 않는다(Enter 제외 — 그건 form 이 받는다). */
  document.addEventListener('keydown', (ev) => {
    if (view.tab === 'intro' && !root.closest('.hidden') && !ev.target.matches?.('input, textarea') && !dlg) {
      if (ev.key === 'ArrowRight' || ev.key === 'Enter') { ev.preventDefault(); return introStep(1); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); return introStep(-1); }
    }
    if (!run || view.tab !== 'study' || root.closest('.hidden') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const typing = ev.target.matches?.('input, textarea');
    if (typing && ev.key !== 'Enter') return;
    if (!run.cur) return;
    if (run.mode === 'card') {
      if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); run.flip = !run.flip; if (run.flip) sayIf(run.cur.w); draw(); }
      else if (ev.key === '1' || ev.key === 'ArrowLeft') rate('no');
      else if (ev.key === '2' || ev.key === 'ArrowDown') rate('unsure');
      else if (ev.key === '3' || ev.key === 'ArrowRight') rate('know');
      return;
    }
    if (run.fb && ev.key === 'Enter') { ev.preventDefault(); return nextAfterFb(); }
    if (run.cur.stage === 0 && /^[1-4]$/.test(ev.key)) answerOpt(+ev.key - 1);
  });
  /* 카드 밀기 — 오른쪽 알아요, 왼쪽 몰라요. 끄는 동안 손가락을 따라오며 기울고 도장이 진해진다. 90px 넘게 놓으면 그쪽으로
     날아가고 채점, 덜 끌면 제자리로. 끈 뒤에 따라오는 click(뒤집기)은 한 번 막는다. */
  let sx = null, dragDx = 0, dragged = false;
  const card = () => root.querySelector('#wdCard');
  const paint = (dx) => {
    const c = card(); if (!c) return;
    c.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 18}deg)` : '';
    c.querySelector('.wd-stamp.know')?.style.setProperty('opacity', Math.max(0, Math.min(1, dx / 90)));
    c.querySelector('.wd-stamp.no')?.style.setProperty('opacity', Math.max(0, Math.min(1, -dx / 90)));
  };
  root.addEventListener('pointerdown', (ev) => {
    if (!run || run.mode !== 'card' || !ev.target.closest('#wdCard') || ev.target.closest('[data-say]')) return;
    sx = ev.clientX; dragDx = 0; dragged = false;
    card()?.classList.add('drag');
  });
  root.addEventListener('pointermove', (ev) => {
    if (sx == null) return;
    dragDx = ev.clientX - sx;
    if (Math.abs(dragDx) > 6) dragged = true;
    paint(dragDx);
  });
  const release = () => {
    if (sx == null) return;
    sx = null;
    const c = card(); c?.classList.remove('drag');
    if (Math.abs(dragDx) > 90 && c) {
      const how = dragDx > 0 ? 'know' : 'no';
      c.classList.add('fly');
      c.style.transform = `translateX(${dragDx > 0 ? 140 : -140}%) rotate(${dragDx > 0 ? 24 : -24}deg)`;
      setTimeout(() => rate(how), 180);
    } else paint(0);
    dragDx = 0;
  };
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);
  root.addEventListener('click', (ev) => { if (dragged && ev.target.closest('#wdCard')) { dragged = false; ev.stopPropagation(); ev.preventDefault(); } }, true);

  /* 주소 → 화면. sub: '' | learn | review | star | stats | topic/<id>[/<n> | /topik1 | /topik2] | w/<낱말> | search/<검색어> | set/<낱말>.<낱말>… */
  let showN = 0;
  async function show(sub) {
    if (TRACKS.topik2.length) showN++;
    else {
      const p = addTrack2();
      if (topik1Enough(sub)) p.then(() => { if (!dlg) redraw(); }).catch(() => {});   // 먼저 그리고, 오면 한 번 더
      else {
        const my = ++showN;
        await p;
        if (my !== showN || root.closest('.hidden')) return;   // 받는 사이에 다른 곳을 눌렀다
      }
    }
    const [a, b, c] = String(sub || '').split('/');
    run = null; query = ''; sel = -1;
    D.track('단어열기');
    const go = () => {
      if (a === 'w' && b) { view = { tab: 'word', h: decodeURIComponent(b) }; addRecent(view.h); }
      else if (a === 'play' && ['match', 'test', 'dict'].includes(b)) {
        /* 게임 화면에서 곧장 — 오늘의 새 낱말(다음 세션)로 바로 판을 연다. */
        const n = nextSession() ?? 0;
        startRun(chunk(VOCAB)[n], b, { topic: 'all', n });
        return;
      }
      else if (a === 'search' && b) { query = decodeURIComponent(b); view = { tab: 'home' }; }
      else if (a === 'set' && b) openSet(b);
      else if (a === 'today') { const p = myPath(); if (p) { openSession(p.topic, nextSession(p.topic) ?? 0); return; } view = { tab: 'home' }; }
      else if (a === 'topic' && b) {
        /* 정적 목록 쪽(/topik1-words/ · /topik2-words/)은 과정을 붙여 보낸다 — 지금 고른 과정과 달라도 그 목록이 열리게. */
        if (c === 'topik1' || c === 'topik2') setTrack(c);
        else if (c) { openSession(b.replace('~', '/'), Math.max(0, +c - 1)); return; }
        view = { tab: 'topic', topic: b.replace('~', '/') };
      } else if (['idiom4', 'proverb', 'idiom'].includes(a)) { xs.ty = a; xs.lv = 0; xs.q = ''; xs.quiz = null; view = { tab: 'expr' }; exprNeed(); }
      else if (a === 'expr' && b) { view = { tab: 'xone', id: b }; exprNeed(); }
      else if (['learn', 'review', 'star', 'stats', 'mine', 'expr'].includes(a)) view = { tab: a };
      else view = { tab: 'home' };
      draw();
    };
    /* 사전은 검색 · 사전 낱말 화면에만 필요하다. 먼저 그리고, 오면 다시 그린다. */
    go();
    D.glossNeed().then(() => { IDX = null; if (query || view.tab === 'word') draw(); }).catch(() => {});
  }
  /* 기록을 서버와 맞춘 뒤(syncVocab) 새 기록으로 다시 그린다. 공부 판 도중이면 건드리지 않는다. */
  const redraw = () => { if (!root.closest('.hidden') && view.tab !== 'study') draw(); };
  return { show, redraw };
}
