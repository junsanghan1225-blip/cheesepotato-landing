/* 목록 쪽 부품 — 모양은 hub.css, 움직임은 hub.js. 만드는 도구 넷(build-pages · build-sheets · build-worksheets · build-lesson-kit · build-tests)이 같이 쓴다.
   짜임은 다른 학습 사이트를 보고 정했다(2026-12-28): 문법 카드 = Bunpro, 소개 옆 실물 · 숫자 줄 · 책 띠 = TOPIK GUIDE, 바로 한 문제 = Clozemaster, 곁칸의 책 · 받기 = How to Study Korean. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { T } from './site-header.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SHOP = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/shop.json'), 'utf8'));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const v = (f) => `/${f}?v=${createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8)}`;   // 내용이 바뀌면 주소도 바뀐다
export const HK_HEAD = `<link rel="stylesheet" href="${v('hub.css')}"><script src="${v('hub.js')}" defer></script>`;
/** btns: [[주소, 글, 큰 단추?, 더할 속성]] · nums: [[큰 글, 작은 글]] · fig: 오른쪽 칸 HTML */
/** 종이(paper.css)를 싣는 쪽의 머리 — crumb: [[주소, 글]] · acts: 단추 HTML(hkBtn) */
export const PAPER_LINK = `<link rel="stylesheet" href="${v('paper.css')}">`;
export const PAPER_BASE = fs.readFileSync(path.join(ROOT, 'paper.css'), 'utf8');
export const hkBtn = (attrs, t, p) => `<button type="button" class="hk-b${p ? ' p' : ''}" ${attrs}>${t}</button>`;
export const hkDoc = ({ crumb, h1, lead, acts }) => `<header class="hk-doc no-print"><p class="hk-eye">${crumb.map(([u, t]) => `<a href="${u}">${t}</a>`).join(' › ')}</p><h1>${h1}</h1><p class="hk-lead">${lead}</p><div class="hk-act">${acts}</div></header>
`;
export const hkTop = ({ eye = '', h1, n, lead, btns = [], fig = '', nums = [] }) =>
  `<header class="hk-top"${fig ? '' : ' style="grid-template-columns:minmax(0,1fr)"'}><div>${eye ? `<p class="hk-eye">${eye}</p>` : ''}<h1>${h1}${n != null ? ` <small>${n}</small>` : ''}</h1><p class="hk-lead">${lead}</p>` +
  (btns.length ? `<div class="hk-act">${btns.map(([u, t, p, at = '']) => `<a class="hk-b${p ? ' p' : ''}" href="${u}" ${at}>${t}</a>`).join('')}</div>` : '') + `</div>${fig}</header>` +
  (nums.length ? `<ul class="hk-nums">${nums.map(([b, s]) => `<li><b>${b}</b>${s}</li>`).join('')}</ul>` : '');
/** list: [{ s: 작은 안내, q, o: [보기], a: 정답 번째, w: 풀이(한), e: 풀이(영), u: 이어서 풀 곳 }] */
export const hkTry = (title, list) => `<section class="hk-try" translate="no"><p class="hk-try-h"><b>${title}</b><span class="hk-try-n"></span></p><div class="hk-try-b"><p class="hk-try-q">${esc(list[0].q)}</p></div><script type="application/json">${JSON.stringify(list).replace(/</g, '\\u003c')}</script></section>`;
export const hkFig = (names) => `<div class="hk-fig" aria-hidden="true">${names.map((x) => `<img src="/assets/sheets/${x}.jpg" alt="" width="430" height="516">`).join('')}</div>`;
export const hkH = (t, small = '', link = '', id = '') => `<h2 class="hk-h"${id ? ` id="${id}"` : ''}>${t}${small ? ` <small>${small}</small>` : ''}${link}</h2>`;
export const hkSteps = (l) => `<ol class="hk-steps">${l.map(([b, p]) => `<li><b>${b}</b>${p}</li>`).join('')}</ol>`;
/** 종이 카드: [{ u, img, b, s, e, at, t }] — t = 바탕색(1 회청 · 2 연두 · 3 살구, 없으면 모래색). 안 적으면 그림 이름으로: 시험지 1 · 키트 2 · 문법 3 */
const tone = (x) => x.t ?? (/test/.test(x.img) ? 1 : /^kit/.test(x.img) ? 2 : /^gram/.test(x.img) ? 3 : 0);
export const hkPapers = (l) => `<ul class="hk-papers">${l.map((x) => `<li ${x.at || ''}><a class="hk-pp" href="${x.u}"><i class="t${tone(x)}${/-class$/.test(x.img) ? ' sc' : ''}"><img src="/assets/sheets/${x.img}.jpg" alt="" loading="lazy" width="430" height="516"></i><b>${x.b}</b>${x.s ? `<span>${x.s}</span>` : ''}${x.e ? `<em>${x.e}</em>` : ''}</a></li>`).join('')}</ul>`;
export const hkFind = (ko, en) => `<label class="hk-find"><input type="search" placeholder="${esc(ko)}" data-ph-en="${esc(en)}" aria-label="찾기 · Search"><span></span></label>`;
export const HK_NONE = `<p class="hk-none" hidden>${T('맞는 것이 없어요. 다른 말로 찾아보세요.', 'Nothing found. Try another word.')}</p>`;
const bk = (id) => { const b = SHOP.books.find((x) => x.id === id); if (!b || b.status !== 'on' || !b.coverImg) throw new Error('팔고 있는 책이 아니다: ' + id); return b; };
const bu = (id, from) => `/shop/${id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=${from}`;
export const hkBox = (h, body) => `<section class="hk-box"><h3>${h}</h3>${body}</section>`;
export const hkLinks = (l) => `<ul>${l.map(([u, t, s = '', on]) => `<li${on ? ' class="on"' : ''}><a href="${u}"><span>${t}</span>${s ? `<small>${s}</small>` : ''}</a></li>`).join('')}</ul>`;
export const hkBookBox = (id, from) => { const b = bk(id); return hkBox(T('책으로 이어서', 'In a workbook'), `<a class="hk-bk" href="${bu(id, from)}"><img src="${esc(b.coverImg)}" alt="" width="700" height="995" loading="lazy"><span><b>${T(esc(b.title.ko), esc(b.title.en))}</b><small>PDF · <span data-px="${esc(b.price)}">$${esc(b.price)}</span></small></span></a>`); };
export const hkBand = (ids, from, h, p) => `<aside class="hk-band"><div><h2>${h}</h2><p>${p}</p><div class="hk-act"><a class="hk-b" href="/shop/">${T('책 모두 보기', 'See all books')}</a></div></div><div class="hk-band-l">${ids.map((id) => { const b = bk(id); return `<a href="${bu(id, from)}"><img src="${esc(b.coverImg)}" alt="" width="700" height="995" loading="lazy"><b>${T(esc(b.title.ko), esc(b.title.en))}</b><small data-px="${esc(b.price)}">$${esc(b.price)}</small></a>`; }).join('')}</div></aside><script src="/sale.js" defer></script>`;
