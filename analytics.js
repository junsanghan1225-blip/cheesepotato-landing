/* 치즈감자 — 방문 기록 (Microsoft Clarity)

   화면 녹화와 방문 수를 같이 본다. 유럽 방문자는 동의를 받은 뒤에만 기억 쿠키를 쓴다(아래 동의 줄).

   **왜 defer 인가** — 이 스크립트가 불러오는 건 남의 서버에서 온다.
   먼저 돌게 두면 그쪽이 느린 날 우리 화면이 같이 늦게 뜬다. defer 로
   두면 사이트가 다 그려진 뒤에 붙으므로 학습자가 기다리는 시간이
   늘지 않는다. clarity.ms 가 통째로 죽어도 화면은 멀쩡하다.

   **개인 정보** — Clarity 는 화면을 녹화한다. 그래서 학습자가 친 글과
   저장해 둔 단어가 그대로 찍힐 수 있다. index.html 의 clarity-mask 로
   그런 자리를 가려 둔다(모양은 남고 글자만 별표가 된다 — 어디를
   눌렀는지는 보이되 무엇을 썼는지는 안 보인다). */

  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "y2rlymno2u");

/* 유럽 방문자 쿠키 동의 줄(2026-10-10, 운영자 「쿠키 동의 줄을 띄우자」).
   Clarity 는 유럽(EEA · 영국 · 스위스) 방문자에게 동의 신호가 없으면 기억 쿠키를 쓰지 않는다 —
   그래서 한 사람이 쪽마다 새 사람으로 잡혔다(Clarity 10/8~10/10, 독일 1명 → 46번).
   나라는 서버 없이 시간대(Europe/…)로 어림한다. 고른 것은 이 기기에만(cp_consent y · n), 밖으로 안 나간다.
   앱 안(WebView)에서는 띄우지 않는다 — 아래 탭을 가리므로. 유럽 밖은 지금까지처럼 그대로. */
(function () {
  function grant(ok) {
    try {
      var v = ok ? 'granted' : 'denied';
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: v });
      if (ok) window.clarity('consent'); // 옛 방식 — 새 방식을 모르는 버전 대비
    } catch (e) {}
  }
  /* 가입 직후 동의 화면(app.module.js consentAsk)이 고른 것을 여기로 넘긴다 — 쿠키 띠와 같은 칸(cp_consent)에 적고 Clarity 에 알린다.
     유럽 밖이어도 「안 돼요」를 골랐으면 그 기기에서는 따른다. */
  window.cpConsentSet = function (ok) {
    try { localStorage.setItem('cp_consent', ok ? 'y' : 'n'); } catch (e) {}
    grant(ok);
  };
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  if (!/^Europe\//.test(tz) || /CheesePotatoApp/.test(navigator.userAgent)) {
    try { if (localStorage.getItem('cp_consent') === 'n') grant(false); } catch (e) {}
    return;
  }
  var saved = null;
  try { saved = localStorage.getItem('cp_consent'); } catch (e) {}
  if (saved === 'y' || saved === 'n') { grant(saved === 'y'); return; }

  function show() {
    // 쪽의 말(문항 쪽은 lang=ko)이 아니라 방문자 브라우저의 말로 — 유럽 방문자는 대개 한국어를 못 읽는다.
    var ko = /^ko/i.test(navigator.language || '');
    var bar = document.createElement('div');
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', ko ? '쿠키 동의' : 'Cookie consent');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;' +
      'background:#2A1E12;color:#FFF6E0;border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.3);' +
      'font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;flex-wrap:wrap;gap:10px;align-items:center';
    var p = document.createElement('div');
    p.style.cssText = 'flex:1 1 260px';
    p.textContent = ko
      ? '어느 화면이 불편한지 보고 고치려고 Microsoft Clarity 쿠키를 써도 될까요? 입력한 글은 기록하지 않아요. '
      : 'May we use Microsoft Clarity cookies to see which screens are hard to use, so we can fix them? What you type is never recorded. ';
    var a = document.createElement('a');
    a.href = '/privacy.html';
    a.textContent = ko ? '개인정보처리방침' : 'Privacy policy';
    a.style.cssText = 'color:#FFD36B;text-decoration:underline';
    p.appendChild(a);
    function btn(label, ok, main) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'border:0;border-radius:999px;padding:9px 16px;font:600 14px system-ui,sans-serif;cursor:pointer;' +
        (main ? 'background:#FFC24D;color:#2A1E12' : 'background:transparent;color:#FFF6E0;border:1px solid rgba(255,246,224,.4)');
      b.addEventListener('click', function () {
        try { localStorage.setItem('cp_consent', ok ? 'y' : 'n'); } catch (e) {}
        grant(ok);
        bar.remove();
      });
      return b;
    }
    bar.appendChild(p);
    bar.appendChild(btn(ko ? '거절' : 'No thanks', false, false));
    bar.appendChild(btn(ko ? '괜찮아요' : 'OK', true, true));
    document.body.appendChild(bar);
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();

(function () {
  /* 이 사이트는 주소의 # 뒤만 바뀌는 한 장짜리다. 그래서 그냥 두면
     한 번 들어온 사람이 배우기·숫자·게임을 다 돌아다녀도 방문 하나로만
     남는다. 「몇 명 왔나」는 알 수 있어도 「무엇을 보러 왔나」는 못 본다.
     # 이 바뀔 때마다 어느 화면인지 딱지를 달아 둔다 — Clarity 에서
     그 딱지로 녹화를 걸러 볼 수 있다. */
  var NAME = {
    '': '홈', 'download': '내려받기', 'learn': '배우기', 'num': '숫자',
    'games': '놀이', 'lesson': '레슨', 'quiz': '단어 시험', 'test': '발음 시험',
    'wordbook': '내 단어장', 'library': '자료마당', 'dash': '내 정보',
    'auth': '로그인', 'words': '단어',
  };
  /* 문법·블로그·사전 같은 만들어 둔 쪽(tools/build-pages.mjs)에서도 이 파일이 돈다.
     거기엔 # 이 없으니 주소의 첫 칸으로 딱지를 단다 — 「검색으로 온 사람이 어느 갈래
     쪽에서 들어왔나」를 Clarity 에서 걸러 보려고. */
  var PAGE = {
    'sentence': '문법쪽', 'blog': '블로그쪽', 'dictionary': '사전쪽', 'course': '코스쪽',
    'lesson': '레슨쪽', 'compare': '비교쪽', 'topik-reading': 'TOPIK쪽',
    'topik-writing': 'TOPIK쪽', 'topik-listening': 'TOPIK쪽', 'eps-topik': 'EPS쪽',
  };
  var seg = location.pathname.replace(/^\/+/, '').split('/')[0];
  if (seg && seg !== 'index.html') {
    try { window.clarity && window.clarity('set', '화면', Object.prototype.hasOwnProperty.call(PAGE, seg) ? PAGE[seg] : '기타쪽'); } catch (e) {}
    return;
  }
  function mark() {
    var h = (location.hash || '').replace(/^#/, '').split('?')[0];
    /* 모르는 해시는 그대로 흘리지 않는다 — 남이 주소에 아무 말이나 넣어
       보낼 수 있고, 그게 대시보드 딱지 목록을 어지럽힌다. */
    var name = Object.prototype.hasOwnProperty.call(NAME, h) ? NAME[h] : '기타';
    try { window.clarity && window.clarity('set', '화면', name); } catch (e) {}
  }
  window.addEventListener('hashchange', mark);
  mark();
})();

/* 다시 오는가 — 쓸모를 재는 가장 정직한 숫자다. 마지막으로 온 날만
   이 기기에 적어 두고(밖으로는 안 나간다), 「첫 방문 / 재방문」과
   몇 날 만에 왔는지를 딱지로 단다. 저장소가 막힌 브라우저면 그냥 넘어간다. */
(function () {
  try {
    var KEY = 'cp_last_visit', today = new Date().toISOString().slice(0, 10);
    var last = localStorage.getItem(KEY);
    var gap = last ? Math.round((Date.parse(today) - Date.parse(last)) / 864e5) : null;
    var kind = last === null ? '첫방문' : gap === 0 ? '같은날' : '재방문';
    var bucket = gap === null ? '-' : gap <= 1 ? '1일' : gap <= 7 ? '1주' : gap <= 30 ? '1달' : '1달+';
    if (window.clarity) {
      window.clarity('set', '방문', kind);
      window.clarity('set', '지난방문', bucket);
      if (kind === '재방문') window.clarity('event', '재방문');
    }
    localStorage.setItem(KEY, today);
  } catch (e) {}
})();

/* 밖으로 나가는 단추 세기 — data-ev 를 단 링크를 누르면 Clarity 이벤트 · GTM 이벤트를 남긴다(2026-10-03).
   수업 신청(Preply) · WhatsApp 처럼 「사이트가 돈으로 이어지는 곳」이 몇 번 눌렸는지 보려고.
   teacher.html 처럼 app.module.js 가 없는 쪽에서도 돌아야 해서 여기 둔다. 링크는 그대로 열린다. */
(function () {
  var EN = { '수업신청클릭': 'lesson_booking_click', '왓츠앱클릭': 'whatsapp_click', '선생님쪽열기': 'teacher_page_click', '앱다운로드클릭': 'app_download_click', '시험장열기': 'exam_room_open', 'OX퀴즈열기': 'ox_quiz_open' };
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[data-ev]') : null;
    if (!a) return;
    var name = a.getAttribute('data-ev'), from = a.getAttribute('data-ev-from') || location.pathname;
    try { if (window.clarity) { window.clarity('event', name); window.clarity('set', '수업단추자리', from); } } catch (e) {}
    try { if (EN[name]) (window.dataLayer = window.dataLayer || []).push({ event: EN[name], cp_event: name, cp_from: from }); } catch (e) {}
  }, true);
})();

/* GA4 로 직접 보내기(운영자 2026-11-16 「GTM 을 거치지 않고」) — GTM 의 GA4 이벤트 태그는 이벤트 이름만 넘기고
   book_id · cp_q · cp_el 같은 매개변수는 넘기지 않아서, GA4 맞춤 측정기준을 등록해도 값이 「(비어 있음)」이었다.
   매개변수가 필요한 이벤트만 dataLayer 의 { event: … } 대신 gtag('event', …) 명령으로 보낸다:
   GTM 이 띄운 구글 태그와 아래에서 띄우는 구글 태그가 같은 dataLayer 의 gtag 명령을 읽어 매개변수째 보낸다.
   { event: … } 로 넣지 않으므로 GTM 맞춤 이벤트 트리거는 안 걸린다 → 두 번 세지지 않는다.
   config 는 send_page_view: false — 쪽 보기는 지금처럼 GTM 이 한 번만 센다. */
(function () {
  var ID = 'G-4KF487RTZT';
  window.dataLayer = window.dataLayer || [];
  var gtag = function () { window.dataLayer.push(arguments); };
  var ready = false;
  window.cpGa = function (name, params) {
    try {
      if (!ready) {
        ready = true;
        gtag('js', new Date()); gtag('config', ID, { send_page_view: false });
        var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
        (document.head || document.documentElement).appendChild(s);
      }
      gtag('event', name, Object.assign({ send_to: ID }, params || {}));
    } catch (e) {}
  };
})();

/* 정적 쪽 행동 이벤트(운영자 2026-10-31 「이벤트 많이 남겨서 분석할 부분을 더 만들자」).
   dataLayer 로 흘린다(GTM 의 맞춤 이벤트 트리거가 받음) + Clarity 에도 이름만. 링크는 그대로 열린다.
   book_click   — /shop/ 책 쪽으로 가는 링크(어느 쪽 · 어느 상자에서: from = utm_content)
   buy_click    — Polar 결제 링크 · sample_click — 샘플 PDF · outbound_click — 우리 사이트 밖으로 나가는 링크(예스24 · 아마존 · 쓰레드 …)
   scroll_depth — 25 · 50 · 75 · 100% (쓰기 모음 · 책 · 블로그 · 학습지 쪽에서만) · engaged_time — 30 · 60 · 120초 머문 사람(탭이 보일 때만 센다) */
(function () {
  var DIRECT = { book_click: 1, buy_click: 1, sample_click: 1 };   // GA4 표에서 book_id 로 나눠 보는 것만 직접
  var dl = function (ev, extra) {
    try { if (DIRECT[ev]) window.cpGa(ev, extra); else (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: ev }, extra)); } catch (e) {}
    try { window.clarity && window.clarity('event', ev); } catch (e) {}
  };
  var path = location.pathname, bookOf = function (p) { var m = /^\/shop\/([^/]+)\//.exec(p || ''); return m && m[1] !== 'thanks' ? m[1] : ''; };
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return; }
    if (u.origin === location.origin) {
      if (/sample\.pdf$/.test(u.pathname)) dl('sample_click', { book_id: (/\/books\/([^/]+)\//.exec(u.pathname) || [])[1] || bookOf(path), page: path });
      else if (bookOf(u.pathname) && u.pathname !== path) dl('book_click', { book_id: bookOf(u.pathname), from: u.searchParams.get('utm_content') || '', page: path });
      return;
    }
    if (/polar\.sh$/.test(u.hostname)) dl('buy_click', { book_id: bookOf(path) || a.getAttribute('data-ev-from') || path, page: path, host: u.hostname });   // /shop/ 목록의 묶음 · Pro 링크는 책 쪽이 아니라 book_id 가 비었다
    else dl('outbound_click', { host: u.hostname.replace(/^www\./, ''), page: path });
  }, true);
  /* 오래 읽는 쪽만 — 깊이 · 머문 시간 */
  if (!/^\/(topik-writing|shop|blog|worksheet|[^/]+-worksheet)(\/|$)/.test(path)) return;
  var seen = {}, kind = path.split('/')[1] || 'home';
  window.addEventListener('scroll', function () {
    var h = document.documentElement, p = Math.round((h.scrollTop + innerHeight) / Math.max(h.scrollHeight, 1) * 100);
    [25, 50, 75, 100].forEach(function (t) { if (p >= t - 1 && !seen[t]) { seen[t] = 1; dl('scroll_depth', { percent: t, page: path, kind: kind }); } });
  }, { passive: true });
  var secs = 0;
  setInterval(function () {
    if (document.hidden) return;
    secs += 5;
    if (secs === 30 || secs === 60 || secs === 120) dl('engaged_time', { seconds: secs, page: path, kind: kind });
  }, 5000);
})();

/* 데드클릭 기록(운영자 2026-11-10 「데드클릭 잡으면 바로 수정 · 1%까지」) — Clarity 는 「몇 번」만 알려 주고 「어느 요소」는 안 알려 준다.
   눌렀는데 0.7초 안에 화면(DOM) · 주소 · 스크롤이 하나도 안 바뀌면 그 요소를 dead_click 으로 남긴다:
   cp_el = 태그 · id · 클래스 두 개 | 글 앞 24자, cp_page = 쪽(해시 첫 두 토막까지), cp_kind = text(글 · 상자) / button(단추인데 반응 없음).
   링크 · 입력칸 · 캔버스(3D) · 동영상은 뺀다. 한 방문에 8개까지만. Clarity 에도 딱지(deadclick)로 달아 녹화를 걸러 볼 수 있다.
   GA4 에서 보려면 맞춤 측정기준 cp_el · cp_page 를 등록해야 한다(docs/todo.md). */
(function () {
  if (!window.MutationObserver) return;
  var SKIP = 'a[href],input,select,textarea,label,summary,canvas,video,audio,iframe,[contenteditable],[data-nodead],[data-say]';   // data-say: 듣기 단추는 소리만 나고 화면은 안 바뀌어 헛 데드클릭으로 잡혔다(wd-intro-say 6건)
  var BTN = 'button,[role="button"],[role="tab"],[onclick]';
  var n = 0;
  var desc = function (t) {
    var c = typeof t.className === 'string' ? t.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    var tx = (t.innerText || t.alt || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    return (t.tagName || '').toLowerCase() + (t.id ? '#' + t.id : '') + (c ? '.' + c : '') + (tx ? '|' + tx : '');
  };
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (n >= 8 || !t || !t.closest || t.closest(SKIP)) return;
    var changed = false, h0 = location.href, y0 = window.scrollY;
    var mo = new MutationObserver(function () { changed = true; });
    try { mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } catch (e) { return; }
    setTimeout(function () {
      mo.disconnect();
      if (changed || location.href !== h0 || Math.abs(window.scrollY - y0) > 2 || document.hidden) return;
      try { if (String(window.getSelection && window.getSelection()).length) return; } catch (e) {}   // 글을 긁어 고른 것은 데드클릭이 아니다
      n++;
      var b = t.closest(BTN), el = desc(b || t), page = location.pathname + location.hash.split('/').slice(0, 2).join('/');
      try { window.cpGa('dead_click', { cp_el: el, cp_page: page, cp_kind: b ? 'button' : 'text' }); } catch (e) {}
      try { if (window.clarity) { window.clarity('event', 'dead_click'); window.clarity('set', 'deadclick', el); } } catch (e) {}
    }, 700);
  }, true);
})();

/* JS 오류 모으기(2026-12-18 품질 점검 「사용자 브라우저 JS 오류가 안 모인다」) — 잡히지 않은 오류(window error)와
   잡히지 않은 약속 거절(unhandledrejection)을 GA4 이벤트 js_error 로 바로 보낸다(cpGa).
   cp_msg = 메시지 앞 100자(메일 · 긴 숫자 · 토큰 · 따옴표 안 글자는 지움 — 입력 글자가 메시지에 섞일 수 있다),
   cp_src = 우리 파일 경로:줄, cp_page = 쪽(해시는 첫 두 토막, 「=」 가 든 해시는 로그인 토큰일 수 있어 뺌), cp_kind = error / promise.
   거르는 것: 다른 주소의 파일(확장 프로그램 · 광고 · GTM · Clarity 등 외부 스크립트), 「Script error.」(외부 파일이라 내용이 가려진 것),
   망 끊김(Failed to fetch 등 — 오류가 아니라 연결 문제), 그림 · 파일 못 받음. 같은 오류는 한 쪽에서 한 번만, 한 방문에 5개까지.
   매일 보고(tools/analytics-daily.mjs)에 「JS 오류 상위 5」로 나온다 — GA4 맞춤 측정기준 cp_msg · cp_src 를 등록해야 보인다(docs/todo.md). */
(function () {
  var seen = {}, n = 0, ORIGIN = location.origin;
  var NET = /Failed to fetch|NetworkError|Load failed|network error|AbortError|aborted|ERR_|timeout|Importing a module script failed|ChunkLoadError/i;
  var FOREIGN = /extension:\/\/|chrome-extension|moz-extension|safari-(web-)?extension|webkit-masked-url|googletagmanager|clarity\.ms|google-analytics|gtag\/js/i;
  var clean = function (m) {
    return String(m || '').replace(/\s+/g, ' ').trim()
      .replace(/eyJ[\w-]{6,}(\.[\w-]+){0,2}/g, '<token>')
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '<email>')
      .replace(/(["'`“‘「])[^"'`”’」]{1,200}(["'`”’」])/g, '"…"')
      .replace(/\d{4,}/g, '#').slice(0, 100);
  };
  var ours = function (src) {   // 우리 주소의 파일이면 경로, 아니면 null. 빈 값(인라인 · eval)은 ''
    if (!src) return '';
    try { var u = new URL(src, location.href); return u.origin === ORIGIN ? u.pathname : null; } catch (e) { return null; }
  };
  var send = function (kind, msg, src, line) {
    try {
      if (n >= 5 || !msg || /^Script error\.?$/i.test(msg) || NET.test(msg) || FOREIGN.test(String(src) + ' ' + msg)) return;
      var file = ours(src);
      if (file === null) return;
      var m = clean(msg), key = m + '|' + file + ':' + (line || 0), page = location.pathname, h = location.hash;
      if (h && h.indexOf('=') < 0) page += h.split('/').slice(0, 2).join('/').slice(0, 40);
      var sk = 'cp_jserr:' + page + '|' + key;
      if (seen[key]) return;
      seen[key] = 1;
      try { if (sessionStorage.getItem(sk)) return; sessionStorage.setItem(sk, '1'); } catch (e) {}
      n++;
      window.cpGa && window.cpGa('js_error', { cp_msg: m, cp_src: (file + ':' + (line || 0)).slice(-100), cp_page: page.slice(0, 100), cp_kind: kind });
      try { if (window.clarity) window.clarity('event', 'js_error'); } catch (e) {}
    } catch (e) {}
  };
  window.addEventListener('error', function (ev) {
    if (ev.target && ev.target !== window) return;   // 그림 · 파일 못 받음(자원 오류)은 뺀다
    send('error', ev.message || (ev.error && ev.error.message), ev.filename, ev.lineno);
  });
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev.reason, msg = r && r.message ? (r.name && r.name !== 'Error' ? r.name + ': ' : '') + r.message : String(r);
    /* 약속 거절에는 파일 · 줄이 따로 없다 — 쌓인 호출(stack) 중 우리 주소의 첫 줄을 쓴다. stack 이 있는데 우리 것이 하나도 없으면 외부 것 */
    var st = (r && r.stack) || '', src = '', line = 0;
    if (st) {
      var re = /(https?:\/\/[^\s)]+?):(\d+):\d+/g, mm, found = false;
      while ((mm = re.exec(st))) { if (ours(mm[1])) { src = mm[1]; line = +mm[2]; found = true; break; } }
      if (!found && /https?:\/\//.test(st)) return;
    }
    send('promise', msg, src, line);
  });
})();
