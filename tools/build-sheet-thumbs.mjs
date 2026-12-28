/* 학습지 · 시험지 · 레슨 키트 목록에 보일 「실제 종이」 작은 그림 → assets/sheets/<이름>.jpg (운영자 2026-12-28 「너무 빈다」)
   쪽을 고친 뒤 다시 찍는다: node tools/build-sheet-thumbs.mjs [이름 …]  (이름 없이 부르면 없는 것만, --all 은 전부)
   build-sheets · build-worksheets · build-lesson-kit · build-tests 를 먼저 돌려 둔다. */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'assets/sheets');
const J = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const jobs = [
  ...fs.readdirSync(path.join(ROOT, 'docs/worksheets')).filter((f) => /^[a-z0-9-]+\.json$/.test(f)).map((f) => f.slice(0, -5)).map((id) => [id, `/${id}-worksheet/`, '.nw-work']),
  ['numbers', '/numbers-worksheet/', '.nw-work'], ['hangul', '/hangul-worksheet/', '.ws-paper'],
  ...J('tests/list.json').filter((x) => x.t === 'test').map((x) => [`test-${x.id}`, x.u, '.lk-doc[data-doc="test"] > *']),
  ...J('lesson-kit/list.json').flatMap((x) => (x.t === 'test' ? [[`kit-${x.id}`, x.u, '.lk-doc[data-doc="test"] > *']]
    : [[`kit-${x.id}-hw`, x.u, '.lk-doc[data-doc="hw"] > *'], [`kit-${x.id}-cards`, x.u, '.lk-doc[data-doc="cards"] > *'], [`kit-${x.id}-words`, x.u, '.lk-doc[data-doc="words"] > *'], [`kit-${x.id}-class`, `${x.u}class/`, 'SCREEN']])),
  ...['26-1', '32-1', '38-5'].map((id) => [`gram-${id}`, `/worksheet/${id}.html`, '.ws-p']),
];
const args = process.argv.slice(2), all = args.includes('--all'), only = args.filter((a) => a[0] !== '-');
const todo = jobs.filter(([n]) => (only.length ? only.includes(n) : all || !fs.existsSync(path.join(OUT, n + '.jpg'))));
if (todo.length) {
  const { chromium } = await import('playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 640, height: 1000 }, deviceScaleFactor: 1, colorScheme: 'light' });
  await c.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  fs.mkdirSync(OUT, { recursive: true });
  for (const [n, u, sel] of todo) {
    const p = await c.newPage(); if (sel === 'SCREEN') await p.setViewportSize({ width: 720, height: 405 });
    await p.goto(`http://localhost:${srv.address().port}${u}`); await p.waitForTimeout(400);
    let clip = { x: 0, y: 0, width: 720, height: 405 };
    await p.addStyleTag({ content: '.nav{display:none!important}.pp{width:540px!important;max-width:none!important;padding:34px 36px!important;border:0!important;border-radius:0!important}.pp .lk-h1{font-size:33px!important}.lk-run span+span{display:none}' });
    if (sel !== 'SCREEN') {
      /* 작은 카드에서도 제목이 읽히게 종이를 좁혀서(글자는 그대로) 찍는다 · 여백과 테두리는 카드가 준다 */
      const bx = await p.locator(sel).first().boundingBox(); if (!bx) throw new Error(`종이를 못 찾았다: ${n} ${u}`); clip = { x: bx.x, y: bx.y, width: bx.width, height: Math.min(bx.height, bx.width * 1.3) }; }
    await p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 74, clip, fullPage: true }); await p.close();
  }
  await b.close(); srv.close();
}
console.log(`종이 그림 ${todo.length}장 새로 찍음 · 모두 ${jobs.length}장 → assets/sheets/`);
