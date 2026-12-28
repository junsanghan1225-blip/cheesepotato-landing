/* 사이트 공통 메뉴줄(운영자 2026-11-21 「1번 메뉴줄부터」 — docs/plans/web-frame.md §1-1).
   만든 쪽(사전 · 문법 · 쓰기 · 블로그 …) · 상점 · 책 · 학습지 · 약관 쪽이 모두 이 한 곳의 머리글을 쓴다.
   전에는 세 가지였다: 첫 화면(앱) · 만든 쪽(TOPIK · 단어 · 무료로 배우기) · page.css 쪽(로고만 — 책 쪽에서 갈 곳이 없었다).
   첫 화면(index.html site-hd)은 앱 단추(검색 · 로그인 · 어두운 모드 · 언어)가 있어 따로 둔다(운영자 2026-10-11 머리줄 정리).
   · 폭: 안쪽 1120 + 좌우 40(폰 20) — 넓은 쪽 본문과 같은 선
   · 폰(≤600): 로고 · 「무료로 배우기」 · 메뉴(<details> — 인라인 스크립트 없이 열리고 닫힌다, CSP)
   · 색은 그 쪽의 변수(--bg · --ink · --ink-2/--ink2 · --line)를 읽고, 없으면 같은 값으로. 어두운 모드도 그 변수를 따라간다 */

/* 말은 사람이 고른 대로(site-hd.js 가 <html data-ui> 에 적음) — 두 말을 다 넣고 하나만 보인다. 스크립트가 없으면 쪽의 말(<html lang>)로 */
export const T = (ko, en) => (ko === en ? ko : `<span class="l-ko">${ko}</span><span class="l-en">${en}</span>`);
const L = { topik: ['TOPIK', 'TOPIK'], words: ['단어', 'Words'], books: ['책', 'Books'], sheets: ['학습지', 'Worksheets'] };
const LINKS = [['topik', '/#learn/topik'], ['words', '/#words'], ['books', '/shop/'], ['sheets', '/worksheets/']];

/* ☰ 큰 메뉴 — 첫 화면 ☰(index.html #sideNav)의 다섯 칸과 같은 차례 · 같은 이름(운영자 2026-11-22 「상점에 들어가면 사이드바가 사라진다」 · 「3번도 넣어줘」).
   만든 쪽에서는 앱 스크립트가 없어 단추 대신 첫 화면 주소(/#…)로 건다 — 누르면 첫 화면이 그 화면을 연다.
   첫 화면 메뉴를 바꾸면 여기도 같이 바꾼다. [칸 이름, 주소, [[아래 이름, 주소] …], 칸 열쇠(밑줄)] */
const MENU = [
  [['오늘 공부', "Today's study"], '/#home', [
    [['내 코스', 'My course (by level)'], '/#learn/mine'],
    [['레벨테스트 결과', 'Level test results'], '/#learn/report'],
    [['오답 노트', 'My mistakes'], '/#learn/wrong'],
    [['내 반 · 숙제', 'My class · homework'], '/#learn/class'],
    [['구독 · Pro', 'Subscription · Pro'], '/#pro'],
  ], ''],
  [['한국어 배우기', 'Learn Korean'], '/#learn/path', [
    [['코스 전체', 'All courses'], '/#learn/courses'],
    [['문법', 'Grammar'], '/#learn/sentence'],
    [['회화 연습', 'Practice a conversation'], '/#learn/convo'],
  ], ''],
  [['TOPIK', 'TOPIK'], '/#learn/topik', [
    [['듣기', 'Listening'], '/#learn/topik/listening'],
    [['읽기', 'Reading'], '/#learn/topik/reading'],
    [['쓰기 · AI 채점', 'Writing · AI scoring'], '/#learn/topik/II/writing'],
    [['TOPIK 시험장', 'TOPIK exam room'], '/exam-room/'],
    [['OX 퀴즈', 'OX quiz'], '/ox/'],
    [['EPS-TOPIK', 'EPS-TOPIK (work in Korea)'], '/#learn/eps'],
  ], 'topik'],
  [['단어', 'Words'], '/#words', [
    [['게임', 'Games'], '/#games'],
    [['단어 감자', 'Word potatoes'], '/#blocks'],
    [['오늘의 감자들', 'Potato Wordle'], '/#potdle'],
  ], 'words'],
  [['책', 'Books'], '/shop/', [
    [['학습지', 'Worksheets'], '/worksheets/'],
    [['블로그', 'Blog'], '/blog/'],
    [['앱 다운로드', 'Get the app'], 'https://play.google.com/store/apps/details?id=com.cheesepotato.app'],
  ], 'books'],
];

/** active: 'topik' | 'words' | 'books' | 'sheets' | '' — 지금 쪽이 속한 칸(밑줄) */
export function siteHeader({ lang = 'ko', active = '' } = {}) {
  const a = (k, href) => `<a href="${href}"${k === active ? ' aria-current="page"' : ''}>${T(...L[k])}</a>`;
  const nav = LINKS.map(([k, h]) => a(k, h)).join('');
  const nm = (p) => T(...p);
  const cols = MENU.map(([h, href, subs, k]) => `<div class="sh-col"><a class="sh-h" href="${href}"${k && (k === active || (k === 'books' && active === 'sheets')) ? ' aria-current="page"' : ''}>${nm(h)}</a>` +
    subs.map(([s, u]) => `<a href="${u}">${nm(s)}</a>`).join('') + `</div>`).join('');
  /* 단추 차례 · 크기는 첫 화면 머리띠와 똑같이(운영자 2026-12-28 「대표 페이지가 통일성이 없고」): 검색 · 로그인(검정) · 달 · 말 · ☰.
     로그인 · 검색은 앱 화면 주소로 건다. 앱 다운로드는 ☰ 안으로 */
  return `<script src="/site-hd.js"></script><header class="sh" data-d="${lang === 'ko' ? 'ko' : 'en'}"><div class="sh-in">` +
    `<a class="sh-brand" href="/" aria-label="치즈감자 · CheesePotato"><img src="/logo-256.png" alt="" width="28" height="28"><span>치즈감자</span></a>` +
    `<nav class="sh-nav" aria-label="메뉴 · Menu">${nav}</nav>` +
    `<a class="sh-ic" href="/#search" aria-label="검색 · Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><span>${T('검색', 'Search')}</span></a>` +
    `<a class="sh-go" href="/#account"><span class="sh-out">${T('로그인', 'Log in')}</span><span class="sh-inn">${T('내 계정', 'Account')}</span></a>` +
    `<button class="sh-b sh-tb" type="button" aria-label="어두운 모드 · Dark mode"><svg class="sh-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="sh-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg></button>` +
    `<button class="sh-b sh-lb" type="button" aria-label="한국어 ↔ English">${T('KO', 'EN')}</button>` +
    `<details class="sh-menu"><summary aria-label="메뉴 · Menu"><i></i><i></i></summary><nav class="sh-pan" aria-label="메뉴 · Menu">${cols}</nav></details>` +
    `</div></header>`;
}

const FF = '"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
const INK = 'var(--ink,#1B1512)', INK2 = 'var(--ink-2,var(--ink2,#4E3E31))', LINE = 'var(--line,rgba(27,21,18,.11))', BG = 'var(--bg,#F2EEE4)';
export const SITE_HEADER_CSS =
  `.sh{position:sticky;top:0;z-index:30;background:${BG};border-bottom:1px solid ${LINE};font-family:${FF}}` +
  `.sh-in{box-sizing:border-box;max-width:1200px;height:64px;margin:0 auto;padding:0 40px;display:flex;align-items:center;gap:6px}` +
  `.sh a{text-decoration:none}` +
  `.sh-brand{display:flex;align-items:center;gap:9px;margin-right:auto;color:${INK};font-size:16px;font-weight:800;letter-spacing:-.02em}` +
  `.sh-brand img{width:28px;height:28px;border-radius:7px}` +
  `.sh-nav{display:flex;gap:2px}.sh-nav a{display:block;padding:8px 12px;border-radius:5px;color:${INK2};font-size:15px;font-weight:600;line-height:1.2}` +
  `.sh-nav a:hover{color:${INK};background:${LINE}}.sh-nav a[aria-current]{color:${INK};box-shadow:inset 0 -2px 0 ${INK};border-radius:0}` +
  `.sh-ic,.sh-go,.sh-b,.sh-menu summary{box-sizing:border-box;height:44px;display:flex;align-items:center;justify-content:center;white-space:nowrap}` +
  `.sh-ic{gap:6px;padding:0 12px;border-radius:5px;color:${INK2};font-size:14px;font-weight:500}.sh-ic:hover{color:${INK};background:${LINE}}` +
  `.sh svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.sh-nav{margin-right:6px}` +
  `.sh-go{padding:0 16px;border-radius:8px;background:${INK};color:${BG};font-size:14px;font-weight:700}.sh-go:hover{opacity:.9}` +
  `.sh-b{min-width:46px;padding:0 12px;border:1px solid ${LINE};border-radius:5px;background:none;color:${INK2};font:700 12px/1 ${FF};cursor:pointer}.sh-b:hover{color:${INK};border-color:${INK}}` +
  `.sh-inn,[data-in] .sh-out,.sh-sun,[data-dark="1"] .sh-moon{display:none}[data-in] .sh-inn{display:inline}[data-dark="1"] .sh-sun{display:block}` +
  `span.l-ko,span.l-en{font:inherit!important;color:inherit!important;letter-spacing:inherit!important;padding:0!important;margin:0!important;border:0!important;background:none!important;min-width:0!important}` +   // 「.칸 span{…}」 같은 규칙이 두 말 칸에 걸리지 않게
  `[data-ui=ko] .l-en,[data-ui=en] .l-ko,html[lang=en]:not([data-ui]) .l-ko,html:not([lang=en]):not([data-ui]) .l-en{display:none!important}` +
  /* ☰ 은 PC · 폰 모두 — 열면 머리글 아래로 다섯 칸(PC 다섯 줄 · 폰 두 줄) */
  `.sh-in{position:relative;gap:8px}` +
  `.sh-menu summary{list-style:none;cursor:pointer;width:44px;flex-direction:column;gap:6px;border:1px solid ${LINE};border-radius:5px}` +
  `.sh-menu summary::-webkit-details-marker{display:none}.sh-menu summary i{display:block;width:18px;height:2px;background:${INK};border-radius:1px}` +
  `.sh-menu[open] summary{border-color:${INK}}` +
  /* 열린 메뉴 뒤 쪽을 흐리게 덮는다 — 뒤의 상자(할인 알림 등) 테두리가 메뉴 밑으로 비쳐 상자가 겹쳐 보였다(운영자 2026-11-22).
     덮개는 summary 의 ::before 라 누르면 메뉴가 닫힌다(스크립트 없이 바깥 누르기 = 닫기) */
  `.sh-menu[open]>summary::before{content:'';position:fixed;left:0;right:0;top:64px;bottom:0;background:rgba(27,21,18,.28);cursor:default}` +
  `.sh-pan{z-index:1;position:absolute;left:40px;right:40px;top:58px;display:grid;grid-template-columns:repeat(5,1fr);gap:0 22px;padding:18px 22px 20px;background:${BG};border:1px solid ${INK};border-radius:8px;max-height:calc(100vh - 80px);overflow:auto;box-sizing:border-box}` +
  `.sh-col{display:flex;flex-direction:column;min-width:0}` +
  `.sh-pan a{padding:6px 0;color:${INK2};font-size:14.5px;font-weight:500;line-height:1.35}.sh-pan a:hover{color:${INK};text-decoration:underline;text-underline-offset:3px}` +
  `.sh-pan .sh-h{color:${INK};font-size:15.5px;font-weight:700;padding:0 0 8px;margin-bottom:4px;border-bottom:1px solid ${LINE}}.sh-pan a[aria-current]{text-decoration:underline;text-underline-offset:4px}` +
  `@media(max-width:900px){.sh-in{height:56px;padding:0 16px}.sh-brand span{display:none}.sh-menu[open]>summary::before{top:56px}.sh-ic span,.sh-nav{display:none}.sh-ic{padding:0 11px}.sh-go{padding:0 13px;font-size:13.5px}.sh-pan{left:20px;right:20px;grid-template-columns:repeat(3,1fr);gap:18px 18px}}` +
  `@media(max-width:600px){` +
  `.sh-pan{left:12px;right:12px;top:52px;grid-template-columns:1fr 1fr;padding:16px 16px 18px;max-height:calc(100vh - 66px)}.sh-pan a{padding:7px 0}}` +
  `@media print{.sh{display:none}}`;

/** 머리글 + 스타일 한 번에(쪽 몸통 맨 앞에 넣는 용) */
export const siteHeaderBlock = (o) => `<style>${SITE_HEADER_CSS}</style>\n${siteHeader(o)}`;

/** 주소로 칸 고르기 — 만드는 도구마다 같은 규칙 */
export const activeOf = (url = '') => /^\/(topik-(writing|reading|listening)|en\/topik|eps-topik|topik-grammar)/.test(url) ? 'topik'
  : /^\/(dictionary|topik[12]-words|korean-word-for|topik-vocabulary-list)/.test(url) ? 'words'
  : /^\/shop\//.test(url) ? 'books' : /worksheet/.test(url) ? 'sheets' : '';
