/* 사이트 공통 메뉴줄(운영자 2026-11-21 「1번 메뉴줄부터」 — docs/plans/web-frame.md §1-1).
   만든 쪽(사전 · 문법 · 쓰기 · 블로그 …) · 상점 · 책 · 학습지 · 약관 쪽이 모두 이 한 곳의 머리글을 쓴다.
   전에는 세 가지였다: 첫 화면(앱) · 만든 쪽(TOPIK · 단어 · 무료로 배우기) · page.css 쪽(로고만 — 책 쪽에서 갈 곳이 없었다).
   첫 화면(index.html site-hd)은 앱 단추(검색 · 로그인 · 어두운 모드 · 언어)가 있어 따로 둔다(운영자 2026-10-11 머리줄 정리).
   · 폭: 안쪽 1120 + 좌우 40(폰 20) — 넓은 쪽 본문과 같은 선
   · 폰(≤600): 로고 · 「무료로 배우기」 · 메뉴(<details> — 인라인 스크립트 없이 열리고 닫힌다, CSP)
   · 색은 그 쪽의 변수(--bg · --ink · --ink-2/--ink2 · --line)를 읽고, 없으면 같은 값으로. 어두운 모드도 그 변수를 따라간다 */

const L = {
  ko: { topik: 'TOPIK', words: '단어', books: '책', sheets: '학습지', go: '무료로 배우기', menu: '메뉴', home: '치즈감자 첫 화면', search: '검색', login: '로그인', dl: '다운로드' },
  en: { topik: 'TOPIK', words: 'Words', books: 'Books', sheets: 'Worksheets', go: 'Start free', menu: 'Menu', home: 'CheesePotato home', search: 'Search', login: 'Sign in', dl: 'Download' },
};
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
  ], 'books'],
];

/** active: 'topik' | 'words' | 'books' | 'sheets' | '' — 지금 쪽이 속한 칸(밑줄) */
export function siteHeader({ lang = 'ko', active = '' } = {}) {
  const ko = lang === 'ko';
  const t = L[ko ? 'ko' : 'en'];
  const a = (k, href) => `<a href="${href}"${k === active ? ' aria-current="page"' : ''}>${t[k]}</a>`;
  const nav = LINKS.map(([k, h]) => a(k, h)).join('');
  const nm = (p) => p[ko ? 0 : 1];
  const cols = MENU.map(([h, href, subs, k]) => `<div class="sh-col"><a class="sh-h" href="${href}"${k && (k === active || (k === 'books' && active === 'sheets')) ? ' aria-current="page"' : ''}>${nm(h)}</a>` +
    subs.map(([s, u]) => `<a href="${u}">${nm(s)}</a>`).join('') + `</div>`).join('');
  return `<header class="sh"><div class="sh-in">` +
    `<a class="sh-brand" href="/" aria-label="${t.home}"><img src="/logo-256.png" alt="" width="28" height="28"><span>치즈감자</span></a>` +
    `<nav class="sh-nav" aria-label="${t.menu}">${nav}</nav>` +
    /* 오른쪽 단추는 첫 화면 머리띠와 같은 차례(운영자 2026-12-18 「맨 위 메뉴 맞추기」): 검색 · 로그인 · 다운로드 · ☰.
       만든 쪽에는 앱 스크립트가 없어 첫 화면 주소로 건다 — /#search 는 검색 줄을, /#account 는 로그인 화면을 연다(app.js cpStart) */
    `<a class="sh-ic" href="/#search" aria-label="${t.search}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><span>${t.search}</span></a>` +
    `<a class="sh-ic" href="/#account" aria-label="${t.login}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></svg><span>${t.login}</span></a>` +
    `<a class="sh-go" href="https://play.google.com/store/apps/details?id=com.cheesepotato.app" target="_blank" rel="noopener noreferrer" data-ev="앱다운로드클릭" data-ev-from="만든쪽머리줄">${t.dl}</a>` +
    `<details class="sh-menu"><summary aria-label="${t.menu}"><i></i><i></i><i></i></summary><nav class="sh-pan" aria-label="${t.menu}">${cols}</nav></details>` +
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
  `.sh-go{margin-left:10px;padding:9px 14px;border-radius:8px;background:${INK};color:${BG};font-size:14.5px;font-weight:700;line-height:1.2;white-space:nowrap}` +
  `.sh-ic{display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:5px;color:${INK2};font-size:15px;font-weight:600;line-height:1.2}.sh-ic:hover{color:${INK};background:${LINE}}` +
  `.sh-ic svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}.sh-nav{margin-right:6px}` +
  /* ☰ 은 PC · 폰 모두 — 열면 머리글 아래로 다섯 칸(PC 다섯 줄 · 폰 두 줄) */
  `.sh-in{position:relative}.sh-menu{margin-left:8px}` +
  `.sh-menu summary{list-style:none;cursor:pointer;width:40px;height:40px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;border:1px solid ${LINE};border-radius:8px}` +
  `.sh-menu summary::-webkit-details-marker{display:none}.sh-menu summary i{display:block;width:16px;height:2px;background:${INK};border-radius:1px}` +
  `.sh-menu[open] summary{border-color:${INK}}` +
  /* 열린 메뉴 뒤 쪽을 흐리게 덮는다 — 뒤의 상자(할인 알림 등) 테두리가 메뉴 밑으로 비쳐 상자가 겹쳐 보였다(운영자 2026-11-22).
     덮개는 summary 의 ::before 라 누르면 메뉴가 닫힌다(스크립트 없이 바깥 누르기 = 닫기) */
  `.sh-menu[open]>summary::before{content:'';position:fixed;left:0;right:0;top:64px;bottom:0;background:rgba(27,21,18,.28);cursor:default}` +
  `.sh-pan{z-index:1;position:absolute;left:40px;right:40px;top:58px;display:grid;grid-template-columns:repeat(5,1fr);gap:0 22px;padding:18px 22px 20px;background:${BG};border:1px solid ${INK};border-radius:8px;max-height:calc(100vh - 80px);overflow:auto;box-sizing:border-box}` +
  `.sh-col{display:flex;flex-direction:column;min-width:0}` +
  `.sh-pan a{padding:6px 0;color:${INK2};font-size:14.5px;font-weight:500;line-height:1.35}.sh-pan a:hover{color:${INK};text-decoration:underline;text-underline-offset:3px}` +
  `.sh-pan .sh-h{color:${INK};font-size:15.5px;font-weight:700;padding:0 0 8px;margin-bottom:4px;border-bottom:1px solid ${LINE}}.sh-pan a[aria-current]{text-decoration:underline;text-underline-offset:4px}` +
  `@media(max-width:900px){.sh-ic span{display:none}.sh-pan{left:20px;right:20px;grid-template-columns:repeat(3,1fr);gap:18px 18px}}` +
  `@media(max-width:600px){.sh-in{height:56px;padding:0 20px}.sh-menu[open]>summary::before{top:56px}.sh-nav{display:none}.sh-go{display:none}.sh-ic{padding:8px}.sh-ic span{display:none}` +
  `.sh-pan{left:12px;right:12px;top:52px;grid-template-columns:1fr 1fr;padding:16px 16px 18px;max-height:calc(100vh - 66px)}.sh-pan a{padding:7px 0}}` +
  `@media print{.sh{display:none}}`;

/** 머리글 + 스타일 한 번에(쪽 몸통 맨 앞에 넣는 용) */
export const siteHeaderBlock = (o) => `<style>${SITE_HEADER_CSS}</style>\n${siteHeader(o)}`;

/** 주소로 칸 고르기 — 만드는 도구마다 같은 규칙 */
export const activeOf = (url = '') => /^\/(topik-(writing|reading|listening)|en\/topik|eps-topik|topik-grammar)/.test(url) ? 'topik'
  : /^\/(dictionary|topik[12]-words|korean-word-for|topik-vocabulary-list)/.test(url) ? 'words'
  : /^\/shop\//.test(url) ? 'books' : /worksheet/.test(url) ? 'sheets' : '';
