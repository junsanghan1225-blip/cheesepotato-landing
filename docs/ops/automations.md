# 자동화 · 연결 현황 (Claude 가 「할 수 있나 · 이미 있나」 답하기 전에 먼저 보는 곳)

새 자동화를 만들거나 연결하면 여기에 한 줄 더한다. 비밀 값(토큰)은 적지 않고 **이름과 둔 곳**만 적는다.

| 무엇 | 어떻게 | 열쇠(이름 · 둔 곳) | 켜기 | 자세히 |
|---|---|---|---|---|
| 안티 올림 확인(1시간마다, 매시 25분) | Claude 예약 작업 「안티 올림 확인 (1시간마다)」(claude.ai/code 예약 작업, 2026-12-15) — 새 세션이 `node tools/ag-status.mjs` → 🆕 없으면 바로 끝, 있으면 「안티가 올렸어」 순서대로 검토 · PR 까지(머지 안 함) | 없음(세션의 GitHub 연결) | 켜짐 — 끄기: claude.ai/code 예약 작업에서 끄기, 또는 Claude 에게 「안티 확인 꺼줘」 | 운영자 「안티가 올리면 자동으로 · 1시간에 한 번씩」 |
| 인스타 하루 4번 올리기 | `tools/insta-post.mjs` · `.github/workflows/insta-post.yml` | `IG_TOKEN` · GitHub Secrets | 변수 `INSTA_AUTO=on` | `docs/ops/insta-auto.md` |
| 인스타 스토리 · 스레드(그날 게시물 겸) | 같은 도구 `story` · `threads` | `IG_TOKEN` · `THREADS_TOKEN` · GitHub Secrets | 인스타와 같이 | 같은 문서 「스토리 · 스레드」 |
| 쓰레드 책 홍보 글 7개(하루 1개, KST 21:07) | `tools/threads-promo.mjs` · `.github/workflows/threads-promo.yml` · 그림 `assets/promo/` | `THREADS_TOKEN` | 기본 켜짐(끄기: 변수 `THREADS_PROMO=off`) | 같은 문서 「책 홍보 쓰레드 글」 |
| 쓰레드 선생님 홍보 글 3개(1 · 3 · 6번, KST 21:37) | `tools/threads-promo.mjs --set teachers` · 같은 워크플로 | `THREADS_TOKEN` | 기본 켜짐(끄기: `THREADS_PROMO=off`) | 원본 `docs/ops/teacher-posts.json` — 쓰레드가 적힌 글 중 영어 본문 있는 것만. 5번(짧은 한국어)은 인스타 스토리용이라 자동에서 뺌 |
| 정확한 시간에 깨우기 | cron-job.org → GitHub | GitHub 세부 토큰 | — | `docs/ops/insta-auto.md` |
| Polar 상품 · 결제 링크 · 감사 쪽 주소 | `tools/polar-publish.mjs` · `polar-bundle.mjs` · `polar-links.mjs` | Polar 토큰 · 환경 시크릿(Node 에 `NODE_USE_ENV_PROXY=1`) | 명령 | `docs/ops/polar-api.md` |
| 주간 점검(월요일 한국 07:30) | `tools/site-audit.mjs` · `.github/workflows/site-audit.yml` | 없음(기본 GITHUB_TOKEN) | 기본 켜짐(끄기: 변수 `SITE_AUDIT=off`) | 사이트를 폰 · PC 로 열어 JS 오류 · 깨진 링크 · 접근성 · 가로 스크롤 · 쪽 무게 · 검색 기본을 모아 이슈 「[주간 점검]」을 연다(지난주 것은 닫음). 손으로: `node tools/site-audit.mjs --fast` |
| 자동화 실패 알림(매일 한국 08:40) | `.github/workflows/watchdog.yml` | 기본 GITHUB_TOKEN 만 | 기본 켜짐(끄기: 변수 `WATCHDOG=off`) | 어제 아침부터 실패한 자동화가 있으면 이슈 「[자동화 실패 알림]」을 열고(메일 · 앱 알림), 없으면 열린 이슈를 닫는다 |
| 블로그 · 팟캐스트 · 쇼츠 · 분석 · 알림 | `.github/workflows/` 의 blog-* · podcast-post · shorts-post · analytics-daily · daily-reminder · downloads-sync · indexnow | 각 workflow 머리말 참고 | 각 workflow | 각 workflow 머리말 |
| 이메일 모으기 · 책 리뷰 | `subscribe.js` · `reviews.js` → Supabase(공개 키, 넣기만 가능) | 없음(공개 anon 키) | 켜짐 | `docs/db/` · `docs/ops/reviews.md` |
| 책 공장(책 PDF · 최종 검수 자동 검사 · 표지 · zip) | `node tools/book-factory.mjs <책 id>` · `--all` / 검사만 `tools/check-book-pdf.mjs` · 장부 `docs/ops/book-ledger.json` | 없음 | 켜짐(손으로 돌림) | `docs/plans/books.md` 8 |

**없는 것(2026-10-27 기준)**: KDP · 예스24 · 쿠팡 올리기(운영자가 화면에서 직접 — 올리기 API 없음) · 구매자별 워터마크.
| 매일 아침 「오늘 계획」 | 한국 8:07 새 대화로 오늘 숫자 · 할 일 3개(운영자 1 + Claude 2) 알림 | 예약 작업 `trig_019Ucr3Go8DG2iDEfssaPqXR`(Claude 앱 예약 작업) · 기준 `docs/ops/daily-plan.md` | 2026-11-05 켬 — 첫 실행(11/6 아침)에 저장소를 읽는지 확인 |
| 쪽 점수 검사(Lighthouse) | `tools/lighthouse-check.mjs` · `.github/workflows/lighthouse.yml` | 없음 | 화면 파일 PR · 매주 월 06:17 KST · 손으로(Run workflow) | 알려 주는 용도(실패 안 시킴), 결과는 실행 화면 Summary 표 |
- Polar 표지 바꾸기: `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt node tools/polar-cover.mjs <책 id> <그림.jpg> --apply` (2026-11-11)
- 예스24 e북 대량등록 엑셀: `python3 tools/yes24-bulk.py <파일.xlsx>` — 틀 `docs/ops/templates/yes24-ebook-bulk-template.xlsx`(운영자 2026-11-11). 개별 등록 복사판은 `tools/yes24-html.py`.
| 데드클릭 알림(매시간) | `tools/deadclick-alert.mjs` · `.github/workflows/deadclick-alert.yml` | analytics-daily 와 같은 `GOOGLE_SA_KEY` · `GA_PROPERTY_ID` | 기본 켜짐(끄기: 변수 `DEADCLICK_ALERT=off`, 기준: `DEAD_MIN`=5) | 오늘 GA4 dead_click 이 같은 요소 5번 넘으면 이슈 「[데드클릭 알림]」 열기 · 갱신, 없으면 닫기 |
| 검색 유입 진단(필요할 때 한 번) | `tools/seo-diagnose.mjs` · analytics-daily 를 「diag」 체크하고 수동 실행 → 결과는 그 실행 요약 · 로그 | analytics-daily 와 같은 키 | 수동 |
| TOPIK 쓰기 깔때기(필요할 때) | `tools/writing-funnel.mjs` · analytics-daily 를 「writing」 체크하고 수동 실행 | analytics-daily 와 같은 키 | 수동 |
- PixelLab 픽셀 그림: tools/pixellab-icons.mjs (키 = 환경 비밀 값 api.pixellab.ai, NODE_USE_ENV_PROXY=1) → assets/pixel/
| JS 오류 모으기(사용자 브라우저, 2026-12-18) | `analytics.js` 맨 아래 — 잡히지 않은 오류 · 약속 거절을 GA4 이벤트 `js_error`(cp_msg · cp_src · cp_page · cp_kind)로. 외부 스크립트 · 확장 프로그램 · 망 끊김은 거름, 같은 오류는 한 쪽에서 한 번 | 없음 — GA4 맞춤 측정기준 `cp_msg` · `cp_src` 를 등록해야 표가 보임 | 켜짐 | 매일 보고(`tools/analytics-daily.mjs`) 「JS 오류 상위 5」 |
| 서버 함수 시험(2026-12-18) | `tools/test-functions.mjs` — 함수 코드를 그대로 Node 에서(가짜 Deno · 메모리 표) 54가지 · `--live` 는 배포 주소에 거절되어야 하는 요청만 | 없음(비밀 값 안 씀, 공개 anon 키만) | CI `check-functions` · preflight · 주간 점검(`--live`) | `docs/ops/security.md` |
| 장애 화면 시험(2026-12-18) | `tools/test-outage.mjs` — Supabase 를 가로채 500 · 느림 15초 · 끊김일 때 로그인 · 결제 단추 · 결제 돌아옴 · AI 채점 · 발음 · 도우미 화면 + JS 오류 모으기 | 없음(가짜 세션 · Polar 는 가로챔) | 주간 점검 이슈 아래 · 손으로 | 인수 시험(사람 눈) `docs/ops/acceptance.md` |
