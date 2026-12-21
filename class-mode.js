/* 수업 모드 — 화면 공유에 맞춘 한 장씩 넘기는 화면(운영자 2026-12-14 「프레플리 수업 중 화면 공유 · 문법 화면 먼저」).
   계획: 레슨 키트 계획 5장 「수업 모드」. 이 파일은 「무엇을 보여 줄지」를 모른다 — 부르는 쪽(지금은 app.module.js 의 문법 화면)이
   덱(deck: 장 목록)을 만들어 넘기면 그리기 · 넘기기 · 정답 · 표시만 맡는다. 그래서 레슨 · 학습지 같은 다른 화면도 덱만 만들면 쓴다.

   덱 모양
   { title, sub, t(ko, en), say(text)?, onClose()?, slides: [
       { kind: 'cover', title(위 띠), name(큰 제목), tag, lines: [html], en },
       { kind: 'form', title, form, formEn, cols: [{ h, rows: [[왼쪽, 오른쪽?]] }] },
       { kind: 'list', title, items: [{ html, en, say, who }] },           // 예문 · 대화
       { kind: 'note', title, items: [{ h, html, en }] },                  // 조심할 것
       { kind: 'quiz', title, sub, items: [{ q, ans, en, choices?: [{ k, label }], why }] },
         // q 안의 {_} 자리에 빈칸(입력 칸)이 들어간다. choices 가 있으면 고르기 — ans 는 맞는 k.
       { kind: 'compare', title, a: { name, desc, ex }, b: {…}, diff: [html] },
       { kind: 'speak', title, sub, items: [{ html, en, say, who, hide: 'mark' | 'all' }] },   // 말해 보기 — 가린 곳을 번호로 보임
       { kind: 'write', title, sub, ph },      // 학생 문장 — 덱의 check(글) → { html, ok, tag, notes: [html] }
       { kind: 'summary', title } ],           // 오늘 정리 — 틀린 문항 · 학생 문장 · 덱의 getActions() → [{ label, run }]
     check?, getActions? }
   글자는 부르는 쪽이 이미 이스케이프한 HTML(html · q · ex)과 날 글자(그 밖)로 나뉜다. 날 글자는 여기서 이스케이프한다. */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* 맞음 비교 — 띄어쓰기 · 끝 문장부호는 안 따진다. 정답이 「A / B」면 둘 다 맞다. */
export const cmNorm = (x) => String(x || '').replace(/\s+/g, '').replace(/[.,!?~…。]+$/u, '');
export const cmOk = (val, ans) => !!cmNorm(val) && String(ans || '').split(/\s*\/\s*/).some((a) => cmNorm(a) === cmNorm(val));

let D = null;          // 지금 덱
let at = 0;            // 지금 장
let root = null;       // 화면 상자
let keyFn = null;

/* CSS 는 처음 열 때 한 번만 붙인다 — 주소(자국 포함)는 부르는 쪽이 준다(stamp.mjs 가 app.module.js 안의 주소에 자국을 찍는다). */
export function cmStyle(href) {
  if (document.querySelector('link[data-cm-css]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = href; l.dataset.cmCss = '1';
  document.head.appendChild(l);
}

export function cmOpen(deck, start = 0) {
  D = deck; at = Math.max(0, Math.min(start, deck.slides.length - 1));
  if (!root) {
    root = document.createElement('div');
    root.className = 'cm';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onInputKey);
  }
  root.setAttribute('aria-label', D.t('수업 모드', 'Class mode'));
  document.body.appendChild(root);
  document.body.classList.add('cm-on');
  keyFn = onKey;
  document.addEventListener('keydown', keyFn, true);
  /* 「오늘 정리」 장의 단추(숙제로 내기 등) — 부르는 쪽이 나중에 알려 준다(선생님인지 묻는 데 시간이 걸린다) */
  D.acts = [];
  if (D.getActions) Promise.resolve(D.getActions()).then((a) => { if (D === deck) { D.acts = a || []; if (D.slides[at].kind === 'summary') draw(); } }).catch(() => {});
  draw();
}

export function cmClose() {
  if (!root || !D) return;
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  document.removeEventListener('keydown', keyFn, true);
  root.remove();
  document.body.classList.remove('cm-on');
  const done = D.onClose; D = null;
  done?.();
}

const go = (n) => { const k = Math.max(0, Math.min(n, D.slides.length - 1)); if (k !== at) { at = k; draw(); } };

function draw() {
  const s = D.slides[at], t = D.t, n = D.slides.length;
  root.innerHTML =
    '<div class="cm-stage">' +
      `<div class="cm-top"><span class="cm-crumb">${esc(D.title)}</span><span class="cm-sec">${esc(s.title || '')}</span></div>` +
      `<div class="cm-body cm-k-${s.kind}">${slideHtml(s)}</div>` +
      '<div class="cm-bar">' +
        `<button type="button" class="cm-btn" data-cm="prev"${at ? '' : ' disabled'} aria-label="${esc(t('이전', 'Previous'))}">←</button>` +
        `<span class="cm-count">${at + 1} / ${n}</span>` +
        `<button type="button" class="cm-btn" data-cm="next"${at < n - 1 ? '' : ' disabled'} aria-label="${esc(t('다음', 'Next'))}">→</button>` +
        /* 수업 흐름 줄 — 장 제목 앞의 ①②… 를 모아 지금 칸을 표시(2026-12-21 「요소를 조금 더」). 누르면 그 칸 첫 장으로 */
        (() => { const secs = []; D.slides.forEach((x, i) => { const k = (x.title || '').charAt(0); if (/[①-⑳]/.test(k) && !secs.some((z) => z.k === k)) secs.push({ k, i, n: (x.title || '').slice(1).split('—')[0].trim() }); });
          const cur = (s.title || '').charAt(0);
          return secs.length > 2 ? `<span class="cm-flow">${secs.map((z) => `<button type="button" class="cm-fl${z.k === cur ? ' on' : ''}" data-cm-go="${z.i}" title="${esc(z.n)}">${z.k}</button>`).join('')}</span>` : '<span class="cm-gap"></span>'; })() +
        (s.kind === 'quiz' || s.kind === 'speak' ? `<button type="button" class="cm-btn" data-cm="all">${esc(t('정답 전부 보기', 'Show all answers'))}</button>` : '') +
        `<button type="button" class="cm-btn" data-cm="full">${esc(t('전체 화면 (F)', 'Full screen (F)'))}</button>` +
        `<button type="button" class="cm-btn" data-cm="close">${esc(t('나가기 (Esc)', 'Exit (Esc)'))}</button>` +
      '</div>' +
    '</div>';
  wrapWords(root.querySelector('.cm-body'));
  const first = root.querySelector('.cm-body [data-cm-write], .cm-body [data-cm-in]:not([readonly])');
  (first || root.querySelector('[data-cm="next"]'))?.focus({ preventScroll: true });
}

function slideHtml(s) {
  const t = D.t;
  const sayBtn = (txt) => (txt && D.say) ? `<button type="button" class="cm-say" data-cm-say="${esc(txt)}" aria-label="${esc(t('듣기', 'Listen'))}">${esc(t('듣기', 'Listen'))}</button>` : '';
  if (s.kind === 'cover') {
    return `<div class="cm-tag">${esc(s.tag || '')}</div>` +
      `<h1 class="cm-h1" data-cm-words>${esc(s.name || s.title)}</h1>` +
      (s.lines || []).map((l) => `<p class="cm-lead" data-cm-words>${l}</p>`).join('') +
      (s.en ? `<p class="cm-en" lang="en">${esc(s.en)}</p>` : '') +
      (s.ex ? `<div class="cm-cex"><span class="cm-cex-h">${esc(t('대표 예문', 'Key example'))}</span><span class="cm-ko" data-cm-words>${s.ex}${s.exGl ? `<span class="cm-gl">${s.exGl}</span>` : ''}</span>${sayBtn(s.exSay)}</div>` : '') +
      (s.with?.length ? `<div class="cm-chips2">${esc(t('함께 쓰는 말', 'Often with'))}${s.with.map((w) => `<b>${esc(w)}</b>`).join('')}</div>` : '');
  }
  if (s.kind === 'form') {
    /* 「V + 아 / 어 + 보다」 — + 로 나눠 칸으로(학습지 만들기 칸과 같은 모양) */
    const fx = (f) => String(f).split(/\s\+\s/).map((x) => `<span class="cm-fx">${esc(x)}</span>`).join('<i class="cm-fx-p">+</i>');
    return `<h2 class="cm-h2">${esc(s.title)}</h2>` +
      (s.form ? `<p class="cm-form" data-cm-words>${fx(s.form)}</p>` : '') +
      (s.formEn ? `<p class="cm-en" lang="en">${esc(s.formEn)}</p>` : '') +
      `<div class="cm-cols" style="--cols:${s.cols.length}">` + s.cols.map((c) =>
        `<table class="cm-tbl"><thead><tr><th colspan="2">${esc(c.h)}</th></tr></thead><tbody>` +
          c.rows.map(([a, b]) => b == null ? `<tr><td colspan="2" data-cm-words>${a}</td></tr>`
            : `<tr><td data-cm-words>${a}</td><td data-cm-words>${b}</td></tr>`).join('') +
        '</tbody></table>').join('') + '</div>';
  }
  if (s.kind === 'list') {
    return `<h2 class="cm-h2">${esc(s.title)}</h2><ol class="cm-list${s.items.some((x) => x.who) ? ' cm-dlg' : ''}">` +
      s.items.map((x, i) => '<li>' +
        `<span class="cm-no">${x.who ? esc(x.who) : i + 1}</span>` +
        `<div class="cm-li"><div class="cm-ko" data-cm-words>${x.html}</div>` +
        (x.en ? `<div class="cm-en" lang="en">${esc(x.en)}</div>` : '') + (x.gl ? `<div class="cm-gl">${x.gl}</div>` : '') + '</div>' +
        sayBtn(x.say) + '</li>').join('') + '</ol>';
  }
  /* 짚을 점 — 한 줄 설명 + 맞는(○) · 틀린(✕) 예. 틀린 예는 줄을 긋고 듣기 단추가 없다 */
  if (s.kind === 'point') {
    return `<h2 class="cm-h2">${esc(s.title)}</h2><p class="cm-pt-lead" data-cm-words>${s.lead}</p>` +
      (s.en ? `<p class="cm-en" lang="en">${esc(s.en)}</p>` : '') +
      '<ol class="cm-list cm-pt">' + s.items.map((x) => `<li class="cm-pt-${x.ox}">` +
        `<span class="cm-no">${x.ox === 'o' ? '○' : '✕'}</span>` +
        `<div class="cm-li"><div class="cm-ko" data-cm-words>${x.html}</div>` +
        (x.en ? `<div class="cm-en" lang="en">${esc(x.en)}</div>` : '') + (x.gl ? `<div class="cm-gl">${x.gl}</div>` : '') + '</div>' +
        sayBtn(x.say) + '</li>').join('') + '</ol>';
  }
  if (s.kind === 'note') {
    return `<h2 class="cm-h2">${esc(s.title)}</h2>` + s.items.map((x) =>
      `<div class="cm-note">${x.h ? `<div class="cm-note-h">${esc(x.h)}</div>` : ''}<p class="cm-ko" data-cm-words>${x.html}</p>` +
      (x.en ? `<p class="cm-en" lang="en">${esc(x.en)}</p>` : '') + '</div>').join('');
  }
  if (s.kind === 'quiz') {
    return `<h2 class="cm-h2">${esc(s.title)}</h2>` + (s.sub ? `<p class="cm-sub">${esc(s.sub)}</p>` : '') +
      '<ol class="cm-quiz">' + s.items.map((x, i) => {
        const st = x.st || '';   // '' | 'ok' | 'no' | 'shown'
        const showAns = st === 'no' || (st === 'shown' && !x.q.includes('{_}'));   // 빈칸이면 정답이 칸 안에 바로 들어간다
        let q = x.q;
        if (q.includes('{_}')) {
          const w = Math.max(3, Math.max(...String(x.ans).split(/\s*\/\s*/).map((a) => [...a].length)) + 1);
          q = q.replace('{_}', `<input type="text" class="cm-in${st === 'ok' ? ' ok' : st === 'no' ? ' no' : ''}" data-cm-in="${i}" style="width:${w}em" ` +
            `value="${esc(st === 'shown' ? x.ans : x.val || '')}" autocomplete="off" autocapitalize="off" spellcheck="false" lang="ko" aria-label="${esc(t(`${i + 1}번 빈칸`, `Blank ${i + 1}`))}"${st === 'ok' || st === 'shown' ? ' readonly' : ''}>`);
        }
        return `<li class="cm-qi${st ? ' ' + st : ''}">` +
          `<button type="button" class="cm-qno" data-cm-q="${i}" aria-label="${esc(t(`${i + 1}번 정답 보기`, `Show answer ${i + 1}`))}">${i + 1}</button>` +
          `<div class="cm-li"><div class="cm-ko" data-cm-words>${q}</div>` +
          (x.en ? `<div class="cm-en" lang="en">${esc(x.en)}</div>` : '') + (x.gl ? `<div class="cm-gl">${x.gl}</div>` : '') +
          (x.choices ? '<div class="cm-ch">' + x.choices.map((c) =>
            `<button type="button" class="cm-chb${st && c.k === x.ans ? ' ok' : ''}${x.pick === c.k && c.k !== x.ans ? ' no' : ''}" data-cm-pick="${i}" data-k="${esc(c.k)}">${esc(c.label)}</button>`).join('') + '</div>' : '') +
          (showAns && !x.choices ? `<div class="cm-ans">${esc(t('정답', 'Answer'))}: <b>${esc(x.ans)}</b></div>` : '') +
          (st && x.why ? `<div class="cm-why">${esc(x.why)}</div>` : '') +
          '</div></li>';
      }).join('') + '</ol>';
  }
  /* 말해 보기 — hide 'mark': 문법 자리만 가림(학생이 말한 뒤 번호를 눌러 보임) · 'all': 줄 전체를 가림(대화의 대답 줄) */
  if (s.kind === 'speak') {
    return `<h2 class="cm-h2">${esc(s.title)}</h2>` + (s.sub ? `<p class="cm-sub">${esc(s.sub)}</p>` : '') +
      `<ol class="cm-list cm-speak${s.items.some((x) => x.who) ? ' cm-dlg' : ''}">` + s.items.map((x, i) => `<li class="cm-sp${x.hide ? ' hide-' + x.hide : ''}${x.st ? ' shown' : ''}">` +
        (x.hide ? `<button type="button" class="cm-qno" data-cm-q="${i}" aria-label="${esc(t(`${i + 1}번 보기`, `Reveal ${i + 1}`))}">${x.who ? esc(x.who) : i + 1}</button>`
          : `<span class="cm-no">${x.who ? esc(x.who) : i + 1}</span>`) +
        `<div class="cm-li"><div class="cm-ko" data-cm-words>${x.html}</div>` + (x.en ? `<div class="cm-en" lang="en">${esc(x.en)}</div>` : '') + (x.gl ? `<div class="cm-gl">${x.gl}</div>` : '') + '</div>' +
        sayBtn(x.say) + '</li>').join('') + '</ol>';
  }
  /* 학생 문장 — 선생님이 학생이 말한 문장을 치고 Enter. 부르는 쪽의 check(글) 가 { html, ok, tag, notes } 를 준다(문법 색칠 · 맞춤법). 새 것이 위로. */
  if (s.kind === 'write') {
    s.entries = s.entries || [];
    return `<h2 class="cm-h2">${esc(s.title)}</h2>` + (s.sub ? `<p class="cm-sub">${esc(s.sub)}</p>` : '') +
      `<input type="text" class="cm-in cm-wr-in" data-cm-write autocomplete="off" autocapitalize="off" spellcheck="false" lang="ko" placeholder="${esc(s.ph || '')}" aria-label="${esc(t('학생 문장', 'Student sentence'))}">` +
      '<ol class="cm-list cm-wr-list">' + s.entries.map((e, i) => '<li>' +
        `<span class="cm-no">${s.entries.length - i}</span><div class="cm-li"><div class="cm-ko" data-cm-words>${e.html}</div>` +
        `<div class="cm-wr-tag ${e.ok ? 'ok' : 'no'}">${esc(e.tag)}</div>` + (e.notes || []).map((n) => `<div class="cm-why">${n}</div>`).join('') +
        '</div></li>').join('') + '</ol>';
  }
  /* 오늘 정리 — 채점한 문항 중 틀린 것 · 학생 문장 · 숙제 단추(D.acts) */
  if (s.kind === 'summary') {
    const plain = (h) => { const d = document.createElement('div'); d.innerHTML = String(h).replace('{_}', ' ＿＿ '); return d.textContent.replace(/\s+/g, ' ').trim(); };
    const lab = (x, k) => x.choices ? (x.choices.find((c) => c.k === k)?.label || '') : k;
    let ok = 0; const wrong = [], sents = [];
    for (const sl of D.slides) {
      if (sl.kind === 'quiz') for (const x of sl.items) { if (x.st === 'ok') ok++; else if (x.st === 'no') wrong.push(x); }
      if (sl.kind === 'write') sents.push(...(sl.entries || []));
    }
    const n = ok + wrong.length;
    return `<h2 class="cm-h2">${esc(s.title)}</h2>` +
      `<p class="cm-sum-n">${n ? esc(t(`채점한 문항 ${n}개 중 ${ok}개 맞았어요.`, `${ok} of ${n} checked answers correct.`)) : esc(t('채점한 문항이 아직 없어요.', 'No answers checked yet.'))}</p>` +
      (wrong.length ? `<div class="cm-note"><div class="cm-note-h">${esc(t('다시 볼 것', 'Review these'))}</div><ol class="cm-sum-l">` +
        wrong.map((x) => `<li><div class="cm-ko">${esc(plain(x.q))}</div><div class="cm-why">${esc(t('학생', 'Student'))}: <s>${esc(lab(x, x.choices ? x.pick : x.val))}</s> → ${esc(t('정답', 'Answer'))}: <b>${esc(lab(x, x.ans))}</b></div></li>`).join('') + '</ol></div>'
        : n ? `<div class="cm-note"><p class="cm-ko">${esc(t('틀린 문항이 없어요.', 'Nothing wrong.'))}</p></div>` : '') +
      (sents.length ? `<div class="cm-note"><div class="cm-note-h">${esc(t('학생 문장', 'Student sentences'))} ${sents.length}</div><ol class="cm-sum-l">` +
        sents.slice(0, 5).map((e) => `<li><div class="cm-ko">${e.html}</div><div class="cm-wr-tag ${e.ok ? 'ok' : 'no'}">${esc(e.tag)}</div></li>`).join('') + '</ol></div>' : '') +
      (D.acts?.length ? `<div class="cm-acts">${D.acts.map((a, i) => `<button type="button" class="cm-btn cm-act" data-cm-act="${i}">${esc(a.label)}</button>`).join('')}</div>` : '');
  }
  if (s.kind === 'compare') {
    const side = (k, o) => `<div class="cm-side"><div class="cm-tag">${k}</div><div class="cm-side-n" data-cm-words>${esc(o.name)}</div>` +
      `<p class="cm-sub">${esc(o.desc)}</p><p class="cm-ko" data-cm-words>${o.ex}</p></div>`;
    return `<h2 class="cm-h2">${esc(s.title)}</h2><div class="cm-two">${side('A', s.a)}${side('B', s.b)}</div>` +
      (s.diff?.length ? `<ul class="cm-diff">${s.diff.map((d) => `<li data-cm-words>${d}</li>`).join('')}</ul>` : '');
  }
  return '';
}

/* 낱말 표시 — 글자 덩어리(띄어 쓴 말, 색칠한 부분은 따로)를 하나씩 눌러 밑줄 → 동그라미 → 지움. 장을 넘기면 다시 그려서 지워진다. */
function wrapWords(box) {
  box.querySelectorAll('[data-cm-words]').forEach((el) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) if (walk.currentNode.nodeValue.trim() && !walk.currentNode.parentElement.closest('button, input')) nodes.push(walk.currentNode);
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const sp = document.createElement('span'); sp.className = 'cm-w'; sp.textContent = part; frag.appendChild(sp);
      });
      n.parentNode.replaceChild(frag, n);
    });
  });
}

function quizItems() { const s = D.slides[at]; return s.kind === 'quiz' || s.kind === 'speak' ? s.items : null; }

function reveal(i, force) {
  const it = quizItems()?.[i];
  if (!it) return;
  if (it.choices) { it.st = force || !it.st ? 'shown' : ''; if (!it.st) it.pick = null; }
  else if (it.st === 'ok' || it.st === 'no') { if (force) return; it.st = ''; it.val = ''; }
  else it.st = force || it.st !== 'shown' ? 'shown' : '';
  draw();
}

function check(i, val) {
  const it = quizItems()?.[i];
  if (!it) return;
  if (!String(val || '').trim()) return;
  it.val = val; it.st = cmOk(val, it.ans) ? 'ok' : 'no';
  draw();
  /* 다음 빈칸으로 — 선생님이 차례로 받아 적게 */
  const ins = [...root.querySelectorAll('.cm-body [data-cm-in]')].filter((e) => !e.readOnly && Number(e.dataset.cmIn) > i);
  (ins[0] || root.querySelector('[data-cm="next"]'))?.focus({ preventScroll: true });
}

function onClick(ev) {
  const fl = ev.target.closest('[data-cm-go]');
  if (fl) { go(Number(fl.dataset.cmGo)); return; }
  const b = ev.target.closest('[data-cm]');
  if (b) {
    const a = b.dataset.cm;
    if (a === 'prev') go(at - 1);
    else if (a === 'next') go(at + 1);
    else if (a === 'close') cmClose();
    else if (a === 'full') full();
    else if (a === 'all') { const its = quizItems() || []; const allOn = its.every((x) => x.st); its.forEach((x) => { if (allOn) { x.st = ''; x.val = ''; x.pick = null; } else if (!x.st) x.st = 'shown'; }); draw(); }
    return;
  }
  const act = ev.target.closest('[data-cm-act]');
  if (act) { D.acts?.[Number(act.dataset.cmAct)]?.run?.(); return; }
  const q = ev.target.closest('[data-cm-q]');
  if (q) { reveal(Number(q.dataset.cmQ)); return; }
  const pk = ev.target.closest('[data-cm-pick]');
  if (pk) { const it = quizItems()?.[Number(pk.dataset.cmPick)]; if (it && !it.st) { it.pick = pk.dataset.k; it.st = it.pick === it.ans ? 'ok' : 'no'; draw(); } return; }
  const sy = ev.target.closest('[data-cm-say]');
  if (sy) { D.say?.(sy.dataset.cmSay); return; }
  const w = ev.target.closest('.cm-w');
  if (w) {
    if (w.classList.contains('u1')) w.classList.replace('u1', 'u2');       // 밑줄 → 동그라미
    else if (w.classList.contains('u2')) w.classList.remove('u2');          // 동그라미 → 지움
    else w.classList.add('u1');
  }
}

function full() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  else root.requestFullscreen?.().catch(() => {});
}

/* 빈칸 안의 Enter = 채점. 한글 조합 중 Enter 는 글자를 끝내는 것이라 건너뛴다. */
function onInputKey(ev) {
  const wr = ev.target.closest?.('[data-cm-write]');
  if (wr && ev.key === 'Enter' && !ev.isComposing) {
    ev.preventDefault();
    const txt = wr.value.trim(), s = D.slides[at];
    if (!txt || !D.check) return;
    s.entries = [D.check(txt), ...(s.entries || [])];
    draw();
    return;
  }
  const inp = ev.target.closest?.('[data-cm-in]');
  if (!inp || ev.key !== 'Enter' || ev.isComposing) return;
  ev.preventDefault();
  check(Number(inp.dataset.cmIn), inp.value);
}

function onKey(ev) {
  if (!D) return;
  /* 수업 화면 위에 다른 창(숙제로 내기 등)이 떠 있으면 그 창의 키다 */
  if ([...document.querySelectorAll('[aria-modal="true"]')].some((e) => e !== root && !root.contains(e) && e.getClientRects().length)) return;   // 숨은 창(display:none)은 빼고
  const typing = ev.target.closest?.('input, textarea, [contenteditable="true"]');
  if (ev.key === 'Escape') { ev.preventDefault(); if (typing && typing.value) { typing.blur(); return; } cmClose(); return; }
  if (typing) {
    if (typing.matches('[data-cm-in], [data-cm-write]')) {
      const it = typing.dataset.cmIn != null ? quizItems()?.[Number(typing.dataset.cmIn)] : null;
      if (it) it.val = typing.value;
      /* 빈 칸에서는 ← → 로 장을 넘길 수 있게 — 쓰는 중이면 글자 사이를 움직인다 */
      if (!typing.value && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) { ev.preventDefault(); go(at + (ev.key === 'ArrowRight' ? 1 : -1)); }
    }
    return;
  }
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); go(at + 1); }
  else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); go(at - 1); }
  else if (ev.key === 'Home') { ev.preventDefault(); go(0); }
  else if (ev.key === 'End') { ev.preventDefault(); go(D.slides.length - 1); }
  else if (ev.key === 'f' || ev.key === 'F') { ev.preventDefault(); full(); }
  else if (/^[1-9]$/.test(ev.key) && quizItems()) { ev.preventDefault(); reveal(Number(ev.key) - 1); }
}
