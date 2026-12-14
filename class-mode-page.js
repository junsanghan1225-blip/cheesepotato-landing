/* 정적 쪽(문법 학습지 worksheet/<id>.html 등)의 「수업 모드」 — 쪽 안의 덱(<script type="application/json" id="cmDeck">)을 읽어
   class-mode.js 로 연다(운영자 2026-12-14 「문법 학습지 쪽에도 수업 모드」). 단추(#wsClass)를 누르거나 주소 끝 ?class · #class 면 바로.
   class-mode.js · .css 주소(자국 포함)는 이 스크립트 태그의 data-cm-js · data-cm-css 가 준다(tools/build-worksheets.mjs 가 찍는다). */
(function () {
  const me = document.currentScript;
  const JS = me?.dataset.cmJs || '/class-mode.js', CSS = me?.dataset.cmCss || '/class-mode.css';
  /* 정적 쪽은 한국어 · 영어를 같이 적는다 — 단추 글도 둘 다 */
  const t = (ko, en) => (ko === en ? ko : `${ko} · ${en}`);
  /* 소리 — 브라우저 내장 읽기(정적 쪽에는 녹음 파일 찾기가 없다) */
  const say = (text) => {
    try {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.rate = 0.85;
      speechSynthesis.speak(u);
    } catch (e) { /* 못 읽어도 화면은 돈다 */ }
  };
  let mod = null;
  async function open() {
    const el = document.getElementById('cmDeck');
    if (!el) return;
    let deck;
    try { deck = JSON.parse(el.textContent); } catch (e) { return; }
    mod = mod || await import(JS);
    mod.cmStyle(CSS);
    deck.t = t; deck.say = say;
    /* 주소에 #class 를 붙여 둔다 — 새로 고침 · 즐겨찾기해도 수업 모드로. 나가면 뗀다 */
    if (location.hash !== '#class') history.replaceState(history.state, '', location.pathname + location.search + '#class');
    deck.onClose = () => history.replaceState(history.state, '', location.pathname + location.search.replace(/([?&])class(=[^&]*)?(&|$)/, '$1').replace(/[?&]$/, ''));
    mod.cmOpen(deck);
  }
  function init() {
    document.getElementById('wsClass')?.addEventListener('click', open);
    if (location.hash === '#class' || /(^|[?&])class(=|&|$)/.test(location.search)) open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
