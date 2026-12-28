/* 블로그 글 표지(SVG) — 운영자 2026-12-28 「썸네일이 너무 촌스러워」: 색 상자에 글자만 → 수업에서 쓰는 종이를 그린다.
   원고지(문법) · 답안지(TOPIK) · 말풍선(회화) · 서류(한국 생활) · 공책(공부법) · 진짜 책 표지(책 소개) · 칠판 · 막대그래프.
   C = 글 id → [그림, 낱말 …]. 새 글은 여기 한 줄 더한다(없으면 제목에서 뽑은 낱말로 원고지를 그린다). */
export const C = {
  'go-vs-aseo': ['won', '-고', '-아서/어서'], 'go-vs-aseo-english': ['chat', '먹고 가요', '가서 먹어요'],
  'mane-hue-dongan': ['won', '3년 만에', '3년 후에', '3년 동안'], 'mane-hue-dongan-english': ['won', '만에', '후에', '동안'],
  'topik-3d-exam-room': ['board', 'TOPIK', '1교시 듣기 · 쓰기'], 'yes24-ebooks-where-to-start': ['books', 'topik2-writing-51-52', 'topik2-vocab-1000', 'topik1-vocab'],
  'how-to-use-topik-i-reading-practice-tests': ['omr', 'TOPIK I', '읽기 10회'], 'scored-sample-answers-for-topik-ii-writing': ['graph', '53 · 54번', '점수 매긴 답'],
  'how-to-check-a-korean-workbook-before-you-buy': ['note', '✓ 정답이 있나', '✓ 설명이 있나', '✓ 급이 맞나'], 'korean-idioms-and-proverbs-you-will-hear': ['won', '식은 죽', '먹기'],
  'how-to-memorise-korean-vocabulary': ['note', '쓰고', '말하고', '써 본다'], 'native-vs-sino-korean-numbers-english': ['won', '하나 둘 셋', '일 이 삼'],
  'e-vs-eseo-english': ['won', '집에 가요', '집에서 자요'], 'korean-irregular-verbs-english': ['won', '춥다', '추워요'], 'korean-counters-english': ['won', '한 개', '두 명', '세 마리'],
  'topik-i-vocabulary-study-plan': ['note', '1,931 낱말', '하루 20개'], 'korean-workbooks-for-english-speakers': ['books', 'first-steps-workbook', 'particles-workbook', 'topik1-vocab'],
  'topik-ii-vocabulary-workbook-series': ['books', 'topik2-vocab-1000', 'topik2-vocab-2000', 'topik2-vocab-lv3'], 'korean-first-steps-and-particles-workbooks': ['books', 'first-steps-workbook', 'particles-workbook'],
  'topik-ii-writing-51-52-practice-book': ['books', 'topik2-writing-51-52', 'topik2-writing-53-54'],
  'grammar-daily-2026-10-20': ['won', '-(스)ㅂ니다', '-아요/어요'], 'grammar-daily-2026-10-19': ['won', '있다', '없다', '이다'],
  'weekly-korean-2026-10-18': ['note', '10월 셋째 주', '낱말 40 · 문법 4'], 'weekly-korean-2026-10-12': ['note', '10월 둘째 주', '낱말 70 · 문법 7'], 'weekly-korean-2026-10-05': ['note', '10월 첫째 주', '낱말 40 · 문법 4'],
  'topik-writing-53-template': ['graph', '53번', '네 문장 틀'], 'topik-writing-score-tips': ['omr', '쓰기', '깎이는 곳'],
  'topik-writing-51-52-english': ['won', '㉠ ( )', '㉡ ( )'], 'topik-writing-53-english': ['graph', '53번', '그래프 쓰기'],
  'topik-mistakes-to-avoid-english': ['omr', 'TOPIK', '실수 8가지'], 'topik-free-practice-english': ['omr', 'TOPIK', '무료 연습'], 'topik-i-vs-topik-ii-english': ['omr', 'TOPIK', 'I 또는 II'],
  'topik-levels-explained-english': ['graph', '1~6급', 'TOPIK 급수'], 'how-to-study-for-topik-i-english': ['note', '1달 낱말 · 문법', '2달 듣기', '3달 모의고사'],
  'topik-reading-tips-english': ['omr', '읽기', '시간 맞추기'], 'topik-listening-tips-english': ['omr', '듣기', '먼저 보기 읽기'],
  'textbook-vs-real-korean-english': ['chat', '무엇을 합니까?', '뭐 해?'], 'korean-apologies-strength-english': ['chat', '미안', '송구합니다'], 'how-to-say-no-in-korean-english': ['chat', '같이 갈래요?', '좀 그래서…'],
  'korean-reactions-heol-daebak-english': ['chat', '합격했어!', '헐, 대박'], 'gwaenchanayo-meanings-english': ['chat', '더 드릴까요?', '괜찮아요'], 'lets-eat-sometime-korean-english': ['chat', '밥 한번 먹어요', '네, 좋아요'],
  'when-to-use-banmal-vs-jondaetmal-english': ['chat', '식사하셨어요?', '밥 먹었어?'], 'korean-texting-abbreviations-english': ['chat', 'ㄱㅅㄱㅅ', 'ㅇㅋ'], 'kakaotalk-korean-texting-english': ['chat', 'ㅋㅋㅋㅋ', 'ㅠㅠ'],
  'korean-titles-unni-oppa-sunbae-english': ['chat', '언니! 오빠!', '선배님'],
  'korean-visa-extension-form-english': ['doc', '통합신청서', '성명', '국적', '체류자격'], 'korean-work-safety-form-english': ['doc', '안전 점검표', '안전모', '안전화', '작업 중지'], 'korean-phone-contract-english': ['doc', '휴대폰 계약서', '요금제', '약정', '위약금'],
  'korean-delivery-text-english': ['chat', '문 앞에 놔 주세요', '배송 완료'], 'korean-maintenance-bill-english': ['doc', '관리비 고지서', '일반관리비', '난방비', '전기료'], 'korean-bank-account-form-english': ['doc', '계좌 개설 신청서', '성명', '연락처', '거래 목적'],
  'korean-hospital-form-english': ['doc', '초진 접수표', '증상', '복용 약', '알레르기'], 'korean-lease-contract-english': ['doc', '임대차 계약서', '보증금', '월세', '관리비'], 'korean-pay-slip-english': ['doc', '급여 명세서', '기본급', '연장 수당', '공제'],
  'korean-employment-contract-english': ['doc', '근로 계약서', '임금', '근로 시간', '휴일'],
  'topik-writing-54-structure-english': ['note', '서론', '본론', '결론'], 'topik-writing-54-structure': ['omr', '54번', '짜임부터'],
  'seyo-family-english': ['won', '-세요', '-지 마세요'], 'seyo-family': ['chat', '앉으세요', '앉아도 돼요?'], 'an-vs-mot-english': ['won', '안 가요', '못 가요'], 'an-vs-mot': ['chat', '안 먹어요', '못 먹어요'],
  'why-in-korean-aseo-nikka-english': ['won', '-아서/어서', '-(으)니까'], 'why-in-korean-aseo-nikka': ['chat', '왜 늦었어요?', '길이 막혀서요'],
  'when-to-use-banmal-english': ['chat', '안녕하세요', '안녕!'], 'when-to-use-banmal': ['won', '존댓말', '반말'],
  'topik-6-for-free-english': ['omr', '6급', '무료로 준비'], 'topik-6-for-free': ['graph', '6급', '무료로 준비'], 'which-topik-level-do-you-need-english': ['graph', '몇 급?', '필요한 급수'], 'which-topik-level-do-you-need': ['omr', '몇 급?', '필요한 급수'],
  'read-hangul-in-a-morning-english': ['won', 'ㄱㄴㄷㄹㅁ', 'ㅏㅑㅓㅕㅗ'], 'read-hangul-in-a-morning': ['board', '가나다', '한나절이면'],
  'travel-korean-survival-guide-english': ['chat', '이거 얼마예요?', '만 원이에요'], 'travel-korean-survival-guide': ['chat', '여기 어떻게 가요?', '쭉 가세요'],
  'eun-neun-vs-i-ga-english': ['won', '은/는', '이/가'], 'eun-neun-vs-i-ga': ['chat', '누가 왔어요?', '제가 왔어요'], 'how-to-learn-korean': ['board', '한국어', '한글 → 낱말 → 문법'],
  'reasons-intermediate': ['won', '-거든요', '-느라고', '-바람에'], 'recalling-with-deon': ['won', '-던', '-더라고요'], 'passive-and-causative': ['won', '열리다', '열게 하다'], 'confirming-what-you-heard': ['chat', '내일 쉬어요', '쉰다고요?'],
  'wanting-in-korean': ['won', '-고 싶다', '-았으면'], 'neunde-three-ways': ['won', '-는데'], 'guessing-in-korean': ['chat', '비가 올까요?', '올 것 같아요'],
};
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const INK = '#1B1512', W = 480, H = 300;
/* 그림마다 바탕색 셋 — 책 표지처럼 가라앉은 색. 이웃한 카드가 같은 색이 되지 않게 차례(i)로 돌린다 */
const BG = { won: ['#2F4F43', '#F6E9C8', '#8E4632'], omr: ['#26384F', '#DCE5EA'], chat: ['#C9DCE3', '#E9C9B8', '#41584C'], doc: ['#D3D9C6', '#3C4A5C', '#E6D3B1'], note: ['#E4B95B', '#5B6F8A'], books: ['#E8DDC8', '#39483F'], board: ['#2B4A3E'], graph: ['#E9D9BE', '#2C3F58'] };
const dark = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 3 + (n >> 8 & 255) * 6 + (n & 255)) / 10 < 140; };
/* 글자 폭 어림 — 한글 1, 로마자 · 숫자 .6, 띄어쓰기 · 문장부호 .33 */
const wid = (s) => [...s].reduce((a, c) => a + (/[가-힣ㄱ-ㅎㅏ-ㅣ㉠-㉿✓…→]/.test(c) ? 1 : /[A-Za-z0-9~]/.test(c) ? 0.62 : 0.34), 0) * 0.95;
const fit = (s, w, max) => Math.min(max, w / wid(s));
const t = (s, x, y, z, f, o = '') => `<text x="${x}" y="${y}" font-size="${z.toFixed(1)}" fill="${f}" ${o}>${e(s)}</text>`;
const D = {
  won(l, bg) {
    const mx = Math.max(...l.map((s) => [...s].length)), ink = dark(bg) ? '#FFFDF6' : INK, ln = dark(bg) ? 'rgba(255,255,255,.34)' : 'rgba(142,70,50,.42)', n = mx < 5 ? 6 : mx + (mx > 7 ? 1 : 2), c = W / n, gap = c * 0.2, rh = c + gap, rows = Math.ceil(H / rh) + 1;
    const top = (H - (l.length * rh - gap)) / 2, r0 = Math.ceil(top / rh), y0 = top - r0 * rh; let s = '';
    for (let r = 0; r < rows; r++) { const y = y0 + r * rh; s += `<path d="M0 ${y.toFixed(1)}H${W}M0 ${(y + c).toFixed(1)}H${W}${Array.from({ length: n - 1 }, (_, k) => `M${((k + 1) * c).toFixed(1)} ${y.toFixed(1)}v${c.toFixed(1)}`).join('')}"/>`; }
    const off = Math.floor((n - Math.max(...l.map((x) => [...x].length))) / 2);
    return `<g stroke="${ln}" fill="none">${s}</g>` + l.map((x, i) => [...x].map((ch, k) => (ch === ' ' ? '' : t(ch, ((k + off + 0.5) * c).toFixed(1), (top + i * rh + c * 0.76).toFixed(1), c * 0.72, ink, 'text-anchor="middle"'))).join('')).join('');
  },
  omr([a, b], bg) {
    const d = dark(bg), ink = d ? '#fff' : INK, on = [1, 3, 0, 2, 1, 2]; let s = '';
    for (let r = 0; r < 6; r++) { s += t(r + 1, 318, 82 + r * 40, 15, '#8a7f73', 'text-anchor="middle"'); for (let k = 0; k < 4; k++) s += `<rect x="${336 + k * 29}" y="${64 + r * 40}" width="17" height="26" rx="8.5" fill="${on[r] === k ? INK : 'none'}" stroke="${on[r] === k ? INK : '#c0573a'}" stroke-width="1.5"/>`; }
    return `<rect x="296" y="36" width="160" height="300" fill="#FFFDF8"/><path d="M296 52h160" stroke="#c0573a" stroke-width="2"/>${s}` + t(a, 32, 222, fit(a, 244, 72), ink) + t(b, 34, 260, fit(b, 240, 26), ink, 'opacity=".8" style="font-weight:600"');
  },
  chat([a, b], bg) {
    const za = fit(a, 290, 44), wa = wid(a) * za + 52, zb = fit(b, 290, 44), wb = wid(b) * zb + 52;
    return `<path d="M52 118l-14 34 40-18z" fill="#fff"/><rect x="32" y="44" width="${wa.toFixed(0)}" height="92" rx="20" fill="#fff"/>` + t(a, (32 + wa / 2).toFixed(0), (90 + za * 0.35).toFixed(0), za, INK, 'text-anchor="middle"') +
      `<path d="M428 238l14 34-40-18z" fill="${INK}"/><rect x="${(448 - wb).toFixed(0)}" y="164" width="${wb.toFixed(0)}" height="92" rx="20" fill="${INK}"/>` + t(b, (448 - wb / 2).toFixed(0), (210 + zb * 0.35).toFixed(0), zb, '#FFE7B0', 'text-anchor="middle"');
  },
  doc([a, ...l]) {
    return `<rect x="84" y="36" width="312" height="300" fill="#FFFDF8"/>` + t(a, 240, 88, fit(a, 230, 32), INK, 'text-anchor="middle"') + `<path d="M108 108h264" stroke="${INK}" stroke-width="2.5"/>` +
      l.map((x, i) => t(x, 110, 146 + i * 46, 19, '#5c5148', 'style="font-weight:600"') + `<path d="M108 ${162 + i * 46}h264" stroke="#d9d2c6"/><rect x="216" y="${134 + i * 46}" width="${[84, 58, 70][i % 3]}" height="11" rx="2" fill="#e6dfd2"/>`).join('') +
      `<g fill="none" stroke="#C8452B" stroke-width="3.5"><circle cx="338" cy="236" r="29"/></g>` + t('확인', 338, 244, 21, '#C8452B', 'text-anchor="middle"');
  },
  note(l) {
    const y0 = 150 - (l.length - 1) * 31;
    return `<rect x="62" y="0" width="418" height="300" fill="#FFFDF8"/><path d="M62 ${[30, 92, 154, 216, 278].join('H480M62 ')}H480" stroke="#cfdbe2" stroke-width="1.5"/><path d="M112 0V300" stroke="#dc8f7c" stroke-width="1.5"/>` + [60, 150, 240].map((y) => `<circle cx="87" cy="${y}" r="8" fill="#e4dccd"/>`).join('') +
      l.map((x, i) => t(x, 134, (y0 + i * 62 + 14).toFixed(0), fit(x, 318, 42), INK)).join('');
  },
  books(l) {
    const w = l.length === 3 ? 136 : 158, h = w * 1.42, g = 16, x0 = (W - (l.length * w + (l.length - 1) * g)) / 2;
    return l.map((x, i) => `<rect x="${x0 + i * (w + g) + 4}" y="${54 + 5}" width="${w}" height="${h}" fill="rgba(0,0,0,.16)"/><image href="/assets/books/${x}/cover-sm.jpg" x="${x0 + i * (w + g)}" y="54" width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice"/>`).join('');
  },
  board([a, b]) {
    return `<rect x="0" y="270" width="480" height="30" fill="#A9764A"/><rect x="52" y="262" width="54" height="9" rx="2" fill="#fff"/><rect x="116" y="262" width="34" height="9" rx="2" fill="#F2C14E"/><g fill="none" stroke="#F4F1E6" stroke-width="3.5" stroke-linecap="round"><circle cx="420" cy="58" r="28"/><path d="M420 58V40M420 58l12 8"/></g>` + t(a, 40, 168, fit(a, 390, 88), '#F9F6EA') + `<path d="M42 188H${(42 + wid(a) * fit(a, 390, 88)).toFixed(0)}" stroke="#F2C14E" stroke-width="4" stroke-linecap="round"/>` + t(b, 42, 230, 25, '#F9F6EA', 'opacity=".85" style="font-weight:600"');
  },
  graph([a, b], bg) {
    const d = dark(bg), ink = d ? '#fff' : INK;
    return `<g>${[64, 100, 88, 142, 184].map((h, i) => `<rect x="${268 + i * 38}" y="${262 - h}" width="26" height="${h}" fill="${i === 4 ? '#E8642C' : d ? 'rgba(255,255,255,.34)' : 'rgba(27,21,18,.26)'}"/>`).join('')}<path d="M256 262H460" stroke="${ink}" stroke-width="2.5"/></g>` + t(a, 32, 222, fit(a, 212, 66), ink) + t(b, 34, 260, fit(b, 208, 25), ink, 'opacity=".8" style="font-weight:600"');
  },
};
/** i = 쪽에서 몇 번째 카드인지(색 돌리기) */
export function blogCover(id, word, i = 0) {
  const [k, ...l] = C[id] || ['won', ...word.split(/ (?:vs|·) /).slice(0, 3)], bg = BG[k][i % BG[k].length];
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" font-weight="800" letter-spacing="-.5"><rect width="${W}" height="${H}" fill="${bg}"/>${D[k](l, bg)}</svg>`;
}
