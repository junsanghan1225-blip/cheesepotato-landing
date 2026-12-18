#!/usr/bin/env node
/* 매일 사이트 성과 모으기 — GA4(Data API) + Search Console API → CSV 여러 개 + 「일간 성과 요약」 한 장(운영자 2026-10-18 「API 자동 수집 · 진행」).
   node tools/analytics-daily.mjs [--out 폴더] [--date YYYY-MM-DD(GA 기준일, 기본 어제 한국 날짜)] [--fake]
   필요한 값(환경변수 — 비밀은 GitHub Secrets 에만, 채팅 · 코드에 적지 않는다):
     GA_PROPERTY_ID   GA4 속성 번호(숫자, 비밀 아님)
     SC_SITE          Search Console 속성(예: sc-domain:everykoreans.com 또는 https://everykoreans.com/)
     GOOGLE_SA_KEY    서비스 계정 키 JSON 전체(비밀)
     POLAR_READ_TOKEN   (있으면) Polar 읽기 전용 토큰(비밀) — 어제 결제 · 구독 숫자가 붙는다. 없거나 실패해도 위 숫자는 그대로 모인다
     CLARITY_API_TOKEN  (있으면) Clarity 데이터 내보내기 토큰(비밀) — 「최근 24시간」 요약이 붙는다. 없거나 실패해도 위 숫자는 그대로 모인다
   라이브러리 없이 Node 만 쓴다(서비스 계정 JWT → 토큰 → REST). 설정 순서는 docs/ops/analytics-api-setup.md.
   --fake : 가짜 숫자로 모양만 확인(키 없이 시험) */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const args = process.argv.slice(2);
const arg = (k, d = '') => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const FAKE = args.includes('--fake');
const PAST = args.includes('--past');                  // 지난 날 채우기 — Clarity(최근 24시간) · Polar(어제)는 그 날 값이 아니라서 뺀다
const kstDay = (offset = 0) => { const d = new Date(Date.now() + 9 * 3600e3 + offset * 86400e3); return d.toISOString().slice(0, 10); };
const DATE = arg('--date', kstDay(-1));                 // GA 는 어제(하루가 끝난 날)
const SC_END = kstDay(-3);                              // Search Console 은 2~3일 늦게 확정된다
const SC_START = kstDay(-9);                            // 7일 창
const OUT = path.resolve(arg('--out', path.join('docs/ops/analytics', DATE)));

const csvCell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCsv = (head, rows) => [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
const num = (x) => Number(x || 0);
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const pct = (n) => (Math.round(n * 1000) / 10).toFixed(1) + '%';

/* ── 구글 인증: 서비스 계정 JWT → 접근 토큰 ── */
async function token() {
  const key = JSON.parse(process.env.GOOGLE_SA_KEY || '{}');
  if (!key.client_email || !key.private_key) throw new Error('GOOGLE_SA_KEY 가 비어 있거나 서비스 계정 키 JSON 이 아닙니다.');
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const unsigned = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({
    iss: key.client_email, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3000,
    scope: 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly',
  });
  const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + sig }) });
  const j = await r.json(); if (!j.access_token) throw new Error('토큰을 못 받았어요: ' + JSON.stringify(j));
  return j.access_token;
}

/* ── GA4 ── */
async function ga(tok, body) {
  const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${process.env.GA_PROPERTY_ID}:runReport`, {
    method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json(); if (j.error) throw new Error('GA4: ' + j.error.message);
  return (j.rows || []).map((x) => [...(x.dimensionValues || []).map((d) => d.value), ...(x.metricValues || []).map((m) => m.value)]);
}
/* ── Search Console ── */
async function sc(tok, body) {
  const r = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(process.env.SC_SITE)}/searchAnalytics/query`, {
    method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json(); if (j.error) throw new Error('Search Console: ' + j.error.message);
  return (j.rows || []).map((x) => [...(x.keys || []), x.clicks, x.impressions, x.ctr, x.position]);
}

/* ── Clarity(데이터 내보내기 API) — 하루 호출이 적고(약 10번) 「최근 24시간」 묶음 숫자만 준다. 녹화 · 히트맵은 못 받는다.
   실패해도 GA4 수집은 계속 간다 — 이유를 요약에 적는다. ── */
async function clarityCall(dim) {
  const u = 'https://www.clarity.ms/export-data/api/v1/project-live-insights?numOfDays=1' + (dim ? '&dimension1=' + encodeURIComponent(dim) : '');
  const r = await fetch(u, { headers: { authorization: 'Bearer ' + process.env.CLARITY_API_TOKEN } });
  const t = await r.text();
  if (!r.ok) throw new Error('Clarity ' + r.status + ': ' + t.slice(0, 160));
  return JSON.parse(t);
}
async function clarity() {
  if (FAKE) return { overall: [{ metricName: 'RageClickCount', information: [{ sessionsCount: '12', sessionsWithMetricPercentage: 1.2 }] }], byUrl: [], note: '' };
  if (!process.env.CLARITY_API_TOKEN) return null;
  const out = { overall: [], byUrl: [], note: '' };
  try { out.overall = await clarityCall(''); } catch (e) { out.note = String(e.message || e); return out; }
  // 쪽(URL)별 호출은 Clarity 가 400 을 돌려줘서 뺐다(2026-10-20) — 전체 값에 쪽 제목 · 인기 쪽이 이미 들어 있다.
  return out;
}
const clInfoLine = (info) => Object.entries(info || {}).filter(([, v]) => v !== null && v !== '').map(([k, v]) => k + ' ' + (typeof v === 'number' ? Math.round(v * 100) / 100 : v)).join(' · ');

/* ── Polar(결제) — 읽기 전용 토큰. 어제(한국 날짜) 주문 · 지금 구독 중인 수. 필드 이름이 다르면 조용히 비워 두고 이유를 적는다. ── */
async function polarGet(pathq) {
  const r = await fetch('https://api.polar.sh/v1/' + pathq, { headers: { authorization: 'Bearer ' + process.env.POLAR_READ_TOKEN } });
  const t = await r.text();
  if (!r.ok) throw new Error('Polar ' + r.status + ': ' + t.slice(0, 160));
  return JSON.parse(t);
}
const kstDate = (iso) => new Date(new Date(iso).getTime() + 9 * 3600e3).toISOString().slice(0, 10);
async function polar() {
  if (FAKE) return { orders: [{ name: 'Pro 월', n: 1, cents: 499 }], total: 1, cents: 499, subs: 7, allOrders: 12, note: '' };
  if (!process.env.POLAR_READ_TOKEN) return null;
  const out = { orders: [], total: 0, cents: 0, subs: null, allOrders: null, note: '' };
  try {
    const by = new Map();
    for (let page = 1; page <= 5; page++) {                    // 최근 주문부터 — 하루치만 필요해서 5쪽(500건)이면 충분
      const j = await polarGet(`orders/?limit=100&page=${page}&sorting=-created_at`);
      const items = j.items || [];
      if (page === 1) out.allOrders = j.pagination?.total_count ?? null;
      for (const o of items) {
        if (kstDate(o.created_at) !== DATE) continue;
        const name = o.product?.name || o.description || '(이름 없음)';
        const cents = num(o.net_amount ?? o.amount ?? o.total_amount);
        const b = by.get(name) || { name, n: 0, cents: 0 }; b.n++; b.cents += cents; by.set(name, b);
        out.total++; out.cents += cents;
      }
      if (!items.length || kstDate(items[items.length - 1].created_at) < DATE || page >= (j.pagination?.max_page || 1)) break;
    }
    out.orders = [...by.values()];
  } catch (e) { out.note = '주문: ' + String(e.message || e); return out; }
  try { const j = await polarGet('subscriptions/?active=true&limit=1'); out.subs = j.pagination?.total_count ?? null; } catch (e) { out.note = '구독: ' + String(e.message || e); }
  return out;
}

/* 이벤트 × 매개변수 — 코드가 보내는 이름(app.module.js · analytics.js)과 같아야 한다 */
const PARAM_QUERIES = [['level_test_quit_detail', 'cp_q'], ['level_test_quit_late', 'cp_q'], ['level_test_quit_detail', 'cp_area'], ['book_click', 'book_id'], ['buy_click', 'book_id'], ['sample_click', 'book_id'], ['dead_click', 'cp_el'], ['dead_click', 'cp_page']];

async function collect() {
  if (FAKE) {
    return {
      overview: [['1048', '1046', '1563', '4310', '333', '0.41']],
      pages: [['/', '900', '700'], ['/topik-writing/', '300', '220']], sources: [['Direct', '(direct) / (none)', '600'], ['Organic Search', 'google / organic', '400']],
      countries: [['Korea', '300', '400'], ['Vietnam', '200', '260']], events: [['page_view', '4310'], ['lesson_start', '871'], ['js_error', '9'], ['level_test_open', '14'], ['level_test_start', '28'], ['level_test_half', '4'], ['level_test_complete', '4'], ['level_test_quit_setup', '6'], ['book_click', '44'], ['sample_click', '3']], devices: [['mobile', '800', '1100'], ['desktop', '248', '463']],
      scDay: [['0', '0']], scQ: [['토픽 쓰기 연습', '12', '300', '0.04', '6.2']], scP: [['https://everykoreans.com/topik-writing/', '30', '900', '0.033', '7.1']],
      mix: [['China', 'desktop', 'Direct', '20', '0', '0']], cnPages: [['/', '20', '0', '0']],
      params: [{ event: 'book_click', dim: 'book_id', rows: [['first-steps-workbook', '9']] }, { event: 'dead_click', dim: 'cp_el', rows: [], note: '미등록' }],
      jsErr: { rows: [["TypeError: Cannot read properties of null (reading 'classList')", '/app.module.js:12345', '7', '3']] },
    };
  }
  const tok = await token();
  const range = [{ startDate: DATE, endDate: DATE }];
  const q = (dimensions, metrics, limit, extra = {}) => ga(tok, { dateRanges: range, dimensions: dimensions.map((name) => ({ name })), metrics: metrics.map((name) => ({ name })), limit, ...extra });
  const sorted = (metric) => ({ orderBys: [{ metric: { metricName: metric }, desc: true }] });
  const [overview, pages, sources, countries, events, devices, scDay, scQ, scP, mix, cnPages] = await Promise.all([
    q([], ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'averageSessionDuration', 'engagementRate'], 1),
    q(['pagePath'], ['screenPageViews', 'activeUsers'], 10, sorted('screenPageViews')),
    q(['sessionDefaultChannelGroup', 'sessionSourceMedium'], ['sessions'], 10, sorted('sessions')),
    q(['country'], ['activeUsers', 'sessions'], 10, sorted('activeUsers')),
    q(['eventName'], ['eventCount'], 100, sorted('eventCount')),   // 15개까지만 담으면 레벨테스트 완료 같은 낮은 순위 이벤트가 빠져 깔때기가 틀어진다(2026-10-21),
    q(['deviceCategory'], ['activeUsers', 'sessions'], 5, sorted('activeUsers')),
    sc(tok, { startDate: SC_END, endDate: SC_END, rowLimit: 1 }),
    sc(tok, { startDate: SC_START, endDate: SC_END, dimensions: ['query'], rowLimit: 20 }),
    sc(tok, { startDate: SC_START, endDate: SC_END, dimensions: ['page'], rowLimit: 10 }),
    // 사람인지 봇인지 가르는 표(운영자 2026-11-01 「중국 방문이 사람인지」): 나라 × 기기 × 유입 별 방문 · 평균 머문 시간 · 참여율. 봇은 보통 머문 시간 0초 · 참여율 0% · 직접 유입에 몰린다.
    q(['country', 'deviceCategory', 'sessionDefaultChannelGroup'], ['sessions', 'averageSessionDuration', 'engagementRate'], 15, sorted('sessions')),
    q(['landingPage'], ['sessions', 'averageSessionDuration', 'engagementRate'], 8, { ...sorted('sessions'), dimensionFilter: { filter: { fieldName: 'country', stringFilter: { value: 'China', matchType: 'EXACT' } } } }),
  ]);
  /* 이벤트 매개변수별(2026-11-14 운영자 「레벨 테스트 이탈 · 책 클릭 뒤 흐름」): 이벤트 이름만으로는 「몇 번째 문제에서 나갔나 · 어느 책을 눌렀나 · 어느 요소가 죽은 클릭인가」를 모른다.
     GA4 맞춤 측정기준(범위 이벤트)으로 등록된 것만 읽힌다 — 등록 안 된 것은 오류가 나므로 하나씩 시도하고 「미등록」으로 남긴다. */
  const byParam = async (event, dim) => {
    try {
      const rows = await q([`customEvent:${dim}`], ['eventCount'], 15, { ...sorted('eventCount'), dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: event, matchType: 'EXACT' } } } });
      return { event, dim, rows };
    } catch (e) { return { event, dim, rows: [], note: /not a valid|customEvent|dimension/i.test(String(e.message)) ? '미등록' : String(e.message).slice(0, 80) }; }
  };
  const params = await Promise.all(PARAM_QUERIES.map(([ev, dim]) => byParam(ev, dim)));
  /* JS 오류 상위 5(2026-12-18 품질 점검) — analytics.js 가 보내는 js_error 를 메시지 × 파일:줄 로. 맞춤 측정기준 cp_msg · cp_src 가 등록돼야 읽힌다 */
  let jsErr;
  try {
    jsErr = { rows: await q(['customEvent:cp_msg', 'customEvent:cp_src'], ['eventCount', 'totalUsers'], 5, { ...sorted('eventCount'), dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: 'js_error', matchType: 'EXACT' } } } }) };
  } catch (e) { jsErr = { rows: [], note: /not a valid|customEvent|dimension/i.test(String(e.message)) ? '미등록' : String(e.message).slice(0, 80) }; }
  return { overview, pages, sources, countries, events, devices, scDay, scQ, scP, mix, cnPages, params, jsErr };
}

function summary(d) {
  const o = (d.overview[0] || []).map(num);
  const L = [`# 일간 사이트 성과 — ${DATE}`, '',
    `> 자동으로 모은 숫자입니다(GA4 · Search Console). GA4 는 ${DATE} 하루, Search Console 은 ${SC_START} ~ ${SC_END}(7일, 2~3일 늦게 확정). **숫자의 기준은 GA4 / Search Console 화면입니다.**`, '',
    '## 한눈에 (GA4, 하루)', '', '| 방문자 | 새 방문자 | 방문(세션) | 본 쪽 수 | 평균 머문 시간 | 참여율 |', '|---|---|---|---|---|---|',
    `| ${fmt(o[0])} | ${fmt(o[1])} | ${fmt(o[2])} | ${fmt(o[3])} | ${fmt(o[4])}초 | ${pct(o[5])} |`, ''];
  const table = (title, head, rows) => rows.length ? [`## ${title}`, '', `| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map((c) => String(c).replace(/\|/g, '/')).join(' | ')} |`), ''] : [];
  L.push(...table('많이 본 쪽 TOP 10', ['쪽', '본 횟수', '방문자'], d.pages.map((r) => [r[0], fmt(r[1]), fmt(r[2])])));
  L.push(...table('어디서 왔나 (유입)', ['채널', '출처 / 매체', '방문'], d.sources.map((r) => [r[0], r[1], fmt(r[2])])));
  L.push(...table('나라별', ['나라', '방문자', '방문'], d.countries.map((r) => [r[0], fmt(r[1]), fmt(r[2])])));
  const tm = (r) => [r[0], r[1], r[2], fmt(r[3]), fmt(r[4]) + '초', pct(num(r[5]))];
  L.push(...table('나라 × 기기 × 유입 (사람 · 봇 가르기 — 머문 시간 0초 · 참여율 0% 가 몰려 있으면 봇 의심)', ['나라', '기기', '유입', '방문', '평균 머문 시간', '참여율'], (d.mix || []).map(tm)));
  L.push(...table('중국에서 처음 열린 쪽', ['쪽', '방문', '평균 머문 시간', '참여율'], (d.cnPages || []).map((r) => [r[0], fmt(r[1]), fmt(r[2]) + '초', pct(num(r[3]))])));
  L.push(...table('기기별', ['기기', '방문자', '방문'], d.devices.map((r) => [r[0], fmt(r[1]), fmt(r[2])])));
  L.push(...table('이벤트 TOP 15', ['이벤트', '횟수'], d.events.slice(0, 15).map((r) => [r[0], fmt(r[1])])));
  const KEY = ['lesson_start', 'lesson_complete', 'level_test_open', 'level_test_start', 'level_test_half', 'level_test_complete', 'sign_up', 'login', 'pro_view', 'checkout', 'paid', 'file_download', 'download_gate_view', 'download_gate_click', 'download_start'];
  const ev = Object.fromEntries(d.events.map((r) => [r[0], r[1]]));
  L.push(...table('핵심 이벤트(순위 밖이어도)', ['이벤트', '횟수'], KEY.filter((k) => ev[k] != null).map((k) => [k, fmt(ev[k])])));
  /* 레벨 테스트 깔때기 · 책 클릭 뒤 흐름(2026-11-14) */
  const n = (k) => num(ev[k] || 0), rate = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '–');
  if (ev.level_test_start != null || ev.level_test_open != null) {
    const st = n('level_test_start');
    L.push('## 레벨 테스트 깔때기', '', '| 단계 | 횟수 | 시작 대비 |', '|---|---|---|');
    [['열기', 'level_test_open'], ['시작', 'level_test_start'], ['절반', 'level_test_half'], ['완료', 'level_test_complete'], ['가입 권유 보임', 'level_test_join_view'], ['설정에서 그만둠', 'level_test_quit_setup'], ['문제 풀다 그만둠', 'level_test_quit_questions'], ['뒤늦게 이탈로 잡힘', 'level_test_quit_late']].forEach(([lab, k]) => { if (ev[k] != null) L.push(`| ${lab} | ${fmt(ev[k])} | ${k === 'level_test_open' ? '–' : rate(n(k), st)} |`); });
    L.push('', `> 시작 ${fmt(st)} 중 끝까지 간 사람 ${rate(n('level_test_complete'), st)}. 시작과 (완료 + 그만둠 + 뒤늦게 이탈)의 차이는 「이탈 기록이 없는 사람」입니다(봇이 섞였을 수 있음).`, '');
  }
  if (ev.book_click != null || ev.buy_click != null || ev.sample_click != null) {
    L.push('## 책 클릭 뒤 흐름', '', `- 책 쪽으로 가는 클릭 **${fmt(n('book_click'))}** → 샘플 받기 **${fmt(n('sample_click'))}** · 결제 링크 클릭 **${fmt(n('buy_click'))}**${n('book_click') ? ` (책 클릭 대비 결제 링크 ${rate(n('buy_click'), n('book_click'))})` : ''}`, '');
  }
  for (const pr of d.params || []) {
    if (pr.note) { L.push(`> ${pr.event} × ${pr.dim}: ${pr.note}${pr.note === '미등록' ? ' — GA4 맞춤 측정기준을 등록하면 보입니다' : ''}`, ''); continue; }
    if (pr.rows.length) L.push(...table(`${pr.event} 를 ${pr.dim} 로 나눠 보면`, [pr.dim, '횟수'], pr.rows.map((r) => [r[0] || '(비어 있음)', fmt(r[1])])));
  }
  /* JS 오류 상위 5 — 사용자 브라우저에서 난 오류(analytics.js js_error). 0이면 칸만 짧게 */
  {
    const total = num(ev.js_error || 0), je = d.jsErr || { rows: [] };
    if (je.note || !je.rows.length) L.push('## JS 오류 상위 5 (사용자 브라우저)', '');
    if (je.note) L.push(`> 오류 ${fmt(total)}번 · 메시지별 표: ${je.note}${je.note === '미등록' ? ' — GA4 맞춤 측정기준 cp_msg · cp_src 를 등록하면 보입니다' : ''}`, '');
    else if (!je.rows.length) L.push(`> 어제 잡힌 JS 오류 ${fmt(total)}번.`, '');
    else L.push(...table(`JS 오류 상위 5 (사용자 브라우저) — 어제 ${fmt(total)}번`, ['메시지(앞 100자)', '파일:줄', '횟수', '사람 수'], je.rows.map((r) => [r[0], r[1], fmt(r[2]), fmt(r[3])])));
  }
  const sd = d.scDay[0] || [0, 0];
  L.push('## 검색 (Search Console)', '', `확정된 가장 최근 하루(${SC_END}): 클릭 ${fmt(sd[0])} · 노출 ${fmt(sd[1])}`, '');
  L.push(...table(`검색어 TOP 20 (${SC_START} ~ ${SC_END})`, ['검색어', '클릭', '노출', '클릭률', '평균 순위'], d.scQ.map((r) => [r[0], fmt(r[1]), fmt(r[2]), pct(num(r[3])), num(r[4]).toFixed(1)])));
  L.push(...table('검색에서 많이 열린 쪽 TOP 10', ['쪽', '클릭', '노출', '클릭률', '평균 순위'], d.scP.map((r) => [r[0], fmt(r[1]), fmt(r[2]), pct(num(r[3])), num(r[4]).toFixed(1)])));
  if (d.pl) {
    L.push(`## 결제 (Polar, ${DATE} 한국 날짜)`, '');
    if (d.pl.note) L.push(`> Polar 일부를 못 받았어요: ${d.pl.note}`, '');
    L.push(`- 어제 주문 **${fmt(d.pl.total)}건** · 금액 **$${(d.pl.cents / 100).toFixed(2)}**(Polar 가 알려 준 순금액 기준)`);
    d.pl.orders.forEach((o) => L.push(`  - ${o.name}: ${fmt(o.n)}건 · $${(o.cents / 100).toFixed(2)}`));
    if (d.pl.subs !== null) L.push(`- 지금 구독 중: **${fmt(d.pl.subs)}명**`);
    if (d.pl.allOrders !== null) L.push(`- 지금까지 주문 합계: ${fmt(d.pl.allOrders)}건`);
    L.push('> 숫자의 기준은 Polar 화면입니다. 환불 · 취소는 이 줄에 반영되지 않을 수 있어요.', '');
  }
  if (d.cl) {
    L.push('## Clarity (최근 24시간 — 날짜 기준이 아니라 호출한 시각 기준)', '');
    if (d.cl.note) L.push(`> Clarity 일부를 못 받았어요: ${d.cl.note}`, '');
    const block = (title, arr) => { for (const m of arr || []) { const rows = (m.information || []).slice(0, title ? 6 : 3); if (!rows.length) continue; L.push(`- **${m.metricName}**${title ? ' (' + title + ')' : ''}`); rows.forEach((i) => L.push('  - ' + clInfoLine(i))); } };
    block('', d.cl.overall); L.push('');
    if (d.cl.byUrl?.length) { L.push('### 쪽(URL)별', ''); block('쪽별', d.cl.byUrl); L.push(''); }
    L.push('> 참고: 이 숫자는 Clarity 화면의 요약과 같은 기준이며, 녹화 · 히트맵은 Clarity 화면에서 직접 보세요.', '');
  }
  L.push('> 주의: 한국 · 베트남 등에서 오는 자동 접속(봇)이 숫자에 섞일 수 있습니다. 이상하게 높은 날은 나라 · 기기 · 이벤트 표를 같이 보세요.');
  return L.join('\n') + '\n';
}

const d = await collect();
d.cl = PAST ? null : await clarity();
d.pl = PAST ? null : await polar();
fs.mkdirSync(OUT, { recursive: true });
const w = (name, head, rows) => fs.writeFileSync(path.join(OUT, name), toCsv(head, rows));
w('ga-개요.csv', ['방문자', '새방문자', '세션', '조회수', '평균참여시간(초)', '참여율'], d.overview);
w('ga-쪽별.csv', ['쪽', '조회수', '방문자'], d.pages);
w('ga-유입.csv', ['채널', '출처/매체', '세션'], d.sources);
w('ga-나라.csv', ['나라', '방문자', '세션'], d.countries);
w('ga-나라기기유입.csv', ['나라', '기기', '유입', '세션', '평균참여시간(초)', '참여율'], d.mix || []);
w('ga-중국첫쪽.csv', ['쪽', '세션', '평균참여시간(초)', '참여율'], d.cnPages || []);
w('ga-기기.csv', ['기기', '방문자', '세션'], d.devices);
w('ga-이벤트.csv', ['이벤트', '횟수'], d.events);
w('sc-검색어.csv', ['검색어', '클릭', '노출', '클릭률', '평균순위'], d.scQ);
w('sc-쪽.csv', ['쪽', '클릭', '노출', '클릭률', '평균순위'], d.scP);
if (d.cl) fs.writeFileSync(path.join(OUT, 'clarity-24시간.json'), JSON.stringify(d.cl, null, 1));
fs.writeFileSync(path.join(OUT, '일간 성과 요약.md'), summary(d));
console.log(`분석 수집 ${DATE}${FAKE ? ' (가짜 숫자)' : ''} → ${path.relative(process.cwd(), OUT)}`);
