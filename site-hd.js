/* 만든 쪽(책 · 학습지 · 사전 …) 메뉴줄의 언어 · 어두운 모드 — 앱(app.js)과 같은 열쇠(localStorage lang · theme)를 쓴다.
   전에는 쪽마다 말이 박혀 있어 메뉴를 누를 때마다 한국어 ↔ 영어가 바뀌었다(운영자 2026-12-28). 메뉴줄 바로 앞에서 먼저 돌아 깜박이지 않는다. */
(() => {
  const H = document.documentElement, get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const mq = matchMedia('(prefers-color-scheme: dark)'), dark = () => { const t = get('theme'); return t === 'dark' || (t !== 'light' && mq.matches); };
  const lang = () => { const l = (get('lang') || navigator.language || '').slice(0, 2).toLowerCase() === 'ko' ? 'ko' : 'en'; H.setAttribute('data-ui', l);
    document.querySelectorAll('[data-ph-en]').forEach((i) => { i.dataset.phKo ??= i.placeholder; i.placeholder = l === 'ko' ? i.dataset.phKo : i.dataset.phEn; }); };   // 찾기 칸 안내 글
  /* 만든 쪽 색은 기기 설정(prefers-color-scheme)만 본다 — 사람이 고른 값이 있으면 그 조건을 늘 참 · 늘 거짓으로 바꿔 끼운다 */
  const was = new Map();
  const walk = (rules) => { for (const r of rules) {
    if (r.media && /prefers-color-scheme/.test(was.get(r) || r.media.mediaText)) {
      if (!was.has(r)) was.set(r, r.media.mediaText);
      const t = get('theme'), src = was.get(r);
      r.media.mediaText = t === 'dark' || t === 'light' ? src.replace(/\(prefers-color-scheme:\s*(dark|light)\)/g, (m, v) => (v === t ? '(min-width: 0px)' : '(max-width: 0px)')) : src;
    }
    if (r.cssRules) walk(r.cssRules);
  } };
  const theme = () => { H.setAttribute('data-dark', dark() ? '1' : '0'); for (const s of document.styleSheets) { try { walk(s.cssRules); } catch (e) { /* 다른 곳의 CSS */ } } };
  /* 로그인해 있으면 「내 계정」 — Supabase 가 남긴 로그인 기록이 있는지만 본다 */
  try { if (Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k))) H.setAttribute('data-in', '1'); } catch (e) {}
  lang(); theme();
  document.addEventListener('DOMContentLoaded', () => { lang(); theme(); });
  mq.addEventListener('change', theme);
  addEventListener('pageshow', () => { lang(); theme(); });   // 뒤로 가기로 돌아왔을 때도 지금 고른 말로
  document.addEventListener('click', (e) => {
    if (e.target.closest('.sh-lb')) { set('lang', H.getAttribute('data-ui') === 'ko' ? 'en' : 'ko'); lang(); }
    else if (e.target.closest('.sh-tb')) { set('theme', dark() ? 'light' : 'dark'); theme(); }
  });
})();
