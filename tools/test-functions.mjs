/* 서버 함수 시험(2026-12-18 품질 점검 「서버 함수 자동 시험 0」).

   두 가지:
   (1) 기본 — 함수 코드(supabase/functions/<이름>/index.ts)를 **고치지 않고 그대로** Node 에서 돌린다.
       Deno 대신 가짜 Deno(env · serve), Supabase 대신 메모리 표, Gemini · Resend 대신 가짜 fetch 를 넣는다.
       서명 검증 · 같은 이벤트 두 번(멱등) · 모르는 이벤트 · 로그인 없음 · 한도 넘음 · AI 실패 때 횟수 되돌림을 본다.
       비밀 값 · 네트워크 · 실제 결제 없이 돈다 → CI(check-functions) · preflight 에 들어 있다.
   (2) --live — 배포된 주소(https://<ref>.supabase.co/functions/v1/…)에 **거절되어야 하는 요청만** 보낸다:
       서명 없음 · 틀린 서명 · 빈 몸 · 너무 큰 몸 · 허용 안 된 Origin · 로그인 없음 · 공개 anon 키만.
       돈 · 자료가 바뀌는 요청은 보내지 않는다(맞는 서명 · 로그인 토큰을 갖고 있지 않다). site-audit(주간)이 돌린다.

   사용: node tools/test-functions.mjs            → 통과면 끝값 0
         node tools/test-functions.mjs --live [--out 파일.md]
   Node 22 의 module.stripTypeScriptTypes 로 TypeScript 표시만 지운다(동작은 그대로). */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { stripTypeScriptTypes } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const LIVE = args.includes('--live');
const OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : '';
process.removeAllListeners('warning');   // stripTypeScriptTypes 의 「실험 기능」 경고 줄을 감춘다

/* ── 가짜 Supabase ─────────────────────────────────────────── */
function fakeDb(seed = {}) {
  const T = Object.fromEntries(Object.entries(seed).map(([k, v]) => [k, v.map((r) => ({ ...r }))]));
  const tbl = (n) => (T[n] ||= []);
  const users = new Map();   // 토큰 → user
  const rpc = {};            // 이름 → (args) => { data, error }
  const builder = (name) => {
    const st = { op: 'select', filters: [], val: null, conflict: '' };
    const match = (r) => st.filters.every(([k, v]) => r[k] === v);
    const run = () => {
      const rows = tbl(name);
      if (st.op === 'select') return { data: rows.filter(match).map((r) => ({ ...r })), error: null };
      if (st.op === 'update') { rows.filter(match).forEach((r) => Object.assign(r, st.val)); return { data: null, error: null }; }
      if (st.op === 'delete') { T[name] = rows.filter((r) => !match(r)); return { data: null, error: null }; }
      if (st.op === 'upsert') {
        const keys = (st.conflict || 'id').split(',');
        for (const v of [].concat(st.val)) {
          const old = rows.find((r) => keys.every((k) => r[k] === v[k]));
          if (old) Object.assign(old, v); else rows.push({ ...v });
        }
        return { data: null, error: null };
      }
      return { data: null, error: null };
    };
    const b = {
      select() { return b; }, order() { return b; }, limit() { return b; },
      eq(k, v) { st.filters.push([k, v]); return b; },
      update(v) { st.op = 'update'; st.val = v; return b; },
      delete() { st.op = 'delete'; return b; },
      upsert(v, o = {}) { st.op = 'upsert'; st.val = v; st.conflict = o.onConflict || ''; return b; },
      insert(v) { st.op = 'upsert'; st.val = v; st.conflict = '__none__'; return b; },
      maybeSingle() { const r = run(); return Promise.resolve({ data: r.data?.[0] ?? null, error: null }); },
      single() { return b.maybeSingle(); },
      then(ok, bad) { return Promise.resolve(run()).then(ok, bad); },
    };
    return b;
  };
  const createClient = (_url, _key, opts = {}) => ({
    from: builder,
    rpc: async (n, a) => (rpc[n] ? rpc[n](a) : { data: null, error: { message: `no rpc ${n}` } }),
    auth: {
      getUser: async (tok) => {
        const t = tok ?? String(opts.global?.headers?.Authorization || '').replace(/^Bearer\s+/i, '');
        const u = users.get(t);
        return u ? { data: { user: u }, error: null } : { data: { user: null }, error: { message: 'bad jwt' } };
      },
      admin: { getUserById: async (id) => ({ data: { user: [...users.values()].find((u) => u.id === id) || null } }) },
    },
  });
  return { T, tbl, users, rpc, createClient };
}

/* index.ts 를 그대로 읽어 import 한 줄만 가짜로 바꾸고, Deno.serve 에 넘긴 처리기를 돌려준다 */
async function loadFn(name, { env = {}, db, fetch: f }) {
  let src = fs.readFileSync(path.join(ROOT, 'supabase/functions', name, 'index.ts'), 'utf8');
  src = src.replace(/^import \{ createClient \} from ['"][^'"]+['"];?$/m, 'const { createClient } = __deps;');
  if (/^import /m.test(src)) throw new Error(`${name}: 바꾸지 못한 import 가 있다`);
  const js = stripTypeScriptTypes(src);
  let handler = null;
  const Deno = { env: { get: (k) => (k in env ? env[k] : undefined) }, serve: (h) => { handler = typeof h === 'function' ? h : h.handler; } };
  const quiet = { log() {}, warn() {}, error() {}, info() {} };
  const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
  await new AsyncFn('Deno', '__deps', 'fetch', 'console', js)(Deno, { createClient: db.createClient }, f || (async () => { throw new Error('no network in test'); }), quiet);
  if (!handler) throw new Error(`${name}: Deno.serve 를 찾지 못했다`);
  // 처리기가 던지면 Deno 는 500 을 돌려준다(CORS 머리 없이) — 같게 흉내
  return async (req) => { try { return await handler(req); } catch (e) { return new Response('uncaught: ' + e.message, { status: 500 }); } };
}

/* Standard Webhooks 서명 — Polar 와 같은 방식(secret 글자 그대로를 열쇠로) */
const swSign = (secret, id, ts, raw, b64key = false) => {
  const key = b64key ? Buffer.from(secret.slice(6), 'base64') : Buffer.from(secret);
  return 'v1,' + crypto.createHmac('sha256', key).update(`${id}.${ts}.${raw}`).digest('base64');
};
const now = () => Math.floor(Date.now() / 1000);
const UID = '11111111-2222-3333-4444-555555555555';
const results = [];
const check = (group, what, ok, got = '') => results.push({ group, what, ok: !!ok, got: String(got) });

/* ── (1) 함수 코드 그대로 시험 ─────────────────────────────── */
async function offline() {
  const SECRET = 'test_secret_not_real';
  /* polar-webhook */
  {
    const db = fakeDb({ subscriptions: [] });
    const h = await loadFn('polar-webhook', { env: { POLAR_WEBHOOK_SECRET: SECRET, SUPABASE_URL: 'x', SUPABASE_SERVICE_ROLE_KEY: 'x' }, db });
    const send = async (body, { id = 'msg_' + Math.random(), ts = now(), sig, method = 'POST' } = {}) => {
      const raw = typeof body === 'string' ? body : JSON.stringify(body);
      const headers = { 'content-type': 'application/json' };
      if (sig !== null) { headers['webhook-id'] = id; headers['webhook-timestamp'] = String(ts); headers['webhook-signature'] = sig ?? swSign(SECRET, id, ts, raw); }
      const r = await h(new Request('https://x/functions/v1/polar-webhook', { method, headers, body: method === 'GET' ? undefined : raw }));
      return { status: r.status, text: await r.text() };
    };
    const G = 'polar-webhook';
    const row = () => db.tbl('subscriptions').find((r) => r.user_id === UID);
    const sub = (type, data) => ({ type, timestamp: new Date().toISOString(), data: { id: 'sub_1', status: 'active', customer: { external_id: UID, id: 'cus_1' }, recurring_interval: 'month', current_period_end: '2027-01-18T00:00:00Z', modified_at: '2026-12-18T00:00:00Z', ...data } });
    let r = await send({}, { method: 'GET', sig: null }); check(G, 'GET → 405', r.status === 405, r.status);
    r = await send(sub('subscription.created'), { sig: null }); check(G, '서명 없음 → 401 · 표 그대로', r.status === 401 && !row(), r.status);
    r = await send(sub('subscription.created'), { sig: 'v1,AAAA' }); check(G, '틀린 서명 → 401', r.status === 401 && !row(), r.status);
    r = await send(sub('subscription.created'), { sig: swSign('other_secret', 'm', now(), '{}') }); check(G, '다른 열쇠 서명 → 401', r.status === 401 && !row(), r.status);
    { const ts = now() - 600, raw = JSON.stringify(sub('subscription.created')); r = await send(raw, { ts, id: 'old', sig: swSign(SECRET, 'old', ts, raw) }); check(G, '10분 지난 서명(되풀이) → 401', r.status === 401 && !row(), r.status); }
    r = await send('', {}); check(G, '빈 몸(서명은 맞음) → 400 · 500 아님', r.status === 400, r.status);
    r = await send('x'.repeat(2_000_000), { sig: 'v1,AAAA' }); check(G, '너무 큰 몸 + 틀린 서명 → 401', r.status === 401, r.status);
    r = await send({ type: 'checkout.created', data: { customer: { external_id: UID } } }); check(G, '모르는 이벤트 → 200 ignored · 표 그대로', r.status === 200 && r.text === 'ignored' && !row(), `${r.status} ${r.text}`);
    r = await send(sub('subscription.created', { customer: {} })); check(G, '누구 것인지 모름 → 200(되보내기 멈춤) · 표 그대로', r.status === 200 && !row(), `${r.status} ${r.text}`);
    const ev = sub('subscription.created'), raw = JSON.stringify(ev), ts = now();
    r = await send(raw, { id: 'msg_same', ts, sig: swSign(SECRET, 'msg_same', ts, raw) }); check(G, '구독 생김 → active · monthly', r.status === 200 && row()?.status === 'active' && row()?.plan === 'monthly', `${r.status} ${row()?.status}`);
    const snap = JSON.stringify(row());
    r = await send(raw, { id: 'msg_same', ts, sig: swSign(SECRET, 'msg_same', ts, raw) }); check(G, '같은 이벤트 두 번 → 표 같음(멱등)', r.status === 200 && JSON.stringify(row()) === snap, r.status);
    r = await send(sub('subscription.updated', { status: 'canceled', modified_at: '2026-12-01T00:00:00Z' })); check(G, '늦게 온 옛 소식 → stale · 덮어쓰지 않음', r.text === 'stale' && row()?.status === 'active', r.text);
    { const k = 'whsec_' + Buffer.from('b64-key-test').toString('base64'); const db2 = fakeDb(); const h2 = await loadFn('polar-webhook', { env: { POLAR_WEBHOOK_SECRET: k, SUPABASE_URL: 'x', SUPABASE_SERVICE_ROLE_KEY: 'x' }, db: db2 });
      const raw2 = JSON.stringify(sub('subscription.created')), t2 = now(); const rr = await h2(new Request('https://x/', { method: 'POST', headers: { 'webhook-id': 'a', 'webhook-timestamp': String(t2), 'webhook-signature': swSign(k, 'a', t2, raw2, true) }, body: raw2 }));
      check(G, 'whsec_ 열쇠(base64 방식) 서명도 받음', rr.status === 200 && db2.tbl('subscriptions').length === 1, rr.status); }
    { const db3 = fakeDb(); const env3 = { SUPABASE_URL: 'x', SUPABASE_SERVICE_ROLE_KEY: 'x', POLAR_WEBHOOK_SECRET: SECRET, POLAR_SANDBOX_WEBHOOK_SECRET: 'sandbox_secret' };
      const h3 = await loadFn('polar-webhook', { env: env3, db: db3 }); const raw3 = JSON.stringify(sub('subscription.created')), t3 = now();
      const sb3 = await h3(new Request('https://x/', { method: 'POST', headers: { 'webhook-id': 's', 'webhook-timestamp': String(t3), 'webhook-signature': swSign('sandbox_secret', 's', t3, raw3) }, body: raw3 }));
      const h4 = await loadFn('polar-webhook', { env: { ...env3, POLAR_SANDBOX_WEBHOOK_SECRET: undefined }, db: fakeDb() });
      const sb4 = await h4(new Request('https://x/', { method: 'POST', headers: { 'webhook-id': 's', 'webhook-timestamp': String(t3), 'webhook-signature': swSign('sandbox_secret', 's', t3, raw3) }, body: raw3 }));
      check(G, '시험 모드 secret: 넣었을 때만 받음(지우면 401)', sb3.status === 200 && sb4.status === 401, `${sb3.status}/${sb4.status}`); }
    r = await send(sub('subscription.updated', { cancel_at_period_end: true, modified_at: '2026-12-19T00:00:00Z' })); check(G, '해지 예약 → canceled + 기간 끝 날짜', row()?.status === 'canceled' && row()?.current_period_end === '2027-01-18T00:00:00Z', row()?.status);
    r = await send(sub('subscription.revoked', { status: 'canceled', ended_at: '2026-12-20T00:00:00Z', modified_at: '2026-12-20T00:00:00Z' })); check(G, '접근 거둠(revoked) → canceled · 지금 닫힘', row()?.status === 'canceled' && row()?.current_period_end === '2026-12-20T00:00:00Z', row()?.current_period_end);
    r = await send(sub('subscription.created', { recurring_interval: 'year', modified_at: '2026-12-21T00:00:00Z' })); check(G, '연 구독 → yearly', row()?.plan === 'yearly', row()?.plan);
    /* 시험 패스(한 번 결제) */
    const order = (type, o = {}) => ({ type, data: { id: 'ord_1', billing_reason: 'purchase', product_id: '47e43939-85bc-4273-ab45-fb24aa8bfc07', customer: { external_id: UID }, ...o } });
    r = await send(order('order.paid')); check(G, '구독 중에 패스 결제 → 구독 그대로', r.text === 'has subscription' && row()?.plan === 'yearly', r.text);
    db.T.subscriptions = [];
    r = await send(order('order.paid', { billing_reason: 'subscription_cycle' })); check(G, '구독 갱신 주문 → 패스로 안 셈', r.text === 'not a pass' && !row(), r.text);
    const BOOK = { id: 'ord_book', product_id: 'd2c0708f-e434-4136-a16c-33003e6043ac' };
    r = await send(order('order.paid', BOOK)); check(G, '책 결제 → 패스 안 열림', r.text === 'not a pass' && !row(), r.text);
    r = await send(order('order.paid', { product_id: undefined })); check(G, '상품을 모르는 결제 → 패스 안 열림', r.text === 'not a pass' && !row(), r.text);
    r = await send(order('order.paid')); const end1 = row()?.current_period_end;
    check(G, '패스 결제 → pass · 90일', row()?.status === 'pass' && Math.abs(Date.parse(end1) - Date.now() - 90 * 864e5) < 6e4, end1);
    r = await send(order('order.paid')); check(G, '같은 패스 주문 두 번 → 90일 한 번만(멱등)', row()?.current_period_end === end1, `${r.text} ${row()?.current_period_end}`);
    r = await send(order('order.paid', { id: 'ord_2' })); check(G, '패스 또 삼(다른 주문) → 끝에서 90일 이어 붙임', Math.abs(Date.parse(row()?.current_period_end) - Date.parse(end1) - 90 * 864e5) < 6e4, row()?.current_period_end);
    r = await send(order('order.refunded', BOOK)); check(G, '책 환불 → 패스 그대로', r.text === 'not a pass' && row()?.status === 'pass', `${r.text} ${row()?.status}`);
    r = await send(order('order.refunded', { id: 'ord_2' })); check(G, '패스 환불 → canceled · 지금 닫힘', row()?.status === 'canceled' && Date.parse(row()?.current_period_end) <= Date.now() + 1000, row()?.status);
    r = await send(order('order.paid', { id: 'ord_2' })); check(G, '환불 뒤 늦게 다시 온 결제 알림 → 다시 안 열림', r.text === 'dup' && row()?.status === 'canceled', `${r.text} ${row()?.status}`);
  }

  /* grade-writing — 로그인 · Pro · 한도 · AI 실패 */
  {
    const G = 'grade-writing';
    const db = fakeDb({ writing_usage: [] });
    db.users.set('tok_free', { id: 'u_free' }); db.users.set('tok_pro', { id: 'u_pro' }); db.users.set('tok_new', { id: 'u_new' });
    const usage = { u_pro: 0 };
    db.rpc.is_pro = ({ uid }) => ({ data: uid === 'u_pro', error: null });
    const tasted = new Set(['u_free']);
    db.rpc.writing_free_taste_take = ({ uid }) => { if (tasted.has(uid)) return { data: false, error: null }; tasted.add(uid); return { data: true, error: null }; };
    db.rpc.writing_usage_bump = ({ uid }) => { usage[uid] = (usage[uid] || 0) + 1; db.tbl('writing_usage').splice(0, 9, { user_id: uid, n: usage[uid], day: new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10) }); return { data: usage[uid], error: null }; };
    let gemini = 'ok';
    const ITEM = { id: 'w53-1', q: 53, title: 't', passage: 'p', tasks: [], points: {}, deduct: [], samples: [] };
    const f = async (url) => {
      if (String(url).includes('items.json')) return new Response(JSON.stringify([ITEM]));
      if (gemini === 'down') return new Response('{"error":"x"}', { status: 503 });
      if (gemini === 'throw') throw new Error('network');
      const out = { content: { score: 99, comment: 'c' }, structure: { score: 3, comment: 's' }, language: { score: -5, comment: 'l' }, strengths: [], fixes: [{ from: '없는 말', to: 'x', why: 'y' }], next: 'n' };
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }));
    };
    const h = await loadFn('grade-writing', { env: { SUPABASE_URL: 'x', SUPABASE_SERVICE_ROLE_KEY: 'x', GEMINI_API_KEY: 'fake' }, db, fetch: f });
    const call = async (tok, body, { method = 'POST', origin = 'https://everykoreans.com' } = {}) => {
      const r = await h(new Request('https://x/functions/v1/grade-writing', { method, headers: { origin, 'content-type': 'application/json', ...(tok ? { authorization: `Bearer ${tok}` } : {}) }, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined }));
      return { status: r.status, cors: r.headers.get('access-control-allow-origin'), j: await r.json().catch(() => null) };
    };
    const text = '가'.repeat(220);
    let r = await call(null, null, { method: 'OPTIONS', origin: 'https://evil.example' }); check(G, 'OPTIONS → 허용 Origin 은 everykoreans.com 하나', r.status === 200 && r.cors === 'https://everykoreans.com', r.cors);
    r = await call(null, null, { method: 'GET' }); check(G, 'GET → 405', r.status === 405, r.status);
    r = await call(null, { id: 'w53-1', text }); check(G, '로그인 없음 → 401 login', r.status === 401 && r.j?.error === 'login', r.status);
    r = await call('tok_forged', { id: 'w53-1', text }); check(G, '가짜 토큰 → 401', r.status === 401, r.status);
    r = await call('tok_pro', '{not json'); check(G, '깨진 JSON → 400 item', r.status === 400, r.status);
    r = await call('tok_pro', { id: 'nope', text }); check(G, '없는 문항 → 400 item', r.status === 400 && r.j?.error === 'item', r.status);
    r = await call('tok_pro', { id: 'w53-1', text: '짧다' }); check(G, '50자 미만 → 400 short', r.status === 400 && r.j?.error === 'short', r.status);
    r = await call('tok_free', { id: 'w53-1', text }); check(G, '무료 · 맛보기 이미 씀 → 403 pro_only', r.status === 403 && r.j?.error === 'pro_only', r.status);
    r = await call('tok_new', { id: 'w53-1', text }); check(G, '무료 · 첫 맛보기 → 200 taste', r.status === 200 && r.j?.taste === true, r.status);
    r = await call('tok_new', { id: 'w53-1', text }); check(G, '무료 · 맛보기 두 번째 → 403', r.status === 403, r.status);
    r = await call('tok_pro', { id: 'w53-1', text }); check(G, 'Pro → 200 · 점수는 배점 안으로 자름 · 없는 고칠 말은 뺌', r.status === 200 && r.j.content.score === 7 && r.j.language.score === 0 && r.j.total === 10 && r.j.fixes.length === 0, JSON.stringify(r.j?.total));
    gemini = 'down'; const before = usage.u_pro;
    r = await call('tok_pro', { id: 'w53-1', text }); check(G, 'Gemini 503 → 502 ai · 센 횟수 되돌림', r.status === 502 && r.j?.error === 'ai' && db.tbl('writing_usage')[0]?.n === before, `${r.status} n=${db.tbl('writing_usage')[0]?.n}`);
    gemini = 'throw'; r = await call('tok_pro', { id: 'w53-1', text }); check(G, 'Gemini 끊김 → 502 · CORS 머리 있음(화면이 오류를 읽음)', r.status === 502 && r.cors === 'https://everykoreans.com', r.status);
    gemini = 'ok'; usage.u_pro = 30;
    r = await call('tok_pro', { id: 'w53-1', text }); check(G, 'Pro 하루 30번 넘음 → 429 daily_limit', r.status === 429 && r.j?.error === 'daily_limit', r.status);
  }

  /* ask-helper — 로그인 · 입력 검사 · 한도 */
  {
    const G = 'ask-helper';
    const db = fakeDb({ ai_usage: [{ user_id: 'u_lim', day: new Date().toISOString().slice(0, 10), chat_count: 20 }] });
    db.users.set('tok_a', { id: 'u_a' }); db.users.set('tok_lim', { id: 'u_lim' });
    db.rpc.is_pro = () => ({ data: false, error: null });
    let gem = 'ok';
    const f = async () => gem === 'down' ? new Response('down', { status: 503 }) : new Response(JSON.stringify({ outputs: [{ type: 'text', text: JSON.stringify({ grounded: true, answer: 'a', used: [] }) }], candidates: [{ content: { parts: [{ text: JSON.stringify({ grounded: true, answer: 'a', used: [] }) }] } }] }));
    const env = { SUPABASE_URL: 'x', SUPABASE_ANON_KEY: 'x', SUPABASE_SERVICE_ROLE_KEY: 'x', GEMINI_API_KEY: 'fake' };
    const h = await loadFn('ask-helper', { env, db, fetch: f });
    const call = async (tok, body) => { const r = await h(new Request('https://x/', { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body: typeof body === 'string' ? body : JSON.stringify(body) })); return { status: r.status, j: await r.json().catch(() => null) }; };
    let r = await call(null, { q: '안녕' }); check(G, '로그인 없음 → 401', r.status === 401, r.status);
    r = await call('tok_forged', { q: '안녕' }); check(G, '가짜 토큰 → 401', r.status === 401, r.status);
    r = await call('tok_a', { q: '' }); check(G, '빈 질문 → 400', r.status === 400, r.status);
    r = await call('tok_a', { q: '가'.repeat(301) }); check(G, '301자 질문 → 400', r.status === 400, r.status);
    r = await call('tok_a', { q: '안녕', cites: new Array(7).fill({}) }); check(G, '자료 7개 → 400', r.status === 400, r.status);
    r = await call('tok_a', { q: '안녕', cites: 'x' }); check(G, 'cites 가 배열 아님 → 400', r.status === 400, r.status);
    r = await call('tok_lim', { q: '안녕' }); check(G, '무료 20번 넘음 → 429 daily_limit', r.status === 429 && r.j?.error === 'daily_limit', r.status);
    gem = 'down'; r = await call('tok_a', { q: '안녕' }); check(G, 'Gemini 503 → 502 · 횟수 안 셈', r.status === 502 && !db.tbl('ai_usage').some((x) => x.user_id === 'u_a'), r.status);
    { const h2 = await loadFn('ask-helper', { env: { ...env, GEMINI_API_KEY: undefined }, db, fetch: f }); const rr = await h2(new Request('https://x/', { method: 'POST', headers: { Authorization: 'Bearer tok_a' }, body: '{"q":"안녕"}' })); check(G, 'Gemini 열쇠 없음 → 500(조용히 0점 주지 않음)', rr.status === 500, rr.status); }
  }

  /* daily-reminder — 예약 열쇠 · 수신 거부 링크 서명 */
  {
    const G = 'daily-reminder';
    const db = fakeDb({ reminder_prefs: [{ user_id: UID, email_on: true }] });
    const mk = (CRON_KEY) => loadFn('daily-reminder', { env: { SUPABASE_URL: 'x', SUPABASE_SERVICE_ROLE_KEY: 'x', CRON_KEY }, db, fetch: async () => new Response('{}') });
    const h = await mk('cron_test_key');
    let r = await h(new Request('https://x/', { method: 'POST' })); check(G, '예약 열쇠 없음 → 403', r.status === 403, r.status);
    r = await h(new Request('https://x/', { method: 'POST', headers: { 'x-cron-key': 'wrong' } })); check(G, '틀린 예약 열쇠 → 403', r.status === 403, r.status);
    r = await h(new Request(`https://x/?u=${UID}&s=deadbeef`)); check(G, '수신 거부 링크 틀린 서명 → 400 · 그대로 켜짐', r.status === 400 && db.tbl('reminder_prefs')[0].email_on === true, r.status);
    const good = crypto.createHmac('sha256', 'cron_test_key').update(UID).digest().subarray(0, 16).toString('hex');
    r = await h(new Request(`https://x/?u=${UID}&s=${good}`)); check(G, '수신 거부 링크 맞는 서명 → 꺼짐', r.status === 200 && db.tbl('reminder_prefs')[0].email_on === false, r.status);
    db.tbl('reminder_prefs')[0].email_on = true;
    const h0 = await mk(undefined);
    const empty = crypto.createHmac('sha256', '').update(UID).digest().subarray(0, 16).toString('hex');
    r = await h0(new Request(`https://x/?u=${UID}&s=${empty}`)); check(G, '열쇠가 비었을 때 빈 열쇠 서명 → 거절', r.status === 400 && db.tbl('reminder_prefs')[0].email_on === true, r.status);
    r = await h0(new Request('https://x/', { method: 'POST', headers: { 'x-cron-key': '' } })); check(G, '열쇠가 비었을 때 예약 호출 → 403', r.status === 403, r.status);
  }

  /* paddle-webhook — 안 쓰는 함수(2026-10-03 Paddle → Polar). 남아 있는 동안 서명 없는 요청은 막는지만 */
  {
    const G = 'paddle-webhook';
    const db = fakeDb({ subscriptions: [] });
    const h = await loadFn('paddle-webhook', { env: { PADDLE_WEBHOOK_SECRET: 'p', SUPABASE_URL: 'x', SUPABASE_SERVICE_ROLE_KEY: 'x' }, db });
    let r = await h(new Request('https://x/', { method: 'POST', body: '{"event_type":"subscription.created","data":{}}' })); check(G, '서명 없음 → 401 · 표 그대로', r.status === 401 && !db.tbl('subscriptions').length, r.status);
    r = await h(new Request('https://x/', { method: 'POST', headers: { 'paddle-signature': 'ts=1;h1=00' }, body: '{}' })); check(G, '틀린 서명 → 401', r.status === 401, r.status);
  }
}

/* ── (2) 배포된 주소에 거절되어야 하는 요청만 ───────────────── */
async function live() {
  const mod = fs.readFileSync(path.join(ROOT, 'app.module.js'), 'utf8');
  const URL0 = (mod.match(/const SB_URL = '([^']+)'/) || [])[1];
  const ANON = (mod.match(/const SB_ANON = '([^']+)'/) || [])[1];   // 브라우저에 공개된 anon 키(비밀 아님)
  const fn = (n) => `${URL0}/functions/v1/${n}`;
  const req = async (n, init = {}) => {
    const t0 = Date.now();
    try {
      const r = await fetch(fn(n), { ...init, signal: AbortSignal.timeout(20000) });
      return { status: r.status, cors: r.headers.get('access-control-allow-origin'), ms: Date.now() - t0 };
    } catch (e) { return { status: 0, err: String(e.cause?.code || e.message).slice(0, 60), ms: Date.now() - t0 }; }
  };
  const W = { 'webhook-id': 'probe', 'webhook-timestamp': String(now()), 'webhook-signature': 'v1,AAAA' };
  const A = { apikey: ANON, Authorization: `Bearer ${ANON}`, 'content-type': 'application/json' };
  const P = [
    // [함수, 무엇, 요청, 받아도 되는 코드]
    ['polar-webhook', '서명 없음', { method: 'POST', body: '{"type":"subscription.created","data":{}}' }, [401]],
    ['polar-webhook', '틀린 서명', { method: 'POST', headers: W, body: '{"type":"subscription.created","data":{}}' }, [401]],
    ['polar-webhook', '빈 몸', { method: 'POST', headers: W, body: '' }, [401]],
    ['polar-webhook', '너무 큰 몸(1MB)', { method: 'POST', headers: W, body: 'x'.repeat(1_000_000) }, [401, 413]],
    ['polar-webhook', 'GET', { method: 'GET' }, [405]],
    ['grade-writing', '로그인 없음', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"id":"w53-1","text":"x"}' }, [401]],
    ['grade-writing', '공개 anon 키만(사람 아님)', { method: 'POST', headers: A, body: '{"id":"w53-1","text":"x"}' }, [401]],
    ['grade-writing', '허용 안 된 Origin(OPTIONS)', { method: 'OPTIONS', headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'POST' } }, [200, 204], (r) => r.cors !== 'https://evil.example' && r.cors !== '*'],
    ['ask-helper', '로그인 없음', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"q":"x"}' }, [401]],
    ['ask-helper', '공개 anon 키만(사람 아님)', { method: 'POST', headers: A, body: '{"q":"x"}' }, [401]],
    ['daily-reminder', '예약 열쇠 없음', { method: 'POST', headers: A }, [401, 403]],
    ['daily-reminder', '수신 거부 틀린 서명', { method: 'GET' }, [400, 401], null, `?u=${UID}&s=deadbeef`],
    ['paddle-webhook', '서명 없음(안 쓰는 함수 — 지웠으면 404)', { method: 'POST', body: '{}' }, [401, 404]],
  ];
  for (const [n, what, init, okCodes, extra, qs] of P) {
    const r = qs ? await (async () => { const t0 = Date.now(); try { const x = await fetch(fn(n) + qs, { ...init, signal: AbortSignal.timeout(20000) }); return { status: x.status, ms: Date.now() - t0 }; } catch (e) { return { status: 0, err: String(e.message).slice(0, 60), ms: Date.now() - t0 }; } })() : await req(n, init);
    const ok = okCodes.includes(r.status) && (!extra || extra(r));
    check(n, `${what} → ${okCodes.join('/')}`, ok, r.status ? `${r.status}${r.cors ? ' cors=' + r.cors : ''} · ${r.ms}ms` : `못 닿음 ${r.err}`);
  }
}

if (LIVE) await live(); else await offline();

const bad = results.filter((x) => !x.ok);
const md = [`## 서버 함수 시험${LIVE ? ' — 배포된 주소(거절되어야 하는 요청만)' : ''}`, '', `${results.length}개 중 통과 ${results.length - bad.length} · 실패 ${bad.length}`, '',
  '| 함수 | 보내는 요청 → 기대 | 결과 | 받은 것 |', '|---|---|---|---|',
  ...results.map((x) => `| ${x.group} | ${x.what} | ${x.ok ? '✅' : '❌'} | ${x.got.replace(/\|/g, '/')} |`), ''].join('\n');
if (OUT) fs.writeFileSync(OUT, md);
if (bad.length) { console.log(md); process.exit(LIVE ? 0 : 1); }   // --live 는 알리는 용도(주간 이슈에 표) — 실패로 워크플로를 멈추지 않는다
console.log(`통과 — 서버 함수 ${results.length}가지${LIVE ? '(배포 주소)' : ''}`);
