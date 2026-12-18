/* 레슨 키트 쪽(/lesson-kit/<id>/)의 손잡이 — tools/build-lesson-kit.mjs 가 만든 쪽이 부른다. CSP 때문에 인라인 스크립트 대신 이 파일.
   ① 키트 쪽: 「숙제지 인쇄」 같은 단추를 누르면 그 자료(.lk-doc)만 인쇄한다. 머리의 날짜 칸(.lk-date)에는 인쇄하는 날 날짜가 찍힌다.
   ② 수업 화면(body.lk-slides): ← → 넘기기, 스페이스 · 엔터로 정답 하나씩, A 모두 보기, F 전체 화면, 숫자로 그 장으로. 화면을 누르면 다음 정답(없으면 다음 장). */
(function () {
  /* 날짜 칸 — 인쇄할 때마다 그날 날짜(보는 사람 기준)를 찍는다(운영자 2026-12-14 「날짜는 자동으로 · 인쇄할 때마다」) */
  function stampDate() {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    const t = d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate());
    document.querySelectorAll('.lk-date').forEach((e) => { e.textContent = t; });
  }
  stampDate();
  window.addEventListener('beforeprint', stampDate);
  document.querySelectorAll('[data-print]').forEach((b) => b.addEventListener('click', () => {
    const want = b.getAttribute('data-print');
    document.querySelectorAll('.lk-doc').forEach((d) => d.classList.toggle('on', d.getAttribute('data-doc') === want));
    /* PDF 파일 이름 = 제목 — 인쇄하는 동안만 「치즈감자_레슨키트_38-5_숙제지」(운영자 2026-12-18 「파일 이름도 깔끔하게」) */
    const id = (location.pathname.match(/lesson-kit\/([^/]+)/) || [])[1] || '';
    const what = b.textContent.split('·')[0].replace(/인쇄|PDF|print/gi, '').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim();
    keepTitle = document.title;
    document.title = ['치즈감자', '레슨키트', id, what].filter(Boolean).join('_');
    window.print();
  }));
  let keepTitle = null;
  window.addEventListener('afterprint', () => {
    document.querySelectorAll('.lk-doc.on').forEach((d) => d.classList.remove('on'));
    if (keepTitle != null) { document.title = keepTitle; keepTitle = null; }
  });

  if (!document.body.classList.contains('lk-slides')) return;
  const sl = [...document.querySelectorAll('.sl')];
  let cur = 0;
  const hidden = () => [...sl[cur].querySelectorAll('.ans:not(.show), .ok-opt:not(.show)')];
  function go(n) {
    cur = Math.max(0, Math.min(sl.length - 1, n));
    sl.forEach((s, i) => s.classList.toggle('on', i === cur));
    try { history.replaceState(null, '', '#' + (cur + 1)); } catch (e) { /* 미리보기 등 */ }
  }
  function reveal(all) {
    const h = hidden();
    if (!h.length) return false;
    (all ? h : h.slice(0, 1)).forEach((e) => e.classList.add('show'));
    return true;
  }
  const fs = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') go(cur + 1);
    else if (k === 'ArrowLeft' || k === 'PageUp') go(cur - 1);
    else if (k === ' ' || k === 'Enter') { if (!reveal(false)) go(cur + 1); }
    else if (k === 'a' || k === 'A') reveal(true);
    else if (k === 'f' || k === 'F') fs();
    else if (/^[1-9]$/.test(k)) go(+k - 1);
    else if (k === 'Home') go(0);
    else if (k === 'End') go(sl.length - 1);
    else return;
    e.preventDefault();
  });
  document.querySelector('.ls').addEventListener('click', () => { if (!reveal(false)) go(cur + 1); });
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(cur + +b.getAttribute('data-go'))));
  document.querySelectorAll('[data-fs]').forEach((b) => b.addEventListener('click', fs));
  const start = parseInt(location.hash.slice(1), 10);
  if (start > 0) go(start - 1);
})();
