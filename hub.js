/* 목록 쪽 부품(hub.css)의 움직임 둘 — ① 한 문제 풀어 보기(.hk-try) ② 카드 찾기 · 급 고르기(.hk-find + [data-s]). 스크립트가 없으면 다 보인다 */
(function () {
  var two = function (k, e) { return '<span class="l-ko">' + k + '</span><span class="l-en">' + e + '</span>'; };
  var esc = function (s) { return String(s || '').replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
  document.querySelectorAll('.hk-try').forEach(function (box) {
    var d = box.querySelector('script'); if (!d) return;
    var L = JSON.parse(d.textContent), i = 0;
    var body = box.querySelector('.hk-try-b'), no = box.querySelector('.hk-try-n');
    function draw() {
      var x = L[i]; no.textContent = (i + 1) + ' / ' + L.length;
      body.innerHTML = (x.s ? '<p class="hk-try-s">' + esc(x.s) + '</p>' : '') + '<p class="hk-try-q">' + esc(x.q) + '</p><div class="hk-try-o' + (x.o.some(function (o) { return o.length > 13; }) ? ' w' : '') + '">' +
        x.o.map(function (o) { return '<button type="button">' + esc(o) + '</button>'; }).join('') + '</div><div aria-live="polite"></div>';
      var bs = body.querySelectorAll('button');
      bs.forEach(function (b, k) { b.onclick = function () {
        bs.forEach(function (c, j) { c.disabled = true; if (j === x.a) c.className = 'ok'; else if (j === k) c.className = 'no'; });
        body.lastChild.innerHTML = '<p class="hk-try-w"><b>' + (k === x.a ? two('맞았어요.', 'Correct.') : two('정답은 「' + esc(x.o[x.a]) + '」.', 'Answer: ' + esc(x.o[x.a]) + '.')) + '</b> ' + (x.e && x.w ? two(esc(x.w), esc(x.e)) : esc(x.w || x.e)) + '</p><p class="hk-try-f"><button type="button">' + two('다음 문제', 'Next question') + '</button>' + (x.u ? '<a href="' + esc(x.u) + '">' + two('이어서 풀기 →', 'Keep going →') + '</a>' : '') + '</p>';
        body.lastChild.querySelector('button').onclick = function () { i = (i + 1) % L.length; draw(); };
      }; });
    }
    draw();
  });
  var f = document.querySelector('.hk-find input'); if (!f) return;
  var it = [].slice.call(document.querySelectorAll('[data-s]')), gs = [].slice.call(document.querySelectorAll('[data-g]')), ds = [].slice.call(document.querySelectorAll('details[data-g]'));
  var tabs = [].slice.call(document.querySelectorAll('.hk-tabs button[data-l]')), lv = '', none = document.querySelector('.hk-none'), n = document.querySelector('.hk-find span'), was = ds.map(function (d) { return d.open; });
  function run() {
    var q = f.value.trim().toLowerCase().split(/\s+/).filter(Boolean), c = 0;
    it.forEach(function (x) { var ok = (!lv || x.getAttribute('data-l') === lv) && q.every(function (w) { return x.getAttribute('data-s').indexOf(w) >= 0; }); x.hidden = !ok; if (ok) c++; });
    gs.forEach(function (g) { g.hidden = !g.querySelector('[data-s]:not([hidden])'); });
    ds.forEach(function (d, k) { d.open = q.length ? !d.hidden : was[k]; });
    if (none) none.hidden = c > 0; if (n) n.innerHTML = q.length || lv ? two(c + '개', c + ' found') : '';
  }
  f.addEventListener('input', run);
  tabs.forEach(function (b) { b.onclick = function () { lv = b.getAttribute('data-l'); tabs.forEach(function (x) { x.classList.toggle('on', x === b); }); run(); }; });
})();
