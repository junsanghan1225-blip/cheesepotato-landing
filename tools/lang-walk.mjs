/* 메뉴를 눌러 옮겨 다녀도 말 · 밝기가 그대로인지(운영자 2026-12-28 「누를 때마다 영어가 됐다가」). node tools/lang-walk.mjs — 실패하면 1 */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright');
const ROOT = path.join(import.meta.dirname, '..'), MT = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
await new Promise((ok) => srv.once('listening', ok));
const O = `http://localhost:${srv.address().port}`, WANT = { ko: 'TOPIK 단어 책 학습지', en: 'TOPIK Words Books Worksheets' }, H1 = { ko: ['책', '학습지'], en: ['Books', 'Worksheets'] };
let bad = 0; const fail = (...a) => { bad++; console.error('✗', ...a); };
const b = await chromium.launch();
await Promise.all([['ko', 'ko-KR', 1280], ['en', 'en-US', 1280], ['ko', 'ko-KR', 390], ['en', 'en-US', 390]].map(async ([l, locale, width]) => {
  const c = await b.newContext({ locale, viewport: { width, height: 800 } }); await c.route((u) => u.origin !== O, (r) => r.abort());
  const p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => fail(l, width, p.url(), e.message));
  const nav = async (want, dark) => { const v = await p.evaluate(() => ({ nav: (document.querySelector('.sh') || document.querySelector('.site-hd')).innerText.replace('치즈감자', ''), h: document.querySelector('h1')?.innerText, bg: getComputedStyle(document.body).backgroundColor,
      over: document.documentElement.scrollWidth - innerWidth, lb: (document.querySelector('.sh-lb') || document.getElementById('langBtn')).innerText }));
    const at = `${l} ${width} ${p.url().replace(O, '')}`, t = v.nav.replace(/\s+/g, ' ').trim();
    if (width > 900 && !t.startsWith(WANT[want])) fail(at, '메뉴', t); if (v.lb.trim() !== want.toUpperCase()) fail(at, '말 단추', v.lb); if (v.over > 0) fail(at, '가로 넘침', v.over);
    if (/\/(shop|worksheets)\/$/.test(p.url()) && v.h.replace(/\s*\d+$/, '') !== H1[want][p.url().includes('/shop/') ? 0 : 1]) fail(at, '제목', v.h);
    if (dark !== undefined && (parseInt(v.bg.match(/\d+/)[0], 10) < 90) !== dark) fail(at, '밝기', v.bg); };
  const go = async (u) => { await p.goto('about:blank'); await p.goto(O + u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(700); };
  for (const u of ['/', '/#learn/topik', '/#words', '/shop/', '/worksheets/', '/dictionary/', '/blog/', '/about.html', '/#words']) { await go(u); await nav(l, false); }   // 아무것도 안 고른 사람
  /* 큰 제목이 고른 말인지(한국어면 한글이 있고 영어면 한글이 없다) */
  for (const u of ['/worksheet/', '/lesson-kit/', '/tests/', '/dictionary/', '/course/', '/topik1-words/', '/compare/', '/blog/', '/topik-vocabulary-list/', '/topik-grammar-list/', '/korean-age/', '/about.html', '/teacher.html', '/for-teachers.html', '/pricing.html', '/terms.html', '/privacy.html', '/notices.html', '/travel-guide.html', '/exam-room/', '/ox/', '/shop/topik1-vocab/', '/korean-particles-worksheet/']) {
    await p.goto(O + u, { waitUntil: 'domcontentloaded' }); const h = await p.evaluate(() => [...document.querySelectorAll('h1')].find((e) => e.offsetWidth).innerText); if (/[가-힣]/.test(h) !== (l === 'ko')) fail(l, width, u, '제목 말', h); }
  await go('/shop/'); const o = l === 'ko' ? 'en' : 'ko'; await p.click('.sh-lb'); await p.click('.sh-tb'); await nav(o, true);   // 책 쪽에서 말 · 밝기를 바꾸면
  for (const u of ['/worksheets/', '/shop/topik1-vocab/', '/korean-particles-worksheet/', '/sentence/', '/#words', '/']) { await go(u); await nav(o, true); }   // 어디서나 그대로
}));
await b.close(); srv.close();
console.log(bad ? `메뉴 걷기 — ${bad}곳 어긋남` : '메뉴 걷기 — 말 · 밝기 그대로(한 · 영 × PC · 폰, 156번)'); process.exit(bad ? 1 : 0);
