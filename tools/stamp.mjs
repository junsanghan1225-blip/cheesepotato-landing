/* 배포해도 예전 코드가 도는 것을 막는다.
 *
 *   node tools/stamp.mjs           자국을 새로 찍는다
 *   node tools/stamp.mjs --check   찍힌 자국이 지금 내용과 맞는지만 본다
 *
 * GitHub Pages 는 우리가 캐시 머리글을 못 정한다. 그래서 app.js 를 그냥
 * 부르면 배포한 뒤에도 브라우저가 한동안 예전 파일을 쓴다. 실제로 겪었다 —
 * 고쳐서 올렸는데 「그대로인데?」 하는 일이 났다.
 *
 * 주소 뒤에 ?v=… 를 붙이면 내용이 바뀔 때마다 주소가 바뀌므로 브라우저가
 * 새로 받는다. 안 바뀌면 주소도 그대로라 캐시를 그대로 쓴다.
 *
 * **모듈이 부르는 파일까지 같이 찍는다.** app.module.js 만 찍으면 그 안의
 * import './sentences.js' 는 예전 주소 그대로라, 새 코드가 예전 자료를 읽는
 * 어정쩡한 상태가 된다. 그게 더 나쁘다 — 코드는 새것이라 오류도 안 난다.
 *
 * 자국은 **내용에서 뽑는다.** 날짜나 회차로 찍으면 안 바뀐 파일까지 새로
 * 받게 되고, 손으로 올리는 값이면 잊어버린다.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/* 자국을 찍을 파일. 브라우저가 주소로 받아 가는 것만 넣는다. */
const ASSETS = [
  'hub.css',      /* 목록 쪽 부품 한 벌 — 앱 화면(길 · EPS · 코스)도 같이 쓴다. 만든 쪽은 hub-kit 이 내용 해시를 따로 찍는다 */
  'download.js',   /* 낱말 · 문법 내려받기 문(/download/) */
  'tw-list.js',    /* TOPIK 쓰기 쪽(/topik-writing/) 문항 고르기 — 번호 탭 · 찾기 · 정렬 */
  'bookflip.js',  /* 책 쪽 표지 → 미리보기 쪽 넘기기 */
  'reviews.js',    /* 책 쪽 별점 · 리뷰, 감사 쪽 리뷰 쓰기(db/add_book_reviews.sql) */
  'subscribe.js',  /* 책 쪽 · 학습지 쪽 이메일 받기 칸(db/add_email_leads.sql) */
  'podcast.js',   /* 팟캐스트 올리기 쪽(운영자 전용) — 브라우저가 옛 파일을 들고 있으면 새 표지가 안 보인다 */
  'early.js', 'app.js', 'app.module.js', 'analytics.js', 'sale.js', 'gtm.js', 'course-icons.js', 'billing.js', 'audio-key.js',
  'courses.js', 'courses-lite.js', 'courses-grammar.js', 'courses-grammar-beginner.js',
  'glossary.js', 'gloss-find.js',
  /* 「단어」 화면(#words) — 화면 코드와 자료(tools/build-vocab.mjs 생성물). 그 화면을 열 때만 받는다. */
  'words.js', 'vocab-topik1.js', 'vocab-topik2.js',
  /* 게임 「단어 블록 쌓기」(#blocks) — 그 게임을 열 때만 받는다. */
  'word-blocks.js',
  /* 게임 「스피드 퀴즈」(#quiz) · 「숫자 읽기」(#num) — app.module.js 에서 떼어 냄(웹 리팩터링 3단계). 그 게임을 열 때만 받는다. */
  'games-quick.js',
  /* 반 · 숙제 화면(#learn/class) — app.module.js 에서 떼어 냄(웹 리팩터링 4단계). 반 화면을 열 때 · 반 학생이 첫 화면을 볼 때만 받는다. */
  'class-hw.js',
  /* 메모장 블록 편집기(그리기 · 고치기) — app.module.js 에서 떼어 냄(웹 리팩터링 4단계). 메모장 블록을 처음 그릴 때 받는다. */
  'note-editor.js',
  /* 수업 모드(화면 공유용 한 장씩 — 문법 화면 「수업 모드」 단추 · 주소 끝 /class) — 그 단추를 처음 누를 때만 받는다. CSS 는 class-mode.js 가 붙인다. */
  'class-mode.js', 'class-mode.css', 'class-mode-page.js',   /* 정적 쪽(문법 학습지) 수업 모드 단추 — 주소 자국은 build-worksheets 가 내용으로 찍는다 */
  /* 게임 「초성 퀴즈」(#chosung) · 「오늘의 감자들」(#potdle) — 그 게임을 열 때만 받는다. */
  'chosung.js', 'potdle.js',
  /* 「단어」 표현 탭(사자성어 · 속담 · 관용 표현, tools/build-expressions.mjs) — 그 탭을 열 때만 받는다. */
  'expressions.js',
  /* 반 QR(qrcode-generator, MIT) — 선생님이 QR 칸을 열 때만 받는다. */
  'qrcode-lib.js',
  /* 화면 번역 사전(tools/build-i18n.mjs) — 그 언어를 고를 때만 받는다 */
  'i18n-vi.js', 'i18n-ja.js', 'i18n-zh.js', 'i18n-id.js', 'i18n-ne.js', 'i18n-my.js', 'i18n-ru.js', 'i18n-mn.js', 'i18n-pt.js', 'i18n-uz.js',
  /* 레벨 아이콘(감자 · 치즈) — 내 코스 · 첫 화면 · 레벨테스트 결과가 쓴다. */
  'levels.js',
  /* 동화책(#learn/stories) 자료 — 그 갈래를 열 때만 받는다. */
  'stories.js',
  /* 첫 화면 검색 칸의 색인(tools/build-search.mjs 생성물) — 검색 칸을 처음 누를 때 받는다. */
  'search-index.js',
  'search-tr.js',
  /* 정적 쪽(사전 · 문제 쪽)의 🔊 · 보기 채점 — 그 쪽들은 build-pages.mjs 가 이 파일 내용으로 따로 자국을 붙인다. */
  'page.js',
  /* 책 QR 보너스 연습 쪽(tools/build-bonus.mjs)의 카드 · 퀴즈 · 빈칸 — 쪽마다 build-bonus 가 내용 해시를 주소에 붙인다. */
  'bonus.js',
  /* TOPIK II 예문 조각(vocab-topik2-ex/<n>.js) — 조각 수가 묶음마다 늘어 폴더에서 읽는다. 주소는 app.module.js 가
     vocab-topik2.js 의 자국을 그대로 빌려 쓴다(한 자국이 모든 파일에 같으니 조각이 바뀌면 그 주소도 바뀐다). */
  ...(existsSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'vocab-topik2-ex'))
    ? readdirSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'vocab-topik2-ex')).filter((f) => f.endsWith('.js'))
      .sort((a, b) => parseInt(a) - parseInt(b)).map((f) => `vocab-topik2-ex/${f}`) : []),
  /* 국어사전 화면(#dictionary)의 "더 보기" 자료(뜻풀이·예문). glossary.js
     처럼 늘 받는 파일이 아니라 그 화면을 열 때만 따로 받는다. */
  'glossary-senses.js', 'glossary-examples.js',
  // 홈 화면 "오늘의 단어" 카드 자료. 사전이 늘 때마다 값이 바뀐다.
  'wotd.js',
  'grammar.js', 'grammar-en.js', 'grammar-find.js', 'grammar-mark.js',
  /* 언어팩. 화면이 필요할 때만 부르지만, 부를 때 자국이 없으면 예전 것을
     쥔 채로 새 뜻풀이를 못 받는다. */
  'glossary-ja.js', 'glossary-zh.js', 'glossary-vi.js', 'glossary-ru.js',
  'glossary-es.js', 'glossary-fr.js', 'glossary-ar.js', 'glossary-mn.js',
  'glossary-id.js',
  'courses-grammar-detailed.js', 'numbers.js', 'reading.js', 'convo.js', 'travel-data.js',
  'courses-beginner-stage1.js', 'courses-beginner-stage2.js', 'courses-beginner-stage3.js',
  'courses-beginner-stage4.js', 'courses-beginner-stage5.js', 'courses-beginner-stage6.js',
  'courses-beginner-extra.js',
  'sentences.js', 'sentences-beginner.js', 'sentences-intermediate.js',
  /* 문법 「바꾸기」 문항 — tools/build-grammar-drill.mjs 생성물. 문법 표현 화면을 열 때 받는다. */
  'grammar-drill.js', 'grammar-usage.js', 'grammar-use.js', 'grammar-practice-beginner.js', 'grammar-practice-intermediate.js', 'grammar-practice-advanced.js', 'grammar-words.js', 'grammar-pairs.js', 'path-map.js', 'translate.js', 'weave.js', 'weave-link.js', 'grammar-topik.js', 'grammar-points.js', 'grammar-native.js',
  /* topik.js 는 TOPIK I 읽기, topik2.js 는 TOPIK II 읽기,
     topik-writing.js 는 쓰기, topik-listening.js 는 듣기다. 이름이 비슷해
     한쪽만 넣기 쉬운데, 빠진 쪽은 자국이 안 바뀌어 고쳐 올려도 예전
     문항이 그대로 나온다. */
  'insta-pick.js', 'topik.js', 'topik2.js', 'topik-writing.js', 'topik-listening.js', 'difficulty.js', 'eps.js',
  // TOPIK 읽기 "문제 풀이 영상" id 목록. 영상 하나 추가할 때마다 이
  // 파일도 바뀌므로 같이 자국을 찍어야 새 목록을 브라우저가 받는다.
  'topik-video.js',
  // 레벨 테스트의 자체 제작 문제(전체·읽기·쓰기·듣기 목적). TOPIK 목적만
  // 위 topik.js 등 기존 자료를 그대로 쓴다.
  'leveltest-overall.js', 'leveltest-reading.js', 'leveltest-writing.js', 'leveltest-listening.js',
  /* 화면 상자 안에서만 쓰는 CSS. index.html 이 갈라 받는다(app-views.css
     머리말 참고) — 자국이 없으면 고쳐 올려도 예전 모양이 그대로 남는다. */
  'app-views.css',
  'vendor/pretendard.css', 'vendor/pressstart2p.css', 'vendor/ibm-plex-kr.css',
  /* 들여온 남의 라이브러리도 넣는다. 자주 안 바뀌지만, 바뀌었을 때 예전
     것이 남아 있으면 원인을 찾기가 제일 어렵다. */
  'vendor/supabase-js.js', 'vendor/xlsx.js',
  /* 3D 시험장(/exam-room/) — 자국이 박힌 주소로 받아 가야 옛 파일이 안 남는다 */
  'exam-room.js', 'vendor/three.module.min.js',
  /* 햄스터 OX 퀴즈(/ox/) */
  'ox.js', 'ox-questions.js', 'leave-nudge.js',  /* 시험장 · OX 에서 손님이 나갈 때 로그인 안내 한 번 */
  'lesson-kit.js',  /* 레슨 키트 쪽(/lesson-kit/) 인쇄 단추 · 수업 화면 넘기기 — 쪽은 build-lesson-kit 이 내용 해시로 ?v= 를 붙인다 */
];
/* 자국이 박히는 파일. index.html 의 script·link 와, 모듈끼리 부르는 import. */
/* glossary.js 도 자국을 박는 자리다 — 그 안의 GLOSS_LANGS 가 언어팩 주소를
   들고 있다. 생성물이라 build-glossary 를 돌린 뒤에 stamp 를 돌려야 한다. */
const HOSTS = ['index.html', 'early.js', 'app.module.js', 'app.js', 'courses.js', 'sentences.js', 'glossary.js',
               'grammar-find.js', 'podcast.html', 'download/index.html', 'exam-room/index.html', 'exam-room.js', 'ox/index.html', 'ox.js'];

const V = /\?v=[0-9a-f]{8}/g;
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const bare = (s) => s.replace(V, '');   // 자국을 뗀 알맹이

/* 알맹이만 모아 해시를 낸다. 자국을 뗀 뒤에 재므로 몇 번을 돌려도 같은 값이
   나온다 — 안 그러면 찍을 때마다 값이 바뀌어 영영 안 끝난다. */
const hash = createHash('sha256');
for (const f of ASSETS) { hash.update(f); hash.update(bare(read(f))); }
const stamp = hash.digest('hex').slice(0, 8);

/* 자국을 다시 찍는다. 이미 있던 것은 떼고 새로 붙인다. */
function restamp(text) {
  let out = bare(text);
  for (const f of ASSETS) {
    // index.html 의 src="app.js" · href="vendor/…css" · href="/vendor/…css"
    out = out.replaceAll(`"${f}"`, `"${f}?v=${stamp}"`);
    out = out.replaceAll(`"/${f}"`, `"/${f}?v=${stamp}"`);
    // 모듈끼리 부르는 import … from './topik.js'
    out = out.replaceAll(`'./${f}'`, `'./${f}?v=${stamp}'`);
  }
  return out;
}

const check = process.argv.includes('--check');
let stale = [];
for (const f of HOSTS) {
  const now = read(f);
  const next = restamp(now);
  if (now === next) continue;
  if (check) stale.push(f);
  else writeFileSync(join(ROOT, f), next);
}

if (check) {
  if (stale.length) {
    console.error(`자국이 낡았다 (v=${stamp} 이어야 한다): ${stale.join(', ')}`);
    console.error('node tools/stamp.mjs 를 돌리고 함께 커밋할 것.');
    process.exit(1);
  }
  console.log(`자국 v=${stamp} — 맞다.`);
} else {
  console.log(`자국 v=${stamp} 을 ${HOSTS.length}개 파일에 찍었다.`);
}
