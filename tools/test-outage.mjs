/* 장애 화면 시험(2026-12-18 품질 점검 「서버가 죽거나 느릴 때 화면이 어떻게 보이는지 확인한 적 없음」).

   Playwright 로 Supabase(로그인 · 표 · 함수) 요청을 가로채 세 가지 장애를 흉내 낸다:
     500   — 서버 오류(바로 500)
     slow  — 15초 동안 답이 없다가 500(「느림 10초+」)
     abort — 망 끊김(요청 자체가 실패)
   화면: 로그인 · 결제 단추(#pro → Polar 로 넘어가는지) · 결제 마치고 돌아옴(?pro=done) · AI 쓰기 채점 · 발음 AI · 도우미 AI.
   각 화면에서 「멈춤(단추가 계속 잠김 · 기다림 글자가 안 바뀜) · 빈칸 · JS 오류」가 없고, 사람에게 보이는 안내 글이 있는지 본다.
   로그인이 필요한 화면은 가짜 세션(이 브라우저 안에서만 쓰는 지어낸 토큰)을 넣는다 — 진짜 계정 · 진짜 결제 없음.
   Polar 결제 주소(buy.polar.sh)는 가로채서 빈 쪽을 준다(실제 결제 화면을 열지 않는다).

   사용: node tools/test-outage.mjs [--only 로그인] [--out 파일.md]   — 끝에 표, 실패가 있으면 끝값 1(--out 이 있으면 0, 주간 점검용) */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PW = process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright/index.mjs';
const CHROMIUM = process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium';   // 빈 값이면 playwright 기본 브라우저(GitHub Actions)
const { chromium } = await import(PW);
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : '';
const BASE_ARG = args.includes('--base') ? args[args.indexOf('--base') + 1] : '';   // 배포된 사이트로 돌릴 때(주간 점검)

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
let server = null, BASE = BASE_ARG;
if (!BASE) {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, r));
  BASE = `http://localhost:${server.address().port}/`;
}

const REF = 'tjgoevtvobvmlyefgxel';
/* 가짜 세션 — supabase-js 가 저장소에서 읽는 모양. 토큰은 지어낸 것(서명 없음), 서버로 가는 요청은 전부 가로챈다 */
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const exp = Math.floor(Date.now() / 1000) + 86400 * 30;
const FAKE_UID = '00000000-0000-4000-8000-000000000000';
const SESSION = { access_token: `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u({ sub: FAKE_UID, exp, role: 'authenticated', aud: 'authenticated' })}.fake`, refresh_token: 'fake', token_type: 'bearer', expires_in: 86400 * 30, expires_at: exp,
  user: { id: FAKE_UID, aud: 'authenticated', role: 'authenticated', email: 'outage-test@example.invalid', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' } };

const MODES = { '500': '서버 오류 500', slow: '느림(15초 뒤 500)', abort: '망 끊김' };
const ignore = /Failed to fetch|net::ERR|supabase|NetworkError|Load failed|clarity|googletagmanager|google-analytics|favicon|Failed to load resource|ERR_|polar/i;

async function withPage(browser, { mode, session, w = 390 }, fn) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, locale: 'ko-KR' });
  if (session) await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, [`sb-${REF}-auth-token`, JSON.stringify(SESSION)]);
  await ctx.route(`https://${REF}.supabase.co/**`, async (route) => {
    if (mode === 'abort') return route.abort('internetdisconnected');
    if (mode === 'slow') await new Promise((r) => setTimeout(r, 15000));
    return route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"simulated outage"}' }).catch(() => {});
  });
  let polarHit = '';
  await ctx.route('https://*.polar.sh/**', (route) => { polarHit = route.request().url(); return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>polar stub</p>' }); });
  await ctx.route(/googletagmanager|clarity\.ms|google-analytics/, (route) => route.abort());
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.split('\n')[0].slice(0, 120)));
  page.on('console', (m) => { if (m.type() === 'error' && !ignore.test(m.text()) && /TypeError|ReferenceError|is not/.test(m.text())) errs.push(m.text().slice(0, 120)); });
  try { return await fn(page, () => polarHit, errs); } finally { await ctx.close(); }
}
const txt = (page, sel) => page.locator(sel).first().innerText({ timeout: 2000 }).then((s) => s.replace(/\s+/g, ' ').trim()).catch(() => '');
const vis = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);
/* 「slow」 는 15초 뒤에 답이 온다 — 그 사이(11초)에 기다림 안내가 있는지, 끝난 뒤(20초)에 안내가 바뀌는지 본다 */
const settle = (mode) => (mode === 'slow' ? 20000 : 3500);

const SCREENS = {
  /* 로그인: 이메일 · 비밀번호를 넣고 로그인 → 오류 안내가 보이고 단추가 다시 눌려야 한다 */
  async 로그인(page, mode) {
    await page.goto(BASE + '#account', { waitUntil: 'load' });
    await page.waitForSelector('#wbEmail', { state: 'visible', timeout: 10000 });
    await page.fill('#wbEmail', 'outage-test@example.invalid');
    await page.fill('#wbPw', 'NotReal-1234');
    await page.click('#wbSubmit');
    let mid = '';
    if (mode === 'slow') { await page.waitForTimeout(11000); mid = (await vis(page, '#auOk')) ? await txt(page, '#auOk') : (await vis(page, '#wbErr')) ? await txt(page, '#wbErr') : ''; }
    await page.waitForTimeout(settle(mode) - (mode === 'slow' ? 11000 : 0));
    const err = (await vis(page, '#wbErr')) ? await txt(page, '#wbErr') : '';
    const locked = await page.locator('#wbSubmit').isDisabled().catch(() => false);
    return { mid, end: err, ok: !!err && !locked && (mode !== 'slow' || !!mid), note: locked ? '단추가 잠긴 채' : '' };
  },
  /* 결제 단추: 로그인한 사람이 #pro 에서 결제 단추 → Supabase 가 죽어도 Polar 결제 화면으로 넘어가야 한다 */
  async 결제단추(page, mode, polarHit) {
    await page.goto(BASE + '#pro', { waitUntil: 'load' });
    await page.waitForSelector('#proGo', { state: 'visible', timeout: 12000 });
    await page.click('#proGo');
    await page.waitForTimeout(3000);
    const hit = polarHit();
    return { mid: '', end: hit ? 'Polar 결제 화면으로 넘어감' : await txt(page, '#proGo'), ok: !!hit && /external_customer_id=/.test(hit) };
  },
  /* 결제 마치고 돌아옴: 「확인하는 중…」이 끝없이 남지 않고 「1~2분 안에 열려요 · 메일로 알려 주세요」로 바뀌어야 한다 */
  async 결제돌아옴(page, mode) {
    await page.goto(BASE + '?pro=done', { waitUntil: 'load' });
    await page.waitForSelector('#upWrap .up-note', { timeout: 12000 }).catch(() => {});
    const first = await txt(page, '#upWrap .up-note');
    await page.waitForTimeout(34000);   // 화면은 30초에서 끊는다
    const end = await txt(page, '#upWrap .up-note');
    return { mid: first, end, ok: !!end && !/확인하는 중|Confirming/.test(end) };
  },
  /* AI 쓰기 채점: 220자를 쓰고 「AI 채점 받기」 → 「잠시 후 다시 · 횟수는 줄지 않았어요」가 보여야 한다(쓴 글은 그대로) */
  async AI채점(page, mode) {
    await page.goto(BASE + '#learn/topik/II/writing/w53-1', { waitUntil: 'load' });
    await page.waitForSelector('#twText', { state: 'visible', timeout: 15000 });
    const essay = '가나다라마바사아자차카타파하 '.repeat(16);
    await page.fill('#twText', essay);
    await page.click('#twAi');
    let mid = '';
    if (mode === 'slow') { await page.waitForTimeout(11000); mid = await txt(page, '#twOut'); }
    await page.waitForTimeout(settle(mode) - (mode === 'slow' ? 11000 : 0));
    const end = await txt(page, '#twOut');
    const kept = (await page.inputValue('#twText').catch(() => '')) === essay;
    const locked = await page.locator('#twAi').isDisabled().catch(() => false);
    return { mid, end, ok: !!end && !/읽고 있어요|Reading your/.test(end) && kept && !locked, note: kept ? '쓴 글 그대로' : '쓴 글이 사라짐' };
  },
  /* 발음 AI: 점수 뒤에 붙는 AI 설명 — 실패하면 그 칸만 접고 점수는 남는다(멈춘 점 세 개가 남으면 안 됨) */
  async 발음AI(page, mode) {
    await page.goto(BASE + '#learn', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof window.ptAiGuess === 'function', null, { timeout: 15000 });
    page.evaluate(() => window.ptAiGuess('안녕하세요', '안녕하세여', 70)).catch(() => {});
    let mid = '';
    if (mode === 'slow') { await page.waitForTimeout(11000); mid = (await vis(page, '#ptAiLoad')) ? '기다림 표시(점 세 개)' : ''; }
    await page.waitForTimeout(settle(mode) - (mode === 'slow' ? 11000 : 0));
    const stuck = await vis(page, '#ptAiLoad');
    const hidden = await page.locator('#ptAi').evaluate((e) => e.classList.contains('hidden')).catch(() => true);
    return { mid, end: stuck ? '점 세 개가 계속' : hidden ? 'AI 칸 접힘(점수는 남음)' : await txt(page, '#ptAi'), ok: !stuck };
  },
  /* 도우미 AI: 질문 → 「AI 도우미에게 물어보기」 → 「지금은 답할 수 없어요. 잠시 후 다시」 말풍선 */
  async 도우미AI(page, mode) {
    await page.goto(BASE + '#learn', { waitUntil: 'load' });
    await page.waitForSelector('#hlpFab', { state: 'attached', timeout: 8000 });
    await page.evaluate(() => document.getElementById('hlpFab').click());   // 처음엔 화면 아래에 숨어 있다가 올라온다 — 눌린 것과 같게
    await page.waitForSelector('#hlpInput', { state: 'visible', timeout: 8000 });
    await page.fill('#hlpInput', '먹다와 드시다 차이');
    await page.press('#hlpInput', 'Enter');
    await page.waitForSelector('[data-hlpai]', { timeout: 8000 });
    await page.locator('[data-hlpai]').last().click();
    let mid = '';
    if (mode === 'slow') { await page.waitForTimeout(11000); mid = await page.locator('#hlpPanel').innerText().then((s) => (/생각하는 중|Thinking/.test(s) ? '생각하는 중…' : '')).catch(() => ''); }
    await page.waitForTimeout(settle(mode) - (mode === 'slow' ? 11000 : 0));
    const all = await page.locator('#hlpPanel').innerText().catch(() => '');
    const m = all.match(/지금은 답할 수 없어요[^\n]*|Couldn't get an answer[^\n]*/);
    return { mid, end: m ? m[0] : /생각하는 중|Thinking/.test(all) ? '생각하는 중… 그대로' : '(안내 없음)', ok: !!m };
  },
};

/* JS 오류 모으기(analytics.js js_error) — 우리 오류는 한 번만 · 외부 · 망 끊김 오류는 거르는지 */
async function jsErrorCheck(browser) {
  return withPage(browser, { mode: '500' }, async (page) => {
    await page.route('https://ext.example/**', (r) => r.fulfill({ contentType: 'text/javascript', body: 'throw new Error("external boom")' }));
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      const boom = () => { throw new Error('cp-test boom for me@example.com 1234567 "내 비밀번호"'); };
      setTimeout(boom, 0); setTimeout(boom, 5);                       // 같은 오류 두 번 → 한 번만
      Promise.reject(new TypeError('cp-test reject'));
      Promise.reject(new TypeError('Failed to fetch'));                // 망 끊김 → 거름
      const s = document.createElement('script'); s.src = 'https://ext.example/x.js'; document.head.appendChild(s);   // 외부 → 거름
    });
    await page.waitForTimeout(1500);
    const evs = await page.evaluate(() => (window.dataLayer || []).filter((a) => a && a[0] === 'event' && a[1] === 'js_error').map((a) => a[2]));
    const msgs = evs.map((e) => e.cp_msg);
    const boom = msgs.filter((m) => /cp-test boom/.test(m));
    const ok = boom.length === 1 && !/me@example|1234567|비밀번호/.test(boom[0]) && msgs.some((m) => /cp-test reject/.test(m)) && !msgs.some((m) => /external|Failed to fetch/.test(m));
    return { ok, got: msgs.join(' / ') };
  });
}

const browser = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {});
const rows = [];
const jobs = [];
for (const [name, fn] of Object.entries(SCREENS)) {
  if (only && !name.includes(only)) continue;
  for (const mode of Object.keys(MODES)) jobs.push([name, fn, mode]);
}
/* 느린 것(slow)은 한 번에 여럿 — 한 줄씩 돌리면 몇 분이 걸린다 */
const runOne = async ([name, fn, mode]) => {
  const session = name !== '로그인';
  try {
    const r = await withPage(browser, { mode, session }, (page, polarHit, errs) => fn(page, mode, polarHit).then((x) => ({ ...x, errs })));
    if (r.errs.length) { r.ok = false; r.note = [r.note, 'JS 오류: ' + r.errs[0]].filter(Boolean).join(' · '); }
    rows.push({ name, mode, ...r });
  } catch (e) { rows.push({ name, mode, ok: false, end: '', mid: '', note: '시험 실패: ' + String(e.message).split('\n')[0].slice(0, 100) }); }
};
for (let i = 0; i < jobs.length; i += 6) await Promise.all(jobs.slice(i, i + 6).map(runOne));
let je = null;
if (!only || 'JS오류'.includes(only)) je = await jsErrorCheck(browser);
await browser.close();
server?.close();

const order = Object.keys(SCREENS);
rows.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name) || Object.keys(MODES).indexOf(a.mode) - Object.keys(MODES).indexOf(b.mode));
const cut = (s) => String(s || '').replace(/\|/g, '/').slice(0, 90);
const md = ['## 장애 화면 시험 (Supabase 가 실패 · 느림 · 끊김일 때)', '',
  '| 화면 | 장애 | 결과 | 기다리는 동안(11초) | 끝에 보인 안내 | 메모 |', '|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.name} | ${MODES[r.mode]} | ${r.ok ? '✅' : '❌'} | ${cut(r.mid) || (r.mode === 'slow' ? '(없음)' : '–')} | ${cut(r.end)} | ${cut(r.note)} |`),
  ...(je ? ['', `JS 오류 모으기(js_error): ${je.ok ? '✅' : '❌'} — 보낸 것: ${cut(je.got)}`] : []), ''].join('\n');
console.log(md);
if (OUT) fs.writeFileSync(OUT, md);
const bad = rows.filter((r) => !r.ok).length + (je && !je.ok ? 1 : 0);
console.log(bad ? `실패 ${bad}` : `통과 — 장애 화면 ${rows.length}가지${je ? ' + JS 오류 모으기' : ''}`);
process.exit(bad && !OUT ? 1 : 0);
