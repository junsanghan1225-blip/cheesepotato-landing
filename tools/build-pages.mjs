/* 검색에 걸리는 페이지를 만든다 — 생성물, 손으로 고치지 말 것.
 *
 *   node tools/build-pages.mjs
 *
 * 왜 필요한가. 이 사이트는 화면 전환을 전부 해시(#learn/sentence/23-1)로
 * 한다. 사람에게는 페이지가 여럿이지만 **크롤러에게는 index.html 한 쪽뿐**
 * 이다. 표현 290개, TOPIK 259문항, 코스 110항목을 쌓아 두고도 검색에는 한
 * 글자도 안 걸리고 있었다. 해시 뒤는 서버로 가지도 않으니 구글이 볼 방법이
 * 없다.
 *
 * 그래서 표현마다 진짜 주소를 가진 정적 쪽을 하나씩 뽑는다. 그 쪽으로 들어온
 * 사람을 앱 화면(#learn/sentence/…)으로 보낸다. 검색은 정적 쪽이 받고,
 * 연습은 앱이 맡는 구조다.
 *
 * **CSS 를 쪽마다 박아 넣는다.** 따로 빼면 요청이 하나 더 늘고, 무엇보다
 * tools/stamp.mjs 의 자국 대상이 290개로 불어난다. 쪽 하나가 2KB 남짓이라
 * 박아 넣는 편이 싸고, 검색에서 들어온 첫 화면이 한 번에 그려진다.
 *
 * 글꼴도 vendor/pretendard 를 안 부른다. 검색에서 처음 들어온 사람에게
 * 웹폰트 수백 KB를 물리는 것보다, 기기 글꼴로 즉시 읽히는 편이 낫다.
 */
import { siteHeaderBlock, activeOf } from './lib/site-header.mjs';   // 공통 메뉴줄(docs/plans/web-frame.md)
import { tokensCss } from './lib/tokens.mjs';   // 색 이름 하나(기본 틀 5번)
import { T as TT } from './lib/site-header.mjs';
import { bi, words as BI_WORDS } from './lib/bi.mjs';   // 목록 쪽 화면 말을 두 말로
import { HK_HEAD, hkTop, hkTry, hkFig, hkH, hkSteps, hkFind, HK_NONE, hkBox, hkLinks, hkBookBox, hkBand } from './lib/hub-kit.mjs';   // 목록 쪽 부품(hub.css · hub.js)
import { GRAMMAR_PAIRS } from '../grammar-pairs.js';
import { GRAMMAR_PRACTICE } from '../grammar-usage.js';
import { GRAMMAR_DRILL } from '../grammar-drill.js';
import { GRAMMAR_TOPIK } from '../grammar-topik.js';
import { GRAMMAR_WORDS } from '../grammar-words.js';
import { siteFooterBlock } from './lib/site-footer.mjs';   // 공통 꼬리말(기본 틀 6번)
import { writeFileSync, mkdirSync, rmSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SB_CATS, SB_MORE } from '../sentences.js';
import { COURSES } from '../courses.js';
import { TW_GUIDE, TW_ITEMS, TW_QS } from '../topik-writing.js';
import { BLOG_POSTS } from '../blog.js';
import { blogCover } from './lib/blog-covers.mjs';
import { TOPIK_READING, TOPIK_BLUEPRINT } from '../topik.js';
import { TOPIK2_READING, TOPIK2_BLUEPRINT } from '../topik2.js';
import { TOPIKL_BY_EXAM } from '../topik-listening.js';
import { EPS_ITEMS, EPS_TYPES } from '../eps.js';
import { GLOSSARY } from '../glossary.js';
import { SENSES } from '../glossary-senses.js';
import { EXAMPLES } from '../glossary-examples.js';
import { VOCAB, VOCAB_TOPICS } from '../vocab-topik1.js';
import { VOCAB as VOCAB2 } from '../vocab-topik2.js';   // TOPIK II — 안 그래비티가 채운 B급만(묶음마다 늘어난다)
/* TOPIK II 예문은 vocab-topik2-ex/<n>.js 에 500개씩 따로 있다(tools/build-vocab.mjs) — 쪽을 굽기 전에 제자리에 붙인다. */
for (let k = 0; k * 500 < VOCAB2.length; k++) {
  const { EX } = await import(`../vocab-topik2-ex/${k}.js`);
  EX.forEach((x, j) => { VOCAB2[k * 500 + j].x = x; });
}
import { conjugate, romanize } from './ko-conj.mjs';
import { pron, PRON_RULES } from './ko-pron.mjs';
import { grammarMarkRe } from '../grammar-mark.js';   // 견주기 예문에서 그 표현 부분에 형광 줄(앱 색칠과 같은 규칙)
import { readdirSync as wsDir } from 'node:fs';   // 학습지 틀(build-sheets.mjs)의 자료 목록 — 사이트맵용
import { WS_IDS } from './build-worksheets.mjs';   // 문법 학습지(worksheet/) — 가져오는 것만으로 쪽이 구워진다
const WS_SET = new Set(WS_IDS);
import { readFileSync as readEn } from 'node:fs';
import { createHash } from 'node:crypto';

/* 받침 있으면 「이」, 없으면 「가」(「참기름」가 → 「참기름」이, 2026-11-22). 한글이 아니면 「이/가」 */
const iGa = (w) => { const c = String(w).trim().slice(-1).charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? (c % 28 ? '이' : '가') : '이/가'; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/* 낱말 → 우리 TOPIK 문항에서 쓰인 문장(topik-refs/ ← tools/build-topik-refs.mjs). TOPIK 낱말 쪽에 「TOPIK 문항에서」 칸을 붙여
   노출이 많은 사전 쪽(검색 노출의 대부분)에서 TOPIK 문항 쪽으로 안쪽 링크를 잇는다(운영자 2026-10-11 「TOPIK 쪽 노출 더 늘리자」). */
const REFS = {};
if (existsSync(join(ROOT, 'topik-refs'))) for (const f of readdirSync(join(ROOT, 'topik-refs')).filter((x) => x.endsWith('.js'))) Object.assign(REFS, (await import(`../topik-refs/${f}`)).R);
const SITE = 'https://everykoreans.com';
const OUT = join(ROOT, 'sentence');
const OUT_COURSE = join(ROOT, 'course');
const OUT_LESSON = join(ROOT, 'lesson');
const OUT_BLOG = join(ROOT, 'blog');
const OUT_TW = join(ROOT, 'topik-writing');
const OUT_CMP = join(ROOT, 'compare');
const OUT_TR = join(ROOT, 'topik-reading');
const OUT_TL = join(ROOT, 'topik-listening');
const OUT_EPS = join(ROOT, 'eps-topik');
const OUT_DICT = join(ROOT, 'dictionary');
const OUT_VL = join(ROOT, 'topik1-words');
const OUT_VL2 = join(ROOT, 'topik2-words');   // TOPIK II 주제별 목록 — 묶음이 들어올 때마다 늘어난다
const OUT_EW = join(ROOT, 'korean-word-for');   // 「Korean word for ___」 — 영어로 찾는 쪽(docs/plans/vocab-plan.md 4단계)   // TOPIK I 낱말 목록 쪽(주제별) — docs/plans/vocab-plan.md 3단계

/* 표현 290개의 영어 설명. app.module.js 는 이걸 grammar-en.js 로 읽어 화면에
   쓰는데, **검색에 걸리는 정적 쪽에는 여태 한 줄도 안 실렸다.** 그래서
   「neuni korean grammar」나 「nikka vs aseo」로 찾는 사람에게 우리 쪽은
   영어가 한 글자도 없는 한국어 쪽이었다 — 뜻풀이를 290개 다 옮겨 놓고도.
   여기서 붙인다. 없으면 한국어만 나가고 굽는 일은 그대로 된다. */
let EN_BY_ID = new Map();
try {
  const arr = JSON.parse(readEn(join(ROOT, 'docs/grammar-en.json'), 'utf8'));
  EN_BY_ID = new Map(arr.filter((x) => x?.id).map((x) => [x.id, x]));
} catch { /* 없으면 한국어로 물러선다 */ }

const esc = (s) => String(s ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

/* 검색 결과에 나오는 줄. 너무 길면 구글이 중간을 잘라 말이 끊긴다. */
function clip(s, n = 155) {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : t.slice(0, n - 1).replace(/[ ,.·]+$/, '') + '…';
}

const LV_KO = { beginner: '초급', intermediate: '중급', advanced: '고급' };
const LV_EN = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const tier = (p) => (LV_KO[p.lv] ? p.lv : 'intermediate');   // lv 를 빠뜨렸으면 중급

/* 쪽마다 같은 CSS. 화면 안 본문과 비슷하되, 혼자 서는 쪽이라 훨씬 짧다. */
const CSS = `
/* 색은 사이트(index.html :root)와 같은 값 — 검색으로 들어온 쪽과 사이트가 한 집처럼 보이게(운영자 요청 2026-10-01).
   --brand 는 강조 띠(치즈색), --cta 는 사이트의 주 단추와 같은 짙은 색.
   2026-11-21 기본 틀 5번: 값 · 이름은 tools/lib/tokens.mjs 하나에서(예전 이름 --ink2 · --dim · --card … 은 별칭). --orange 는 사이트 이름과 겹쳐 --orange-mid 로. */
${tokensCss()}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink2);line-height:1.7;
  font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;
  -webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
/* 글꼴은 Pretendard 하나(운영자 2026-12-28 「폰트 더 깔끔하게」 — 앱 화면과 같게) */
h1,h2,h3,.wd-en,.hd-brand,.cta{font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
button,input,select,textarea{font-family:inherit}
h1,h3,.wd-en{color:var(--ink)}
/* 머리띠 — 사이트의 .site-hd 와 같은 모양(로고 · 이름 · 몇 갈래) */
.hd{position:sticky;top:0;z-index:5;background:rgba(242,238,228,.9);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
@media(prefers-color-scheme:dark){.hd{background:rgba(23,19,15,.9)}}
.hd-in{max-width:1200px;margin:0 auto;padding:0 22px;height:64px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.hd-brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:var(--ink);font-weight:700;font-size:16px;letter-spacing:-.03em}
.hd-brand img{width:28px;height:28px;border-radius:7px}
.hd-nav{display:flex;gap:2px}
.hd-nav a{font-size:14px;color:var(--ink2);text-decoration:none;padding:9px 11px;border-radius:8px}
.hd-nav a:hover{background:var(--line2);color:var(--ink)}
.hd-nav a.go{background:var(--cta);color:var(--cta-ink);font-weight:600;margin-left:4px}
@media(max-width:600px){.hd-nav a:not(.go):nth-child(1){display:none}}
.wrap{max-width:720px;margin:0 auto;padding:24px 20px 64px}
a{color:inherit}
.crumb{font-size:13px;color:var(--dim);margin-bottom:18px}
.crumb a{text-decoration:none}.crumb a:hover{text-decoration:underline}
/* 알약 모양 꼬리표는 단추처럼 보여 눌러도 반응이 없다(Clarity 먹통 클릭 15~19%, 운영자 2026-11-06 「너가 잡아」) — 글자 꼬리표로 */
.badge{display:inline-block;font-size:12.5px;font-weight:700;padding:0;margin-right:2px;border:0;border-radius:0;
  background:none;color:var(--dim);letter-spacing:.01em}
h1{font-size:30px;line-height:1.3;margin:12px 0 6px;letter-spacing:-.03em;font-weight:800}
.sub{color:var(--dim);font-size:14px;margin:0 0 18px}
.desc{font-size:17px;margin:0 0 26px}
/* 한국어 뜻풀이 아래 붙는 영어. 한국어가 먼저 읽히도록 한 단계 죽인다. */
.desc.en{font-size:15.5px;color:var(--dim);margin:-18px 0 26px}
.fact i{display:block;font-style:normal;font-size:13.5px;color:var(--dim);margin-top:3px}
h2{font-size:15px;margin:32px 0 10px;color:var(--dim);letter-spacing:.02em}
.facts{border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card)}
/* 이름표를 두 말로 겹쳐 쓰니(「자주 함께 쓰는 말 / Often paired with」)
   좁은 칸에서는 세 줄로 접힌다. 폭이 날 때만 좌우로 세운다. */
.fact{padding:12px 16px;border-top:1px solid var(--line);font-size:15px}
.fact:first-child{border-top:0}
.fact b{display:block;font-weight:600;color:var(--dim);font-size:12.5px;margin-bottom:3px}
@media(min-width:601px){
  .fact{display:grid;grid-template-columns:190px 1fr;gap:14px;align-items:baseline}
  .fact b{margin-bottom:0}
}
.ex{cursor:pointer;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:13px 16px;margin:8px 0;font-size:16px;color:var(--ink)}
.dlg{border:1px solid var(--line);border-radius:8px;padding:14px 16px;background:var(--card)}
.line{display:flex;gap:10px;align-items:flex-start;margin:10px 0}
.line.b{flex-direction:row-reverse}
.who{font-size:22px;line-height:1.3;flex:none}
.tl-who{font-size:12.5px;font-weight:700;color:var(--dim);padding-top:9px;min-width:30px}
.orig{white-space:nowrap}
.bub{cursor:pointer;background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:9px 13px;font-size:15px}
.line.b .bub{background:var(--tint);border-color:var(--line);color:var(--ink)}
.cta{display:block;margin:34px 0 8px;padding:16px 20px;border-radius:8px;background:var(--cta);color:var(--cta-ink);
  text-decoration:none;font-weight:700;text-align:center;font-size:16px}
.cta:hover{opacity:.92}
.cta span{display:block;font-weight:500;font-size:13px;opacity:.75;margin-top:3px;text-decoration:none}
.near{display:flex;gap:10px;margin-top:22px;font-size:14px;flex-wrap:wrap}
.near a{flex:1 1 200px;border:1px solid var(--line);border-radius:8px;padding:11px 14px;text-decoration:none;background:var(--card)}
.near b{display:block;font-size:12px;color:var(--dim);font-weight:600}
.wd-top{display:flex;align-items:center;gap:8px;margin:0 0 14px;text-decoration:none;font-weight:800;font-size:15px;letter-spacing:-.01em}
.wd-top img{width:28px;height:28px;border-radius:50%}
h2 small{font-weight:500;font-size:12.5px;margin-left:4px;opacity:.8}
.ans-box{margin:16px 0 0;border:1px solid var(--line);border-radius:8px;background:var(--card);padding:12px 16px}
.ans-box summary{cursor:pointer;font-weight:700;font-size:15px}
.ans-box summary small{font-weight:500;color:var(--dim);font-size:12.5px;margin-left:4px}
.ans-box[open] summary{margin-bottom:10px}
.ans-right{margin:0 0 8px;font-size:16px;color:var(--ink)}.ans-right b{color:var(--orange-mid);margin-right:6px}
.opts[data-ans] li{cursor:pointer;transition:border-color .15s,background .15s}
.opts[data-ans] li:hover{border-color:var(--brand)}
.opts[data-ans] li.right{border-color:#2f8a5b;background:rgba(47,138,91,.1);font-weight:700;color:var(--ink)}
.opts[data-ans] li.wrong{border-color:#c43d34;background:rgba(196,61,52,.08)}
.opts[data-done] li{cursor:default}
.pick-msg{margin:10px 0 0;font-weight:700;font-size:15.5px}.pick-msg.ok{color:#2f8a5b}.pick-msg.no{color:#c43d34}
.cta.pulse{animation:ctaPulse 1.6s ease 2}
@keyframes ctaPulse{50%{transform:scale(1.02);box-shadow:0 0 0 6px rgba(240,194,75,.35)}}
.lt-next{margin:10px 0 0;text-align:center;font-size:14px}.lt-next a{color:var(--ink2);text-decoration:none}.lt-next b{color:var(--ink);text-decoration:underline}
.wd-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.wd-say,.wd-add{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:14.5px;font-weight:600;padding:10px 16px;border-radius:7px;cursor:pointer;text-decoration:none}
.wd-say{background:var(--soft);border:1px solid var(--line);color:var(--ink)}
.wd-say-i{display:inline-block;width:0;height:0;border-left:8px solid currentColor;border-top:5px solid transparent;border-bottom:5px solid transparent}
.wd-say.on{border-color:var(--brand);background:var(--tint)}
.wd-add{background:var(--cta);color:var(--cta-ink);border:1px solid var(--cta)}
.wd-add span{font-weight:400;opacity:.8}
@media(max-width:600px){.wd-add span{display:none}}
.cat{margin:30px 0 0}
.cat h3{font-size:17px;margin:0 0 4px}
.cat p{margin:0 0 10px;font-size:13px;color:var(--dim)}
.pts{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0;list-style:none}
.pts a{display:inline-block;border:1px solid var(--line);background:var(--card);border-radius:8px;
  padding:6px 13px;font-size:14px;text-decoration:none}
.pts a:hover{border-color:var(--brand)}
.lead{font-size:16px;color:var(--dim);margin:0 0 26px}
/* 모음 쪽(TOPIK 쓰기 · 읽기 · 듣기) — ChatGPT · 검색으로 처음 오는 사람에게(운영자 2026-10-07 「어필 · 정리」):
   무엇을 얻는지 넷 → 큰 단추 둘 → 유형마다 몇 개만 보이고 나머지는 접기 → 함께 쓰면 좋은 것. */
.why{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:0 0 18px;padding:0;list-style:none}
@media(min-width:601px){.why{grid-template-columns:repeat(4,1fr)}}
/* 차례 칸(① ② ③)은 상자가 아니라 위에 줄 하나 — 상자는 단추처럼 보여 눌러 보게 된다 */
.why li{border:0;border-top:2px solid var(--ink);background:none;border-radius:0;padding:10px 4px 6px 0;font-size:13px;color:var(--dim);line-height:1.4}
.why b{display:block;font-size:15px;color:var(--ink);margin-bottom:2px}
.ctas{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 8px}.ctas .cta{flex:1 1 240px;margin:0}
.cta.alt{background:var(--card);color:var(--ink);border:1.5px solid var(--line)}
.hub-note{font-size:12.5px;color:var(--dim);margin:8px 0 0}
.cat{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:16px 16px 14px}
.more{margin-top:10px}.more summary{cursor:pointer;font-size:13.5px;font-weight:700;color:var(--ink2);list-style:none}
.more summary::-webkit-details-marker{display:none}.more[open] summary{margin-bottom:10px}
.lead-box{margin:18px 0;padding:14px 16px;border:1px solid var(--line,#e7e2d9);border-radius:8px;background:var(--tint,#faf6ee)}.lead-box>b{font-size:15px}.lead-box p{margin:4px 0 10px;font-size:13.5px;color:var(--ink2,#555)}.lead-row{display:flex;gap:8px;flex-wrap:wrap}.lead-row input[type=email]{flex:1 1 200px;min-width:0;padding:11px 12px;border:1px solid var(--line,#e7e2d9);border-radius:7px;font:inherit;font-size:15px;background:var(--surface,#fff);color:var(--ink,#1b1b1b)}.lead-go{padding:11px 16px;border:1px solid var(--ink,#1b1b1b);border-radius:8px;background:var(--ink,#1b1b1b);color:var(--bg,#fff);font:inherit;font-size:14.5px;font-weight:800;cursor:pointer}.lead-go:disabled{opacity:.5}.lead-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}.lead-tips{display:flex;gap:8px;align-items:flex-start;margin:10px 0 0;font-size:12.5px;color:var(--dim,#777);cursor:pointer}.lead-tips input{margin-top:2px}.lead-msg{min-height:1.2em;margin:8px 0 0!important}.lead-msg.ok{color:#1b7a3a}.lead-msg.bad{color:#b3261e}.lead-dl{display:inline-block;margin-top:6px;font-size:14px;font-weight:700;color:var(--ink,#1b1b1b)}
.bkbox{display:flex;gap:14px;align-items:center;margin:28px 0 8px;padding:16px 18px;border:1px solid var(--line,#e7e2d9);border-radius:8px;background:var(--card,#fff);text-decoration:none;color:var(--ink,#222)}
.bkbox:hover{border-color:var(--ink,#222)}.bkbox .bk-i{font-size:34px;line-height:1}.bkbox b{display:block;font-size:15.5px}.bkbox small{display:block;color:var(--dim,#777);font-size:13px;line-height:1.6;margin-top:3px}.bkbox em{font-style:normal;font-weight:700;font-size:13px;margin-top:6px;display:block;color:var(--ink,#222)}
.next{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:14px 0 0}
@media(min-width:601px){.next{grid-template-columns:repeat(3,1fr)}}
.next a{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:12px;text-decoration:none;font-size:13px;color:var(--dim);line-height:1.4}
.next a b{display:block;font-size:15px;color:var(--ink)}
.next a:hover{border-color:var(--brand)}
/* TOPIK 읽기·듣기 문항 — 보기 넷과 정답. */
.opts{list-style:none;padding:0;margin:14px 0;display:flex;flex-direction:column;gap:8px}
.opts li{border:1px solid var(--line);border-radius:8px;padding:11px 15px;background:var(--card);
  display:flex;gap:10px;align-items:baseline;font-size:15.5px}
.opts li.right{border-color:var(--brand);background:var(--tint);font-weight:700}
.opts .onum{flex:none;color:var(--dim);font-weight:700}
`.trim();

/* 화면 틀 A(운영자 2026-12-13 「A」 — docs/plans/web-frame.md) 를 남은 만든 쪽에 같은 값으로(웹 정리 2, 2026-12-15).
   쪽 제목 PC 44 · 태블릿 36 · 폰 30 · 굵기 800 · 잉크 / PC 글 시작선 80(= 1200 - 좌우 40, 메뉴줄 로고와 같은 줄) /
   보조 단추 「깃허브식」(옅은 잉크 면 + 옅은 테두리 — DX_CSS .dx-s · app-views.css --btn2-* 와 같은 값, 운영자 2026-12-14). */
const FRAME_H1 = (sel = 'h1') => `${sel}{font-size:44px;line-height:1.15;letter-spacing:-.02em;font-weight:800;color:var(--ink)}` +
  `@media(max-width:900px){${sel}{font-size:36px}}@media(max-width:600px){${sel}{font-size:30px}}`;
const FRAME_WIDE = '@media(min-width:601px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}';
/* 목록 쪽은 모두 같은 틀: 넓은 폭 · 제목 44/36/30 · 제목 옆 작은 개수 · 소개 글 폭 720(2026-12-28) */
const KEEP = new Set(['/sentence/']);
const HUB_FRAME = FRAME_WIDE + FRAME_H1('.wrap h1') + '.wrap h1 small{font-size:20px;font-weight:600;color:var(--dim);margin-left:8px;letter-spacing:0;font-variant-numeric:tabular-nums}.wrap .lead{max-width:720px}.wrap .lead,.wrap li,.wrap p,.wrap small{word-break:keep-all;overflow-wrap:anywhere}.wrap>.cta{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;margin:18px 0 8px;font-size:15.5px}';
const FRAME_BTN = 'display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:8px;box-shadow:none;box-sizing:border-box';
const FRAME_BTN2 = 'border:1px solid rgba(var(--ink-rgb),.14);background:rgba(var(--ink-rgb),.06);color:var(--ink);font-weight:600';

/* 쪽 하나를 조립한다. head 는 어느 쪽이나 같은 모양이라 여기 모아 둔다. */
/* schema.org 자료. 사람에게는 안 보이고 기계가 읽는다.
   AI 답변 엔진과 검색이 「이 쪽이 무엇에 대한 것인가」를 가장 곧바로 아는
   길이라, 글을 아무리 잘 써 두어도 이게 없으면 문단을 짐작해서 읽는다.
   없는 말을 지어 넣지 않는다 — 틀린 표시는 없느니만 못하다. */
const ld = (obj) => obj
  ? `\n<script type="application/ld+json">${JSON.stringify(obj)
      .replaceAll('<', '\\u003c')}</script>`
  : '';

/* 빵부스러기. 쪽 하나가 사이트 어디에 붙어 있는지 알려 준다.

   **마지막을 뺀 모든 자리에는 주소가 있어야 한다.** 구글은 마지막 자리
   (지금 보고 있는 쪽)에만 item 을 빼도 된다고 하고, 가운데가 비면
   Search Console 이 Missing field "item" 으로 잡는다. 실제로 그렇게
   290쪽이 잡혔다 — 갈래 이름을 넣어 두고 주소를 안 준 탓이다.

   눈으로는 안 보이는 실수라(사람에게는 아무 일도 안 일어난다) 여기서
   멈춘다. 조용히 넘어가면 몇 달 뒤에 메일로 알게 된다. */
const crumbLd = (parts) => {
  parts.forEach(([name, loc], i) => {
    if (!loc && i < parts.length - 1) {
      throw new Error(
        `빵부스러기가 잘못됐다: 「${name}」(${i + 1}번째/${parts.length})에 주소가 없다.\n` +
        '  마지막 자리만 주소를 뺄 수 있다. 갈 곳이 없는 자리라면 아예 넣지 마라.');
    }
  });
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: parts.map(([name, loc], i) => ({
      '@type': 'ListItem', position: i + 1, name,
      ...(loc ? { item: SITE + loc } : {}),
    })),
  };
};

/* 쪽의 말. 여태 전부 한국어(ko)였다 — 화면에서 말을 가르고 주소는 하나뿐
   이라 그랬다. 블로그에 영어로 쓴 글이 생기면서 처음으로 갈렸다.

   **lang 을 안 갈면 영어 글을 한국어 쪽이라고 말하는 셈이다.** 구글은
   그 쪽을 영어 검색 결과에 잘 안 올리고, 화면 낭독기는 영어 문장을
   한국어 발음으로 읽는다. */
/* 정적 쪽의 손에 잡히는 것(page.js — 🔊 · 보기 누르면 채점). 내용이 바뀌면 주소도 바뀌게 자국을 붙인다. */
const QNA_JS = `/blog-qna.js?v=${createHash('sha1').update(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'blog-qna.js'))).digest('hex').slice(0, 8)}`;
const PAGE_JS = `/page.js?v=${createHash('sha1').update(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'page.js'))).digest('hex').slice(0, 8)}`;
const SUB_JS = `/subscribe.js?v=${createHash('sha1').update(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'subscribe.js'))).digest('hex').slice(0, 8)}`;
/* 다음 한 걸음 — 검색으로 들어온 사람에게 권하는 것은 하나만: 2분 레벨 테스트(사이트 #leveltest 가 연다) */
const LT_LINK = '<p class="lt-next"><a href="/#leveltest">내 한국어 수준이 궁금하다면 → <b>2분 레벨 테스트</b></a></p>';
/* 낱말 소리 — 녹음 파일(assets/audio/dict/<낱말>.mp3)이 있으면 그것, 없으면 page.js 가 기기 목소리로 */
const DICT_AUDIO = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'audio', 'dict');
const sayBtn = (head) => {
  const has = existsSync(join(DICT_AUDIO, `${head}.mp3`));
  return `<button type="button" class="wd-say" data-say="${esc(head)}"${has ? ` data-src="/assets/audio/dict/${encodeURIComponent(head)}.mp3"` : ''} aria-label="발음 듣기 · Listen"><i class="wd-say-i" aria-hidden="true"></i><span>발음 듣기</span></button>`;
};
/* 모든 정적 쪽에 같은 머리 — 로고 줄(어느 사이트 쪽인지 바로 보이게, 운영자 요청 2026-10-01) · 「한국어 · English」 제목은
   영어를 작게(낱말 쪽과 같은 모양). 쪽마다 따로 손대지 않고 여기 한 곳에서 맞춘다. */
function tidy(body) {
  return body.replace(/<a class="wd-top"[^>]*>.*?<\/a>\n?/g, '')
    .replace(/<h2>([^<]*?) · ([A-Z][^<]*)<\/h2>/g, '<h2>$1 <small>$2</small></h2>');
}
const HEADER = (en, url) => siteHeaderBlock({ lang: en ? 'en' : 'ko', active: activeOf(url) });   // 공통 메뉴줄(tools/lib/site-header.mjs)
/* 구글에만 빼는 쪽(2026-12-31): 사전 · 영어로 찾기의 낱말 쪽. 구글에 내는 주소의 76% 가 이 비슷한 쪽들이라
   11월 핵심 업데이트 때 사이트 전체(문법 · 블로그 · 쓰기까지)가 색인에서 빠진 것으로 본다(추정, docs/todo.md).
   Bing · ChatGPT 에서는 계속 찾아오므로 robots 가 아니라 googlebot 에만 적는다. 목록 쪽은 남긴다.
   사이트맵에는 둔다 — 구글이 다시 읽어야 이 표시를 보고, Bing 도 그 목록을 쓴다. 되돌리려면 이 줄만 지우고 다시 만든다. */
const GOOGLE_OFF = /^\/(dictionary|korean-word-for)\/.+\.html$/;
function page({ url, title, desc, body, kind = 'article', jsonld, extraCss = '', extraHead = '', lang = 'ko', canon = url }) {
  const en = lang === 'en';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${canon}">
<!-- 방문 분석 — 첫 쪽(index.html)과 같은 GTM(GA4) · Clarity. 검색으로 들어오는 사람은 거의
     다 이 쪽들로 온다 — 여기 없으면 「어느 글에서 와서 무엇을 했나」가 통째로 빠진다.
     이 쪽들은 CSP 가 없어서 index.html 처럼 호스트를 따로 열 필요가 없다. -->
<script src="/gtm.js" async></script>
<script src="/analytics.js" defer></script>
<meta property="og:type" content="${kind}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:site_name" content="치즈감자">
<meta property="og:locale" content="${({ en: 'en_US', vi: 'vi_VN', ja: 'ja_JP' })[lang] || 'ko_KR'}">
<meta property="og:locale:alternate" content="${lang === 'ko' ? 'en_US' : 'ko_KR'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE}/og-image.jpg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="stylesheet" href="/vendor/pretendard.css">
<script src="${PAGE_JS}" defer></script>${body.includes('data-lead=') ? `<script src="${SUB_JS}" defer></script>` : ''}${/class="hk-/.test(body) ? HK_HEAD : ''}${extraHead}${GOOGLE_OFF.test(url) ? '\n<meta name="googlebot" content="noindex,follow">' : ''}${[].concat(jsonld ?? []).map(ld).join('')}
<style>${CSS}${extraCss}${kind === 'website' ? HUB_FRAME : ''}</style>
</head>
<body>
${HEADER(en || lang === 'vi' || lang === 'ja', url)}
<div class="wrap">
${KEEP.has(url) ? tidy(body) : bi(tidy(body).replaceAll('<a href="/">치즈감자</a>', `<a href="/">${TT('치즈감자', 'CheesePotato')}</a>`), kind !== 'website' && (/^\/(dictionary|topik[12]-words|korean-word-for)\//.test(url) ? 'word' : true))}
</div>
${siteFooterBlock({ mode: en || lang === 'vi' || lang === 'ja' ? 'en' : 'ko' })}
</body>
</html>
`;
}

/* ── 표현 한 쪽 ─────────────────────────────────────────────── */
function pointPage(cat, p, prev, next) {
  const more = SB_MORE[p.id] || ['', '', '', ''];
  const lv = tier(p);
  /* 제목을 두 말로 쓰되 **한국어를 앞에** 둔다. Search Console(2026-09)을 보면 이 쪽들로
     들어오는 검색어는 거의 한국어였다 — 「기로서니」 7.7위 · 「ㄴ에」 5.6위 · 「서술체」 7.2위,
     그리고 「아무거나 뜻」 · 「기 나름이다 grammar」처럼 「뜻」 · 「grammar」를 붙여 친다.
     그런데 결과에 보이는 제목·설명이 영어뿐이라 1쪽에 있으면서도 CTR 이 0~2% 였다.
     「뜻 · 예문 · 문법」은 사람들이 실제로 붙여 치는 말이라 결과에서 굵게 걸린다.
     뒤의 「Korean grammar」는 영어로 찾는 학습자 몫으로 남긴다. */
  const title = `${p.name} 뜻과 예문 · 문법 정리 — Korean grammar | CheesePotato`;
  /* 설명도 한국어 뜻풀이를 앞에, 영어를 뒤에. 영어로 찾은 사람도 뒤쪽에서 읽을 것이 있다. */
  const en = EN_BY_ID.get(p.id);
  const desc = clip(`${p.name} 뜻: ${p.desc} 예문과 대화로 익혀요.` + (en?.desc ? ` ${en.desc}` : ''), 160);

  /* **한국어 칸에 영어가 이미 섞여 있는 것이 290개 중 112개다.**
     README 는 「영어는 sentences.js 에 섞지 않고 docs/grammar-en.json 에
     따로 둔다」고 하는데, 「주의할 점」에는 옛날에 옮긴 영어가 한국어 뒤에
     그대로 붙어 있다. 그 자리에 영어를 또 붙이면 같은 말이 두 번 나온다.
     자료를 고치는 것이 옳지만 섞인 글을 갈라내는 일은 따로 할 일이라,
     여기서는 **이미 영어가 있으면 더 붙이지 않는다.** */
  const hasEn = (v) => /[A-Za-z]{4,}/.test(String(v ?? ''));
  const addEn = (koVal, enVal) => (enVal && !hasEn(koVal) ? enVal : null);

  /* 칸마다 한국어 아래 영어를 붙인다. lang 을 적어 둬야 기계가 두 말이
     섞인 쪽인 줄 안다 — 쪽 전체는 lang="ko" 다. */
  const facts = [
    ['형태 / Form', more[0], addEn(more[0], en?.form)],
    ['자주 함께 쓰는 말 / Often paired with', more[1], null],
    ['주의할 점 / Watch out', more[2], addEn(more[2], en?.care)],
  ].filter(([, v]) => v);

  /* 문법 한 쪽 = 낱말 쪽과 같은 사전식(운영자 2026-11-22 시안 「①새 시안」): 머리(급수 · 갈래 · 표현 · 단추 둘) → 바로가기 →
     이름표 줄(뜻 · 꼴과 주의 · 예문 · 대화, 문장마다 듣기) → 앞/다음. PC 곁칸: 같은 갈래 표현 · 더 하기 · (초급만) 책.
     걷은 것: 이모지(🤔 · 🧀 · 🥔) · 검정 큰 단추 둘 · 이메일 칸 */
  const dlg = (p.dlg || []).map((line) => {
    /* 자료에는 A/B — 화면에는 치즈 · 감자(앱 화면과 같은 이름) */
    const m = /^([AB]):\s*(.+)$/.exec(line);
    return [m ? m[1] : 'A', m ? m[2] : line];
  });
  const exs = [p.ex, more[3]].filter(Boolean);
  const cmpHref = cat.points.length >= 2 ? `/compare/${esc(cat.id)}.html` : '';
  const ws = WS_SET.has(p.id) ? `/worksheet/${esc(p.id)}.html` : '';
  const app = `/#learn/sentence/${esc(p.id)}`;
  const factHtml = facts.length ? '<dl class="g-facts">' + facts.map(([k, v, e]) =>
    `<dt>${esc(k.split(' / ')[0].replace('형태', '꼴').replace('자주 함께 쓰는 말', '함께 쓰는 말'))}</dt><dd><p class="g-v${/주의/.test(k) ? ' g-c' : ''}">${esc(v)}</p>${e ? `<p class="g-e" lang="en">${esc(e)}</p>` : ''}</dd>`).join('') + '</dl>' : '';
  const dlgHtml = dlg.length ? '<ul class="g-dlg">' + dlg.map(([w, t]) => `<li><b>${w === 'A' ? TT('치즈', 'Cheese') : TT('감자', 'Potato')}</b><p class="dx-xs">${dxPlay(t)}<span class="ex">${esc(t)}</span></p></li>`).join('') + '</ul>' : '';
  /* 채우는 것(2026-12-28, Bunpro 문법 쪽 참고): 꼴 · 정보 칸을 맨 위에, 바꾸기 표, 옮김이 있는 예문, 바로 한 문제, TOPIK 문장, 같이 쓰는 낱말 — 모두 검토 끝난 자료 */
  let gre = null; try { gre = grammarMarkRe(p.name); } catch (e) { gre = null; }
  const mk = (t) => { if (!gre) return esc(t); const g = new RegExp(gre.source, gre.flags.replace('g', '')), m = g.exec(t); return m && m[0] ? `${esc(t.slice(0, m.index))}<mark>${esc(m[0])}</mark>${esc(t.slice(m.index + m[0].length))}` : esc(t); };
  const lis = (l) => '<ul class="dx-ex">' + l.map(([k, e]) => `<li><p class="dx-xs">${dxPlay(k)}<span class="ex">${mk(k)}</span></p>${e ? `<i lang="en">${esc(e)}</i>` : ''}</li>`).join('') + '</ul>';
  const prac = (GRAMMAR_PRACTICE[p.id] || []).filter((x) => x[1]);
  const drill = GRAMMAR_DRILL[p.id];
  const drillHtml = drill?.x?.length ? `<table class="hk-t g-dr"><tbody>${drill.x.slice(0, 6).map(([a, b]) => `<tr><td>${esc(a)}</td><td>→</td><td><b>${esc(b)}</b></td></tr>`).join('')}</tbody></table>` : '';
  const tpk = (GRAMMAR_TOPIK[p.id] || []).slice(0, 3);
  const gw = (GRAMMAR_WORDS[p.id] || []).slice(0, 6);
  const tryL = prac.length >= 7 ? [0, 1, 2, 3].filter((i) => prac[i * 1 + 3]).map((i) => { const o = [0, 1, 2, 3].map((k) => prac[(i + k * 2) % prac.length][1]), right = i % 4; const m = o.splice(0, 1)[0]; o.splice(right, 0, m); return new Set(o).size === 4 ? { q: prac[i][0], o, a: right, w: `${prac[i][0]} → ${prac[i][1]}`, e: `${prac[i][0]} → ${prac[i][1]}`, u: app } : null; }).filter(Boolean) : [];
  const pr = GRAMMAR_PAIRS.filter((x) => x.a === p.id || x.b === p.id);
  const tabs = [['g-mean', '뜻'], factHtml && ['g-form', '꼴 · 주의'], ['g-exs', `예문 ${exs.length + Math.min(6, prac.length)}`], tryL.length && ['g-try', '한 문제'], pr.length && ['g-pair', '헷갈리는 문법'], dlgHtml && ['g-dlg', '대화'], tpk.length && ['g-tpk', 'TOPIK 문장']].filter(Boolean);
  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/sentence/">문법 표현</a> › ${esc(cat.ko)}</nav>`,
    '<header class="dx-head g-hd">' +
      `<nav class="g-pn" aria-label="앞 · 다음">${prev ? `<a href="/sentence/${esc(prev.id)}.html" title="${esc(prev.name)}" aria-label="앞 표현 ${esc(prev.name)}">←</a>` : ''}${next ? `<a href="/sentence/${esc(next.id)}.html" title="${esc(next.name)}" aria-label="다음 표현 ${esc(next.name)}">→</a>` : ''}</nav>` +
      `<p class="dx-meta"><b>${LV_KO[lv]} · ${LV_EN[lv]}</b> · ${cmpHref ? `<a href="${cmpHref}">${esc(cat.ko)}</a>` : esc(cat.ko)}</p>` +
      `<h1>${esc(p.name)}</h1><p class="g-cat" lang="en">${esc(cat.en)}</p>` +
      `<div class="dx-act"><a class="dx-p" href="${app}">이 표현으로 문장 만들기</a>${ws ? `<a class="dx-s" href="${ws}">인쇄용 학습지 · 정답</a>` : ''}</div>` +
    '</header>',
    `<nav class="dx-tabs" aria-label="바로가기">${tabs.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('')}</nav>`,
    dxRow('뜻 <small>Meaning</small>', `<p class="g-mean">${esc(p.desc)}</p>` + (addEn(p.desc, en?.desc) ? `<p class="g-en" lang="en">${esc(en.desc)}</p>` : ''), 'g-mean'),
    dxRow('꼴 · 주의 <small>Form</small>', factHtml, 'g-form'),
    drillHtml ? dxRow(TT('바꾸기', 'Conjugation'), drillHtml, 'g-drl') : '',
    dxRow('예문 <small>Examples</small>', lis([...exs.map((t) => [t, '']), ...(prac.length >= 16 ? prac.slice(10, 16) : prac.slice(-6))]), 'g-exs'),
    tryL.length ? `<div id="g-try" class="g-tryw">${hkTry(TT('무슨 뜻일까요?', 'What does it mean?'), tryL)}</div>` : '',
    pr.length ? dxRow('헷갈리는 문법 <small>Easily confused</small>', pr.map((x) => { const o = x.a === p.id ? x.b : x.a; return `<div class="g-pr"><b><a href="/sentence/${esc(o)}.html">${esc(x.title.ko)}</a></b><p>${TT(esc(x.gist.ko), esc(x.gist.en))}</p><ul>${x.diff.slice(0, 2).map((d) => `<li>${TT(esc(d.ko), esc(d.en))}</li>`).join('')}</ul></div>`; }).join(''), 'g-pair') : '',
    dxRow('대화 <small>Dialogue</small>', dlgHtml, 'g-dlg'),
    tpk.length ? dxRow(TT('TOPIK 문장', 'TOPIK style'), lis(tpk) + `<p class="note">${TT('TOPIK 읽기 문체로 새로 쓴 문장이에요. 기출이 아니에요.', 'Newly written in the style of TOPIK reading. Not from past papers.')}</p>`, 'g-tpk') : '',
    gw.length ? dxRow('같이 쓰는 낱말 <small>Words</small>', `<ul class="hk-cards two">${gw.map(([w, x, e, u]) => `<li><a class="hk-c" href="${esc(u || dictHref(w))}"><b>${esc(w)}</b><span lang="en">${esc(e)}</span><span class="x">${esc(x)}</span></a></li>`).join('')}</ul>`, 'g-wd') : '',
    (prev || next) ? '<div class="near">' +
      (prev ? `<a href="/sentence/${esc(prev.id)}.html"><b>← 앞 표현</b>${esc(prev.name)}</a>` : '<span></span>') +
      (next ? `<a href="/sentence/${esc(next.id)}.html"><b>다음 표현 →</b>${esc(next.name)}</a>` : '') +
      '</div>' : '',
  ].filter(Boolean).join('\n');
  const side = [
    cat.points.length >= 2 ? `<section><h3>${esc(cat.ko)} 표현 ${cat.points.length}가지</h3><ol>` +
      cat.points.map((q) => q.id === p.id ? `<li><b>${esc(q.name)}</b></li>` : `<li><a href="/sentence/${esc(q.id)}.html">${esc(q.name)}</a></li>`).join('') + '</ol>' +
      `<p class="dx-all"><a href="${cmpHref}">한 쪽에서 견주어 보기 →</a></p></section>` : '',
    '<section><h3>이 표현으로 더 하기</h3><ol>' +
      `<li><a href="${app}">문장 만들어 보기</a></li>` +
      (ws ? `<li><a href="${ws}">인쇄용 학습지 · 정답</a></li>` : '') +
      '<li><a href="/topik-writing/?utm_source=grammar">TOPIK 쓰기 연습 · AI 채점</a></li>' +
      '<li><a href="/?lt=1&amp;utm_source=grammar">내 한국어 레벨 재기 · 3분</a></li></ol></section>',
    /* 초급 책 두 권은 초급 표현 쪽에만 — 고급 「-느니」 쪽에 첫걸음 워크북을 권하던 것(2026-11-22) */
    lv === 'beginner' ? dxBook('particles-workbook', 'sentence') : '',
  ].filter(Boolean).join('');
  const body = `<div class="dx-lay"><article class="dx">${main}</article><aside class="dx-side">${side}</aside></div>`;

  /* 문법 표현은 낱말이 아니라 **뜻이 정해진 용어**다. DefinedTerm 이
     그 자리에 가장 정확하다 — Article 로 두면 기계가 이것을 글 한 편으로
     보고 무엇을 설명하는 쪽인지는 못 읽는다. */
  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTerm',
      '@id': `${SITE}/sentence/${p.id}.html`,
      name: p.name,
      /* description 은 하나만 받는다. 한국어를 두고, 영어는 별칭 자리에
         함께 적어 둔다 — 두 말로 찾는 쪽이라는 것을 기계에 알린다. */
      description: p.desc,
      inLanguage: en?.desc ? ['ko', 'en'] : 'ko',
      termCode: p.id,
      inDefinedTermSet: {
        '@type': 'DefinedTermSet',
        '@id': `${SITE}/sentence/`,
        name: '한국어 문법 표현 · Korean grammar points',
      },
      ...(more[0] ? { alternateName: more[0] } : {}),
      ...(en?.desc ? { disambiguatingDescription: en.desc } : {}),
    },
    /* 갈래 쪽은 /compare/ 에 있다. 다만 표현이 하나뿐인 갈래는 견줄 것이
       없어 안 만드므로(아래 생성 고리의 조건과 같아야 한다), 그럴 때는
       갈래 자리를 아예 뺀다. 없는 주소를 적어 두면 크롤러가 404 를 받고,
       주소 없이 이름만 두면 구글이 Missing field "item" 으로 잡는다. */
    crumbLd([['치즈감자', '/'], ['문법 표현', '/sentence/'],
             ...(cat.points.length >= 2 ? [[cat.ko, `/compare/${cat.id}.html`]] : []),
             [p.name, null]]),
  ];
  return page({ url: `/sentence/${p.id}.html`, title, desc, body, jsonld, extraCss: DX_CSS + GR_CSS });
}
/* 문법 한 쪽 — 사전식(DX_CSS) 위에 문법만의 칸 */
const GR_CSS = [
  '.g-cat{margin:0;font-size:14px;color:var(--dim)}',
  '.g-mean{margin:0;font-size:18px;font-weight:600;line-height:1.6}.g-en{margin:6px 0 0;font-size:15px;color:var(--dim)}',
  '.g-facts{display:grid;grid-template-columns:110px minmax(0,1fr);gap:12px 16px;margin:0}.g-facts dt{font-size:13px;color:var(--dim);padding-top:3px}.g-facts dd{margin:0;min-width:0}',
  '.g-v{margin:0;font-size:16.5px;font-weight:600}.g-v.g-c{font-weight:400;font-size:15.5px;line-height:1.6}.g-e{margin:3px 0 0;font-size:14px;color:var(--dim)}',
  '.g-dlg{margin:0;padding:0;list-style:none}.g-dlg li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;align-items:start;margin:0 0 12px}.g-dlg li:last-child{margin:0}',
  '.g-dlg b{font-size:12.5px;color:var(--dim);padding-top:5px}',
  '.dx-side ol b{font-weight:800}',
  '.g-hd{position:relative}.g-pn{position:absolute;right:0;top:0;display:flex;gap:8px}.g-pn a{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);text-decoration:none;font-size:18px}.g-pn a:hover{border-color:var(--ink)}.g-hd .dx-meta{padding-right:110px}',
  '.dx mark{background:none;color:inherit;font-weight:700;box-shadow:inset 0 -.5em 0 rgba(240,194,75,.45)}.g-dr td{padding:8px 0;border:0;border-bottom:1px solid var(--line)}.g-dr td:nth-child(2){width:50px;color:var(--dim)}.g-dr td:first-child{width:38%}',
  '.g-tryw{padding:22px 0;border-bottom:1px solid var(--line)}.g-pr+.g-pr{margin-top:18px}.g-pr p{margin:4px 0;font-size:15.5px}.g-pr ul{margin:4px 0 0;padding-left:18px;font-size:14.5px;line-height:1.65;color:var(--ink-2)}.g-pr a{color:var(--ink)}',
  '@media(max-width:600px){.g-facts{grid-template-columns:minmax(0,1fr);gap:2px}.g-facts dd{margin-bottom:10px}}',
].join('');

const GL_CSS = [
  '@media(min-width:901px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}',
  '.gl-j{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:18px 0 10px}',
  '.gl-j a{padding:8px 14px;border:1px solid var(--ink);border-radius:5px;color:var(--ink);text-decoration:none;font-weight:700;font-size:14.5px}',
  '.gl-j a.gl-app{border:0;padding:8px 4px;margin-left:auto;color:var(--dim);font-weight:600}',
  '.gl-lv>summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:baseline;padding:16px 2px;border-bottom:2px solid var(--ink);font-size:22px;font-weight:800}',
  '.gl-lv>summary::-webkit-details-marker{display:none}.gl-lv>summary small{font-size:14px;color:var(--dim);font-weight:600;margin-left:8px}',
  ".gl-lv>summary::after{content:'+';font-weight:600}.gl-lv[open]>summary::after{content:'−'}",
  '.gl-lv{margin-bottom:6px}.gl-r{scroll-margin-top:130px}',
  '.gl-r{display:grid;grid-template-columns:220px minmax(0,1fr);gap:4px 28px;padding:14px 0;border-bottom:1px solid var(--line)}',
  '.gl-r h3{margin:0;font-size:15.5px}.gl-r h3 small{display:block;font-weight:500;font-size:12.5px;color:var(--dim)}',
  '.gl-r ul{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px 22px}',
  '.gl-r a{color:var(--ink);text-decoration:none;font-size:15px;border-bottom:1px solid var(--line)}.gl-r a:hover{border-color:var(--ink)}',
  '@media(max-width:600px){.gl-r{grid-template-columns:minmax(0,1fr)}.gl-j a.gl-app{margin-left:0}}',
].join('');

/* 뜻 첫 문장만 — 목록 카드에 두 말로 */
const G1 = (p) => { const k = String(p.desc || '').split(/(?<=[.。])\s/)[0].replace(/\.$/, ''), e = String(EN_BY_ID.get(p.id)?.desc || '').replace(/<[^>]+>/g, '').split(/\.(?:\s|$)/)[0]; return e ? TT(esc(k), esc(e)) : esc(k); };
const gSearch = (p, c) => esc([p.name, p.name.replace(/[^가-힣]/g, ''), p.desc, EN_BY_ID.get(p.id)?.desc, c.ko, c.en].join(' ').toLowerCase());
/* 헷갈리는 문법 두 개 중 고르기(grammar-pairs.js — 검토 끝난 문항) */
const pairQs = (l) => l.flatMap((x) => x.quiz.slice(0, 2).map((q, i) => { const wrong = x.quiz.find((y) => y.ans !== q.ans); return { x, q, i, wrong }; }))
  .map(({ x, q }) => { const [A, B] = [x.a, x.b].map((id) => POINT_NAME.get(id)); return { s: `${x.title.ko}`, q: q.q.replace(/_{2,}/, q.ok).replace(/\s*\([^)]*다\)\s*$/, ''), o: [A, B], a: q.ans === 'a' ? 0 : 1, w: q.why, u: `/sentence/${x[q.ans]}.html` }; }).filter((q) => q.o[0] && q.o[1]);
const FLAT = SB_CATS.flatMap((c) => c.points);
const POINT_NAME = new Map(SB_CATS.flatMap((c) => c.points).map((p) => [p.id, p.name]));
/* ── 전체 목록 한 쪽 ────────────────────────────────────────────
   낱쪽 290개만 두면 서로 이어지지 않아 크롤러가 몇 쪽 보다 만다. 전부를
   한 번에 거는 쪽이 하나 있어야 290쪽이 다 발견된다. */
function hubPage(cats, total) {
  const order = ['beginner', 'intermediate', 'advanced'];
  const sections = order.map((lv) => {
    const inLv = cats
      .map((c) => ({ cat: c, points: c.points.filter((p) => tier(p) === lv) }))
      .filter((x) => x.points.length);
    if (!inLv.length) return '';
    const n = inLv.reduce((a, x) => a + x.points.length, 0);
    /* 문법 첫 쪽 시안 A(운영자 2026-11-22 「②A」): 급마다 접기(초급만 펼침) · 갈래 이름 왼쪽 · 표현은 글자 목록(알약 · 이모지 없음) */
    return `<details class="gl-lv" data-g${lv === 'beginner' ? ' open' : ''}><summary><span>${LV_KO[lv]} · ${LV_EN[lv]}<small>${n}개</small></span></summary>` +
      inLv.map(({ cat, points }, i) =>
        `<div class="hk-row" data-g${i ? '' : ` id="${lv}"`}><h3>${esc(cat.ko)}<small lang="en">${esc(cat.en)}</small></h3><ul class="hk-cards">` +
        points.map((p) => `<li data-s="${gSearch(p, cat)}"><a class="hk-c" href="/sentence/${esc(p.id)}.html"><b>${esc(p.name)}</b><span>${G1(p)}</span></a></li>`).join('') +
        '</ul></div>').join('\n') + '</details>';
  }).filter(Boolean).join('\n');

  const body = [
    `<nav class="crumb"><a href="/">${TT('치즈감자', 'CheesePotato')}</a> › ${TT('문법 표현', 'Grammar')}</nav>`,
    /* 문법 목록은 한 · 영을 같이 보이는 예전 모양 그대로 둔다(운영자 2026-12-28 「문법 목록 전 상태 유지」) — page() 의 KEEP 도 같이 */
    hkTop({ h1: TT(`한국어 문법 표현 ${total}개`, `${total} Korean grammar points`),
      lead: `초급부터 고급까지, 표현마다 뜻풀이 · 형태 · 주의할 점 · 예문과 대화문을 붙였습니다.<br><span lang="en">${total} Korean grammar points from beginner to advanced, each with meaning, form, examples and a short dialogue.</span>`,
      btns: [['/#learn/sentence', TT('예문 만들기', 'Build sentences'), 1], ['/compare/', TT('비슷한 문법 비교', 'Compare similar grammar')], ['/worksheet/', TT('인쇄용 학습지', 'Printable worksheets')]],
      fig: hkTry(TT('이 문장에 쓴 문법은?', 'Which grammar is used here?'), pairQs(GRAMMAR_PAIRS.slice(0, 12))) }),
    hkFind('문법 · 뜻으로 찾기 (예: 려고, 이유, because)', 'Search by form or meaning (e.g. 려고, because)'),
    `<nav class="hk-tabs" aria-label="급 바로가기">${order.map((lv) => { const n = cats.reduce((a, c) => a + c.points.filter((p) => tier(p) === lv).length, 0); return n ? `<a href="#${lv}">${LV_KO[lv]} · ${LV_EN[lv]} <small>${n}</small></a>` : ''; }).join('')}</nav>`,
    HK_NONE,
    sections,
    hkBand(['particles-workbook', 'first-steps-workbook'], 'sentence_hub', TT('초급 문법을 책으로', 'Beginner grammar on paper'), TT('조사 워크북은 조사 하나를 한 단원씩, 첫걸음 워크북은 한글부터 첫 문장까지 차례대로 써요. 정답이 들어 있어요.', 'The particles workbook takes one particle per unit. The first steps workbook goes from Hangul to your first sentences. Answers included.')),
  ].join('\n');

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      '@id': `${SITE}/sentence/`,
      name: `한국어 문법 표현 ${total}개`,
      inLanguage: 'ko',
      hasDefinedTerm: cats.flatMap((c) => c.points).map((p) => ({
        '@type': 'DefinedTerm', name: p.name, url: `${SITE}/sentence/${p.id}.html`,
      })),
    },
    crumbLd([['치즈감자', '/'], ['문법 표현', '/sentence/']]),
  ];
  return page({
    url: '/sentence/',
    kind: 'website',
    jsonld,
    extraCss: GL_CSS,
    title: `한국어 문법 표현 ${total}개 — 초급·중급·고급 | CheesePotato`,
    desc: clip(`한국어 문법 표현 ${total}개를 초급·중급·고급으로 정리했습니다. ` +
      '표현마다 뜻풀이와 형태, 주의할 점, 예문과 대화문이 있습니다. ' +
      `${total} Korean grammar points with meanings, examples and dialogues.`),
    body,
  });
}



/* ══ 갈래 비교 쪽 ═══════════════════════════════════════════════
   낱쪽 290개는 「-느니 뜻」에는 걸려도 「-느니와 -(으)ㄹ 바에야 차이」에는
   안 걸린다. 사람도 AI 답변 엔진도 **견주는 말**로 묻는데, 표현 하나만
   있는 쪽은 그 물음에 답할 거리가 없다.

   갈래는 이미 뜻이 비슷한 것끼리 묶여 있으니 그대로 비교 쪽이 된다.
   표를 하나 놓고, 표현마다 「언제 쓰나」를 묻고 답한다.

   물음과 답을 **화면에 실제로 보이게** 쓴다. FAQPage 표시는 눈에 보이는
   물음·답이 있을 때만 맞는 말이라, 표시만 붙이고 본문이 없으면 거짓이다.
   ═══════════════════════════════════════════════════════════════ */
/* 은/는 을 받침으로 고른다. 한국어를 가르치는 쪽에서 조사가 틀리면
   그 쪽에 적힌 다른 말도 못 믿는다.

   이름이 「숫자 (한자어 · 순우리말)」처럼 한글이 아닌 글자로 끝나기도 해서
   뒤에서부터 마지막 한글 음절을 찾아 그것의 받침을 본다. 한글이 아예 없으면
   「는」으로 둔다 — 그런 이름은 지금 없지만 나중에 생기면 조용히 틀리는
   것보다 한쪽으로 정해 두는 편이 낫다. */
function eunNeun(name) {
  const m = String(name).match(/[가-힣](?=[^가-힣]*$)/);
  if (!m) return '는';
  return (m[0].charCodeAt(0) - 0xAC00) % 28 ? '은' : '는';
}

function comparePage(cat) {
  const pts = cat.points;
  const names = pts.map((p) => p.name);
  const lv = tier(pts[0]);

  /* 제목이 곧 사람들이 치는 말이 되게 한다. 둘셋이면 이름을 그대로 붙여
     「A와 B 차이」로, 많으면 이름을 다 넣을 수 없으니 갈래 이름으로 간다. */
  const title = pts.length <= 3
    ? `${names.join('와 ')} 차이 — ${cat.ko} | CheesePotato`
    : `${cat.ko} 표현 ${pts.length}가지 — ${names.slice(0, 2).join(' · ')} 외 | CheesePotato`;
  const desc = clip(`${cat.ko}(${cat.en})에 쓰는 표현 ${pts.length}가지를 한자리에서 견줍니다. ` +
    `${names.slice(0, 4).join(' · ')}${names.length > 4 ? ' 외' : ''} — 뜻과 형태, 주의할 점을 나란히 놓았습니다.`);

  /* 나란히 견주기(운영자 2026-11-22 시안 「A로 하고 5개 넘으면 B로」) — 표현이 넷까지면 표현마다 세로 한 칸(A: 뜻 · 꼴 · 주의 · 예문 줄을 가로로 맞춤),
     다섯 이상이면 칸이 너무 좁아져 표현마다 가로 한 줄 표(B). 전에는 표 아래에 같은 글을 표현마다 상자로 한 번 더 늘어놓았다.
     예문 속 그 표현에는 형광 줄(grammar-mark.js — 앱 색칠과 같은 규칙, 못 찾으면 칠하지 않는다). */
  const cell = (p) => { const more = SB_MORE[p.id] || ['', '', '', '']; return { form: more[0] || '', warn: more[2] || '' }; };
  const hlEx = (ex, name) => {
    const s0 = String(ex || ''); let re = null; try { re = grammarMarkRe(name); } catch (e) { re = null; }
    if (!re) return esc(s0);
    let out = '', last = 0;
    for (const m of s0.matchAll(re)) { out += esc(s0.slice(last, m.index)) + `<mark>${esc(m[0])}</mark>`; last = m.index + m[0].length; }
    return out + esc(s0.slice(last));
  };
  const nameA = (p) => `<a href="/sentence/${esc(p.id)}.html">${esc(p.name)}</a>`;
  const grid = pts.length <= 4
    ? `<div class="ka" style="--n:${pts.length}"><div class="lab h"></div>${pts.map((p, i) => `<div class="h" style="--o:${i * 10}">${nameA(p)}</div>`).join('')}` +
      [['뜻', (p) => esc(p.desc)], ['꼴', (p) => esc(cell(p).form)], ['주의', (p) => esc(cell(p).warn)], ['예문', (p) => hlEx(p.ex, p.name)]]
        .map(([lab, f], ri) => `<div class="lab">${lab}</div>` + pts.map((p, i) => `<div${ri === 3 ? ' class="eg"' : ''} data-k="${lab}" style="--o:${i * 10 + ri + 1}">${f(p)}</div>`).join('')).join('') + '</div>'
    : '<table class="kb"><thead><tr><th>표현</th><th>뜻</th><th>꼴 · 주의</th><th>예문</th></tr></thead><tbody>' +
      pts.map((p) => `<tr><td>${nameA(p)}</td><td>${esc(p.desc)}</td><td>${esc(cell(p).form)}${cell(p).warn ? `<br><small>${esc(cell(p).warn)}</small>` : ''}</td><td class="eg">${hlEx(p.ex, p.name)}</td></tr>`).join('') + '</tbody></table>';
  /* FAQPage 답은 화면 칸에 그대로 있는 글로만 만든다(뜻 · 주의 · 예문) — 화면에 없는 글을 가리키지 않게 */
  const qas = pts.map((p) => ({ q: `「${p.name}」${eunNeun(p.name)} 언제 쓰나요?`, a: [p.desc, cell(p).warn, p.ex].filter(Boolean).join(' ') }));

  const body = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/compare/">견주기</a> › ${esc(cat.ko)}</nav>`,
    `<header class="k-top"><span class="badge">${LV_KO[lv]} · ${LV_EN[lv]}</span><h1>${esc(cat.ko)} <small>표현 ${pts.length}가지</small></h1>` +
      `<p>뜻이 비슷해 보이지만 쓰는 자리가 달라요. 나란히 놓고 견줘 보세요. · <span lang="en">${pts.length} expressions for ${esc(cat.en.toLowerCase())}, side by side.</span></p></header>`,
    grid,
    '<div class="k-foot"><a href="/#learn/sentence">이 표현들로 문장 만들어 보기 →</a><a href="/compare/">다른 견주기 보기</a></div>',
  ].join('\n');

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${SITE}/compare/${cat.id}.html`,
      inLanguage: 'ko',
      mainEntity: qas.map((x) => ({
        '@type': 'Question', name: x.q,
        acceptedAnswer: { '@type': 'Answer', text: x.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `${cat.ko} — ${cat.en}`,
      numberOfItems: pts.length,
      itemListElement: pts.map((p, i) => ({
        '@type': 'ListItem', position: i + 1, name: p.name,
        url: `${SITE}/sentence/${p.id}.html`,
      })),
    },
    crumbLd([['치즈감자', '/'], ['갈래별 비교', '/compare/'], [cat.ko, null]]),
  ];
  return page({ url: `/compare/${cat.id}.html`, title, desc, body, jsonld, extraCss: K_CSS });
}

const K_CSS = [
  '@media(min-width:601px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}',
  '.k-top h1{margin:8px 0 6px;font-size:34px;letter-spacing:-.02em}.k-top h1 small{font-size:15px;color:var(--dim);font-weight:500;margin-left:6px}.k-top p{margin:0 0 22px;color:var(--dim);font-size:15px}',
  '.ka{display:grid;grid-template-columns:96px repeat(var(--n),minmax(0,1fr));border-top:2px solid var(--ink)}',
  '.ka>div{padding:14px;border-bottom:1px solid var(--line);font-size:15px;line-height:1.6;min-width:0}.ka>div:not(.lab){border-left:1px solid var(--line)}',
  '.ka>.h{font-size:20px;font-weight:800;padding-top:16px}.ka>.h a{color:var(--ink);text-decoration:none}.ka>.h a:hover{text-decoration:underline}',
  '.ka>.lab{padding-left:0;font-size:12.5px;font-weight:700;color:var(--dim)}.ka>.eg{background:var(--card)}',
  '.ka mark,.kb mark{background:linear-gradient(transparent 58%,rgba(228,99,31,.28) 0);color:inherit;font-weight:700}',
  '.kb{width:100%;border-collapse:collapse;font-size:14.5px;line-height:1.6}.kb th{text-align:left;font-size:12.5px;color:var(--dim);padding:10px 14px 10px 0;border-bottom:2px solid var(--ink)}',
  '.kb td{padding:14px 14px 14px 0;border-bottom:1px solid var(--line);vertical-align:top}.kb td:first-child{font-weight:800;font-size:17px;width:160px}.kb td:first-child a{color:var(--ink);text-decoration:none}.kb small{color:var(--dim)}',
  '.k-foot{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0 0}.k-foot a{padding:9px 13px;border:1px solid var(--ink);border-radius:8px;color:var(--ink);text-decoration:none;font-weight:700;font-size:14px}.k-foot a:hover{background:var(--soft)}',
  /* 폰: A 는 표현마다 묶음으로 쌓고 각 칸 앞에 「뜻 · 꼴 …」 이름을 붙인다, B 는 줄마다 쌓는다 */
  /* 칸은 줄 차례(뜻 넷 → 꼴 넷 …)로 놓여 있어 폰에서 표현별로 모으려면 order(--o = 표현 × 10 + 줄)로 다시 세운다 */
  '@media(max-width:600px){.ka{display:flex;flex-direction:column}.ka>div{order:var(--o,0);border-left:0!important;padding:8px 0}.ka>.lab{display:none}.ka>.h{margin-top:14px;padding-top:12px;border-top:2px solid var(--ink);border-bottom:0}.ka>.h:first-of-type{margin-top:0}.ka>.eg{padding:10px 12px}',
  ".ka>div[data-k]::before{content:attr(data-k);display:block;font-size:12px;font-weight:700;color:var(--dim)}",
  '.kb thead{display:none}.kb tr{display:block;padding:12px 0;border-bottom:1px solid var(--line)}.kb td{display:block;border:0;padding:3px 0;width:auto!important}}',
].join('');

function compareHub(cats) {
  const order = ['beginner', 'intermediate', 'advanced'];
  const sections = order.map((lv) => {
    const inLv = cats.filter((c) => tier(c.points[0]) === lv);
    if (!inLv.length) return '';
    return `<section data-g>${hkH(TT(LV_KO[lv], LV_EN[lv]), TT(`${inLv.length}갈래`, `${inLv.length} groups`), '', lv)}<ul class="hk-cards two">` +
      inLv.map((c) => `<li data-l="${lv}" data-s="${esc(c.points.map((p) => `${p.name} ${p.name.replace(/[^가-힣]/g, '')} ${p.desc} ${EN_BY_ID.get(p.id)?.desc || ''}`).join(' ').toLowerCase())} ${esc((c.ko + ' ' + c.en).toLowerCase())}"><a class="hk-c" href="/compare/${esc(c.id)}.html"><b>${TT(esc(c.ko), esc(c.en))}</b><ul>` +
        c.points.slice(0, 4).map((p) => `<li><b>${esc(p.name)}</b> ${G1(p)}</li>`).join('') + `</ul><em>${TT(`표현 ${c.points.length}개 견주어 보기`, `Compare all ${c.points.length}`)}</em></a></li>`).join('') + '</ul></section>';
  }).filter(Boolean).join('\n');

  const body = [
    '<nav class="crumb"><a href="/">치즈감자</a> › 갈래별 비교</nav>',
    hkTop({ h1: TT('비슷한 문법 비교', 'Similar grammar, compared'), n: cats.length,
      lead: TT('「-아/어서와 -(으)니까는 어떻게 다른가」 같은 물음이 여기서 풀려요. 뜻이 비슷한 표현끼리 묶어 뜻 · 형태 · 주의할 점을 나란히 놓았어요.', 'What is the difference between -아/어서 and -(으)니까? Expressions that mean nearly the same, side by side: meaning, form and what to watch for.'),
      btns: [['/sentence/', TT('문법 표현 전체 보기', 'All grammar points'), 1], ['/#learn/sentence', TT('헷갈리는 문법 퀴즈', 'Practise in the app')]],
      fig: hkTry(TT('둘 중 어느 문법일까요?', 'Which of the two?'), pairQs(GRAMMAR_PAIRS)) }),
    hkH(TT('가장 많이 헷갈리는 짝', 'Pairs learners mix up'), TT('한 줄로 보는 차이', 'The difference in one line')),
    '<ul class="hk-cards">' + GRAMMAR_PAIRS.filter((x) => POINT_NAME.has(x.a)).slice(0, 9).map((x) => `<li><a class="hk-c" href="/compare/${esc(x.a.split('-')[0])}.html"><b>${esc(x.title.ko)}</b><span>${TT(esc(x.gist.ko), esc(x.gist.en))}</span><span class="x">${esc(x.ex.a)}<br>${esc(x.ex.b)}</span></a></li>`).join('') + '</ul>',
    hkH(TT('갈래별로 보기', 'By meaning'), TT(`${cats.length}갈래`, `${cats.length} groups`)),
    hkFind('문법 · 뜻으로 찾기 (예: 때문에, 추측)', 'Search by form or meaning (e.g. because, guess)'),
    `<div class="hk-tabs"><button type="button" class="on" data-l="">${TT('전체', 'All')}</button>${order.map((lv) => `<button type="button" data-l="${lv}">${TT(LV_KO[lv], LV_EN[lv])}</button>`).join('')}</div>`, HK_NONE,
    sections,
  ].join('\n');

  return page({
    url: '/compare/', kind: 'website',
    title: `비슷한 한국어 표현 비교 ${cats.length}갈래 — 뜻·형태·주의할 점 | CheesePotato`,
    desc: clip(`뜻이 비슷한 한국어 표현을 갈래별로 견줍니다. ${cats.length}갈래, 표현 ${cats.reduce((a, c) => a + c.points.length, 0)}개. ` +
      'Similar Korean grammar expressions compared side by side.'),
    body,
    jsonld: [crumbLd([['치즈감자', '/'], ['갈래별 비교', '/compare/']])],
    extraCss: K_CSS + '.kh-h{margin:30px 0 4px;font-size:22px}.kh-h small{font-size:13px;color:var(--dim);font-weight:500;margin-left:6px}.kh td:first-child{width:260px;font-size:16px}.kh td:last-child{width:60px;text-align:right;color:var(--dim);font-size:13px}.kh td:nth-child(2){color:var(--dim);font-size:14px}',
  });
}

/* ══ 코스 · 레슨 · TOPIK 쓰기 ═══════════════════════════════════
   표현 290쪽만 있고 코스 18개·레슨 71강·TOPIK 쓰기 16문항은 앱 안에만
   있었다. 해시 주소라 크롤러에게는 없는 것과 같다.

   레슨 쪽에는 **읽는 블록만** 싣는다. 문제와 답은 안 싣는다 —
   답이 검색에 걸리면 앱에서 풀 것이 없어지고, 애초에 사람들이 찾는 것은
   "-아/어요 가 뭔가" 지 "3번 문제 답" 이 아니다.
   ═══════════════════════════════════════════════════════════════ */

/* main 은 제목을 문자열로도 {ko,en} 으로도 쓴다. 옮기는 중이라 둘 다 온다. */
const tx = (v) => (v && typeof v === 'object') ? (v.ko ?? v.en ?? '') : (v ?? '');

/* 아주 작은 마크다운 — **굵게** · `코드` · 줄 첫머리 ### 제목 · | 표 |.
   전에는 굵게 · 코드만 알아서, 고급 레슨 15쪽에 「### 💡」 · 「|---|---|」가 글자 그대로 찍혔다(2026-11-22). */
const mdInline = (t) => esc(t)
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/`([^`]+)`/g, '<code>$1</code>');
const mdLite = (t) => {
  const out = []; let para = [], tbl = [];
  const cells = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  const flushP = () => { if (para.length) out.push(para.map(mdInline).join('<br>')); para = []; };
  const flushT = () => {
    if (!tbl.length) return;
    const rows = tbl.filter((l) => !/^\|?\s*:?-{2,}/.test(l.trim())).map(cells);
    const [hd, ...rest] = rows;
    out.push('<table class="md-t"><thead><tr>' + hd.map((c) => `<th>${mdInline(c)}</th>`).join('') + '</tr></thead><tbody>' +
      rest.map((r) => '<tr>' + r.map((c) => `<td>${mdInline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>');
    tbl = [];
  };
  for (const l of String(t || '').split('\n')) {
    if (/^\s*\|.*\|\s*$/.test(l)) { flushP(); tbl.push(l); continue; }
    flushT();
    const h = /^\s*#{1,4}\s+(.*)$/.exec(l);
    if (h) { flushP(); out.push(`<b class="md-h">${mdInline(h[1])}</b>`); continue; }
    if (!l.trim()) { flushP(); continue; }
    para.push(l);
  }
  flushP(); flushT();
  return out.join('<br>');
};

const LV_OF = (c) => {
  const lv = String(c.level || '').toLowerCase();
  return LV_KO[lv] ? lv : 'beginner';
};

/* ── 레슨 한 쪽 ─────────────────────────────────────────────── */
function lessonPage(course, lesson, prev, next) {
  const lv = LV_OF(course);
  const read = (lesson.blocks || []).filter((b) => ['text', 'note', 'chars', 'table'].includes(b.t));
  const nQ = (lesson.blocks || []).length - read.length;

  const blocks = read.map((b) => {
    if (b.t === 'text') return (b.h ? `<h2>${esc(b.h)}</h2>` : '') + `<p class="desc">${mdLite(b.md)}</p>`;
    if (b.t === 'note') return `<div class="ex">${mdLite(b.md)}</div>`;
    if (b.t === 'chars') return '<div class="facts">' + b.items.map((it) =>
      `<div class="fact"><b>${esc(it.ch)}${it.rom ? ' · ' + esc(it.rom) : ''}</b>` +
      `<span>${it.tip ? mdLite(it.tip) : ''}</span></div>`).join('') + '</div>';
    if (b.t === 'table') return '<div class="facts">' + (b.rows || []).map((r) =>
      `<div class="fact"><b>${mdLite(r[0])}</b><span>${r.slice(1).map(mdLite).join(' · ')}</span></div>`).join('') + '</div>';
    return '';
  }).filter(Boolean).join('\n');

  /* seo 가 있는 레슨(한글 코스)은 영어로 찾는 사람 · AI 가 고를 수 있게 영어 제목 · 설명을 앞에 둔다.
     쪽 본문이 영어인데 제목이 「거센소리와 된소리」뿐이면 AI 가 레슨 대신 첫 쪽을 인용했다(Bing, 2026-09). */
  const seo = lesson.seo;
  const title = seo ? `${seo.title} · ${tx(lesson.title)} | CheesePotato`
    : `${tx(lesson.title)} — ${tx(course.title)} | CheesePotato`;
  const desc = seo ? clip(seo.desc) : clip(`${tx(course.title)} · ${tx(lesson.title)} — ` +
    (read.find((b) => b.t === 'text')?.md || tx(course.tagline) || '').split('\n').filter((l) => !/^\s*\|/.test(l)).join(' ').replace(/[*`#]/g, ''));   // 표 줄은 설명글에서 뺀다

  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/course/">코스</a> › ` +
      `<a href="/course/${esc(course.id)}.html">${esc(tx(course.title))}</a></nav>`,
    `<span class="badge">${LV_KO[lv]} · ${LV_EN[lv]}</span>`,
    `<h1>${esc(tx(lesson.title))}</h1>`,
    `<p class="sub">${seo ? `<span lang="en">${esc(seo.title)}</span><br>` : ''}` +
      `${esc(tx(course.title))}${lesson.minutes ? ` · ${lesson.minutes}분` : ''}</p>`,
    blocks,
    nQ ? `<h2>연습 · Practice</h2><p class="lead">이 레슨에는 풀어 보는 문제가 ${nQ}개 있습니다. ` +
      `앱에서 하나씩 맞히며 넘어갑니다.<br>${nQ} exercises come with this lesson — open it to work through them.</p>` : '',
    `<a class="tq-app" href="/#learn/courses">앱에서 이 레슨 풀기${nQ ? ` · 문제 ${nQ}개` : ''} →</a>`,
    (prev || next) ? '<nav class="tq-nav">' +
      (prev ? `<a href="/lesson/${esc(prev.id)}.html"><b>← 앞 레슨</b>${esc(tx(prev.title))}</a>` : '<span></span>') +
      (next ? `<a href="/lesson/${esc(next.id)}.html"><b>다음 레슨 →</b>${esc(tx(next.title))}</a>` : '') +
      '</nav>' : '',
  ].filter(Boolean).join('\n');
  /* 오른쪽 「이 코스 길」(운영자 2026-11-22 시안 D) — 이 코스 레슨을 점 · 줄로: 지금 레슨은 테두리 점, 끝낸 레슨은 page.js 가
     앱 기록(localStorage cp_done_local)을 읽어 채운 점으로. 끝에 같은 레벨의 다음 코스 */
  const sameLv = COURSES.filter((c) => LV_OF(c) === lv);
  const nextC = sameLv[sameLv.findIndex((c) => c.id === course.id) + 1];
  const side = `<aside class="lx-side"><h3>이 코스 길<small><a href="/course/${esc(course.id)}.html">${esc(tx(course.title))}</a> · ${course.lessons.length}강</small></h3><ol class="lx-ol">` +
    course.lessons.map((l, i) => `<li data-lid="${esc(l.id)}"${l.id === lesson.id ? ' class="on" aria-current="step"' : ''}><a href="/lesson/${esc(l.id)}.html">${esc(tx(l.title).replace(/^\d+강\.\s*/, ''))}</a><small>${i + 1}강${l.id === lesson.id ? ' · 지금' : ''}</small></li>`).join('') +
    (nextC ? `<li class="nx"><a href="/course/${esc(nextC.id)}.html">다음 코스 →</a><small>${esc(tx(nextC.title))}</small></li>` : '') +
    `</ol><p class="lx-all"><a href="/course/">코스 전체 보기 →</a></p></aside>`;
  const body = `<div class="dx-lay"><article class="dx">${main}</article>${side}</div>`;

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': `${SITE}/lesson/${lesson.id}.html`,
      name: tx(lesson.title),
      ...(seo ? { alternateName: seo.title, description: seo.desc } : {}),
      inLanguage: 'ko',
      teaches: tx(course.title),
      educationalLevel: LV_EN[lv],
      learningResourceType: 'lesson',
      isPartOf: { '@type': 'Course', '@id': `${SITE}/course/${course.id}.html`, name: tx(course.title) },
      ...(lesson.minutes ? { timeRequired: `PT${lesson.minutes}M` } : {}),
    },
    crumbLd([['치즈감자', '/'], ['코스', '/course/'],
             [tx(course.title), `/course/${course.id}.html`], [tx(lesson.title), null]]),
  ];
  /* 이모지 그림 글자(자료의 제목 꾸밈)는 쪽에서 뺀다 — 디자인 약속(이모지를 아이콘으로 쓰지 않는다), 앱 화면은 그대로 */
  return page({ url: `/lesson/${lesson.id}.html`, title, desc, body, jsonld,
    extraCss: TQ_CSS + LX_CSS + '.fact span b{display:inline;margin:0;font-size:inherit}.md-h{display:block;margin:6px 0 2px;font-size:17px}.md-t{width:100%;border-collapse:collapse;margin:8px 0;font-size:15px;line-height:1.5}.md-t th,.md-t td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}.md-t th{font-size:13px;color:var(--dim);border-bottom-color:var(--ink)}@media(max-width:600px){.md-t{font-size:14px}.md-t th,.md-t td{padding:7px 6px}}' });
}

const LX_CSS = [
  '.lx-side{position:sticky;top:88px;font-size:14.5px}.lx-side h3{margin:0 0 12px;font-size:13.5px}.lx-side h3 small{display:block;margin-top:3px;font-weight:500;font-size:12.5px;color:var(--dim)}.lx-side h3 a{color:var(--dim)}',
  '.lx-ol{list-style:none;margin:0;padding:0 0 0 30px;position:relative}.lx-ol::before{content:\'\';position:absolute;left:9px;top:10px;bottom:10px;border-left:2px solid var(--line)}',
  '.lx-ol li{position:relative;padding:6px 0 10px}.lx-ol li::before{content:\'\';position:absolute;left:-26px;top:9px;width:12px;height:12px;border:2px solid var(--line);border-radius:50%;background:var(--bg)}',
  '.lx-ol li.done::before{border-color:var(--ink);background:var(--ink)}.lx-ol li.on::before{border-color:var(--ink);box-shadow:0 0 0 3px var(--bg),0 0 0 4px var(--ink)}',
  '.lx-ol a{color:var(--dim);text-decoration:none;line-height:1.4}.lx-ol a:hover{text-decoration:underline}.lx-ol li.on a{color:var(--ink);font-weight:800}.lx-ol li.done a,.lx-ol li.nx a{color:var(--ink)}.lx-ol li.nx a{font-weight:700}',
  '.lx-ol small{display:block;color:var(--dim);font-size:12px}.lx-all{margin:10px 0 0;font-size:13px}.lx-all a{color:var(--dim)}',
  '@media(max-width:900px){.lx-side{position:static;border-top:2px solid var(--ink);padding-top:18px}}',
].join('');

/* ── 코스 한 쪽 ─────────────────────────────────────────────── */
function coursePage(course) {
  const lv = LV_OF(course);
  const title = `${tx(course.title)} — ${LV_KO[lv]} 한국어 코스 | CheesePotato`;
  const desc = clip(`${tx(course.title)} · ${tx(course.tagline)} — ${tx(course.blurb).replace(/\*\*/g, "")}`);
  /* 코스 한 쪽 — 코스 목록(G) · 레슨 쪽(D)과 같은 짜임(2026-11-22): 왼쪽에 이 코스 길(레슨을 점 · 줄로, 끝낸 레슨은 page.js 가
     앱 기록 cp_done_local 로 채운 점), 오른쪽 곁칸에 같은 레벨 코스 목록 · 더 하기. 전에는 레슨이 칩으로 놓이고 검정 큰 단추뿐이었다.
     설명(blurb)의 **굵게** 가 글자 그대로 찍히던 것도 mdInline 으로 */
  const sameLv = COURSES.filter((c) => LV_OF(c) === lv);
  const ci = sameLv.findIndex((c) => c.id === course.id);
  const from = Math.max(0, Math.min(ci - 3, sameLv.length - 7));
  const mins = course.lessons.reduce((a, l) => a + (l.minutes || 0), 0);
  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/course/">코스</a> › <a href="/course/#${lv}">${LV_KO[lv]}</a></nav>`,
    `<span class="badge">${LV_KO[lv]} · ${LV_EN[lv]} · 코스 ${ci + 1} / ${sameLv.length}</span>`,
    `<h1>${esc(tx(course.title))}</h1>`,
    tx(course.tagline) ? `<p class="sub">${esc(tx(course.tagline))}</p>` : '',
    tx(course.blurb) ? `<p class="desc">${mdInline(tx(course.blurb))}</p>` : '',
    `<h2 class="cx-h">이 코스 길 <small>레슨 ${course.lessons.length}강${mins ? ` · 약 ${mins}분` : ''}</small></h2>`,
    '<ol class="lx-ol cx-ol">' + course.lessons.map((l, i) => `<li data-lid="${esc(l.id)}"><a href="/lesson/${esc(l.id)}.html">${esc(tx(l.title).replace(/^\d+강\.\s*/, ''))}</a><small>${i + 1}강${l.minutes ? ` · ${l.minutes}분` : ''}</small></li>`).join('') + '</ol>',
    `<a class="tq-app" href="/lesson/${esc(course.lessons[0].id)}.html">1강부터 읽기 →</a> <a class="tq-app" href="/#learn/courses">앱에서 이 코스 열기 →</a>`,
    (sameLv[ci - 1] || sameLv[ci + 1]) ? '<nav class="tq-nav">' +
      (sameLv[ci - 1] ? `<a href="/course/${esc(sameLv[ci - 1].id)}.html"><b>← 앞 코스</b>${esc(tx(sameLv[ci - 1].title))}</a>` : '<span></span>') +
      (sameLv[ci + 1] ? `<a href="/course/${esc(sameLv[ci + 1].id)}.html"><b>다음 코스 →</b>${esc(tx(sameLv[ci + 1].title))}</a>` : '') + '</nav>' : '',
  ].filter(Boolean).join('\n');
  const side = '<aside class="dx-side tq-side">' +
    `<section class="tq-box"><h3>${LV_KO[lv]} 코스 <small>${sameLv.length}개 · 차례대로</small></h3><ol class="tq-list">` +
      sameLv.slice(from, from + 7).map((c, k) => `<li${c.id === course.id ? ' class="on" aria-current="page"' : ''}><a href="/course/${esc(c.id)}.html"><span>${from + k + 1}</span>${esc(tx(c.title))}</a></li>`).join('') +
      `</ol><a class="tq-all" href="/course/#${lv}">${LV_KO[lv]} 코스 전부 보기 →</a></section>` +
    '<section class="tq-box"><h3>더 하기</h3><ul class="tq-go">' +
      '<li><a href="/#learn/courses">앱에서 코스 이어 하기<span>→</span></a></li>' +
      '<li><a href="/?lt=1">내 한국어 레벨 재기 · 3분<span>→</span></a></li>' +
      '<li><a href="/compare/">헷갈리는 표현 견주기<span>→</span></a></li></ul></section></aside>';
  const body = `<div class="dx-lay"><article class="dx">${main}</article>${side}</div>`;

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      '@id': `${SITE}/course/${course.id}.html`,
      name: tx(course.title),
      description: tx(course.blurb).replace(/\*\*/g, ""),
      inLanguage: 'ko',
      educationalLevel: LV_EN[lv],
      teaches: tx(course.tagline),
      isAccessibleForFree: true,
      provider: { '@type': 'Organization', name: '치즈감자', url: SITE },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'online',
        courseWorkload: `PT${course.lessons.reduce((a, l) => a + (l.minutes || 5), 0)}M`,
      },
      hasPart: course.lessons.map((l) => ({
        '@type': 'LearningResource', name: tx(l.title), url: `${SITE}/lesson/${l.id}.html`,
      })),
    },
    crumbLd([['치즈감자', '/'], ['코스', '/course/'], [tx(course.title), null]]),
  ];
  return page({ url: `/course/${course.id}.html`, title, desc, body, jsonld,
    extraCss: TQ_CSS + LX_CSS + '.cx-h{margin:26px 0 12px;font-size:18px}.cx-h small{font-size:13px;color:var(--dim);font-weight:500;margin-left:6px}.cx-ol{margin-bottom:6px}.cx-ol li{padding:8px 0 12px}.cx-ol a{font-size:16px;color:var(--ink)}.tq-app+.tq-app{margin-left:6px}' });
}

/* ── 코스 목록 ─────────────────────────────────────────────── */
/* 코스 목록 — 코스 카드 + 진도 막대(운영자 2026-11-22 시안 G 「좋은데 더 디벨롭」, 참고: 단원 카드 · 진도로 이어 가는 코스 사이트들).
   레벨마다 왼쪽에 이름 · 진도 막대 · 「이어서 하기」, 오른쪽에 코스 카드(코스 이름 · 한 줄 · 첫 레슨 셋 · 진도).
   진도는 앱이 이 브라우저에 남긴 끝낸 레슨(localStorage cp_done_local, app.module.js myMarkDone)을 page.js 가 읽어 채운다 —
   같은 주소라 읽힌다. 기록이 없으면 막대는 비고 「첫 코스부터」로 안내한다(지어낸 숫자를 보이지 않는다).
   전에는 97코스 · 401강이 칩으로 다 펼쳐져 PC 23,000px · 폰 33,000px 이었다. 레벨마다 카드 6장만 펴고 나머지는 접는다. */
function courseHub(courses) {
  const order = ['beginner', 'intermediate', 'advanced'];
  const lvs = order.map((lv) => ({ lv, cs: courses.filter((c) => LV_OF(c) === lv) })).filter((x) => x.cs.length);
  const two = (x) => (x?.en ? TT(esc(x.ko), esc(x.en)) : esc(tx(x)));
  const card = (c, i) => `<a class="cg-u" href="/course/${esc(c.id)}.html" data-cg-ids="${c.lessons.map((l) => esc(l.id)).join(' ')}">` +
    `<small>코스 ${i + 1} · <span class="cg-n">${c.lessons.length}강</span></small><b>${two(c.title)}</b>` +
    (tx(c.tagline) ? `<p>${two(c.tagline)}</p>` : '') +
    `<ol>${c.lessons.slice(0, 3).map((l) => `<li>${l.title?.en ? TT(esc(l.title.ko.replace(/^\d+강\.\s*/, '')), esc(l.title.en.replace(/^(Lesson )?\d+[.:]\s*/, ''))) : esc(tx(l.title).replace(/^\d+강\.\s*/, ''))}</li>`).join('')}</ol>` +
    (c.lessons.length > 3 ? `<em>+ ${c.lessons.length - 3}강 더</em>` : '') + '<span class="cg-bar" aria-hidden="true"><i></i></span></a>';
  const SHOW = 6;
  const sections = lvs.map(({ lv, cs }) => {
    const nL = cs.reduce((a, c) => a + c.lessons.length, 0);
    return `<section class="cg-lv" id="${lv}"><div class="cg-l"><h2>${LV_KO[lv]} <small>${LV_EN[lv]}</small></h2>` +
      `<p>코스 ${cs.length}개 · ${nL}강</p><span class="cg-bar" aria-hidden="true"><i></i></span><p class="cg-m">아직 시작 전</p>` +
      `<a class="cg-go" href="/lesson/${esc(cs[0].lessons[0].id)}.html">첫 코스부터 →</a></div>` +
      `<div class="cg-r"><div class="cg-us">${cs.slice(0, SHOW).map(card).join('')}</div>` +
      (cs.length > SHOW ? `<details class="cg-more"><summary>${LV_KO[lv]} 코스 ${cs.length - SHOW}개 더 보기</summary><div class="cg-us">${cs.slice(SHOW).map((c, i) => card(c, i + SHOW)).join('')}</div></details>` : '') +
      '</div></section>';
  }).join('\n');

  const nC = courses.length, nL = courses.reduce((a, c) => a + c.lessons.length, 0);
  const body = [
    '<nav class="crumb"><a href="/">치즈감자</a> › 코스</nav>',
    hkTop({ h1: TT('코스', 'Courses'), n: nC,
      lead: TT(`한글 읽기부터 고급 문장까지 ${nL}강이에요. 레슨 하나에 읽는 설명과 푸는 문제가 함께 있어요.`, `${nL} lessons, from reading Hangul to advanced sentences. Each one has a short explanation and practice.`),
      btns: [[`/lesson/${esc(lvs[0].cs[0].lessons[0].id)}.html`, TT('첫 레슨 읽기', 'Read the first lesson'), 1], ['/?lt=1', TT('3분 레벨 테스트', '3-minute level test')]],
      fig: hkTry(TT('레슨에 나오는 문제', 'A question from the lessons'), courses.filter((c) => LV_OF(c) === 'beginner').slice(0, 14).flatMap((c) => c.lessons.slice(0, 1).flatMap((l) => l.blocks.filter((x) => x.t === 'choice' && typeof x.q === 'string' && x.options.every((o) => typeof o === 'string' && o.length < 40)).slice(0, 1).map((x) => ({ s: tx(l.title).replace(/^\d+강\.\s*/, ''), q: x.q.replace(/\*\*/g, ''), o: x.options, a: x.answer, e: typeof x.why === 'string' ? x.why.replace(/\*\*/g, '') : '', u: `/lesson/${l.id}.html` })))).slice(0, 8)),
      nums: [[nL, TT('레슨', 'lessons')], [nC, TT('코스', 'courses')], [TT('15분', '15 min'), TT('레슨 하나에 걸리는 시간', 'for one lesson')], [TT('무료', 'Free'), TT('모든 레슨 읽기', 'to read every lesson')]] }),
    '<div class="cg-me" id="cgMe"><span>처음이면 — <a href="/?lt=1">3분 레벨 테스트</a>로 시작할 곳을 찾아요. 앱에서 레슨을 끝내면 여기에 진도가 보여요.</span><a class="cg-app" href="/#learn/courses">앱에서 코스 열기 →</a></div>',
    `<nav class="cg-j" aria-label="레벨">${lvs.map(({ lv, cs }) => `<a href="#${lv}">${LV_KO[lv]} <small>${cs.length}</small></a>`).join('')}</nav>`,
    sections,
  ].join('\n');

  return page({
    url: '/course/', kind: 'website',
    title: `한국어 코스 ${nC}개 · ${nL}강 — 초급·중급·고급 | CheesePotato`,
    desc: clip(`한글 읽기부터 문장 만들기까지 한국어 코스 ${nC}개 ${nL}강. ` +
      `${nC} Korean courses with ${nL} lessons, from Hangul to sentence building.`),
    body,
    jsonld: [crumbLd([['치즈감자', '/'], ['코스', '/course/']])],
    extraCss: CG_CSS,
  });
}
const CG_CSS = [
  '@media(min-width:601px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}',
  '.cg-top h1{margin:0 0 8px}.cg-top p{margin:0;color:var(--dim);font-size:15px;line-height:1.6}',
  '.cg-me{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 20px;margin:22px 0 0;padding:14px 16px;border:1px solid var(--line);border-radius:10px;background:var(--card);font-size:14.5px}',
  '.cg-me a{color:var(--ink);font-weight:700}.cg-me b{font-size:17px}.cg-app{flex:none;text-decoration:none}',
  '.cg-j{display:flex;gap:22px;margin:22px 0 0;padding:0 0 12px;border-bottom:2px solid var(--ink);font-size:15px;font-weight:700}.cg-j a{color:var(--ink);text-decoration:none}.cg-j small{color:var(--dim);font-weight:500;margin-left:3px}',
  '.cg-lv{display:grid;grid-template-columns:240px minmax(0,1fr);gap:36px;padding:28px 0;border-bottom:1px solid var(--line);scroll-margin-top:80px}',
  '.cg-l{position:sticky;top:88px;align-self:start}.cg-l h2{margin:0;font-size:24px}.cg-l h2 small{font-size:13px;color:var(--dim);font-weight:500;margin-left:4px}',
  '.cg-l p{margin:4px 0 12px;color:var(--dim);font-size:14px}.cg-l .cg-m{margin:6px 0 0;font-size:12.5px}',
  '.cg-bar{display:block;height:6px;background:var(--line);border-radius:5px;overflow:hidden}.cg-bar i{display:block;width:0;height:100%;background:var(--ink)}',
  '.cg-go{display:inline-block;margin-top:14px;padding:9px 13px;border:1px solid var(--ink);border-radius:8px;color:var(--ink);text-decoration:none;font-size:14px;font-weight:700}.cg-go:hover{background:var(--soft)}',
  '.cg-us{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
  '.cg-u{position:relative;display:flex;flex-direction:column;padding:15px 16px 16px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);text-decoration:none}.cg-u:hover{border-color:var(--ink)}',
  '.cg-u small{font-size:12px;color:var(--dim);font-weight:700}.cg-u b{margin:3px 0 4px;font-size:16px;line-height:1.35}.cg-u p{margin:0 0 8px;color:var(--dim);font-size:13.5px;line-height:1.5}',
  '.cg-u ol{margin:auto 0 0;padding:8px 0 0 18px;border-top:1px dashed var(--line);font-size:13.5px;line-height:1.75;color:var(--ink-2,var(--ink))}.cg-u em{font-style:normal;font-size:12.5px;color:var(--dim);margin:2px 0 0 18px}',
  '.cg-u .cg-bar{margin-top:12px;height:4px}.cg-u:not(.on):not(.done) .cg-bar{display:none}',
  ".cg-u.done small::after{content:' · 끝냄';color:var(--ink)}.cg-u.done{border-color:var(--ink)}",
  '.cg-more{margin-top:12px}.cg-more>summary{cursor:pointer;padding:12px 0;font-weight:700;font-size:14.5px}.cg-more[open]>summary{margin-bottom:4px}',
  '@media(max-width:900px){.cg-lv{grid-template-columns:1fr;gap:14px}.cg-l{position:static}}',
  '@media(max-width:600px){.cg-us{grid-template-columns:1fr}.cg-top h1{font-size:30px}}',
].join('');

/* ── TOPIK 쓰기 한 쪽 ──────────────────────────────────────── */
/* 「밑줄 친 부분」 문항 — 지문 속 mark 에 밑줄을 긋는다(없으면 「밑줄 친」이라 묻는데 밑줄이 없다) */
const ulMark = (text, mark) => {
  const s = String(text ?? ''), m = String(mark || '');
  const at = m ? s.indexOf(m) : -1;
  return at < 0 ? esc(s) : esc(s.slice(0, at)) + '<u>' + esc(m) + '</u>' + esc(s.slice(at + m.length));
};
/* 쓰기 문항의 영어 — 제목 · 채점 기준 · 감점(docs/i18n/writing-en.json, 열쇠 = 한국어 그대로). 짝이 없으면 한국어로 두고 아래에서 알린다 */
const TW_EN = JSON.parse(readFileSync(join(ROOT, 'docs/i18n/writing-en.json'), 'utf8'));
const twMiss = new Set();
const twT = (kind, ko) => { const e = TW_EN[kind][ko]; if (!e) { twMiss.add(ko); return esc(ko); } return TT(esc(ko), esc(e)); };
const TW_COND = { '각 빈칸에 한 문장, 지문의 문체를 지킬 것': 'One sentence per blank, in the same style as the text', '각 빈칸에 한 문장, -(느)ㄴ다체를 지킬 것': 'One sentence per blank, in plain -(느)ㄴ다 style',
  '200~300자(띄어쓰기 포함), -(느)ㄴ다체': '200–300 characters (spaces count), plain -(느)ㄴ다 style', '600~700자(띄어쓰기 포함), -(느)ㄴ다체': '600–700 characters (spaces count), plain -(느)ㄴ다 style' };
/* 문항(지문 · 자료 · 쓸 것 · 쓰는 칸)과 정답 상자 — 한 문제 쪽과 묶음 쪽이 같이 쓴다(h = 작은 제목 단계) */
const twTask = (it, h = 'h2') => [
    `<${h}>문항 · Task</${h}>`,
    `<p class="desc">${esc(it.passage)}</p>`,
    it.data ? '<div class="facts">' + it.data.map((d) =>
      `<div class="fact"><span>${esc(d)}</span></div>`).join('') + '</div>' : '',
    it.tasks ? `<${h}>다뤄야 할 것 · Must cover</${h}><ul class="pts">` +
      it.tasks.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>' : '',
    /* 큰 검정 단추 → 문항 쪽(읽기 · 듣기)과 같은 테두리 단추. 정답은 「정답과 해설 보기」와 같은 상자로 — 전엔 글줄처럼 보여 누를 수 있는지 몰랐다(2026-11-22) */
    /* 쪽에서 바로 쓰기(2026-11-25 쓰기 깔때기 — 문항 쪽에서 한 사람이 같은 자리를 14번 헛눌렀다: 쓸 칸을 찾았다).
       글자 수를 세고, 앱과 같은 열쇠(cp-tw-draft-<id>)에 저장해서 「앱에서 이어 쓰기 · AI 채점」을 누르면 쓴 글이 그대로 열린다. page.js 가 움직인다 */
    `<div class="tw-pad" data-tw="${esc(it.id)}"${it.min ? ` data-min="${it.min}" data-max="${it.max}"` : ''}>` +
      (it.blanks ? it.blanks.map((_, i) => `<label><b>${'㉠㉡㉢㉣'[i]}</b><input class="tw-in" type="text" autocomplete="off" placeholder="빈칸 ${'㉠㉡㉢㉣'[i]} 에 들어갈 문장 · Write here"></label>`).join('')
        : `<textarea class="tw-in" rows="7" placeholder="여기에 바로 써 보세요 · Write your answer here"></textarea>`) +
      `<p class="tw-cnt"><span>${it.min ? `<b>0</b>${TT(`자 / ${it.min}~${it.max}자 (띄어쓰기 포함)`, ` / ${it.min}–${it.max} characters (spaces count)`)}` : '쓰면 이 기기에 저장돼요'}</span><a class="tw-go-app" href="/?utm_source=twpage&amp;utm_content=pad#learn/writing/${encodeURIComponent(it.id)}">${it.min ? '앱에서 이어 쓰기 · AI 채점 →' : TT('앱에서 이어 쓰기 →', 'Keep writing in the app →')}</a></p></div>`,
  ].filter(Boolean).join('\n');
const twAns = (it, h = 'h2') => [
    '<details class="ans-box tw-ans"><summary>정답 · 채점 포인트 보기 <small>먼저 써 본 뒤에 · Model answer &amp; scoring</small></summary>',
    it.model ? `<${h}>모범답안 · Model answer</${h}><div class="ex">${esc(it.model).replace(/\n/g, '<br>')}</div>` : '',
    /* 51·52번(빈칸형)은 model 대신 blanks 배열로 답을 담는다 — 빈칸마다
       정답이 하나가 아니라 2~3개 표현이 모두 맞으므로, 화면(twReveal)과
       똑같이 빈칸별 모범답안 목록 + 채점 포인트로 보여 준다. 이게 빠져
       있으면 meta description 의 "모범답안이 함께 있습니다"가 51·52번
       쪽에서는 거짓말이 된다(실제로 겪은 문제 — ChatGPT가 26쪽을 다
       열어 보고 이 간극을 짚어냈다). */
    it.blanks ? it.blanks.map((b) =>
      `<${h}>${esc(b.mark)} 모범답안 · Model answers</${h}><ul class="pts">` +
      b.answers.map((a) => `<li>${esc(a)}</li>`).join('') + '</ul>' +
      `<p class="sub">${twT('point', b.point)}</p>`).join('\n') : '',
    it.points ? `<${h}>무엇을 보는가 · What is scored</${h}><div class="facts">` +
      [['내용 및 과제 수행', it.points.content], ['글의 전개 구조', it.points.structure],
       ['언어 사용', it.points.language]].map(([k, v]) =>
        `<div class="fact"><b>${esc(k)}</b><span>${twT('point', v)}</span></div>`).join('') + '</div>' : '',
    `<${h}>흔한 감점 요인 · Common deductions</${h}><ul class="pts">` +
      it.deduct.map((d) => `<li>${twT('deduct', d)}</li>`).join('') + '</ul>',

    /* 문항 번호까지 붙여 보낸다(#learn/writing/51-1) — 목록으로 떨어지면
       방금 읽은 이 문항을 다시 찾아야 한다. app.module.js 의 openLearnSub
       가 이 번호를 받아 목록 대신 이 문항을 바로 연다. */
    '</details>',
  ].filter(Boolean).join('\n');
function twPage(it) {
  const q = TW_QS.find((x) => x.q === it.q);
  const lvKo = LV_KO[it.lv] || '중급';
  const title = `TOPIK ${it.q}번 연습 — ${it.title} | CheesePotato`;
  const desc = clip(`TOPIK II 쓰기 ${it.q}번 유형 연습 문항. ${it.title} — ${it.cond}. ` +
    '기출이 아닌 창작 문항이고 모범답안과 채점 포인트가 함께 있습니다.');

  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/topik-writing/">TOPIK 쓰기</a> › ${esc(q ? q.ko : it.q + '번')}</nav>`,
    `<span class="badge">${lvKo} · ${esc(q ? q.ko : '')} · ${q ? q.pt : ''}점</span>`,
    `<h1>${twT('title', it.title)}</h1>`,
    `<p class="sub">${TT(esc(it.cond), esc(TW_COND[it.cond] || it.cond))} · <span class="orig">치즈감자 창작 문항 · 기출 아님</span></p>`,
    /* 문항 먼저 → 바로 아래에 「직접 써 보기」 → 정답 · 채점은 접어 둔다(운영자 2026-10-17 「바로 답부터 나오고 엉망」 — 먼저 풀고 우리 사이트로 넘어가게). 접어도 글은 쪽 안에 그대로 있다.
       (2026-10-09 Clarity: 쓰기 문항 쪽에 온 사람이 9초 만에 모범답안만 보고 떠난다 — 그래서 직접 써 보기 단추를 문항 바로 밑에 둔다) */
    twTask(it),
    '<p class="tw-note">쓴 글은 이 기기에만 저장되고, 앱에서 그대로 이어져요 · AI 채점은 Pro · Saved on this device and opens in the app</p>',
    twAns(it),
    `<a class="tq-app" href="${TW_AT.get(it.id)}#${esc(it.id)}">${TT(`${it.q}번 문제 모아 쓰기 →`, `More Q${it.q} tasks →`)}</a>`,
  ].filter(Boolean).join('\n');
  const body = tqFrame({ it, kind: 'w', list: TW_ITEMS, label: (x) => x.title, main, typeKo: q ? q.ko : `${it.q}번`,
    appHref: `/?utm_source=twpage#learn/writing/${encodeURIComponent(it.id)}` });

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': `${SITE}/topik-writing/${it.id}.html`,
      name: `TOPIK ${it.q}번 — ${it.title}`,
      description: it.cond,
      inLanguage: 'ko',
      learningResourceType: 'exercise',
      educationalLevel: LV_EN[it.lv] || 'Intermediate',
      teaches: 'TOPIK II writing',
      isAccessibleForFree: true,
    },
    crumbLd([['치즈감자', '/'], ['TOPIK 쓰기', '/topik-writing/'], [it.title, null]]),
  ];
  return page({ url: `/topik-writing/${it.id}.html`, canon: TW_AT.get(it.id), title, desc, body, jsonld, extraCss: TQ_CSS });
}


/* ── 모음 쪽 공용 조각 ─────────────────────────────────────── */
// 세 번째 칸(href)이 있으면 굵은 글자를 링크로 — 2026-11-28 「AI scoring」 글자를 누르고 반응 없음(dead click)
const hubWhy = (cells, style = '') => `<ul class="why"${style}>${cells.map(([b, s, href]) => `<li><b>${href ? `<a href="${href}">${b} →</a>` : b}</b>${s}</li>`).join('')}</ul>`;
const hubCtas = (main, alt) => `<div class="ctas"><a class="cta" href="${main[0].replace('/#', '/?utm_source=hub#')}">${main[1]}<span>${main[2]}</span></a>` +
  (alt ? `<a class="cta alt" href="${alt[0]}">${alt[1]}<span>${alt[2]}</span></a>` : '') + '</div>';
/* 유형마다 처음 n 개만 펼치고 나머지는 접는다 — 200 개를 한 번에 늘어놓으면 무엇부터 할지 모른다. */
const chipList = (list, li, n = 8) => `<ul class="pts">${list.slice(0, n).map(li).join('')}</ul>` +
  (list.length > n ? `<details class="more"><summary>＋ 나머지 ${list.length - n}개 모두 보기 · See all ${list.length}</summary><ul class="pts">${list.slice(n).map(li).join('')}</ul></details>` : '');
const hubNext = (skip, n = 6) => '<h2>치즈감자에서 함께 · Also free here</h2><div class="next">' + [
  ['/topik-writing/', TT('TOPIK 쓰기', 'TOPIK writing'), TT('51~54번 · AI 채점', 'Q51–54 · AI scoring')], ['/topik-reading/', TT('TOPIK 읽기', 'TOPIK reading'), TT('유형별 연습', 'Practice by question type')],
  ['/topik-listening/', TT('TOPIK 듣기', 'TOPIK listening'), TT('소리 · 대본', 'Audio and scripts')], ['/?lt=1&utm_source=hub', TT('3분 레벨테스트', '3-minute level test'), TT('내 수준에 맞는 길 찾기', 'Find where to start')],
  ['/#words', TT('단어 1만 개', '10,000 words'), TT('매일 조금씩 복습', 'A little every day')], ['/#games', TT('단어 게임', 'Word games'), TT('단어 감자 · 오늘의 감자들', 'Word Potatoes · Korean Wordle')],
].filter(([h]) => h !== skip).slice(0, n).map(([h, b, s]) => `<a href="${h}"><b>${b}</b>${s}</a>`).join('') + '</div>';

/* 글 쪽 아래 「다음 걸음」 책 안내(운영자 2026-10-28 「글 쪽에 다음 걸음 넣어줘」 — 글 쪽은 평균 11~48초만 머물고 책 · 앱으로 이어지지 않았다). 책 이름 · 가격은 docs/shop.json 에서 가져와 어긋나지 않게 한다. */
const SHOPJ = JSON.parse(readFileSync(join(ROOT, 'docs/shop.json'), 'utf8'));
SHOPJ.books.forEach((b) => { BI_WORDS[b.title.ko] ??= b.title.en; });   // 목록 · 곁칸에 나오는 이름을 고른 말로(lib/bi.mjs)
SB_CATS.forEach((c) => { BI_WORDS[c.ko] ??= c.en; BI_WORDS['› ' + c.ko] ??= '› ' + c.en; });
const bookSteps = (ids, head, from = '') => `<h2>${head}</h2>` + ids.map((id) => {
  const b = SHOPJ.books.find((x) => x.id === id);
  if (!b) throw new Error('shop.json 에 없는 책: ' + id);
  return `<a class="bkbox" href="/shop/${id}/?utm_source=hub&amp;utm_medium=page${from ? `&amp;utm_content=${from}` : ''}"><span><b>${TT(esc(b.title.ko), esc(b.title.en))}</b><small>${TT(esc(b.sub.ko || b.sub.en), esc(b.sub.en))} · PDF $${esc(b.price)}</small><em>${TT('책 보기 →', 'See the book →')}</em></span></a>`;
}).join('');
/* 검색으로 들어온 사람에게 — 이메일을 내면 email_leads 에 한 줄(subscribe.js), 이메일 없이도 샘플을 바로 받는다(운영자 2026-11-05 「C 먼저」). 책 쪽 sampleBox 와 같은 모양. from = 어느 쪽에서(source) */
const leadSample = (id, from) => {
  const b = SHOPJ.books.find((x) => x.id === id);
  if (!b || !b.sample) throw new Error('shop.json 에 샘플 없는 책: ' + id);
  const f = `/assets/books/${id}/sample.pdf`;
  return `<div class="lead-box"><b>${TT('무료 샘플 받기', 'Get a free sample')}</b>` +
    `<p>${TT(`「${esc(b.title.ko)}」의 표지 · 차례 · 첫 단원(${b.sample.pages}쪽 PDF)을 먼저 볼 수 있어요. 이메일을 남기면 새 무료 샘플 소식도 가끔 보내요.`, `The cover, contents and first units of ${esc(b.title.en)} (${b.sample.pages} pages). Leave your email and we will tell you about new free samples now and then.`)}</p>` +
    `<form data-lead="page-${esc(from)}-${esc(id)}" novalidate><div class="lead-row"><input type="email" name="email" placeholder="you@example.com" autocomplete="email" aria-label="Email" required><input type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" class="lead-hp"><button class="lead-go" type="submit">${TT('샘플 받기', 'Get it')}</button></div>` +
    `<label class="lead-tips"><input type="checkbox" name="tips" checked> <span>${TT('새 무료 샘플 · 학습 소식 받기(언제든 그만 받기)', 'Study news (stop any time)')}</span></label><p class="lead-msg" role="status" aria-live="polite"></p></form>` +
    `<a class="lead-dl" href="${f}" download data-ev="샘플받기" data-ev-from="${esc(from)}">${TT('↓ 이메일 없이 바로 받기', '↓ Download now, no email needed')}</a></div>`;
};
/* 쓰기 모음 쪽에서 쓰기 안내 글로 — 「토픽 쓰기 연습」 검색(2026-10-29 구글 노출이 반으로 줄었다)에서 들어온 사람이 번호마다 어떻게 쓰는지 바로 읽고, 글들 사이의 안쪽 연결도 생긴다. 글 제목 · 요약은 blog.js 에서 가져와 어긋나지 않는다. */
const TW_GUIDES = ['topik-writing-score-tips', 'topik-writing-51-52-english', 'topik-writing-53-template', 'topik-writing-53-english', 'topik-writing-54-structure', 'topik-writing-54-structure-english', 'topik-mistakes-to-avoid-english'];
const twGuides = () => '<h2>쓰기 안내 글 · Writing guides</h2><ul class="pts">' + TW_GUIDES.map((id) => {
  const p = BLOG_POSTS.find((x) => x.id === id);
  if (!p) throw new Error('blog.js 에 없는 글: ' + id);
  return `<li><a href="/blog/${esc(p.id)}.html"${p.lang === 'en' ? ' hreflang="en"' : ''}>${esc(p.title)}</a><br><small>${esc(clip(p.excerpt || '', 110))}</small></li>`;
}).join('') + '</ul>';
const twBook = (from = '') => bookSteps(['topik2-writing-51-52', 'topik2-writing-53-54'], '쓰고 나서 · 책으로 이어서 (Next step: the books)', from);
/* 쓰기 모음 쪽 맨 위 책 안내(운영자 2026-10-31 「1번 만들어줘」 — 검색에서 오는 사람이 가장 책을 살 가능성이 큰 쪽이라 위로 올렸다) */
const twBookTop = () => bookSteps(['topik2-writing-51-52', 'topik2-writing-53-54'], '책으로 풀어 보기 · Practice with the workbooks (PDF)', 'tw_top');

function twSections(items, code) {
  return TW_QS.map((g) => {
    const mine = items.filter((x) => x.q === g.q);
    if (!mine.length) return '';
    return `<div class="cat"><h3>Q${esc(g.en)}</h3><p>${g.pt} / 100</p>` +
      chipList(mine, (x) => `<li><a href="${TW_AT.get(x.id)}#${esc(x.id)}">${esc((code === 'en' && TW_EN.title[x.title]) || x.title)}</a></li>`, 4) + '</div>';
  }).filter(Boolean).join('\n');
}
/* TOPIK 쓰기 · 읽기 · 듣기 모음 쪽이 같이 쓰는 요즘 모양(운영자 2026-11-21 「많이 촌스러워 · 제발 요즘 스타일로」 — 애플 · 앤키 참고):
   흰 큰 카드 · 넉넉한 여백, 번호는 작은 주황 글, 아래 「… 시작 →」. 문항 목록은 탭 + 한 줄 목록(/tw-list.js). 목록 쪽이라 넓은 폭(1120 + 40). */
const HUB_MODERN_CSS = '.wrap{max-width:1200px;padding-left:40px;padding-right:40px}' +
      /* 화면 틀 A(웹 정리 2, 2026-12-15): 제목 44 / 36 / 30, 카드 큰 그림자 · 모서리 20 → 얇은 줄 · 12(디자인 약속), 단추 44 · 8 */
      FRAME_H1('h1') + 'h1{margin:6px 0 10px}' +
      '.lead{font-size:17px;line-height:1.6;color:var(--dim);max-width:720px}' +
      '.tw-pick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:28px 0 14px}' +
      '.tw-q{display:flex;flex-direction:column;gap:4px;min-height:170px;padding:22px 22px 20px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-decoration:none;transition:border-color .15s}' +
      '.tw-q:hover{border-color:var(--ink)}' +
      '.tw-q b{font-size:13px;font-weight:700;letter-spacing:.02em;color:var(--cta,#C4561B)}.tw-q b::before{content:"Q"}' +
      '.tw-q>span{font-weight:700;font-size:21px;letter-spacing:-.02em;line-height:1.25}' +
      '.tw-q small{font-size:13.5px;color:var(--dim)}' +
      '.tw-q em{margin-top:auto;padding-top:12px;font-style:normal;font-size:14px;font-weight:600;color:var(--cta,#C4561B)}.tw-q em::after{content:" →"}' +
      '.tw-books{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;font-size:14px;color:var(--dim);margin:0 0 8px}.tw-books a{color:var(--ink);font-weight:600;text-decoration:none}.tw-books a:hover{color:var(--cta,#C4561B)}' +
      '.cat{border:0;background:none;border-radius:0;padding:28px 0 0;margin:28px 0 0;border-top:1px solid var(--line)}' +
      '.cat h3{font-size:22px;letter-spacing:-.02em;margin:0 0 2px}.cat p{font-size:14px;margin:0 0 14px}' +
      '.cat .pts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 28px}' +
      '.cat .pts li{margin:0;padding:0;border:0;background:none}.cat .pts li a{display:block;padding:10px 0;border:0;border-bottom:1px solid var(--line2);border-radius:0;background:none;font-size:15px;color:var(--ink);text-decoration:none}' +
      '.cat .pts li a:hover{color:var(--cta,#C4561B)}' +
      '.cat details.more summary{margin-top:12px;font-size:14px;font-weight:600;color:var(--cta,#C4561B);cursor:pointer;list-style:none}' +
      '.tw-ans summary{cursor:pointer;font-weight:700;font-size:15px}.tw-how-h{margin:52px 0 16px;padding:0 0 10px;border-bottom:2px solid var(--ink);font-size:24px;line-height:1.3;letter-spacing:-.02em;color:var(--ink)}.tw-how{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}' +
      /* 쓰는 법 카드 전체를 누르면 「자세히 보기」로(2026-11-25 쓰기 첫 쪽 헛누름 30번 — 카드처럼 생겨서 아무 데나 누른다) */
      '.tw-faq details{border-bottom:1px solid var(--line);padding:12px 0}.tw-faq summary{cursor:pointer;font-weight:700;font-size:15.5px}.tw-faq p{margin:8px 0 0;color:var(--ink);font-size:15px;line-height:1.65}' +
      '.tw-h{position:relative;cursor:pointer}.tw-h>a::before{content:"";position:absolute;inset:0}' +   // 누름 칸은 ::before(::after 는 「→」 — 같은 자리를 써서 화살표가 카드 왼쪽 위에 떠 있었다, 2026-12-15)
      '.tw-h{display:flex;flex-direction:column;padding:18px 20px;border:1px solid var(--line);border-radius:10px;background:var(--card)}.tw-h:hover{border-color:var(--ink)}.tw-h b{font-size:13px;color:var(--cta,#C4561B)}' +
      '.tw-h ol{margin:10px 0 14px;padding-left:18px;font-size:14.5px;line-height:1.55;color:var(--ink)}.tw-h li{margin:0 0 6px}' +
      '.tw-h a{margin-top:auto;font-size:14px;font-weight:600;color:var(--ink);text-decoration:none}.tw-h a+a{margin-top:8px}.tw-h a::after{content:" →"}.tw-h a:hover{color:var(--cta,#C4561B)}' +
      '@media(max-width:900px){.tw-pick,.tw-how{grid-template-columns:1fr 1fr}.cat .pts{grid-template-columns:1fr 1fr}}' +
      '.tw-bks{display:grid;grid-template-columns:1fr 1fr;gap:16px}' +
      '.tw-bk{display:grid;grid-template-columns:132px 1fr;gap:22px;align-items:start;padding:22px;border:1px solid var(--line);border-radius:12px;background:var(--card)}' +
      '.tw-bk-cv img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:5px}' +
      '.tw-bk-t b{font-size:13px;color:var(--cta,#C4561B)}.tw-bk-t h3{margin:4px 0 8px;font-size:19px;line-height:1.3;letter-spacing:-.02em}.tw-bk-t h3 a{color:var(--ink);text-decoration:none}' +
      '.tw-bk-t p{margin:0 0 10px;font-size:14px;line-height:1.6;color:var(--dim)}.tw-bk-t small{display:block;font-size:13.5px;color:var(--ink)}' +
      '.tw-bk-go{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.tw-bk-go a{' + FRAME_BTN + ';font-size:14px;font-weight:600;text-decoration:none}' +
      '.tw-bk-buy{background:var(--ink);color:var(--bg)}.tw-bk-smp{' + FRAME_BTN2 + '}' +
      '@media(max-width:900px){.tw-bks{grid-template-columns:1fr}}' +
      '@media(max-width:600px){.tw-how{grid-template-columns:1fr}.tw-bk{grid-template-columns:96px 1fr;gap:14px;padding:16px}.tw-bk-t h3{font-size:17px}}' +
      '@media(max-width:600px){.wrap{padding-left:20px;padding-right:20px}.tw-q{min-height:0;padding:18px}.tw-q span{font-size:18px}.cat .pts{grid-template-columns:1fr}}' +
      /* 문항 고르기(C 탭 + D 한 줄 목록) */
      '#tw-list,.tw-sub,.tw-tabs,.tw-tools,.tw-rows,.tw-more,.tw-empty,.tw-note{font-family:"Pretendard Variable",Pretendard,sans-serif}' +
      '.tw-sub{margin:0 0 16px;font-size:16px;color:var(--dim)}' +
      '.tw-tabs{display:grid;grid-template-columns:minmax(max-content,15fr) minmax(max-content,15fr) 30fr 50fr;gap:8px;margin-bottom:14px}' +
      '.tw-t{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer}' +
      '.tw-t b{font-size:24px;letter-spacing:-.03em}.tw-t span{font-size:15px;color:var(--dim);white-space:nowrap}' +
      '.tw-t.on{background:var(--ink);color:var(--bg)}.tw-t.on span{color:inherit;opacity:.75}' +
      '.tw-tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px}' +
      '.tw-find{flex:1;min-width:220px;display:flex;align-items:center;gap:8px;padding:0 14px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--dim)}' +
      '.tw-find input{flex:1;min-width:0;border:0;background:none;padding:12px 0;font:inherit;font-size:16px;color:var(--ink);outline:0}' +
      '.tw-find:focus-within{box-shadow:0 0 0 2px var(--ink)}' +
      '.tw-seg{display:flex;padding:3px;border-radius:10px;background:var(--line2)}' +
      '.tw-seg button{padding:8px 13px;border:0;border-radius:8px;background:none;font:inherit;font-size:15px;font-weight:600;color:var(--dim);cursor:pointer}' +
      '.tw-seg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.08)}' +
      '.tw-rand{' + FRAME_BTN + ';' + FRAME_BTN2 + ';font:inherit;font-size:15px;font-weight:600;cursor:pointer}' +
      '.tw-rows{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:12px;background:var(--card);overflow:hidden}' +
      '.tw-rows li{display:grid;grid-template-columns:64px 180px minmax(0,1fr) 100px 104px;gap:16px;align-items:center;margin:0;padding:14px 22px;border-top:1px solid var(--line2)}' +
      '.tw-rows li:first-child{border-top:0}.tw-rows li[hidden]{display:none}' +
      '.tw-n{font-weight:800;font-size:15px;color:var(--cta,#C4561B);font-variant-numeric:tabular-nums}' +
      '.tw-ti{font-weight:700;font-size:16px;color:var(--ink);text-decoration:none}.tw-ti:hover{color:var(--cta,#C4561B)}' +
      '.tw-pv{font-size:15px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.tw-st{font-size:14px;color:#2E7D5B}' +
      '.tw-go{justify-self:end;white-space:nowrap;' + FRAME_BTN + ';background:var(--ink);color:var(--bg);font-size:15px;font-weight:600;text-decoration:none}' +
      '.tw-more{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:15px;color:var(--dim)}' +
      '.tw-more button{' + FRAME_BTN + ';' + FRAME_BTN2 + ';font:inherit;font-size:15px;cursor:pointer}' +
      '.tw-more[hidden],.tw-more button[hidden]{display:none}' +
      '.tw-empty{padding:24px 0;color:var(--dim)}.tw-note{margin-top:12px;font-size:14px;color:var(--dim)}' +
      '@media(max-width:900px){.tw-rows li{grid-template-columns:56px minmax(0,1fr) auto;gap:4px 12px}.tw-pv{grid-column:2;grid-row:2}.tw-st{grid-column:2;grid-row:3}.tw-st:empty{display:none}.tw-go{grid-column:3;grid-row:1/span 2}}' +
      '.tw-seg button,.tw-rand{white-space:nowrap}' +
      /* 폰: 탭은 2×2(번호 위 · 이름 아래), 찾기 칸은 한 줄 전체, 정렬 · 무작위는 그 아래 한 줄 */
      '@media(max-width:600px){.tw-tabs{grid-template-columns:1fr 1fr}.tw-t{flex-direction:column;gap:2px;padding:12px 14px}.tw-t b{font-size:22px}.tw-t span{white-space:normal}' +
        '.tw-find{flex:1 1 100%}.tw-seg{flex:1 1 auto}.tw-seg button{flex:1;padding:8px 6px}.tw-rows li{padding:12px 16px}}' +
  /* 읽기 · 듣기 쪽에서 더 쓰는 것(2026-11-21 「이에 맞춰 이런 스타일로 읽기 듣기」): 두 칸 카드 · 두 칸 탭 · 유형 칩 · 유형 글자 */
  '.tw-pick.two,.tw-tabs.two{grid-template-columns:1fr 1fr}' +
  '.tw-q.ex b::before{content:none}' +
  '.tw-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px;font-family:"Pretendard Variable",Pretendard,sans-serif}.tw-chips[hidden]{display:none}' +
  '.tw-chips button{padding:8px 12px;border:0;border-radius:8px;background:var(--card);font:inherit;font-size:15px;color:var(--ink);cursor:pointer}' +
  '.tw-chips button.on{background:var(--ink);color:var(--bg)}.tw-chips small{margin-left:5px;font-size:13px;opacity:.6}' +
  '.tw-st.ty{color:var(--dim)}' +
  '.tw-rows.np li{grid-template-columns:64px minmax(0,1fr) 200px 104px}';

/* 「한국어 · English」 · 「한국어. English.」 를 둘로 — 마지막 한글 뒤 첫 영어 문장에서 가른다 */
const faqT = (x, sep) => { const m = x.match(sep === ' ' ? /^([\s\S]*[가-힣][.)]?[.]?(?:\([^)]*\)\.)?) ((?:[A-Z\d][^가-힣]*(?:-다 style)?[^가-힣]*))$/ : /^(.*[가-힣][^·]*) · ([A-Z].*)$/); if (!m) throw new Error('두 말로 못 가른 글: ' + x); return TT(esc(m[1]), esc(m[2])); };
function twHub(items) {

  /* 영역 2 · TOPIK 쓰기 쪽(운영자 2026-11-21 「2번 ㄱㄱ」 — 따로 만든 쪽 중 1위, 4주 163명): 폰에서 번호 고르는 칸이 1,400px 아래였다.
     첫 화면에 51 · 52 · 53 · 54 네 칸 — 누르면 바로 그 번호 쓰기(앱). 긴 설명 두 문단 · 큰 단추 둘 · 단계 세 줄은 뺐다.
     책은 위에 한 줄(2026-10-31 「책 안내를 위로」 그대로 지키되 큰 카드 대신) + 맨 아래 카드 한 번. */
  const cnt = (q) => items.filter((x) => x.q === q).length;
  const first = (q) => items.find((x) => x.q === q)?.id || '';
  const qpick = '<div class="tw-pick">' + TW_QS.map((g) =>
    `<a class="tw-q" href="/?utm_source=hub#learn/topik/II/writing/${esc(first(g.q))}"><b>${g.q}</b><span>${esc(g.ko.replace(/^\d+번 · /, ''))}</span>` +
    `<small>${cnt(g.q)}문항 · ${g.pt}점${g.q >= 53 ? ' · AI 채점' : ''}</small><em>쓰기 시작</em></a>`).join('') + '</div>';
  const bookLine = '<p class="tw-books">' + TT('책으로 풀기', 'Workbooks') + ': ' + ['topik2-writing-51-52', 'topik2-writing-53-54'].map((id) => {
    const b = SHOPJ.books.find((x) => x.id === id);
    return `<a href="/shop/${id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=tw_top">${esc(id.endsWith('51-52') ? '51~52번' : '53~54번')} <span data-px="${esc(b.price)}">$${esc(b.price)}</span></a>`;
  }).join(' · ') + '</p>';
  /* 번호별 쓰는 법(운영자 2026-11-21 「밑에 쓰기 설명을 넣는 건 어때?」) — 카드 바로 아래, 같은 네 단. 시험 형식(분량 · 빈칸 수)은 공개된 TOPIK II 쓰기 형식 그대로, 요령은 일반적인 것만.
     더 자세한 글은 블로그 안내 글로(blog.js 에 있는 글만 — 없으면 빌드가 멈춘다). */
  const HOW = [
    [51, 'topik-writing-51-52-english', ['앞뒤 문장에서 단서 찾기', '-습니다 · -(으)세요 같은 말투 맞추기', '빈칸 ㄱ · ㄴ 은 한 문장씩 짧게']],
    [52, 'topik-writing-51-52-english', ['그러나 · 따라서 같은 이음말로 앞뒤 관계 보기', '글말 「-다」 체로 맞추기', '-기 때문에 · -(으)ㄹ 수 있다 같은 표현 쓰기']],
    [53, 'topik-writing-53-template', ['조사 대상 · 기관으로 시작', '늘었다 · 줄었다로 결과 비교', '원인이나 전망으로 마무리 · 200~300자']],
    [54, 'topik-writing-54-structure', ['서론: 주제를 한두 문장으로', '본론: 문제의 물음에 차례로 답하기', '결론: 내 생각 정리 · 600~700자 · 「-다」 체']],
  ];
  const howTo = '<h2 class="tw-how-h">번호별 쓰는 법 · How to write each one</h2><div class="tw-how">' + HOW.map(([q, gid, steps]) => {
    const g = BLOG_POSTS.find((x) => x.id === gid); if (!g) throw new Error('blog.js 에 없는 글: ' + gid);
    return `<div class="tw-h"><b>Q${q}</b><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><a href="${TW_GROUPS.find((x) => x.g.q === q).pages[0].url}">${TT('연습 50문제 모아 쓰기', 'All 50 tasks')}</a> <a href="/blog/${esc(gid)}.html">자세히 보기</a></div>`;
  }).join('') + '</div>';
  /* 우리 책 소개(운영자 2026-11-21 「책 소개도 밑에 넣자」) — 쓰는 법 바로 아래, 표지 · 한 줄 소개 · 쪽수 · 가격(반값 표시) · 책 보기 · 무료 샘플. 글 · 값은 docs/shop.json 그대로 */
  const twBooks = '<h2 class="tw-how-h">책으로 더 연습하기 · Workbooks</h2><div class="tw-bks">' + [['topik2-writing-51-52', 'Q51 · Q52'], ['topik2-writing-53-54', 'Q53 · Q54']].map(([id, qs]) => {
    const b = SHOPJ.books.find((x) => x.id === id); if (!b) throw new Error('shop.json 에 없는 책: ' + id);
    const u = `/shop/${id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=tw_books`;
    return `<div class="tw-bk"><a class="tw-bk-cv" href="${u}"><img src="${esc(b.coverImg)}" alt="${esc(b.title.ko)}" width="700" height="995" loading="lazy"></a><div class="tw-bk-t">` +
      `<b>${qs}</b><h3><a href="${u}">${TT(esc(b.title.ko), esc(b.title.en))}</a></h3><p>${TT(esc(b.page?.lead?.ko || b.sub.ko), esc(b.page?.lead?.en || b.sub.en))}</p>` +
      `<small>PDF · ${TT(esc(String(b.pages).replace(/\s*\(PDF\)/, '')), esc(String(b.pages).replace(/\s*\(PDF\)/, '').replace(/쪽/, ' pages')))} · <span data-px="${esc(b.price)}">$${esc(b.price)}</span></small>` +
      `<div class="tw-bk-go"><a class="tw-bk-buy" href="${u}">책 보기</a>${b.sample ? `<a class="tw-bk-smp" href="/assets/books/${id}/sample.pdf" download data-ev="샘플받기" data-ev-from="tw_books">무료 샘플 ${b.sample.pages}쪽</a>` : ''}</div></div></div>`;
  }).join('') + '</div>';
  /* 문항 고르기(운영자 2026-11-21 「C+D 좋아 · 문제가 많아서 정렬 방식을 고민해야」 → 시안 「이거 좋다」):
     C = 51~54 탭(칸 크기 = 배점), D = 한 줄 목록(번호 · 제목 · 지문 앞부분 · 쓰기). 200문항을 다 펼치지 않고 번호마다 8개씩 + 「더 보기」.
     전부 HTML 에 그려 둔다(검색 엔진이 문항 쪽 링크를 다 본다 · JS 가 없으면 그냥 다 보인다). 탭 · 찾기 · 정렬은 /tw-list.js.
     「본 것」은 앱이 이 브라우저에 적는 연 문항(cp-tw-seen) 그대로 — 기기마다 따로다. */
  const pv = (x) => clip(String(x.passage || '').replace(/^다음을 참고하여\s*/, '').replace(/\s+/g, ' '), 70);
  const twList = '<h2 class="tw-how-h" id="tw-list">문항 고르기 · All tasks</h2><p class="tw-sub">번호를 누르면 그 번호 문항만 보여요. 칸 크기는 배점이에요.</p>' +
    '<div class="tw-tabs" role="tablist">' + TW_QS.map((g, i) =>
      `<button type="button" role="tab" class="tw-t${i ? '' : ' on'}" data-q="${g.q}" aria-selected="${i ? 'false' : 'true'}"><b>${g.q}</b><span>${esc(g.ko.replace(/^\d+번 · /, ''))} · ${g.pt}점${g.q >= 53 ? ' · AI' : ''}</span></button>`).join('') + '</div>' +
    '<div class="tw-tools"><label class="tw-find"><span aria-hidden="true">⌕</span><input type="search" id="twFind" placeholder="주제로 찾기 (예: 아르바이트, 도서관)" aria-label="문항 찾기 · Search tasks"></label>' +
    '<div class="tw-seg" role="group" aria-label="정렬 · Sort"><button type="button" class="on" data-f="all">번호순</button><button type="button" data-f="new">안 본 것</button><button type="button" data-f="seen">본 것</button></div>' +
    '<button type="button" class="tw-rand" id="twRand">무작위 한 문제</button></div>' +
    '<ol class="tw-rows" id="twRows" data-seen="cp-tw-seen">' + items.map((x) => {
      const n = x.id.replace(/^w(\d+)-(\d+)$/, (_, a, b) => `${a}-${b.padStart(2, '0')}`);
      return `<li data-q="${x.q}" data-id="${esc(x.id)}" data-s="${esc((x.title + ' ' + (TW_EN.title[x.title] || '') + ' ' + (x.passage || '')).toLowerCase())}"><span class="tw-n">${esc(n)}</span>` +
        `<a class="tw-ti" href="${TW_AT.get(x.id)}#${esc(x.id)}">${twT('title', x.title)}</a><span class="tw-pv">${esc(pv(x))}</span><span class="tw-st"></span>` +
        `<a class="tw-go" href="/?utm_source=hub#learn/topik/II/writing/${esc(x.id)}">쓰기</a></li>`;
    }).join('') + '</ol>' +
    '<div class="tw-more" id="twMore" hidden><span id="twCount"></span><button type="button" id="twMoreBtn">더 보기 ↓</button></div>' +
    '<p class="tw-empty" id="twEmpty" hidden>맞는 문항이 없어요. 다른 낱말로 찾아보세요.</p>' +
    '<p class="tw-note">' + TT('「본 것」은 이 기기(브라우저)에 저장돼요.', 'Seen marks stay on this device.') + '</p>';
  /* 자주 묻는 질문(2026-11-25 쓰기 집중 2단계 — ChatGPT · Bing 손님이 쓰기 쪽에 가장 오래 머문다. AI 답변이 그대로 옮기기 좋게 질문 · 짧은 답).
     시험 형식은 공개된 TOPIK II 쓰기 형식(문항 넷 · 배점 51·52 10점 · 53 30점 · 54 50점, 53 200~300자 · 54 600~700자, 쓰기 시간 50분)만 — 다른 사실은 적지 않는다.
     화면 글과 FAQPage JSON-LD 가 같은 글(TW_FAQ 하나에서) */
  const TW_FAQ = [
    ['TOPIK II 쓰기는 몇 문항이고 몇 점인가요? · How many writing questions are there?', `51 · 52 · 53 · 54번 네 문항이에요. 배점은 ${TW_QS.map((g) => `${g.q}번 ${g.pt}점`).join(' · ')}, 합 100점이에요. Four questions: ${TW_QS.map((g) => `Q${g.q} ${g.pt} pts`).join(', ')} (100 in total).`],
    ['쓰기 시간은 얼마나 되나요? · How long is the writing section?', 'TOPIK II 1교시에 듣기 뒤에 이어서 50분이에요. 51 · 52번은 빨리 끝내고 53 · 54번에 시간을 많이 두세요. 50 minutes, right after listening in the first session.'],
    ['53번 · 54번은 몇 자를 써야 하나요? · How long should Q53 and Q54 be?', '53번은 200~300자, 54번은 600~700자예요(띄어쓰기 포함). 두 문항 모두 「-다」 체로 써요. Q53: 200–300 characters; Q54: 600–700 characters, in the formal -다 style.'],
    ['51번 · 52번은 어떻게 쓰나요? · How do I answer Q51 and Q52?', '빈칸 ㉠ · ㉡ 에 알맞은 문장을 한 문장씩 써요. 51번은 실용문(안내 · 문자)이라 말투(-습니다 · -(으)세요)를 앞뒤에 맞추고, 52번은 설명문이라 「-다」 체로 써요. Write one sentence per blank, matching the style around it.'],
    ['치즈감자에서는 어떻게 연습하나요? · How can I practise here?', `창작 연습 문항 ${items.length}개(번호별 50개)가 있고, 문항 쪽에서 바로 쓰면 글자 수를 세 줘요. 모범답안 · 채점 포인트는 모두 무료, 53 · 54번 AI 채점은 Pro 기능이에요. 기출 문제가 아니에요. ${items.length} original practice tasks, free model answers, AI scoring for Q53–54 with Pro.`],
  ];
  const twFaq = '<h2 class="tw-how-h">자주 묻는 질문 · FAQ</h2><div class="tw-faq">' + TW_FAQ.map(([q, a]) => `<details><summary>${faqT(q, ' · ')}</summary><p>${faqT(a, ' ')}</p></details>`).join('') + '</div>';
  const smp = items.find((x) => x.q === 51), w = (n) => tx(n);
  const fig = `<section class="hk-try" translate="no"><p class="hk-try-h"><b>${TT('51번 문항 하나', 'A Q51 task')}</b><span>${esc(w(smp.title))}</span></p><p class="hk-try-q" style="font-size:16px;font-weight:500">${esc(smp.passage)}</p>` +
    `<details class="tw-ans"><summary>${TT('모범답안 보기', 'Show a model answer')}</summary>${smp.blanks.map((b) => `<p class="hk-try-w"><b>${esc(b.mark)} ${esc(b.answers[0])}</b><br>${twT('point', b.point)}</p>`).join('')}</details><p class="hk-try-f"><a href="/?utm_source=hub#learn/topik/II/writing/${esc(smp.id)}">${TT('직접 써 보기 →', 'Write it yourself →')}</a></p></section>`;
  const body = [
    '<nav class="crumb"><a href="/">치즈감자</a> › TOPIK 쓰기</nav>',
    hkTop({ h1: TT('TOPIK 쓰기', 'TOPIK writing'), n: items.length,
      lead: TT('번호를 고르면 바로 써요. 모범답안은 모두 무료, 53 · 54번 AI 채점은 Pro예요. 기출이 아닌 창작 문항이에요.', 'Pick a question and start writing. Model answers are free; AI scoring for Q53–54 is Pro. All tasks are original, not past papers.'),
      btns: [['#tw-list', TT('문항 고르기', 'Choose a task'), 1], ['/topik-writing/topik2-54.html', TT('54번 모범답안 읽기', 'Read a Q54 model answer')]], fig,
      nums: [[4, TT('문항 (51 · 52 · 53 · 54번)', 'questions (Q51–54)')], [TT('50분', '50 min'), TT('쓰기 시간', 'writing time')], [TT('100점', '100 pts'), TT('10 · 10 · 30 · 50점', '10 + 10 + 30 + 50')], [items.length, TT('연습 문항, 번호마다 50개', 'practice tasks, 50 for each question')]] }),
    qpick,
    bookLine,
    howTo,
    twList,
    twBooks,
    twGuides(),
    twFaq,
    leadSample('topik2-writing-51-52', 'tw'),
    '<p class="hub-note"><a href="/?lt=1&utm_source=hub">' + TT('레벨이 궁금하면 3분 레벨테스트 →', 'Not sure of your level? Take the 3-minute test →') + '</a></p>',
    hubNext('/topik-writing/', 3),
  ].join('\n');

  return page({
    url: '/topik-writing/', kind: 'website', extraHead: hubHreflang('/topik-writing/') + '<script src="/sale.js" defer></script><script src="/tw-list.js" defer></script>',
    /* 요즘 모양(운영자 2026-11-21 「많이 촌스러워 · 제발 요즘 스타일로」 — 애플 · 앤키 참고): 검정 테두리 상자 대신 그림자 없는 듯한 흰 큰 카드 · 넉넉한 여백,
       번호는 작은 주황 글, 제목은 크게, 아래 「쓰기 시작 →」. 문항 목록은 칩(테두리 알약) 대신 세 단 글자 목록. 이 쪽은 목록 쪽이라 넓은 폭(1120 + 40). */
    extraCss: HUB_MODERN_CSS,
    /* 「토픽 쓰기 연습」「topik 쓰기 연습 문제」가 우리 쪽으로 클릭이 나는 질의(Search Console 2026-10-18: 클릭률 15~31%, 순위 5~9) — 제목에 「토픽」을 같이 둔다 */
    /* 2026-11-04 운영자 「토픽 쓰기 제목 설명 고쳐줘」 — 검색 노출 84회에 클릭 12회(14%): 사람들이 치는 말 「토픽 쓰기 연습 문제」를 앞에 두고, 무료 모범답안 · 가입 없이 · 영어 검색어(TOPIK II writing practice)를 더한다. 기출 문제라고 쓰지 않는다(창작 문항) */
    title: `토픽 쓰기 연습 문제 ${items.length}개, 모범답안 무료 — TOPIK II 51~54번 | CheesePotato`,
    desc: clip(`토픽 쓰기 연습 문제 ${items.length}개. TOPIK II writing 51·52·53·54번을 유형별로 풀고, 모범답안(무료)과 채점 기준 · 감점 요인을 바로 확인하세요. 53·54번 AI 채점은 Pro. 가입 없이 시작. 기출이 아닌 창작 문항입니다.`),
    body,
    jsonld: [crumbLd([['치즈감자', '/'], ['TOPIK 쓰기', '/topik-writing/']]),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: TW_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  });
}

/* ── TOPIK 읽기 ─────────────────────────────────────────────── */
/* 문항마다(409개) 제 주소를 가진 쪽을 낸다 — topik-writing/ 과 같은
   생각이다. 지문·보기·정답·해설이 이미 쪽 안에 다 있어서, AI 답변
   엔진이 클릭 한 번 없이도 이 쪽 하나로 완결된 답을 인용할 수 있다.
   "직접 풀어보기" 는 문항 번호까지 들고 가서(#learn/topik/<시험>/
   reading/<id>) 앱이 목록이 아니라 그 문제를 바로 열게 한다
   (tqOpenOne, app.module.js) — topik-writing 을 고칠 때 알게 된 것과
   같은 실수(목록으로 떨어뜨리기)를 처음부터 안 하려는 것이다. */
const trTypeMap = (bp) => Object.fromEntries(bp.map((b) => [b.type, { ko: b.ko, en: b.en }]));
const TR_TYPES = { I: trTypeMap(TOPIK_BLUEPRINT), II: trTypeMap(TOPIK2_BLUEPRINT) };
const TR_ORDER = { I: [...new Set(TOPIK_BLUEPRINT.map((b) => b.type))],
                   II: [...new Set(TOPIK2_BLUEPRINT.map((b) => b.type))] };
/* II 는 우리가 매긴 난이도 구간이다(3~6급이 총점으로 갈리는 실제 시험과
   달리 문항마다 급을 못 박을 수 없다) — app.module.js 의 TQ_EXAMS 와
   같은 문구를 쓴다. */
const trGradeTx = (exam, g) => (exam === 'I'
  ? { ko: `${g}급`, en: `Level ${g}` }
  : { ko: `${g}급 수준`, en: `Level ${g}` });

/* 보기 넷 + 접어 둔 정답 · 해설(운영자 지적 2026-10-01: 문제 쪽이 들어오자마자 정답을 칠해 보여 줬다).
   검색으로 들어온 학생이 먼저 풀어 보게 정답은 <details> 안에 — 글은 그대로 쪽에 있어 검색에도 읽힌다. */
const ONUM = ['①', '②', '③', '④', '⑤'];
function optsAndAnswer(options, answer, whyKo, whyEn) {
  return `<ul class="opts" role="none" data-ans="${answer}">` + options.map((o, i) => `<li tabindex="0" role="button"><span class="onum">${ONUM[i] || i + 1}</span>${esc(o)}</li>`).join('') + '</ul>' +
    '<details class="ans-box"><summary>정답과 해설 보기 <small>Show answer</small></summary>' +
    `<p class="ans-right"><b>정답 ${ONUM[answer] || answer + 1}</b> ${esc(options[answer])}</p>` +
    `<div class="ex">${esc(whyKo)}</div>` + (whyEn ? `<div class="ex" lang="en">${esc(whyEn)}</div>` : '') + '</details>';
}
/* 문항 쪽 사전식 곁칸(운영자 2026-11-22 시안 B 「B로 가자 · 더 깔끔하게 · 박스든지」) — 사전 · 문법 쪽과 같은 두 칸.
   본문: 문제 → 「← 앞 문제 · 다음 문제 →」(같은 시험 · 같은 유형, 모음 쪽과 같은 차례). 곁칸: 상자 셋 — 같은 유형 목록 · 더 풀기 · 책.
   전에는 한 문제를 풀면 앱으로 가는 검정 큰 단추뿐이라 검색으로 온 사람이 갈 곳이 없었다. */
const TQ_BOOK = { r: { I: 'topik1-reading-mock', II: 'topik2-vocab-1000' }, l: { I: 'topik1-vocab', II: 'topik2-vocab-1000' },
  w: { 51: 'topik2-writing-51-52', 52: 'topik2-writing-51-52', 53: 'topik2-writing-53-54', 54: 'topik2-writing-53-54' },
  e: { reading: 'topik1-vocab', listening: 'topik1-vocab' } };   // EPS 책은 아직 없다 — EPS 가 TOPIK I 수준이라 초급 단어장
const TQ_DIR = { r: 'topik-reading', l: 'topik-listening', w: 'topik-writing', e: 'eps-topik' };
const TQ_KO = { r: '읽기', l: '듣기', w: '쓰기', e: 'EPS-TOPIK' };
const tqSort = (a, b) => a.slot - b.slot || a.id.localeCompare(b.id);
const twN = (x) => Number(x.id.split('-').pop());   // w51-7 → 7
function tqFrame({ it, kind, list, label, main, appHref, typeKo }) {
  const dir = TQ_DIR[kind];
  const href = (x) => `/${dir}/${esc(x.id)}.html`;
  /* 쓰기는 번호(51~54)가 곧 유형 — 같은 번호끼리, 문항 차례대로 */
  const same = kind === 'w' ? list.filter((x) => x.q === it.q).sort((a, b) => twN(a) - twN(b))
    : kind === 'e' ? list.filter((x) => x.sec === it.sec && x.type === it.type).sort((a, b) => epsNo(a) - epsNo(b))
    : list.filter((x) => x.exam === it.exam && x.type === it.type).sort(tqSort);
  const lab = (x) => (kind === 'w' ? twT('title', x.title) : esc(label(x)));
  const num = (x) => (kind === 'w' ? `${twN(x)}` : kind === 'e' ? `${epsNo(x)}` : `${x.slot}번`);
  const bookId = TQ_BOOK[kind][kind === 'w' ? it.q : kind === 'e' ? it.sec : it.exam];
  const i = same.findIndex((x) => x.id === it.id), prev = same[i - 1], next = same[i + 1];
  const nav = `<nav class="tq-nav">${prev ? `<a href="${href(prev)}"><b>← 앞 문제</b>${lab(prev)}</a>` : '<span></span>'}` +
    `${next ? `<a href="${href(next)}"><b>다음 문제 →</b>${lab(next)}</a>` : ''}</nav>`;
  const from = Math.max(0, Math.min(i - 2, same.length - 6));
  const pick = same.slice(from, from + 6);
  const b = SHOPJ.books.find((x) => x.id === bookId);
  if (!b) throw new Error('shop.json 에 없는 책: ' + bookId);
  const bu = `/shop/${b.id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=t${kind}_side`;
  const side =
    `<section class="tq-box"><h3>같은 유형 <small>${esc(typeKo)} · ${same.length}문항</small></h3><ol class="tq-list">` +
      pick.map((x) => `<li${x.id === it.id ? ' class="on" aria-current="page"' : ''}><a href="${href(x)}"><span>${num(x)}</span><bdi>${lab(x)}</bdi></a></li>`).join('') +
      `</ol><a class="tq-all" href="/${dir}/">${TQ_KO[kind]} 문항 전부 보기 →</a></section>` +
    '<section class="tq-box"><h3>더 풀기</h3><ul class="tq-go">' +
      `<li><a href="${appHref}">${kind === 'w' ? '이 문항 앱에서 써 보기' : '이 유형 앱에서 이어 풀기'}<span>→</span></a></li>` +
      (kind === 'w' ? '<li><a href="/blog/topik-writing-score-tips.html">쓰기 점수 올리는 법 · 안내 글<span>→</span></a></li>' : '') +
      `<li><a href="/?lt=1&amp;utm_source=t${kind}">내 한국어 레벨 재기 · 3분<span>→</span></a></li>` +
      (kind === 'e' ? '<li><a href="/#learn/eps">EPS 모의고사 · 70분<span>→</span></a></li>' : '<li><a href="/exam-room/">TOPIK 시험장 · 실제 시간대로<span>→</span></a></li>') + '</ul></section>' +
    `<section class="tq-box tq-bk"><h3>책으로 이어서</h3><div class="tq-bkin"><a href="${bu}"><img src="${esc(b.coverImg)}" alt="" width="56" height="80" loading="lazy"></a>` +
      `<div><b>${esc(b.title.ko)}</b><small>PDF · $${esc(b.price)}</small><a class="tq-bkgo" href="${bu}">책 보기 →</a>` +
      (b.sample ? `<a class="tq-smp" href="/assets/books/${b.id}/sample.pdf" download data-ev="샘플받기" data-ev-from="t${kind}_side">무료 샘플 ${b.sample.pages}쪽</a>` : '') + '</div></div></section>';
  return `<div class="dx-lay"><article class="dx">${main}\n${nav}</article><aside class="dx-side tq-side">${side}</aside></div>`;
}
const TQ_CSS = [
  '@media(min-width:901px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}',
  '.dx-lay{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:56px;align-items:start}.dx{min-width:0;max-width:760px}',
  FRAME_H1('.dx>h1'),   // 문항 제목 30 → 틀 A(쓰기 · 읽기 · 듣기 · EPS 한 문항 같이)
  `.tq-app{${FRAME_BTN};margin:18px 0 0;${FRAME_BTN2};text-decoration:none;font-size:14.5px}.tq-app:hover{background:rgba(var(--ink-rgb),.1)}`,
  '.tq-nav{display:flex;justify-content:space-between;gap:16px;margin:26px 0 0;padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}',
  '.tq-nav a{flex:0 1 auto;min-width:0;color:var(--ink);text-decoration:none;font-size:15px;line-height:1.45}.tq-nav a:hover{text-decoration:underline}.tq-nav a+a,.tq-nav span+a{text-align:right}',
  '.tw-note{margin:8px 0 0;font-size:13px;color:var(--dim)}.tw-ans{margin-top:22px}.tw-ans summary small{font-weight:500;color:var(--dim);margin-left:6px}',
  '.tq-nav b{display:block;font-size:12.5px;color:var(--dim);font-weight:600}',
  '.tq-lis{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:18px 0 10px;padding:14px 16px;border:1.5px solid var(--ink);border-radius:8px;background:var(--card)}',
  '.tq-lis span{font-size:14px;color:var(--dim)}',
  '.tq-play{display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:0 18px;border:0;border-radius:8px;background:var(--ink);color:var(--bg);font:inherit;font-weight:700;font-size:15px;cursor:pointer}',
  '.tq-play .wd-say-i{border-left-color:var(--bg)}.tq-play.on{outline:2px solid var(--brand,#e4631f);outline-offset:2px}',
  '.tq-scr{margin:0 0 4px}.tq-scr>summary{cursor:pointer;padding:6px 0;font-size:14px;font-weight:700;color:var(--dim)}.tq-scr>summary:hover{color:var(--ink)}',
  /* 곁칸 상자 — 얇은 줄 · 작은 모서리, 머리 줄 아래로 한 줄씩(디자인 약속: 그림자 · 알약 없음) */
  '.tq-side{position:sticky;top:88px;font-size:14.5px}',
  '.tq-box{margin:0 0 14px;border:1px solid var(--line);border-radius:10px;background:var(--card);overflow:hidden}',
  '.tq-box h3{margin:0;padding:11px 16px;font-size:13.5px;font-weight:800;border-bottom:1px solid var(--line)}.tq-box h3 small{display:block;margin-top:2px;font-weight:500;font-size:12.5px;color:var(--dim)}',
  '.tq-list,.tq-go{margin:0;padding:0;list-style:none}.tq-list li+li,.tq-go li+li{border-top:1px solid var(--line)}',
  '.tq-list a,.tq-go a{display:flex;gap:10px;padding:9px 16px;color:var(--ink);text-decoration:none;line-height:1.4}.tq-list a:hover,.tq-go a:hover{background:var(--soft)}',
  '.tq-list a>span{flex:none;width:34px;color:var(--dim);font-size:13px;padding-top:1px}',
  '.tq-list li.on a{font-weight:800;box-shadow:inset 3px 0 0 var(--ink);background:var(--soft)}',
  '.tq-go a{justify-content:space-between}.tq-go span{color:var(--dim)}',
  '.tq-all{display:block;padding:10px 16px;border-top:1px solid var(--line);font-size:12.5px;color:var(--dim);text-decoration:none}.tq-all:hover{color:var(--ink)}',
  '.tq-bkin{display:flex;gap:14px;padding:14px 16px}.tq-bkin img{display:block;width:56px;height:auto;border:1px solid var(--line);border-radius:5px}',
  '.tq-bkin b{display:block;font-size:14px;line-height:1.4}.tq-bkin small{display:block;margin:2px 0 8px;color:var(--dim);font-size:12.5px}',
  '.tq-bkin a.tq-bkgo{display:block;font-weight:700;color:var(--orange-deep,#AE4710);text-decoration:none}.tq-smp{display:block;margin-top:4px;font-size:12.5px;color:var(--dim)}',
  '@media(max-width:900px){.dx-lay{grid-template-columns:minmax(0,1fr);gap:28px}.tq-side{position:static}}',
  /* 쪽에서 바로 쓰기 칸(2026-11-25) — 종이 느낌 칸, 글자 수가 범위 안이면 잉크, 넘치거나 모자라면 흐리게 */
  '.tw-pad{margin:18px 0 0;border:1px solid var(--ink);border-radius:10px;background:var(--surface,#fff);padding:12px}.tw-pad label{display:flex;align-items:center;gap:8px;margin:0 0 8px}.tw-pad label b{flex:none}',
  '.tw-pad .tw-in{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;padding:10px 12px;font:inherit;font-size:16px;line-height:1.7;background:var(--bg,#fff);color:var(--ink);resize:vertical}.tw-pad .tw-in:focus{outline:2px solid var(--ink);outline-offset:1px}',
  '.tw-cnt{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 12px;align-items:center;margin:8px 0 0!important;font-size:13.5px;color:var(--dim)}.tw-cnt b{color:var(--ink)}.tw-cnt.ok b{text-decoration:underline;text-decoration-thickness:2px}.tw-cnt.over b{color:#B3261E}',
  '.tw-go-app{font-weight:700;color:var(--ink);text-decoration:underline;text-underline-offset:4px}',
].join('');

function trPage(it) {
  const tx = TR_TYPES[it.exam][it.type] || { ko: it.type, en: it.type };
  const grade = trGradeTx(it.exam, it.grade);
  const examName = `TOPIK ${it.exam}`;
  const title = `TOPIK ${it.exam} 읽기 ${it.slot}번 연습 — ${it.topic} | CheesePotato`;
  const desc = clip(`TOPIK ${it.exam} 읽기 ${it.slot}번 유형 연습 문항. ${tx.ko} — ${it.topic}. ` +
    '기출이 아닌 창작 문항이고 정답과 해설이 함께 있습니다.');

  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/topik-reading/">TOPIK 읽기</a> › ${esc(examName)}</nav>`,
    `<span class="badge">${esc(grade.ko)} · ${esc(tx.ko)}</span>`,
    `<h1>${esc(it.topic)}</h1>`,
    `<p class="sub">${esc(examName)} ${it.slot}번 · ${esc(tx.ko)} · ${esc(tx.en)} · <span class="orig">치즈감자 창작 문항 · 기출 아님</span></p>`,   // 쪽에서도 보이게(전엔 검색 설명에만, 2026-11-22)
    `<div class="ex">${ulMark(it.passage, it.mark)}</div>`,
    `<p class="desc">${esc(it.question)}</p>`,
    ...(it.sentence ? [`<p class="tr-sen">${esc(it.sentence)}</p>`] : []),   // 「문장이 들어갈 자리」의 넣을 문장 — 빠져 있어 풀 수 없었다(2027-01-01)
    optsAndAnswer(it.options, it.answer, it.why),
    `<a class="tq-app" href="${TR_AT.get(it.id)}#${esc(it.id)}">${TT('이 유형 문제 모아 풀기 →', 'More questions of this type →')}</a>`,
  ].join('\n');
  const body = tqFrame({ it, kind: 'r', list: TR_ALL, label: (x) => x.topic, main, typeKo: tx.ko,
    appHref: `/#learn/topik/${esc(it.exam)}/reading/${esc(it.id)}` });

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': `${SITE}/topik-reading/${it.id}.html`,
      name: `TOPIK ${it.exam} 읽기 ${it.slot}번 — ${it.topic}`,
      description: it.question,
      inLanguage: 'ko',
      learningResourceType: 'exercise',
      educationalLevel: grade.en,
      teaches: `TOPIK ${it.exam} reading`,
      isAccessibleForFree: true,
    },
    crumbLd([['치즈감자', '/'], ['TOPIK 읽기', '/topik-reading/'], [it.topic, null]]),
  ];
  return page({ url: `/topik-reading/${it.id}.html`, canon: TR_AT.get(it.id), title, desc, body, jsonld, extraCss: TQ_CSS + TR_SEN });
}
const TR_SEN = '.tr-sen{margin:0 0 14px!important;padding:12px 16px;border:1.5px solid var(--ink);border-radius:8px;font-size:17px;line-height:1.7;color:var(--ink)}';

/* ── 읽기 묶음 쪽(운영자 2027-01-01 시안 A) ── 시험 번호 묶음(31~33번 …) 52개, 한 쪽에 20문제씩.
   한 문제 한 쪽(2,111쪽)이 서로 비슷해 구글이 안 실어 줬다 → 이 쪽들을 대표로 삼고, 한 문제 쪽은 주소만 살려 둔다
   (canonical 이 여기를 가리키고 사이트맵에서 뺌 — 앱 · 사전 · 문법의 예문 링크가 아직 그 주소를 쓴다).
   푸는 법은 docs/topik-reading-how.json(묶음 「시험-첫 번호」 → 세 줄, 한 · 영). */
const TR_PER = 20;
const TR_HOW = JSON.parse(readFileSync(join(ROOT, 'docs/topik-reading-how.json'), 'utf8'));
const TR_GROUPS = [['I', TOPIK_BLUEPRINT, TOPIK_READING], ['II', TOPIK2_BLUEPRINT, TOPIK2_READING]].flatMap(([exam, bp, items]) => bp.map((b) => {
  const list = items.filter((x) => x.slot >= b.from && x.slot <= b.to).sort(tqSort);
  const no = b.from === b.to ? `${b.from}` : `${b.from}~${b.to}`;
  const base = `/topik-reading/topik${exam === 'I' ? 1 : 2}-${no.replace('~', '-')}`;
  const how = TR_HOW[`${exam}-${b.from}`]; if (!how) throw new Error(`푸는 법이 없는 묶음: ${exam}-${b.from}`);
  const pages = []; for (let i = 0; i < list.length; i += TR_PER) pages.push({ url: `${base}${i ? `-p${i / TR_PER + 1}` : ''}.html`, at: i, items: list.slice(i, i + TR_PER) });
  return { exam, b, no, list, how, pages };
}));
const TR_AT = new Map(TR_GROUPS.flatMap((g) => g.pages.flatMap((p) => p.items.map((x) => [x.id, p.url]))));
{ const lost = [...TOPIK_READING, ...TOPIK2_READING].filter((x) => !TR_AT.has(x.id)); if (lost.length) throw new Error('묶음에 안 든 읽기 문항: ' + lost.map((x) => x.id)); }
const TR_CSS = [
  '.tr-how{margin:22px 0 0}.dx .tr-how h2,.dx .tr-h{margin:0 0 8px;font-size:20px;color:var(--ink)}.tr-how ol{margin:0;padding-left:22px;font-size:16px;line-height:1.75}',
  '.dx .tr-h{margin:34px 0 0;padding-bottom:10px;border-bottom:1.5px solid var(--ink)}.tr-h small{margin-left:8px;font-size:14px;font-weight:500;color:var(--dim)}',
  '.tr-qs{list-style:none;margin:0;padding:0}.tr-q{display:grid;grid-template-columns:34px minmax(0,1fr);padding:20px 0;border-bottom:1px solid var(--line);scroll-margin-top:80px}.tr-q>b{font-size:17px;line-height:1.7}',
  '.tr-p{margin:0 0 12px!important;font-size:17px;line-height:1.75;color:var(--ink);white-space:pre-line}.tr-qq{margin:0 0 10px!important;font-size:15px;color:var(--dim)}',
  '.tr-q .opts{display:grid;gap:8px;margin:0!important}.tr-q .opts.o4{grid-template-columns:repeat(4,1fr)}.tr-q .opts.o2{grid-template-columns:1fr 1fr}.tr-q .opts li{display:flex;align-items:center;gap:8px;margin:0!important;padding:10px 12px;min-height:44px}',
  '.tr-q .ans-box{margin:10px 0 0;padding:0;border:0;background:none}.tr-q .ans-box summary{padding:6px 0;font-size:13.5px;color:var(--dim)}',
  '.tr-w{display:grid;grid-template-columns:repeat(4,1fr);gap:0 20px;margin:0}.tr-w div{display:flex;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14.5px}.tr-w dt{font-weight:800;white-space:nowrap}.tr-w dd{margin:0;color:var(--dim)}',
  '.tr-w.two{grid-template-columns:1fr 1fr}.tr-w.two dt{white-space:normal}.tr-w.two dd::before{content:"= "}',
  '.tr-side li.on a{font-weight:800;box-shadow:inset 3px 0 0 var(--ink);background:var(--soft)}',
  '@media(max-width:600px){.tr-q{grid-template-columns:28px minmax(0,1fr)}.tr-q .opts.o4{grid-template-columns:1fr 1fr}.tr-q .opts.o2{grid-template-columns:1fr}.tr-w{grid-template-columns:1fr 1fr}.tr-w.two{grid-template-columns:1fr}.tr-h small{display:block;margin:4px 0 0}}',
].join('');
const trQno = (g) => TT(`${g.no}번`, `Q${g.no.replace('~', '–')}`);
const trGName = (g) => TT(esc(g.b.ko), esc(g.b.en));
/* 답으로 나오는 낱말(짧은 답이 우리 낱말장에 있는 묶음) · 비슷한 말 짝(밑줄 문항) — 없으면 칸을 안 둔다 */
function trWords(g, p) {
  if (g.b.type === 'paraphrase') {
    const l = [...new Map(p.items.filter((x) => x.mark).map((x) => [x.mark, x])).values()];
    return `<h2 class="tr-h">${TT('비슷한 말 짝', 'Pairs with the same meaning')}</h2><dl class="tr-w two">` + l.map((x) => `<div><dt>${esc(x.mark)}</dt><dd>${esc(x.options[x.answer])}</dd></div>`).join('') + '</dl>';
  }
  if (g.b.type !== 'theme' && g.b.type !== 'feeling') return '';
  const l = [...new Set(g.list.map((x) => x.options[x.answer]))].map((h) => [h, (VOC.get(h)?.e || VOCAB2.find((v) => v.h === h)?.e || '').split(';')[0]]).filter((x) => x[1]);
  return l.length < 8 ? '' : `<h2 class="tr-h">${TT('답으로 나오는 낱말', 'Words that come up as answers')}</h2><dl class="tr-w">` + l.slice(0, 24).map(([h, e]) => `<div><dt>${esc(h)}</dt><dd>${esc(e)}</dd></div>`).join('') + '</dl>';
}
function trGroupPage(g, k) {
  const p = g.pages[k], n = g.list.length, last = p.at + p.items.length, ex = `TOPIK ${g.exam}`;
  const cnt = {}; p.items.forEach((x) => (cnt[x.question] = (cnt[x.question] || 0) + 1));
  const ask = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];   // 발문은 거의 같다 — 위에 한 번, 다른 것만 문항에
  const qs = p.items.map((x, i) => {
    const w = Math.max(...x.options.map((o) => o.length));
    return `<li class="tr-q" id="${esc(x.id)}"><b>${p.at + i + 1}</b><div><p class="tr-p">${ulMark(x.passage, x.mark)}</p>` +
      (x.question !== ask ? `<p class="tr-qq">${esc(x.question)}</p>` : '') + (x.sentence ? `<p class="tr-sen">${esc(x.sentence)}</p>` : '') +
      optsAndAnswer(x.options, x.answer, x.why).replace('class="opts"', `class="opts${w <= 7 ? ' o4' : w <= 16 ? ' o2' : ''}"`) + '</div></li>';
  }).join('\n');
  const pg = (q, t) => (q ? `<a href="${q.url}"><b>${t}</b>${q.at + 1} ~ ${q.at + q.items.length}</a>` : '<span></span>');
  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/topik-reading/">TOPIK 읽기</a> › ${ex}</nav>`,
    `<h1>${trQno(g)} · ${trGName(g)}</h1>`,
    `<p class="sub">${TT(`${ex} 읽기 · 연습 ${n}문제 · 정답과 해설`, `${ex} reading · ${n} practice questions · answers explained`)} · <span class="orig">치즈감자 창작 문항 · 기출 아님</span></p>`,
    `<section class="tr-how"><h2>${TT('푸는 법', 'How to solve')}</h2><ol>${g.how.map(([a, b]) => `<li>${TT(esc(a), esc(b))}</li>`).join('')}</ol></section>`,
    `<h2 class="tr-h">${TT(`연습 ${p.at + 1}~${last}`, `Practice ${p.at + 1}–${last}`)}<small>${esc(ask)} ${TT('보기를 누르면 바로 채점돼요.', 'Tap an option to check it.')}</small></h2>`,
    `<ol class="tr-qs">${qs}</ol>`,
    g.pages.length > 1 ? `<nav class="tq-nav">${pg(g.pages[k - 1], TT('← 앞 문제', '← Previous'))}${pg(g.pages[k + 1], TT('다음 문제 →', 'Next →'))}</nav>` : '',
    trWords(g, p),
  ].join('\n');
  const b = SHOPJ.books.find((x) => x.id === TQ_BOOK.r[g.exam]), bu = `/shop/${b.id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=tr_side`;
  const side = `<section class="tq-box tr-side"><h3>${TT(`${ex} 읽기 유형`, `${ex} reading types`)}</h3><ul class="tq-go">` +
    TR_GROUPS.filter((x) => x.exam === g.exam).map((x) => `<li${x === g ? ' class="on" aria-current="page"' : ''}><a href="${x.pages[0].url}"><bdi>${trQno(x)} · ${trGName(x)}</bdi><span>${x.list.length}</span></a></li>`).join('') + '</ul></section>' +
    `<section class="tq-box tq-bk"><h3>책으로 이어서</h3><div class="tq-bkin"><a href="${bu}"><img src="${esc(b.coverImg)}" alt="" width="56" height="80" loading="lazy"></a><div><b>${TT(esc(b.title.ko), esc(b.title.en))}</b><small>PDF · $${esc(b.price)}</small><a class="tq-bkgo" href="${bu}">책 보기 →</a></div></div></section>`;
  const t = `${ex} 읽기 ${g.no}번 ${g.b.ko} 연습 ${g.pages.length > 1 ? `${p.at + 1}~${last}` : `${n}문제`}`;
  return page({
    url: p.url, extraCss: TQ_CSS + TR_SEN + TR_CSS,
    title: `${t} — ${ex} reading Q${g.no.replace('~', '–')} | CheesePotato`,
    desc: clip(`${t}. ${g.how[0][0]} 문제마다 정답과 해설이 있습니다. 기출이 아닌 창작 문항입니다.`),
    body: `<div class="dx-lay"><article class="dx">${main}</article><aside class="dx-side tq-side">${side}</aside></div>`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'LearningResource', '@id': SITE + p.url, name: t, inLanguage: 'ko', learningResourceType: 'exercise', teaches: `TOPIK ${g.exam} reading`, isAccessibleForFree: true },
      crumbLd([['치즈감자', '/'], ['TOPIK 읽기', '/topik-reading/'], [`${g.no}번 ${g.b.ko}`, null]])],
  });
}

/* ── 쓰기 묶음 쪽(운영자 2027-01-01 「쓰기도」 — 읽기 묶음 쪽과 같은 까닭 · 같은 모양) ── 번호마다, 51~53번은 한 쪽에 10문제, 글이 긴 54번은 5문제.
   쓰는 순서 · 표현 · 실수는 앱과 같은 TW_GUIDE(topik-writing.js). 한 문제 쪽은 주소만 살리고 canonical 이 여기를 가리킨다. */
const TW_GROUPS = TW_QS.map((g) => {
  const list = TW_ITEMS.filter((x) => x.q === g.q).sort((a, b) => twN(a) - twN(b)), per = g.q === 54 ? 5 : 10, pages = [];
  for (let i = 0; i < list.length; i += per) pages.push({ url: `/topik-writing/topik2-${g.q}${i ? `-p${i / per + 1}` : ''}.html`, at: i, items: list.slice(i, i + per) });
  return { g, list, pages, how: TW_GUIDE[g.q], name: [g.ko.replace(/^\d+번 · /, ''), g.en.replace(/^\d+ · /, '')] };
});
const TW_AT = new Map(TW_GROUPS.flatMap((x) => x.pages.flatMap((p) => p.items.map((it) => [it.id, p.url]))));
if (TW_AT.size !== TW_ITEMS.length) throw new Error('묶음에 안 든 쓰기 문항이 있다');
const TW_CSS = '.tr-q h3{margin:0 0 8px;font-size:19px;line-height:1.5;color:var(--ink)}.tr-q h4{margin:18px 0 8px;font-size:15px;color:var(--ink)}.tr-q .tw-pad{margin-top:14px}.tr-q .pts{display:block}.tr-q .pts li{display:block;margin:0;padding:3px 0 3px 14px;border:0;border-radius:0;background:none;font-size:15.5px;line-height:1.65;position:relative}.tr-q .pts li::before{content:"·";position:absolute;left:2px}' +
  '.tr-q>div{min-width:0}.tr-q .desc{margin:0;font-size:17px;line-height:1.8;color:var(--ink)}.tr-q .fact{display:block}.tr-q .ex{font-size:16px;line-height:1.85}' +
  '.tw-ph{display:grid;grid-template-columns:150px minmax(0,1fr);margin:0}.tw-ph dt,.tw-ph dd{margin:0;padding:9px 0;border-bottom:1px solid var(--line);font-size:15px;line-height:1.6}.tw-ph dt{font-weight:700}@media(max-width:600px){.tw-ph{grid-template-columns:104px minmax(0,1fr)}}';
function twGroupPage(x, k) {
  const { g, list, how } = x, p = x.pages[k], last = p.at + p.items.length, two = (o) => TT(esc(o.ko), esc(o.en));
  const pg = (q, t) => (q ? `<a href="${q.url}"><b>${t}</b>${q.at + 1} ~ ${q.at + q.items.length}</a>` : '<span></span>');
  const qs = p.items.map((it, i) => `<li class="tr-q" id="${esc(it.id)}"><b>${p.at + i + 1}</b><div><h3>${twT('title', it.title)}</h3>${twTask(it, 'h4')}${twAns(it, 'h4')}</div></li>`).join('\n');
  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/topik-writing/">TOPIK 쓰기</a> › ${g.q}번</nav>`,
    `<h1>${TT(`${g.q}번 · ${esc(x.name[0])}`, `Q${g.q} · ${esc(x.name[1])}`)}</h1>`,
    `<p class="sub">${TT(`TOPIK II 쓰기 · ${g.pt}점 · ${how.time.ko} · 연습 ${list.length}문제`, `TOPIK II writing · ${g.pt} points · ${how.time.en} · ${list.length} practice tasks`)} · <span class="orig">치즈감자 창작 문항 · 기출 아님</span></p>`,
    `<section class="tr-how"><h2>${TT('쓰는 순서', 'How to write it')}</h2><p class="desc">${two(how.what)}</p><ol>${how.steps.map((o) => `<li>${two(o)}</li>`).join('')}</ol></section>`,
    k ? '' : `<h2 class="tr-h">${TT('자주 쓰는 표현', 'Useful expressions')}</h2><dl class="tw-ph">${how.phrases.map((o) => `<dt>${two(o)}</dt><dd>${esc(o.ex)}</dd>`).join('')}</dl>` +
      `<section class="tr-how"><h2>${TT('자주 하는 실수', 'Common mistakes')}</h2><ol>${how.mistakes.map((o) => `<li>${two(o)}</li>`).join('')}</ol></section>`,
    `<h2 class="tr-h">${TT(`연습 ${p.at + 1}~${last}`, `Practice ${p.at + 1}–${last}`)}<small>${TT(esc(p.items[0].cond), esc(TW_COND[p.items[0].cond] || p.items[0].cond))}</small></h2>`,
    `<p class="tw-note">${TT('쓴 글은 이 기기에만 저장되고, 앱에서 그대로 이어져요. AI 채점은 53 · 54번, Pro 기능이에요.', 'What you write stays on this device and opens in the app. AI scoring is for Q53–54, with Pro.')}</p>`,
    `<ol class="tr-qs">${qs}</ol>`,
    `<nav class="tq-nav">${pg(x.pages[k - 1], TT('← 앞 문제', '← Previous'))}${pg(x.pages[k + 1], TT('다음 문제 →', 'Next →'))}</nav>`,
  ].join('\n');
  const b = SHOPJ.books.find((y) => y.id === TQ_BOOK.w[g.q]), bu = `/shop/${b.id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=tw_side`;
  const side = `<section class="tq-box tr-side"><h3>${TT('TOPIK II 쓰기', 'TOPIK II writing')}</h3><ul class="tq-go">` +
    TW_GROUPS.map((y) => `<li${y === x ? ' class="on" aria-current="page"' : ''}><a href="${y.pages[0].url}"><bdi>${TT(`${y.g.q}번 · ${esc(y.name[0])}`, `Q${y.g.q} · ${esc(y.name[1])}`)}</bdi><span>${y.list.length}</span></a></li>`).join('') + '</ul></section>' +
    `<section class="tq-box"><h3>${TT(`${g.q}번 전체`, `All Q${g.q} tasks`)}</h3><ul class="tq-go">` + x.pages.map((q, i) => `<li><a href="${q.url}"${i === k ? ' aria-current="page"' : ''}>${q.at + 1} ~ ${q.at + q.items.length}<span>${i === k ? '●' : '→'}</span></a></li>`).join('') + '</ul></section>' +
    `<section class="tq-box tq-bk"><h3>책으로 이어서</h3><div class="tq-bkin"><a href="${bu}"><img src="${esc(b.coverImg)}" alt="" width="56" height="80" loading="lazy"></a><div><b>${TT(esc(b.title.ko), esc(b.title.en))}</b><small>PDF · $${esc(b.price)}</small><a class="tq-bkgo" href="${bu}">책 보기 →</a></div></div></section>`;
  const t = `토픽 쓰기 ${g.q}번 ${x.name[0]} 연습 ${p.at + 1}~${last}`;
  return page({
    url: p.url, extraCss: TQ_CSS + TR_CSS + TW_CSS,
    title: `${t} · 모범답안 — TOPIK II writing Q${g.q} | CheesePotato`,
    desc: clip(`${t}. ${p.items.slice(0, 3).map((it) => it.title).join(' · ')} 등 ${p.items.length}문제와 모범답안 · 채점 포인트. 기출이 아닌 창작 문항입니다.`),
    body: `<div class="dx-lay"><article class="dx">${main}</article><aside class="dx-side tq-side">${side}</aside></div>`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'LearningResource', '@id': SITE + p.url, name: t, inLanguage: 'ko', learningResourceType: 'exercise', teaches: 'TOPIK II writing', isAccessibleForFree: true },
      crumbLd([['치즈감자', '/'], ['TOPIK 쓰기', '/topik-writing/'], [`${g.q}번 ${x.name[0]}`, null]])],
  });
}

function trSections() {
  const groups = [['I', TOPIK_READING], ['II', TOPIK2_READING]];
  const total = TOPIK_READING.length + TOPIK2_READING.length;
  return groups.map(([exam, items]) => {
    const byType = {};
    items.forEach((it) => (byType[it.type] = byType[it.type] || []).push(it));
    const typeSections = TR_ORDER[exam].filter((k) => byType[k]).map((k) => {
      const tx = TR_TYPES[exam][k];
      const list = byType[k].slice().sort((a, b) => a.slot - b.slot);
      return `<div class="cat"><h3>${esc(tx?.ko || k)} <small>· ${list.length}</small></h3><p>${esc(tx?.en || '')}</p>` +
        chipList(list, (it) => `<li><a href="/topik-reading/${esc(it.id)}.html">Q${it.slot} · ${esc(it.topic)}</a></li>`, 6) + '</div>';
    }).join('\n');
    return `<h2>TOPIK ${exam} · ${items.length}</h2>${typeSections}`;
  }).join('\n');
}
/* ── 읽기 · 듣기 모음 쪽 — 쓰기 쪽과 같은 모양(운영자 2026-11-21 「이에 맞춰 이런 스타일로 읽기 듣기 수정하자」) ──
   위에서부터: 시험 고르는 큰 카드 두 장 → 책 한 줄 → 유형별 푸는 법 네 칸 → 문항 고르기(탭 · 유형 칩 · 찾기 · 한 줄 목록) → 책 카드 → 안내 글.
   푸는 법은 시험 형식을 지어내지 않는 일반적인 요령만 적는다. 문항은 모두 창작(기출 아님). */
const hubPick = (cards) => '<div class="tw-pick two">' + cards.map((c) =>
  `<a class="tw-q ex" href="${c.href}"><b>${esc(c.tag)}</b><span>${esc(c.title)}</span><small>${esc(c.sub)}</small><em>${esc(c.go)}</em></a>`).join('') + '</div>';
const hubBookLine = (books, from) => '<p class="tw-books">' + TT('책으로 풀기', 'Workbooks') + ': ' + books.map(([id, label]) => {
  const b = SHOPJ.books.find((x) => x.id === id); if (!b) throw new Error('shop.json 에 없는 책: ' + id);
  return `<a href="/shop/${id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=${from}_top">${esc(label)} <span data-px="${esc(b.price)}">$${esc(b.price)}</span></a>`;
}).join(' · ') + '</p>';
const hubHow = (head, cards) => `<h2 class="tw-how-h">${head}</h2><div class="tw-how">` + cards.map(([tag, gid, steps]) => {
  const g = BLOG_POSTS.find((x) => x.id === gid); if (!g) throw new Error('blog.js 에 없는 글: ' + gid);
  return `<div class="tw-h"><b>${esc(tag)}</b><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><a href="/blog/${esc(gid)}.html">자세히 보기</a></div>`;
}).join('') + '</div>';
const hubBookCards = (books, from) => '<h2 class="tw-how-h">책으로 더 연습하기 · Workbooks</h2><div class="tw-bks">' + books.map(([id, tag]) => {
  const b = SHOPJ.books.find((x) => x.id === id); if (!b) throw new Error('shop.json 에 없는 책: ' + id);
  const u = `/shop/${id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=${from}_books`;
  return `<div class="tw-bk"><a class="tw-bk-cv" href="${u}"><img src="${esc(b.coverImg)}" alt="${esc(b.title.ko)}" width="700" height="995" loading="lazy"></a><div class="tw-bk-t">` +
    `<b>${esc(tag)}</b><h3><a href="${u}">${TT(esc(b.title.ko), esc(b.title.en))}</a></h3><p>${TT(esc(b.page?.lead?.ko || b.sub.ko), esc(b.page?.lead?.en || b.sub.en))}</p>` +
    `<small>PDF · ${TT(esc(String(b.pages).replace(/\s*\(PDF\)/, '')), esc(String(b.pages).replace(/\s*\(PDF\)/, '').replace(/쪽/, ' pages')))} · <span data-px="${esc(b.price)}">$${esc(b.price)}</span></small>` +
    `<div class="tw-bk-go"><a class="tw-bk-buy" href="${u}">책 보기</a>${b.sample ? `<a class="tw-bk-smp" href="/assets/books/${id}/sample.pdf" download data-ev="샘플받기" data-ev-from="${from}_books">무료 샘플 ${b.sample.pages}쪽</a>` : ''}</div></div></div>`;
}).join('') + '</div>';
/* 문항 고르기 — exams: [{ q:'I', label, sub, types:[[type, ko, n]] }], rows: [{ q, t, id, n, ti, pv, ty, s, page, go }] */
const hubRows = ({ exams, rows, ph, goTxt, goTpl = '', lite = false }) =>
  '<h2 class="tw-how-h" id="tw-list">문항 고르기 · All questions</h2><p class="tw-sub">시험을 고르고, 유형을 누르면 그 유형만 보여요.</p>' +
  '<div class="tw-tabs two" role="tablist">' + exams.map((e, i) =>
    `<button type="button" role="tab" class="tw-t${i ? '' : ' on'}" data-q="${e.q}" aria-selected="${i ? 'false' : 'true'}"><b>${esc(e.label)}</b><span>${esc(e.sub)}</span></button>`).join('') + '</div>' +
  exams.map((e, i) => `<div class="tw-chips" data-q="${e.q}"${i ? ' hidden' : ''}><button type="button" class="on" data-t="">전체<small>${e.total}</small></button>` +
    e.types.map(([t, ko, n]) => `<button type="button" data-t="${esc(t)}">${esc(ko)}<small>${n}</small></button>`).join('') + '</div>').join('') +
  `<div class="tw-tools"><label class="tw-find"><span aria-hidden="true">⌕</span><input type="search" id="twFind" placeholder="${esc(ph)}" aria-label="문항 찾기 · Search"></label>` +
  '<button type="button" class="tw-rand" id="twRand">무작위 한 문제</button></div>' +
  /* 읽기는 2,111문항이라 한 줄을 짧게(번호 · 주제 · 문항 쪽 링크만): 유형 글자와 「풀기」 단추는 tw-list.js 가 data-go 틀로 채운다(쪽 크기 1.1MB → 3분의 1).
     JS 가 없어도 주제 링크로 문항 쪽(정답 · 해설)에 간다. 듣기(165문항)는 대본 첫 줄까지 그대로 그린다. */
  `<ol class="tw-rows${lite ? ' np' : ''}" id="twRows" data-go="${goTpl}" data-go-txt="${goTxt}">` + rows.map((r) => lite
    ? `<li data-q="${r.q}" data-t="${esc(r.t)}" data-id="${esc(r.id)}"><span class="tw-n">${esc(r.n)}</span><a class="tw-ti" href="${r.page}">${esc(r.ti)}</a></li>`
    : `<li data-q="${r.q}" data-t="${esc(r.t)}" data-id="${esc(r.id)}" data-s="${esc(r.s.toLowerCase())}"><span class="tw-n">${esc(r.n)}</span>` +
      `<a class="tw-ti" href="${r.page}">${esc(r.ti)}</a><span class="tw-pv">${esc(r.pv)}</span><span class="tw-st ty">${esc(r.ty)}</span>` +
      `<a class="tw-go" href="${r.go}">${goTxt}</a></li>`).join('') + '</ol>' +
  '<div class="tw-more" id="twMore" hidden><span id="twCount"></span><button type="button" id="twMoreBtn">더 보기 ↓</button></div>' +
  '<p class="tw-empty" id="twEmpty" hidden>맞는 문항이 없어요. 다른 낱말로 찾아보세요.</p>';
const HUB_HEAD = '<script src="/sale.js" defer></script><script src="/tw-list.js" defer></script>';
const flat = (s, n) => clip(String(s || '').replace(/\s+/g, ' ').trim(), n);

const mcq = (l, src) => l.map((x) => ({ s: `${x.exam === 'II' ? 'TOPIK II' : 'TOPIK I'} · ${x.slot}번`, q: (x.passage ? x.passage + '\n' : '') + (x.passage ? '' : x.question || x.q), o: x.options, a: x.answer, w: x.why, u: src(x) }));
function trHub() {
  const groups = [['I', TOPIK_READING], ['II', TOPIK2_READING]];
  const total = TOPIK_READING.length + TOPIK2_READING.length;
  const range = (a) => `${Math.min(...a.map((x) => x.slot))}~${Math.max(...a.map((x) => x.slot))}번`;
  const pick = hubPick([
    { tag: 'TOPIK I · 1~2급', title: '초급 읽기', sub: `${range(TOPIK_READING)} 유형 · ${TOPIK_READING.length}문항 · 정답 · 해설`, href: '/?utm_source=hub#learn/topik/I/reading', go: '읽기 시작' },
    { tag: 'TOPIK II · 3~6급', title: '중 · 고급 읽기', sub: `${range(TOPIK2_READING)} 유형 · ${TOPIK2_READING.length}문항 · 정답 · 해설`, href: '/?utm_source=hub#learn/topik/II/reading', go: '읽기 시작' },
  ]);
  const books = [['topik1-reading-mock', 'TOPIK I 읽기'], ['topik2-vocab-1000', 'TOPIK II 낱말']];
  const how = hubHow('유형별 푸는 법 · How to solve each type', [
    ['빈칸에 알맞은 말', 'topik-reading-tips-english', ['빈칸 앞뒤 문장을 먼저 읽기', '그래서 · 하지만 같은 이음말로 앞뒤 관계 보기', '고른 답을 넣어 처음부터 다시 읽기']],
    ['중심 내용 · 화제', 'topik-reading-tips-english', ['첫 문장과 끝 문장에 주목하기', '예로 든 이야기는 답이 아닐 때가 많다', '「-아야 한다」처럼 글쓴이의 생각이 담긴 문장 찾기']],
    ['순서 배열', 'topik-reading-tips-english', ['「이 · 그」로 시작하지 않는 문장이 첫 문장 후보', '지시어 · 이음말로 바로 앞 문장 찾기', '다 정하면 처음부터 이어 읽어 확인']],
    ['일치하는 내용', 'topik-reading-tips-english', ['보기를 먼저 읽고 지문에서 찾기', '숫자 · 날짜 · 장소를 꼼꼼히 맞춰 보기', '지문에 없는 말이 든 보기는 지우기']],
  ]);
  const exams = groups.map(([e, items]) => {
    const n = {}; items.forEach((x) => (n[x.type] = (n[x.type] || 0) + 1));
    return { q: e, label: `TOPIK ${e}`, sub: `${e === 'I' ? '1~2급' : '3~6급'} · ${items.length}문항`, total: items.length,
      types: TR_ORDER[e].filter((k) => n[k]).map((k) => [k, TR_TYPES[e][k]?.ko || k, n[k]]) };
  });
  const rows = groups.flatMap(([e, items]) => items.slice().sort((a, b) => a.slot - b.slot || a.id.localeCompare(b.id)).map((x) => {
    const ty = TR_TYPES[e][x.type]?.ko || x.type;
    return { q: e, t: x.type, id: x.id, n: `${x.slot}번`, ti: x.topic, pv: flat(x.passage, 46), ty,
      s: `${x.topic} ${ty} ${x.genre || ''} ${x.slot}번`, page: `${TR_AT.get(x.id)}#${x.id}`, go: `/?utm_source=hub#learn/topik/${e}/reading/${x.id}` };
  }));
  const body = [
    '<nav class="crumb"><a href="/">치즈감자</a> › TOPIK 읽기</nav>',
    hkTop({ h1: TT('TOPIK 읽기', 'TOPIK reading'), n: total.toLocaleString('en-US'),
      lead: TT('시험을 고르면 바로 풀어요. 문항마다 정답과 해설이 있어요. 기출이 아닌 창작 문항이에요.', 'Pick a test and start. Every question has its answer explained. All questions are original, not past papers.'),
      btns: [['#tw-list', TT('문항 고르기', 'Choose a question'), 1], ['/#learn/topik', TT('모의고사 보기', 'Take a mock test')]],
      fig: hkTry(TT('한 문제 풀어 보기', 'Try one question'), mcq(TOPIK_READING.filter((x) => x.type === 'fill' || x.type === 'blank' || /\(\s*\)|_{2,}/.test(x.passage || '')).filter((x) => x.passage && x.passage.length < 110 && x.options.every((o) => o.length < 16)).filter((x, i) => i % 6 === 0).slice(0, 8), (x) => `/?utm_source=hub#learn/topik/I/reading/${x.id}`)),
      nums: [[TOPIK_READING.length, TT('TOPIK I 문항 (1~2급)', 'TOPIK I questions (levels 1–2)')], [TOPIK2_READING.length.toLocaleString('en-US'), TT('TOPIK II 문항 (3~6급)', 'TOPIK II questions (levels 3–6)')], [exams.reduce((a, e) => a + e.types.length, 0), TT('문제 유형', 'question types')], [TT('무료', 'Free'), TT('정답 · 해설 모두', 'answers and explanations')]] }),
    pick,
    hubBookLine(books, 'tr'),
    `<h2 class="tw-how-h" id="tr-types">${TT('번호별로 모아 풀기', 'Practise by question number')}</h2><div class="tr-types">` + ['I', 'II'].map((e) =>
      `<details class="tq-box" open><summary>TOPIK ${e}</summary><ul class="tq-go">` + TR_GROUPS.filter((g) => g.exam === e).map((g) => `<li><a href="${g.pages[0].url}"><bdi>${trQno(g)} · ${trGName(g)}</bdi><span>${g.list.length}</span></a></li>`).join('') + '</ul></details>').join('') + '</div><script>if(innerWidth<601)document.querySelectorAll(".tr-types details").forEach(function(d){d.open=false})</script>',   // 폰에서는 52줄이 길어 접어 둔다
    how,
    hubRows({ exams, rows, ph: '주제로 찾기 (예: 날씨, 회사, 환경)', goTxt: '풀기', goTpl: '/?utm_source=hub#learn/topik/{q}/reading/{id}', lite: true }),
    hubBookCards(books, 'tr'),
    '<p class="hub-note"><a href="/?lt=1&utm_source=hub">' + TT('레벨이 궁금하면 3분 레벨테스트 →', 'Not sure of your level? Take the 3-minute test →') + '</a></p>',
    hubNext('/topik-reading/', 3),
  ].join('\n');

  return page({
    url: '/topik-reading/', kind: 'website', extraHead: hubHreflang('/topik-reading/') + HUB_HEAD,
    extraCss: HUB_MODERN_CSS + TQ_CSS.slice(TQ_CSS.indexOf('.tq-box{'), TQ_CSS.indexOf('.tq-all{')) + '.tr-types{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}.tr-types summary{padding:12px 16px;font-weight:800;cursor:pointer}.tr-types .tq-go{border-top:1px solid var(--line)}@media(max-width:600px){.tr-types{grid-template-columns:1fr}}',
    title: `TOPIK 읽기 연습 문항 ${total}개 | CheesePotato`,
    desc: clip(`TOPIK I·II 읽기 유형별 연습 문항 ${total}개. 정답과 해설까지. 기출이 아닌 창작 문항입니다.`),
    body,
    jsonld: [crumbLd([['치즈감자', '/'], ['TOPIK 읽기', '/topik-reading/']])],
  });
}

/* ── TOPIK 듣기 ─────────────────────────────────────────────── */
/* 대본을 그대로 글로 보여준다 — 실제 연습(app.module.js)은 대본을
   답을 고른 뒤에야 펼치지만, 여기는 듣기 문제가 아니라 그 문제를 소개하는
   읽는 쪽이다. 정적 쪽에 소리 파일이 없어서(mp3 대신 브라우저
   음성합성을 쓴다) 대본이 이 쪽에서 유일하게 보여줄 수 있는 것이기도
   하다. */
const LISTEN_AUDIO = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'audio', 'listen');
/* 곁칸 · 앞뒤 문제의 이름 — 대본 첫 줄 앞부분(같은 번호 문항이 여럿이라 번호만으로는 안 갈린다) */
const tlLabel = (x) => { const g = x.script[0]?.text || x.q; return g.length > 22 ? `${g.slice(0, 22).trim()}…` : g; };
const TL_WHO = { m:{ ko: '남자', en: 'Man' }, w: { ko: '여자', en: 'Woman' }, n: { ko: '안내', en: 'Announcer' } };

function tlPage(it) {
  const bp = TOPIKL_BY_EXAM[it.exam].blueprint;
  const tx = trTypeMap(bp)[it.type] || { ko: it.type, en: it.type };
  const grade = trGradeTx(it.exam, it.grade);
  const examName = `TOPIK ${it.exam}`;
  const gist = it.script[0]?.text || it.q;
  /* 같은 번호 · 같은 유형 문항이 여럿이라 제목이 겹쳤다(검색에서 같은 글로 보임) — 대본 첫 줄 앞부분을 붙여 가른다 */
  const gistShort = gist.length > 20 ? `${gist.slice(0, 20).trim()}…` : gist;
  const title = `TOPIK ${it.exam} 듣기 ${it.slot}번 연습 — ${tx.ko} · ${gistShort} | CheesePotato`;
  const desc = clip(`TOPIK ${it.exam} 듣기 ${it.slot}번 유형 연습 문항. ${tx.ko}. 대본과 정답, 해설이 함께 있습니다.`);

  const script = it.script.map((l) => {
    return `<div class="line${l.who === 'w' ? ' b' : ''}">` +
      `<span class="who tl-who">${(TL_WHO[l.who] || TL_WHO.n).ko}</span>` +   // 이모지 대신 글자(디자인 약속 — 이모지를 아이콘으로 쓰지 않는다)
      `<span class="bub">${esc(l.text)}</span></div>`;
  }).join('\n  ');

  /* 듣기 먼저(2026-11-22 시안 B) — 녹음(assets/audio/listen/<id>.mp3)이 있으면 그 소리, 없으면 기기의 한국어 목소리.
     대본은 접어 둔다: 전엔 대본이 다 보여 듣기 문제가 읽기 문제가 됐다. 글은 쪽에 그대로 있어 검색에도 읽힌다 */
  const hasMp3 = existsSync(join(LISTEN_AUDIO, `${it.id}.mp3`));
  const sayTx = it.script.map((l) => l.text).join(' ');
  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/topik-listening/">TOPIK 듣기</a> › ${esc(examName)}</nav>`,
    `<span class="badge">${esc(grade.ko)} · ${esc(tx.ko)}</span>`,
    `<h1>${esc(gist.length > 40 ? gist.slice(0, 40) + '…' : gist)}</h1>`,
    `<p class="sub">${esc(examName)} ${it.slot}번 · ${esc(tx.ko)} · ${esc(tx.en)} · <span class="orig">치즈감자 창작 문항 · 기출 아님</span></p>`,
    `<div class="tq-lis"><button type="button" class="tq-play" data-say="${esc(sayTx)}"${hasMp3 ? ` data-src="/assets/audio/listen/${esc(it.id)}.mp3"` : ''}><i class="wd-say-i" aria-hidden="true"></i>듣기</button>` +
      `<span>먼저 듣고 고르세요 · Listen first, then choose</span></div>`,
    `<details class="tq-scr"><summary>대본 보기 · Script</summary><div class="dlg">\n  ${script}\n</div></details>`,
    `<p class="desc" style="margin-top:20px">${esc(it.q)}</p>`,
    optsAndAnswer(it.options, it.answer, it.why),
    `<a class="tq-app" href="/#learn/topik/${esc(it.exam)}/listening/${esc(it.id)}">앱에서 비슷한 문제 더 풀기 →</a>`,
  ].join('\n');
  const body = tqFrame({ it, kind: 'l', list: TL_ALL, label: tlLabel, main, typeKo: tx.ko,
    appHref: `/#learn/topik/${esc(it.exam)}/listening/${esc(it.id)}` });

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': `${SITE}/topik-listening/${it.id}.html`,
      name: `TOPIK ${it.exam} 듣기 ${it.slot}번 — ${tx.ko}`,
      description: it.q,
      inLanguage: 'ko',
      learningResourceType: 'exercise',
      educationalLevel: grade.en,
      teaches: `TOPIK ${it.exam} listening`,
      isAccessibleForFree: true,
    },
    crumbLd([['치즈감자', '/'], ['TOPIK 듣기', '/topik-listening/'], [`${it.slot}번`, null]]),
  ];
  return page({ url: `/topik-listening/${it.id}.html`, title, desc, body, jsonld, extraCss: TQ_CSS });
}

function tlSections() {
  const groups = [['I', TOPIKL_BY_EXAM.I], ['II', TOPIKL_BY_EXAM.II]];
  const total = TOPIKL_BY_EXAM.I.items.length + TOPIKL_BY_EXAM.II.items.length;
  return groups.map(([exam, ex]) => {
    const types = trTypeMap(ex.blueprint);
    const order = [...new Set(ex.blueprint.map((b) => b.type))];
    const byType = {};
    ex.items.forEach((it) => (byType[it.type] = byType[it.type] || []).push(it));
    const typeSections = order.filter((k) => byType[k]).map((k) => {
      const list = byType[k].slice().sort((a, b) => a.slot - b.slot);
      return `<div class="cat"><h3>${esc(types[k]?.ko || k)} <small>· ${list.length}</small></h3><p>${esc(types[k]?.en || '')}</p>` +
        chipList(list, (it) => `<li><a href="/topik-listening/${esc(it.id)}.html">Q${it.slot}</a></li>`, 10) + '</div>';
    }).join('\n');
    return `<h2>TOPIK ${exam} · ${ex.items.length}</h2>${typeSections}`;
  }).join('\n');
}
function tlHub() {
  const groups = [['I', TOPIKL_BY_EXAM.I], ['II', TOPIKL_BY_EXAM.II]];
  const total = TOPIKL_BY_EXAM.I.items.length + TOPIKL_BY_EXAM.II.items.length;
  const range = (a) => `${Math.min(...a.map((x) => x.slot))}~${Math.max(...a.map((x) => x.slot))}번`;
  const [I, II] = [TOPIKL_BY_EXAM.I.items, TOPIKL_BY_EXAM.II.items];
  const pick = hubPick([
    { tag: 'TOPIK I · 1~2급', title: '초급 듣기', sub: `${range(I)} 유형 · ${I.length}문항 · 소리 · 대본 · 해설`, href: '/?utm_source=hub#learn/topik/I/listening', go: '듣기 시작' },
    { tag: 'TOPIK II · 3~6급', title: '중 · 고급 듣기', sub: `${range(II)} 유형 · ${II.length}문항 · 소리 · 대본 · 해설`, href: '/?utm_source=hub#learn/topik/II/listening', go: '듣기 시작' },
  ]);
  const books = [['topik1-vocab', 'TOPIK I 낱말'], ['topik2-vocab-1000', 'TOPIK II 낱말']];
  const how = hubHow('유형별 푸는 법 · How to solve each type', [
    ['이어지는 말 · 대답', 'topik-listening-tips-english', ['소리가 나오기 전에 보기를 먼저 읽기', '마지막 말이 질문인지 부탁인지 듣기', '높임말 · 때(과거 · 미래)가 맞는 보기 고르기']],
    ['장소 · 화제', 'topik-listening-tips-english', ['손님 · 주문 · 표 같은 단서 낱말 듣기', '낱말 하나보다 전체 상황으로 고르기', '들은 낱말이 그대로 든 보기는 한 번 더 의심하기']],
    ['들은 내용과 같은 것', 'topik-listening-tips-english', ['보기 네 개의 다른 점을 먼저 표시하기', '남자 · 여자 중 누가 무엇을 하는지 가르기', '숫자 · 시간은 들으면서 짧게 적기']],
    ['중심 생각', 'topik-listening-tips-english', ['누구의 생각을 묻는지 먼저 확인하기', '생각은 끝부분에 많이 나온다', '「-아야 하다 · -는 게 좋다」 같은 말 듣기']],
  ]);
  const exams = groups.map(([e, ex]) => {
    const types = trTypeMap(ex.blueprint); const order = [...new Set(ex.blueprint.map((b) => b.type))];
    const n = {}; ex.items.forEach((x) => (n[x.type] = (n[x.type] || 0) + 1));
    return { q: e, label: `TOPIK ${e}`, sub: `${e === 'I' ? '1~2급' : '3~6급'} · ${ex.items.length}문항`, total: ex.items.length,
      types: order.filter((k) => n[k]).map((k) => [k, types[k]?.ko || k, n[k]]) };
  });
  const rows = groups.flatMap(([e, ex]) => {
    const types = trTypeMap(ex.blueprint);
    return ex.items.slice().sort((a, b) => a.slot - b.slot || a.id.localeCompare(b.id)).map((x) => {
      const ty = types[x.type]?.ko || x.type; const line = x.script.map((l) => l.text).join(' ');
      return { q: e, t: x.type, id: x.id, n: `${x.slot}번`, ti: flat(x.script[0]?.text || x.q, 18), pv: flat(x.script[1]?.text || '', 46), ty,
        s: `${ty} ${line} ${x.slot}번`, page: `/topik-listening/${x.id}.html`, go: `/?utm_source=hub#learn/topik/${e}/listening/${x.id}` };
    });
  });
  const body = [
    '<nav class="crumb"><a href="/">치즈감자</a> › TOPIK 듣기</nav>',
    hkTop({ h1: TT('TOPIK 듣기', 'TOPIK listening'), n: total,
      lead: TT('시험을 고르면 소리를 듣고 바로 풀어요. 대본과 해설은 고른 뒤에 열려요. 기출이 아닌 창작 문항이에요.', 'Pick a test, listen and answer. The script and explanation open after you choose. All questions are original, not past papers.'),
      btns: [['/?utm_source=hub#learn/topik/I/listening', TT('듣기 시작', 'Start listening'), 1], ['#tw-list', TT('문항 고르기', 'Choose a question')]],
      fig: hkTry(TT('대본으로 먼저 풀어 보기', 'Try one from the script'), I.filter((x) => x.type === 'reply').slice(0, 8).map((x) => ({ s: x.q, q: x.script.map((l) => l.text).join('\n'), o: x.options, a: x.answer, w: x.why, u: `/?utm_source=hub#learn/topik/I/listening/${x.id}` }))),
      nums: [[I.length, TT('TOPIK I 문항 (1~2급)', 'TOPIK I questions (levels 1–2)')], [II.length, TT('TOPIK II 문항 (3~6급)', 'TOPIK II questions (levels 3–6)')], [exams.reduce((a, e) => a + e.types.length, 0), TT('문제 유형', 'question types')], [TT('대본', 'Script'), TT('답을 고른 뒤에 열려요', 'opens after you answer')]] }),
    pick,
    hubBookLine(books, 'tl'),
    how,
    hubRows({ exams, rows, ph: '대본 낱말로 찾기 (예: 병원, 회의, 주문)', goTxt: '듣기' }),
    hubBookCards(books, 'tl'),
    '<p class="hub-note"><a href="/?lt=1&utm_source=hub">' + TT('레벨이 궁금하면 3분 레벨테스트 →', 'Not sure of your level? Take the 3-minute test →') + '</a></p>',
    hubNext('/topik-listening/', 3),
  ].join('\n');

  return page({
    url: '/topik-listening/', kind: 'website', extraHead: hubHreflang('/topik-listening/') + HUB_HEAD, extraCss: HUB_MODERN_CSS,
    title: `TOPIK 듣기 연습 문항 ${total}개 | CheesePotato`,
    desc: clip(`TOPIK I·II 듣기 유형별 연습 문항 ${total}개. 대본과 정답, 해설까지. 기출이 아닌 창작 문항입니다.`),
    body,
    jsonld: [crumbLd([['치즈감자', '/'], ['TOPIK 듣기', '/topik-listening/']])],
  });
}

/* ── EPS-TOPIK ──────────────────────────────────────────────
   문항마다 제 주소. 찾는 사람은 베트남 · 네팔 · 인도네시아 등에서 「EPS TOPIK practice
   test」「EPS-TOPIK reading question」처럼 **영어로** 찾는 일이 많다 — 제목과 설명에
   영어를 같이 둔다. 해설도 why(한국어) · why_en(영어)을 둘 다 싣는다.
   듣기는 TOPIK 듣기 쪽과 같은 이유로 대본을 보여 준다(여기는 문제를 소개하는 읽는 쪽이다).
   「듣고 그림 고르기」의 그림은 정답이라 보기 아래, 해설 자리에 둔다. */
const EPS_SEC = { reading: { ko: '읽기', en: 'Reading' }, listening: { ko: '듣기', en: 'Listening' } };
const EPS_WHO = { '남': '남자', '여': '여자', '안내': '안내' };   // 이모지 대신 글자(TOPIK 듣기 쪽과 같이, 2026-11-22)
const epsNo = (it) => Number(it.id.slice(-3));
/* 곁칸 · 앞뒤 문제의 이름 — 듣기는 대본 첫 줄, 읽기는 지문 · 물음 앞부분 */
const epsLabel = (x) => { const g = String(x.sec === 'listening' ? x.script[0].replace(/^(남|여|안내)\s*:\s*/, '') : (x.passage || x.question)).replace(/\s+/g, ' '); return g.length > 22 ? `${g.slice(0, 22).trim()}…` : g; };

function epsPage(it) {
  const sec = EPS_SEC[it.sec];
  const tx = EPS_TYPES[it.sec][it.type];
  const n = epsNo(it);
  const gistSrc = it.sec === 'listening' ? it.script[0].replace(/^(남|여|안내)\s*:\s*/, '') : (it.passage || it.question);
  const gist = String(gistSrc).replace(/\s+/g, ' ');
  const h1 = gist.length > 40 ? gist.slice(0, 40) + '…' : gist;
  const title = `EPS-TOPIK ${sec.ko} 연습 ${n} — ${tx.ko} · EPS-TOPIK ${sec.en} practice | CheesePotato`;
  const desc = clip(`EPS-TOPIK ${sec.ko} 연습 문항 · ${tx.ko}. 정답과 해설(한국어 · 영어). ` +
    `Free EPS-TOPIK ${sec.en.toLowerCase()} practice question (${tx.en}) with the answer explained in Korean and English.`);

  const script = it.sec === 'listening'
    ? '<div class="dlg">\n  ' + it.script.map((l) => {
        const m = /^(남|여|안내)\s*:\s*/.exec(l);
        return `<div class="line${m && m[1] === '여' ? ' b' : ''}"><span class="who tl-who">${m ? EPS_WHO[m[1]] : '말'}</span>` +
          `<span class="bub">${esc(m ? l.slice(m[0].length) : l)}</span></div>`;
      }).join('\n  ') + '\n</div>'
    : '';
  /* 듣기 먼저 · 대본 접기(TOPIK 듣기 쪽과 같이). EPS 녹음 파일은 없어 기기 목소리로 읽는다 */
  const listen = it.sec === 'listening'
    ? `<div class="tq-lis"><button type="button" class="tq-play" data-say="${esc(it.script.map((l) => l.replace(/^(남|여|안내)\s*:\s*/, '')).join(' '))}"><i class="wd-say-i" aria-hidden="true"></i>듣기</button><span>먼저 듣고 고르세요 · Listen first, then choose</span></div>` +
      `<details class="tq-scr"><summary>대본 보기 · Script</summary>${script}</details>`
    : '';
  const picTop = it.pic && it.sec === 'reading' ? `<div class="eps-pic" aria-hidden="true">${esc(it.pic)}</div>` : '';
  const picAns = it.pic && it.sec === 'listening' ? `<div class="eps-pic" aria-hidden="true">${esc(it.pic)}</div>` : '';

  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/eps-topik/">EPS-TOPIK</a> › ${esc(sec.ko)}</nav>`,
    `<span class="badge">EPS-TOPIK · ${esc(sec.ko)} · ${esc(tx.ko)}</span>`,
    `<h1>${esc(h1)}</h1>`,
    `<p class="sub">${esc(sec.ko)} ${n} · ${esc(tx.ko)} · ${esc(tx.en)} · <span class="orig">치즈감자 창작 문항 · 기출 아님</span></p>`,
    picTop,
    listen,
    it.passage ? `<div class="ex">${ulMark(it.passage, it.mark)}</div>` : '',
    `<p class="desc"${it.sec === 'listening' ? ' style="margin-top:20px"' : ''}>${esc(it.question)}</p>`,
    /* 정답 · 해설은 접어 둔다(읽기 · 듣기 쪽과 같은 까닭 — optsAndAnswer). 그림 보기의 정답 그림도 그 안에. */
    `<ul class="opts" role="none" data-ans="${it.answer}">` + it.options.map((o, i) => `<li tabindex="0" role="button"><span class="onum">${ONUM[i] || i + 1}</span>${esc(o)}</li>`).join('') + '</ul>' +
    '<details class="ans-box"><summary>정답과 해설 보기 <small>Show answer</small></summary>' +
    `<p class="ans-right"><b>정답 ${ONUM[it.answer] || it.answer + 1}</b> ${esc(it.options[it.answer])}</p>` + (picAns || '') +
    `<div class="ex">${esc(it.why)}${it.why_en ? `<br><span lang="en" style="color:var(--dim)">${esc(it.why_en)}</span>` : ''}</div></details>`,
    `<a class="tq-app" href="/#learn/eps/${esc(it.id)}">앱에서 비슷한 문제 더 풀기 →</a>`,
  ].filter(Boolean).join('\n');
  const body = tqFrame({ it, kind: 'e', list: EPS_ITEMS, label: epsLabel, main, typeKo: `${sec.ko} · ${tx.ko}`, appHref: `/#learn/eps/${esc(it.id)}` });

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': `${SITE}/eps-topik/${it.id}.html`,
      name: `EPS-TOPIK ${sec.ko} ${n} — ${tx.ko}`,
      description: it.question,
      inLanguage: 'ko',
      learningResourceType: 'exercise',
      educationalLevel: 'EPS-TOPIK (TOPIK I level)',
      teaches: `EPS-TOPIK ${sec.en.toLowerCase()}`,
      isAccessibleForFree: true,
    },
    crumbLd([['치즈감자', '/'], ['EPS-TOPIK', '/eps-topik/'], [`${sec.ko} ${n}`, null]]),
  ];
  return page({ url: `/eps-topik/${it.id}.html`, title, desc, body, jsonld,
    extraCss: TQ_CSS + '.eps-pic{font-size:72px;line-height:1;text-align:center;margin:10px 0 14px}' });
}

function epsHub() {
  const total = EPS_ITEMS.length;
  const sections = ['reading', 'listening'].map((secId) => {
    const items = EPS_ITEMS.filter((x) => x.sec === secId);
    const typeSections = Object.keys(EPS_TYPES[secId]).map((type) => {
      const list = items.filter((x) => x.type === type);
      if (!list.length) return '';
      const ty = EPS_TYPES[secId][type];
      return `<div class="hk-row" data-g><h3>${TT(esc(ty.ko), esc(ty.en))}<small>${TT(`${list.length}문항`, `${list.length} questions`)}</small></h3><ul class="hk-cards">` +
        list.map((it) => {
          const g = String(it.sec === 'listening' ? it.script[0].replace(/^(남|여|안내)\s*:\s*/, '') : (it.passage || it.options[it.answer])).replace(/\s+/g, ' ');
          return `<li data-l="${secId}" data-s="${esc((g + ' ' + ty.ko + ' ' + ty.en + ' ' + it.options.join(' ')).toLowerCase())}"><a class="hk-c" href="/eps-topik/${esc(it.id)}.html"><span style="margin:0">${TT(EPS_SEC[secId].ko, EPS_SEC[secId].en)} ${epsNo(it)}</span><b style="font-size:15px;font-weight:600" translate="no">${esc(g.length > 42 ? g.slice(0, 42) + '…' : g)}</b></a></li>`;
        }).join('') + '</ul></div>';
    }).join('\n');
    return `<section data-g>${hkH(TT(EPS_SEC[secId].ko, EPS_SEC[secId].en), TT(`${items.length}문항`, `${items.length} questions`), '', secId)}${typeSections}</section>`;
  }).join('\n');

  const body = [
    '<nav class="crumb"><a href="/">치즈감자</a> › EPS-TOPIK</nav>',
    hkTop({ h1: 'EPS-TOPIK', n: total,
      lead: TT('한국에서 일하려고 준비하는 사람을 위한 연습이에요. 고용허가제 한국어능력시험과 같은 구성이고, 문항마다 정답과 해설이 있어요.', 'Practice for people preparing to work in Korea, in the same layout as the real test. Every answer is explained in Korean and English.') + `<br><small>${TT('기출이 아니라 새로 쓴 창작 문항이고, 한국산업인력공단과 관계가 없어요.', 'Original questions, not past papers. Not affiliated with HRD Korea.')}</small>`,
      btns: [['/#learn/eps', TT('70분 모의고사 시작', 'Start the 70-minute mock test'), 1], ['#eps-list', TT('문항 고르기', 'Choose a question')]],
      fig: hkTry(TT('한 문제 풀어 보기', 'Try one question'), EPS_ITEMS.filter((x) => x.type === 'grammar' && x.passage).slice(0, 10).map((x) => ({ s: x.question, q: x.passage, o: x.options, a: x.answer, w: x.why, e: x.why_en, u: `/eps-topik/${x.id}.html` }))),
      nums: [[TT('25문항', '25'), TT('읽기', 'reading questions')], [TT('25문항', '25'), TT('듣기', 'listening questions')], [TT('200점', '200 pts'), TT('만점', 'full score')], [TT('70분', '70 min'), TT('시험 시간', 'test time')]] }),
    hkH(TT('이 차례로 준비하세요', 'How to prepare')),
    hkSteps([[TT('문항 유형 익히기', 'Learn the question types'), TT('읽기 네 가지, 듣기 네 가지예요. 아래 목록에서 유형마다 몇 개씩 풀어요.', 'Four in reading and four in listening. Do a few of each from the list below.')],
      [TT('일터 낱말 외우기', 'Learn workplace words'), TT('안전 · 도구 · 표지판 낱말이 자주 나와요. <a href="/topik1-words/work.html">일 · 직장 낱말</a>부터 보세요.', 'Safety, tools and signs come up often. Start with <a href="/topik1-words/work.html">work words</a>.')],
      [TT('70분 모의고사', 'Take the 70-minute mock'), TT('읽기와 듣기를 이어서 풀고 200점 만점으로 점수를 봐요.', 'Reading and listening in one sitting, scored out of 200.')],
      [TT('틀린 것만 다시', 'Redo your mistakes'), TT('앱의 오답 노트에 모여요. 해설은 한국어와 영어로 있어요.', 'They are saved in your mistake notebook, explained in Korean and English.')]]),
    `<div id="eps-list" style="margin-top:52px">${hkFind('낱말로 찾기 (예: 안전모, 병원)', 'Search in Korean (e.g. 안전모)')}</div><div class="hk-tabs"><button type="button" class="on" data-l="">${TT('전체', 'All')} <small>${total}</small></button><button type="button" data-l="reading">${TT('읽기', 'Reading')} <small>50</small></button><button type="button" data-l="listening">${TT('듣기', 'Listening')} <small>50</small></button></div>`, HK_NONE,
    sections,
  ].join('\n');

  return page({
    url: '/eps-topik/', kind: 'website',
    title: `EPS-TOPIK 연습 문제 ${total}개 · 무료 모의고사 — Free EPS-TOPIK practice test | CheesePotato`,
    desc: clip(`EPS-TOPIK 읽기 · 듣기 연습 문제 ${total}개와 70분 모의고사. 해설은 한국어 · 영어. ` +
      'Free EPS-TOPIK practice test with answers explained in English.'),
    body, extraCss: FRAME_WIDE,
    jsonld: [crumbLd([['치즈감자', '/'], ['EPS-TOPIK', '/eps-topik/']])],
  });
}

/* ── 사전 ───────────────────────────────────────────────────── */
/* topik-writing 을 고치며 배운 것을 그대로 적용한다 — 표제어마다 제 주소를
   가진 쪽 하나. 지금은 낱말 5,346개(정확히는 GLOSSARY 를 head 로 묶은
   4,209개 — 「5,346」은 활용형까지 센 찾기용 꼴 수다, docs/glossary.json
   참고)가 오직 #dictionary 화면 하나로만 있어서 크롤러에게는 안 보인다.
   문법 표현·TOPIK 문항은 진작 다 정적 쪽을 얻었는데 낱말만 빠져 있었다.

   내용은 GLOSSARY(표제어·품사·영어 뜻) + SENSES(뜻풀이가 여럿인 말만,
   2,391개) + EXAMPLES(예문 하나, 4,207개)를 그대로 쓴다 — 앱의 사전
   화면(dictDrawMore)이 보여주는 것과 똑같다. */
const DICT_HEADS = [...new Map(
  Object.values(GLOSSARY).map((v) => [v.head, v])
).values()].sort((a, b) => a.head.localeCompare(b.head, 'ko'));

/* ── TOPIK I 필수 낱말(단어 섹션 자료, vocab-topik1.js) ─────────────────
   검수를 거친 B급 낱말 1,930개. 이 낱말의 사전 쪽은 **보강한 쪽**을 낸다(docs/plans/vocab-plan.md 4층 「검색 유입」):
   영어 검색에 맞춘 제목 · 로마자 · 활용 · 우리 예문 · 비슷한 말 · 같은 주제 낱말 · 미니 퀴즈 · 구조화 데이터.
   사전(GLOSSARY)에 없는 낱말(490개쯤 — 갈비 · 누나 · 떡볶이 …)도 쪽을 새로 낸다.
   오늘의 단어(wotd.js)는 예전 사전 표제어만 그대로 쓴다 — 홈 문구의 숫자가 그 수를 말한다. */
const VOC = new Map([...VOCAB, ...VOCAB2].map((w) => [w.h, w]));
const TOPIC_NAME = new Map(VOCAB_TOPICS.map((t) => [t.id, t]));
const PAGE_HEADS = [...DICT_HEADS, ...[...VOC.values()].filter((w) => !DICT_HEADS.some((d) => d.head === w.h))
  .map((w) => ({ head: w.h, pos: w.p, en: w.e }))].sort((a, b) => a.head.localeCompare(b.head, 'ko'));
const PAGE_SET = new Set(PAGE_HEADS.map((h) => h.head));
const dictHref = (h) => `/dictionary/${encodeURIComponent(h)}.html`;
const topicMain = (w) => w.t[0]?.split('/')[0];
const byTopic = new Map(VOCAB_TOPICS.map((t) => [t.id, VOCAB.filter((w) => w.t.some((x) => x.split('/')[0] === t.id))]));
const byTopic2 = new Map(VOCAB_TOPICS.map((t) => [t.id, VOCAB2.filter((w) => w.t.some((x) => x.split('/')[0] === t.id))]));
const isT2 = (w) => w.l >= 3;
/* 주제별 목록 쪽 두 벌 — TOPIK I(/topik1-words/) · TOPIK II(/topik2-words/). 링크 끝의 과정 이름은 「단어」 화면이 그 과정을
   골라 열게 한다(words.js show). */
const VL_SETS = {
  topik1: { key: 'topik1', name: 'TOPIK I', num: '1', dir: '/topik1-words/', list: VOCAB, by: byTopic, lv: '1 · 2급' },
  topik2: { key: 'topik2', name: 'TOPIK II', num: '2', dir: '/topik2-words/', list: VOCAB2, by: byTopic2, lv: '3 ~ 6급' },
};
const setOf = (w) => VL_SETS[isT2(w) ? 'topik2' : 'topik1'];
const CONJ_NAME = { present: ['현재', 'present'], past: ['과거', 'past'], future: ['미래', 'future'], and: ['-고 (그리고)', 'and …'], mod: ['꾸미는 꼴', 'before a noun'] };

/* ── 오늘의 단어 자료 ────────────────────────────────────────────
   홈 화면 "오늘의 단어" 카드가 읽는 조그만 자료다. 사전 전체(GLOSSARY,
   363KB)를 그냥 불러오면 낱말 하나 보여주자고 큰 파일을 통째로 받는
   꼴이라, 표제어·품사·짧은 뜻풀이 하나만 추려 따로 낸다.

   뜻풀이 고르는 규칙은 wordPage() 의 본문과 같다(뜻풀이가 있으면 그
   첫 뜻, 없으면 영어 뜻) — 사전 쪽에서 본 낱말과 홈에서 본 낱말의
   뜻이 다르면 안 된다. */
function wotdGloss(entry) {
  const senses = SENSES[entry.head];
  if (senses?.length) return senses[0][0];
  return entry.en || t2(entry.pos);
}

/* 한글 초성 — 사전 목록을 가나다순으로 나눌 자리표다. */
const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
function choOf(head) {
  const code = head.codePointAt(0) - 0xAC00;
  if (code < 0 || code > 11171) return head[0] || '#';   // 한글이 아니면(드묾) 그 글자 그대로
  return CHO[Math.floor(code / (21 * 28))];
}

/* 「TOPIK 문항에서」 — 이 낱말이 우리 TOPIK 문항에 나온 문장 셋과 그 문항 쪽 링크(문항 쪽이 실제로 있는 것만) */
const TREF_SK = { reading: ['topik-reading', '읽기', 'Reading'], listening: ['topik-listening', '듣기', 'Listening'], writing: ['topik-writing', '쓰기', 'Writing'] };
/* 찾은 문장이 정말 그 낱말인지 — 토큰(띄어쓰기 단위)이 줄기로 시작할 때만(「무책임하게」가 「임하다」로, 「묵묵히」가 「묵히다」로, 「파악하여」가 「악하다」로 잡히던 것을 거른다).
   -하다 낱말은 앞 명사 뒤에 하 · 했 · 해 · 합 …이 올 때. 「잊지 마시기」(말다)가 「마시다」로 잡히는 것은 따로 거른다. 못 알아본 것(불규칙 활용)은 그냥 안 보여 준다. */
const refOk = (head, sent) => {
  const toks = sent.replace(/[()「」"'“”‘’.,!?·…]/g, ' ').split(/\s+/).filter(Boolean);
  if (head === '마시다' && /지\s*마(시|세|십)/.test(sent)) return false;
  if (/하다$/.test(head) && head.length > 3) { const noun = head.slice(0, -2); return toks.some((tk) => tk.startsWith(noun) && /^[하했해합함할한]/.test(tk.slice(noun.length))); }
  const stem = /다$/.test(head) ? head.slice(0, -1) : head;
  return toks.some((tk) => tk.startsWith(stem));
};
/* 예문 더 찾기(2026-11-23 검색 유입 진단 — 사전 · 영어로 찾기 쪽 구글 노출 -75%, 순위 9 → 14. 예문이 하나뿐인 얇은 쪽이 많았다):
   우리 TOPIK I · II 낱말 예문(한 · 영 약 2만 문장, 이미 검토해 넣은 것)에서 이 낱말이 실제로 쓰인 문장을 찾아 붙인다. 새로 지어내는 글은 없다.
   잘못 걸리지 않게 — 명사 · 부사는 낱말 그대로이거나 뒤에 조사만 붙은 말, 용언은 refOk(줄기로 시작) 규칙. 한 글자 줄기는 건너뛴다(「옮다」가 「옮기다」로 잡힌다). */
const EX_CORPUS = [];
for (const w of VOCAB) for (const x of w.x || []) EX_CORPUS.push([x[0], x[1], w.h]);
for (const f of readdirSync(join(ROOT, 'vocab-topik2-ex')).filter((x) => /^\d+\.js$/.test(x))) {
  const { EX } = await import(`../vocab-topik2-ex/${f}`); const base = Number(f.split('.')[0]) * 500;
  EX.forEach((xs, i) => (xs || []).forEach((x) => EX_CORPUS.push([x[0], x[1], VOCAB2[base + i]?.h])));
}
const EXC_TOK = EX_CORPUS.map(([ko]) => ko.replace(/[()「」"'“”‘’.,!?·…]/g, ' ').split(/\s+/).filter(Boolean));
const EXC_BY = new Map();
EXC_TOK.forEach((tk, i) => { for (const c of new Set(tk.map((x) => x[0]))) { if (!EXC_BY.has(c)) EXC_BY.set(c, []); EXC_BY.get(c).push(i); } });
const JOSA = /^(들)?(이|가|은|는|을|를|에|에서|에게|의|도|만|과|와|으로|로|이다|이에요|예요|입니다|이나|나|까지|부터|처럼|보다|하고|이랑|랑|께|한테|인|이고|이라는|이라고|라고|이었다|였다|으로서|으로써|에는|에도|에서는|에서도|과의|와의|으로는|로는|이며|이지만|이라서)?$/;
function moreEx(head, pos, skip = [], n = 3) {
  const verb = /다$/.test(head) && /동사|형용사/.test(pos || '');
  if (verb ? head.length < 3 : head.length < 2) return [];
  const seen = new Set(skip), out = [];
  for (const i of EXC_BY.get(head[0]) || []) {
    const [ko, en, src] = EX_CORPUS[i];
    if (!en || seen.has(ko) || ko.length > 70) continue;
    const ok = verb ? refOk(head, ko) : EXC_TOK[i].some((tk) => tk.startsWith(head) && JOSA.test(tk.slice(head.length)));
    if (!ok) continue;
    seen.add(ko); out.push([ko, en]);
    if (out.length >= n) break;
  }
  return out;
}
/* 사전식 쪽 예문 줄에 합칠 TOPIK 문항 문장(우리가 만든 문항 · 기출 아님) — [문장, 주소, 출처 이름] */
const dxTref = (head, src) => {
  const r = REFS[head]; if (!r || !r.n) return [];
  return (r.r || []).filter(([, sk, id, sent]) => TREF_SK[sk] && refOk(head, sent) && existsSync(join(ROOT, TREF_SK[sk][0], `${id}.html`))).slice(0, 3)
    .map(([e, sk, id, sent]) => [sent, `/${TREF_SK[sk][0]}/${id}.html?utm_source=${src}`, `TOPIK ${e} ${TREF_SK[sk][1]} 문항`]);
};
/* 낱말 쪽 사전식(운영자 2026-11-22 시안 「B로 하고 디벨롭하자」 — 이전 쪽은 「구려 · 정신없어」).
   학습자 사전 짜임: 머리(급수 · 품사 · 낱말 · 로마자 · 소리 · 발음) → 이름표 줄(뜻 · 관련어 · 활용 · TOPIK 문항) → 이전/다음.
   예문은 뜻 바로 아래. PC 는 오른쪽 곁칸(같은 주제 낱말 · 이 낱말로 더 하기 · 책), 폰 · 태블릿은 본문 아래로.
   걷은 것: 이모지 카드 「다음 한 걸음」 · 미니 퀴즈(정답이 바로 위에 보였다) · 레벨 테스트 띠 · 이메일 칸(샘플은 바로 받기 링크로) */
/* 사전 찾기 칸 — 참고 사전 쪽처럼 맨 위에서 바로 다른 낱말을 찾는다. page.js 가 앱 사전 검색으로 보낸다(스크립트가 없으면 앱 사전 첫 화면으로) */
const DX_FIND = '<form class="dx-find" data-find role="search" action="/#dictionary"><input name="q" type="search" placeholder="낱말 찾기 · 한국어나 영어로" aria-label="낱말 찾기 · Search a word" autocomplete="off" enterkeyhint="search"><button type="submit">찾기</button></form>';
const dxPlay = (t) => `<button type="button" class="dx-play" data-say="${esc(t)}" aria-label="듣기 · Listen"><i class="wd-say-i" aria-hidden="true"></i></button>`;
const dxRow = (lab, html, id = '') => (html ? `<div class="dx-row"${id ? ` id="${id}"` : ''}><div class="dx-lab">${lab}</div><div class="dx-val">${html}</div></div>` : '');
function dxBody({ head, crumb, meta, rom, pos, en, senses = [], exs = [], rels = null, conj = null, tref = [], same = [], sameAll = '', book = '', addHref, near = '', src = 'dict', note }) {
  const enLine = String(en || '').split(';').map((x) => x.trim()).filter(Boolean).join(' · ');
  const sns = senses.slice(0, 4);
  const sense = sns.length > 1
    ? '<ol class="dx-ko">' + sns.map(([ko, enS]) => `<li>${esc(ko)}${enS && enS.trim() !== String(en || '').trim() ? `<i lang="en">${esc(enS)}</i>` : ''}</li>`).join('') + '</ol>'
    : sns.length ? `<p class="dx-ko1">${esc(sns[0][0])}</p>` : '';
  /* 예문 — 문장마다 재생 단추 · 출처(참고: 큰 사전 쪽은 예문마다 소리와 출처를 단다). TOPIK 문항 문장도 같은 줄에 */
  const play = dxPlay;
  const exList = [
    ...exs.map(([ko, e]) => `<li><p class="dx-xs">${play(ko)}<span class="ex">${esc(ko)}</span></p>${e ? `<i lang="en">${esc(e)}</i>` : ''}<small>치즈감자 예문</small></li>`),
    ...tref.map(([t, href, name]) => `<li><p class="dx-xs">${play(t)}<span class="ex">${esc(t)}</span></p><small><a href="${href}">${esc(name)} →</a></small></li>`),
  ];
  const exHtml = exList.length ? `<ul class="dx-ex">${exList.join('')}</ul>` + (tref.length ? '<p class="dx-tnote">TOPIK 문항 문장은 치즈감자가 만든 연습 문항이에요 · 기출 아님 <span lang="en">Our original practice questions, not past papers</span></p>' : '') : '';
  /* 관련어 지도 — 가운데 낱말, 양옆에 비슷한 말 · 반대말 · 높임말(참고: 큰 사전 쪽의 유의어 지도를 줄과 글자만으로) */
  const RN = { syn: ['비슷한 말', 'similar'], ant: ['반대말', 'opposite'], hon: ['높임말', 'polite'] };
  const groups = rels ? Object.entries(rels).filter(([k, v]) => RN[k] && v?.length) : [];
  const word = (x) => (PAGE_SET.has(x) ? `<a href="${dictHref(x)}">${esc(x)}</a>` : `<span>${esc(x)}</span>`);
  const grp = ([k, v]) => `<div class="dx-mg"><b>${RN[k][0]} <small lang="en">${RN[k][1]}</small></b>${v.map(word).join('')}</div>`;
  const relHtml = groups.length ? `<div class="dx-map"><div class="dx-ml">${groups.filter((_, i) => i % 2 === 0).map(grp).join('')}</div><div class="dx-mc">${esc(head)}</div><div class="dx-mr">${groups.filter((_, i) => i % 2 === 1).map(grp).join('')}</div></div>` : '';
  const conjHtml = conj ? '<table class="dx-conj">' + conj.map(([k, v]) => `<tr><td>${CONJ_NAME[k][0]}</td><td><b>${esc(v)}</b></td></tr>`).join('') + '</table>' : '';
  /* 바로가기 줄 — 있는 칸만, 내리는 동안 머리글 밑에 붙어 있다 */
  const tabs = [['dx-mean', '뜻'], exHtml && ['dx-exs', `예문 ${exList.length}`], relHtml && ['dx-rels', '관련어'], conjHtml && ['dx-conjs', '활용']].filter(Boolean);
  /* 발음 상자 — 참고 사전처럼 [발음] 과 듣기를 한 상자에. 소리가 바뀌는 낱말은 규칙과 「왜?」 풀이를 아래에 */
  const pr = pron(head, pos);
  const prNames = pr ? pr.rules.map((k) => PRON_RULES[k]).filter(Boolean) : [];
  const sound = `<div class="dx-sound"><b class="dx-pr">[${esc(pr ? pr.s : head)}]</b>${rom ? `<i lang="en">${esc(rom)}</i>` : ''}${sayBtn(head)}</div>` +
    (prNames.length ? `<details class="dx-why"><summary>${prNames.map((n) => `${esc(n[0])} <span lang="en">${esc(n[1])}</span>`).join(' · ')} — 왜 다르게 소리 나요?</summary><ul>${prNames.map((n) => `<li><b>${esc(n[0])} (${esc(n[1])})</b> <span lang="en">${esc(n[2])}</span></li>`).join('')}</ul></details>` : '');
  const main = [
    DX_FIND,
    crumb,
    '<header class="dx-head">' +
      `<p class="dx-meta">${meta}</p>` +
      `<h1>${esc(head)}</h1>` +
      sound +
      `<div class="dx-act"><a class="dx-p" href="${addHref}">＋ 단어장에 담기</a><a class="dx-s" href="/?utm_source=${src}#blocks">이 낱말로 게임 · 2분</a></div>` +
    '</header>',
    `<nav class="dx-tabs" aria-label="바로가기">${tabs.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('')}</nav>`,
    dxRow('뜻 <small>Meaning</small>', (enLine ? `<p class="dx-en" lang="en">${esc(enLine)}</p>` : `<p class="dx-en">${esc(t2(pos))}</p>`) + sense + (sns.length ? '<p class="dx-srcl">뜻풀이 · 국립국어원 한국어기초사전</p>' : ''), 'dx-mean'),
    dxRow('예문 <small>Examples</small>', exHtml, 'dx-exs'),
    dxRow('관련어 <small>Related</small>', relHtml, 'dx-rels'),
    dxRow('활용 <small>해요체</small>', conjHtml, 'dx-conjs'),
    near,
    note,
  ].filter(Boolean).join('\n');
  const side = [
    same.length ? `<section><h3>같은 주제 낱말</h3><p class="dx-same">${same.map((x) => `<a href="${dictHref(x)}">${esc(x)}</a>`).join('')}</p>${sameAll}</section>` : '',
    '<section><h3>이 낱말로 더 하기</h3><ol>' +
      `<li><a href="/?utm_source=${src}#blocks">낱말 감자 게임 · 2분</a></li>` +
      `<li><a href="${addHref}">「${esc(head)}」 카드로 외우기 · 복습</a></li>` +
      `<li><a href="/?lt=1&amp;utm_source=${src}">내 한국어 레벨 재기 · 3분</a></li>` +
      `<li><a href="/en/topik-writing/?utm_source=${src}">TOPIK 쓰기 연습 · AI 채점</a></li></ol></section>`,
    book,
    '<section><h3>낱말 목록 내려받기</h3><p><a href="/topik-vocabulary-list/">TOPIK 낱말 10,189개 · CSV · Anki →</a></p></section>',
  ].filter(Boolean).join('');
  return `<div class="dx-lay"><article class="dx">${main}</article><aside class="dx-side">${side}</aside></div>`;
}
/* 곁칸 책 한 칸 — 이름 · 가격은 docs/shop.json, 샘플은 이메일 없이 바로 받기 */
const dxBook = (id, src) => {
  const b = SHOPJ.books.find((x) => x.id === id);
  if (!b) throw new Error('shop.json 에 없는 책: ' + id);
  return `<section><h3>책으로 이어서</h3><p class="dx-bk"><b>${esc(b.title.en)}</b><span>${esc(b.sub.ko || b.sub.en)} · PDF $${esc(b.price)}</span></p>` +
    `<p><a class="dx-bk-go" href="/shop/${id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=${src}">책 보기 →</a>` +
    (b.sample ? ` · <a href="/assets/books/${id}/sample.pdf" download data-ev="샘플받기" data-ev-from="${src}">무료 샘플 ${b.sample.pages}쪽</a>` : '') + '</p></section>';
};
const DX_CSS = [
  '@media(min-width:901px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}',
  '.dx-lay{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:56px;align-items:start}',
  '.dx{min-width:0;max-width:780px}',
  '.dx-head{padding:2px 0 20px;border-bottom:2px solid var(--ink)}',
  '.dx-meta{margin:0;font-size:13px;color:var(--dim)}.dx-meta b{color:var(--orange-deep,#AE4710);font-weight:700}',
  // 화면 틀 A(운영자 2026-12-13): 쪽 제목 PC 44 · 태블릿 36 · 폰 30
  '.dx-head h1{font-size:44px;line-height:1.15;margin:8px 0 8px;letter-spacing:-.02em}@media(max-width:900px){.dx-head h1{font-size:36px}}',
  '.dx-find{display:flex;gap:0;margin:0 0 18px;max-width:520px;border:1.5px solid var(--ink);border-radius:8px;overflow:hidden;background:var(--card)}',
  '.dx-find input{flex:1;min-width:0;border:0;padding:11px 14px;font:inherit;font-size:15.5px;background:transparent;color:var(--ink);outline:0}',
  '.dx-find button{border:0;padding:0 18px;font:inherit;font-weight:700;font-size:14.5px;background:var(--ink);color:var(--bg);cursor:pointer}',
  '.dx-sound{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:10px 14px;border:1px solid var(--line);border-radius:8px;background:var(--card)}',
  '.dx-pr{font-size:19px;letter-spacing:.02em}.dx-sound>i{font-style:italic;color:var(--dim);font-size:15px}',
  '.dx-sound .wd-say{padding:6px 12px;font-size:13.5px;border-radius:5px}',
  '.dx-why{margin:8px 0 0;font-size:13.5px;color:var(--dim)}.dx-why summary{cursor:pointer}.dx-why ul{margin:6px 0 0;padding-left:18px}.dx-why b{color:var(--ink)}',
  '.dx-srcl{margin:10px 0 0;font-size:12px;color:var(--dim)}',
  '.dx-act{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 0}',
  // 단추 한 모양: 높이 44 · 모서리 8. 보조 단추는 「깃허브식」(옅은 잉크 면 + 옅은 테두리 — app-views.css --btn2-* 와 같은 값, 운영자 2026-12-14)
  '.dx-act a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:8px;font-weight:700;font-size:14.5px;text-decoration:none}',
  '.dx-p{background:var(--ink);color:var(--bg)}.dx-s{border:1px solid rgba(var(--ink-rgb),.14);background:rgba(var(--ink-rgb),.06);color:var(--ink);font-weight:600}.dx-s:hover{background:rgba(var(--ink-rgb),.1)}',
  '.dx-row{display:grid;grid-template-columns:110px minmax(0,1fr);gap:0 22px;padding:18px 0;border-bottom:1px solid var(--line)}',
  '.dx-lab{font-size:13px;font-weight:700;color:var(--dim);padding-top:3px}.dx-lab small{display:block;font-weight:500;font-size:12px}',
  '.dx-val{min-width:0}',
  '.dx-en{margin:0;font-size:21px;font-weight:700;line-height:1.4}',
  '.dx-ko1{margin:4px 0 0;font-size:15.5px;color:var(--ink-2,var(--ink))}',
  '.dx-ko{margin:8px 0 0;padding-left:22px;font-size:15.5px}.dx-ko li{margin:3px 0}.dx-ko li::marker{color:var(--orange-deep,#AE4710);font-weight:800}.dx-ko i{display:block;font-style:normal;font-size:13.5px;color:var(--dim)}',
  '.dx-ex{margin:0;padding:0;list-style:none}',
  '.dx-ex li{padding:0 0 12px;margin:0 0 12px;border-bottom:1px dashed var(--line)}.dx-ex li:last-child{border:0;margin:0;padding:0}',
  '.dx-xs{display:flex;align-items:flex-start;gap:10px;margin:0;font-size:16.5px;line-height:1.55}',
  '.dx-xs .ex{flex:1;min-width:0;cursor:pointer;background:none;border:0;border-radius:0;padding:0;margin:0;font-size:inherit}',
  '.dx-ex>li>i{display:block;font-style:normal;font-size:14px;color:var(--dim);margin:2px 0 0 38px}',
  '.dx-ex>li>small{display:block;margin:4px 0 0 38px;font-size:12px;color:var(--dim)}.dx-ex small a{color:var(--dim)}',
  '.dx-play{flex:none;width:28px;height:28px;margin-top:1px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:5px;background:var(--soft);color:var(--ink);cursor:pointer;padding:0 0 0 2px}.dx-play:hover{border-color:var(--ink)}.dx-play.on{border-color:var(--brand)}',
  '.dx-tabs{position:sticky;top:64px;z-index:5;display:flex;gap:20px;margin:0;padding:12px 0;background:var(--bg);border-bottom:1px solid var(--line);font-size:14.5px;font-weight:700}',
  '.dx-tabs a{color:var(--dim);text-decoration:none}.dx-tabs a:hover{color:var(--ink)}',
  '.dx-row{scroll-margin-top:120px}',
  '.dx-map{display:grid;grid-template-columns:auto auto 1fr;align-items:center;gap:0}',
  '.dx-mc{padding:10px 18px;border:1.5px solid var(--ink);border-radius:8px;font-size:19px;font-weight:800;background:var(--card)}',
  '.dx-ml,.dx-mr{display:flex;flex-direction:column;gap:10px}.dx-ml{align-items:flex-end}',
  '.dx-mg{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;padding:6px 14px;position:relative;font-size:15.5px}',
  '.dx-ml .dx-mg{justify-content:flex-end;border-right:1px solid var(--ink);margin-right:0}.dx-mr .dx-mg{border-left:1px solid var(--ink)}',
  ".dx-ml .dx-mg::after,.dx-mr .dx-mg::before{content:'';position:absolute;top:50%;width:14px;border-top:1px solid var(--ink)}.dx-ml .dx-mg::after{right:-15px}.dx-mr .dx-mg::before{left:-15px}",
  '.dx-ml{padding-right:14px}.dx-mr{padding-left:14px}',
  '.dx-mg b{width:100%;font-size:12px;font-weight:700;color:var(--dim)}.dx-ml .dx-mg b{text-align:right}.dx-mg b small{font-weight:500}',
  '.dx-mg a{color:var(--ink)}',
  '.dx-conj{border-collapse:collapse;font-size:15.5px}.dx-conj td{padding:6px 22px 6px 0;border-bottom:1px solid var(--line)}.dx-conj td:first-child{color:var(--dim);font-size:13px}.dx-conj tr:last-child td{border-bottom:0}',
  '.dx-tnote{margin:8px 0 0;font-size:12.5px;color:var(--dim)}',
  '.dx .near{display:flex;flex-wrap:nowrap;justify-content:space-between;gap:12px;margin:20px 0 0}',
  '.dx .near a{flex:0 1 auto;background:none;border:0;padding:4px 0;font-size:15.5px;color:var(--ink);text-decoration:none}.dx .near a:hover{text-decoration:underline}',
  '.dx .near a b{display:inline;margin-right:6px;font-size:12.5px;color:var(--dim);font-weight:600}.dx .near a:last-child{text-align:right}',
  '.dx .note{margin:18px 0 0}',
  '.dx-side{position:sticky;top:88px;font-size:14.5px}',
  '.dx-side section{padding:0 0 18px;margin:0 0 18px;border-bottom:1px solid var(--line)}.dx-side section:last-child{border-bottom:0}',
  '.dx-side h3{margin:0 0 10px;font-size:13.5px;font-weight:800}',
  '.dx-side p{margin:0}.dx-side ol{margin:0;padding-left:18px;line-height:1.9}.dx-side a{color:var(--ink)}',
  '.dx-same{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:15px}.dx-same a{text-decoration:none;border-bottom:1px solid var(--line)}.dx-same a:hover{border-color:var(--ink)}',
  '.dx-all{margin-top:10px!important;font-size:12.5px}.dx-all a{color:var(--dim)}',
  '.dx-bk b{display:block;font-size:14.5px}.dx-bk span{display:block;font-size:13px;color:var(--dim);margin:2px 0 8px}',
  'a.dx-bk-go{font-weight:700;color:var(--orange-deep,#AE4710)}',
  '@media(max-width:900px){.dx-lay{grid-template-columns:minmax(0,1fr);gap:28px}.dx-side{position:static;border-top:2px solid var(--ink);padding-top:20px}}',
  /* 상위 4개와 같은 틀(운영자 2026-12-18 「사전 쪽도 같은 틀로」) — 위 규칙을 덮는다: 머리를 누르는 카드 한 장으로, 곁칸은 테두리 상자 ·
     「이 낱말로 더 하기」는 누르는 칸, 찾기 칸 테두리 2px. 주황은 걷는다(급수 글자 · 뜻 번호 · 책 보기) */
  '.dx-head{padding:20px 22px;border:2px solid var(--ink);border-bottom-width:5px;border-radius:12px;background:var(--card);margin:0 0 6px}',
  '.dx-meta b{color:var(--ink)}.dx-ko li::marker{color:var(--dim)}a.dx-bk-go{color:var(--ink)}',
  '.dx-find{border-width:2px}',
  '.dx-s{border:2px solid var(--ink);border-bottom-width:4px;background:var(--card)}.dx-s:hover{background:var(--soft)}',
  '.dx-side section{padding:16px;margin:0 0 14px;border:1px solid var(--line);border-radius:10px;background:var(--card)}.dx-side section:last-child{border:1px solid var(--line)}',
  '.dx-side h3{font-size:15px}',
  '.dx-side ol{list-style:none;padding:0;display:grid;gap:8px;line-height:1.4}.dx-side ol a{display:block;padding:9px 12px;border:2px solid var(--line);border-bottom-width:4px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px}.dx-side ol a:hover{border-color:var(--ink)}',
  '@media(max-width:900px){.dx-side{border-top:0;padding-top:0}}',
  '@media(max-width:600px){.dx-head{padding:16px}}',
  '@media(max-width:600px){.dx-tabs{top:56px;gap:16px}.dx-map{grid-template-columns:auto 1fr}.dx-mc{grid-column:1;grid-row:1/3;font-size:17px;padding:8px 12px}.dx-ml{grid-column:2;grid-row:1}.dx-mr{grid-column:2;grid-row:2}.dx-ml,.dx-mr{align-items:stretch;padding:0 0 0 14px}.dx-ml .dx-mg{justify-content:flex-start;border-right:0;border-left:1px solid var(--ink)}.dx-ml .dx-mg b{text-align:left}.dx-ml .dx-mg::after{display:none}.dx-ml .dx-mg::before{content:\'\';position:absolute;top:50%;left:-15px;width:14px;border-top:1px solid var(--ink)}.dx-row{grid-template-columns:minmax(0,1fr);gap:6px;padding:15px 0}.dx-head h1{font-size:30px}.dx-en{font-size:19px}}',
].join('');

const THIN_DICT = new Set();   // 얇은 사전 쪽(noindex · 사이트맵 뺌) — wordPage 가 채운다
function wordPage(entry, prev, next) {
  if (VOC.has(entry.head)) return vocabPage(VOC.get(entry.head), prev, next);
  const { head, pos, en } = entry;
  const firstEn = (en || '').split(';')[0].trim();
  /* 「hello in Korean」처럼 거꾸로(영어→한국어) 찾는 사람이 실제로 많다.
     제목 앞자리를 그 검색에 맞춘다 — 한국어 표제어는 어차피 본문 h1 과
     제목 뒷자리에 그대로 있어 한국어 쪽 검색도 놓치지 않는다. */
  /* 2026-10-21(운영자 「사전 쪽 제목 개선」): 보강한 낱말 쪽(vocabPage)은 10-11 에 「뜻」을 앞에 붙였는데 이 쪽들은 빠져 있었다.
     Search Console 에서 「알몸」 「새엄마」 「사회생활 뜻」 처럼 한국어로 뜻을 찾는 질의가 노출은 많고 클릭이 적었다 → 같은 모양으로. */
  const romH = romanize(head);
  const title = firstEn
    ? `${head} 영어로 · 뜻 — "${esc(firstEn)}"${romH ? ` (${esc(romH)})` : ''} meaning in Korean`
    : `${head} 뜻 — 한국어 낱말 사전 | CheesePotato`;
  const senses = SENSES[head];
  const example = EXAMPLES[head];
  const headTag = pos ? `${head}(${pos})` : head;   // 품사가 없는 표제어(감탄사류)엔 빈 괄호를 안 붙인다
  /* 뜻을 먼저, 뒤에 누를 까닭(소리 · 예문 · 무료) — vocabPage 설명과 같은 갈래. 이 쪽에 실제로 있는 것만 적는다 */
  const desc = clip(`${head}${pos ? `(${pos})` : ''} 영어로 · 뜻 — ` + (senses?.length
    ? `${senses[0][0]}${senses[0][1] ? ` (${senses[0][1]})` : ''}`
    : `${en || '한국어 낱말'}`) + `. 🔊 Hear it${example ? ', see an example' : ''} and add it to your wordbook. Free, no sign-up.`);

  /* 얇은 쪽 걸러 내기(2026-11-28 운영자 「ㄱㄱ」 — 검색 진단: 색인 12.7K 중 사전 · 영어로 찾기가 1만 3천, 4,112쪽은 구글이 「발견만 하고 안 읽음」).
     뜻풀이도, 예문(우리 것 · 낱말 예문 · TOPIK 문항 문장)도 없이 영어 한 줄뿐인 쪽은 검색에 넣지 않고(noindex, 링크는 따라가게) 사이트맵에서도 뺀다.
     쪽은 그대로 열린다 — 사람이 찾아오면 보인다. 내용이 생기면(예문 · 뜻풀이) 다음 빌드에서 저절로 다시 들어간다 */
  const exsW = [...(example ? [[example.ex, example.en]] : []), ...moreEx(head, pos, example ? [example.ex] : [], example ? 2 : 3)];
  const trefW = dxTref(head, 'dict-topik');
  const thin = !(senses?.length) && !exsW.length && !trefW.length;
  if (thin) THIN_DICT.add(head);
  /* 사전식 쪽(dxBody) — 뜻풀이가 여럿이면 번호, 예문은 뜻 아래 */
  const body = dxBody({
    head, pos, en, src: 'dict',
    crumb: `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/dictionary/">사전</a> › ${esc(head)}</nav>`,
    meta: pos ? esc(pos) : '낱말',
    rom: romanize(head),
    senses: senses || [],
    exs: exsW,
    tref: trefW,
    addHref: `/#dictionary/${encodeURIComponent(head)}`,
    near: (prev || next) ? '<div class="near">' +
      (prev ? `<a href="/dictionary/${encodeURIComponent(prev.head)}.html"><b>← 이전</b>${esc(prev.head)}</a>` : '<span></span>') +
      (next ? `<a href="/dictionary/${encodeURIComponent(next.head)}.html"><b>다음 →</b>${esc(next.head)}</a>` : '') +
      '</div>' : '',
    note: senses?.length ? '<p class="note">뜻풀이: 국립국어원 한국어기초사전(CC BY-SA 2.0 KR)' + (example ? ' · 예문: 치즈감자' : '') + '</p>' : '',
  });

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTerm',
      '@id': `${SITE}/dictionary/${encodeURIComponent(head)}.html`,
      name: head,
      description: senses?.length ? senses[0][0] : (en || undefined),
      inDefinedTermSet: `${SITE}/dictionary/`,
      inLanguage: 'ko',
    },
    crumbLd([['치즈감자', '/'], ['사전', '/dictionary/'], [head, null]]),
  ];
  return page({
    url: `/dictionary/${encodeURIComponent(head)}.html`,
    title, desc, body, jsonld,
    extraCss: VOCAB_CSS + DX_CSS,
    ...(thin ? { extraHead: '<meta name="robots" content="noindex,follow">' } : {}),
  });
}

/* 낱말 쪽 모양(운영자 지적 2026-10-01 「정신없다」 — 검색으로 가장 많이 들어오는 쪽이다).
   첫 카드 하나(낱말 · 로마자 · 뜻) → 예문 → 활용 → 퀴즈. 이름표는 한국어 하나에 영어를 작게, 선은 가늘게. */
const VOCAB_CSS = [
  '.wd-top{display:flex;align-items:center;gap:8px;margin:0 0 14px;text-decoration:none;font-weight:800;font-size:15px;letter-spacing:-.01em}',
  '.wd-top img{width:28px;height:28px;border-radius:50%}',
  '.wd-hero{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:22px 22px 20px;margin:4px 0 6px}',
  '.wd-tags{display:flex;gap:6px;flex-wrap:wrap}',
  '.wd-hero h1{font-size:44px;line-height:1.15;margin:14px 0 2px;letter-spacing:-.03em}',
  '.wd-rom{margin:0;color:var(--dim);font-size:15px;font-style:italic}',
  '.wd-pron{margin:6px 0 0;font-size:15.5px}.wd-pron b{font-size:18px;color:var(--ink)}.wd-pron span{color:var(--dim);font-size:13.5px}',
  '.wd-pron-why{margin:4px 0 0;font-size:13.5px;color:var(--dim)}.wd-pron-why summary{cursor:pointer;font-weight:700}.wd-pron-why ul{margin:8px 0 4px;padding-left:20px}.wd-pron-why p{margin:6px 0 0}',
  '.wd-en{margin:14px 0 0;font-size:20px;font-weight:700;line-height:1.45}',
  '.wd-senses{margin:12px 0 0;padding:12px 0 0 20px;border-top:1px solid var(--line);font-size:15.5px;color:var(--ink)}',
  '.wd-senses li{margin:2px 0}.wd-senses i{display:block;font-style:normal;font-size:13.5px;color:var(--dim)}',
  '.wd-rels{display:flex;flex-direction:column;gap:6px;margin-top:14px}',
  '.wd-rel{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14px}',
  '.wd-rel b{font-size:12.5px;font-weight:600;color:var(--dim);min-width:56px}',
  '.wd-rel a,.wd-rel span{padding:3px 11px;border-radius:8px;background:var(--soft);border:1px solid var(--line);text-decoration:none}',
  'h2 small{font-weight:500;font-size:12.5px;margin-left:4px;opacity:.8}',
  '.wd-exs{display:flex;flex-direction:column;gap:8px}',
  '.wd-exs .ex{margin:0;background:var(--card);border:1px solid var(--line);border-left:3px solid var(--brand);border-radius:8px;padding:12px 16px;font-size:16.5px}',
  '.ex i{display:block;color:var(--dim);font-size:14px;font-style:normal;margin-top:3px}',
  '.wd-conj{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}',
  '.wd-conj div{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:10px 13px}',
  '.wd-conj b{display:block;font-size:17px}.wd-conj span{font-size:12px;color:var(--dim)}',
  '.wd-quiz{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 18px}',
  '.wd-q{margin:0 0 10px;font-weight:700}.wd-q span{display:block;font-weight:400;font-size:13px;color:var(--dim)}',
  '.quiz{margin:0;padding:0;list-style:none;counter-reset:q;display:grid;gap:6px}',
  '.quiz li{counter-increment:q;border:1px solid var(--line);border-radius:7px;padding:8px 12px;font-size:15px}',
  '.quiz li::before{content:counter(q) ". ";color:var(--dim);font-weight:700}',
  '.ans{margin:10px 0 0}.ans summary{cursor:pointer;font-weight:700;font-size:14.5px}.ans p{margin:6px 0 0;font-size:14.5px}',
  '.note{font-size:12.5px;color:var(--dim)}',
  '@media(max-width:600px){.wd-hero{padding:18px 16px}.wd-hero h1{font-size:38px}.wd-en{font-size:18px}}',
].join('');
/* 보강한 낱말 쪽 — TOPIK I 필수 낱말. */
function vocabPage(w, prev, next) {
  const head = w.h, rom = romanize(head) || '';
  const firstEn = w.e.split(';')[0].trim();
  const conj = conjugate(head, w.p);
  const tpName = TOPIC_NAME.get(topicMain(w));
  const vs = setOf(w);
  const tp = tpName && vs.by.get(tpName.id)?.length ? tpName : null;
  /* 사전 뜻풀이는 같은 꼴의 다른 낱말까지 한데 묶여 있다(먹다: 「귀가 먹다」 · 「밥을 먹다」). 여기 낱말의 영어 뜻과
     겹치는 풀이만 싣는다 — 안 그러면 「먹다 = be deaf」가 맨 위에 선다. */
  const STOP = new Set(['to', 'be', 'of', 'in', 'on', 'at', 'or', 'an', 'as', 'the', 'and', 'for', 'something', 'someone', 'one']);
  const toks = (x) => (String(x).toLowerCase().match(/[a-z]{2,}/g) || []).filter((y) => !STOP.has(y));
  const enWords = new Set(toks(`${w.e} ${w.s}`));
  const senses = (SENSES[head] || []).filter(([, enS]) => toks(enS).some((x) => enWords.has(x))).slice(0, 2);
  /* 검색 결과에 보이는 두 줄 — 운영자 지적(2026-10-01): 영어 · 한국어 · 「3급 명사」 같은 말이 뒤섞여 정신없었다.
     제목은 짧게(검색어 「… in Korean」 + 낱말), 설명은 영어 한 갈래로 읽히게 쓰고 예문은 한국어 한 줄만. */
  /* 2026-10-07(운영자 「검색 노출은 많은데 클릭이 적다」): 두 검색을 한 줄에 — 「가게 meaning」 과 「shop in Korean」.
     낱말 + meaning 을 맨 앞에, 영어 뜻을 바로 뒤에. 설명은 답 먼저 · 무료 · 소리 · 퀴즈로 누를 까닭을 준다. */
  /* 2026-10-11: Search Console 검색어를 보니 「가능」 「그」 「미루다」 처럼 한국어로 뜻을 찾는 사람이 많다 — 영어 제목만으로는 눌릴 까닭이 없다. 「뜻」 한 글자로 두 갈래 모두에게 읽히게 한다 */
  /* 2026-11-02(운영자 「1번 진행」): Search Console 에 「소독약 영어로」 「시청자 영어로」 처럼 한국어로 영어 번역을 찾는 질의가 노출은 많고(51 · 22) 클릭이 1 뿐이었다 → 「영어로」를 제목 맨 앞에. 브랜드 꼬리는 길이를 아끼려 뺀다(검색 결과가 알아서 붙인다) */
  const title = `${head} 영어로 · 뜻 — "${firstEn}" (${rom}) meaning in Korean`;
  const posEn = POS_EN[w.p] ? ` ${POS_EN[w.p]}` : '';
  const ex = w.x[0]?.[0] ? ` Example: ${w.x[0][0]}` : '';
  const desc = clip(`${head} 영어로 "${firstEn}" · 뜻. ${head} (${rom}) means "${firstEn}" in Korean — a TOPIK ${isT2(w) ? 'II' : 'I'} level ${w.l}${posEn || ' word'}. 🔊 Hear it · examples${conj ? ' · conjugation' : ''} · related words. Free.`);   // 2026-10-21: 155자 안에 끝나게 줄임 — 검색 결과에서 「Free, no…」처럼 잘리던 쪽이 많았다


  const same = ((isT2(w) ? byTopic2 : byTopic).get(topicMain(w)) || []).filter((x) => x !== w).slice(0, 14);
  const bookId = isT2(w) ? 'topik2-vocab-1000' : 'topik1-vocab';

  const body = dxBody({
    head, pos: w.p, en: w.e, rom, src: 'dict',
    crumb: `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/dictionary/">사전</a>${tp ? ` › <a href="${vs.dir}${tp.id}.html">${vs.name} ${esc(tp.ko)}</a>` : ''} › ${esc(head)}</nav>`,
    meta: `<b>TOPIK ${isT2(w) ? 'II' : 'I'} · ${w.l}급</b> · ${esc(w.p)}`,
    senses, exs: [...(w.x || []), ...moreEx(w.h, w.p, (w.x || []).map((x) => x[0]), Math.max(0, 4 - (w.x || []).length))], rels: w.r || null, conj,   // 예문 4개까지 — 모자라면 우리 낱말 예문에서 (2026-11-23)
    tref: dxTref(head, 'dict-topik'),
    same: same.map((x) => x.h),
    sameAll: tp ? `<p class="dx-all"><a href="${vs.dir}${tp.id}.html">${vs.name} ${esc(tp.ko)} 낱말 전부 보기 →</a></p>` : '',
    book: dxBook(bookId, 'dict'),
    addHref: `/#words/w/${encodeURIComponent(head)}`,
    near: (prev || next) ? '<div class="near">' +
      (prev ? `<a href="${dictHref(prev.head)}"><b>← 이전</b>${esc(prev.head)}</a>` : '<span></span>') +
      (next ? `<a href="${dictHref(next.head)}"><b>다음 →</b>${esc(next.head)}</a>` : '') + '</div>' : '',
    note: '<p class="note">어휘 급수: 국립국어원 「국제 통용 한국어 표준 교육과정」(공공누리 1유형)' + (senses?.length ? ' · 뜻풀이: 국립국어원 한국어기초사전(CC BY-SA 2.0 KR)' : '') + ' · 예문: 치즈감자</p>',
  });

  const url = dictHref(head);
  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'DefinedTerm', '@id': `${SITE}${url}`,
      name: head, alternateName: rom, description: w.e, inLanguage: 'ko',
      inDefinedTermSet: tp ? `${SITE}${vs.dir}${tp.id}.html` : `${SITE}/dictionary/`,
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: `What does ${head} mean in Korean?`,
          acceptedAnswer: { '@type': 'Answer', text: `${head} (${rom}) means "${w.e}". It is a TOPIK ${w.l} level ${w.p === '동사' ? 'verb' : w.p === '형용사' ? 'adjective' : w.p === '명사' ? 'noun' : 'word'}. Example: ${w.x[0]?.[0] || ''} — ${w.x[0]?.[1] || ''}` } },
        ...(conj ? [{ '@type': 'Question', name: `How do you conjugate ${head}?`,
          acceptedAnswer: { '@type': 'Answer', text: `Present: ${conj[0][1]}. Past: ${conj[1][1]}. Future: ${conj[2][1]}.` } }] : []),
      ],
    },
    crumbLd([['치즈감자', '/'], ['사전', '/dictionary/'], ...(tp ? [[`${vs.name} ${tp.ko}`, `${vs.dir}${tp.id}.html`]] : []), [head, null]]),
  ];
  return page({
    url, title, desc, body, jsonld,
    extraCss: VOCAB_CSS + DX_CSS,
  });
}

/* 낱말 목록 쪽(주제별) — 「TOPIK 1 vocabulary list」 「Korean food vocabulary」 「TOPIK 2 vocabulary」 같은 검색을 받는다. */
/* 낱말 목록 쪽 — 문항 · 코스 쪽과 같은 두 칸(2026-11-22 「다음 영역」): 본문에 표, 오른쪽 곁칸 상자(다른 주제 · 더 하기 · 책).
   전에는 한 칸 · 검정 큰 단추 · 아래에 다른 주제 칩이었다. */
const VL_BOOK = { topik1: 'topik1-vocab', topik2: 'topik2-vocab-1000' };
const vlBookBox = (vs, src) => {
  const b = SHOPJ.books.find((x) => x.id === VL_BOOK[vs.key]); if (!b) throw new Error('shop.json 에 없는 책: ' + VL_BOOK[vs.key]);
  const bu = `/shop/${b.id}/?utm_source=hub&amp;utm_medium=page&amp;utm_content=${src}`;
  return `<section class="tq-box"><h3>책으로 이어서</h3><div class="tq-bkin"><a href="${bu}"><img src="${esc(b.coverImg)}" alt="" width="56" height="80" loading="lazy"></a>` +
    `<div><b>${esc(b.title.ko)}</b><small>PDF · $${esc(b.price)}</small><a class="tq-bkgo" href="${bu}">책 보기 →</a>` +
    (b.sample ? `<a class="tq-smp" href="/assets/books/${b.id}/sample.pdf" download data-ev="샘플받기" data-ev-from="${src}">무료 샘플 ${b.sample.pages}쪽</a>` : '') + '</div></div></section>';
};
function vocabListPage(vs, tp, list) {
  const n = list.length;
  const rows = list.map((w) => `<tr><td><a href="${dictHref(w.h)}">${esc(w.h)}</a></td><td class="rom">${esc(romanize(w.h) || '')}</td><td lang="en">${esc(w.s || w.e.split(';')[0])}</td><td>${esc(w.p)}</td></tr>`).join('');
  const topics = VOCAB_TOPICS.filter((x) => vs.by.get(x.id)?.length);
  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="${vs.dir}">${vs.name} 낱말</a> › ${esc(tp.ko)}</nav>`,
    `<span class="badge">${vs.name} · ${esc(tp.en)}</span>`,
    `<h1>${vs.name} ${esc(tp.ko)} 낱말 <small>${n}개</small></h1>`,
    `<p class="lead">자주 나오는 차례로 ${n}개 — 낱말을 누르면 예문 · 활용 · 발음이 있어요.<br><span lang="en">TOPIK ${vs.num} ${esc(tp.en)} vocabulary, most frequent first.</span></p>`,
    `<a class="tq-app" href="/#words/topic/${tp.id}/${vs.key}">이 ${n}개를 카드로 외우기 →</a>`,
    `<table class="vl"><thead><tr><th>낱말</th><th>Romanization</th><th>English</th><th>품사</th></tr></thead><tbody>${rows}</tbody></table>`,
    '<p class="note"><a href="/topik-vocabulary-list/">CSV · Anki 로 내려받기 →</a> · 어휘 급수: 국립국어원 「국제 통용 한국어 표준 교육과정」(공공누리 1유형) · 뜻 · 예문: 치즈감자</p>',
  ].join('\n');
  const side = '<aside class="dx-side tq-side">' +
    `<section class="tq-box"><h3>다른 주제 <small>${vs.name} · ${topics.length}갈래</small></h3><ol class="tq-list">` +
      topics.map((x) => `<li${x.id === tp.id ? ' class="on" aria-current="page"' : ''}><a href="${vs.dir}${x.id}.html"><span>${vs.by.get(x.id).length}</span>${esc(x.ko)}</a></li>`).join('') + '</ol></section>' +
    vlBookBox(vs, `vl_${vs.key}`) + '</aside>';
  const body = `<div class="dx-lay"><article class="dx">${main}</article>${side}</div>`;
  const url = `${vs.dir}${tp.id}.html`;
  return page({
    url, title: `TOPIK ${vs.num} ${tp.en} Vocabulary — ${n} Korean Words with English | CheesePotato`,
    desc: clip(`${vs.name} ${tp.ko} 낱말 ${n}개 — ${list.slice(0, 8).map((w) => `${w.h}(${w.s || w.e.split(';')[0]})`).join(', ')} … 로마자 · 영어 뜻 · 예문.`),
    body,
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'DefinedTermSet', '@id': `${SITE}${url}`, name: `TOPIK ${vs.num} ${tp.en} vocabulary`, inLanguage: 'ko',
        hasDefinedTerm: list.slice(0, 50).map((w) => ({ '@type': 'DefinedTerm', name: w.h, description: w.e, url: `${SITE}${dictHref(w.h)}` })) },
      crumbLd([['치즈감자', '/'], [`${vs.name} 낱말`, vs.dir], [tp.ko, null]]),
    ],
    extraCss: TQ_CSS + VL_CSS,
  });
}
const VL_CSS = '.tq-side .tq-list a,.tq-side .tq-go a{padding:7px 16px}.tq-side .tq-box h3{padding:10px 16px}.dx h1 small{font-size:16px;color:var(--dim);font-weight:500;margin-left:6px}' +
  '.vl{width:100%;border-collapse:collapse;margin-top:18px;border-top:2px solid var(--ink)}' +
  '.vl th,.vl td{padding:9px 12px 9px 0;border-bottom:1px solid var(--line);text-align:left;font-size:15px;vertical-align:top}' +
  '.vl th{font-size:12.5px;color:var(--dim);font-weight:600}.vl .rom{font-style:italic;color:var(--dim)}.vl td:first-child a{color:var(--ink);font-weight:700;text-decoration:none}' +
  /* 줄 아무 데나 눌러도 그 낱말 사전 쪽이 열린다(2026-11-20 GA4 데드클릭: /topik2-words/body.html 에서 뜻 · 로마자 칸을 8번 헛누름) — 첫 칸 링크를 줄 전체로 늘린다 */
  '.vl tbody tr{position:relative;cursor:pointer}.vl tbody td:first-child a::after{content:"";position:absolute;inset:0}.vl tbody tr:hover td{background:var(--soft,#f6f1e7)}' +
  '@media(max-width:600px){.vl th:nth-child(4),.vl td:nth-child(4){display:none}.vl td,.vl th{padding:8px 8px 8px 0;font-size:14.5px}}.note{font-size:13px;color:var(--dim)}' +
  '.vh{width:100%;border-collapse:collapse;margin-top:18px;border-top:2px solid var(--ink);font-size:15px}.vh td{padding:12px 12px 12px 0;border-bottom:1px solid var(--line);vertical-align:top}' +
  '.vh td:first-child{width:230px}.vh td:first-child a{color:var(--ink);font-weight:800;text-decoration:none}.vh td:first-child small{display:block;color:var(--dim);font-size:12.5px;font-weight:500}' +
  '.vh td:nth-child(2){color:var(--dim);font-size:14px}.vh td:last-child{width:60px;text-align:right;color:var(--dim);font-size:13px}' +
  '@media(max-width:600px){.vh td:first-child{width:auto}.vh tr{display:grid;grid-template-columns:1fr auto;border-bottom:1px solid var(--line)}.vh td{border:0;padding:8px 0 2px}.vh td:nth-child(2){grid-column:1/3;grid-row:2;padding:0 0 10px}}';

function vocabListHub(vs) {
  const all = vs.list.length;
  const other = vs.key === 'topik1' ? VL_SETS.topik2 : VL_SETS.topik1;
  const topics = VOCAB_TOPICS.filter((x) => vs.by.get(x.id)?.length);
  const top = vs.list.filter((w) => w.x?.[0]?.[0] && w.h.length > 1).slice(0, 60);
  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › ${vs.name} 낱말</nav>`,
    hkTop({ h1: `${vs.name} ${TT('낱말', 'words')}`, n: all.toLocaleString('en-US'),
      lead: TT(vs.key === 'topik1' ? '1 · 2급 낱말에 우리 자료에 자주 나오는 말을 더해 주제별로 묶었어요. 낱말마다 로마자 · 뜻 · 예문이 있어요.' : '3 ~ 6급 낱말을 우리 TOPIK II 문항에 자주 나오는 차례로, 주제별로 묶었어요. 낱말마다 뜻과 예문이 있어요.', `${all.toLocaleString('en-US')} essential Korean words for ${vs.name}, grouped by topic, with romanization, English meanings and example sentences.`),
      btns: [[`/#words/topic/all/${vs.key}`, TT('하루 10개씩 외우기', 'Learn 10 a day'), 1], ['/topik-vocabulary-list/', TT('CSV · Anki 로 받기', 'Download CSV or Anki')]],
      fig: hkTry(TT('뜻 고르기', 'Pick the meaning'), top.slice(0, 40).filter((w, i) => i % 4 === 0).map((w, i) => { const g = (x) => x.s || x.e.split(';')[0], o = [3, 9, 17].map((d) => g(top[(i * 4 + d) % 40])); o.splice(i * 3 % 4, 0, g(w)); return new Set(o).size === 4 ? { s: w.x?.[0]?.[0] || '', q: w.h, o, a: i * 3 % 4, w: `${w.h} = ${w.e}`, e: `${w.h} = ${w.e}`, u: dictHref(w.h) } : null; }).filter(Boolean)),
      nums: [[topics.length, TT('주제', 'topics')], [all.toLocaleString('en-US'), TT('낱말', 'words')], [TT('예문', 'Examples'), TT('낱말마다, 영어 옮김까지', 'for every word, with English')], [TT('무료', 'Free'), TT('카드 · 퀴즈 · 복습', 'cards, quizzes and review')]] }),
    hkH(TT('주제별 낱말', 'Words by topic'), TT(`${topics.length}가지`, `${topics.length} topics`)),
    '<ul class="hk-cards">' + topics.map((x) =>
      `<li><a class="hk-c" href="${vs.dir}${x.id}.html"><b>${TT(esc(x.ko), esc(x.en))}</b><ul translate="no">${vs.by.get(x.id).slice(0, 4).map((w) => `<li><b>${esc(w.h)}</b> ${esc(w.s || w.e.split(';')[0])}</li>`).join('')}</ul><em>${TT(`${vs.by.get(x.id).length}개 모두 보기`, `See all ${vs.by.get(x.id).length}`)}</em></a></li>`).join('') + '</ul>',
    hkH(TT('가장 자주 나오는 낱말 20개', 'The 20 most frequent words'), TT('우리 연습 문항 기준', 'In our practice questions')),
    `<table class="hk-t"><thead><tr><th>${TT('낱말', 'Word')}</th><th>${TT('뜻', 'Meaning')}</th><th class="tk-x">${TT('예문', 'Example')}</th></tr></thead><tbody>${top.slice(0, 20).map((w) => `<tr><td><a href="${dictHref(w.h)}">${esc(w.h)}</a><br><small>${esc(romanize(w.h) || '')}</small></td><td translate="no">${esc(w.s || w.e.split(';')[0])}</td><td class="tk-x" translate="no">${esc(w.x?.[0]?.[0] || '')}<br><small>${esc(w.x?.[0]?.[1] || '')}</small></td></tr>`).join('')}</tbody></table>`,
    '<p class="note">' + TT('어휘 급수: 국립국어원 「국제 통용 한국어 표준 교육과정」(공공누리 1유형) · 뜻 · 예문: 치즈감자', 'Levels: National Institute of Korean Language, Standard Curriculum (KOGL Type 1) · meanings and examples: CheesePotato') + '</p>',
  ].join('\n');
  const side = '<aside class="hk-side">' +
    hkBox(TT('목록 더 보기', 'More lists'), hkLinks([
      ...(other.list.length ? [[other.dir, `${other.name} ${TT('낱말', 'words')}`, other.list.length.toLocaleString('en-US')]] : []),
      ['/korean-word-for/', TT('영어로 찾기', 'Find by English word'), '1,000'], ['/dictionary/', TT('사전', 'Dictionary'), '11,938'], ['/topik-grammar-list/', TT('TOPIK 문법 목록', 'TOPIK grammar list')]])) +
    hkBookBox(VL_BOOK[vs.key], `vlhub_${vs.key}`) +
    hkBox(TT('이렇게 외우세요', 'How to use this list'), `<ol class="n"><li>${TT('주제 하나를 골라요.', 'Pick one topic.')}</li><li>${TT('하루 10개씩 카드로 봐요.', 'Study 10 cards a day.')}</li><li>${TT('다음 날 틀린 것만 다시 봐요.', 'Next day, redo the ones you missed.')}</li></ol>`) + '</aside>';
  const [head0, ...rest] = main.split('<h2 class="hk-h"');
  const body = `${head0}<div class="hk-lay"><div>${rest.map((x) => '<h2 class="hk-h"' + x).join('')}</div>${side}</div>`;
  return page({
    url: vs.dir, kind: 'website',
    title: `TOPIK ${vs.num} Vocabulary List — ${all.toLocaleString('en-US')} Essential Korean Words by Topic | CheesePotato`,
    desc: clip(`${vs.name} 필수 낱말 ${all.toLocaleString('ko-KR')}개를 주제별로 — 로마자 · 영어 뜻 · 예문 · 활용. Free TOPIK ${vs.num} vocabulary list with English.`),
    body, jsonld: [crumbLd([['치즈감자', '/'], [`${vs.name} 낱말`, vs.dir]])], extraCss: '.hk-lay .hk-h:first-child{margin-top:0!important}.hk-lay .hk-cards{grid-template-columns:repeat(2,minmax(0,1fr))}@media(max-width:600px){.tk-x{display:none}.hk-lay .hk-cards{grid-template-columns:minmax(0,1fr)}}',
  });
}

/* ── 영어로 찾기: 「Korean word for eat」 · 「how to say hospital in Korean」 ──────────────────
   TOPIK I 낱말의 **첫 영어 뜻**(쉬운 뜻 · 사전 뜻의 첫 토막)만 열쇠로 쓴다 — 뒤쪽 뜻까지 쓰면
   「drink → 뜨겁다」처럼 엉뚱한 짝이 생긴다. 한 영어 낱말에 한국어가 여럿이면 다 싣고, 차이는 지어내지 않고
   있는 사실만 적는다(높임말이면 무엇의 높임말인지 · 급수 · 품사 · 예문). 자주 나오는 차례로 1,000개. */
const EW_MAX = 1000;
const ewKey = (x) => String(x).toLowerCase().replace(/\(.*?\)/g, '').replace(/^(to be |to |be |a |an |the )/, '')
  .replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();
const ewSlug = (k) => k.replace(/'/g, '').replace(/[\s]+/g, '-');
const EW_KEEP = { 'hang': '걸다', 'protect': '지키다', 'prevent from': '못하다', 'moment ago': '아까', 'fall': '떨어지다', 'jeju-do province': '제주도', 'volume': '권', 'rubbish': '쓰레기', 'move house': '이사하다', 'tell': '이야기하다', 'ask for': '부탁하다', 'disease': '병', 'dry up': '마르다', 'also': '또 역시', 'complicated': '복잡하다', 'request': '부탁하다 부탁', 'immediately': '곧', 'guk': '국', 'broadcasting': '방송', 'chapter': '장', 'proceed': '진행하다', 'set': '벌', 'frequently': '자주', 'ordinary times': '평소', 'make bloom': '피우다', 'bank account book': '통장', 'tobacco': '담배', 'noodle': '국수', 'clamor': '떠들다', 'stick to': '붙다', 'dish wash': '설거지', 'letter of notice': '안내문', 'sincerely yours': '올림', 'authentic': '진짜', 'watch': '시계 구경하다', 'purchase in advance': '예매하다', 'communication': '연락', 'washing': '빨래 세탁', 'investigate': '알아보다', 'foreign exchange': '환전', 'pardon': '용서하다', 'simpleness': '단순', 'couple': '부부', 'take the trouble': '수고하다', 'household': '식구', 'if so': '그러면' };
const EW = (() => {
  const map = new Map();
  VOCAB.forEach((w, i) => {
    const keys = new Set([String(w.s || '').split(/[/;,]/)[0], String(w.e).split(/[;,]/)[0]].map(ewKey)
      .filter((k) => k && k.length >= 2 && k.split(' ').length <= 3 && /[aeiouy]/.test(k)));
    for (const k of keys) { if (!map.has(k)) map.set(k, []); map.get(k).push(i); }
  });
  const bySlug = new Map();
  for (const [k, list] of [...map.entries()].sort((a, b) => a[1][0] - b[1][0])) {
    const slug = ewSlug(k);
    if (!bySlug.has(slug) && bySlug.size < EW_MAX) bySlug.set(slug, { key: k, words: list.map((i) => VOCAB[i]) });
  }
  /* 뜻을 고쳐(초급 단어장 검수 2026-12-28) 첫 뜻이 달라진 낱말의 옛 주소 — 검색에 이미 나온 쪽이라 없애지 않고 그대로 둔다 */
  for (const [k, h] of Object.entries(EW_KEEP)) if (!bySlug.has(ewSlug(k))) bySlug.set(ewSlug(k), { key: k, words: h.split(' ').map((x) => VOCAB.find((w) => w.h === x)).filter(Boolean) });
  return bySlug;
})();
/* 「○○ in Korean」 쪽끼리 이어 준다(검색 실적 2026-10-16 — 이 갈래는 노출이 많은데 순위가 8~10위): 같은 주제의 이웃 쪽 6개.
   차례대로 돌려 쓰는 까닭: 모든 쪽이 같은 몇 쪽만 가리키지 않게 — 링크가 고르게 퍼진다. */
const EW_BY_TOPIC = new Map();
for (const [slug, v] of EW) { const tp = (v.words[0].t?.[0] || '').split('/')[0]; if (!tp) continue; if (!EW_BY_TOPIC.has(tp)) EW_BY_TOPIC.set(tp, []); EW_BY_TOPIC.get(tp).push([slug, v]); }
/* 이 낱말이 다른 낱말의 높임말이면 그 낱말. (vocab 의 rel.hon 은 「먹다 → 드시다」 쪽으로 적혀 있다.) */
const HON_OF = new Map();
VOCAB.forEach((w) => (w.r?.hon || []).forEach((h) => { if (!HON_OF.has(h)) HON_OF.set(h, w.h); }));
/* 소리 나는 대로(운영자 2026-10-11 「3번」) — 글자와 소리가 다른 낱말에만 「Pronounced [소리]」 한 줄 + 왜(규칙). 규칙 엔진은 확실한 것만 말한다(tools/ko-pron.mjs) */
const POS_EN = { 동사: 'verb', 형용사: 'adjective', 명사: 'noun', 부사: 'adverb', 대명사: 'pronoun', 수사: 'number', 관형사: 'determiner', 감탄사: 'interjection', '의존 명사': 'bound noun', 조사: 'particle' };

function engPage(slug, { key, words }) {
  const top = words[0], rom = romanize(top.h) || '';
  const n = words.length;
  const url = `/korean-word-for/${slug}.html`;
  const title = n > 1
    ? `"${key}" in Korean — ${top.h} (${rom}) and ${n - 1} more way${n > 2 ? 's' : ''} to say it | CheesePotato`
    : `"${key}" in Korean — ${top.h} (${rom}) with examples | CheesePotato`;
  const desc = clip(`How to say "${key}" in Korean: ${words.map((w) => `${w.h} (${romanize(w.h) || ''})`).join(', ')}. ` +
    `Meaning, pronunciation, example sentences${n > 1 ? ' and which one to use' : ''}.`);
  const card = (w, i) => {
    const r = romanize(w.h) || '';
    const hon = HON_OF.get(w.h);
    const notes = [
      `TOPIK ${w.l} · ${POS_EN[w.p] || w.p}`,
      hon ? `honorific form of <a href="${dictHref(hon)}">${esc(hon)}</a> — use it for elders and customers` : '',
      w.r?.hon?.length ? `honorific: ${w.r.hon.map((x) => (PAGE_SET.has(x) ? `<a href="${dictHref(x)}">${esc(x)}</a>` : esc(x))).join(', ')}` : '',
    ].filter(Boolean).join(' · ');
    return `<div class="ewc"><div class="ewh">${n > 1 ? `<span class="ewn">${i + 1}</span>` : ''}<a href="${dictHref(w.h)}">${esc(w.h)}</a> <i>${esc(r)}</i>${sayBtn(w.h)}</div>` +
      `<p class="ewe" lang="en">${esc(w.e)}</p><p class="note">${notes}</p>` +
      (w.x[0] ? `<div class="ewx"><p class="dx-xs">${dxPlay(w.x[0][0])}<span class="ex">${esc(w.x[0][0])}</span></p><i lang="en">${esc(w.x[0][1])}</i></div>` : '') + '</div>';
  };
  /* 영어로 찾기 쪽 — 사전 쪽처럼 두 칸(2026-11-22): 본문에 답(낱말 카드 · 소리 · 예문), 오른쪽에 같은 주제의 「○○ in Korean」 · 더 하기 · 목록.
     전에는 이모지 카드 넷(🥔 📚 🧭 ✍️)과 검정 큰 단추가 답 사이에 끼어 있었다. */
  const rel = ewRelatedList(slug, { words });
  const main = [
    `<nav class="crumb"><a href="/">치즈감자</a> › <a href="/korean-word-for/">Korean word for…</a> › ${esc(key)}</nav>`,
    `<h1 lang="en">How to say “${esc(key)}” in Korean</h1>`,
    `<p class="lead" lang="en">The most common Korean word for “${esc(key)}” is <b>${esc(top.h)}</b> (${esc(rom)})` +
      (n > 1 ? `. There ${n === 2 ? 'is one more word' : `are ${n - 1} more words`} with a similar meaning — compare them below.` : '.') +
      ` 「${esc(key)}」는 한국어로 <b>${esc(top.h)}</b>.</p>`,
    words.map((w, i) => card(w, i)).join(''),
    `<a class="tq-app" href="/#words/w/${encodeURIComponent(top.h)}">Learn ${esc(top.h)} free — flashcards and review →</a>`,
    '<p class="note">Words and levels: TOPIK I essentials (National Institute of Korean Language standard curriculum, KOGL Type 1) · examples: Cheesepotato</p>',
  ].join('\n');
  const side = '<aside class="dx-side tq-side">' +
    (rel.length ? `<section class="tq-box"><h3>More ways to say it <small>같은 주제의 낱말</small></h3><ul class="tq-go">` +
      rel.map(([s2, v2]) => `<li><a href="/korean-word-for/${s2}.html">“${esc(v2.key)}” — ${esc(v2.words[0].h)}<span>→</span></a></li>`).join('') + '</ul></section>' : '') +
    '<section class="tq-box"><h3>More <small>더 하기</small></h3><ul class="tq-go">' +
      `<li><a href="/?utm_source=wordfor#blocks">Word potato game · 2 min<span>→</span></a></li>` +
      `<li><a href="/?utm_source=wordfor#words/w/${encodeURIComponent(top.h)}">Flashcards for ${esc(top.h)}<span>→</span></a></li>` +
      '<li><a href="/?lt=1&amp;utm_source=wordfor">Find your level · 3 min<span>→</span></a></li>' +
      '<li><a href="/topik1-words/">TOPIK 1 · 2 word lists<span>→</span></a></li></ul></section></aside>';
  const body = `<div class="dx-lay"><article class="dx">${main}</article>${side}</div>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
      { '@type': 'Question', name: `How do you say "${key}" in Korean?`,
        acceptedAnswer: { '@type': 'Answer', text: `${top.h} (${rom})${n > 1 ? `. Other words: ${words.slice(1).map((w) => `${w.h} (${romanize(w.h) || ''})`).join(', ')}` : ''}. Example: ${top.x[0]?.[0] || ''} — ${top.x[0]?.[1] || ''}` } },
    ] },
    crumbLd([['치즈감자', '/'], ['Korean word for…', '/korean-word-for/'], [key, null]]),
  ];
  return page({ url, title, desc, body, jsonld, lang: 'en', extraCss: TQ_CSS + EW_CSS });
}
/* 같은 주제의 이웃 쪽 6개— 차례대로 돌려 써서 링크가 고르게 퍼지게, 같은 한국어 낱말로 가는 쪽은 한 번만 */
function ewRelatedList(slug, v) {
  const tp = (v.words[0].t?.[0] || '').split('/')[0], list = EW_BY_TOPIC.get(tp) || [];
  const i = list.findIndex(([s2]) => s2 === slug); if (i < 0 || list.length < 3) return [];
  const seen = new Set([v.words[0].h]), pick = [];
  for (let k = 1; k < list.length && pick.length < 6; k++) { const e = list[(i + k) % list.length]; if (seen.has(e[1].words[0].h)) continue; seen.add(e[1].words[0].h); pick.push(e); }
  return pick;
}
const EW_CSS = '.tq-side .tq-go a{padding:8px 16px}.ewc{padding:18px 0;border-bottom:1px solid var(--line)}.ewc:first-of-type{border-top:2px solid var(--ink)}' +
  '.ewh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:30px;font-weight:800}.ewh a{color:var(--ink);text-decoration:none}.ewh i{font-size:15px;color:var(--dim);font-weight:500}' +
  '.ewh .wd-say{font-size:13px;padding:6px 11px;border-radius:5px}' +
  '.ewn{display:inline-grid;place-items:center;width:24px;height:24px;border:1px solid var(--line);border-radius:50%;font-size:12px;font-weight:700}' +
  '.ewe{margin:8px 0 2px;font-size:17px;font-weight:600}.ewx{margin:12px 0 0}.ewx>i{display:block;margin:2px 0 0 38px;color:var(--dim);font-size:14px;font-style:normal}' +
  '.dx-xs{display:flex;align-items:flex-start;gap:10px;margin:0;font-size:16.5px;line-height:1.55}.dx-xs .ex{flex:1;min-width:0;cursor:pointer;background:none;border:0;padding:0;margin:0;font-size:inherit}' +
  '.dx-play{flex:none;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:5px;background:var(--soft);cursor:pointer;padding:0 0 0 2px}' +
  '.note{font-size:13px;color:var(--dim)}' +
  '.ewj{display:flex;flex-wrap:wrap;gap:4px 12px;padding:0 0 12px;border-bottom:2px solid var(--ink);font-weight:700}.ewj a{color:var(--ink);text-decoration:none}' +
  '.ewg{display:grid;grid-template-columns:60px minmax(0,1fr);gap:0 20px;padding:14px 0;border-bottom:1px solid var(--line);scroll-margin-top:80px}.ewg h2{margin:0;font-size:22px}' +
  '.ewg ul{margin:0;padding:0;list-style:none;columns:130px;column-gap:20px;font-size:15px;line-height:1.9}.ewg a{color:var(--ink);text-decoration:none}.ewg a:hover{text-decoration:underline}' +
  '@media(max-width:600px){.ewh{font-size:26px}.ewg{grid-template-columns:36px minmax(0,1fr)}.ewg ul{columns:3;column-gap:12px;font-size:14px}}';

function engHub() {
  const list = [...EW.entries()].sort((a, b) => a[1].key.localeCompare(b[1].key));
  const groups = new Map();
  list.forEach(([slug, v]) => { const c = v.key[0].toUpperCase(); if (!groups.has(c)) groups.set(c, []); groups.get(c).push([slug, v]); });
  /* A~Z 바로가기 + 글자마다 여러 단 목록(전에는 글자마다 칩 상자 — PC 9,500px · 폰 17,500px) */
  const body = [
    '<nav class="crumb"><a href="/">치즈감자</a> › Korean word for…</nav>',
    `<h1>${TT('영어로 찾기', 'Korean word for…')} <small>${EW.size.toLocaleString('en-US')}</small></h1>`,
    `<p class="lead">${TT('영어 낱말을 고르면 한국어로 어떻게 말하는지 보여 줘요. 로마자 · 예문이 있고, 한국어가 여럿이면 어떻게 다른지도 알려 줘요.', 'Pick an English word to see how to say it in Korean, with romanization, an example, and how the choices differ when Korean has more than one.')}</p>`,
    `<nav class="ewj" aria-label="A–Z">${[...groups.keys()].map((c) => `<a href="#ew-${c}">${esc(c)}</a>`).join('')}</nav>`,
    [...groups.entries()].map(([c, items]) => `<section class="ewg" id="ew-${c}"><h2>${esc(c)}</h2><ul>` +
      items.map(([slug, v]) => `<li><a href="/korean-word-for/${slug}.html">${esc(v.key)}</a></li>`).join('') + '</ul></section>').join('\n'),
  ].join('\n');
  return page({
    url: '/korean-word-for/', kind: 'website', lang: 'en',
    title: `Korean Word For… — ${EW.size.toLocaleString('en-US')} English Words in Korean with Examples | CheesePotato`,
    desc: clip(`How to say ${EW.size.toLocaleString('en-US')} everyday English words in Korean — Korean word, romanization, examples, and the difference when there are several.`),
    body, jsonld: [crumbLd([['치즈감자', '/'], ['Korean word for…', '/korean-word-for/']])],
    extraCss: '@media(min-width:601px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}' + EW_CSS,
  });
}

/* 뜻풀이도 예문도 없는 극소수(품사만 있는 표제어) 를 위한 마지막 버팀목.
   빈 쪽을 내느니 품사라도 적힌 문장 하나를 낸다. */
function t2(pos) { return pos ? `${pos}.` : '한국어 낱말입니다.'; }

function wordHub(heads) {
  const groups = new Map();
  heads.forEach((h) => {
    const c = choOf(h.head);
    if (!groups.has(c)) groups.set(c, []);
    groups.get(c).push(h);
  });
  /* 사전 첫 쪽 시안 A(운영자 2026-11-22 「사전 A」): 11,938개 알약 단추 한 벽(PC 63,020px · 폰 134,553px) →
     ㄱ~ㅎ 바로가기 + 자음마다 접기(처음엔 모두 접음 — ㄱ 만 펼쳐도 1,694개라 PC 12,800px 이었다), 알약 대신 글자 목록. 링크는 접혀 있어도 쪽에 그대로 있다(검색 엔진이 낱말 쪽을 찾는 길).
     바로가기는 접힌 칸 안 목록(id)으로 — 크롬은 그 칸을 저절로 펼친다 */
  const sections = [...groups.entries()].map(([cho, list]) =>
    `<details class="dh"><summary><span>${esc(cho)} <small>${list.length.toLocaleString('ko-KR')}개</small></span></summary><ul class="dh-l" id="cho-${esc(cho)}">` +
    list.map((h) => `<li><a href="/dictionary/${encodeURIComponent(h.head)}.html">${esc(h.head)}</a></li>`).join('') +
    '</ul></details>'
  ).join('\n');
  const jump = `<nav class="dh-j" aria-label="자음 바로가기">${[...groups.keys()].map((c) => `<a href="#cho-${esc(c)}">${esc(c)}</a>`).join('')}</nav>`;
  const n = heads.length.toLocaleString('ko-KR');

  /* 상위 4개와 같은 틀(운영자 2026-12-18 「사전 쪽도 같은 틀로」): 짧은 제목 · 왼쪽 찾기 + 자음 칸 + 목록 · 오른쪽 곁칸 */
  const side = '<aside class="hk-side">' +
    hkBox(TT('급수별 낱말', 'Words by level'), hkLinks([['/topik1-words/', 'TOPIK I', VL_SETS.topik1.list.length.toLocaleString('en-US')], ['/topik2-words/', 'TOPIK II', VL_SETS.topik2.list.length.toLocaleString('en-US')], ['/korean-word-for/', TT('영어로 찾기', 'Find by English word'), '1,000']])) +
    hkBox(TT('외우기', 'Practise'), hkLinks([['/?utm_source=dict-hub#words', TT('오늘의 낱말 10개', "Today's 10 words")], ['/korean-word-today/', TT('오늘의 한 낱말', 'Word of the day')], ['/topik-vocabulary-list/', TT('목록 내려받기', 'Download lists'), 'CSV · Anki']])) +
    hkBookBox('topik1-vocab', 'dict_hub') +
    `<p class="dh-src">${TT('뜻풀이', 'Definitions')} · 국립국어원 한국어기초사전 (CC BY-SA 2.0 KR)</p></aside>`;
  const pickW = [...VL_SETS.topik1.list.filter((w) => w.x?.[0]?.[1] && w.h.length > 1).slice(0, 6), ...VL_SETS.topik2.list.filter((w) => w.x?.[0]?.[1] && w.h.length > 1).slice(0, 6)];
  const topics = VOCAB_TOPICS.filter((x) => VL_SETS.topik1.by.get(x.id)?.length);
  const body = [
    '<nav class="crumb"><a href="/">치즈감자</a> › 사전</nav>',
    hkTop({ h1: TT('사전', 'Dictionary'), n, lead: TT('한국어나 영어로 찾으세요. 낱말마다 뜻풀이 · 예문 · 발음 · 활용 · 관련어가 있어요.', 'Search in Korean or English. Each word has its meaning, examples, sound, conjugation and related words.') }).replace('</div></header>', `${DX_FIND}<p class="dh-try">${TT('이런 것부터', 'Try')} ${pickW.slice(0, 6).map((w) => `<a href="${dictHref(w.h)}">${esc(w.h)}</a>`).join('')}</p></div></header>`),
    '<div class="hk-lay"><div class="dh-main">',
    hkH(TT('TOPIK 문항에 자주 나오는 낱말', 'Frequent in TOPIK practice')),
    `<ul class="hk-cards">${pickW.map((w) => `<li><a class="hk-c" href="${dictHref(w.h)}"><b>${esc(w.h)}</b><span translate="no">${esc(w.s || w.e.split(';')[0])}</span><span class="x" translate="no">${esc(w.x[0][0])}</span></a></li>`).join('')}</ul>`,
    hkH(TT('주제로 찾기', 'Browse by topic')),
    `<nav class="hk-tabs">${topics.map((x) => `<a href="/topik1-words/${x.id}.html">${TT(esc(x.ko), esc(x.en))} <small>${VL_SETS.topik1.by.get(x.id).length}</small></a>`).join('')}</nav>`,
    hkH(TT('가나다로 찾기', 'Browse by first letter')),
    jump, sections,
    '</div>' + side + '</div>',
  ].join('\n');

  return page({
    url: '/dictionary/', kind: 'website',
    title: `한국어 낱말 사전 ${n}개 — 뜻풀이·예문 | CheesePotato`,
    desc: clip(`한국어 낱말 ${n}개의 뜻풀이와 예문. 국립국어원 한국어기초사전 CC BY-SA 2.0 KR.`),
    body,
    jsonld: [crumbLd([['치즈감자', '/'], ['사전', '/dictionary/']])],
    extraCss: DICT_HUB_CSS,
  });
}
const DICT_HUB_CSS = [
  /* 화면 틀 A(웹 정리 2, 2026-12-15): 가운데 720(글 시작선 300) → 넓은 쪽 80, 제목 30 → 44 / 36 / 30. 설명 · 찾기 칸은 720 까지 */
  FRAME_WIDE, FRAME_H1('h1'), '.wrap>.lead{max-width:720px}',
  '.dx-find{display:flex;max-width:720px;min-height:46px;margin:20px 0 6px;border:1.5px solid var(--ink);border-radius:8px;overflow:hidden;background:var(--card)}',
  '.dx-find input{flex:1;min-width:0;border:0;padding:13px 16px;font:inherit;font-size:16px;background:transparent;color:var(--ink);outline:0}',
  '.dx-find button{border:0;padding:0 22px;font:inherit;font-weight:700;background:var(--ink);color:var(--bg);cursor:pointer}',
  '.dh-j{display:flex;flex-wrap:wrap;gap:6px;margin:20px 0 8px}',
  '.dh-j a{min-width:36px;box-sizing:border-box;text-align:center;padding:7px 0;border:1px solid var(--ink);border-radius:5px;color:var(--ink);text-decoration:none;font-weight:700;font-size:15px}',
  '.dh-j a:hover{background:var(--ink);color:var(--bg)}',
  /* 같은 틀(2026-12-18): 제목 옆 작은 글 · 두 칸 · 자음 칸은 누르는 칸 · 곁칸 테두리 상자 */
  'h1 small{font-size:20px;font-weight:600;color:var(--dim);margin-left:8px;letter-spacing:0}',
  '.dh-lay{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:28px;align-items:start}.dh-main{min-width:0}',
  '.dh-j{display:grid;grid-template-columns:repeat(10,minmax(0,1fr))}.dh-j a{min-width:0;padding:8px 0;border-width:2px;border-bottom-width:4px;border-radius:8px;background:var(--card)}',
  '.dh-side{display:grid;gap:14px;margin-top:20px}.dh-side section{padding:16px;border:1px solid var(--line);border-radius:10px;background:var(--card)}',
  '.dh-side h3{margin:0 0 10px;font-size:15px}.dh-side h3 small{font-weight:500;font-size:12.5px;color:var(--dim);margin-left:4px}',
  '.dh-ln{display:block;padding:9px 12px;margin:0 0 8px;border:2px solid var(--line);border-bottom-width:4px;border-radius:8px;color:var(--ink);text-decoration:none}.dh-ln:last-child{margin:0}.dh-ln:hover{border-color:var(--ink)}',
  '.dh-ln b{display:block;font-size:14.5px}.dh-ln small{display:block;font-size:12.5px;color:var(--dim)}.dh-src{margin:0;font-size:12px;color:var(--dim)}',
  '@media(max-width:900px){.dh-lay{grid-template-columns:minmax(0,1fr)}}@media(max-width:600px){h1 small{display:block;margin:6px 0 0;font-size:16px}}',
  '.dh-try{display:flex;flex-wrap:wrap;gap:6px 16px;margin:14px 0 0;font-size:15px;color:var(--dim)}.dh-try a{color:var(--ink);font-weight:600}.hk-top .dx-find{margin:22px 0 0}.dh-main .hk-h:first-child{margin-top:0!important}',
  '.dh{border-bottom:1px solid var(--line)}',
  '.dh>summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:baseline;padding:13px 2px;font-weight:800;font-size:19px}',
  '.dh>summary::-webkit-details-marker{display:none}.dh>summary small{font-size:13px;font-weight:600;color:var(--dim);margin-left:6px}',
  ".dh>summary::after{content:'+';font-weight:600;color:var(--dim)}.dh[open]>summary::after{content:'−'}",
  '.dh-l{scroll-margin-top:130px;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0 18px;margin:0 0 16px;padding:0;list-style:none}',
  '.dh-l a{display:block;padding:6px 0;color:var(--ink);text-decoration:none;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dh-l a:hover{text-decoration:underline}',
  '@media(max-width:600px){.dh-l{grid-template-columns:repeat(3,minmax(0,1fr));gap:0 12px}.dh-j a{min-width:34px}}',
].join('');

/* ── 블로그 ─────────────────────────────────────────────────── */
/* 목록 쪽은 글이 없어도 항상 굽는다("곧 올릴게요" 안내가 뜬다) — 그래야
   나중에 글을 하나만 추가해도 바로 목록에 걸린다.

   생김새는 **게시판(레딧) 꼴**을 따른다. 앞서 카드를 큼직하게 늘어놓던
   모양은 글이 하나일 때는 멀쩡했지만 다섯 편이 되자 훑기가 나빴다 —
   한 화면에 두 편밖에 안 들어오고, 어느 글이 무엇에 대한 것인지 알려면
   요약을 다 읽어야 했다. 게시판 꼴은 줄을 촘촘히 쌓고, 왼쪽에 분량,
   아래에 갈래표를 붙여 **눈으로 고르게** 한다.

   다만 색과 말씨는 그대로 치즈감자다. 레딧의 회색 크롬을 흉내 내지 않고
   기존 CSS 변수(--bg/--card/--brand/--soft)를 그대로 쓰되, 모서리를
   16px 에서 10px 로 줄이고 여백을 좁혀 「읽는 쪽」이 아니라 「고르는 쪽」
   처럼 보이게만 한다.

   골격(CSS 변수·.crumb·.foot)은 다른 정적 쪽과 그대로 나눠 쓴다.
   page() 의 extraCss 로만 들어가므로 표현·코스 쪽 무게는 안 변한다. */
const BLOG_CSS = `
/* 게시판 쪽에서만 쓰는 색. 바탕과 카드 사이의 한 겹 — 레딧으로 치면
   글 목록이 얹히는 그 회색 자리다. 크림색 바탕에 회색을 섞으면 탁해지니
   기존 --soft 를 옅게 깐다. */
:root{--rb-deck:#f6efe0;--rb-rail:#8a7c6a;--rb-hair:#e3d7c2}
@media(prefers-color-scheme:dark){:root{--rb-deck:#141110;--rb-rail:#9b8e7d;--rb-hair:#3a3027}}

.rb-banner{display:flex;align-items:center;gap:14px;flex-wrap:wrap;
  border:1px solid var(--line);border-radius:8px;background:var(--card);padding:16px 18px;margin:0 0 16px}
.rb-avatar{flex:none;width:52px;height:52px;border-radius:50%;background:var(--brand);
  display:grid;place-items:center;font-size:26px;line-height:1;overflow:hidden}
.rb-avatar img,.rb-avatar-sm img{width:100%;height:100%;display:block}
.rb-id{flex:1 1 220px;min-width:0}
.rb-id h1{font-size:22px;margin:0;letter-spacing:-.02em;line-height:1.25}
.rb-id p{margin:3px 0 0;font-size:13px;color:var(--dim);line-height:1.5}
.rb-join{flex:none;background:var(--brand);color:#2b2117;text-decoration:none;font-weight:700;
  font-size:14px;padding:9px 18px;border-radius:8px;white-space:nowrap}
.rb-join:hover{filter:brightness(.95)}

.rb-cols{display:grid;gap:16px;grid-template-columns:1fr;align-items:start}
@media(min-width:901px){.rb-cols{grid-template-columns:minmax(0,1fr) 288px}}

/* ── 글 줄 ── */
.rb-feed{display:flex;flex-direction:column;gap:8px;padding:0;margin:0;list-style:none}
.rb-post{position:relative;display:flex;gap:0;border:1px solid var(--line);border-radius:7px;
  background:var(--card);overflow:hidden;transition:border-color .12s}
.rb-post:hover{border-color:var(--brand)}
/* 왼쪽 기둥. 레딧은 여기에 추천 화살표가 서는데, 우리에겐 셀 표가 없다.
   없는 숫자를 지어 넣는 대신 **읽는 데 걸리는 시간**을 세운다 — 목록에서
   고를 때 실제로 쓰는 정보이기도 하다. */
.rb-rail{flex:none;width:56px;background:var(--rb-deck);border-right:1px solid var(--rb-hair);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:14px 0;color:var(--rb-rail)}
.rb-rail b{font-size:17px;font-weight:800;line-height:1;color:var(--ink)}
.rb-rail span{font-size:11px;font-weight:600;letter-spacing:.02em}
.rb-body{flex:1 1 auto;min-width:0;padding:12px 16px 13px}
.rb-meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:var(--dim);font-weight:600}
.rb-meta .dot{opacity:.5;font-weight:400}
.rb-meta .rb-who{font-weight:700;color:var(--ink)}
.rb-post h2{font-size:17.5px;line-height:1.4;margin:5px 0 0;letter-spacing:-.01em;color:var(--ink)}
.rb-post h2 a{text-decoration:none}
/* 줄 전체를 누를 수 있게 제목 링크를 카드 위로 펼친다. 링크를 여러 개
   두면 스크린리더가 같은 글을 세 번 읽는다 — 진짜 링크는 하나만 둔다. */
.rb-post h2 a::after{content:'';position:absolute;inset:0}
.rb-ex{margin:6px 0 0;font-size:14px;line-height:1.62;color:var(--dim);
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rb-tail{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:10px 0 0}

/* 갈래표. 글이 열여섯 편으로 늘면서 갈래마다 쪽을 두는 값이 생겼다 —
   /blog/tag/<slug>.html 로 걸러 볼 수 있다(build-pages.mjs 의 blogTagPage).
   li 에 두던 배경·테두리·둥근 모서리는 그대로 두고, 안의 a 가 그 자리를
   꽉 채워 눌리게 한다. */
.rb-flair{display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0;list-style:none}
.rb-flair li{background:var(--soft);border:1px solid var(--rb-hair);border-radius:8px;
  font-size:11.5px;font-weight:700;letter-spacing:.01em;overflow:hidden}
.rb-flair a{display:block;padding:2px 10px;color:var(--dim);text-decoration:none}
.rb-flair a:hover{color:var(--ink);background:var(--rb-deck)}
.rb-flair li.on{background:var(--ink);border-color:var(--ink)}
.rb-flair li.on a{color:var(--bg)}
.rb-flair li.on a:hover{background:transparent}

/* ── 오른쪽 기둥 ── */
.rb-side{display:flex;flex-direction:column;gap:12px;min-width:0}
.rb-box{border:1px solid var(--line);border-radius:7px;background:var(--card);overflow:hidden}
.rb-box h2{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;
  margin:0;padding:10px 14px;background:var(--rb-deck);border-bottom:1px solid var(--rb-hair);color:var(--dim)}
.rb-box .in{padding:13px 14px;font-size:13.5px;line-height:1.62}
.rb-box p{margin:0 0 10px}
.rb-box p:last-child{margin-bottom:0}
.rb-stats{display:flex;gap:18px;padding:12px 14px;border-bottom:1px solid var(--rb-hair)}
.rb-stats div{min-width:0}
.rb-stats b{display:block;font-size:17px;font-weight:800;line-height:1.2}
.rb-stats span{font-size:11.5px;color:var(--dim);font-weight:600}
.rb-rules{margin:0;padding:4px 14px 13px 0;list-style:none;counter-reset:r;font-size:13.5px;line-height:1.6}
.rb-rules li{counter-increment:r;display:flex;gap:10px;padding:9px 0 0 14px;border-top:1px solid var(--rb-hair)}
.rb-rules li:first-child{border-top:0;padding-top:4px}
.rb-rules li::before{content:counter(r);flex:none;color:var(--rb-rail);font-weight:800;font-size:12.5px;padding-top:1px}
.rb-links{margin:0;padding:0;list-style:none;font-size:13.5px}
.rb-links li{border-top:1px solid var(--rb-hair)}
.rb-links li:first-child{border-top:0}
.rb-links a{display:block;padding:10px 14px;text-decoration:none}
.rb-links a:hover{background:var(--rb-deck)}
.rb-empty{border:1px dashed var(--line);border-radius:7px;padding:44px 24px;text-align:center;color:var(--dim)}
.rb-empty .emoji{font-size:34px;display:block;margin-bottom:10px}

/* ── 글 한 편 ── */
.rb-card{border:1px solid var(--line);border-radius:7px;background:var(--card);padding:22px 26px 26px}
.rb-card h1{font-size:27px;line-height:1.32;margin:8px 0 0;letter-spacing:-.02em}
.rb-card .rb-flair{margin-top:11px}
.blog-back{display:inline-flex;align-items:center;gap:5px;font-size:13.5px;color:var(--dim);
  text-decoration:none;margin-bottom:14px}
.blog-back:hover{color:var(--ink)}
/* 다른 말로 쓴 판으로 가는 줄. 번역 단추가 아니라 「그 말로 쓴 글이
   따로 있다」는 안내라, 단추가 아니라 줄로 둔다. */
.blog-alt{display:inline-block;margin:10px 0 0;font-size:13.5px;font-weight:700;
  color:var(--dim);text-decoration:none;border-bottom:1px solid var(--rb-hair);padding-bottom:1px}
.blog-alt:hover{color:var(--ink);border-color:var(--brand)}
.blog-article{font-size:17px;line-height:1.85;margin-top:22px}
.blog-article p{margin:0 0 22px}
.blog-article h2{font-size:21px;color:var(--ink);margin:36px 0 12px;letter-spacing:-.01em}
.blog-article h3{font-size:18px;color:var(--ink);margin:28px 0 10px}
.blog-article blockquote{margin:24px 0;padding:2px 20px;border-left:3px solid var(--brand);
  color:var(--dim);font-style:italic}
.blog-article ul,.blog-article ol{padding-left:22px;margin:0 0 22px}
.blog-article li{margin:6px 0}
.blog-article code{background:var(--soft);padding:2px 6px;border-radius:6px;font-size:.9em}
.blog-article img{max-width:100%;border-radius:7px;margin:6px 0}
.blog-article>*:first-child{margin-top:0}

/* ── 글 속 블록 ── */
/* 예문 한 칸. 한국어를 크게, 뜻을 아래에 흐리게. */
.bex{background:var(--soft);border:1px solid var(--rb-hair);border-left:3px solid var(--brand);
  border-radius:7px;padding:13px 16px;margin:0 0 22px}
.bex>b{display:block;font-size:17px;font-weight:600;line-height:1.6}
.bex span{display:block;margin-top:4px;font-size:14px;color:var(--dim);line-height:1.55}

/* 문법 카드 — 글에서 표현 쪽으로 들어가는 문. 링크 하나로 통째로 눌린다. */
.gcard{position:relative;display:block;text-decoration:none;border:1px solid var(--line);
  border-radius:8px;background:var(--card);padding:15px 18px;margin:0 0 22px;
  transition:border-color .12s,transform .12s}
.gcard:hover{border-color:var(--brand);transform:translateY(-1px)}
.gcard a{text-decoration:none}
.gcat{display:block;font-size:11.5px;font-weight:700;letter-spacing:.03em;color:var(--dim)}
.gcard>b{display:block;font-size:19px;margin:3px 0 0;letter-spacing:-.01em}
.gdesc{display:block;margin-top:6px;font-size:15px;line-height:1.62;color:var(--ink)}
.gnote{display:block;margin-top:8px;font-size:14px;line-height:1.6;color:var(--dim)}
.gacts{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:13px}
/* 앞의 것이 카드 전체를 덮는다 — 어디를 눌러도 예문 만들기로 간다. */
.ggo{font-size:13.5px;font-weight:800;color:#1a130d;background:var(--brand);
  border-radius:8px;padding:8px 15px;line-height:1.2}
.ggo::after{content:'';position:absolute;inset:0;border-radius:12px}
/* 여기에 filter 나 transform 을 걸지 마라. 둘 다 이 알약을 제 ::after 의
   컨테이닝 블록으로 만들어, 덮개가 카드 전체가 아니라 알약 크기로
   쪼그라든다 — 커서를 올린 순간 덮개가 커서 밑에서 사라지고 클릭이
   카드로 빠진다. 화면으로는 멀쩡해 보여서 눌러 보기 전에는 모른다.
   안쪽 그림자는 컨테이닝 블록을 만들지 않으므로 안전하다. */
.gcard:hover .ggo{box-shadow:inset 0 0 0 999px rgba(0,0,0,.07)}
/* 뒤의 것은 덮개 위로 띄운다. 안 그러면 눌리지 않는다. */
.gsub{position:relative;z-index:1;font-size:13px;font-weight:600;color:var(--dim);
  border-bottom:1px solid var(--rb-hair);padding-bottom:1px}
.gsub:hover{color:var(--ink);border-color:var(--brand)}
.glinkgo{display:block;margin-top:11px;font-size:13px;font-weight:700;color:var(--dim)}
a.gcard:hover .glinkgo{color:var(--ink)}

/* 사진. 폭을 넘기지 않게만 잡고 비율은 파일에 맡긴다. */
.bimg{margin:0 0 24px}
.bimg img{display:block;width:100%;height:auto;border-radius:8px;border:1px solid var(--line)}
.bimg figcaption{margin-top:8px;font-size:13px;line-height:1.55;color:var(--dim)}

/* 실물 문서 — 종이처럼 흰 바탕 · 가는 칸선, 짚을 칸은 번호 딱지. */
.bdoc{margin:0 0 26px}
.bdoc-paper{background:#fffdf8;color:#2b2117;border:1px solid var(--rb-hair);border-radius:6px;padding:18px 18px 12px;
  box-shadow:0 1px 0 rgba(var(--ink-rgb),.08)}
.bdoc-t{text-align:center;font-size:19px;font-weight:800;letter-spacing:.2em;margin-bottom:2px}
.bdoc-s{text-align:center;font-size:12px;color:#6f6252;margin-bottom:10px}
.bdoc table{width:100%;border-collapse:collapse;font-size:14.5px;margin-top:8px}
.bdoc th,.bdoc td{border:1px solid #d9ccb6;padding:8px 10px;text-align:left;vertical-align:top;line-height:1.55;word-break:keep-all}
.bdoc th{width:34%;background:#f6efe0;font-weight:700;white-space:nowrap}
.bdoc tr.hit td{background:#fff3e2}
.dnum{display:inline-flex;align-items:center;justify-content:center;width:19px;height:19px;border-radius:50%;
  background:#C4551C;color:#fff;font-size:11.5px;font-weight:800;margin-right:6px;vertical-align:1px;flex:none}
.bdoc-tips{list-style:none;padding:0;margin:14px 0 0;display:flex;flex-direction:column;gap:9px}
.bdoc-tips li{display:flex;gap:4px;font-size:15px;line-height:1.65}
@media(max-width:600px){.bdoc th{white-space:normal;width:38%}.bdoc-paper{padding:14px 10px 8px}.bdoc table{font-size:13.5px}}

/* 짚어 둘 것 — 본문에서 한 발 뺀 이야기. */
.bnote{display:block;border:1px solid var(--rb-hair);background:var(--rb-deck);border-radius:7px;
  padding:14px 17px;margin:0 0 22px;font-size:15px;line-height:1.68}
.bnote>.bnt{display:block;font-size:12.5px;font-weight:800;letter-spacing:.04em;color:var(--dim);margin-bottom:5px}

/* 대화문은 표현 쪽(.dlg/.line/.who/.bub)을 그대로 나눠 쓴다 — 글 안에서는
   위아래 여백만 더 준다. */
.blog-article .dlg{margin:0 0 24px}
.rb-next{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;
  color:var(--dim);margin:30px 0 10px}
@media(max-width:600px){.rb-card{padding:18px 17px 22px}.rb-card h1{font-size:23px}}

/* ── 에디토리얼/모던 톤 ──────────────────────────────────────
   스티커북(굵은 테두리·밀린 그림자·통통한 글꼴) 방향을 "촌스럽다"는
   말을 듣고 전면 폐기, 절제된 세리프 제목 + Pretendard 본문의 편집
   느낌으로 다시 짠다. 목록을 태그만 남기고 정리한 것(.rb-ex 숨김 등)은
   구조 개선이라 그대로 둔다. 아래도 여전히 값만 덮어쓰는 방식이다 —
   .gcard 의 클릭 덮개 트릭 때문에 .ggo 에는 filter·transform 을
   걸지 않는다. */
/* Noto Serif KR 도 무겁다는 말을 들었다. 시안 넷을 만들어 보였고
   Gowun Batang(더 가볍고 따뜻한 모던 세리프)으로 정했다. */
@import url('https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap');

/* 바탕 · 글자 · 선 색은 사이트와 같게(운영자 2026-11-21 「블로그 바탕색 맞추기」 — 전에는 블로그만 #FBF8F3 · #26211B 따로).
   블로그만의 갈색 강조(--brand)만 남긴다. 덱 · 실선은 사이트 이름(tools/lib/tokens.mjs)을 따라간다 */
:root{--brand:#B8763E;--rb-deck:var(--surface-2);--rb-rail:#9C9184;--rb-hair:var(--line)}
@media(prefers-color-scheme:dark){:root{--brand:#D99A5C;--rb-rail:#8A8073}}

body{font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
/* 제목은 Pretendard(2026-11-21 글꼴 짝 「D」 — 전에는 고운바탕). 인용 글만 고운바탕 그대로 */
h1,.rb-id h1,.rb-card h1,.rb-post h2,.blog-article h2{font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;font-weight:700;letter-spacing:-.02em}
.rb-id h1{font-size:26px}
.rb-card h1{font-size:34px;line-height:1.45}

.rb-banner{border:1px solid var(--line);border-radius:8px;box-shadow:none}
.rb-avatar{border:none}
.rb-join{border:none;box-shadow:none;background:var(--ink);color:var(--bg);transition:opacity .15s}
.rb-join:hover{opacity:.82;transform:none;filter:none}

/* 피드 한 줄 — 소제목·요약·태그가 다 들어차서 지저분해 보였다. 요약은
   지우고 제목을 키워 태그만 남긴다. 카드 대신 밑줄로 가르는 목록꼴이라
   더 정돈되어 보인다. */
.rb-feed{gap:0}
.rb-post{border:0;border-bottom:1px solid var(--line);border-radius:0;box-shadow:none}
.rb-post:hover{transform:none;background:var(--soft)}
.rb-post .rb-body{padding:26px 22px}
.rb-post h2{font-size:23px;margin-top:8px;font-weight:600}
.rb-post .rb-ex{display:none}
.rb-post .rb-tail{margin-top:12px}
.rb-rail{background:transparent;border-right:none}

.rb-box{border:1px solid var(--line);border-radius:7px;box-shadow:none}
.rb-box h2{border-bottom:1px solid var(--rb-hair);font-weight:700}

.rb-flair li{border:1px solid var(--line);background:transparent;font-weight:500}

.rb-empty{border:1px solid var(--line);border-radius:7px;background:var(--soft)}

.rb-card{border:1px solid var(--line);border-radius:7px;box-shadow:none;padding:36px 40px 40px}

/* 문법 카드가 기능성 박스처럼 붕 떠 보인다는 말을 들었다. 흰 카드 +
   테두리 대신 .bex 처럼 옅게 물든 바탕 + 왼쪽 포인트 선으로 바꿔
   본문 흐름 속 한 문단처럼 보이게 한다. 안의 두 링크(.ggo 덮개 트릭)는
   손대지 않는다. */
.gcard{border:none;border-left:3px solid var(--brand);border-radius:0 10px 10px 0;
  background:var(--soft);box-shadow:none}
.gcard:hover{border-color:var(--brand)}

.bex{border:1px solid var(--line);border-left:3px solid var(--brand);border-radius:8px}
.bnote{border:1px solid var(--line);border-radius:8px}

/* 인용구 — 왼쪽 테두리 하나짜리 각주였는데, 눈에 띄어야 할 문장이라
   큰 세리프로 화면 가운데 끌어내 필그리 이듈처럼 키운다. */
.blog-article blockquote{border:none;margin:36px auto;padding:0 8px;max-width:480px;
  font-family:'Gowun Batang',serif;font-size:24px;line-height:1.6;font-style:normal;
  color:var(--ink);text-align:center}

/* 글 머리 — 작성자가 안 보이면 문서처럼 읽힌다. 아바타·이름·역할·날짜를
   한 줄로 묶고, 제목 위아래로 여백을 넉넉히 줘 분위기를 만든다. */
.rb-card{padding-top:44px}
.rb-byline{display:flex;align-items:center;gap:12px;margin-bottom:18px}
.rb-avatar-sm{flex:none;width:44px;height:44px;border-radius:50%;background:var(--soft);
  display:grid;place-items:center;font-size:22px;line-height:1}
.rb-byline-name{font-size:15px;font-weight:700}
.rb-byline-role{font-size:13px;color:var(--dim);margin-top:2px}
.rb-card h1{margin-top:0}
.rb-card .rb-flair{margin:14px 0 28px;padding-bottom:28px;border-bottom:1px solid var(--line)}

.cta{border:none;border-radius:7px;box-shadow:none;background:var(--ink);color:var(--bg);
  font-weight:600;transition:opacity .15s}
.cta:hover{transform:none;opacity:.85}
.cta span{opacity:.7}

.blog-article img{border:1px solid var(--line)}
.bimg img{border:1px solid var(--line)}

/* 나가는 버튼(← 블로그)이 흐린 글자라 눈에 안 띈다는 말을 들었다.
   알약 배경 + 진한 글자로 눌러야 할 자리처럼 보이게 한다. */
.blog-back{color:var(--ink);font-weight:700;background:var(--soft);
  border:1px solid var(--line);border-radius:8px;padding:7px 14px 7px 12px}
.blog-back:hover{background:var(--card);border-color:var(--rb-rail)}

/* 오른쪽 기둥 — 정보·규칙·링크 상자가 세로로 길게 늘어져 무거워 보였다.
   숫자로 두르는 원 대신 옅은 점으로, 칸마다 있던 가로줄은 지워 한
   문단처럼 붙여 읽히게 줄인다. */
.rb-stats{gap:22px;padding:13px 14px 12px}
.rb-box .in{padding-top:11px}
.rb-rules{padding:2px 14px 12px 0}
.rb-rules li{gap:9px;padding:7px 0 0 0;border-top:0}
.rb-rules li::before{content:'';width:5px;height:5px;border-radius:50%;
  background:var(--rb-rail);margin-top:8px;padding:0}
.rb-links a{padding:8px 14px}

/* 글 공유 버튼 — byline 아래, 본문 위에 둔다. */
.rb-share{display:flex;align-items:center;gap:8px;margin-top:18px;flex-wrap:wrap}
.share-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);
  border-radius:8px;padding:7px 14px;font-size:13.5px;font-weight:600;color:var(--ink);
  background:var(--card);cursor:pointer;transition:background .15s,border-color .15s;
  font-family:inherit}
.share-btn:hover{background:var(--soft);border-color:var(--rb-rail)}
.share-btn svg{flex:none}
.share-toast{font-size:12.5px;color:var(--dim);opacity:0;transition:opacity .2s}
.share-toast.on{opacity:1}
`.trim();

/* 목록 쪽만 넓게 쓴다. 글 읽는 쪽은 한 줄이 길어지면 눈이 되돌아올 자리를
   잃으므로 좁은 채로 둔다 — 같은 BLOG_CSS 를 쓰되 폭만 여기서 가른다. */
const BLOG_HUB_CSS = '\n@media(min-width:901px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}' +   // 넓은 쪽 1120 + 40(공통 메뉴줄과 같은 시작선, 2026-11-21)
  /* 글 | 묻고 답하기 칸 */
  '\n.rb-tabs{display:flex;gap:8px;margin:18px 0 14px;flex-wrap:wrap}' +
  '\n.rb-tabs button{font:inherit;font-weight:800;font-size:15px;padding:9px 16px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}' +
  '\n.rb-tabs button small{font-weight:600;color:var(--dim);margin-left:4px}' +
  '\n.rb-tabs button.on{background:var(--cta);color:var(--cta-ink);border-color:var(--cta)}.rb-tabs button.on small{color:inherit;opacity:.7}' +
  '\n.rb-qna-hd{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 18px}' +
  '\n.rb-qna-hd h2{margin:0;font-size:19px}.rb-qna-hd p{margin:4px 0 0;color:var(--dim);font-size:14px}' +
  '\n.rb-qna-chips{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 10px}' +
  '\n.rb-qna-chips button{font:inherit;font-size:13px;font-weight:700;padding:6px 12px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink2);cursor:pointer}' +
  '\n.rb-qna-chips button.on{background:var(--tint);color:var(--ink);border-color:var(--orange-mid)}' +
  '\n.rb-q{background:var(--card);border:1px solid var(--line);border-radius:8px;margin:8px 0;overflow:hidden}' +
  '\n.rb-q summary{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:14px 16px;cursor:pointer;list-style:none}.rb-q summary::-webkit-details-marker{display:none}' +
  '\n.rb-q-b{font-size:12px;font-weight:800;color:var(--orange-mid)}.rb-q-t{flex:1 1 240px;min-width:0;font-weight:800;font-size:15.5px;line-height:1.45;word-break:keep-all;overflow-wrap:anywhere}' +
  '\n.rb-q-n{font-size:12px;font-weight:700;color:var(--dim)}' +
  '\n.rb-q-body{padding:0 16px 12px;color:var(--ink2);font-size:14.5px;line-height:1.7;overflow-wrap:anywhere}' +
  '\n.rb-a{margin:0 12px 12px;padding:12px 14px;background:var(--soft);border-radius:8px;font-size:14.5px;line-height:1.75;overflow-wrap:anywhere}.rb-a.ok{box-shadow:inset 3px 0 0 #2f8a5b}' +
  '\n.rb-a-who{font-size:12.5px;font-weight:800;color:var(--ink2);margin-bottom:4px}' +
  '\n.rb-q-go{display:inline-block;margin:0 16px 14px;font-size:13px;font-weight:700;color:var(--orange-mid)}' +
  '\n.rb-qna-note{color:var(--dim);padding:20px 4px}' +
  '\n#rbPosts[hidden],#rbQna[hidden]{display:none!important}';

/* ── 글 속 블록 ─────────────────────────────────────────────
   글 본문을 날 HTML 문자열로 두면 두 가지가 깨진다.

   하나, **모델이 쓴 HTML 은 믿을 수 없다.** 블로그 글을 Gemini 에게
   받는데(tools/blog-prompt.mjs), 태그 하나만 안 닫혀도 쪽 전체가 무너진다.
   실제로 자료를 받아 보면 </p> 를 빠뜨리거나 <br/> 과 <br> 을 섞는다.

   둘, **모델이 문법 설명을 지어낸다.** 「-는 바람에는 …라는 뜻입니다」를
   그럴듯하게 써 놓는데, 우리에겐 이미 손으로 다듬은 뜻풀이가 290개 있다.
   지어낸 설명을 실을 까닭이 없다.

   그래서 본문을 **블록 배열**로 받는다. 글자는 전부 esc() 를 지나고,
   허용하는 꾸밈은 **굵게** 하나뿐이다. 그리고 문법 카드(t:'gram')는
   **id 만** 받아서 뜻풀이는 우리 sentences.js 에서 꺼내 붙인다 — 모델은
   「어느 표현을 걸지」와 「왜 보라는지」만 정하고, 표현이 무슨 뜻인지는
   우리 자료가 말한다.

   손으로 쓴 예전 글은 body(HTML 문자열)를 그대로 쓴다. 둘 다 받는다. */
const SB_BY_ID = new Map();
for (const cat of SB_CATS) for (const p of cat.points) SB_BY_ID.set(p.id, { p, cat });

/* 글자 안에서 허용하는 꾸밈은 **굵게** 하나뿐이다. esc() 를 먼저 지나므로
   모델이 <script> 를 적어 보내도 글자로만 남는다. */
const inline = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

function renderBlock(b, where, lang = 'ko') {
  const bad = (why) => { throw new Error(`블로그 블록이 잘못됐다 (${where}): ${why}\n  ${JSON.stringify(b).slice(0, 160)}`); };
  switch (b?.t) {
    case 'p':
      if (!b.text) bad('t:"p" 에 text 가 없다');
      return `<p>${inline(b.text)}</p>`;

    case 'h':
      if (!b.text) bad('t:"h" 에 text 가 없다');
      return `<h2>${inline(b.text)}</h2>`;

    case 'quote':
      if (!Array.isArray(b.lines) || !b.lines.length) bad('t:"quote" 에 lines 배열이 없다');
      return `<blockquote>${b.lines.map(inline).join('<br>')}</blockquote>`;

    case 'list':
      if (!Array.isArray(b.items) || !b.items.length) bad('t:"list" 에 items 배열이 없다');
      return `<${b.ordered ? 'ol' : 'ul'}>` + b.items.map((i) => `<li>${inline(i)}</li>`).join('') +
        `</${b.ordered ? 'ol' : 'ul'}>`;

    /* 예문 한 칸. 한국어를 크게, 영어 뜻을 아래에 흐리게 — 표현 쪽(.ex)과
       같은 결이되 뜻을 함께 보여 준다. */
    case 'ex':
      if (!b.ko) bad('t:"ex" 에 ko 가 없다');
      return `<div class="bex"><b>${inline(b.ko)}</b>${b.en ? `<span>${inline(b.en)}</span>` : ''}</div>`;

    /* 대화문. 표현 쪽과 같은 규칙 — A 는 치즈, B 는 감자. */
    case 'dlg': {
      if (!Array.isArray(b.lines) || !b.lines.length) bad('t:"dlg" 에 lines 배열이 없다');
      const rows = b.lines.map((line) => {
        const m = /^([AB]):\s*(.+)$/.exec(line);
        if (!m) bad(`대화문 줄은 "A: …" 나 "B: …" 여야 한다 — "${line}"`);
        const who = m[1];
        return `<div class="line ${who === 'A' ? 'a' : 'b'}">` +
          `<span class="who" aria-hidden="true">${who === 'A' ? '🧀' : '🥔'}</span>` +
          `<span class="bub">${inline(m[2])}</span></div>`;
      }).join('');
      return `<div class="dlg">${rows}</div>`;
    }

    /* 문법 카드 — 「문법마다 들어가서 볼 수 있게」 하는 자리다.
       뜻풀이는 sentences.js 에서 꺼낸다. 없는 id 면 여기서 멈춘다 —
       조용히 넘기면 글에 죽은 링크가 실린다.

       **누르면 예문 만들기로 곧장 들어간다**(#learn/sentence/<id>).
       읽다가 「아 이거 써 봐야겠다」 싶은 순간이 제일 짧은데, 거기서
       표현 설명 쪽을 한 번 더 거치게 하면 그 순간이 식는다. 설명이 먼저
       필요한 사람을 위해 아래에 표현 쪽으로 가는 줄을 따로 남긴다.

       링크가 둘이라 카드 전체를 덮는 것은 앞의 것(예문 만들기)이고,
       뒤의 것은 z-index 로 그 위에 띄운다 — 안 그러면 덮개에 가려
       눌리지 않는다. */
    case 'gram': {
      if (!b.id) bad('t:"gram" 에 id 가 없다');
      const hit = SB_BY_ID.get(b.id);
      if (!hit) bad(`문법 표현 ${b.id} 이 sentences.js 에 없다`);
      /* 영어 글에서는 뜻풀이도 영어로. docs/grammar-en.json 에 290개가
         다 있으므로 지어낼 일이 없다 — 없으면 한국어로 물러선다. */
      const isEn = lang === 'en';
      const enOne = isEn ? EN_BY_ID.get(b.id) : null;
      return `<div class="gcard">` +
        `<span class="gcat">${esc(isEn ? hit.cat.en : hit.cat.ko)}</span>` +
        `<b>${esc(hit.p.name)}</b>` +
        `<span class="gdesc"${enOne?.desc ? ' lang="en"' : ''}>` +
          `${esc(enOne?.desc || hit.p.desc)}</span>` +
        (b.note ? `<span class="gnote">${inline(b.note)}</span>` : '') +
        `<span class="gacts">` +
          `<a class="ggo" href="/#learn/sentence/${esc(b.id)}">` +
            `${isEn ? 'Write your own sentence with this →' : '이 표현으로 문장 만들어 보기 →'}</a>` +
          `<a class="gsub" href="/sentence/${esc(b.id)}.html">` +
            `${isEn ? 'Form, examples and what to watch out for' : '형태·주의할 점·예문 먼저 보기'}</a>` +
        `</span>` +
      `</div>`;
    }

    /* 사이트 안 다른 쪽으로 보내는 카드. 문법 표현이 아닌 것(코스·목록
       쪽)을 걸 때 쓴다. 주소가 실재하는지는 tools/check-blog.mjs 가 본다. */
    case 'link':
      if (!b.href || !b.title) bad('t:"link" 에 href 나 title 이 없다');
      if (!b.href.startsWith('/')) bad('t:"link" 의 href 는 사이트 안 주소(/ 로 시작)여야 한다');
      return `<a class="gcard" href="${esc(b.href)}">` +
        `<b>${esc(b.title)}</b>` +
        (b.note ? `<span class="gnote">${inline(b.note)}</span>` : '') +
        `<span class="glinkgo">${lang === 'en' ? 'Open it →' : '보러 가기 →'}</span>` +
      `</a>`;

    /* 예스24 책 쪽으로 나가는 카드(운영자 2026-11-07 「블로그에 예스24에 올린 책 홍보」). 바깥 주소는 예스24 상품 쪽만 받는다 —
       글에 아무 주소나 실리지 않게. 새 칸으로 열고 noopener. */
    case 'ext':
      if (!b.href || !b.title) bad('t:"ext" 에 href 나 title 이 없다');
      if (!/^https:\/\/www\.yes24\.com\/product\/goods\/\d+$/.test(b.href)) bad('t:"ext" 의 href 는 https://www.yes24.com/product/goods/숫자 만 받는다');
      return `<a class="gcard" href="${esc(b.href)}" target="_blank" rel="noopener" data-ev="책클릭" data-ev-from="블로그-예스24">` +
        `<b>${esc(b.title)}</b>` +
        (b.note ? `<span class="gnote">${inline(b.note)}</span>` : '') +
        `<span class="glinkgo">${lang === 'en' ? 'See it on Yes24 →' : '예스24에서 보기 →'}</span>` +
      `</a>`;

    /* 사진. 파일이 실재하는지는 tools/check-blog.mjs 가 본다 — 여기서
       파일을 읽지는 않는다(굽는 일이 느려진다). alt 는 반드시 받는다. */
    case 'img':
      if (!b.src) bad('t:"img" 에 src 가 없다');
      if (!b.alt) bad('t:"img" 에 alt 가 없다 — 눈으로 못 보는 사람에게 사진은 alt 가 전부다');
      return `<figure class="bimg"><img src="${esc(b.src)}" alt="${esc(b.alt)}" loading="lazy"` +
        (b.w && b.h ? ` width="${esc(String(b.w))}" height="${esc(String(b.h))}"` : '') + '>' +
        (b.cap ? `<figcaption>${inline(b.cap)}</figcaption>` : '') + '</figure>';

    /* 짚어 둘 것. 본문 흐름에서 한 발 뺀 이야기 — 「이건 시험에서는 다르다」
       같은 것. */
    case 'note':
      if (!b.text) bad('t:"note" 에 text 가 없다');
      return `<aside class="bnote">${b.title ? `<b class="bnt">${inline(b.title)}</b>` : ''}${inline(b.text)}</aside>`;

    /* 실물 문서(근로계약서 · 급여명세서 · 월세 계약서 · 문진표 …). 종이 모양 그대로
       칸과 값을 보여 주고, 짚어야 할 칸에 번호를 붙여 아래에 설명한다 —
       「이 칸에서 무엇을 확인하나」가 이 블록의 알맹이다.
       { t:'doc', title:'근로계약서', sub:'(예시 — 지어낸 값)', rows:[{ k:'임금', v:'월 2,100,000원', tip:'최저임금 이상인지 본다' }, …] } */
    case 'doc': {
      if (!b.title) bad('t:"doc" 에 title 이 없다');
      if (!Array.isArray(b.rows) || b.rows.length < 3) bad('t:"doc" 에 rows 가 셋 이상 있어야 한다');
      let n = 0;
      const tips = [];
      const rows = b.rows.map((r) => {
        if (!r || !r.k || r.v == null) bad('t:"doc" 의 줄마다 k(칸 이름)와 v(값)가 있어야 한다');
        const mark = r.tip ? `<span class="dnum">${++n}</span>` : '';
        if (r.tip) tips.push(`<li><span class="dnum">${n}</span><span><b>${inline(r.k)}</b> — ${inline(r.tip)}</span></li>`);
        return `<tr${r.tip ? ' class="hit"' : ''}><th>${mark}${inline(r.k)}</th><td>${inline(String(r.v))}</td></tr>`;
      }).join('');
      return `<figure class="bdoc"><div class="bdoc-paper"><div class="bdoc-t">${inline(b.title)}</div>` +
        (b.sub ? `<div class="bdoc-s">${inline(b.sub)}</div>` : '') +
        `<table>${rows}</table></div>` +
        (tips.length ? `<ol class="bdoc-tips">${tips.join('')}</ol>` : '') + '</figure>';
    }

    default:
      bad(`모르는 블록 종류 t:${JSON.stringify(b?.t)}`);
  }
}

/* 글 하나의 본문 HTML. blocks 가 있으면 그것을, 없으면 손으로 쓴 body 를.
   분량 세기·RSS·쪽 굽기가 전부 이 하나를 쓴다 — 따로 계산하면 목록의
   「3분」과 글 쪽의 「3분」이 어긋난다. */
function postHtml(post) {
  if (Array.isArray(post.blocks)) {
    const lang = post.lang === 'en' ? 'en' : 'ko';
    return post.blocks.map((b, i) => renderBlock(b, `${post.id} 의 ${i + 1}번째 블록`, lang)).join('\n');
  }
  return post.body ?? '';
}

/* 한글 기준 대략 분당 500자 읽는다고 잡는다 — 정확할 필요는 없고,
   "훑어볼지 앉아서 읽을지" 감만 잡히면 된다. */
function readMins(html) {
  const chars = String(html ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, '').length;
  return Math.max(1, Math.round(chars / 500));
}
const fmtDateKo = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${+m[1]}년 ${+m[2]}월 ${+m[3]}일` : (iso || '');
};

/* 「4일 전」처럼 흐른 시간으로 적는 것이 게시판 꼴에는 맞다. 그런데 이
   쪽은 **구워 두는 정적 파일**이라, 구울 때 계산해 박으면 다음 날부터
   거짓말이 된다. 그래서 굽는 시점에는 진짜 날짜를 넣고, 보는 사람의
   브라우저에서만 흐른 시간으로 바꾼다. 스크립트가 안 돌면 날짜가 그대로
   남으므로 틀린 값이 뜨는 일은 없다. */
const AGO_JS = `
<script>
(function(){var n=Date.now(),u=[[31536000,'년'],[2592000,'개월'],[604800,'주'],[86400,'일'],[3600,'시간'],[60,'분']];
Array.prototype.forEach.call(document.querySelectorAll('time[datetime]'),function(t){
var d=new Date(t.getAttribute('datetime')+'T09:00:00+09:00');if(isNaN(d))return;
var s=Math.floor((n-d)/1000);if(s<0)return;t.title=t.textContent;
for(var i=0;i<u.length;i++){if(s>=u[i][0]){t.textContent=Math.floor(s/u[i][0])+u[i][1]+' 전';return}}t.textContent='방금'})})();
</script>`.trim();

/* 공유 버튼 두 개. 공유하기는 될 때(모바일 대부분)는 navigator.share 를
   쓰고, 안 되면(대개 데스크톱) 링크 복사로 대신한다 — 그래서 버튼은
   하나만 있어도 되지만, 데스크톱에서 늘 보이는 복사 버튼을 하나 더 둔다. */
const SHARE_JS = `
<script>
(function(){
var wrap=document.querySelector('.rb-share');if(!wrap)return;
var toast=wrap.querySelector('.share-toast');
function flash(m){if(!toast)return;toast.textContent=m;toast.classList.add('on');
  clearTimeout(flash._t);flash._t=setTimeout(function(){toast.classList.remove('on')},1800)}
function copy(){
  var url=location.href;
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(url).then(function(){flash('링크를 복사했어요')},function(){flash('복사에 실패했어요')});
  }else{
    var ta=document.createElement('textarea');ta.value=url;ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy');flash('링크를 복사했어요')}catch(e){flash('복사에 실패했어요')}
    document.body.removeChild(ta);
  }
}
var shareBtn=wrap.querySelector('[data-share]'),copyBtn=wrap.querySelector('[data-copy]');
if(shareBtn)shareBtn.addEventListener('click',function(){
  if(navigator.share){navigator.share({title:document.title,url:location.href}).catch(function(){})}
  else{copy()}
});
if(copyBtn)copyBtn.addEventListener('click',copy);
})();
</script>`.trim();

/* 글 머리에 두는 공유 줄. 공유하기 버튼은 navigator.share 가 없는
   브라우저에서도 눌리긴 하므로(그때는 복사로 대신함) 늘 둘 다 보인다. */
function shareRow() {
  return '<div class="rb-share">' +
    '<button type="button" class="share-btn" data-share>' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/>' +
        '<circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>' +
        '<line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>' +
      '공유하기</button>' +
    '<button type="button" class="share-btn" data-copy>' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/>' +
        '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
      '링크 복사</button>' +
    '<span class="share-toast" aria-live="polite"></span>' +
  '</div>';
}

/* 댓글 — giscus(깃허브 Discussions 기반). 정적 사이트라 우리 서버가
   없으니 댓글은 깃허브 계정으로 로그인해서 남기는 남의 서비스를 쓴다.
   repo-id·category-id는 저장소에서 giscus 앱을 설치하고 Discussions를
   켠 뒤 giscus.app 에서 받은 값이다 — 지어낸 값이 아니다. 글마다
   주소(pathname)로 토론을 찾아 붙이므로 카드마다 따로 손댈 게 없다. */
/* 댓글 상자. 영어 글에서는 머리글도 giscus 자신의 말도 영어로 — 영어로
   읽어 내려온 사람 앞에 한국어 댓글 상자가 서면 자기 자리가 아닌 줄 안다. */
const giscus = (lang = 'ko') => `
<h2 class="rb-next">${lang === 'en' ? 'Comments' : '댓글'}</h2>
<script src="https://giscus.app/client.js"
  data-repo="junsanghan1225-blip/cheesepotato-landing"
  data-repo-id="R_kgDOS8EVWA"
  data-category-id="DIC_kwDOS8EVWM4DFUN3"
  data-mapping="pathname"
  data-strict="0"
  data-reactions-enabled="1"
  data-emit-metadata="0"
  data-input-position="bottom"
  data-theme="preferred_color_scheme"
  data-lang="${lang}"
  crossorigin="anonymous"
  async>
</script>`.trim();

/* 갈래 이름 -> 주소에 쓸 영문 조각. /blog/tag/<slug>.html 이 된다.
   없는 갈래를 쓰면 굽다가 멈춘다 — 조용히 로마자로 바꾸면 주소가
   제멋대로 생긴다. 새 갈래를 쓰려면 여기에 먼저 하나 추가한다. */
const TAG_SLUGS = {
  '문법': 'grammar',
  '초급': 'beginner',
  '중급': 'intermediate',
  'TOPIK': 'topik',
  '준비': 'prep',
  '한글': 'hangul',
  '회화': 'conversation',
  '여행': 'travel',
  /* 영어로 쓴 글. 갈래 이름을 한국어로 붙이면 영어 글 아래에 한국어
     알약이 뜨고, 그 갈래 쪽에 한국어 글과 섞여 걸린다 — 영어로 찾아온
     사람에게는 둘 다 읽을 것이 아니다. 따로 둔다. */
  /* 한국에서 사는 순간(실물 문서 · 생활 대화)과 교과서 말 vs 진짜 말. */
  '생활': 'life',
  '진짜 말': 'real-korean',
  'Life in Korea': 'life-en',
  'Real Korean': 'real-korean-en',
  'English': 'english',
  'Roadmap': 'roadmap',
  'Grammar': 'grammar-en',
  'Travel': 'travel-en',
};
function tagSlug(tag) {
  const slug = TAG_SLUGS[tag];
  if (!slug) throw new Error(`갈래 "${tag}" 의 주소 조각이 TAG_SLUGS 에 없다 — tools/build-pages.mjs 에 추가할 것`);
  return slug;
}

const timeTag = (iso) => `<time datetime="${esc(iso)}">${esc(fmtDateKo(iso))}</time>`;
const flair = (tags) => (tags && tags.length)
  ? '<ul class="rb-flair">' + tags.map((t) =>
      `<li><a href="/blog/tag/${tagSlug(t)}.html">${esc(t)}</a></li>`).join('') + '</ul>'
  : '';

/* 글 머리에 서는 한 줄. 목록과 본문 쪽이 같은 줄을 써야 목록에서 본 것과
   눌러 들어간 쪽이 어긋나지 않는다. */
function postMeta(post) {
  return '<div class="rb-meta"><span class="rb-who">치즈감자</span>' +
    ` <span class="dot">·</span> ${timeTag(post.date)}` +
    (post.updated && post.updated !== post.date
      ? ` <span class="dot">·</span> 고침 ${timeTag(post.updated)}` : '') +
    '</div>';
}

/* 목록 줄 하나. 목록 쪽과 글 아래 「이어서 읽기」가 같은 모양을 쓴다. */
const postRow = (p) =>
  `<li class="rb-post">` +
    `<div class="rb-rail"><b>${readMins(postHtml(p))}</b><span>분</span></div>` +
    `<div class="rb-body">` +
      postMeta(p) +
      `<h2><a href="/blog/${esc(p.id)}.html">${esc(p.title)}</a></h2>` +
      `<p class="rb-ex">${esc(p.excerpt)}</p>` +
      (p.tags && p.tags.length ? `<div class="rb-tail">${flair(p.tags)}</div>` : '') +
    `</div>` +
  `</li>`;

/* 같은 갈래를 하나라도 나눠 가진 글을 먼저, 그다음 최신 순으로 채운다.
   앞뒤 글(.near)로 이미 걸어 둔 것은 뺀다 — 같은 쪽에 같은 글이 두 번
   뜨면 고르는 게 아니라 헷갈리는 자리가 된다. */
function relatedPosts(post, all, skip, n = 3) {
  const mine = new Set(post.tags || []);
  const out = all.filter((p) => p.id !== post.id && !skip.has(p.id));
  const score = (p) => (p.tags || []).filter((t) => mine.has(t)).length;
  return out
    .map((p, i) => ({ p, i, s: score(p) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, n)
    .map((x) => x.p);
}

/* 글 한 편의 머리 — 목록 줄(postMeta)보다 무게를 준다. 누가 썼는지
   보이지 않으면 문서처럼 읽힌다. 이름·역할·날짜를 한 줄에 모은다. */
function postByline(post) {
  const en = post.lang === 'en';
  return '<div class="rb-byline">' +
    '<span class="rb-avatar-sm" aria-hidden="true"><img src="/logo-256.png" alt="" width="44" height="44"></span>' +
    '<div class="rb-byline-info">' +
      `<div class="rb-byline-name">${en ? 'CheesePotato' : '치즈감자'}</div>` +
      `<div class="rb-byline-role">${en ? 'We teach Korean' : '한국어를 가르치는 사람'}` +
        ` · ${timeTag(post.date)}` +
        (post.updated && post.updated !== post.date
          ? ` · ${en ? 'updated' : '고침'} ${timeTag(post.updated)}` : '') +
      '</div>' +
    '</div>' +
  '</div>';
}

/* 영어로 쓴 글의 쪽 둘레. 영어 글에 한국어 껍데기를 두르면 읽는 사람은
   자기 쪽이 아닌 데 온 줄 알고 나간다. 글만 옮기고 빵부스러기·단추·
   맺음말을 한국어로 두면 반만 옮긴 것이다. */
const BLOG_UI = {
  ko: { back: '← 블로그', site: '치즈감자', blog: '블로그', hub: '/blog/',
        cta: ['한국어 배우러 가기', 'Free Korean lessons, no sign-up needed'],
        prev: '← 이전 글', next: '다음 글 →', more: '같은 갈래의 글',
        suffix: '치즈감자 블로그',
        /* 짝이 있을 때 글 머리에 서는 줄. 「번역해 준다」가 아니라
           「그 말로 쓴 글이 따로 있다」는 안내다. */
        alt: 'Read this in English →' },
  en: { back: '← Blog', site: 'CheesePotato', blog: 'Blog',
        /* 영어 글에서 「Blog」를 누르면 한국어 목록으로 보내면 안 된다 —
           영어로 읽어 온 사람에게 읽을 것이 없는 쪽이다. 영어 글만 걸리는
           갈래 쪽으로 보낸다. */
        hub: '/blog/tag/english.html',
        cta: ['Start learning Korean', 'Free lessons and practice — no sign-up needed'],
        prev: '← Previous', next: 'Next →', more: 'More on this',
        suffix: 'CheesePotato Blog',
        alt: '한국어로 읽기 →' },
};

/* 같은 글의 다른 말 판. blog.js 의 alt: '<id>' 로 서로를 가리킨다.

   **본문을 단추 하나로 뒤집지 않는다.** 첫 쪽(index.html)은 data-en 으로
   그렇게 하는데, 글에는 안 맞다 — 구글은 한 주소에 한 말을 기대해서,
   같은 주소에서 본문을 바꿔치기하면 둘 중 하나만 색인된다. 영어로 쓴 글을
   영어 검색에 걸리게 하려는 것이 목적인데 그러면 목적을 잃는다.

   그래서 말마다 제 주소를 주고 hreflang 으로 묶는다. README 의 「영어
   주소를 따로 낼 때 함께 붙일 것」이 여기다. */
function altOf(post) {
  if (!post.alt) return null;
  const hit = BLOG_POSTS.find((x) => x.id === post.alt);
  if (!hit) throw new Error(`blog.js: ${post.id} 의 alt 「${post.alt}」 라는 글이 없다`);
  return hit;
}

/* ── 블로그 틀 — 네이버 블로그 짜임(운영자 2026-11-22 「네이버 블로그 참고」 → 시안 E) ──
   왼쪽: 프로필 · 카테고리(전체 · 넷 · 묻고 답하기) · 말(한국어 · English). 가운데: 「글 제목 · 작성일」 표 + 쪽 번호.
   글 쪽: 위 「목록 열기」(같은 카테고리 글) → 카테고리 · 제목 · 쓴이 줄 → 글 → 태그 → 「읽었으면, 이제 해 보기」 → 「카테고리의 다른 글」 표.
   전에는 84편이 큰 카드로 다 펼쳐져 첫 쪽이 PC 14,000px · 폰 20,000px 가까이 됐고, 한국어 · 영어 글이 섞여 고르기 어려웠다.
   카테고리는 글의 태그로 정한다 — 앞에서부터 처음 맞는 칸 하나(글마다 한 칸). 태그를 바꾸면 칸도 따라간다. */
const BLOG_CATS = [
  { slug: 'topik', ko: 'TOPIK 준비', en: 'TOPIK prep', tags: ['TOPIK'],
    go: [['TOPIK 연습 문항 · 읽기 · 듣기 · 쓰기', '/#learn/topik'], ['3분 레벨 테스트', '/?lt=1&utm_source=blog']] },
  { slug: 'grammar', ko: '문법', en: 'Grammar', tags: ['문법', 'Grammar'],
    go: [['문법 표현 · 뜻 · 예문 · 대화', '/sentence/'], ['헷갈리는 표현 견주기', '/compare/']] },
  { slug: 'life', ko: '한국 생활 · 진짜 한국어', en: 'Life & real Korean', tags: ['Real Korean', 'Life in Korea', '여행', 'Travel', '회화'],
    go: [['낱말 · 표현 공부', '/#words'], ['회화 연습', '/#learn/convo']] },
  { slug: 'study', ko: '공부법', en: 'How to study', tags: ['Roadmap', '준비', '한글'],
    go: [['3분 레벨 테스트 · 내 길 찾기', '/?lt=1&utm_source=blog'], ['코스 전체 보기', '/course/']] },
];
const catOfPost = (p) => BLOG_CATS.find((c) => (p.tags || []).some((t) => c.tags.includes(t))) || BLOG_CATS[BLOG_CATS.length - 1];
const BLOG_PER = 10;   // 첫 쪽 표 한 쪽에 10줄(네이버 「전체글」 표와 같이)
const ymd = (iso) => esc(String(iso || '').replace(/-/g, '.'));
const nbRows = (list, cur = '') => '<table class="nb-t">' + list.map((p) =>
  `<tr${p.id === cur ? ' class="on"' : ''}><td><a href="/blog/${esc(p.id)}.html"${p.id === cur ? ' aria-current="page"' : ''}>${esc(p.title)}</a></td><td>${ymd(p.date)}</td></tr>`).join('') + '</table>';
const nbBar = (title, n) => `<div class="nb-bar"><b>${title}${n != null ? `<small>${n}개</small>` : ''}</b><span>글 제목 · 작성일</span></div>`;
const nbPager = (cur, pages) => (pages < 2 ? '' : '<nav class="nb-pg" aria-label="쪽 · Pages">' +
  Array.from({ length: pages }, (_, i) => i + 1).map((k) => `<a href="${k === 1 ? '/blog/' : `/blog/page/${k}.html`}"${k === cur ? ' class="on" aria-current="page"' : ''}>${k}</a>`).join('') +
  (cur < pages ? `<a href="/blog/page/${cur + 1}.html">다음 →</a>` : '') + '</nav>');
/* 같은 카테고리에서 지금 글 둘레 n편(앞뒤가 고루 보이게) */
const nbAround = (list, id, n) => { const i = Math.max(0, list.findIndex((p) => p.id === id)); const s = Math.max(0, Math.min(i - Math.floor(n / 2), list.length - n)); return list.slice(s, s + n); };
function nbSide(all, on = '') {
  const cnt = (c) => all.filter((p) => catOfPost(p) === c).length;
  const li = (key, href, name, n, sub = false, extra = '') => `<li class="${sub ? 'sub' : ''}${key === on ? ' on' : ''}"><a href="${href}"${extra}>${name}${n != null ? ` <small>${n}</small>` : ''}</a></li>`;
  return bi('<aside class="nb-side">' +
    '<div class="nb-pf"><img src="/logo-256.png" alt="" width="64" height="64"><div><b>치즈감자</b>' +
      '<span>' + TT('한국어 선생님이 문법 · TOPIK · 한국 생활을 씁니다. 광고 없음, 연습 문항은 모두 창작(기출 아님).', 'A Korean teacher writes about grammar, TOPIK and life in Korea. No ads. All practice questions are original.') + '</span>' +
      '<a class="nb-rss" href="/blog/rss.xml">새 글 받기 · RSS</a></div></div>' +
    '<nav class="nb-cat" aria-label="카테고리 · Categories"><h3>카테고리</h3><ul>' +
      li('all', '/blog/', '전체 보기', all.length) +
      BLOG_CATS.map((c) => li(c.slug, `/blog/cat/${c.slug}.html`, esc(c.ko), cnt(c), true)).join('') +
      li('qna', '/blog/#qna', '묻고 답하기', null, true, ' data-rb-tab="qna"') + '</ul>' +
      '<h3>말 · Language</h3><ul>' +
      li('ko', '/blog/cat/ko.html', '한국어 글', all.filter((p) => p.lang !== 'en').length) +
      li('en', '/blog/tag/english.html', 'English', all.filter((p) => p.lang === 'en').length) + '</ul></nav></aside>');
}
const nbHead = (h1, sub) => `<header class="nb-hd"><h1>${h1}</h1><p>${sub}</p></header>`;
const nbCard = (p) => { const c = catOfPost(p);
  return `<div class="nb-post"><a class="c" href="/blog/cat/${c.slug}.html">${esc(c.ko)}</a><a class="t" href="/blog/${esc(p.id)}.html">${esc(p.title)}</a>` +
    `<p>${esc(p.excerpt || '')}</p><small>${ymd(p.date)} · ${readMins(postHtml(p))}분</small></div>`; };
const NB_CSS = [
  '@media(min-width:601px){.wrap{max-width:1200px;padding-left:40px;padding-right:40px}}',
  '.nb-hd{padding:10px 0 20px;border-bottom:2px solid var(--ink);margin-bottom:28px}' + FRAME_H1('.nb-hd h1') + '.nb-hd h1{margin:0}' +   // 제목 30 → 화면 틀 A(웹 정리 2, 2026-12-15)
  '.nb-hd p{margin:6px 0 0;color:var(--dim);font-size:14.5px}',
  '.nb-lay{display:grid;grid-template-columns:220px minmax(0,1fr);gap:48px;align-items:start}.nb-main{min-width:0}',
  '.nb-side{font-size:14px;position:sticky;top:90px}',
  '.nb-pf{padding:0 0 18px;border-bottom:1px solid var(--line)}.nb-pf img{width:64px;height:64px;border-radius:10px;border:1px solid var(--line);display:block}',
  '.nb-pf b{display:block;margin:10px 0 2px;font-size:15.5px}.nb-pf span{display:block;color:var(--dim);font-size:13px;line-height:1.5}',
  '.nb-rss{display:inline-block;margin-top:10px;padding:7px 12px;border:1px solid var(--ink);border-radius:5px;color:var(--ink);text-decoration:none;font-weight:700;font-size:13px}',
  '.nb-cat{padding:14px 0 0}.nb-cat h3{margin:0 0 6px;font-size:12.5px;color:var(--dim);font-weight:700}.nb-cat ul+h3{margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}',
  '.nb-cat ul{list-style:none;margin:0;padding:0}.nb-cat li{margin:0;padding:0}.nb-cat li a{display:flex;justify-content:space-between;gap:8px;padding:5px 0;color:var(--ink);text-decoration:none}.nb-cat li a:hover{text-decoration:underline}',
  '.nb-cat li a small{color:var(--dim)}.nb-cat li.sub a{padding-left:12px;margin-left:4px;border-left:1px solid var(--line)}.nb-cat li.on>a{font-weight:800}.nb-cat li.sub.on>a{border-left-color:var(--ink)}',
  '.nb-box{border-top:2px solid var(--ink)}',
  '.nb-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--ink);font-size:14.5px}.nb-bar b small{font-weight:500;color:var(--dim);margin-left:6px}.nb-bar>span{flex:none;font-size:13px;color:var(--dim)}',
  '.nb-t{width:100%;border-collapse:collapse;font-size:15px}.nb-t td{padding:11px 0;border-bottom:1px solid var(--line);vertical-align:top;line-height:1.45}',
  '.nb-t td:first-child a{color:var(--ink);text-decoration:none}.nb-t td:first-child a:hover{text-decoration:underline}',
  '.nb-t td:last-child{width:96px;text-align:right;color:var(--dim);font-size:13px;padding-top:13px}.nb-t tr.on a{font-weight:800}',
  '.nb-pg{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;padding:14px 0;font-size:14px}.nb-pg a{color:var(--dim);text-decoration:none}.nb-pg a.on{color:var(--ink);font-weight:800;text-decoration:underline;text-underline-offset:4px}',
  '.nb-all{display:block;padding:12px 0;font-size:13.5px;color:var(--dim);text-decoration:none}.nb-all:hover{color:var(--ink)}',
  '.nb-cvs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px 18px;margin:0 0 40px;padding:0;list-style:none}.nb-cvs li{margin:0;padding:0}.nb-cv{display:block;color:var(--ink);text-decoration:none}.nb-cv i{display:block;font-style:normal;aspect-ratio:16/10;overflow:hidden;border-radius:8px}.nb-cv svg{display:block;width:100%;height:100%;font-family:"Pretendard Variable",Pretendard,sans-serif}',
  '.nb-cv small{display:block;margin:10px 0 2px;font-size:13px;color:var(--dim)}.nb-cv b{display:block;font-size:16.5px;line-height:1.42;word-break:keep-all}.nb-cv:hover b{text-decoration:underline}.nb-cv p{margin:4px 0 0;font-size:14px;line-height:1.55;color:var(--dim)}@media(max-width:900px){.nb-cvs{grid-template-columns:1fr 1fr}}@media(max-width:600px){.nb-cvs{gap:22px 12px}.nb-cv b{font-size:15px}.nb-cv p{display:none}}',
  '.nb-latest{margin-top:36px}.nb-latest>h2{font-size:13px;color:var(--dim);margin:0 0 4px}',
  '.nb-post{padding:22px 0;border-bottom:1px solid var(--line)}.nb-post .c{font-size:13px;color:var(--orange-deep,#AE4710);font-weight:700;text-decoration:none}',
  '.nb-post .t{display:block;margin:4px 0 6px;font-size:21px;font-weight:800;color:var(--ink);text-decoration:none;line-height:1.35}.nb-post .t:hover{text-decoration:underline}',
  '.nb-post p{margin:0;color:var(--dim);font-size:14.5px;line-height:1.6}.nb-post small{display:block;margin-top:8px;color:var(--dim);font-size:12.5px}',
  /* 글 쪽 */
  '.nb-open{margin:0 0 30px}.nb-open summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-top:2px solid var(--ink);border-bottom:1px solid var(--ink);font-size:14.5px;font-weight:700}',
  '.nb-open summary::-webkit-details-marker{display:none}.nb-open summary span{flex:none;font-weight:500;color:var(--dim);font-size:13px}.nb-open[open] summary span{color:var(--ink)}',
  '.nb-ph .c{font-size:13.5px;color:var(--orange-deep,#AE4710);font-weight:700;text-decoration:none}' + FRAME_H1('.nb-ph h1') + '.nb-ph h1{margin:6px 0 14px}',
  '.nb-by{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:0 0 18px;margin:0 0 18px;border-bottom:1px solid var(--line);font-size:13.5px;color:var(--dim)}',
  '.nb-by img{width:30px;height:30px;border-radius:7px}.nb-by b{color:var(--ink)}.nb-by a{color:var(--ink);font-weight:700}',
  '.nb-art .blog-article{max-width:720px;margin-top:18px}',
  '.nb-tags{margin:30px 0 0;font-size:14px}.nb-tags a{margin-right:12px;color:var(--dim);text-decoration:none}.nb-tags a:hover{color:var(--ink)}',
  '.nb-do{margin:28px 0 0;padding:16px 18px;border:1px solid var(--ink);border-radius:8px}.nb-do b{display:block;font-size:14px;margin-bottom:6px}',
  '.nb-do a{display:block;padding:6px 0;color:var(--ink);text-decoration:none;font-weight:600}.nb-do a:hover{text-decoration:underline}.nb-do a i{font-style:normal;color:var(--orange-deep,#AE4710);margin-right:6px}',
  '.nb-near{display:flex;justify-content:space-between;gap:16px;margin:26px 0 0;font-size:15px}.nb-near a{color:var(--ink);text-decoration:none;min-width:0}.nb-near a+a,.nb-near span+a{text-align:right}.nb-near b{display:block;font-size:12.5px;color:var(--dim);font-weight:600}',
  '.nb-more{margin-top:34px}',
  '@media(max-width:900px){.nb-lay{grid-template-columns:minmax(0,1fr);gap:0}.nb-side{position:static;margin:0 0 20px;padding:0 0 14px;border-bottom:1px solid var(--line)}',
  '.nb-pf{display:flex;gap:12px;align-items:center;border:0;padding:0 0 10px}.nb-pf img{width:44px;height:44px}.nb-pf b{margin:0}.nb-pf span{display:none}.nb-rss{display:none}',
  '.nb-cat{padding:0}.nb-cat h3{display:none}.nb-cat ul{display:flex;flex-wrap:wrap;gap:2px 14px}.nb-cat ul+h3+ul{margin-top:4px}.nb-cat li.sub a{padding-left:0;margin:0;border:0}.nb-cat li a{padding:4px 0}}',
  '@media(max-width:600px){.nb-t td:last-child{width:78px}.nb-post .t{font-size:18.5px}}',
].join('');
/* 「읽었으면, 이제 해 보기」의 책 한 권 — 글 주소 · 제목 · 카테고리로 고른다(가장 가까운 책). 이름 · 가격은 shop.json */
function nbBook(p) {
  const k = `${p.id} ${p.title}`.toLowerCase(); const c = catOfPost(p);
  const id = /51|52/.test(k) && /writing|쓰기/.test(k) ? 'topik2-writing-51-52' : /writing|쓰기/.test(k) ? 'topik2-writing-53-54'
    : /reading|읽기/.test(k) ? 'topik1-reading-mock' : /vocab|단어|낱말/.test(k) ? (/ii|2|중급/.test(k) ? 'topik2-vocab-1000' : 'topik1-vocab')
    : c.slug === 'grammar' ? 'particles-workbook' : c.slug === 'topik' ? 'topik1-vocab' : 'first-steps-workbook';
  const b = SHOPJ.books.find((x) => x.id === id); if (!b) throw new Error('shop.json 에 없는 책: ' + id);
  return `<a href="/shop/${id}/?utm_source=blog&amp;utm_medium=post&amp;utm_content=${esc(p.id)}"><i>책</i>${esc(b.title.ko)} · PDF $${esc(b.price)}${b.sample ? ' · 무료 샘플' : ''} →</a>`;
}

function blogPage(post, prev, next) {
  const lang = post.lang === 'en' ? 'en' : 'ko';
  const en = lang === 'en';
  const t = BLOG_UI[lang];
  const alt = altOf(post);
  const title = `${post.title} | ${t.suffix}`;
  const desc = clip(post.excerpt);
  const c = catOfPost(post);
  const same = BLOG_POSTS.filter((p) => catOfPost(p) === c);
  const cName = en ? c.en : c.ko;
  const main = [
    `<details class="nb-open"><summary>${en ? `${esc(cName)} · ${same.length} posts` : `'${esc(c.ko)}' 카테고리 글 ${same.length}개`}<span>${en ? 'Open list' : '목록 열기'}</span></summary>` +
      nbRows(nbAround(same, post.id, 5), post.id) + `<a class="nb-all" href="/blog/cat/${c.slug}.html">${en ? 'All posts in this category →' : '이 카테고리 글 모두 보기 →'}</a></details>`,
    '<article class="nb-art">',
      `<header class="nb-ph"><a class="c" href="/blog/cat/${c.slug}.html">${esc(cName)}</a><h1>${esc(post.title)}</h1>` +
        `<div class="nb-by"><img src="/logo-256.png" alt="" width="30" height="30"><b>${en ? 'CheesePotato' : '치즈감자'}</b> · ${en ? 'Korean teacher' : '한국어 선생님'} · ${timeTag(post.date)}` +
        (post.updated && post.updated !== post.date ? ` · ${en ? 'updated' : '고침'} ${timeTag(post.updated)}` : '') +
        ` · ${readMins(postHtml(post))}${en ? ' min' : '분'}` +
        (alt ? ` · <a href="/blog/${esc(alt.id)}.html" hreflang="${alt.lang === 'en' ? 'en' : 'ko'}">${esc(t.alt)}</a>` : '') + '</div></header>',
      shareRow(),
      `<div class="blog-article">${postHtml(post)}</div>`,
      (post.tags || []).length ? '<p class="nb-tags">' + post.tags.map((x) => `<a href="/blog/tag/${tagSlug(x)}.html">#${esc(x)}</a>`).join('') + '</p>' : '',
    '</article>',
    `<div class="nb-do"><b>${en ? 'Read it? Now try it' : '읽었으면, 이제 해 보기'}</b>` + c.go.map(([n, h]) => `<a href="${h}">${esc(n)} →</a>`).join('') + nbBook(post) + '</div>',
    (prev || next) ? '<nav class="nb-near">' + (prev ? `<a href="/blog/${esc(prev.id)}.html"><b>${esc(t.prev)}</b>${esc(prev.title)}</a>` : '<span></span>') +
      (next ? `<a href="/blog/${esc(next.id)}.html"><b>${esc(t.next)}</b>${esc(next.title)}</a>` : '') + '</nav>' : '',
    `<section class="nb-box nb-more">${nbBar(en ? `More in ${esc(cName)}` : `'${esc(c.ko)}' 카테고리의 다른 글`)}${nbRows(nbAround(same, post.id, 7), post.id)}` +
      `<a class="nb-all" href="/blog/cat/${c.slug}.html">${en ? `All ${same.length} posts →` : `'${esc(c.ko)}' 글 ${same.length}개 모두 보기 →`}</a></section>`,
    giscus(lang),
    SHARE_JS,
  ].filter(Boolean).join('\n');
  const body = `<nav class="crumb"><a href="/">${esc(t.site)}</a> › <a href="${t.hub}">${esc(t.blog)}</a> › <a href="/blog/cat/${c.slug}.html">${esc(cName)}</a></nav>` +
    `<div class="nb-lay">${nbSide(BLOG_POSTS, c.slug)}<div class="nb-main">${main}</div></div>`;

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      '@id': `${SITE}/blog/${post.id}.html`,
      headline: post.title,
      datePublished: post.date,
      dateModified: post.updated || post.date,
      description: post.excerpt,
      inLanguage: lang,
      author: { '@type': 'Organization', name: '치즈감자' },
      publisher: { '@type': 'Organization', name: '치즈감자', url: SITE },
      mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/blog/${post.id}.html` },
      ...(post.tags && post.tags.length ? { keywords: post.tags.join(', ') } : {}),
      isAccessibleForFree: true,
    },
    crumbLd([[t.site, '/'], [t.blog, '/blog/'], [post.title, null]]),
  ];
  /* og:type 은 page() 가 기본으로 article 을 준다. 글에는 낸 날·고친 날을
     함께 적는다 — 페이스북·카카오 미리보기와 검색이 같은 값을 읽는다. */
  const extraHead =
    `\n<meta property="article:published_time" content="${esc(post.date)}">` +
    `\n<meta property="article:modified_time" content="${esc(post.updated || post.date)}">` +
    (post.tags || []).map((t) => `\n<meta property="article:tag" content="${esc(t)}">`).join('') +
    `\n<link rel="alternate" type="application/rss+xml" title="치즈감자 블로그" href="${SITE}/blog/rss.xml">` +
    /* 짝이 있을 때만 건다. 없는 주소를 적으면 구글이 그 줄을 통째로 버린다.
       x-default 는 영어 쪽이다 — 이 사이트의 기본이 영어라서(app.js 의
       initLang), 말을 안 밝힌 방문자에게는 영어 쪽이 맞다. */
    (alt ? [
      `\n<link rel="alternate" hreflang="${lang}" href="${SITE}/blog/${esc(post.id)}.html">`,
      `\n<link rel="alternate" hreflang="${alt.lang === 'en' ? 'en' : 'ko'}" href="${SITE}/blog/${esc(alt.id)}.html">`,
      `\n<link rel="alternate" hreflang="x-default" href="${SITE}/blog/${esc(lang === 'en' ? post.id : alt.id)}.html">`,
    ].join('') : '');

  return page({ url: `/blog/${post.id}.html`, title, desc, body, jsonld, extraCss: BLOG_CSS + NB_CSS, extraHead, lang });
}

/* 블로그 첫 쪽(1쪽은 /blog/, 2쪽부터 /blog/page/N.html) — 「전체 글」 표 10줄 + 쪽 번호. 1쪽에는 최근 글 셋과 묻고 답하기 칸 */
/* 글 카드 표지 — 그림은 lib/blog-covers.mjs(글마다 정한 그림 · 낱말). 거기 없는 새 글만 제목에서 낱말을 뽑는다 */
const nbWord = (p) => {
  const t = p.title.replace(/[「」『』“”"']/g, ' ').replace(/\s+/g, ' '), one = (re) => t.match(re)?.[0].trim();
  const g = one(/^[^—:]*(?:-|~)[^—:]*?(?:vs\.?|와|과|·|\/)[^—:]*/) || one(/^(?:[가-힣]+ (?:·|vs) )+[가-힣]+/);
  if (g && g.length <= 26 && /[가-힣]/.test(g)) return g;
  const q = t.match(/(?:TOPIK[^—:]*?)?(5[1-4])(?:번|–|-|~|\b)(?:(5[1-4]))?/); if (q && /쓰기|Writing|TOPIK/.test(t)) return `쓰기 ${q[1]}${q[2] ? `~${q[2]}` : ''}번`;
  if (/TOPIK/.test(t)) { const k = [['듣기|Listening', '듣기'], ['읽기|Reading', '읽기'], ['쓰기|Writing', '쓰기'], ['단어|낱말|Vocab', '낱말'], ['문법|Grammar', '문법'], ['시험장|교실', '시험장']].find(([re]) => new RegExp(re, 'i').test(t)); return `TOPIK${k ? ` ${k[1]}` : ''}`; }
  if (/예스24/.test(t)) return '책 고르기';
  const e = one(/-[^\s,—:]*[가-힣][^\s,—:]*/) || one(/[가-힣]{2,}(?: [가-힣]{1,4}(?=[ ,.!?]|$))?/); return e && e.length > 1 ? e : catOfPost(p).ko;
};
const nbCov = (p, i) => { const c = catOfPost(p); return `<li><a class="nb-cv" href="/blog/${esc(p.id)}.html"><i translate="no">${blogCover(p.id, nbWord(p), i)}</i><small>${TT(esc(c.ko), esc(BI_WORDS[c.ko] || c.ko))} · ${ymd(p.date)}</small><b>${esc(p.title)}</b><p>${esc(clip(p.excerpt || '', 78))}</p></a></li>`; };
function blogHub(posts, k = 1) {
  const pages = Math.max(1, Math.ceil(posts.length / BLOG_PER));
  const list = posts.slice((k - 1) * BLOG_PER, k * BLOG_PER);
  const url = k === 1 ? '/blog/' : `/blog/page/${k}.html`;
  const main = [
    '<div id="rbPosts">',
      k === 1 && posts.length ? `<ul class="nb-cvs">${posts.slice(0, 6).map(nbCov).join('')}</ul>` : '',
      `<section class="nb-box">${nbBar('전체 글', posts.length)}${nbRows(list)}${nbPager(k, pages)}</section>`,
      ...(k === 1 ? BLOG_CATS.map((c) => { const l = posts.filter((p) => catOfPost(p) === c).slice(6, 9).concat(posts.filter((p) => catOfPost(p) === c).slice(0, 6)).filter((p) => !posts.slice(0, 6).includes(p)).slice(0, 3); return l.length === 3 ? hkH(TT(esc(c.ko), esc(BI_WORDS[c.ko] || c.ko)), '', `<a href="/blog/cat/${c.slug}.html">${TT('모두 보기 →', 'See all →')}</a>`) + `<ul class="nb-cvs">${l.map(nbCov).join('')}</ul>` : ''; }) : []),
      posts.length ? '' : '<p class="nb-all">아직 올린 글이 없습니다 — 곧 첫 글을 올릴게요. · No posts yet.</p>',
    '</div>',
    k === 1 ? '<section class="rb-qna" id="rbQna" hidden>' +
      '<div class="rb-qna-hd"><div><h2>묻고 답하기</h2><p>궁금한 한국어를 물어보면 치즈감자가 답해요 · Ask anything about Korean — we answer.</p></div>' +
        '<a class="rb-join" href="/#learn/qna">질문하기 · Ask</a></div>' +
      '<div class="rb-qna-chips" id="rbQnaChips"></div><div id="rbQnaList"></div></section>' : '',
  ].filter(Boolean).join('\n');
  const body = [
    `<nav class="crumb"><a href="/">치즈감자</a> › ${k === 1 ? '블로그' : `<a href="/blog/">블로그</a> › ${k}쪽`}</nav>`,
    nbHead(TT('블로그', 'Blog') + ` <small>${posts.length}</small>`, TT('한국어 선생님의 공부 노트. 문법 · TOPIK · 한국 생활', 'Notes from a Korean teacher on grammar, TOPIK and life in Korea')),
    `<div class="nb-lay">${nbSide(posts, 'all')}<div class="nb-main">${main}</div></div>`,
    `<script src="${QNA_JS}" defer></script>`,
  ].join('\n');

  return page({
    url, kind: 'website',
    title: k === 1 ? '블로그 | CheesePotato' : `블로그 ${k}쪽 | CheesePotato`,
    desc: clip(k === 1 ? '한국어 공부, 문법, TOPIK 준비에 관한 치즈감자 블로그입니다.' : `치즈감자 블로그 전체 글 ${k}쪽 — 한국어 공부, 문법, TOPIK 준비.`),
    body,
    jsonld: [
      crumbLd(k === 1 ? [['치즈감자', '/'], ['블로그', '/blog/']] : [['치즈감자', '/'], ['블로그', '/blog/'], [`${k}쪽`, null]]),
      ...(k === 1 && posts.length ? [{
        '@context': 'https://schema.org',
        '@type': 'Blog',
        '@id': `${SITE}/blog/`,
        name: '치즈감자 블로그',
        inLanguage: 'ko',
        publisher: { '@type': 'Organization', name: '치즈감자', url: SITE },
        blogPost: posts.map((p) => ({
          '@type': 'BlogPosting',
          '@id': `${SITE}/blog/${p.id}.html`,
          headline: p.title,
          datePublished: p.date,
          dateModified: p.updated || p.date,
          description: p.excerpt,
        })),
      }] : []),
    ],
    extraCss: BLOG_CSS + BLOG_HUB_CSS + NB_CSS,
    extraHead: `\n<link rel="alternate" type="application/rss+xml" title="치즈감자 블로그" href="${SITE}/blog/rss.xml">`,
  });
}

/* 목록 쪽 하나(카테고리 · 말 · 태그) — 첫 쪽과 같은 틀, 표에는 그 묶음의 글 전부(많아야 수십 편이라 쪽을 나누지 않는다) */
function blogListPage({ url, on, name, sub, posts, all, lang = 'ko', crumbName }) {
  const en = lang === 'en';
  const t = BLOG_UI[lang];
  const body = [
    `<nav class="crumb"><a href="/">${esc(t.site)}</a> › <a href="/blog/">${esc(t.blog)}</a> › ${esc(crumbName || name)}</nav>`,
    nbHead(esc(name), sub),
    `<div class="nb-lay">${nbSide(all, on)}<div class="nb-main"><section class="nb-box">${nbBar(en ? 'Posts' : '글', posts.length)}${nbRows(posts)}</section></div></div>`,
  ].join('\n');
  return { url, lang, body, en, t };
}

/* 갈래(태그) 쪽 — /blog/tag/<slug>.html. 주소는 그대로 두고 첫 쪽과 같은 틀로.
   그 갈래의 글이 전부 영어면 쪽도 영어로 낸다(영어 글에서 「Blog」를 눌러 온 사람이 한국어 쪽에 서지 않게). */
function blogTagPage(tag, posts, allPosts) {
  const slug = tagSlug(tag);
  const lang = posts.length && posts.every((x) => x.lang === 'en') ? 'en' : 'ko';
  const en = lang === 'en';
  const t = BLOG_UI[lang];
  const { body } = blogListPage({ url: `/blog/tag/${slug}.html`, on: tag === 'English' ? 'en' : '', name: en ? (tag === 'English' ? 'Posts in English' : tag) : `#${tag}`,
    sub: en ? `${posts.length} post${posts.length === 1 ? '' : 's'} tagged 「${esc(tag)}」 on the CheesePotato blog.` : `치즈감자 블로그에서 「${esc(tag)}」로 묶은 글 ${posts.length}편입니다.`,
    posts, all: allPosts, lang, crumbName: tag });
  return page({
    url: `/blog/tag/${slug}.html`, kind: 'website', lang,
    title: en ? `${tag} | ${t.suffix}` : `${tag} 글 | 치즈감자 블로그`,
    desc: clip(en ? `${posts.length} post${posts.length === 1 ? '' : 's'} tagged ${tag} on the CheesePotato blog — learning Korean, grammar and TOPIK.`
                  : `치즈감자 블로그에서 「${tag}」로 묶은 글 ${posts.length}편입니다.`),
    body,
    jsonld: [
      crumbLd([[t.site, '/'], [t.blog, t.hub], [tag, null]]),
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        '@id': `${SITE}/blog/tag/${slug}.html`,
        name: `치즈감자 블로그 — ${tag}`,
        inLanguage: 'ko',
        publisher: { '@type': 'Organization', name: '치즈감자', url: SITE },
        blogPost: posts.map((p) => ({
          '@type': 'BlogPosting',
          '@id': `${SITE}/blog/${p.id}.html`,
          headline: p.title,
          datePublished: p.date,
          dateModified: p.updated || p.date,
          description: p.excerpt,
        })),
      },
    ],
    extraCss: BLOG_CSS + NB_CSS,
    extraHead: `\n<link rel="alternate" type="application/rss+xml" title="치즈감자 블로그" href="${SITE}/blog/rss.xml">`,
  });
}

/* 카테고리 쪽 — /blog/cat/<slug>.html(넷 + 한국어 글 ko) */
function blogCatPage(key, all) {
  const c = BLOG_CATS.find((x) => x.slug === key);
  const posts = c ? all.filter((p) => catOfPost(p) === c) : all.filter((p) => p.lang !== 'en');
  const name = c ? c.ko : '한국어 글';
  const sub = c ? `${esc(c.ko)} 카테고리 글 ${posts.length}편 · ${esc(c.en)}` : `한국어로 쓴 글 ${posts.length}편 · Posts written in Korean`;
  const { body } = blogListPage({ url: `/blog/cat/${key}.html`, on: key, name, sub, posts, all });
  return page({
    url: `/blog/cat/${key}.html`, kind: 'website',
    title: `${name} 글 | 치즈감자 블로그`,
    desc: clip(`치즈감자 블로그 「${name}」 글 ${posts.length}편 — 한국어 공부, 문법, TOPIK 준비.`),
    body,
    jsonld: [crumbLd([['치즈감자', '/'], ['블로그', '/blog/'], [name, null]])],
    extraCss: BLOG_CSS + NB_CSS,
    extraHead: `\n<link rel="alternate" type="application/rss+xml" title="치즈감자 블로그" href="${SITE}/blog/rss.xml">`,
  });
}


/* RSS. 정적 사이트라 글이 올라온 것을 알릴 방법이 달리 없다 — 메일 주소를
   받아 두는 것도 아니니, 구독하고 싶은 사람에게 줄 수 있는 것은 이것뿐이다.
   본문을 통째로 싣는다(content:encoded). 요약만 실으면 읽는 이가 결국
   사이트로 와야 하는데, 그러라고 만든 것이 아니다. */
const rssDate = (iso) => {
  /* 09:00 +09:00 으로 잡는다. RSS 는 시각까지 요구하는데 글에는 날짜만
     적어 두므로, 한국 아침으로 고정해 두는 편이 시차로 하루가 밀리는
     것보다 낫다. */
  const d = new Date(`${iso}T09:00:00+09:00`);
  return Number.isNaN(d.getTime()) ? '' : d.toUTCString();
};
const cdata = (s) => `<![CDATA[${String(s ?? '').replaceAll(']]>', ']]&gt;')}]]>`;

function blogRss(posts) {
  const items = posts.map((p) => [
    '  <item>',
    `    <title>${esc(p.title)}</title>`,
    `    <link>${SITE}/blog/${p.id}.html</link>`,
    `    <guid isPermaLink="true">${SITE}/blog/${p.id}.html</guid>`,
    `    <pubDate>${rssDate(p.date)}</pubDate>`,
    ...(p.tags || []).map((t) => `    <category>${esc(t)}</category>`),
    `    <description>${cdata(p.excerpt)}</description>`,
    `    <content:encoded>${cdata(postHtml(p))}</content:encoded>`,
    '  </item>',
  ].join('\n')).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- 생성물 — tools/build-pages.mjs 가 blog.js 에서 굽는다. 손으로 고치지 말 것. -->
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>치즈감자 블로그</title>
  <link>${SITE}/blog/</link>
  <atom:link href="${SITE}/blog/rss.xml" rel="self" type="application/rss+xml"/>
  <description>한국어 공부, 문법, TOPIK 준비에 관한 치즈감자 블로그입니다.</description>
  <language>ko</language>
${posts.length ? `  <lastBuildDate>${rssDate(posts[0].updated || posts[0].date)}</lastBuildDate>\n` : ''}${items}
</channel>
</rss>
`;
}

/* ── sitemap ────────────────────────────────────────────────── */
/* 쪽이 마지막으로 **정말** 바뀐 날.

   구글은 changefreq 와 priority 를 안 읽는다(공식 문서에 그렇게 적혀
   있다). 반대로 lastmod 는 읽는다 — 다시 기어올 자리를 고르는 데 쓴다.
   993줄에 안 읽는 것 둘만 있고 읽는 것은 비어 있었다.

   다만 **정확할 때만 읽는다.** 처음에는 원본 파일의 git 커밋 날을 쓰려
   했는데 그게 안 됐다. tools/stamp.mjs 가 sentences.js 안의 `?v=` 를
   다시 찍으면 그 파일의 커밋 날이 오늘로 뛴다 — 표현 290쪽의 내용은 한
   글자도 안 바뀌었는데 사이트맵은 「오늘 290쪽이 바뀌었다」고 말하게 된다.
   그런 사이트맵은 구글이 lastmod 를 통째로 안 믿는 쪽으로 간다.

   그래서 **구운 쪽 자체의 바이트를 해시해서** 지난번과 다를 때만 날짜를
   올린다. 자국(`?v=`)은 이 쪽들에 안 들어가므로(정적 쪽은 CSS 를 박아
   넣는다) 자국을 다시 찍어도 해시가 안 흔들린다. 재는 것과 말하는 것이
   같아진다.

   docs/page-mod.json 이 그 기록이다. 지우면 전부 오늘로 다시 잡힌다 —
   틀린 날짜가 되는 것은 아니고, 그저 그 전을 모르게 될 뿐이다. */
const MOD_FILE = join(ROOT, 'docs/page-mod.json');
const TODAY = new Date().toISOString().slice(0, 10);
let modWas = {};
try { modWas = JSON.parse(readEn(MOD_FILE, 'utf8')); } catch { /* 처음이면 빈 채로 */ }

/* 주소를 구워 놓은 파일 자리로 되돌린다. sitemap() 이 맨 끝에 도는 덕에
   이때는 993쪽이 이미 다 쓰여 있다. */
function fileOf(loc) {
  let q = loc.replace(/^\//, '');
  if (!q) q = 'index.html';
  if (q.endsWith('/')) q += 'index.html';
  return join(ROOT, q);
}

function modOf(loc) {
  let h;
  try { h = createHash('sha1').update(readEn(fileOf(loc))).digest('hex').slice(0, 12); }
  catch { return ''; }            // 파일이 없으면 그 줄에는 안 적는다
  const was = modWas[loc];
  const day = (was && was.h === h) ? was.d : TODAY;
  modNow[loc] = { h, d: day };
  return day;
}
const modNow = {};

function sitemap(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- 생성물이다. node tools/build-pages.mjs 가 다시 쓴다.

     화면 전환은 해시(#learn 등)로 하므로 크롤러에게 index.html 은 한 쪽이다.
     그래서 표현마다 진짜 주소를 가진 정적 쪽을 뽑아 여기 건다. 없는 주소를
     적어 두면 404 만 늘어나므로, 여기 있는 것은 전부 저장소에 실재한다.

     lastmod 는 그 쪽을 구운 결과가 지난번과 달라진 날이다(docs/page-mod.json).
     원본 파일의 커밋 날이 아니다 — 자국을 다시 찍기만 해도 커밋 날이
     뛰는데, 그러면 안 바뀐 쪽까지 「오늘 바뀌었다」가 된다. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(({ loc, freq, pri }) => {
  const mod = modOf(loc);
  return `  <url>\n    <loc>${SITE}${loc}</loc>\n` +
    (mod ? `    <lastmod>${mod}</lastmod>\n` : '') +
    `    <changefreq>${freq}</changefreq>\n    <priority>${pri}</priority>\n  </url>`;
}).join('\n')}
</urlset>
`;
}

/* ── 돌린다 ─────────────────────────────────────────────────── */
/* --hubs : 목록 쪽과 문법 한 쪽(38-5)만 굽고 끝낸다(1~2초) — 모양을 고치며 볼 때. 올리기 전에는 꼭 옵션 없이 다시 돌린다 */
if (process.argv.includes('--hubs')) {
  const w = (d, h, f = 'index.html') => writeFileSync(join(d, f), h), pts = SB_CATS.flatMap((c) => c.points);
  w(OUT, hubPage(SB_CATS, pts.length)); w(OUT_CMP, compareHub(SB_CATS.filter((c) => c.points.length >= 2))); w(OUT_COURSE, courseHub(COURSES)); w(OUT_TW, twHub(TW_ITEMS)); w(OUT_TR, trHub()); w(OUT_TL, tlHub()); w(OUT_EPS, epsHub());
  w(OUT_DICT, wordHub(PAGE_HEADS)); w(OUT_VL, vocabListHub(VL_SETS.topik1)); w(OUT_VL2, vocabListHub(VL_SETS.topik2)); w(OUT_BLOG, blogHub(BLOG_POSTS));
  for (const id of ['38-5', '26-1', '32-1', '70-1']) { const c = SB_CATS.find((x) => x.points.some((p) => p.id === id)); if (!c) continue; const i = c.points.findIndex((p) => p.id === id); w(OUT, pointPage(c, c.points[i], FLAT[FLAT.indexOf(c.points[i]) - 1], FLAT[FLAT.indexOf(c.points[i]) + 1]), id + '.html'); }
  process.exit(0);
}
/* 통째로 지우고 다시 쓴다. 표현을 지웠을 때 예전 쪽이 남아 검색에 걸리면
   앱에 없는 것을 보여 주게 된다. */
for (const d of [OUT, OUT_COURSE, OUT_LESSON, OUT_TW, OUT_TR, OUT_TL, OUT_EPS, OUT_DICT, OUT_CMP, OUT_BLOG]) {
  rmSync(d, { recursive: true, force: true });
  mkdirSync(d, { recursive: true });
}

const urls = [
  { loc: '/', freq: 'weekly', pri: '1.0' },
  { loc: '/sentence/', freq: 'weekly', pri: '0.9' },
];
let n = 0;

for (const cat of SB_CATS) {
  cat.points.forEach((p, i) => {
    /* 앞뒤는 같은 갈래 안에서만 잇는다. 갈래를 넘겨 이으면 「선택을 나타낼
       때」 다음에 뜬금없이 「추측」이 와서 읽는 흐름이 끊긴다. */
    const k = FLAT.indexOf(p), html = pointPage(cat, p, FLAT[k - 1], FLAT[k + 1]);   // 갈래 끝에서도 다음 갈래로 이어진다
    writeFileSync(join(OUT, `${p.id}.html`), html);
    urls.push({ loc: `/sentence/${p.id}.html`, freq: 'monthly', pri: '0.7' });
    n++;
  });
}

writeFileSync(join(OUT, 'index.html'), hubPage(SB_CATS, n));

/* ── 갈래 비교 ─────────────────────────────────────────────── */
let nCmp = 0;
for (const cat of SB_CATS) {
  if (cat.points.length < 2) continue;   // 하나짜리는 견줄 것이 없다
  writeFileSync(join(OUT_CMP, `${cat.id}.html`), comparePage(cat));
  urls.push({ loc: `/compare/${cat.id}.html`, freq: 'monthly', pri: '0.8' });
  nCmp++;
}
writeFileSync(join(OUT_CMP, 'index.html'), compareHub(SB_CATS.filter((c) => c.points.length >= 2)));
urls.push({ loc: '/compare/', freq: 'weekly', pri: '0.9' });

/* ── 코스와 레슨 ─────────────────────────────────────────────── */
let nC = 0, nL = 0;
for (const c of COURSES) {
  writeFileSync(join(OUT_COURSE, `${c.id}.html`), coursePage(c));
  urls.push({ loc: `/course/${c.id}.html`, freq: 'monthly', pri: '0.7' });
  nC++;
  c.lessons.forEach((l, i) => {
    /* 앞뒤는 같은 코스 안에서만 잇는다. 코스를 넘겨 이으면 한글 다음에
       고급 문법이 와서 읽는 차례가 무너진다. */
    writeFileSync(join(OUT_LESSON, `${l.id}.html`),
      lessonPage(c, l, c.lessons[i - 1], c.lessons[i + 1]));
    urls.push({ loc: `/lesson/${l.id}.html`, freq: 'monthly', pri: '0.6' });
    nL++;
  });
}
writeFileSync(join(OUT_COURSE, 'index.html'), courseHub(COURSES));
urls.push({ loc: '/course/', freq: 'weekly', pri: '0.9' });

/* ── TOPIK 쓰기 ─────────────────────────────────────────────── */
let nW = 0;
for (const it of TW_ITEMS) {
  writeFileSync(join(OUT_TW, `${it.id}.html`), twPage(it));
  nW++;   // 사이트맵에는 묶음 쪽만(아래)
}
let nWG = 0;
for (const x of TW_GROUPS) x.pages.forEach((p, k) => { writeFileSync(join(ROOT, p.url), twGroupPage(x, k)); urls.push({ loc: p.url, freq: 'monthly', pri: '0.8' }); nWG++; });
writeFileSync(join(OUT_TW, 'index.html'), twHub(TW_ITEMS));
/* AI 쓰기 채점(supabase/functions/grade-writing)이 읽는 채점 기준. 서버는 브라우저가 보낸
   기준을 믿지 않고 이 파일을 직접 받아 온다. 53·54번만(51·52 는 규칙 채점). */
writeFileSync(join(OUT_TW, 'items.json'), JSON.stringify(
  TW_ITEMS.filter((x) => x.q === 53 || x.q === 54)
    .map(({ id, q, title, passage, data, tasks, cond, min, max, register, points, deduct, model, samples }) =>
      ({ id, q, title, passage, data, tasks, cond, min, max, register, points, deduct, model, samples }))));
/* 앱 쓰기 화면(twX)이 한국어가 아닌 화면에서 읽는 영어 */
writeFileSync(join(OUT_TW, 'en.json'), JSON.stringify({ title: TW_EN.title, cond: TW_COND, point: TW_EN.point, deduct: TW_EN.deduct }));
urls.push({ loc: '/topik-writing/', freq: 'weekly', pri: '0.9' });

/* ── TOPIK 읽기 ─────────────────────────────────────────────── */
let nR = 0;
const TR_ALL = [...TOPIK_READING, ...TOPIK2_READING];   // 문항 쪽 곁칸 · 앞뒤 문제(tqFrame)
const TL_ALL = [...TOPIKL_BY_EXAM.I.items, ...TOPIKL_BY_EXAM.II.items];
for (const it of TR_ALL) {
  writeFileSync(join(OUT_TR, `${it.id}.html`), trPage(it));
  nR++;   // 사이트맵에는 묶음 쪽만(아래)
}
let nRG = 0;
for (const g of TR_GROUPS) g.pages.forEach((p, k) => { writeFileSync(join(ROOT, p.url), trGroupPage(g, k)); urls.push({ loc: p.url, freq: 'monthly', pri: '0.8' }); nRG++; });
writeFileSync(join(OUT_TR, 'index.html'), trHub());
urls.push({ loc: '/topik-reading/', freq: 'weekly', pri: '0.9' });

/* ── TOPIK 듣기 ─────────────────────────────────────────────── */
let nTL = 0;
for (const it of [...TOPIKL_BY_EXAM.I.items, ...TOPIKL_BY_EXAM.II.items]) {
  writeFileSync(join(OUT_TL, `${it.id}.html`), tlPage(it));
  urls.push({ loc: `/topik-listening/${it.id}.html`, freq: 'monthly', pri: '0.7' });
  nTL++;
}
writeFileSync(join(OUT_TL, 'index.html'), tlHub());
urls.push({ loc: '/topik-listening/', freq: 'weekly', pri: '0.9' });

/* ── EPS-TOPIK ──────────────────────────────────────────────── */
let nEps = 0;
for (const it of EPS_ITEMS) {
  writeFileSync(join(OUT_EPS, `${it.id}.html`), epsPage(it));
  urls.push({ loc: `/eps-topik/${it.id}.html`, freq: 'monthly', pri: '0.7' });
  nEps++;
}
writeFileSync(join(OUT_EPS, 'index.html'), epsHub());
urls.push({ loc: '/eps-topik/', freq: 'weekly', pri: '0.9' });

/* ── 사전 ───────────────────────────────────────────────────── */
let nDict = 0;
PAGE_HEADS.forEach((entry, i) => {
  /* 파일 이름은 표제어를 그대로 쓴다(assets/audio/dict/*.mp3 와 같은
     관행) — 한글 파일 이름은 이 저장소에서 이미 잘 돌아간다. 주소(URL)
     쪽만 encodeURIComponent 를 쓴다: 사이트맵 <loc> 은 스펙상 아스키가
     아닌 글자를 퍼센트 인코딩해야 하고, 웹서버는 요청받은 인코딩된
     주소를 풀어 이 파일을 그대로 찾아낸다. */
  writeFileSync(join(OUT_DICT, `${entry.head}.html`),
    wordPage(entry, PAGE_HEADS[i - 1], PAGE_HEADS[i + 1]));
  if (!THIN_DICT.has(entry.head)) urls.push({ loc: `/dictionary/${encodeURIComponent(entry.head)}.html`, freq: 'yearly', pri: '0.5' });
  nDict++;
});
writeFileSync(join(OUT_DICT, 'index.html'), wordHub(PAGE_HEADS));
console.log(`사전 쪽 ${nDict}개 중 얇은 쪽 ${THIN_DICT.size}개는 검색 제외(noindex · 사이트맵 뺌)`);
urls.push({ loc: '/dictionary/', freq: 'monthly', pri: '0.8' });

/* ── TOPIK I · II 낱말 목록(주제별) ─────────────────────────── */
let nVl = 0;
for (const [vs, out] of [[VL_SETS.topik1, OUT_VL], [VL_SETS.topik2, OUT_VL2]]) {
  if (!vs.list.length) continue;
  mkdirSync(out, { recursive: true });
  for (const tp of VOCAB_TOPICS) {
    const list = vs.by.get(tp.id);
    if (!list?.length) continue;
    writeFileSync(join(out, `${tp.id}.html`), vocabListPage(vs, tp, list));
    urls.push({ loc: `${vs.dir}${tp.id}.html`, freq: 'monthly', pri: '0.8' });
    nVl++;
  }
  writeFileSync(join(out, 'index.html'), vocabListHub(vs));
  urls.push({ loc: vs.dir, freq: 'monthly', pri: '0.9' });
}

/* ── Korean word for … ──────────────────────────────────── */
/* 열쇠(영어 낱말)가 자료를 따라 바뀌므로, 사라진 열쇠의 쪽이 남지 않게 폴더를 새로 세운다. */
rmSync(OUT_EW, { recursive: true, force: true });
mkdirSync(OUT_EW, { recursive: true });
for (const [slug, v] of EW) {
  writeFileSync(join(OUT_EW, `${slug}.html`), engPage(slug, v));
  urls.push({ loc: `/korean-word-for/${slug}.html`, freq: 'monthly', pri: '0.6' });
}
writeFileSync(join(OUT_EW, 'index.html'), engHub());
urls.push({ loc: '/korean-word-for/', freq: 'monthly', pri: '0.8' });

/* 오늘의 단어 자료. 사이트맵에는 안 넣는다 — 쪽이 아니라 홈 화면이
   읽는 자료 파일이다(sentences.js·courses.js 와 같은 자리). */
/* 오늘의 단어(운영자 2026-10-11 「D」): 옛 사전 표제어(뜻풀이에 틀린 것이 섞임) 대신 우리 TOPIK I 낱말 1 · 2급(뜻 · 예문이 우리 것) — 만들기 도구 「오늘의 단어 카드」와 같은 풀 */
const WOTD_VOCAB = VOCAB.filter((w) => w.l <= 2 && w.e && w.x?.length && existsSync(join(ROOT, 'dictionary', `${w.h}.html`)))
  .map((w) => [w.h, w.p || '', String(w.s || w.e.split(';')[0]).trim()]);
writeFileSync(join(ROOT, 'wotd.js'),
  `/* 생성물 — tools/build-pages.mjs 가 굽는다. 손으로 고치지 말 것.\n` +
  `   홈 화면 "오늘의 단어" 카드가 읽는다(app.module.js 의 wotdNeed). */\n` +
  `export const WOTD_POOL = ${JSON.stringify(WOTD_VOCAB)};\n`);

/* ── 블로그 ─────────────────────────────────────────────────── */
/* 글이 하나도 없어도(BLOG_POSTS = []) 목록 쪽은 늘 굽는다 — 안 그러면
   나중에 글을 딱 하나 추가했을 때 목록이 아예 없어서 처음 한 번은
   손으로 더 손대야 한다. */
let nB = 0;
BLOG_POSTS.forEach((post, i) => {
  /* 배열은 최신이 앞이다. 그래서 「이전 글」(더 오래된 것)이 i + 1,
     「다음 글」(더 새것)이 i - 1 이다. 뒤집어 걸면 화살표가 시간을
     거꾸로 가리키는데, 눌러 보기 전에는 아무도 모른다. */
  const next = BLOG_POSTS[i - 1];
  const prev = BLOG_POSTS[i + 1];
  const skip = new Set([prev, next].filter(Boolean).map((p) => p.id));
  const html = blogPage(post, prev, next, relatedPosts(post, BLOG_POSTS, skip));
  writeFileSync(join(OUT_BLOG, `${post.id}.html`), html);
  urls.push({ loc: `/blog/${post.id}.html`, freq: 'yearly', pri: '0.5' });
  nB++;
});
writeFileSync(join(OUT_BLOG, 'index.html'), blogHub(BLOG_POSTS));
urls.push({ loc: '/blog/', freq: 'weekly', pri: '0.6' });
/* 전체 글 2쪽부터(/blog/page/N.html) · 카테고리 쪽(/blog/cat/<칸>.html) — 네이버식 틀(2026-11-22) */
mkdirSync(join(OUT_BLOG, 'page'), { recursive: true });
mkdirSync(join(OUT_BLOG, 'cat'), { recursive: true });
for (let k = 2; k <= Math.ceil(BLOG_POSTS.length / BLOG_PER); k++) {
  writeFileSync(join(OUT_BLOG, 'page', `${k}.html`), blogHub(BLOG_POSTS, k));
  urls.push({ loc: `/blog/page/${k}.html`, freq: 'weekly', pri: '0.3' });
}
for (const key of [...BLOG_CATS.map((c) => c.slug), 'ko']) {
  writeFileSync(join(OUT_BLOG, 'cat', `${key}.html`), blogCatPage(key, BLOG_POSTS));
  urls.push({ loc: `/blog/cat/${key}.html`, freq: 'weekly', pri: '0.5' });
}

/* 갈래 쪽. BLOG_POSTS 순서(최신이 앞)를 그대로 따라가며 갈래별로 묶으므로
   갈래 쪽 목록도 최신순으로 나온다. */
const TAG_POSTS = new Map();
for (const p of BLOG_POSTS) for (const t of (p.tags || [])) {
  if (!TAG_POSTS.has(t)) TAG_POSTS.set(t, []);
  TAG_POSTS.get(t).push(p);
}
let nBT = 0;
if (TAG_POSTS.size) mkdirSync(join(OUT_BLOG, 'tag'), { recursive: true });
for (const [tag, posts] of TAG_POSTS) {
  const slug = tagSlug(tag);
  writeFileSync(join(OUT_BLOG, 'tag', `${slug}.html`), blogTagPage(tag, posts, BLOG_POSTS));
  urls.push({ loc: `/blog/tag/${slug}.html`, freq: 'weekly', pri: '0.5' });
  nBT++;
}

/* RSS 는 sitemap 에 안 넣는다. 사람이 읽는 쪽이 아니라 구독기가 읽는
   파일이라 검색 결과에 뜰 일이 없고, 넣으면 중복된 내용으로 잡힌다. */
writeFileSync(join(OUT_BLOG, 'rss.xml'), blogRss(BLOG_POSTS));

/* ── 언어별 첫 쪽 /vi/ · /ja/ (운영자 2026-10-09 「글로벌하게 검색에 뜨려면」) ──────────────────
   사이트의 언어 바꾸기는 브라우저 안에서만 일어나서, 검색 엔진은 영어 쪽만 읽는다. 그래서 언어마다 주소가 따로 있는
   정적 쪽을 하나씩 굽는다 — 글은 화면 번역 사전(docs/i18n/<언어>.json)에서 영어 열쇠로 꺼낸다(없으면 굽기를 멈춘다 —
   반쯤 영어인 쪽을 내보내지 않는다). index.html 과 서로 hreflang 으로 가리킨다. 앱으로 가는 단추는 ?lang=<언어>. */
const LOCALES = {
  vi: { name: 'Tiếng Việt', title: 'Học tiếng Hàn miễn phí: luyện thi TOPIK I · II | CheesePotato',
    desc: 'Học tiếng Hàn miễn phí từ bảng chữ cái Hangul đến TOPIK cấp 6: 401 bài học, 290 điểm ngữ pháp, 1.370 câu luyện TOPIK (nghe · đọc · viết), từ điển và trò chơi. Không cần cài đặt.' },
  ja: { name: '日本語', title: '無料で韓国語を学ぶ. TOPIK I・II対策 | チーズポテト',
    desc: 'ハングルからTOPIK 6級まで無料で学べる韓国語学習サイト。レッスン401個、文法290項目、TOPIK練習問題2,476問（聞取り・読解・書取り）、辞書、ゲーム。インストール不要。' },
};
const HREFLANG = '\n' + [['en', '/'], ['ko', '/'], ['vi', '/vi/'], ['ja', '/ja/'], ['x-default', '/']]
  .map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${SITE}${u}">`).join('\n');
const unent = (x) => x.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function localeHome(code) {
  const L = LOCALES[code], dict = JSON.parse(readFileSync(join(ROOT, 'docs/i18n', `${code}.json`), 'utf8'));
  const miss = [];
  const tr = (en) => { if (dict[en] == null) { miss.push(en); return en; } return dict[en]; };
  const app = (h = '') => `/?lang=${code}${h}`;
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const PATHS_L = [
    ['basic', 'Potato L0–L5', 'STEP 1', 'From the basics', 'Hangul and first sentences up to upper beginner', ['Complete beginners, or you just learned Hangul', 'You want to build simple sentences']],
    ['mid', 'Potato L6 · TOPIK 3–4', 'STEP 2', 'Intermediate', 'Reasons, conditions, guesses: longer sentences', ['You can already make basic sentences', 'You want longer sentences with reasons and conditions']],
    ['adv', 'Potato L7 · TOPIK 5–6', 'STEP 3', 'Advanced', 'Written style, news and subtle expressions', ['You can hold everyday conversations', 'You want to read news and formal writing']],
    ['topik', 'Cheese TOPIK 1–6', 'TOPIK', 'TOPIK prep', 'Core words → practice by type → mock tests', ['You have an exam date', 'You need a TOPIK level for study or work']],
  ];
  const TOUR_GO = { levelTest: '&lt=1', courses: '#learn/courses', glossary: '#words', topik: '#learn/topik', games: '#games', convo: '#learn/convo', translate: '#learn/translate', class: '#learn/class' };
  const tour = [...html.matchAll(/<button class="hm-tour-t" type="button" data-go="(\w+)"><span class="hm-tour-ic" aria-hidden="true">([^<]*)<\/span><b data-en="([^"]*)">[^<]*<\/b><span data-en="([^"]*)">/g)]
    .map(([, go, ic, t, d]) => `<a class="lc-tile" href="${app(TOUR_GO[go] || '')}"><span>${ic}</span><b>${esc(tr(unent(t)))}</b><small>${esc(tr(unent(d)))}</small></a>`);
  const faq = [...html.matchAll(/<summary data-en="([^"]*)">[\s\S]*?<p data-en="([^"]*)">/g)].map(([, q, a]) => [tr(unent(q)), tr(unent(a))]);
  const strip = (x) => x.replace(/<[^>]+>/g, '');
  const h1 = tr('Anyone can learn Korean<br><em>in the right order.</em>');
  const sub = tr('From Hangul to TOPIK level 6, the lessons are already in order.<br>Start from the very first step, or take a 3-minute test and jump in where you are.');
  const body = [
    `<p class="lc-langs">${[['/', 'English'], ['/vi/', 'Tiếng Việt'], ['/ja/', '日本語']].map(([u, n]) => u === `/${code}/` ? `<b>${n}</b>` : `<a href="${u}" hreflang="${u === '/' ? 'en' : u.slice(1, 3)}">${n}</a>`).join(' · ')}</p>`,
    `<h1 class="lc-h1">${h1}</h1>`,
    `<p class="lead">${sub}</p>`,
    `<div class="lc-acts"><a class="lc-go" href="${app('&lt=1')}">${esc(tr('Find my level and start →'))}</a><a class="lc-how" href="#paths">${esc(tr('See the paths'))}</a></div>`,
    `<p class="lc-fine">${esc(tr('Free · no sign-up needed · about 3 minutes'))}</p>`,
    `<h2 id="paths">${esc(tr('Pick one path and follow it'))}</h2>`,
    `<div class="lc-paths">${PATHS_L.map(([id, badge, step, t, d, best]) => `<a class="lc-path lc-${id}" href="${app(`#learn/path/${id}`)}">` +
      `<span class="lc-top"><span class="lc-badge">${esc(tr(badge))}</span><span class="lc-step">${esc(step)}</span></span>` +
      `<b>${esc(tr(t))}</b><small>${esc(tr(d))}</small><em>${esc(tr('Best for'))}</em>` +
      `<ul>${best.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ul><span class="lc-start">${esc(tr('Start →'))}</span></a>`).join('')}</div>`,
    `<h2>TOPIK</h2>`,
    `<p>${esc(tr('Original questions · not past papers →').replace(/\s*→$/, ''))}</p>`,
    `<ul class="lc-topik"><li><a href="/${code}/topik-reading/">TOPIK · ${esc(tr('Reading'))}</a></li><li><a href="/${code}/topik-listening/">TOPIK · ${esc(tr('Listening'))}</a></li><li><a href="/${code}/topik-writing/">${esc(tr('TOPIK II · Writing'))}</a></li></ul>`,
    `<h2>${esc(tr('Everything you can do here'))}</h2>`,
    `<div class="lc-tiles">${tour.join('')}</div>`,
    `<h2>${esc(tr('Questions people ask'))}</h2>`,
    faq.map(([q, a]) => `<details class="lc-faq"><summary>${esc(q)}</summary><p>${a}</p></details>`).join('\n'),
  ].join('\n');
  if (miss.length) throw new Error(`/${code}/ 번역이 없는 글 ${miss.length}개 — ${miss.slice(0, 5).join(' | ')}`);
  const extraCss = `.lc-langs{font-size:13px;color:#78674F}.lc-langs a{color:inherit}.lc-h1{font-size:clamp(30px,6vw,46px);line-height:1.15;letter-spacing:-.03em}.lc-h1 em{font-style:normal;color:#E1682B}
.lc-acts{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 6px}.lc-go,.lc-how{display:inline-flex;align-items:center;min-height:52px;padding:12px 22px;border-radius:8px;font-weight:800;text-decoration:none}
.lc-go{background:#1B1512;color:#fff}.lc-how{background:#FDF0E2;color:#1B1512}.lc-fine{font-size:13px;color:#78674F}
.lc-paths{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.lc-path{display:flex;flex-direction:column;gap:4px;padding:0 0 14px;border:1px solid #E4DED1;border-radius:10px;background:#fff;color:#1B1512;text-decoration:none;overflow:hidden}
.lc-path>b,.lc-path>small,.lc-path>em,.lc-path>ul,.lc-start{margin:0 14px}.lc-path>b{font-size:18px;margin-top:8px}.lc-path>small{color:#4E3E31}.lc-path>em{font-style:normal;font-weight:800;font-size:12.5px;color:#C4551C;margin-top:6px}
.lc-path ul{padding-left:18px;font-size:13.5px}.lc-start{font-weight:800}.lc-top{display:flex;justify-content:space-between;padding:9px 12px}.lc-badge{padding:3px 9px;border-radius:99px;background:#1B1512;color:#fff;font-size:12px;font-weight:800}
.lc-step{padding:2px 9px;border:1.5px solid #1B1512;border-radius:8px;font-size:11.5px;font-weight:800}.lc-basic .lc-top{background:#F6E7CC}.lc-mid .lc-top{background:#FFD9B8}.lc-adv .lc-top{background:#FFB27A}.lc-topik .lc-top{background:#FFDF7A}
.lc-tiles{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.lc-tile{display:flex;flex-direction:column;gap:3px;padding:14px;border:1px solid #E4DED1;border-radius:10px;background:#fff;color:#1B1512;text-decoration:none}
.lc-tile small{color:#78674F}.lc-faq{border-top:1px solid #E4DED1;padding:10px 0}.lc-faq summary{font-weight:800;cursor:pointer}`;
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: code,
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) };
  const webLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: L.title, description: L.desc, inLanguage: code, url: `${SITE}/${code}/` };
  return page({ url: `/${code}/`, kind: 'website', lang: code, title: L.title, desc: L.desc, body, extraCss, extraHead: HREFLANG, jsonld: [webLd, faqLd] });
}
/* 언어별 TOPIK 모음 쪽 /vi/topik-writing/ … (운영자 2026-10-09 「2번 해줘」) — 유형 이름 · 문항 목록은 한국어 모음 쪽과 같은 것(시험 그대로
   한국어 + 영어), 제목 · 소개 · 얻는 것 · 단추만 그 나라 말. 글은 여기 표에 — 화면 번역 사전에 없는 검색용 문장이라서. */
const HUB_L = {
  vi: { home: 'Trang chủ', lt: 'Kiểm tra trình độ TOPIK trong 3 phút', note: 'Tên dạng câu hỏi để bằng tiếng Hàn (kèm tiếng Anh) — đúng như trong đề thi. Chọn một câu để xem đáp án và giải thích.',
    writing: { name: 'TOPIK viết', h1: (n) => `Luyện viết TOPIK II — ${n} đề (câu 51–54)`, title: (n) => `Luyện viết TOPIK II ${n} đề — câu 51·52·53·54 | CheesePotato`,
      lead: 'Đề luyện viết theo đúng dạng câu 51–54. Mỗi đề có bài mẫu, tiêu chí chấm và lỗi hay bị trừ điểm.<br><b>Không phải đề thi thật — đều là đề tự biên soạn theo đúng dạng.</b>',
      desc: (n) => `${n} đề luyện viết TOPIK II câu 51–54 kèm bài mẫu và tiêu chí chấm. Đề tự biên soạn, không phải đề thi thật.`,
      why: (n) => [[`${n} đề`, 'Đúng dạng câu 51–54'], ['AI chấm điểm', 'Chấm AI dành cho gói Pro'], ['Bài mẫu', 'Tiêu chí chấm · lỗi trừ điểm'], ['Xem đề miễn phí', 'Mở trình duyệt là luyện']], go: 'Viết ngay và được AI chấm điểm' },
    reading: { name: 'TOPIK đọc', h1: (n) => `Luyện đọc TOPIK — ${n} câu`, title: (n) => `Luyện đọc TOPIK ${n} câu — TOPIK I · II | CheesePotato`,
      lead: 'Câu luyện đọc TOPIK I · II theo từng dạng, mỗi câu có đáp án và giải thích.<br><b>Không phải đề thi thật — đều là câu tự biên soạn theo đúng dạng.</b>',
      desc: (n) => `${n} câu luyện đọc TOPIK I · II theo dạng, có đáp án và giải thích. Câu tự biên soạn, không phải đề thi thật.`,
      why: (n) => [[`${n} câu`, 'TOPIK I · II theo dạng'], ['Chấm ngay', 'Chọn xong là có đáp án · giải thích'], ['Thi thử', 'Tính giờ theo từng đề'], ['10 câu/ngày', 'Không cần đăng nhập']], go: 'Bắt đầu luyện đọc' },
    listening: { name: 'TOPIK nghe', h1: (n) => `Luyện nghe TOPIK — ${n} câu`, title: (n) => `Luyện nghe TOPIK ${n} câu — TOPIK I · II | CheesePotato`,
      lead: 'Câu luyện nghe TOPIK I · II theo từng dạng, có kịch bản, đáp án và giải thích.<br><b>Không phải đề thi thật — đều là câu tự biên soạn theo đúng dạng.</b>',
      desc: (n) => `${n} câu luyện nghe TOPIK I · II theo dạng, có kịch bản, đáp án và giải thích. Câu tự biên soạn, không phải đề thi thật.`,
      why: (n) => [[`${n} câu`, 'TOPIK I · II theo dạng'], ['Kịch bản', 'Hiện ra sau khi chọn đáp án'], ['Âm thanh', 'Vừa nghe vừa làm'], ['10 câu/ngày', 'Không cần đăng nhập']], go: 'Bắt đầu luyện nghe' } },
  ja: { home: 'ホーム', lt: 'TOPIKレベルを3分でチェック', note: '問題形式の名前は試験と同じ韓国語（英語つき）で表示しています。問題を1つ選ぶと正解と解説が見られます。',
    writing: { name: 'TOPIK 書取り', h1: (n) => `TOPIK II 書取り練習問題 ${n}問（51〜54番）`, title: (n) => `TOPIK II 書取り練習問題${n}問 — 51・52・53・54番 | チーズポテト`,
      lead: '51〜54番の形式で実際に書いて練習する問題です。各問題に模範解答・採点ポイント・よくある減点の理由があります。<br><b>過去問ではなく、同じ形式で新しく作ったオリジナル問題です。</b>',
      desc: (n) => `TOPIK II 書取り51〜54番の練習問題${n}問。模範解答と採点基準つき。過去問ではないオリジナル問題です。`,
      why: (n) => [[`${n}問`, '51〜54番の形式どおり'], ['AI採点', 'AI採点はProで利用'], ['模範解答', '採点ポイント・減点理由'], ['問題は無料', 'ブラウザですぐ練習']], go: '書いてすぐAI採点' },
    reading: { name: 'TOPIK 読解', h1: (n) => `TOPIK 読解練習問題 ${n}問`, title: (n) => `TOPIK 読解練習問題${n}問 — TOPIK I・II | チーズポテト`,
      lead: 'TOPIK I・IIの読解を形式別に練習できます。各問題に正解と解説があります。<br><b>過去問ではなく、同じ形式で新しく作ったオリジナル問題です。</b>',
      desc: (n) => `TOPIK I・II 読解の形式別練習問題${n}問。正解と解説つき。過去問ではないオリジナル問題です。`,
      why: (n) => [[`${n}問`, 'TOPIK I・II 形式別'], ['すぐ採点', '選ぶと正解・解説'], ['模試', '時間を計って回ごとに'], ['1日10問', 'ログインなしで']], go: '読解練習をはじめる' },
    listening: { name: 'TOPIK 聞取り', h1: (n) => `TOPIK 聞取り練習問題 ${n}問`, title: (n) => `TOPIK 聞取り練習問題${n}問 — TOPIK I・II | チーズポテト`,
      lead: 'TOPIK I・IIの聞取りを形式別に練習できます。台本・正解・解説つき。<br><b>過去問ではなく、同じ形式で新しく作ったオリジナル問題です。</b>',
      desc: (n) => `TOPIK I・II 聞取りの形式別練習問題${n}問。台本・正解・解説つき。過去問ではないオリジナル問題です。`,
      why: (n) => [[`${n}問`, 'TOPIK I・II 形式別'], ['台本', '答えを選んだあとに表示'], ['音声', '聞きながらすぐ解く'], ['1日10問', 'ログインなしで']], go: '聞取り練習をはじめる' } },
};
/* 영어 모음 쪽 /en/topik-writing/ … (운영자 2026-10-11 「TOPIK 쪽 노출 더 늘리자」) — Search Console: 「topik 쓰기 연습 문제」 같은 TOPIK 검색은 클릭률이 17~26% 인데 노출이 아주 적다.
   세계에서 TOPIK 을 찾는 사람 대부분이 영어로 찾는다 — 한국어 모음 쪽만 있던 자리에 영어 제목 · 소개를 둔다(문항 목록은 같은 것). */
HUB_L.en = { home: 'Home', lt: 'Find my TOPIK level in 3 minutes', note: 'Question type names are shown in Korean (with English), exactly as on the exam. Pick a question to see the answer and explanation.',
  writing: { name: 'TOPIK Writing', h1: (n) => `TOPIK II Writing Practice — ${n} Questions (Q51–54) with Model Answers`, title: (n) => `TOPIK II Writing Practice: ${n} Questions (51–54) with Model Answers | CheesePotato`,
    lead: 'Practice questions in the exact format of TOPIK II writing questions 51–54 — notice blanks, explanatory-text blanks, describing data, and the essay. Every question has a model answer, scoring points and the common reasons points are lost.<br><b>Original questions, not past papers — written to match the real format.</b>',
    desc: (n) => `${n} TOPIK II writing practice questions for Q51–54, each with a model answer, scoring criteria and common point deductions. Original questions, not past papers. Free.`,
    why: (n) => [[`${n} questions`, 'Q51–54, exact format'], ['AI scoring', 'AI scoring is a Pro feature', '/pricing.html?utm_source=hub&amp;utm_content=ai-scoring'], ['Model answers', 'Scoring points · common mistakes'], ['Browse free', 'Practise right in your browser']], go: 'Write one and get an AI score' },
  reading: { name: 'TOPIK Reading', h1: (n) => `TOPIK Reading Practice — ${n} Questions (TOPIK I & II)`, title: (n) => `TOPIK Reading Practice: ${n} Questions with Answers (TOPIK I & II) | CheesePotato`,
    lead: 'TOPIK I and II reading questions by type, each with the answer and an explanation. A wrong answer tells you why right away.<br><b>Original questions, not past papers — written to match the real format.</b>',
    desc: (n) => `${n} TOPIK I and II reading practice questions by type, with answers and explanations. Original questions, not past papers. Free.`,
    why: (n) => [[`${n} questions`, 'TOPIK I & II by type'], ['Instant check', 'Pick an answer → explanation'], ['Mock exams', 'Timed, round by round'], ['10 a day', 'No sign-up needed']], go: 'Start reading practice' },
  listening: { name: 'TOPIK Listening', h1: (n) => `TOPIK Listening Practice — ${n} Questions with Transcripts`, title: (n) => `TOPIK Listening Practice: ${n} Questions with Transcripts (TOPIK I & II) | CheesePotato`,
    lead: 'TOPIK I and II listening questions by type, with transcripts, answers and explanations.<br><b>Original questions, not past papers — written to match the real format.</b>',
    desc: (n) => `${n} TOPIK I and II listening practice questions by type, with transcripts, answers and explanations. Original questions, not past papers. Free.`,
    why: (n) => [[`${n} questions`, 'TOPIK I & II by type'], ['Transcripts', 'Shown after you answer'], ['Audio', 'Listen and answer on the spot'], ['10 a day', 'No sign-up needed']], go: 'Start listening practice' } };
const HUB_KIND = { writing: '/topik-writing/', reading: '/topik-reading/', listening: '/topik-listening/' };
function hubHreflang(url) {
  return '\n' + [['ko', url], ['en', `/en${url}`], ['vi', `/vi${url}`], ['ja', `/ja${url}`], ['x-default', `/en${url}`]]
    .map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${SITE}${u}">`).join('\n');
}
function localeHub(code, kind) {
  const L = HUB_L[code], K = L[kind], url = `/${code}${HUB_KIND[kind]}`;
  const homeUrl = code === 'en' ? '/' : `/${code}/`;   // 영어 첫 쪽은 /
  const n = kind === 'writing' ? TW_ITEMS.length : kind === 'reading' ? TOPIK_READING.length + TOPIK2_READING.length : TOPIKL_BY_EXAM.I.items.length + TOPIKL_BY_EXAM.II.items.length;
  const sections = kind === 'writing' ? twSections(TW_ITEMS, code) : kind === 'reading' ? trSections() : tlSections();
  const appGo = kind === 'writing' ? '#learn/topik/II/writing' : kind === 'reading' ? '#learn/topik/I/reading' : '#learn/topik/I/listening';
  const body = [
    `<nav class="crumb"><a href="${homeUrl}">${esc(L.home)}</a> › ${esc(K.name)}</nav>`,
    `<h1>${esc(K.h1(n))}</h1>`,
    `<p class="lead">${K.lead}</p>`,
    hubWhy(K.why(n)),
    `<div class="ctas"><a class="cta" href="/?lang=${code}&utm_source=hub${appGo}">${esc(K.go)}</a><a class="cta alt" href="/?lang=${code}&lt=1&utm_source=hub">${esc(L.lt)}</a></div>`,   // 한국어 모음 쪽 hubCtas 와 같은 모양
    `<p class="hub-note">${esc(L.note)}</p>`,
    sections,
  ].join('\n');
  /* 화면 틀 A(웹 정리 2, 2026-12-15): 가운데 720(글 시작선 300) → 80, 제목 30 → 44 / 36 / 30, 큰 단추 둘 → 44 · 둘째는 깃허브식. 설명 · 목록 글은 720 까지 */
  const extraCss = FRAME_WIDE + FRAME_H1('h1') + '.lead,.hub-note{max-width:720px}' +
    `.ctas{max-width:720px}.ctas .cta{${FRAME_BTN};padding:10px 18px;font-size:15.5px}.cta.alt{${FRAME_BTN2}}.cta.alt:hover{background:rgba(var(--ink-rgb),.1)}`;
  return page({ url, kind: 'website', lang: code, title: K.title(n), desc: clip(K.desc(n)), body, extraCss, extraHead: hubHreflang(HUB_KIND[kind]),
    jsonld: [crumbLd([[L.home, homeUrl], [K.name, url]])] });
}
for (const code of Object.keys(HUB_L)) {
  mkdirSync(join(ROOT, code), { recursive: true });
  for (const kind of Object.keys(HUB_KIND)) {
    mkdirSync(join(ROOT, code, HUB_KIND[kind].slice(1)), { recursive: true });
    writeFileSync(join(ROOT, code, HUB_KIND[kind].slice(1), 'index.html'), localeHub(code, kind));
    urls.push({ loc: `/${code}${HUB_KIND[kind]}`, freq: 'weekly', pri: code === 'en' ? '0.9' : '0.8' });
  }
  if (LOCALES[code]) {   // 언어별 첫 쪽은 번역 사전이 있는 언어만(영어 모음 쪽 /en/ 에는 첫 쪽이 없다 — 영어 첫 쪽은 /)
    writeFileSync(join(ROOT, code, 'index.html'), localeHome(code));
    urls.push({ loc: `/${code}/`, freq: 'weekly', pri: '0.9' });
  }
}

// privacy.html 은 noindex(운영자 2026-10-12) — 사이트맵에 두면 구글이 모순으로 본다
urls.push({ loc: '/teacher.html', freq: 'monthly', pri: '0.5' });
// 손으로 쓴 쪽 — 소개 · 무료 도구(2026-10-10 운영자 「트래픽 A · 소개 쪽」)
urls.push({ loc: '/about.html', freq: 'monthly', pri: '0.5' });
urls.push({ loc: '/korean-name/', freq: 'monthly', pri: '0.7' });
urls.push({ loc: '/korean-age/', freq: 'monthly', pri: '0.7' });
urls.push({ loc: '/korean-zodiac/', freq: 'monthly', pri: '0.7' });
urls.push({ loc: '/korean-proverb/', freq: 'monthly', pri: '0.7' });
urls.push({ loc: '/my-korean-name/', freq: 'monthly', pri: '0.7' });
urls.push({ loc: '/korean-birthday/', freq: 'monthly', pri: '0.7' });
urls.push({ loc: '/exam-room/', freq: 'monthly', pri: '0.7' });   // 3D 시험장(2026-11-08)
urls.push({ loc: '/ox/', freq: 'monthly', pri: '0.7' });   // 햄스터 OX 퀴즈(2026-11-09)
urls.push({ loc: '/korean-word-today/', freq: 'daily', pri: '0.6' });
urls.push({ loc: '/hangul-worksheet/', freq: 'monthly', pri: '0.7' });
urls.push({ loc: '/numbers-worksheet/', freq: 'monthly', pri: '0.7' });
urls.push({ loc: '/worksheets/', freq: 'weekly', pri: '0.8' });   // 학습지 모음(tools/build-worksheets.mjs)
for (const f of wsDir(join(ROOT, 'docs/worksheets'))) if (f.endsWith('.json') && !f.startsWith('_')) urls.push({ loc: `/${f.replace(/\.json$/, '')}-worksheet/`, freq: 'monthly', pri: '0.7' });   // 수사 학습지(운영자 2026-10-14)
urls.push({ loc: '/worksheet/', freq: 'monthly', pri: '0.8' });
for (const id of WS_IDS) urls.push({ loc: `/worksheet/${id}.html`, freq: 'monthly', pri: '0.6' });
urls.push({ loc: '/topik-vocabulary-list/', freq: 'monthly', pri: '0.8' });
urls.push({ loc: '/topik-grammar-list/', freq: 'monthly', pri: '0.8' });
urls.push({ loc: '/for-teachers.html', freq: 'monthly', pri: '0.6' });
urls.push({ loc: '/my/eps-topik/', freq: 'monthly', pri: '0.6' });   // 미얀마어 EPS(운영자 2026-10-10 「열어줘」)
for (const loc of ['/pricing.html', '/terms.html', '/refund.html']) urls.push({ loc, freq: 'yearly', pri: '0.3' });
/* 사이트맵을 갈래마다 따로 쓴다. 한 파일(7,500여 개)이면 Search Console 이
   「색인 안 됨」을 갈래별로 못 나눠 보여 준다 — 사전이 문제인지 블로그가 문제인지
   모른다. sitemap.xml 은 이 파일들을 가리키는 목록(sitemapindex)이 된다 —
   Search Console 에 이미 낸 주소 그대로라 다시 낼 것이 없다.
   각 파일을 Search Console 사이트맵 화면에서 눌러 보면 그 갈래의 색인 수가 나온다. */
const SITEMAP_GROUPS = [
  ['dictionary', (loc) => /^\/(dictionary|topik1-words|topik2-words|korean-word-for)\//.test(loc)],
  ['topik',      (loc) => /^\/(topik-(reading|writing|listening)|eps-topik)\//.test(loc)],
  ['learn',      (loc) => /^\/(sentence|compare|course|lesson|worksheet)\//.test(loc)],
  ['blog',       (loc) => loc.startsWith('/blog/')],
  ['main',       () => true],                 // 첫 쪽 · 여행 · 약관 등 나머지
];
const smFiles = [];
{
  const left = [...urls];
  for (const [name, test] of SITEMAP_GROUPS) {
    const mine = left.filter((u) => test(u.loc));
    if (!mine.length) continue;
    for (const u of mine) left.splice(left.indexOf(u), 1);
    const file = `sitemap-${name}.xml`;
    writeFileSync(join(ROOT, file), sitemap(mine));
    const mods = mine.map((u) => modOf(u.loc)).filter(Boolean).sort();
    smFiles.push({ file, n: mine.length, mod: mods[mods.length - 1] });
  }
}
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<!-- 생성물이다. node tools/build-pages.mjs 가 다시 쓴다. 갈래별 사이트맵의 목록. -->
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${smFiles.map((f) => `  <sitemap>\n    <loc>${SITE}/${f.file}</loc>\n${f.mod ? `    <lastmod>${f.mod}</lastmod>\n` : ''}  </sitemap>`).join('\n')}
</sitemapindex>
`);
/* sitemap() 이 돌면서 쪽마다 해시를 다시 쟀다. 그 기록을 남긴다 —
   다음 번에 이것과 견줘 안 바뀐 쪽은 날짜를 그대로 둔다. */
writeFileSync(MOD_FILE, JSON.stringify(modNow, null, 0) + '\n');

console.log(`표현 ${n}쪽 + 목록 1쪽 → sentence/`);
console.log(`갈래 비교 ${nCmp}쪽 + 목록 1쪽 → compare/`);
console.log(`코스 ${nC}쪽 + 목록 1쪽 → course/`);
console.log(`레슨 ${nL}쪽 → lesson/`);
console.log(`TOPIK 쓰기 묶음 ${nWG}쪽 + 한 문제 ${nW}쪽 + 목록 1쪽 → topik-writing/`);
console.log(`TOPIK 읽기 묶음 ${nRG}쪽 · 한 문제 ${nR}쪽 + 목록 1쪽 → topik-reading/`);
console.log(`TOPIK 듣기 ${nTL}쪽 + 목록 1쪽 → topik-listening/`);
console.log(`EPS-TOPIK ${nEps}쪽 + 목록 1쪽 → eps-topik/`);
console.log(`사전 ${nDict}쪽 + 목록 1쪽 → dictionary/ (보강 쪽 TOPIK I ${VOCAB.length} · TOPIK II ${VOCAB2.length}) · TOPIK I · II 낱말 목록 ${nVl}쪽 + 목록 2쪽 → topik1-words/ · topik2-words/ · 영어로 찾기 ${EW.size}쪽 → korean-word-for/, 오늘의 단어 자료 ${DICT_HEADS.length}개 → wotd.js`);
console.log(`블로그 ${nB}쪽 + 목록 1쪽 + 갈래 ${nBT}쪽 + rss.xml → blog/`);
console.log(`sitemap.xml 에 주소 ${urls.length}개 — ${smFiles.map((f) => `${f.file} ${f.n}`).join(' · ')}.`);

if (twMiss.size) console.warn(`⚠ 쓰기 문항 영어가 없는 글 ${twMiss.size}개(docs/i18n/writing-en.json) — ${[...twMiss].slice(0, 2).join(' / ')}`);

/* 첫 화면 책 코너(블로그 최신 글 카드) — blog.js 가 바뀌면 같이 */
await import('./build-home-books.mjs');

/* 첫 화면 검색 칸의 색인도 같은 자료에서 — 자료가 바뀌면 여기서 같이 새로 만든다 */
await import('./build-search.mjs');

/* TOPIK 낱말 내려받기(CSV · Anki) 쪽 — 따로 도구로 둔다 */
await import('./build-downloads.mjs');

/* 앱(cheesepotatoapp)이 읽는 코스 · 레슨 JSON — 자료가 바뀌면 같이 새로 만든다(2026-10-12) */
await import('./build-app-data.mjs');
