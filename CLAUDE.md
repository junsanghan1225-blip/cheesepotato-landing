# CLAUDE.md — 치즈감자(everykoreans.com) 작업 약속

이 저장소에서 일하는 Claude 가 **맨 먼저 읽는 파일**이다. 여기 적힌 것은 운영자와 이미 정한 약속이다.
모르는 것이 생기면 짐작하지 말고 물어본다.

## 1. 무엇인가

- **everykoreans.com** — 한국어 학습 사이트(치즈감자). 운영자: 에브리코리안즈(개인사업자).
- **빌드 없는 정적 사이트.** `main` 에 머지하면 1~2분 뒤 GitHub Pages 가 올린다.
- 화면의 중심: `index.html`(마크업 · CSP) · `app.js`(메뉴 · 첫 화면) · `app.module.js`(거의 모든 화면) ·
  `app-views.css`. 자료는 `*.js`(courses · sentences · topik · eps · glossary …).
- 서버: **Supabase**(프로젝트 ref `tjgoevtvobvmlyefgxel`) — 로그인 · 표 · Edge Functions(`supabase/functions/`).
  결제: **Polar**(`billing.js`, 웹훅 `supabase/functions/polar-webhook` — 2026-10-03 Paddle 거절 → Polar 승인). AI 쓰기 채점: `grade-writing`(Gemini).
- 분석: GTM `GTM-K4Z87SVS` · GA4 `G-4KF487RTZT` · Clarity(`analytics.js`). 이 id 들은 비밀이 아니다.
- 자세한 설명은 `README.md`, 문서 지도는 `docs/README.md`. 앱(안드로이드)은 따로 저장소 `cheesepotatoapp`.

## 2. 운영자와 일하는 법

- **한국어로, 쉬운 말로, 결론 먼저.** 운영자는 개발자가 아니다. 파일 이름 · 함수 이름보다 「무엇이 바뀌고
  무엇을 하면 되는지」를 말한다. 운영자가 직접 할 일은 번호를 매겨 단계별로.
- **일은 크게 묶어서**(운영자 2026-10-27 「크게 크게 · 하루 작업량 많아도 된다」): 책 여러 권 · 지시문 · 출고를 한 번에 묶어 한다. 막히는 결정은 월요일에 한꺼번에 묻는다(`docs/ops/weekly-plan.md`).
- **크레딧을 아낀다.** 문항 · 글 · 번역처럼 양이 많은 콘텐츠는 **안티 그래비티**(다른 AI)에게 맡긴다 —
  Claude 는 지시문(`docs/antigravity/antigravity-*.md`)을 쓰고, 올라온 결과를 검토해 넣는다.
  작은 수정 여러 번보다 한 번에 묶는다. 화면 확인(Playwright 스크린샷)은 꼭 필요한 곳만.
- **시킨 것만 한다.** 요청 밖의 개선은 하지 말고 「이런 것도 있다」고 한 줄로 제안만 한다.
  요청이 두 가지로 읽히면 짐작하지 말고 먼저 묻는다.
- **운영자에게 파일을 보낼 때는 업무 형식 이름**(2026-10-17): `에브리코리안즈_문서종류_번호_제목_구분_버전_날짜.확장자` — 예 `에브리코리안즈_도서검수본_01_한국어첫걸음워크북_속지_v0.3_20261017.pdf`. `interior-review.pdf` 같은 작업용 이름 그대로는 보내지 않는다.
- **복사해서 붙여 넣는 글(HTML 복사판)은 한 장으로 모아 보낸다**(운영자 2026-10-27): `node tools/copy-hub.mjs <파일.html> [그림 폴더]` — 쓰레드 · 교사 · KDP · 쿠팡 · ISBN · 판매처 글이 탭으로 들어 있다. 새 복사판이 생기면 이 도구에 탭으로 더한다(따로 한 파일로 보내지 않는다).
- **「이미 있나 · 연결됐나 · 할 수 있나」를 답하기 전에 저장소부터 찾는다**(운영자 2026-10-27 「이런 일 없게 해」 — 쓰레드 올리기가 이미 자동화돼 있는데 「못 한다 · 새로 만들어야 한다」고 잘못 말했다). 도구 목록이나 기억만 보고 「없다 · 못 한다」고 하지 않는다. 먼저 `grep -ril <키워드> docs tools .github` 로 `docs/ops/` · `tools/` · `.github/workflows/` 를 찾고, 거기서 확인한 뒤에 답한다. 대화가 압축된 뒤에는 요약에 없는 것이 「없는 것」이 아니다. 자동화 · 연결 현황은 `docs/ops/automations.md` 에 한 줄씩 모아 둔다.
- **운영자가 「최종」이라고 한 것 · 끝난 것은 무조건 저장한다**(운영자 2026-11-02 「내가 최종이라고 끝난 건 무조건 저장해놔」): ① 최종 파일(PDF · 표지 · 엑셀 · 복사판 등)은 **그때 바로 SendUserFile 로 보내** 운영자 쪽에 남긴다(대화 첨부가 곧 소장본 — 저장소는 공개라 파는 PDF 를 올리지 않는다). 표지 · 작은 그림 파일은 **구글 드라이브에도 그때그때 올린다**(운영자 2026-11-11 「최종으로 확정된 건 드라이브에 올려」) — 폴더 「에브리코리안즈 출판 도서 › 보도자료 및 표지·ISBN」(id `18WPzmZ6OXg_iDYyytID8rmMnCa5bln0a`), 업무 형식 이름에 `_최종_`을 넣는다. ② 책은 `tools/book-factory.mjs` 가 장부(`docs/ops/book-ledger.json`)의 `last`(버전 · 쪽수 · sha256 · 만든 시점 커밋 · 파일 이름)에 남긴다 — 파일이 없어져도 그 커밋으로 다시 만들면 쪽수 · 내용이 같다. ③ 판매처에 올린 판(`registered`)은 올릴 때의 파일 이름 · 쪽수를 장부에 적는다. 큰 PDF 는 구글 드라이브 연결로 못 올린다(한 번에 보낼 수 없음) — 운영자가 받은 첨부를 자기 드라이브에 보관한다.
- 결과는 정직하게. 확인 못 한 것은 「확인 못 했다」고 말한다. 추측을 사실처럼 말하지 않는다.

### 운영자의 짧은 말 → 정해진 순서 (매번 다시 생각하지 않는다)
| 운영자 말 | Claude 가 하는 것 |
|---|---|
| 「머지해줘」 | `node tools/preflight.mjs` → 커밋 · 푸시 → PR → CI 초록불 → squash 머지(`expectedHeadSha`) → 작업 브랜치를 새 main 으로 다시 세움(`git checkout -B <브랜치> origin/main && git merge -s ours origin/<브랜치>` → 푸시). 「머지해줘」가 없으면 PR 까지만. |
| 「안티가 올렸어」 | `node tools/ag-status.mjs` → 🆕 인 브랜치만 → 그 지시서의 「지킬 것」대로 검토(다른 칸 안 바뀜 · 사실 · 기출) → 고칠 것은 고쳐 넣음 → 생성 도구 · 자국 → PR → `docs/antigravity/STATUS.md` 고침. 🆕 가 없으면 「아직 안 올라왔다」고 바로 말한다. |
| 「잘자」 · 「자라」(운영자가 쉬러 갈 때) | **오늘 한 일을 쉬운 말로 정리**(한 일 · 정한 것 · 남은 일 · 내일 할 일)하고 `docs/todo.md` 를 마지막으로 맞춘 뒤 푸시. 그 뒤에 인사. |
| 「SQL 돌렸어」 · 「배포했어」 · 「설정했어」 | `docs/todo.md` 운영자 줄을 「끝난 것」으로 → 그다음 단계를 말한다. |
| Clarity CSV · 숫자 판 캡처 | 나라 · 기기 · 입구 · 머문 시간 · 한 사람이 여러 번인지(유럽 — 쿠키 동의 전) 를 보고 이상한 것 · 고칠 것 1~3개. 숫자는 숫자 판이 기준. |
| 「앱 …」 | 앱 저장소 `/home/user/cheesepotatoapp`(없으면 add_repo) — 그 저장소 `AGENTS.md` 먼저. 앱 저장소엔 CI 가 없으니 `npx tsc --noEmit` 으로 확인. |
| 「이번 주 계획」 · 「다음 주 계획」(운영자가 주마다 계획을 세울 때) | `docs/ops/weekly-plan.md` 를 읽고(리듬: 월~수 책 사업 · 수~일 마케팅 · 웹 · 유지보수) 맨 아래 「이번 주」 칸을 고친다 — 일요일에 운영자가 주는 숫자 여섯 개로 다음 주 초안을 쓰고 운영자가 ✅ 한다. 막힌 일은 따로 적는다. |
| 새 기능 · 화면 요청 | `docs/prd.md` 범위 안인지 → 두 가지로 읽히면 묻기 → 만들기 → 390 · 1280 확인 → PR. |

### 일이 끝날 때마다 기록 (한 번에)
- 정한 것 → `docs/decisions.md` 맨 아래 한 줄. 갈래가 바뀌면 → `docs/status.md` 그 갈래 줄.
- 할 일 → `docs/todo.md`(새로 생긴 운영자 할 일은 여기에 — 채팅에만 두지 않는다). 안티 → `docs/antigravity/STATUS.md`.
- 기록은 그 일의 PR 에 같이 넣는다(따로 PR 을 만들지 않는다).

### 읽는 것 줄이기 (운영자 2026-10-27 「md 가 너무 많다 · 크레딧」)
- 대화를 시작할 때 **다 읽는 것은 이 파일(CLAUDE.md)뿐.** `docs/todo.md` 는 맨 위 「작업 세 갈래」 표와 「운영자 — 급한 순서」만, `docs/status.md` · `docs/decisions.md` 는 **통째로 읽지 않고** `grep -n 키워드` 로 필요한 줄만(decisions 는 `tail -20`).
- 큰 문서(`docs/ops/isbn-forms.md` 49KB · `docs/plans/*` · `docs/antigravity/*` 지시서)는 그 일을 할 때만, 필요한 곳만 `sed -n` 으로.
- 문서가 커지면 끝난 것 · 옛 기록을 `docs/archive/` 로 옮긴다(`decisions.md` 는 2026-10-24 이후, `todo.md` 는 「끝난 것」을 거기로 — 한 달에 한 번, 「잘자」 때 크기를 보고). 새 md 파일은 꼭 필요할 때만 — 먼저 기존 문서에 한 줄 더하기.
- 큰 출력(책 JSON · 블로그 본문 · 긴 로그)은 찍지 않고 `| head` · 개수만. 같은 파일을 두 번 읽지 않는다.

## 3. 운영자가 시키기 전에는 절대 하지 않는 것

- **결제 켜기** — `billing.js` 의 `ON` 을 `true` 로 바꾸는 것. 바꾸는 순간 실제 결제가 열리고
  TOPIK 모의고사 2회차부터 잠긴다. (2026-10-04 운영자 「결제 켜줘」로 `true` — 끄는 것도 운영자가 시킬 때만)
- **비밀 값을 묻거나 적는 것** — Polar access token · 웹훅 secret(`POLAR_WEBHOOK_SECRET`), Supabase service key,
  Gemini key. 이것들은 운영자가 Supabase Secrets 에 직접 넣는다. 채팅 · 코드 · 커밋 어디에도 적지 않는다.
  (브라우저용 공개 값 — Polar 결제 링크 `buy.polar.sh/polar_cl_…`, Supabase anon key — 은 괜찮다.)
- **Supabase 에 직접 손대는 것** — SQL 은 `db/*.sql` 파일로 쓰고, 운영자가 SQL Editor 에서 돌린다.
  함수는 파일로 쓰고, 운영자가 대시보드에서 배포한다. 이미 있는 표(`ai_usage` 등)를 지우거나 바꾸지 않는다.
- **되돌릴 수 없는 일** — 파일 · 브랜치 삭제, `main` 에 직접 푸시, force push(자기 브랜치의 이미 머지된
  기록을 새 main 으로 다시 세울 때만 `--force-with-lease`), 녹음 파일(`assets/audio/`) 지우기.
- **사실을 지어내는 것** — 기관 · 전화번호 · 법 · 제도 · 요율, 실제 TOPIK/EPS 기출 문항. 문항은 전부 창작이고
  「기출 아님」을 지킨다.
- 커밋 · PR · 코드에 **모델 이름을 적는 것.**

## 4. 코드를 고칠 때의 규칙

- **자국(stamp):** 코드 · 자료 · CSS 를 고치면 반드시 `node tools/stamp.mjs && node tools/stamp.mjs --check`.
  빼먹으면 사용자 브라우저에 예전 파일이 남는다. **새 `.js` 파일을 불러오면 `tools/stamp.mjs` 의 `ASSETS`
  에도 넣는다.** 다른 브랜치(안티 그래비티)를 받을 때는 main 기준으로 자국을 다시 찍는다.
- **CSP:** `index.html` 에 인라인 `<script>` 를 넣지 않는다(CSP 에 unsafe-inline 이 없다). 새 외부 주소가
  필요하면 CSP 에 넣는다.
- **생성물은 손으로 고치지 않는다** — 원본을 고치고 도구를 돌린다.
  | 생성물 | 원본 → 도구 |
  |---|---|
  | `vi/` `ja/`(언어별 첫 쪽) `sentence/` `course/` `lesson/` `topik-*/` `eps-topik/` `dictionary/` `topik1-words/` `topik2-words/` `korean-word-for/` `blog/` `compare/` `sitemap*.xml` `wotd.js` | 자료 `*.js` · `blog.js` · `vocab-topik1.js` → `node tools/build-pages.mjs` |
  | `pricing.html` `terms.html` `refund.html` | `node tools/build-legal.mjs` |
  | `record/*.json` | `node tools/record-list.mjs` |
  | `index.html` 의 책 코너(`hm-books:start ~ end` 사이 — 첫 화면 책 · 블로그 카드) | `docs/shop.json` · `blog.js` → `node tools/build-home-books.mjs`(build-sheets · build-pages 가 같이 부른다, 검사는 `build-sheets --check` 에 들어 있음) |
  | `search-index.js`(첫 화면 검색 칸 색인) | 낱말 · 사전 · 문법 · 코스 · 쓰기 · 블로그 자료 → `node tools/build-search.mjs`(build-pages 가 끝에 같이 부른다) |
  | `db/add_qa_seeds.sql`(묻고 답하기 씨앗 질문) | `docs/qa-seeds.json` → `node tools/build-qa-seeds-sql.mjs` |
  | `grammar-words.js`(문법 「같이 알면 좋은 단어」) | `docs/grammar-words.json`(안티 그래비티 · Claude 검토) → `node tools/build-grammar-words.mjs` |
  | `grammar-usage.js`(문법 「쓰임 보기」 + 「블록으로 맞추기」 연습 문장) | 우리 자료(TOPIK · 읽기 · 낱말 예문) · `grammar-mark.js` · `docs/grammar-practice.json`(안티 · Claude 검토, 검사 `check-grammar-practice`) → `node tools/build-grammar-usage.mjs` |
  | `grammar-drill.js`(문법 「바꾸기」 문항) | 문법 이름(`sentences*.js`) · `tools/ko-conj.mjs` attach · `docs/grammar-drill-extra.json`(자동이 안 되는 것, 안티 · Claude 검토) → `node tools/build-grammar-drill.mjs` |
  | `path-map.js`(학습 길 — 레슨마다 붙일 문법) | `courses.js` · 문법 자료 · `docs/path-map.json`(사람이 고친 짝, 있으면 우선) → `node tools/build-path-map.mjs` |
  | `translate.js`(번역 연습 — 영어 → 한국어 한 줄씩) | `docs/translate.json`(안티 · Claude 검토, 지시 `docs/antigravity/antigravity-translate-task.md`) → `node tools/build-translate.mjs` |
  | `weave.js`(이야기 만들기 — 접속사 카드 · 이야기, 배우기 → 이야기 만들기) | `docs/weave.json`(안티 · Claude 검토, 지시 `docs/antigravity/antigravity-weave-task.md`, 검사 `check-weave`) → `node tools/build-weave.mjs` |
  | `grammar-topik.js`(문법 화면 「TOPIK 에서는 이렇게 써요」 — TOPIK 스타일 예문 태그, 문제 풀이 아님) | `docs/grammar-topik.json`(안티 · Claude 검토, 지시 `docs/antigravity/antigravity-grammar-topik-task.md`, 검사 `check-grammar-topik`) → `node tools/build-grammar-topik.mjs` |
  | `grammar-points.js`(문법마다 「짚을 점」 — 문법 화면 「짚을 점」 칸 + 수업 모드 ① 뜻 다음 점마다 한 장 + 확인 문제) | `docs/grammar-points.json`(안티 · Claude 검토, 지시 `docs/antigravity/antigravity-grammar-points-task.md`, 검사 `check-grammar-points`) → `node tools/build-grammar-points.mjs` |
  | `grammar-pairs.js`(헷갈리는 문법 비교 · 퀴즈) | `docs/grammar-pairs.json`(안티 · Claude 검토, 지시 `docs/antigravity/antigravity-grammar-fill-task.md`) → `node tools/build-grammar-pairs.mjs` |
  | 만든 쪽의 영어 안내(한 · 영 단추를 누르면 바뀌는 글) | `docs/i18n/pages-en.json`(한국어 → 영어 낱말표, `tools/lib/bi.mjs`) → `node tools/build-pages.mjs`(검사 `node tools/lang-walk.mjs`) |
  | `topik-refs/`(낱말 → 우리 TOPIK 문항의 쓰임 문장, 단어 한 장 「TOPIK에서」 탭) | `topik.js` · `topik2.js` · `topik-listening.js` · `topik-writing.js` · `vocab/data/*.json` → `node tools/build-topik-refs.mjs` |
  | `docs/i18n/strings.json`(화면 글자 목록) · `i18n-<언어>.js`(화면 번역 사전) | 코드의 t() · index.html data-en → `node tools/i18n-extract.mjs`; `docs/i18n/<언어>.json`(안티 번역) → `node tools/build-i18n.mjs`(검사 `check-i18n`) |
  | `expressions.js`(「단어」 표현 탭 — 사자성어 · 속담 · 관용 표현) | `vocab/data/expressions.json`(안티 · Claude 검토, 검사 `check-expressions`) → `node tools/build-expressions.mjs` |
  | `topik-reading/topik[12]-*.html`(TOPIK 읽기 묶음 쪽 120개 — 시험 번호별 20문제씩, 구글 대표 쪽. 한 문제 쪽은 주소만 살려 둠) | `topik.js` · `topik2.js` · `docs/topik-reading-how.json`(묶음마다 푸는 법 세 줄, 한 · 영) → `node tools/build-pages.mjs` |
  | `topik-writing/topik2-5[1-4]*.html`(TOPIK 쓰기 묶음 쪽 25개 — 51~53번 10문제씩 · 54번 5문제씩, 구글 대표 쪽. 한 문제 쪽은 주소만 살려 둠) | `topik-writing.js`(문항 · `TW_GUIDE` 쓰는 순서 · 표현 · 실수) → `node tools/build-pages.mjs` |
  | `app-data/`(앱이 읽는 코스 · 레슨 JSON — 앱은 이걸 받아 폰에 저장) | `courses*.js` · `app.module.js` 의 `MY_LEVEL_COURSES` · `docs/i18n/app-strings.json`(앱이 뽑은 화면 글자) · `docs/i18n/app-<언어>.json`(앱 번역) → `node tools/build-app-data.mjs`(build-pages 가 끝에 같이 부른다, 검사 `check-app-data`) |
  | `<id>-worksheet/` · `worksheets/`(인쇄용 학습지 + 정답지 · 목록. 손으로 쓴 `numbers-worksheet/` · `hangul-worksheet/` 는 제외) · `shop/`(상점 · 책 쪽) | `docs/worksheets/<id>.json`(안티 · Claude 검토, 모양 `docs/worksheets/_schema.md`, 검사 `check-sheets`) · `docs/shop.json`(상품 · 책, 계획 `docs/plans/books.md`) → `node tools/build-sheets.mjs` |
  | `books-out/`(책 PDF — 파는 파일이라 저장소에 안 둔다) | `docs/books/<id>.json`(책 틀) + `docs/worksheets/*.json` → `node tools/build-book.mjs <id>`(계획 `docs/plans/books.md`) |
  | `difficulty.js`(TOPIK 문항 난이도 1·2·3 — 안티가 매긴 값) | `docs/difficulty/<묶음>.json`(안티 · Claude 검토, 지시 `docs/antigravity/antigravity-difficulty-task.md`, 검사 `node tools/difficulty-list.mjs <묶음> --check`) → `node tools/build-difficulty.mjs` |
  | `bonus/`(책 QR 보너스 연습 — 단원마다 낱말 카드 · 퀴즈 · 빈칸 쪽, 책 QR 이 여는 곳) | `docs/bonus/<책 id>.json`(안티 · Claude 검토, 지시 `docs/antigravity/antigravity-bonus-task.md`, 검사 `check-bonus`) → `node tools/build-bonus.mjs` |
  | `assets/travel/korean-travel-pocket-guide-*.pdf`(여행 포켓 가이드 A4 PDF — 상황 7개 각각 + 전체 한 번에, 보통 · 3단계 비교) | `travel-data.js` · `travel-guide.html` → `node tools/build-travel-pdf.mjs` |
  | `assets/sheets/*.jpg`(학습지 · 시험지 · 레슨 키트의 실제 종이 그림 — 목록 쪽 카드) | 만든 쪽을 그대로 찍는다 → `node tools/build-sheet-thumbs.mjs [이름]`(새 학습지 · 시험지를 만들면 한 번) |
  | `podcast-episodes.json`(팟캐스트 올리기 쪽 에피소드 목록) | `docs/podcast/ep*.md`(대본) → `node tools/build-podcast.mjs` |
  | `ox-questions.js`(OX 퀴즈 `/ox/` 문항 — 일곱 갈래) | `vocab-topik1.js` · `grammar-pairs.js` · `expressions.js` + 숫자 · 높임말 규칙 → `node tools/build-ox.mjs` |
  | `vocab-topik1.js` · `vocab-topik2.js` · `vocab-topik2-ex/`(TOPIK II 예문 조각, 500개씩) | `vocab/data/topik1.json` · `topik2.json`(B급 이상만) → `node tools/build-vocab.mjs` |
- **책 표지 색은 안 겹치게**(운영자 2026-10-26 「앞으로 표지는 절대로 안 겹치게」): 새 책의 표지 색(`coverLevel.bg`)은 이미 있는 책들과 달라야 한다 — `node tools/check-cover-colors.mjs`(CI · preflight 에 들어 있음, 겹치면 실패), 빈 색은 `--suggest`. 예외는 이미 같은 보라로 나간 TOPIK II 책 여섯뿐.
- **검사:** 올리기 전에 **`node tools/preflight.mjs` 한 줄** — 자국 찍기 · 확인, 문법, CI(`check.yml`)의 검사 전부를 같은 차례로.
  첫 쪽 · `llms.txt` 의 숫자(문항 수 등)가 바뀌면 `check-geo` 가, 없는 문서 경로는 `check-docs` 가 알려 준다.
- **말투:** 코드 주석은 주변처럼 한국어로, 「왜」를 적는다. 사용자에게 보이는 글은 `t('한국어', 'English')` 로 둘 다.
- **리팩터링:** 코드를 옮기거나 지우는 일은 `docs/plans/web-refactor.md` 의 단계대로 한 번에 하나, 전 · 후로 `node tools/smoke.mjs`(주요 화면 오류 0) 를 돌린다.
- **디자인 약속 — 「선생님의 워크북」**(운영자 2026-10-28 「AI 티가 강하다 · 우리 스타일로」): 종이 느낌 바탕 · 검정 잉크 글자 · 주황은 포인트 한 곳만 · 얇은 줄 · 작은 모서리(5·8·10·12px 네 값). **하지 않는 것**: 이모지를 아이콘으로 쓰기, 큰 그림자 · 그라데이션 배경 · 알약 모양 · 기울인 카드, 가운데 정렬 큰 제목 + 같은 크기 카드 3칸 격자, 「NEW」 알약 남발. 대신 번호 붙은 차례 목록 · 표 · 왼쪽 정렬 글 · 책 속 실제 쪽 그림. 글은 줄표(—)와 「A, B, C」 세 개 나열, 「smarter · seamless · journey」 같은 광고체를 피하고 선생님 말투로 구체적으로.
- **책 쪽수는 모두 오른쪽 아래로**(운영자 2026-11-03 「왼쪽 오른쪽 정신이 없어 · 다음에 만들 때는 무조건 오른쪽으로 통일」): `tools/build-book.mjs` 의 왼쪽 쪽도 쪽 번호를 오른쪽 아래에 둔다. 새 책 틀 · 쪽 스타일을 만들 때도 왼쪽 아래에 쪽 번호를 두지 않는다.
- **목록 쪽 부품은 한 벌**(운영자 2026-12-28 「완벽하게 통일」): 목록 · 소개 쪽을 새로 만들거나 고칠 때 `hub.css` 의 `hk-*` 와 `tools/lib/hub-kit.mjs` 함수로 그린다 — 쪽마다 새 카드 · 단추 모양을 만들지 않는다.
- **종이(학습지 · 시험지 · 레슨 키트)와 블로그 표지도 한 벌**(운영자 2026-12-28): 종이는 `paper.css` 의 `.pp`(머리줄 · 제목 · 번호 붙은 칸 제목 · 얇은 줄), 쪽 머리는 `hub-kit.mjs` 의 `hkDoc`. 블로그 표지는 `tools/lib/blog-covers.mjs` — 새 글을 쓰면 표지 말을 한 줄 더한다. 글꼴은 Pretendard 하나.
- **화면 확인:** 화면을 바꾸면 폭 390px(폰)과 1280px(PC)에서 가로 스크롤 · JS 오류가 없는지 본다.

## 5. 어디를 보나 (2026-10-10 운영자 「작업 구조 향상」 — 문서 3층)

대화를 시작하면 **`docs/todo.md`(맨 위 「작업 세 갈래」: 책 출판 · 안티 그래비티 콘텐츠 · 앱) → 그 일의 갈래 줄(`docs/status.md` 를 grep)** 순서로 본다(통째로 읽지 않는다 — 위 「읽는 것 줄이기」). 지도는 `docs/README.md`.
| 무엇 | 어디 |
|---|---|
| 무엇을 · 누구에게 · 왜 | `docs/prd.md` (⚠ = 운영자가 정할 것) |
| 언제 · 숫자 | `docs/roadmap.md` — **새 일을 시작하기 전에 먼저 읽는다** |
| 정한 것 한 줄씩 | `docs/decisions.md` — 운영자가 무엇을 정하면 **맨 아래 한 줄** 더한다 |
| 갈래별 지금 상태(단어 · 레벨 · 반 · 길 · 언어 · 결제 …) | `docs/status.md` — 그 갈래 일을 하면 그 줄을 고친다 |
| 할 일 판(운영자 · Claude) | `docs/todo.md` — 끝나면 「끝난 것」으로 |
| 안티 진행 | `docs/antigravity/STATUS.md` — 「안티가 올렸어」면 이 표부터, 넣으면 표를 고친다 |
| 운영자 순서 · 갈래 계획 · 지난 계획 | `docs/ops/` · `docs/plans/` · `docs/archive/` |

꼭 기억할 지금 사실(자세한 것은 status):
- 결제 **켜짐**(2026-10-04, Polar) — Pro 월 $4.99 · 연 $39 · 시험 패스 $15. AI 한도: 쓰기 채점 **Pro 전용** 30(2026-10-28 무료 2 → 없음), 발음 · 도우미 무료 20 / Pro 100.
- 두 길: TOPIK 학생(치즈 0~6급) · 일반(감자 L0~L7). EPS 는 따로 선 갈래(지금 무료).
- 반은 숙제 · 복습용만 — 수업 · 결제를 사이트로 데려오지 않는다(Preply). 반 학생은 Pro 무료.
- 화면 말: 한 · 영 · 베트남 · 일본 · 중국 · 인도네시아 · 네팔 · 러시아 · 몽골어(켬). 학습 자료는 번역하지 않는다.
- 앱(cheesepotatoapp, 안드로이드 플레이 출시) — 앱 일은 그 저장소 `AGENTS.md` 먼저.
