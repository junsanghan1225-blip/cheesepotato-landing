/* build-sheets.mjs 에서 갈라낸 상점 쪽 — 상점 목록 · 책 쪽 · 감사 쪽 · 샘플 상자(운영자 2026-10-27 「코드 정리」).
   build-sheets 가 init() 로 공통 도구(head · foot · sheets)를 넘겨 주고, 쪽 글은 거기서 받아 쓴다. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { T } from './site-header.mjs';   // 두 말을 다 넣고 고른 말만 보인다

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let head, foot, sheets;
export function init(d) { ({ head, foot, sheets } = d); }

/* ── 상점(/shop/) — 1인 출판사 온라인 서점(운영자 2026-10-17 「상점 페이지부터」 · 「1인 출판 온라인 서점 페이지」) ──
   자료는 docs/shop.json, 책 계획은 docs/plans/books.md. 학습지 쪽은 무료 그대로 두고, 파는 것은 인쇄용 PDF(학습지 + 정답지 · 묶음)와 앞으로 낼 책.
   결제는 이미 쓰는 Polar 의 「한 번 사는 상품 + 파일 다운로드」— 링크(buy.polar.sh)가 없는 상품은 「준비 중」으로만 보인다.
   파는 파일(PDF)은 공개 저장소에 두지 않는다(누구나 받아 갈 수 있으니) — Polar 상품에 올린다.
   책 표지는 그림 파일 없이 CSS 로 그린다(제목 · 시리즈 색 · 급) — 진짜 표지가 나오면 cover 칸에 그림 경로를 넣는다. */
const SHOP = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/shop.json'), 'utf8'));
const POLAR = /^https:\/\/buy\.polar\.sh\/[A-Za-z0-9_-]+$/;
const YES24 = /^https:\/\/www\.yes24\.com\/product\/goods\/\d+$/;   // 예스24 상품 쪽만 받는다(운영자 2026-11-08)
const pub = SHOP.publisher;
/* 학습지 쪽 → 그 학습지가 단원으로 들어 있는 책 카드(운영자 2026-10-27 「학습지 받은 사람에게 책 안내」). 책 틀(docs/books/<id>.json)에 학습지 id 가 있으면 그 책. */
const BOOK_AD_CSS = `<style>.bk-ad{display:flex;gap:16px;align-items:center;margin:22px 0;padding:14px 16px;border:1px solid var(--line);border-radius:8px;background:var(--tint)}.bk-ad img{width:84px;height:auto;aspect-ratio:700/995;border-radius:2px 6px 6px 2px;box-shadow:0 6px 14px rgba(0,0,0,.18);flex:none}.bk-ad p{margin:2px 0 8px;font-size:14px;line-height:1.5}.bk-ad .btns{display:flex;gap:8px;flex-wrap:wrap}.bk-ad b.bk-ad-h{font-size:13px;color:var(--orange-deep)}@media print{.bk-ad{display:none}}</style>\n`;
const frameIsbn = (id) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, `docs/books/${id}.json`), 'utf8')).isbn || ''; } catch { return ''; } };
const ADMAP = { 'korean-particles': ['particles-workbook', 'first-steps-workbook'] };
const FRAME_TXT = new Map(SHOP.books.filter((k) => k.status === 'on').map((k) => [k.id, (() => { try { return fs.readFileSync(path.join(ROOT, `docs/books/${k.id}.json`), 'utf8'); } catch { return ''; } })()]));
function bookAd(w) {
  const ids = ADMAP[w.id] || [...FRAME_TXT].filter(([, tx]) => tx.includes(`"${w.id}"`)).map(([id]) => id);
  const k = ids.map((id) => SHOP.books.find((b) => b.id === id)).find((b) => b && b.status === 'on' && b.coverImg);
  if (!k) return '';
  const base = `/shop/${k.id}/`;
  return `<aside class="bk-ad no-print"><img src="${esc(k.coverImg)}" alt="${esc(k.title.en)}" width="700" height="995" loading="lazy"><div><b class="bk-ad-h">PART OF A BOOK · 책으로 보기</b><p>This worksheet is one of the units in <a href="${base}"><b>${esc(k.title.en)}</b></a> — more practice, a study plan and an answer key for every unit, as one PDF.</p><div class="btns">${k.sample ? `<a class="btn main" href="${base}#sample" data-ev="책클릭" data-ev-from="학습지-${esc(w.id)}">Free sample</a>` : ''}<a class="btn sub" href="${base}" data-ev="책클릭" data-ev-from="학습지-${esc(w.id)}">See the book · $${esc(k.price)}</a></div></div></aside>\n`;
}

/* 문법 학습지 묶음(p.ws = beginner · intermediate · advanced) — 목록은 worksheet/list.json(build-worksheets 가 만든다). 학습지 쪽은 /worksheet/<id>.html */
const GRAM = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'worksheet/list.json'), 'utf8')); } catch (e) { return []; } })();
const packSheets = (p) => p.ws
  ? GRAM.filter((x) => x.l === p.ws).map((x) => ({ id: x.id, href: `/worksheet/${x.id}.html`, title: { en: x.n, ko: x.c }, level: p.ws }))
  : sheets.filter((w) => p.level === 'all' || w.level === p.level);
const WS_LV = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
/* 책 목차 — 워크북은 그 급 학습지 제목이 곧 단원(자료에서 바로), 나머지는 shop.json 의 toc */
const bookToc = (k) => k.sheets ? sheets.filter((w) => w.level === k.sheets).map((w, i) => ({ en: `Unit ${i + 1}. ${w.title.en}`, ko: w.title.ko, u: `/${w.id}-worksheet/` })) : (k.toc || []);
const buy = (url, price, label) => url
  ? `<a class="btn main" href="${esc(url)}" rel="nofollow noopener">${esc(label)} · $${esc(price)}</a>`
  : `<span class="btn sub shop-soon" aria-disabled="true">Coming soon · 준비 중</span>`;
const cover = (k, big) => k.coverImg ? `<div class="bk-cover bk-img${big ? ' big' : ''}"><img src="${esc(k.coverImg)}" alt="${esc(k.title.ko)} — ${esc(k.title.en)}" width="700" height="995"${big ? '' : ' loading="lazy"'}></div>` : `<div class="bk-cover${big ? ' big' : ''}" style="--c:${esc(k.color)}"><span class="bk-ser">${esc(k.series === 'topik' ? 'TOPIK SERIES' : 'WORKBOOK SERIES')}</span><b>${esc(k.title.ko)}</b><i>${esc(k.title.en)}</i><span class="bk-lv">${esc(k.level)}</span><span class="bk-pub">${esc(pub.en)}</span></div>`;
const STATUS = { planned: ['Coming soon', '출간 예정'], on: ['Available', '판매 중'] };
const SHOP_CSS = `<style>
.shop-nav{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;font-weight:700;margin:10px 0 4px}.shop-nav a{color:var(--ink);text-decoration:none;display:inline-block;padding:10px 0}.cvh{display:inline-block;padding:10px 0}.ft a,.next p a,.crumb a{display:inline-block;padding:12px 4px;margin:-12px -4px}   /* 누르는 곳 키우기(2026-11-10) */
.bk-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:24px 18px;margin:18px 0}
.bk-tag{display:block;font-size:11.5px;font-weight:700;color:var(--orange-deep,#AE4710);margin:8px 0 -4px}
.shop-later{margin:28px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}.shop-later>summary{padding:16px 4px;font-weight:800;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:10px}.shop-later>summary::-webkit-details-marker{display:none}.shop-later>summary small{font-weight:600;color:var(--orange-deep,#AE4710)}.shop-later>summary::after{content:'+';flex:none}.shop-later[open]>summary::after{content:'−'}
@media (max-width:900px){.bk-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.bk-item{text-decoration:none;color:var(--ink)}.bk-item:hover .bk-cover{transform:translateY(-3px)}
.bk-item h3{font-size:15px;margin:10px 0 2px;line-height:1.35}.bk-item p{margin:0;font-size:13px;color:var(--ink-3)}
.bk-badge{display:inline-block;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;background:var(--tint);margin-top:6px}
.bk-cover{position:relative;aspect-ratio:182/257;border-radius:3px 8px 8px 3px;background:var(--c);color:#fff;padding:16px 14px 14px 20px;display:flex;flex-direction:column;box-shadow:inset 6px 0 0 rgba(0,0,0,.18),0 10px 22px rgba(0,0,0,.18);transition:transform .2s;overflow:hidden}
.bk-cover:after{content:'';position:absolute;right:-30%;bottom:-18%;width:90%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.12)}
.bk-cover.bk-img{padding:0;background:none;overflow:hidden}.bk-cover.bk-img:after{display:none}.bk-cover.bk-img img{display:block;width:100%;height:100%;object-fit:cover}
.pg-head{background:var(--tint);border-radius:10px;padding:20px 22px;margin:22px 0}.pg-head h2{border:0;padding:0;margin:0 0 6px;font-size:22px;line-height:1.35;word-break:keep-all}.pg-head p{margin:6px 0 0}
.pg-feat{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0}.pg-feat div{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:14px}.pg-feat b{display:block;font-size:15px;margin:6px 0 4px}.pg-feat span{font-size:13px;color:var(--ink-3);line-height:1.55}.pg-feat i{font-style:normal;font-size:24px}
.pg-toc{border:1px solid var(--line);border-radius:8px;overflow:hidden;margin:12px 0}.pg-toc h3{margin:0;padding:10px 16px;background:var(--tint);font-size:14px}.pg-toc div{display:flex;justify-content:space-between;gap:10px;padding:8px 16px;border-top:1px solid var(--line);font-size:14px}.pg-toc em{font-style:normal;color:var(--ink-3);white-space:nowrap}
.pg-pv{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}.pg-pv a{display:block;text-decoration:none;color:var(--ink);font-size:12px}.pg-pv img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,.08)}.pg-pv span{display:block;margin-top:4px}
.fz{position:fixed;inset:0;z-index:90;background:rgba(10,12,18,.92);display:flex;align-items:center;justify-content:center;padding:16px 16px 76px}.fz img{width:auto;height:auto;max-width:min(100%,900px);max-height:calc(100vh - 100px);object-fit:contain;background:#fff;border-radius:4px}.fz-x{position:absolute;top:10px;right:12px;width:44px;height:44px;border:1px solid rgba(255,255,255,.5);border-radius:8px;background:transparent;color:#fff;font-size:26px;line-height:1;cursor:pointer}.fz-b{position:absolute;bottom:14px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:16px;color:#fff;font-size:14px}.fz-b button{width:48px;height:44px;border:1px solid rgba(255,255,255,.6);border-radius:8px;background:transparent;color:#fff;font-size:24px;line-height:1;cursor:pointer}
.lb{display:none;position:fixed;inset:0;z-index:50;background:rgba(10,12,18,.88);align-items:center;justify-content:center;padding:16px}.lb:target{display:flex}.lb img{width:auto;height:auto;max-width:100%;max-height:calc(100vh - 90px);object-fit:contain;border-radius:6px;background:#fff}.lb .lbn{position:absolute;bottom:14px;left:0;right:0;display:flex;justify-content:center;gap:10px}.lb .lbn span{color:#fff;align-self:center;font-size:13px}.lb .lbn a{color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:8px;padding:8px 16px;text-decoration:none;font-size:14px}.lb .lbx{position:absolute;top:10px;right:14px;color:#fff;font-size:30px;text-decoration:none;line-height:1}
.pg-author{display:flex;gap:14px;align-items:flex-start;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:16px;margin:12px 0}.pg-author b{font-size:17px}.pg-author p{margin:4px 0 0}
.pg-faq details{border-top:1px solid var(--line);padding:10px 0}.pg-faq summary{cursor:pointer;font-weight:700}.pg-faq p{margin:8px 0 0}
@media (max-width:600px){.pg-feat{grid-template-columns:1fr}.pg-pv{grid-template-columns:repeat(2,1fr)}.pg-head h2{font-size:19px}}
.bk-ser{font-size:9px;font-weight:800;letter-spacing:1.5px;opacity:.85}
.bk-cover b{font-size:19px;line-height:1.25;margin-top:12px;word-break:keep-all}
.bk-cover i{font-style:normal;font-size:11px;opacity:.9;margin-top:6px;line-height:1.35}
.bk-lv{margin-top:auto;align-self:flex-start;font-size:11px;font-weight:800;background:#fff;color:var(--c);padding:3px 9px;border-radius:8px;position:relative;z-index:1}
.bk-pub{font-size:9px;opacity:.85;margin-top:8px;position:relative;z-index:1}
.bk-cover.big{width:240px;flex:none}.bk-cover.big b{font-size:28px}.bk-cover.big i{font-size:14px}.bk-cover.big .bk-ser,.bk-cover.big .bk-pub{font-size:11px}.bk-cover.big .bk-lv{font-size:13px}
.bk-detail{display:flex;gap:28px;align-items:flex-start;margin:18px 0}
.lead-box{margin:18px 0;padding:14px 16px;border:1px solid var(--line);border-radius:8px;background:var(--tint)}.lead-box>b{font-size:15px}.lead-box p{margin:4px 0 10px;font-size:13.5px;color:var(--ink-2)}.lead-row{display:flex;gap:8px;flex-wrap:wrap}.lead-row input[type=email]{flex:1 1 200px;min-width:0;padding:11px 12px;border:1px solid var(--line);border-radius:7px;font:inherit;font-size:15px;background:var(--surface);color:var(--ink)}.lead-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}.lead-tips{display:flex;gap:8px;align-items:flex-start;margin:10px 0 0;font-size:12.5px;color:var(--ink-3);cursor:pointer}.lead-tips input{margin-top:2px}.lead-msg{min-height:1.2em;margin:8px 0 0!important}.lead-msg.ok{color:#1b7a3a}.lead-msg.bad{color:#b3261e}.lead-dl{display:inline-block;margin-top:6px;font-size:14px;font-weight:700;color:var(--orange-deep)}
.bk-info{flex:1;min-width:0}.bk-info h1{margin:4px 0 2px}.bk-ko{color:var(--ink-3);margin:0 0 10px}
.bk-spec{width:100%;min-width:0 !important;table-layout:fixed;border-collapse:collapse;font-size:14px;margin:14px 0}.bk-spec td{overflow-wrap:anywhere}.bk-spec th{text-align:left;color:var(--ink-3);font-weight:600;width:96px;padding:6px 0}.bk-spec td{padding:6px 0}
.bk-toc{counter-reset:none;padding-left:0;list-style:none}.bk-toc li{padding:9px 0;border-top:1px solid var(--line)}.bk-toc small{display:block;color:var(--ink-3)}
.shop-card{display:flex;gap:20px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:20px;margin:18px 0}
.shop-pk{flex:0 0 110px;height:150px;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;background:#B84C14}
.shop-pk.lv-A2,.shop-pk.lv-intermediate{background:#2F6FDB}.shop-pk.lv-advanced{background:#2E7D5B}.shop-pk.lv-all{background:#1F1F1F}.shop-pk b{font-size:40px;line-height:1}.shop-pk small{margin-top:6px}
.shop-body{flex:1;min-width:0}.shop-body h3{margin:0}.shop-price{font-size:22px;font-weight:800;margin:10px 0}.shop-price small{font-size:13px;font-weight:500;color:var(--ink-3)}
.shop-soon{opacity:.75;cursor:default;background:none!important;border:1px dashed var(--line,#cfc6b4)!important;color:var(--ink-2,#5c564c)!important;font-weight:600!important;box-shadow:none!important}   /* 단추처럼 보여 눌러 보는 사람이 있어 「안내 글」 모양으로(데드클릭, 2026-11-10) */
.shop-pk{text-decoration:none}
.shop-body details{margin-top:12px}.shop-body ul{margin:8px 0 0;padding-left:18px;columns:2;font-size:14px}
.shop-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)}.shop-row:first-child{border-top:0}
.shop-lv{font-size:12px;font-weight:800;color:var(--ink-3);width:28px}.shop-t{flex:1;min-width:0}.shop-t small{display:block;color:var(--ink-3)}
.shop-row .btn{min-height:40px;padding:8px 14px;font-size:14px;white-space:nowrap}
.shop-list{padding:4px 18px}.shop-list .shop-t a{color:var(--ink);font-weight:700;text-decoration:none}.shop-list .shop-t a:hover{text-decoration:underline}.shop-n{font-size:15px;color:var(--ink);text-align:center}.shop-px{font-weight:700;white-space:nowrap}.shop-st{font-size:12.5px;color:var(--ink-3);white-space:nowrap}
.shop-later h2{font-size:20px;margin:22px 0 6px}
@media (max-width:600px){.shop-list{padding:2px 12px}.shop-row{flex-wrap:wrap;gap:4px 10px}.shop-row .shop-t{flex:1 1 calc(100% - 40px)}.shop-row .shop-px{margin-left:38px}}
@media (max-width:600px){.bk-info{width:100%}.bk-info h1{font-size:26px;overflow-wrap:anywhere}.bk-spec th{width:84px}.bk-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 14px}.bk-detail{flex-direction:column}.bk-cover.big{width:200px;align-self:center}.shop-card{flex-direction:column}.shop-pk{flex:none;width:100%;height:96px;flex-direction:row;gap:10px}.shop-body ul{columns:1}}
</style>
`;
/* 상점 시안 S4-1(운영자 2026-11-22): 위 EVERYKOREANS 띠는 걷고(메뉴줄과 겹침) 차례는 책 · 묶음 · 무료 학습지 셋 */
const shopHead = () => `<nav class="shop-nav"><a href="/shop/#books">Books · 책</a>${(SHOP.bundles || []).some((b) => b.status === 'on' && b.polar) ? '<a href="/shop/#bundles">Bundle · 묶음</a>' : ''}<a href="/worksheets/">Free worksheets · 무료 학습지</a></nav>`;
const shopFoot = `<div class="next">
  <h3>${T('사는 방법', 'How buying works')}</h3>
  <p>${T('결제는 판매 대행사 Polar 가 처리해요. PDF 는 결제하면 바로 받고, 메일로도 와요. <a href="/refund.html">환불 규정</a> · <a href="/terms.html">이용약관</a>', 'Payment is handled by Polar, our payment partner. PDFs download right after paying and arrive by email. See <a href="/refund.html">refunds</a> · <a href="/terms.html">terms</a>.')}</p>
</div>
`;

/* 책 묶음(docs/shop.json bundles) — status 가 on 일 때만 보인다(가격은 운영자가 정한 뒤 tools/polar-bundle.mjs) */
function bundlesHtml() {
  const on = (SHOP.bundles || []).filter((b) => b.status === 'on' && b.polar);
  if (!on.length) return '';
  /* 목록 맨 아래에 있어 첫 구매자가 못 봤다(2026-12-27) → 대표 책 바로 다음, 책 격자 위 */
  return on.map((b, i) => {
    const ks = b.books.map((id) => SHOP.books.find((k) => k.id === id));
    const sum = bundleSum(b);
    const se = (SHOP.series || []).find((g) => g.books.includes(b.books[0]));
    return `<div class="bs-bun"${i ? '' : ' id="bundles"'} data-s="${esc(se?.id || '')}"><div class="bs-bcv">${ks.map((k) => `<a href="/shop/${k.id}/"><img src="${esc(k.coverImg)}" alt="${esc(k.title.ko)}" width="700" height="995" loading="lazy"></a>`).join('')}</div>
  <div><span class="bs-k">${T(`${ks.length}권 묶음`, `Bundle · ${ks.length} books`)}</span><h2>${T(esc(b.title.ko), esc(b.title.en))}</h2><p class="bs-ko">${T(esc(b.title.en), esc(b.title.ko))}</p>
    <p class="bs-fpx">$${esc(b.price)} <small><s>$${sum.toFixed(2)}</s> · ${T(`$${(sum - parseFloat(b.price)).toFixed(2)} 싸요 · PDF ${ks.length}권`, `save $${(sum - parseFloat(b.price)).toFixed(2)} · ${ks.length} PDFs`)}</small></p>
    <div class="bs-btns"><a class="bs-go" href="${esc(b.polar)}" rel="nofollow noopener" data-ev="책구매클릭" data-ev-from="shop-bundle">${T('묶음 사기', `Buy all ${ks.length}`)}</a></div></div></div>\n`;
  }).join('');
}
function shopPage() {
  const bookItem = (k, g) => `<a class="bk-item" href="/shop/${k.id}/">${cover(k)}${g ? `<small class="bk-tag">${esc(g.title.en)}</small>` : ''}<h3>${esc(k.title.en)}</h3><p>${esc(k.title.ko)}</p><span class="bk-badge">${k.status === 'on' && k.price ? `<span data-px="${esc(k.price)}">$${esc(k.price)}</span> · PDF` : `${esc(STATUS[k.status]?.[0] || k.status)} · ${esc(STATUS[k.status]?.[1] || '')}`}</span></a>`;   // 판매 중인 책은 「Available」 대신 가격(운영자 2026-11-17)
  /* 시안 S4-1: 시리즈 제목 줄을 걷고 한 칸에 모두(시리즈 차례 그대로) — 시리즈 이름은 표지 아래 작은 주황 글자로 */
  const books = `<div class="bk-grid">\n${(SHOP.series || []).flatMap((g) => g.books.map((id) => SHOP.books.find((k) => k.id === id)).filter((k) => k && k.status === 'on').map((k) => bookItem(k, g))).join('\n')}\n</div>`;
  /* 학습지 묶음 · 낱장(운영자 2026-11-22 「학습지 부분 엄청 지저분해」): 아직 파는 것이 없어 큰 카드 6장 · 「준비 중」 단추 38개가 이어졌다 →
     묶음은 한 줄씩(장 수 · 이름 · 가격 · 준비 중), 낱장 32줄은 Polar 링크가 하나라도 생기기 전까지 한 문단(무료 학습지 쪽으로). 파는 것이 생기면 그 줄에 사기 단추 */
  /* 운영자 2026-11-22 「COMING SOON 은 좀 빼 제발」: 상점에는 지금 살 수 있는 것만 — 출간 예정 책 · Polar 링크 없는 묶음 · 낱장은 안 보인다(링크가 생기면 저절로 나온다) */
  const onPacks = SHOP.packs.filter((p) => p.polar);
  const soon = '';
  const packs = `<div class="box shop-list">\n${onPacks.map((p) => {
    const ws = packSheets(p);
    return `  <div class="shop-row"><span class="shop-lv shop-n">${ws.length}</span><span class="shop-t"><a href="${esc(ws[0] ? (ws[0].href || `/${ws[0].id}-worksheet/`) : '/worksheets/')}">${esc(p.title.en)}</a><small>${esc(p.title.ko)} · sheets + answer keys</small></span><span class="shop-px">$${esc(p.price)}</span>${p.polar ? buy(p.polar, p.price, 'Buy') : soon}</div>`;
  }).join('\n')}\n</div>`;
  const anySingle = sheets.some((w) => SHOP.singles?.[w.id]);
  const singles = anySingle
    ? `<div class="box shop-list">\n${sheets.map((w) => `  <div class="shop-row"><span class="shop-lv">${esc(w.level)}</span><span class="shop-t"><a href="/${w.id}-worksheet/">${esc(w.title.en)}</a><small>${esc(w.title.ko)}</small></span>${SHOP.singles?.[w.id] ? buy(SHOP.singles[w.id], SHOP.singlePrice, 'PDF') : soon}</div>`).join('\n')}\n</div>`
    : '';
  /* 상위 4개 통일(운영자 2026-12-18 「Words 처럼 다 통일」): 단어 「오늘」 틀 — 짧은 제목 · 탭 · 왼쪽 큰 카드 한 장 + 누르는 칸 격자 · 오른쪽 곁칸.
     탭은 라디오 + CSS 로 고른다(스크립트 없이 — CSP). 위 books(옛 격자)는 쓰지 않는다 */
  void books;
  const onBooks = (SHOP.series || []).flatMap((g) => g.books.map((id) => SHOP.books.find((k) => k.id === id)).filter((k) => k && k.status === 'on').map((k) => ({ k, g })));
  const groups = (SHOP.series || []).map((g) => ({ g, n: onBooks.filter((x) => x.g === g).length })).filter((x) => x.n);
  const feat = onBooks[0];
  const px = (k) => `<span data-px="${esc(k.price)}">$${esc(k.price)}</span>`;
  const tile = ({ k, g }) => `<a class="bs-item${feat && k === feat.k ? ' bs-dup' : ''}" data-s="${esc(g.id)}" href="/shop/${k.id}/"><span class="bs-cv">${k.coverImg ? `<img src="${esc(k.coverImg)}" alt="${esc(k.title.ko)} — ${esc(k.title.en)}" width="700" height="995" loading="lazy">` : cover(k)}</span><b>${T(esc(k.title.ko), esc(k.title.en))}</b><small>${T(esc(k.title.en), esc(k.title.ko))}</small><span class="bs-px">${px(k)} · PDF</span></a>`;
  const tabCss = groups.map(({ g }) => `#bs-${g.id}:checked~.bs-tabs label[for=bs-${g.id}]{border-color:var(--ink);background:var(--ink);color:var(--bg,#F2EEE4)}#bs-${g.id}:checked~.bs-tabs label[for=bs-${g.id}] i{color:inherit}#bs-${g.id}:checked~.bs-lay :is(.bs-item,.bs-bun):not([data-s=${g.id}]){display:none}`).join('');
  const featHtml = feat ? `<div class="bs-feat"><a class="bs-fcv" href="/shop/${feat.k.id}/"><img src="${esc(feat.k.coverImg)}" alt="${esc(feat.k.title.ko)}" width="700" height="995"></a><div class="bs-fb"><span class="bs-k">${T(esc(feat.g.title.ko), esc(feat.g.title.en))}</span><h2>${T(esc(feat.k.title.ko), esc(feat.k.title.en))}</h2><p class="bs-ko">${T(esc(feat.k.title.en), esc(feat.k.title.ko))}</p><p>${T(esc(feat.k.about?.ko || ''), esc(feat.k.about?.en || ''))}</p><p class="bs-fpx">${px(feat.k)} <small>PDF${feat.k.sample?.pages ? ` · ${T(`무료 샘플 ${feat.k.sample.pages}쪽`, `${feat.k.sample.pages}-page free sample`)}` : ''}</small></p><div class="bs-btns"><a class="bs-go" href="/shop/${feat.k.id}/" data-ev="책클릭" data-ev-from="상점-대표">${T('책 자세히 보기', 'See the book')}</a>${feat.k.sample ? `<a class="bs-sub" href="/shop/${feat.k.id}/#sample" data-ev="책클릭" data-ev-from="상점-대표샘플">${T('무료 샘플', 'Free sample')}</a>` : ''}</div></div></div>` : '';
  const IC = {
    gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/></svg>',
    sheet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/></svg>',
    card: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 10h18M7 15h4"/></svg>',
  };
  const side = `<aside class="bs-side">
<div class="bs-box"><h3>${IC.gift}${T('사기 전에 먼저 보기', 'Try before you buy')}</h3><p>${T('책마다 무료 샘플 PDF 가 있어요. 책을 열고 <b>무료 샘플</b>을 누르세요.', 'Every book has a free sample PDF. Open a book and press <b>Free sample</b>.')}</p><a class="bs-ln" href="/worksheets/">${IC.sheet}<span>${T('무료 학습지', 'Free worksheets')}<small>${T('인쇄용 · 정답지 포함', 'print with answer keys')}</small></span></a></div>
<div class="bs-box"><h3>${IC.card}${T('사는 방법', 'How buying works')}</h3><ol class="bs-steps"><li>${T('결제 회사 Polar 에서 결제해요.', 'Pay with Polar, our payment partner.')}</li><li>${T('PDF 를 바로 내려받아요.', 'The PDF downloads right away.')}</li><li>${T('메일로도 보내 드려요.', 'A copy arrives by email.')}</li></ol><p class="bs-sm"><a href="/refund.html">${T('환불', 'Refunds')}</a> · <a href="/terms.html">${T('약관', 'Terms')}</a></p></div>
<p class="bs-note">${T('TOPIK 문항은 시험 형식에 맞춰 새로 쓴 것이고 기출이 아니에요. 국립국제교육원 · TOPIK 센터와 관계없는 학습 자료예요.', 'TOPIK questions are newly written in the official format — not past papers. Independent study aids, not operated or endorsed by NIIED or the TOPIK Center.')}</p>
</aside>`;
  const shopBody = `<div class="bs">
${groups.length > 1 ? `<input type="radio" name="bs" id="bs-all" class="bs-r" checked>${groups.map(({ g }) => `<input type="radio" name="bs" id="bs-${esc(g.id)}" class="bs-r">`).join('')}
<div class="bs-tabs"><label for="bs-all">${T('전체', 'All')} <i>${onBooks.length}</i></label>${groups.map(({ g, n }) => `<label for="bs-${esc(g.id)}">${T(esc(g.title.ko.replace(/ 시리즈$/, '')), esc(g.title.en.replace(/ Series$/, '')))} <i>${n}</i></label>`).join('')}</div>` : ''}
<div class="bs-lay"><div class="bs-main">
${featHtml}
${bundlesHtml()}<div class="bs-grid">
${onBooks.map(tile).join('\n')}
</div>
</div>
${side}</div></div>`;
  const BS_CSS = `<style>
.bs-hd{margin-top:3px}.bs-hd h1{font-size:44px;line-height:1.15;letter-spacing:-.02em;margin:0 0 4px}.bs-hd h1 small{font-size:20px;color:var(--ink-3);font-weight:600;margin-left:8px}.bs-hd p{margin:0 0 18px;color:var(--ink-3)}
.bs-r{position:absolute;opacity:0;pointer-events:none}
.bs-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 18px}.bs-tabs label{cursor:pointer;padding:9px 14px;border:1px solid var(--line);border-radius:8px;font-weight:600;font-size:14.5px;background:var(--surface,#fff)}.bs-tabs label i{font-style:normal;color:var(--ink-3);font-weight:600;margin-left:4px}
#bs-all:checked~.bs-tabs label[for=bs-all]{border-color:var(--ink);background:var(--ink);color:var(--bg,#F2EEE4)}#bs-all:checked~.bs-tabs label[for=bs-all] i{color:inherit}
.bs-r:not(#bs-all):checked~.bs-lay .bs-feat{display:none}#bs-all:checked~.bs-lay .bs-dup{display:none}
${tabCss}
.bs-lay{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:28px;align-items:start}
.bs-feat{display:grid;grid-template-columns:170px minmax(0,1fr);gap:24px;padding:20px;border:1px solid var(--line);border-radius:12px;background:var(--surface,#fff);margin:0 0 22px}
.bs-fcv img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:5px}
.bs-k{font-size:12.5px;font-weight:700;color:var(--ink-3)}.bs-fb h2{font-size:24px;line-height:1.25;margin:4px 0 2px;border:0;padding:0}.bs-ko{margin:0 0 8px;color:var(--ink-3)}.bs-fb p{margin:0 0 8px;font-size:14.5px;line-height:1.55}
.bs-fpx{font-size:22px;font-weight:800}.bs-fpx small{font-size:13px;font-weight:500;color:var(--ink-3);margin-left:4px}
.bs-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.bs-go,.bs-sub{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:8px;font-weight:700;text-decoration:none}.bs-go{background:var(--ink);color:var(--bg,#F2EEE4)}.bs-sub{border:1px solid var(--line);color:var(--ink);background:var(--surface,#fff)}
.bs-bun{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:20px;align-items:center;padding:16px 20px;border:1px solid var(--line);border-radius:10px;background:var(--surface,#fff);margin:0 0 22px}.bs-bun h2{font-size:19px;line-height:1.3;margin:4px 0 2px;border:0;padding:0}.bs-bun p{margin:0 0 6px}.bs-bcv{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.bs-bcv img{display:block;width:100%;height:auto;border-radius:5px;border:1px solid var(--line)}
.bs-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.bs-item{display:flex;flex-direction:column;padding:10px 10px 12px;border:2px solid var(--line);border-bottom-width:5px;border-radius:10px;background:var(--surface,#fff);color:var(--ink);text-decoration:none;transition:transform .08s}
.bs-item:hover{border-color:var(--ink)}.bs-item:active{transform:translateY(3px);border-bottom-width:2px;margin-bottom:3px}
.bs-cv{display:block;margin:0 0 10px}.bs-cv img{display:block;width:100%;height:auto;aspect-ratio:700/995;object-fit:cover;border-radius:5px;border:1px solid var(--line)}
.bs-item b{font-size:14px;line-height:1.35}.bs-item small{font-size:12.5px;color:var(--ink-3);margin:2px 0 8px;line-height:1.4}.bs-px{margin-top:auto;font-size:13px;font-weight:700}
.bs-side{display:grid;gap:14px}.bs-box{padding:16px;border:1px solid var(--line);border-radius:10px;background:var(--surface,#fff)}
.bs-box h3{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:15.5px}.bs-box svg{width:20px;height:20px;flex:none;fill:none;stroke:var(--ink);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.bs-box p{margin:0 0 10px;font-size:14px;line-height:1.55;color:var(--ink-2)}
.bs-ln{display:flex;gap:10px;align-items:center;padding:10px 12px;border:2px solid var(--line);border-bottom-width:4px;border-radius:8px;color:var(--ink);text-decoration:none;font-weight:700;font-size:14.5px}.bs-ln:hover{border-color:var(--ink)}.bs-ln small{display:block;font-weight:500;font-size:12.5px;color:var(--ink-3)}
.bs-steps{margin:0 0 8px;padding-left:20px;font-size:14px;line-height:1.7}.bs-steps.bs-steps li::marker{color:var(--ink-3);font-weight:700}.bs-sm{font-size:13px!important}.bs-sm a{color:var(--ink)}.bs-note{margin:0;font-size:12.5px;line-height:1.55;color:var(--ink-3)}
@media(max-width:900px){.bs-hd{margin-top:-24px}.bs-hd h1{font-size:36px}.bs-lay{grid-template-columns:minmax(0,1fr)}.bs-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:600px){.bs-hd h1{font-size:30px}.bs-bun{grid-template-columns:minmax(0,1fr);gap:12px;padding:14px}.bs-bcv{max-width:240px}.bs-feat{grid-template-columns:110px minmax(0,1fr);gap:14px;padding:14px}.bs-fb h2{font-size:18px}.bs-fb p:not(.bs-ko):not(.bs-fpx){display:none}.bs-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.bs-tabs{flex-wrap:nowrap;overflow-x:auto;margin-right:-20px;padding-right:20px;scrollbar-width:none}.bs-tabs label{flex:none;padding:8px 11px;font-size:13.5px}}
</style>
`;
  return head(`${pub.en} — Korean Books & Worksheet Shop`, 'Korean workbooks, TOPIK practice books and printable worksheet PDFs with answer keys — made by a Korean teacher.', '/shop/', SHOP_CSS + BS_CSS) +
`<div class="bs-hd" id="books"><h1>${T('책', 'Books')}</h1><p>${T('한국어 선생님이 만든 워크북과 TOPIK 연습 책. 모두 PDF 이고 정답이 들어 있어요.', 'Korean workbooks and TOPIK practice books by a Korean teacher. PDF, with answer keys.')}</p></div>
${shopBody}
${onPacks.length || anySingle ? `<details class="shop-later"><summary><span>Worksheet packs &amp; single sheets · 학습지 묶음 · 낱장</span></summary>
${onPacks.length ? `<h2 id="packs">Worksheet packs · 학습지 묶음</h2>
<p>Every worksheet stays free to use on the site — the packs are clean print-ready PDFs you keep.</p>
${packs}` : ''}
${anySingle ? `<h2 id="singles">Single worksheets · 낱장</h2>
${singles}` : ''}
</details>` : ''}
<script src="/sale.js" defer></script>` + foot;
}
/* Yes24 식 책 쪽(운영자 2026-10-18 「판매페이지 · 미리보기 · 책소개」) — shop.json 책에 page 가 있으면 소개 · 특징 · 미리보기 · 저자 · 책 정보 · 자주 묻는 질문을 더 보여 준다. 미리보기 그림은 assets/books/<id>/pv-N.jpg, 크게 보기는 CSS :target(스크립트 없음). */
/* ── 책 상세 쪽(/shop/<id>/) — 예스24 · 교보문고 식 정보 + 마케팅 랜딩 요소(운영자 2026-10-27 「시안 C 에 B 의 색 있는 윗부분을 섞어서」) ──
   위: 책 표지 색의 큰 띠(제목 · 한 줄 이득 · 별점 · 믿음 줄 · 구매 단추). 아래: 읽을 거리(왜 필요한가 · 3단계 · 특징 · 미리보기 · 샘플 · 이런 분께 · 비교 · 목차 · 지은이 · 정보 · 리뷰 · 질문) + 따라다니는 구매 카드(폰은 아래 고정 줄).
   글은 docs/shop-copy.json · 목차 · 미리보기 · 책 정보는 tools/make-book-page.mjs 가 만든 shop.json 의 page. 별점 · 리뷰는 reviews.js 가 Supabase(book_reviews, 승인된 것만)에서 읽는다 — 리뷰가 없으면 「No reviews yet」, 가짜 별점은 없다. */
const heroColors = (k) => { try { const c = JSON.parse(fs.readFileSync(path.join(ROOT, `docs/books/${k.id}.json`), 'utf8')).coverLevel || {}; return [c.bg || k.color, c.bg2 || c.bg || k.color]; } catch { return [k.color || '#3B1F6E', k.color || '#2A1650']; } };
/* 첫 구매자가 단어장 1~3권을 따로 사서 5.80달러를 더 냈다(2026-12-27) — 묶음이 폰의 책 쪽에는 아예 안 보였다 → 사기 단추 바로 아래로 */
const bundleSum = (b) => b.books.reduce((a, id) => a + parseFloat(SHOP.books.find((k) => k.id === id).price), 0);
const bundleLine = (k, b) => `<p class="pg2-bundle"><span><b>${T(`${b.books.length}권 묶음`, `All ${b.books.length} books`)} $${esc(b.price)}</b> <s>$${bundleSum(b).toFixed(2)}</s><br><small>${T(`따로 사는 것보다 $${(bundleSum(b) - parseFloat(b.price)).toFixed(2)} 싸요`, `Save $${(bundleSum(b) - parseFloat(b.price)).toFixed(2)}`)}</small></span><a class="btn sub" href="${esc(b.polar)}" rel="nofollow noopener" data-ev="책구매클릭" data-ev-from="${esc(k.id)}-bundle">${T('묶음 사기', `Buy all ${b.books.length}`)}</a></p>`;
/* { en, ko } → 고른 말. 「형태 · Format」 처럼 한 줄에 둘이 든 것은 tw 로 가른다 */
const two = (o) => (o?.ko ? T(esc(o.ko), esc(o.en)) : esc(o?.en));
const tw = (x) => { const m = String(x).match(/^([^가-힣]*[A-Za-z][^가-힣]*) · ([^·]*[가-힣].*)$/); return m ? T(esc(m[2]), esc(m[1])) : esc(x); };
const pagesT = (k) => { const n = String(k.pages || '').replace(/\D.*$/, ''); return n ? T(`${n}쪽`, `${n} pages`) : ''; };
const bundleOf = (k) => (SHOP.bundles || []).find((b) => b.status === 'on' && b.polar && b.books.includes(k.id));
const stars0 = '<span class="stars">☆☆☆☆☆</span>';
const BOOK_CSS = `<style>
/* 시안 A(2026-11-25) — 아래 옛 규칙을 덮는다: 종이 바탕 · 잉크 글 · 표지 왼쪽 · 책 속 쪽 바로 보이기 · 단추 잉크/옅은 면 */
.pg2 .pg2-hero.pg2-a{color:var(--ink);background:none;padding:22px 0 8px}.pg2-a .crumb{color:var(--ink-3)}.pg2-a .crumb a{color:var(--ink-3)}
.pg2-ag{display:grid;grid-template-columns:240px minmax(0,1fr);gap:40px;align-items:start;padding-bottom:26px;border-bottom:1px solid var(--line)}
.pg2-acv img{width:100%;height:auto;border:1px solid var(--line);border-radius:8px}.pg2-ak{margin:4px 0 0;font-size:13px;font-weight:700;color:var(--ink-3)}
.pg2 .pg2-a h1{font-size:34px;line-height:1.25;margin:6px 0 2px;color:var(--ink)!important}.pg2 .pg2-a .crumb a{color:var(--ink-3)!important;text-decoration:none}.pg2-aen{margin:0 0 14px;color:var(--ink-3);font-size:17px}
.pg2 .pg2-steps{display:block!important;list-style:none;counter-reset:s;margin:0 0 16px;padding:0;border-top:1px solid var(--ink);max-width:600px}.pg2-steps small{display:block;font-size:13px;color:var(--ink-3)}.pg2 .pg2-steps li{counter-increment:s;display:block!important;padding:10px 0 10px 32px;border-bottom:1px solid var(--line);position:relative;font-size:15.5px}.pg2-steps li::before{content:counter(s);position:absolute;left:0;color:var(--ink-3);font-weight:800}
.pg2 .pg2-a .btn.yel{background:var(--ink);border-color:var(--ink);color:var(--bg,#F2EEE4)}.pg2 .pg2-a .btn.ghost{background:rgba(27,21,18,.06);border:1px solid rgba(27,21,18,.14);color:var(--ink)}
.pg2 .pg2-a .pg2-one{margin:8px 0 0;color:var(--ink-3);font-size:13px;text-align:left}
.pg2-apv{padding:22px 0 6px}.pg2-apv h2{font-size:20px;margin:0 0 12px}.pg2-apv h2 small{font-size:13px;color:var(--ink-3);font-weight:500;margin-left:6px}
.pg2-apv .pg2-pv{grid-template-columns:repeat(4,minmax(0,1fr))}
.pg2 .pg2-lay{margin-top:24px}.pg2 .pg2-card .btn:not(.sub){background:var(--ink);border-color:var(--ink);color:var(--bg,#F2EEE4)}.pg2 .pg2-bar .btn:not(.sub){background:var(--ink);color:var(--bg,#F2EEE4)}
/* 간격 한 줄로 맞추기(운영자 2026-11-25 「간격 좀 잘 맞춰」) — 8 의 배수: 머리 위 아래 24 · 묶음 사이 16 · 글줄 사이 4~8 */
.pg2 .pg2-hero.pg2-a{padding:16px 0 0}.pg2 .pg2-a .crumb{margin:0 0 16px;font-size:13px}
.pg2 .pg2-ag{padding-bottom:24px}.pg2 .pg2-ak{margin:0 0 4px}.pg2 .pg2-a h1{margin:0 0 4px}.pg2 .pg2-aen{margin:0 0 16px;font-size:16px}
.pg2 .pg2-steps{margin:0 0 16px}.pg2 .pg2-steps li{padding:8px 0 8px 28px;font-size:15px;line-height:1.45}.pg2 .pg2-steps small{margin-top:2px}
.pg2 .pg2-a .pg2-cta{margin:0;gap:8px}.pg2 .pg2-a .pg2-cta .btn{min-height:44px;padding:0 18px;display:inline-flex;align-items:center;justify-content:center;font-size:15px}.pg2 .pg2-a .pg2-one{margin:8px 0 0}
.pg2 .pg2-apv{padding:24px 0 0}.pg2 .pg2-apv h2{margin:0 0 16px}.pg2 .pg2-apv .pg2-pv{gap:16px}.pg2 .pg2-lay{margin-top:24px}
@media(max-width:600px){.pg2 .pg2-a .pg2-cta{display:grid;grid-template-columns:1fr 1fr}.pg2 .pg2-a .pg2-cta .btn{padding:0 10px;font-size:14.5px}.pg2 .pg2-apv .pg2-pv{gap:12px}.pg2 .pg2-ag{gap:16px}}
@media(max-width:900px){.pg2-ag{grid-template-columns:200px minmax(0,1fr);gap:24px}.pg2-a h1{font-size:24px}.pg2-apv .pg2-pv{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.pg2-ag{grid-template-columns:1fr;gap:16px}.pg2-acv{width:62%;max-width:240px;margin:0 auto}.pg2-acv img{box-shadow:0 1px 0 rgba(0,0,0,.06)}.pg2-steps small{display:none}.pg2 .pg2-a h1{font-size:22px}}

main{max-width:none;padding:0 0 70px}.hd-in{max-width:1120px}.pg2 table{min-width:0}
.pg2 .in{max-width:1120px;margin:0 auto;padding:0 20px}.pg2 h2{font-size:24px;line-height:1.3;margin:0 0 14px;border:0;padding:0;color:var(--ink)}.pg2 a{color:var(--orange-deep)}
.pg2-hero{color:#fff;padding:26px 0 70px;background:var(--c1)}.pg2-hg{display:grid;grid-template-columns:1fr 250px;gap:44px;align-items:center}.pg2-hero .crumb{font-size:13px;opacity:.8;margin-bottom:14px}.pg2-hero .crumb a{color:#fff}
.pg2-chip{display:inline-block;font-size:12px;font-weight:800;padding:3px 11px;border-radius:8px;background:rgba(255,255,255,.18);color:#fff}.pg2-hero h1{font-size:38px;line-height:1.2;margin:10px 0 4px;color:#fff;border:0;padding:0}.pg2-ko{font-size:17px;opacity:.85}.pg2-lead{font-size:20px;font-weight:700;line-height:1.45;margin:16px 0 8px;color:#fff;word-break:keep-all}.pg2-sub{opacity:.92;margin:0 0 12px;max-width:640px}
.pg2-hero .rv-hero{color:#fff;text-decoration:none;font-size:14px;opacity:.95}.stars{color:#FFC93C;letter-spacing:2px}.pg2-trust{display:flex;gap:0 16px;flex-wrap:wrap;margin:16px 0 0;font-size:14px;opacity:.95}
.pg2-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.pg2 .btn.yel{background:#FFD23F;border-color:#FFD23F;color:#3A2600}.pg2 .btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.8)}.pg2-hero .flip{position:relative;cursor:zoom-in}.pg2-hero .flip .fp{display:none}.pg2-hero .flip .fp.on{display:block}.pg2-hero .flip .fp:not(:first-child){border-radius:2px;box-shadow:none;background:#fff;border:1px solid rgba(255,255,255,.4)}.pg2-hero .flipbar{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:10px;font-size:13px;color:#fff}.pg2-hero .flipbar[hidden]{display:none}.pg2-hero .flipbar button{width:36px;height:36px;border:1px solid rgba(255,255,255,.6);border-radius:8px;background:transparent;color:#fff;font:inherit;font-size:20px;line-height:1;cursor:pointer}.pg2-hero .cvh{display:block;margin-top:10px;font-size:13px;font-weight:700;color:#fff;text-decoration:underline;text-underline-offset:3px}.pg2-hero .cv img{display:block;width:100%;height:auto;border-radius:3px 9px 9px 3px;box-shadow:0 8px 20px rgba(0,0,0,.28)}
.pg2-lay{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:36px;align-items:start;margin-top:-44px}.pg2-main{min-width:0;margin:0;background:var(--surface);border-radius:12px;padding:6px 28px 24px;box-shadow:0 1px 0 rgba(var(--ink-rgb),.08)}.pg2-sec{padding:30px 0;border-top:1px solid var(--line)}.pg2-sec:first-child{border-top:0}
.pg2-pro{margin:14px 0 0;padding:12px 13px;border:1.5px solid var(--ink);border-radius:8px;background:var(--tint);font-size:13px;line-height:1.5;color:var(--ink)}.pg2-pro .ph{display:block;font-size:11px;font-weight:800;letter-spacing:.08em;color:var(--orange-text,var(--orange-deep));margin-bottom:3px}.pg2-pro b{display:block;font-size:15px;line-height:1.35}.pg2-pro p{margin:5px 0 0;font-size:12.5px;color:var(--ink-2,var(--ink-3))}.pg2-pro small{display:block;margin-top:6px;font-size:11.5px;color:var(--ink-3)}.pg2-pro a.go{display:inline-block;margin-top:8px;padding:9px 0;font-weight:800;color:var(--orange-text,var(--orange-deep));text-decoration:underline;text-underline-offset:3px}.pg2-prom{display:none}@media(max-width:900px){.pg2-prom{display:block}}.pg2-pro a{color:var(--orange-text,var(--orange-deep));font-weight:700}.pg2-card{position:sticky;top:76px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:18px;box-shadow:0 1px 0 rgba(var(--ink-rgb),.08)}.pg2-card .px{font-size:34px;font-weight:900;color:var(--ink);text-align:center;line-height:1.2}.pg2-card .px small{display:block;font-size:13px;font-weight:500;color:var(--ink-3)}.pg2-card .btn{width:100%;margin-top:8px}.pg2-card ul{list-style:none;margin:14px 0 0;font-size:14px;color:var(--ink-2)}.pg2-card li{padding:3px 0}
.pg2 .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 20px;border-radius:8px;font-weight:800;font-size:16px;text-decoration:none;border:2px solid var(--orange-deep);background:var(--orange-deep);color:#fff;cursor:pointer}.pg2 .btn.sub{background:var(--surface);color:var(--orange-deep)}
.pg2-toc summary{cursor:pointer;font-size:20px;font-weight:800;color:var(--ink);padding:2px 0}.pg2-one{margin:12px 0 0;font-size:13px;color:var(--ink-3);text-align:center}.pg2-prob p.ko{color:var(--ink-3);font-size:14px;margin-top:8px}.pg2-prob{text-align:left;padding:4px 0 0}.pg2-prob h2{font-size:22px;line-height:1.35;margin:0 0 8px}.pg2-prob p{margin:0;color:var(--ink-2);line-height:1.65}.pg2-fl{list-style:none;margin:0;padding:0;display:grid;gap:14px}.pg2-fl li{line-height:1.6;color:var(--ink-2)}.pg2-fl b{color:var(--ink)}.pg2-fl small{display:block;color:var(--ink-3);font-size:13px}.pg2-plain li{padding:5px 0;border-bottom:1px solid var(--line)}.pg2-plain li:last-child{border-bottom:0}.pg2-trust span+span::before{content:'·';margin-right:16px;opacity:.7}.pg2-prob .q{font-size:25px;font-weight:800;line-height:1.35;color:var(--ink);word-break:keep-all}.pg2-prob p{color:var(--ink-2);max-width:640px;margin:8px auto 0}
.pg2-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px}.pg2-steps div{background:var(--tint);border-radius:8px;padding:16px;font-size:14.5px}.pg2-steps i{font-style:normal;font-size:28px}.pg2-steps b{display:block;font-size:17px;color:var(--ink)}
.pg2-feat{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.pg2-feat div{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:15px}.pg2-feat i{font-style:normal;font-size:26px}.pg2-feat b{display:block;margin:4px 0 2px;color:var(--ink)}.pg2-feat span{font-size:14px;color:var(--ink-2)}.pg2-feat small{color:var(--ink-3)}
.pg2-pv{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.pg2-pv a{display:block;text-decoration:none;color:var(--ink-3);font-size:12px}.pg2-pv img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:4px;box-shadow:0 4px 12px rgba(0,0,0,.1)}
.pg2-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pg2-two>div{border:1px solid var(--line);border-radius:8px;padding:15px;font-size:14.5px}.pg2-two b{color:var(--ink)}.pg2-two ul{margin:6px 0 0 18px}
.pg2-cmp{width:100%;table-layout:fixed;overflow-wrap:anywhere;border-collapse:collapse;margin-top:14px;font-size:14.5px}.pg2-cmp th,.pg2-cmp td{padding:10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}.pg2-cmp th:first-child,.pg2-cmp td:first-child{width:40%}.pg2-cmp tr.me{background:var(--tint);font-weight:700}
.pg2 details.toc{border:1px solid var(--line);border-radius:8px;margin:8px 0;overflow:hidden}.pg2 details.toc summary{cursor:pointer;padding:12px 16px;font-weight:800;color:var(--ink);background:var(--tint);display:flex;justify-content:space-between;gap:10px}.pg2 details.toc summary em{font-style:normal;font-weight:500;color:var(--ink-3);white-space:nowrap}.pg2 details.toc .r{display:flex;justify-content:space-between;gap:10px;padding:8px 16px;border-top:1px solid var(--line);font-size:14px}.pg2 details.toc .r em{font-style:normal;color:var(--ink-3);white-space:nowrap}
.pg2-spec{border-collapse:collapse;width:100%;table-layout:fixed;overflow-wrap:anywhere}.pg2-spec th{text-align:left;width:150px;color:var(--ink-3);font-weight:600;font-size:13.5px;letter-spacing:0;white-space:normal;background:none;padding:11px 16px 11px 0;border-bottom:1px solid var(--line);vertical-align:top}.pg2-spec td{padding:11px 0;border-bottom:1px solid var(--line);line-height:1.5}.pg2-spec tr:last-child th,.pg2-spec tr:last-child td{border-bottom:0}@media(max-width:600px){.pg2-spec th{width:104px;padding-right:10px}}
.pg2-rev{border:1px dashed var(--line);border-radius:8px;padding:20px;text-align:center}.rv-item{border-top:1px solid var(--line);padding:12px 0;text-align:left}.rv-item .who{font-size:13px;color:var(--ink-3)}.rv-sum{font-size:18px;margin-bottom:10px;color:var(--ink)}
.pg2-faq details{border-top:1px solid var(--line);padding:10px 0}.pg2-faq summary{cursor:pointer;font-weight:700;color:var(--ink)}.pg2-faq p{margin:8px 0 0}
.pg2-more{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.pg2-more a{text-decoration:none;color:var(--ink);font-size:13px}.pg2-more img{display:block;width:100%;height:auto;aspect-ratio:700/995;border-radius:2px 6px 6px 2px;box-shadow:0 6px 14px rgba(0,0,0,.18);margin-bottom:6px}
.pg2-bundle{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;max-width:600px;margin:14px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:8px;font-size:15px;text-align:left}.pg2-bundle small{color:var(--ink-3)}.pg2-bar{display:none}
@media(max-width:900px){.pg2-hg{grid-template-columns:1fr}.pg2-hero .cv{max-width:180px;order:-1}.pg2-hero h1{font-size:29px}.pg2-lay{grid-template-columns:minmax(0,1fr);margin-top:-34px}.pg2-card{display:none}.pg2-main{padding:4px 16px 18px;border-radius:16px}.pg2-steps,.pg2-feat,.pg2-two{grid-template-columns:1fr}.pg2-pv,.pg2-more{grid-template-columns:repeat(2,1fr)}.pg2-prob .q{font-size:21px}.pg2 h2{font-size:21px}.pg2-spec th{width:110px}
.pg2-bar{display:flex;position:fixed;bottom:0;left:0;right:0;z-index:40;background:var(--surface);border-top:1px solid var(--line);padding:9px 14px;gap:10px;align-items:center}.pg2-bar b{font-size:20px;color:var(--ink)}.pg2-bar .btn{flex:1;padding:11px}
/* 맨 위 구매 단추가 보일 때는 아래 고정 줄을 숨긴다(같은 단추가 둘 보이던 것) — 조금 내려가면 올라온다. 지원하지 않는 브라우저 · 모션 줄이기는 예전처럼 늘 보임 */
@supports (animation-timeline:scroll()){@media (prefers-reduced-motion:no-preference){.pg2-bar{transform:translateY(100%);animation:pg2-bar-in .2s ease-out both;animation-timeline:scroll(root);animation-range:280px 380px}}}}/* 폰 첫 화면에 결제 · 샘플 단추가 들어오게(2026-11-20 — 390px 에서 단추가 1,040px 아래, 첫 화면엔 표지뿐이었다): 표지를 작게 · 넘김 단추는 미리보기 칸에 맡긴다 */@media(max-width:600px){.pg2-hero .cv{max-width:120px}.pg2-hero .flipbar{display:none!important}.pg2-hero h1{font-size:24px}.pg2-hg{gap:14px}.pg2-lead{margin-top:6px}}
@keyframes pg2-bar-in{to{transform:none}}

.pg2-det{border-top:1px solid #d9d5ca;padding-top:34px}.pg2-det .dn{display:inline-block;font:800 13px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;border:1.5px solid var(--ink);padding:6px 9px;border-radius:5px;margin-bottom:12px}.pg2-det h2 small,.drd small,.dex small,.dsp figcaption small{font-weight:500;color:var(--ink-3)}.dsub{margin:0 0 6px;font-size:16px;line-height:1.7}.dsub.ko{color:var(--ink-3);font-size:14px;margin-bottom:16px}
.dch{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 18px}.dch span{color:#fff;font-weight:800;font-size:15px;padding:6px 14px;border-radius:5px}
.dsp{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:8px 0}.dsp figure{margin:0;min-width:0}.dsp figcaption{display:flex;align-items:center;gap:8px;font-weight:800;font-size:14px;margin-bottom:8px;line-height:1.3}.dsp figcaption i{font-style:normal;flex:none;width:28px;height:28px;border-radius:50%;background:var(--ink);color:var(--bg);font:800 12px/28px ui-monospace,monospace;text-align:center}.dsp img{display:block;width:100%;height:auto;border:1px solid #d9d5ca;border-radius:8px;background:#fff}
.drd{list-style:none;margin:10px 0 0;padding:0;border-top:1px solid var(--ink)}.drd li{display:grid;grid-template-columns:170px 1fr;gap:4px 14px;padding:12px 2px;border-bottom:1px solid #d9d5ca;font-size:14px}.drd li b{font-size:15px}.drd li em{grid-column:2;font-style:normal;color:var(--c2,#c0501c);font-weight:800;font-size:12px}
.dex{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:10px}.dex div{border:1px solid #d9d5ca;border-radius:8px;padding:14px;font-size:14px}.dex b{display:block;font-size:15px;margin-bottom:4px}.dex p{margin:0 0 4px;line-height:1.55}.dex p.ko{color:var(--ink-3);font-size:13px}
@media(max-width:900px){.pg2-pv{display:flex;overflow-x:auto;gap:10px;padding-bottom:6px}.pg2-pv a{flex:0 0 110px;font-size:11px}}   /* 책 쪽 시안 B: 미리보기는 가로로 넘기는 작은 그림 줄 */
@media(max-width:600px){.dex{grid-template-columns:1fr}.dsp{gap:10px}.dsp figcaption{font-size:12px}.drd li{grid-template-columns:1fr}.drd li em{grid-column:1}}
/* 화면 틀 A(웹 정리 2, 2026-12-15) — 위 규칙을 덮는다: 글 시작선 100 → 80(1200 - 좌우 40, 메뉴줄 로고와 같은 줄) · 표지 옆 배치는 그대로,
   책 이름 34 / 24 / 22 → 44 / 36 / 30 · 굵기 800, 단추 높이 44 · 그림자 없음, 보조 단추(← All books · 샘플)는 깃허브식. 주황은 --orange-deep 한 이름 */
.pg2 .in{max-width:1200px;padding:0 40px}
.pg2 .pg2-a h1{font-size:44px;line-height:1.15;letter-spacing:-.02em;font-weight:800}
.pg2 .btn{min-height:44px;padding:0 20px;font-size:15px;box-shadow:none}.pg2-bar .btn{padding:0 12px}
.pg2 .btn.sub,.pg2 .pg2-card .btn.sub{background:rgba(27,21,18,.06);border:1px solid rgba(27,21,18,.14);color:var(--ink);font-weight:600}.pg2 .btn.sub:hover{background:rgba(27,21,18,.1)}
@media(max-width:900px){.pg2 .pg2-a h1{font-size:36px}}
@media(max-width:600px){.pg2 .in{padding:0 20px}.pg2 .pg2-a h1{font-size:30px}}
</style>\n`;


/* 결제 뒤 돌아오는 감사 · 리뷰 쪽(/shop/thanks/) — Polar 결제 링크의 success_url(tools/polar-links.mjs). 검색에는 안 나오게 noindex. */
function thanksPage() {
  const opts = SHOP.books.filter((b) => b.status === 'on').map((b) => `<option value="${esc(b.id)}">${esc(b.title.en)}</option>`).join('');
  return head('Thank you', 'Thank you for your purchase. How to download your files and how to leave a review.', '/shop/thanks/', '<meta name="robots" content="noindex">\n' + BOOK_CSS + SHOP_CSS + '<style>.rate{display:flex;gap:4px;margin:6px 0 12px}.rate button{font-size:34px;line-height:1;background:none;border:0;color:#E0A100;cursor:pointer;padding:2px}.rv-f label{display:block;font-weight:700;color:var(--ink);margin-top:12px}.rv-f select,.rv-f input[type=text],.rv-f textarea{width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:7px;font:inherit;background:var(--surface);color:var(--ink)}.rv-f textarea{min-height:110px}</style>\n') +
`<div class="pg2"><div class="in" style="max-width:720px;padding-top:44px">
<h1>${T('감사합니다', 'Thank you!')}</h1>
<p style="font-size:18px">${T('결제가 끝났어요. 파일은 이렇게 받으세요.', 'Your purchase went through. Here is how to get your file.')}</p>
<div class="pg2-steps" style="grid-template-columns:1fr"><div><b>1 · ${T('지금 받기', 'Download now')}</b>${T('결제 확인 화면의 내려받기 단추를 누르거나, Polar 가 보낸 영수증 메일의 링크를 누르세요.', 'Use the download button on the payment confirmation page, or the link in the receipt email Polar sent you.')}</div><div><b>2 · ${T('나중에 다시 받기', 'Download again later')}</b>${T('<a href="https://polar.sh/everykoreans/portal" rel="noopener">Polar 구매자 화면</a>에서 언제든 다시 받을 수 있어요. 결제한 이메일로 들어가세요.', 'You can always get your files again from your <a href="https://polar.sh/everykoreans/portal" rel="noopener">Polar customer portal</a> (sign in with the email you paid with).')}</div><div><b>3 · ${T('문제가 있나요?', 'Something wrong?')}</b>${T('결제한 이메일로 <a href="mailto:cheesepotato@everykoreans.com">cheesepotato@everykoreans.com</a> 에 알려 주세요. 바로 도와 드릴게요.', 'Write to <a href="mailto:cheesepotato@everykoreans.com">cheesepotato@everykoreans.com</a> with the email you paid with and we will sort it out.')}</div></div>
<h2 style="margin-top:34px">${T('계속 공부해요', 'Keep practising')}</h2>
<p>${T('단원마다 QR 을 찍으면 무료 연습이 열려요. 레슨 · 학습지 · TOPIK 연습은 <a href="/">첫 화면</a>에 있어요.', 'Each unit has a QR code to free practice on everykoreans.com. More free lessons, worksheets and TOPIK practice are on the <a href="/">home page</a>.')}</p>
<section id="review" style="margin-top:34px"><h2>${T('책은 어땠나요?', 'How is the book?')}</h2>
<p>${T('솔직한 한마디가 다른 학습자에게 도움이 돼요. 리뷰는 읽어 본 뒤 책 쪽에 올려요.', 'A few honest words help other learners choose. We read every review before it appears on the book page.')}</p>
<form class="rv-f" data-review novalidate>
  <label for="rvbook">${T('어떤 책?', 'Which book?')}</label><select id="rvbook" name="book">${opts}</select>
  <label>${T('별점', 'Your rating')}</label><div class="rate">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}" aria-pressed="false">☆</button>`).join('')}</div>
  <label for="rvname">${T('이름(선택)', 'Name (optional, first name or initials)')}</label><input id="rvname" type="text" name="name" maxlength="40" autocomplete="given-name">
  <label for="rvbody">${T('후기(선택)', 'Your review (optional)')}</label><textarea id="rvbody" name="body" maxlength="1500"></textarea>
  <input type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" class="lead-hp">
  <label class="lead-tips" style="font-weight:400"><input type="checkbox" name="ok"> <span>${T('리뷰(이름을 적었으면 이름도)를 사이트에 공개해도 좋아요', 'You may show my review (with the name above, if I typed one) on everykoreans.com')}</span></label>
  <button class="btn" type="submit" style="margin-top:14px">${T('리뷰 보내기', 'Send my review')}</button>
  <p class="lead-msg" role="status" aria-live="polite"></p>
</form></section>
<p style="margin-top:30px"><a class="btn sub" href="/shop/">${T('← 책 목록', '← Back to the shop')}</a></p></div></div>
<script src="/reviews.js" defer></script>` + foot;
}
function bookPage(k) {
  const g = k.page || {};
  const on = k.status === 'on' && k.polar;
  const base = `/shop/${k.id}/`;
  const [c1, c2] = heroColors(k);
  const bundle = bundleOf(k);
  const isbn = frameIsbn(k.id);
  const level = k.level;
  const stDev = { en: k.pages ? '' : '' };
  const sample = k.sample ? `${base}#sample` : '';
  const ctaMain = on ? `<a class="btn yel" href="${esc(k.polar)}" rel="nofollow noopener" data-ev="책구매클릭" data-ev-from="${esc(k.id)}" data-sale>${T('PDF 사기', 'Buy the PDF')} · <span data-px="${esc(k.price)}">$${esc(k.price)}</span></a>` : `<a class="btn yel" href="#notify">${T('나오면 알려 주세요', 'Tell me when it is out')}</a>`;
  /* 샘플 단추는 누르면 바로 PDF 를 받는다(2026-11-14 운영자 「책 상세 쪽 샘플 · 구매 단추 고쳐줘」 — 책 클릭 18 · 샘플 0: 예전엔 아래 이메일 칸으로 내려가기만 했다).
     이메일 칸(#sample)은 아래에 그대로 둔다 — 소식을 받고 싶은 사람만 쓴다. 누른 자리는 data-ev-from 으로 가른다(hero · card · bar). */
  const sampleA = (where, label, cls) => k.sample ? `<a class="${cls}" href="/assets/books/${esc(k.id)}/sample.pdf" download data-ev="샘플받기" data-ev-from="${esc(k.id)}-${where}">${label}</a>` : '';
  const ctaSub = sampleA('hero', T(`무료 샘플 ${k.sample?.pages || ''}쪽 받기`, `Free ${k.sample?.pages || ''}-page sample`), 'btn ghost');
  // 예스24 단추는 뺐다(운영자 2026-11-11 「이건 빼자」) — shop.json 의 yes24 주소는 그대로 둔다.
  const cp = (o) => o ? `${esc(o.en)}${o.ko ? ` <small>· ${esc(o.ko)}</small>` : ''}` : '';
  const pvN = (g.previews || []).length;
  const pv = (g.previews || []).map((c, i) => `<a href="#pv${i + 1}"><img src="/assets/books/${esc(k.id)}/pv-${i + 1}.jpg" alt="${esc(c[0])} — ${esc(c[1])}" loading="lazy" width="1100" height="1554">${T(esc(c[1]), esc(c[0]))}</a>`).join('');
  const lb = (g.previews || []).map((c, i) => `<div class="lb" id="pv${i + 1}"><a class="lbx" href="#preview" aria-label="Close">×</a><img src="/assets/books/${esc(k.id)}/pv-${i + 1}.jpg" alt="${esc(c[0])}" loading="lazy" decoding="async" width="1100" height="1554"><div class="lbn"><a href="#pv${i === 0 ? pvN : i}">‹ Prev</a><span>${i + 1} / ${pvN}</span><a href="#pv${i + 2 > pvN ? 1 : i + 2}">Next ›</a></div></div>`).join('');
  const related = (g.related || []).map((id) => SHOP.books.find((b) => b.id === id)).filter((b) => b && b.page?.pick);
  const cmp = related.length > 1 ? `<h3 style="margin:22px 0 4px;color:var(--ink)">${T('어떤 책이 맞을까요?', 'Which book is right for you?')}</h3><table class="pg2-cmp"><tr><th>${T('책', 'Book')}</th><th>${T('이럴 때 고르세요', 'Pick it if…')}</th></tr>${related.map((b) => `<tr${b.id === k.id ? ' class="me"' : ''}><td>${b.id === k.id ? two(b.title) : `<a href="/shop/${b.id}/">${two(b.title)}</a>`}<br><small>${esc(b.level)} · $${esc(b.price)}</small></td><td>${two({ ko: b.page.pickKo, en: b.page.pick })}</td></tr>`).join('')}</table>` : '';
  const toc = (g.contents || []).map((c, i) => `<details class="toc"${i === 1 || (g.contents.length === 1) ? ' open' : ''}><summary><span>${two(c.part)}</span><em>${c.items.length}</em></summary>${c.items.map(([t, p]) => `<div class="r"><span>${esc(t)}</span><em>p. ${esc(p)}</em></div>`).join('')}</details>`).join('');
  const more = SHOP.books.filter((b) => b.id !== k.id && b.coverImg && b.status === 'on').slice(0, 4).map((b) => `<a href="/shop/${b.id}/"><img src="${esc(b.coverImg)}" alt="" loading="lazy" width="700" height="995"><b>${two(b.title)}</b><br>$${esc(b.price)}</a>`).join('');
  const notify = !on ? `<div class="lead-box" id="notify" style="margin:18px 0 0"><b>${T('나오면 알려 주세요', 'Tell me when it is out')}</b><p>${T('이메일을 남기면 책이 나왔을 때 한 번 알려 드려요.', 'Leave your email and we will write to you once when this book is available.')}</p><form data-lead="notify-${esc(k.id)}" novalidate><div class="lead-row"><input type="email" name="email" placeholder="you@example.com" autocomplete="email" aria-label="Email" required><input type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" class="lead-hp"><input type="checkbox" name="tips" checked hidden><button class="btn main" type="submit">Notify me</button></div><p class="lead-msg" role="status" aria-live="polite"></p></form></div>` : '';
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: k.title.en, description: k.sub.en, sku: k.id, ...(k.coverImg ? { image: `https://everykoreans.com${k.coverImg}` } : {}), brand: { '@type': 'Brand', name: pub.en }, ...(isbn ? { isbn } : {}), ...(on ? { offers: { '@type': 'Offer', price: k.price, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: `https://everykoreans.com${base}` } } : {}) })}</script>\n`;
const proBox = (id, where) => `<div class="pg2-pro"><span class="ph">PRO · ${T('연간 구독', 'Yearly')}</span><b>${T('Pro 연간이면 무료', 'Free with Pro Yearly')}</b><p>${T('Pro 연간 구독($39/년) 중에는 이 책을 포함한 상점의 모든 PDF 책을 추가 비용 없이 받을 수 있어요.', 'Subscribe to Pro Yearly ($39 a year) and download this book, and every other PDF book in the shop, at no extra cost while your subscription is active.')}</p><small>${T('월간 Pro · 시험 패스에는 책이 포함되지 않아요.', 'Monthly Pro and the Exam Pass do not include books.')}</small><a class="go" href="/#pro" data-ev="Pro클릭" data-ev-from="책쪽-${where}">${T('Pro 연간 보기 →', 'See Pro Yearly →')}</a></div>`;
  /* 책 쪽 「이 책은 이렇게」 구간(운영자 2026-11-13 「메인사이트도 상세페이지처럼 · 일단 조사 워크북만」) — shop.json page.detail 이 있는 책만. 번호 · 큰 제목 · 책 화면 한 쌍(번호 라벨) · 색 칩 · 차례 */
  const dsec = (g.detail || []).map((d) => {
    const imgs = d.images ? `<div class="dsp">${d.images.map(([n, c], i) => `<figure><figcaption><i>${String(i + 1).padStart(2, '0')}</i>${two(c)}</figcaption><img src="/assets/books/${esc(k.id)}/detail/${esc(n)}.jpg" alt="${esc(c.en)}" loading="lazy" width="820" height="${n === 'plan' ? 575 : 880}"></figure>`).join('')}</div>` : '';
    const chips = d.chips ? `<div class="dch">${d.chips.map(([t, c]) => `<span style="background:${esc(c)}">${esc(t)}</span>`).join('')}</div>` : '';
    const rd = (x) => (x && typeof x === 'object' ? two(x) : esc(x));   // 길 칸 글은 글자 하나 또는 { en, ko }(ko 는 예스24 그림이 쓴다 — tools/yes24-images.mjs)
    const road = d.road ? `<ol class="drd">${d.road.map(([a, b, c, e]) => `<li><b>${T(esc(b), esc(a))}</b><span>${rd(c)}</span>${e ? `<em>${rd(e)}</em>` : ''}</li>`).join('')}</ol>` : '';
    const ex = d.extras ? `<div class="dex">${d.extras.map(([t, x]) => `<div><b>${two(t)}</b><p>${two(x)}</p></div>`).join('')}</div>` : '';
    return `<section class="pg2-sec pg2-det"><span class="dn">${esc(d.no)}</span><h2>${two(d.h)}</h2>${d.sub ? `<p class="dsub">${two(d.sub)}</p>` : ''}${chips}${imgs}${road}${ex}</section>`;
  }).join('');
  const steps = (g.detail || []).length >= 2 ? g.detail.slice(0, 3).map((d) => two(d.h)) : [];
  const head2 = `${BOOK_CSS}<style>.pg2{--c1:${c1};--c2:${c2}}</style>\n${SHOP_CSS}${ld}`;
  const body = `<div class="pg2">
<section class="pg2-hero pg2-a"><div class="in"><div class="crumb"><a href="/shop/">${T('책', 'Books')}</a> › ${esc(level)}</div><div class="pg2-ag">
  <div class="pg2-acv">${k.coverImg ? `<img src="${esc(k.coverImg)}" alt="${esc(k.title.ko)}" width="700" height="995">` : cover(k, true)}</div>
  <div><p class="pg2-ak">${esc(level)} · PDF${k.pages ? ` · ${pagesT(k)}` : ''} · ${T('정답 포함', 'answers included')}${on ? '' : ` · ${T('준비 중', 'coming soon')}`}</p><h1>${two(k.title)}</h1><p class="pg2-aen">${T(esc(k.title.en), esc(k.title.ko))}</p>
  ${steps.length ? `<ol class="pg2-steps">${steps.map((x) => `<li><b>${x}</b></li>`).join('')}</ol>` : `<p class="pg2-lead">${two(g.headline || k.sub)}</p>`}
  <a class="rv-hero" href="#reviews" data-rv-hero hidden></a>
  <div class="pg2-cta">${ctaMain}${ctaSub}</div><p class="pg2-one">${T('바로 내려받기', 'Instant download')}${on ? ` · ${T('Pro 연간이면 무료', 'free with Pro Yearly')}` : ''}</p>${bundle ? bundleLine(k, bundle) : ''}</div></div>
  ${pvN ? `<div class="pg2-apv" id="preview"><h2>${T('책 속 실제 쪽 <small>누르면 크게</small>', 'Look inside <small>tap to enlarge</small>')}</h2><div class="pg2-pv">${pv}</div>${lb}</div>` : ''}
</div></section>
<div class="in"><div class="pg2-lay"><main class="pg2-main">
${notify}
<section class="pg2-sec pg2-prob"><p>${two(g.lead || k.about)}</p></section>
${dsec}
${k.sample ? `<section class="pg2-sec">${sampleBox(k)}</section>` : ''}
${on ? `<section class="pg2-sec pg2-prom">${proBox(k.id, 'main')}</section>` : ''}
<section class="pg2-sec"><h2>${T('이런 분께', 'Who it is for')}</h2>${['ko', 'en'].map((l) => `<ul class="pg2-fl l-${l}">${(k.for[l] || k.for.en).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</section>
${toc ? `<section class="pg2-sec"><details class="pg2-toc"><summary>${T('목차', 'Contents')}</summary>${toc}<p style="color:var(--ink-3);font-size:13px">${T('쪽 번호는 책에 인쇄된 번호예요.', 'Page numbers are those printed in the book.')}</p></details></section>` : ''}
${g.specs ? `<section class="pg2-sec"><h2>${T('책 정보', 'Book details')}</h2><table class="pg2-spec">${g.specs.map(([a, b]) => `<tr><th>${tw(a)}</th><td>${tw(b)}</td></tr>`).join('')}<tr><th>${T('가격', 'Price')}</th><td><span data-px="${esc(k.price)}">$${esc(k.price)}</span></td></tr></table></section>` : ''}
<section class="pg2-sec" id="reviews" data-reviews="${esc(k.id)}" hidden><h2>${T('리뷰', 'Reviews')}</h2><div class="rv-sum" data-rv-sum></div><div data-rv-list></div></section>
${g.faq ? `<section class="pg2-sec"><h2>${T('자주 묻는 질문', 'Questions')}</h2><div class="pg2-faq">${g.faq.map(([q, a]) => `<details><summary>${two(q)}</summary><p>${two(a)}</p></details>`).join('')}</div></section>` : ''}
${more ? `<section class="pg2-sec"><h2>${T('다른 책', 'More books')}</h2><div class="pg2-more">${more}</div><p style="margin-top:14px"><a class="btn sub" href="/shop/">${T('← 책 전체', '← All books')}</a></p></section>` : ''}
${shopFoot}
</main>
<aside class="pg2-card">
  ${on ? `<div class="px"><span data-px="${esc(k.price)}">$${esc(k.price)}</span><small>PDF · ${T('바로 내려받기', 'instant download')}</small></div><a class="btn" href="${esc(k.polar)}" rel="nofollow noopener" data-ev="책구매클릭" data-ev-from="${esc(k.id)}-card" data-sale>${T('PDF 사기', 'Buy the PDF')}</a>` : `<div class="px">${T('준비 중', 'Coming soon')}<small>${esc(level)}</small></div><a class="btn" href="#notify">${T('나오면 알려 주세요', 'Tell me when it is out')}</a>`}
  ${sampleA('card', T(`↓ 무료 샘플 ${k.sample?.pages || ''}쪽`, `↓ Free ${k.sample?.pages || ''}-page sample`), 'btn sub')}
  <p class="pg2-one">${T('정답 포함', 'Answer key included')}</p>
  ${on ? proBox(k.id, 'card') : ''}
</aside></div></div>
<div class="pg2-bar">${on ? `<b data-px="${esc(k.price)}">$${esc(k.price)}</b><a class="btn" href="${esc(k.polar)}" rel="nofollow noopener" data-ev="책구매클릭" data-ev-from="${esc(k.id)}-bar" data-sale>${T('PDF 사기', 'Buy PDF')}</a>` : `<b>${T('준비 중', 'Soon')}</b><a class="btn" href="#notify">${T('알림 받기', 'Notify me')}</a>`}${sampleA('bar', T('↓ 샘플', '↓ Sample'), 'btn sub')}</div>
</div>
<script src="/subscribe.js" defer></script><script src="/reviews.js" defer></script><script src="/bookflip.js" defer></script><script src="/sale.js" defer></script>`;
  return head(`${k.title.en} — ${pub.en}`, `${g.headline?.en || k.sub.en} ${k.sub.en}`.slice(0, 300), base, head2) + body + foot;
}

/* 책 쪽 「무료 샘플」 상자 — 이메일을 내면 db/add_email_leads.sql 의 표에 한 줄(subscribe.js), 이메일 없이도 바로 받을 수 있다. */
function sampleBox(k) {
  if (!k.sample) return '';
  const f = `/assets/books/${k.id}/sample.pdf`;
  const mb = (fs.statSync(path.join(ROOT, f.slice(1))).size / 1048576).toFixed(1);
  return `<div class="lead-box" id="sample" style="margin:0">
  <b>${T('무료 샘플', 'Free sample')}</b>
  <p>${T(`책의 표지 · 차례 · 첫 단원이에요(${k.sample.pages}쪽, PDF ${mb} MB). 사기 전에 먼저 보세요.`, `The cover, contents and first units of the book (${k.sample.pages} pages, PDF ${mb} MB): see exactly what you get.`)}</p>
  <form data-lead="shop-${esc(k.id)}" novalidate>
    <div class="lead-row"><input type="email" name="email" placeholder="you@example.com" autocomplete="email" aria-label="Email" required><input type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" class="lead-hp"><button class="btn main" type="submit">${T('샘플 받기', 'Get the free sample')}</button></div>
    <label class="lead-tips"><input type="checkbox" name="tips"> <span>${T('학습 소식도 받기 (선택)', 'Also send me study tips and new-book news (optional)')}</span></label>
    <p class="lead-msg" role="status" aria-live="polite"></p>
  </form>
  <a class="lead-dl" href="${f}" download data-ev="샘플받기" data-ev-from="${esc(k.id)}">${T('↓ 이메일 없이 바로 받기', '↓ Download now, no email needed')}</a>
</div>`;
}

/* 상점 자료(docs/shop.json) 모양 검사 — 문제는 bad 에 쌓는다 */
export function checkShop(sheets, bad) {
  for (const p of SHOP.packs) {
    if (!/^[a-z0-9-]+$/.test(p.id) || !p.title?.en || !p.title?.ko || !/^\d+\.\d{2}$/.test(p.price)) bad.push(`docs/shop.json ${p.id}: id · title · price(0.00)`);
    if (p.polar && !POLAR.test(p.polar)) bad.push(`docs/shop.json ${p.id}: polar 는 https://buy.polar.sh/… 링크`);
  }
  for (const [id, u] of Object.entries(SHOP.singles || {})) {
    if (!sheets.some((w) => w.id === id)) bad.push(`docs/shop.json singles: 없는 학습지 ${id}`);
    if (u && !POLAR.test(u)) bad.push(`docs/shop.json singles.${id}: polar 는 https://buy.polar.sh/… 링크`);
  }
  /* 시리즈(첫 화면 서가 · 상점 목록의 묶음 단위) — 모든 책이 시리즈 하나에 정확히 한 번 들어 있어야 한다(운영자 2026-11-11 「시리즈별로 나열」) */
  const inSeries = (SHOP.series || []).flatMap((g) => g.books || []);
  for (const k of SHOP.books) if (inSeries.filter((id) => id === k.id).length !== 1) bad.push(`docs/shop.json series: 책 ${k.id} 이 시리즈에 정확히 한 번 들어 있어야 한다`);
  for (const id of inSeries) if (!SHOP.books.some((k) => k.id === id)) bad.push(`docs/shop.json series: 없는 책 ${id}`);
  for (const k of SHOP.books) {
    if (!/^[a-z0-9-]+$/.test(k.id) || !k.title?.en || !k.title?.ko || !k.about?.en || !/^#[0-9A-Fa-f]{6}$/.test(k.color || '')) bad.push(`docs/shop.json 책 ${k.id}: id · title · about · color(#RRGGBB)`);
    if (k.polar && !POLAR.test(k.polar)) bad.push(`docs/shop.json 책 ${k.id}: polar 는 https://buy.polar.sh/… 링크`);
    if (k.yes24 && !YES24.test(k.yes24)) bad.push(`docs/shop.json 책 ${k.id}: yes24 는 https://www.yes24.com/product/goods/숫자 링크`);
  }
}

export { SHOP, shopPage, bookPage, thanksPage, bookAd, BOOK_AD_CSS };
