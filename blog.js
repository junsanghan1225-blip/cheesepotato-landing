/* ══════════════════════════════════════════════════════════════
   블로그 — 글 자료. 여기가 원본이고, blog/ 밑의 쪽은 생성물이다.
   ──────────────────────────────────────────────────────────────
   tools/build-pages.mjs 가 이 배열을 읽어 blog/ 밑에 정적 쪽을 굽는다
   (sentence/·course/·lesson/ 과 같은 방식 — 해시 라우팅 화면은 크롤러가
   못 읽으니, 글마다 진짜 주소를 가진 쪽을 따로 낸다).

   글 하나를 더하려면 아래 모양대로 객체를 이 배열에 넣고
     node tools/build-pages.mjs && node tools/stamp.mjs
   를 돌리면 blog/<id>.html 과 blog/index.html, blog/rss.xml 이 다시 구워진다.

   { id:      'how-to-start-korean'   URL 에 쓰일 짧은 영문 slug.
              소문자·숫자·하이픈만. **한 번 올리면 바꾸지 않는다** —
              바꾸면 그 글을 즐겨찾기한 사람과 검색 결과가 다 끊긴다.
     title:   '글 제목',
     date:    '2026-01-15'   처음 올린 날. 나중에 고쳐도 이 값은 그대로
              둔다 — 바꾸면 검색 결과의 날짜가 거짓이 된다.
     updated: '2026-02-01'   내용을 고친 날. 처음 올릴 땐 date 와 같게.
     tags:    ['문법', '초급']   갈래. 「같은 갈래의 글」을 고르는 기준이면서,
              누르면 /blog/tag/<slug>.html 로 그 갈래 글만 걸러 볼 수 있는
              이름표이기도 하다. 새 갈래를 쓰면 build-pages.mjs 의 TAG_SLUGS
              에도 주소 조각을 하나 추가해야 한다 — 안 그러면 굽다가 멈춘다.
              쓰던 말을 그대로 쓴다 — 「문법」과 「문법정리」로 갈리면 두
              글이 서로를 못 찾는다.
     excerpt: '목록·검색 결과·SNS 미리보기·RSS 에 쓰일 두세 줄 요약',
     body:    '<p>...</p>'   문단마다 이미 <p> 를 두른 HTML 문자열.
              build-pages.mjs 의 esc() 를 거치지 않고 그대로 박히므로
              직접 쓸 때 태그를 안 닫으면 쪽 전체가 깨진다 — 조심할 것 }

   순서 = 화면에 뜨는 순서(최신이 위로 오게 앞에 놓는다). 앞뒤 글 이동도
   이 순서를 따른다 — 「이전 글」이 한 칸 뒤, 「다음 글」이 한 칸 앞이다.

   글 안에서 사이트 안쪽을 걸 때는 **실재하는 주소만** 건다. /sentence/26-2.html
   처럼 build-pages.mjs 가 굽는 쪽은 괜찮고, 없는 쪽을 적으면 404 가 는다. */
export const BLOG_POSTS = [
  /* 주간 정리 — tools/blog-weekly.mjs 가 만든 초안. 운영자 한마디(<!-- 운영자 한마디 -->)를 채운 뒤 머지한다 */
  {
    "id": "weekly-korean-2026-12-03",
    "title": "이번 주 한국어 정리 — 낱말 40개 · 문법 4개 · TOPIK 4문제 (11월 30일~12월 3일)",
    "date": "2026-12-03",
    "updated": "2026-12-03",
    "tags": [
      "초급",
      "문법",
      "TOPIK"
    ],
    "excerpt": "11월 30일~12월 3일 치즈감자 인스타그램에 올린 주제별 낱말 40개, 문법 4개, TOPIK 연습 4문제(기출 아님)를 예문 · 정답과 함께 한 편에 모았습니다.",
    "body": "<p>치즈감자 인스타그램(@cheese_p_otato)에 11월 30일부터 12월 3일까지 올린 낱말 40개 · 문법 4개 · TOPIK 연습 4문제를 한곳에 모았습니다. 한 주를 마무리하며 소리 내어 한 번씩 읽어 보세요.</p><!-- 운영자 한마디 --><h2>이번 주 낱말</h2><h3>맛 · Taste</h3><ul><li><b><a href=\"/dictionary/%EB%A7%9B%EC%97%86%EB%8B%A4.html\">맛없다</a></b> — not tasty / bad<br>음식이 식어서 맛없어요. <small>(The food got cold so it is not tasty.)</small></li><li><b><a href=\"/dictionary/%EC%8B%B1%EA%B2%81%EB%8B%A4.html\">싱겁다</a></b> — bland / not salty<br>간을 안 해서 음식이 싱거워요. <small>(The food is bland because it wasn't seasoned.)</small></li><li><b><a href=\"/dictionary/%EC%8B%9C%EB%8B%A4.html\">시다</a></b> — sour<br>귤이 덜 익어서 조금 셔요. <small>(The tangerine is a bit sour because it is not ripe.)</small></li><li><b><a href=\"/dictionary/%EC%A7%9C%EB%8B%A4.html\">짜다</a></b> — salty<br>찌개가 너무 짜서 물을 넣었어요. <small>(The stew was too salty, so I added water.)</small></li><li><b><a href=\"/dictionary/%EB%A7%9B%EC%9E%88%EB%8B%A4.html\">맛있다</a></b> — delicious<br>어머니가 만들어 주신 불고기가 정말 맛있어요. <small>(The bulgogi made by my mother is really delicious.)</small></li></ul><h3>쇼핑 · 가격 · Shopping &amp; prices</h3><ul><li><b><a href=\"/dictionary/%EA%B0%80%EA%B2%A9.html\">가격</a></b> — price<br>이 옷은 가격이 정말 싸요. <small>(The price of this clothing is really cheap.)</small></li><li><b><a href=\"/dictionary/%ED%95%A0%EC%9D%B8.html\">할인</a></b> — discount<br>마트에서 과일 할인을 해요. <small>(The mart gives discounts on fruits.)</small></li><li><b><a href=\"/dictionary/%EC%9E%90%EB%8F%99%ED%8C%90%EB%A7%A4%EA%B8%B0.html\">자동판매기</a></b> — vending machine<br>자동판매기에서 표를 사요. <small>(I buy a ticket from the vending machine.)</small></li><li><b><a href=\"/dictionary/%EC%83%81%ED%92%88.html\">상품</a></b> — product<br>가게에서 신상품을 할인 판매해요. <small>(The store sells new products at a discount.)</small></li><li><b><a href=\"/dictionary/%EA%B5%90%ED%99%98.html\">교환</a></b> — exchange / swap<br>옷 사이즈가 안 맞아 교환했어요. <small>(The clothes size didn't fit, so I exchanged them.)</small></li></ul><h3>체류 · 출입국 · Visas &amp; immigration</h3><ul><li><b><a href=\"/dictionary/%EC%84%B8%EA%B3%84.html\">세계</a></b> — world<br>세계 평화를 위해 함께 노력해요. <small>(We strive together for world peace.)</small></li><li><b><a href=\"/dictionary/%EC%9D%B8%EB%8F%84%EB%84%A4%EC%8B%9C%EC%95%84.html\">인도네시아</a></b> — Indonesia<br>인도네시아 발리로 휴가를 떠나요. <small>(I am leaving on vacation to Bali, Indonesia.)</small></li><li><b><a href=\"/dictionary/%EC%9D%BC%EB%B3%B8.html\">일본</a></b> — Japan<br>일본 요리를 아주 좋아해요. <small>(I like Japanese food very much.)</small></li><li><b><a href=\"/dictionary/%EA%B5%AD%EC%A0%9C.html\">국제</a></b> — international<br>인천국제공항에서 비행기를 탔어요. <small>(I boarded the plane at Incheon International Airport.)</small></li><li><b><a href=\"/dictionary/%EB%9F%AC%EC%8B%9C%EC%95%84.html\">러시아</a></b> — Russia<br>러시아는 겨울에 아주 추워요. <small>(Russia is very cold in winter.)</small></li></ul><h3>부탁 · 거절 · Asking &amp; declining</h3><ul><li><b><a href=\"/dictionary/%EC%A7%88%EB%AC%B8.html\">질문</a></b> — question<br>수업 중에 모르는 단어가 나오면 선생님께 질문을 해요. <small>(When an unfamiliar word appears during class, I ask a question to the teacher.)</small></li><li><b><a href=\"/dictionary/%EB%8F%84%EC%9B%80.html\">도움</a></b> — help / assistance<br>선생님의 따뜻한 도움 덕분에 문제를 쉽게 풀어요. <small>(Thanks to the teacher's warm assistance, I solve the problem easily.)</small></li><li><b><a href=\"/dictionary/%EC%97%AC%EC%AD%99%EB%8B%A4.html\">여쭙다</a></b> — ask (honorific)<br>선생님께 여쭈었어요. <small>(I asked the teacher.)</small></li><li><b><a href=\"/dictionary/%ED%98%B9%EC%8B%9C.html\">혹시</a></b> — by any chance, maybe<br>혹시 시간이 있으세요? <small>(By any chance, do you have time?)</small></li><li><b><a href=\"/dictionary/%EB%B6%80%EC%B9%98%EB%8B%A4.html\">부치다</a></b> — to send / fry<br>우체국에 가서 편지를 부쳤어요. <small>(I went to the post office and sent a letter.)</small></li></ul><h3>공부 · 시험 · Studying &amp; exams</h3><ul><li><b><a href=\"/dictionary/%EC%82%AC%EC%A0%84.html\">사전</a></b> — dictionary<br>전자사전으로 발음을 들어요. <small>(I listen to the pronunciation using an electronic dictionary.)</small></li><li><b><a href=\"/dictionary/%ED%8B%80%EB%A6%AC%EB%8B%A4.html\">틀리다</a></b> — to be wrong / incorrect<br>계산이 틀려서 다시 했어요. <small>(The calculation was wrong, so I did it again.)</small></li><li><b><a href=\"/dictionary/%EB%B0%B0%EC%9A%B0%EB%8B%A4.html\">배우다</a></b> — to learn<br>한국 문화와 역사를 깊이 배우고 싶어요. <small>(I want to deeply learn Korean culture and history.)</small></li><li><b><a href=\"/dictionary/%EA%B0%80%EB%A5%B4%EC%B9%98%EB%8B%A4.html\">가르치다</a></b> — to teach<br>선생님이 학생들에게 한국어를 가르쳐요. <small>(The teacher teaches Korean to the students.)</small></li><li><b><a href=\"/dictionary/%EC%99%B8%EC%9A%B0%EB%8B%A4.html\">외우다</a></b> — to memorize<br>매일 아침 새 단어를 외워요. <small>(I memorize new words every morning.)</small></li></ul><h3>집 구하기 · 계약 · Finding a place &amp; leases</h3><ul><li><b><a href=\"/dictionary/%EC%9D%B4%EC%82%BF%EC%A7%90.html\">이삿짐</a></b> — moving luggage<br>이삿짐을 차에 실어요. <small>(We load the moving goods into the truck.)</small></li><li><b><a href=\"/dictionary/%EB%8C%81.html\">댁</a></b> — residence<br>주말에 선생님 댁을 방문하여 안부를 여쭈어요. <small>(On the weekend, I visit the teacher's residence and ask how they are.)</small></li><li><b><a href=\"/dictionary/%EA%B8%B0%EC%88%99%EC%82%AC.html\">기숙사</a></b> — dormitory<br>학교 안에 있는 편리한 기숙사에서 친구와 살아요. <small>(I live with a friend in a convenient dormitory inside the school.)</small></li><li><b><a href=\"/dictionary/%EC%A7%93%EB%8B%A4.html\">짓다</a></b> — build, make<br>새집을 튼튼하게 지어요. <small>(Build a new house strongly.)</small></li><li><b><a href=\"/dictionary/%EC%B0%A8%EA%B3%A0.html\">차고</a></b> — garage<br>집 옆 차고에 자동차를 주차해요. <small>(I park the car in the garage beside the house.)</small></li></ul><h3>전통 · Tradition</h3><ul><li><b><a href=\"/dictionary/%EC%9C%B7%EB%86%80%EC%9D%B4.html\">윷놀이</a></b> — yut nori game<br>설날에 윷놀이를 해요. <small>(We play yunnori on New Year's Day.)</small></li><li><b><a href=\"/dictionary/%ED%83%9C%EA%B7%B9%EA%B8%B0.html\">태극기</a></b> — Korean national flag<br>태극기가 높이 펄럭여요. <small>(The Taegeukgi flaps high.)</small></li><li><b><a href=\"/dictionary/%EB%AC%B8%ED%99%94.html\">문화</a></b> — culture<br>한국 문화에 관심이 많아요. <small>(I have a lot of interest in Korean culture.)</small></li><li><b><a href=\"/dictionary/%ED%96%89%EC%82%AC.html\">행사</a></b> — event<br>학교에서 봄 행사를 열어요. <small>(The school holds a spring event.)</small></li><li><b><a href=\"/dictionary/%EC%84%B8%EB%B0%B0.html\">세배</a></b> — New Year's bow<br>세배를 하고 세뱃돈을 받았어요. <small>(I bowed and received New Year's gift money.)</small></li></ul><h3>시간 · 날짜 · Time &amp; dates</h3><ul><li><b><a href=\"/dictionary/%EB%8F%99%EC%95%88.html\">동안</a></b> — during / for (period)<br>방학 동안 매일 아침 일찍 일어나요. <small>(I wake up early every morning during the vacation.)</small></li><li><b><a href=\"/dictionary/%EA%B3%BC%EA%B1%B0.html\">과거</a></b> — past<br>과거를 돌아보며 반성해요. <small>(I reflect while looking back on the past.)</small></li><li><b><a href=\"/dictionary/%ED%9B%84.html\">후</a></b> — after / later<br>식사 후에는 가볍게 동네를 산책해요. <small>(After a meal, I lightly stroll around the neighborhood.)</small></li><li><b><a href=\"/dictionary/%EC%98%A4%EC%A0%84.html\">오전</a></b> — morning<br>오전에 도서관에서 공부하고 오후에 운동해요. <small>(I study at the library in the morning and exercise in the afternoon.)</small></li><li><b><a href=\"/dictionary/%EB%A9%B0%EC%B9%A0.html\">며칠</a></b> — a few days / what date<br>오늘이 몇 월 며칠이에요? <small>(What is the date today?)</small></li></ul><h2>이번 주 문법</h2><h3><a href=\"/sentence/47-3.html\">'ㅂ' 불규칙</a></h3><p>「ㅂ」 받침이 모음을 만나면 「우」로 바뀝니다.</p><p>예) 오늘은 정말 추워요.</p><h3><a href=\"/sentence/46-1.html\">직접 인용</a></h3><p>들은 말을 그대로 옮깁니다.</p><p>예) 친구가 &quot;내일 만나자&quot;라고 했어요.</p><h3><a href=\"/sentence/38-4.html\">N을/를 위해서, V-기 위해서</a></h3><p>그것을 목적으로 삼는다는 뜻입니다. 글에 잘 어울립니다.</p><p>예) 건강을 위해서 매일 걸어요.</p><h3><a href=\"/sentence/28-5.html\">N 때, A/V-(으)ㄹ 때</a></h3><p>그런 때, 그럴 무렵이라는 뜻입니다.</p><p>예) 학생 때 자주 놀러 갔어요.</p><h2>이번 주 TOPIK 연습 (기출 아님)</h2><p>사이트에서 직접 만든 연습 문제입니다. 실제 시험에 나온 문제가 아닙니다. 정답은 맨 아래에 있어요.</p><h3>문제 1</h3><blockquote>빵이 아주 따뜻합니다. 치즈도 들어 있습니다. 정말 (  ).</blockquote><p><b>(  )에 들어갈 말로 가장 알맞은 것을 고르십시오.</b></p><p>① 큽니다 · ② 어렵습니다 · ③ 맛있습니다 · ④ 바쁩니다</p><h3>문제 2</h3><blockquote>하루 씨는 한국 노래를 좋아합니다. 그래서 매일 집에서 한국 노래를 부릅니다.</blockquote><p><b>다음 글의 내용과 같은 것을 고르십시오.</b></p><p>① 하루 씨는 한국 노래를 안 좋아합니다. · ② 하루 씨는 집에서 노래를 부릅니다. · ③ 하루 씨는 학원에서 노래를 배웁니다. · ④ 하루 씨는 일주일에 한 번 노래합니다.</p><h3>문제 3</h3><blockquote>동네 주말 나눔 장터\n날짜: 6월 20일 토요일\n시간: 오전 11시 ~ 오후 3시\n장소: 중앙공원 분수대 앞\n참고: 비가 오면 취소</blockquote><p><b>다음을 읽고 맞지 않는 것을 고르십시오.</b></p><p>① 토요일에 장터가 열립니다. · ② 중앙공원에서 모입니다. · ③ 비가 올 때도 장터를 엽니다. · ④ 오전 열한 시에 시작합니다.</p><h3>문제 4</h3><blockquote>어린이 수영 교실\n요일: 화요일, 목요일\n시간: 16:00 ~ 17:00\n장소: 체육관 수영장\n비용: 30,000원</blockquote><p><b>다음을 읽고 맞지 않는 것을 고르십시오.</b></p><p>① 화요일에 수업이 있습니다. · ② 오후 네 시에 시작합니다. · ③ 체육관 수영장에서 합니다. · ④ 수업료는 무료입니다.</p><h3>정답</h3><ul><li>문제 1: ③ 맛있습니다 — 따뜻하고 치즈가 든 빵의 맛을 말하는 자리이니 「맛있습니다」입니다. 「어렵습니다」는 문제나 공부에 쓰는 말입니다. <a href=\"/topik-reading/tr-047.html\">풀어 보기 →</a></li><li>문제 2: ② 하루 씨는 집에서 노래를 부릅니다. — 집에서 한국 노래를 부른다고 했습니다. 「매일」이라고 했으니 「일주일에 한 번」은 틀립니다. <a href=\"/topik-reading/tr-056.html\">풀어 보기 →</a></li><li>문제 3: ③ 비가 올 때도 장터를 엽니다. — 비가 오면 취소한다고 안내되어 있으므로 비가 올 때도 연다는 설명은 맞지 않습니다. 장소는 중앙공원입니다. <a href=\"/topik-reading/tr-256.html\">풀어 보기 →</a></li><li>문제 4: ④ 수업료는 무료입니다. — 비용이 30,000원이라고 적혀 있습니다. 그래서 「수업료는 무료입니다.」가 맞지 않습니다. 「화요일에 수업이 있습니다.」는 요일 안내와 같습니다. <a href=\"/topik-reading/tr-199.html\">풀어 보기 →</a></li></ul><p>더 많은 낱말 · 문법 · TOPIK 연습은 <a href=\"/#learn\">배우기</a>에서 무료로 할 수 있어요. 매일 새 게시물은 인스타그램 @cheese_p_otato 에 올라옵니다.</p>"
  },
  {
    id: 'go-vs-aseo',
    alt: 'go-vs-aseo-english',
    title: '-고와 -아서/어서 — 「하고」 「해서」 순서 표현 구분',
    date: '2026-11-09',
    updated: '2026-11-09',
    tags: ['문법', '초급'],
    excerpt: '둘 다 「~하고 나서」로 옮겨지지만 -고는 일을 늘어놓고, -아서/어서는 앞의 일이 뒤의 일로 이어집니다. 가다 · 앉다 · 만들다처럼 헷갈리는 동사도 정리했습니다.',
    blocks: [
      { t: 'p', text: '「친구를 만나고 영화를 봤어요」와 「친구를 만나서 영화를 봤어요」. 영어로는 둘 다 「I met a friend and watched a movie」인데 한국 사람에게는 다르게 들립니다.' },
      { t: 'p', text: '가르는 기준은 하나입니다. **앞의 일이 뒤의 일과 이어지느냐.** 이어지면 -아서/어서, 그냥 차례대로 늘어놓으면 -고입니다.' },
      { t: 'h', text: '-고 — 일을 차례대로 늘어놓는다' },
      { t: 'p', text: '「-고」는 앞의 일을 하고, 그다음 일을 한다는 뜻입니다. 두 일은 따로따로입니다.' },
      { t: 'ex', ko: '아침을 먹고 학교에 가요.', en: 'I eat breakfast and (then) go to school.' },
      { t: 'ex', ko: '친구를 만나고 영화를 봤어요.', en: 'I met a friend, and (after that) watched a movie. (maybe alone)' },
      { t: 'gram', id: '27-1', note: '-고 의 기본 모양과 「나열」 쓰임을 예문으로 봅니다' },
      { t: 'h', text: '-아서/어서 — 앞의 일이 뒤로 이어진다' },
      { t: 'p', text: '「-아서/어서」는 앞에서 한 일이 뒤의 일의 바탕이 됩니다. 같은 사람, 같은 장소, 같은 물건이 이어집니다.' },
      { t: 'ex', ko: '친구를 만나서 영화를 봤어요.', en: 'I met a friend and we watched a movie together.' },
      { t: 'ex', ko: '김밥을 만들어서 친구에게 줬어요.', en: 'I made gimbap and gave it to my friend. (the gimbap I made)' },
      { t: 'gram', id: '28-4', note: '순서의 -아/어서 — 앞의 일이 뒤로 이어지는 예문들' },
      { t: 'h', text: '동사로 거의 정해지는 것들' },
      { t: 'p', text: '몇몇 동사는 어느 쪽을 쓰는지가 거의 정해져 있습니다. 이것만 외워도 실수가 크게 줄어듭니다.' },
      { t: 'list', ordered: false, items: ['가다 · 오다 → -아서/어서: 「도서관에 가서 공부해요」(도서관에서 공부한다)', '앉다 · 서다 · 눕다 · 일어나다 → -아서/어서: 「의자에 앉아서 기다리세요」', '입다 · 신다 · 쓰다(모자) · 타다 → -고: 「코트를 입고 나갔어요」 「버스를 타고 가요」'] },
      { t: 'quote', lines: ['도서관에 가서 공부했어요. — 도서관에서 공부했다', '도서관에 가고 공부했어요. — 어색하다(공부한 곳이 도서관인지 알 수 없다)'] },
      { t: 'gram', id: '42-1', note: '입고 · 신고 · 쓰고 있는 상태는 「-고 있다 ②」로 따로 봅니다' },
      { t: 'h', text: '-아서/어서 앞에는 「었」을 붙이지 않는다' },
      { t: 'p', text: '때는 문장 끝에서 한 번만 말합니다. 「만났어서」가 아니라 「만나서 … 봤어요」입니다.' },
      { t: 'quote', lines: ['✗ 친구를 만났어서 영화를 봤어요.', '○ 친구를 만나서 영화를 봤어요.'] },
      { t: 'h', text: '-아서/어서는 「이유」로도 쓴다' },
      { t: 'p', text: '「배가 아파서 병원에 갔어요」처럼 -아서/어서는 이유도 나타냅니다. 이유의 -아서와 -니까가 어떻게 다른지는 따로 정리해 두었습니다.' },
      { t: 'gram', id: '32-1', note: '이유의 -아/어서 — 순서의 -아/어서와 모양은 같고 뜻이 다릅니다' },
      { t: 'dlg', lines: ['A: 주말에 뭐 했어요?', 'B: 동생 집에 가서 같이 밥을 먹고 산책했어요.'] },
      { t: 'link', href: '/blog/why-in-korean-aseo-nikka.html', title: '이유를 말할 때 — 아서/어서와 니까', note: '이유의 -아서와 -니까 구분' },
    ],
  },
  {
    id: 'go-vs-aseo-english',
    lang: 'en',
    alt: 'go-vs-aseo',
    title: '-고 vs -아서/어서: "and then" in Korean',
    date: '2026-11-09',
    updated: '2026-11-09',
    tags: ['English', 'Grammar'],
    excerpt: 'Both often translate as "and (then)". -고 just lines up actions; -아서/어서 links the first action to the second. Here is the rule, plus the verbs that almost always pick one side.',
    blocks: [
      { t: 'p', text: 'Compare 「친구를 만나고 영화를 봤어요」 and 「친구를 만나서 영화를 봤어요」. Both come out as "I met a friend and watched a movie", but Koreans hear two different stories.' },
      { t: 'p', text: 'There is one question to ask: **does the first action carry over into the second?** If it does, use -아서/어서. If you are just listing actions in order, use -고.' },
      { t: 'h', text: '-고: actions one after another' },
      { t: 'p', text: '「-고」 means you do one thing and then another. The two actions are separate.' },
      { t: 'ex', ko: '아침을 먹고 학교에 가요.', en: 'I eat breakfast and (then) go to school.' },
      { t: 'ex', ko: '친구를 만나고 영화를 봤어요.', en: 'I met a friend, and after that I watched a movie (perhaps alone).' },
      { t: 'gram', id: '27-1', note: 'The basic form of -고 and its listing use, in example sentences' },
      { t: 'h', text: '-아서/어서: the first action carries over' },
      { t: 'p', text: '「-아서/어서」 makes the first action the basis of the second: the same person, place or thing continues into the next clause.' },
      { t: 'ex', ko: '친구를 만나서 영화를 봤어요.', en: 'I met a friend and we watched a movie together.' },
      { t: 'ex', ko: '김밥을 만들어서 친구에게 줬어요.', en: 'I made gimbap and gave it to my friend. (the gimbap I made)' },
      { t: 'gram', id: '28-4', note: 'Sequence -아/어서: examples where the first action leads into the second' },
      { t: 'h', text: 'Verbs that almost decide for you' },
      { t: 'list', ordered: false, items: ['가다 · 오다 (go, come) → -아서/어서: 「도서관에 가서 공부해요」 (I go to the library and study there)', '앉다 · 서다 · 눕다 · 일어나다 (sit, stand, lie down, get up) → -아서/어서: 「의자에 앉아서 기다리세요」', '입다 · 신다 · 쓰다 (hat) · 타다 (wear, put on shoes, wear a hat, ride) → -고: 「코트를 입고 나갔어요」 「버스를 타고 가요」'] },
      { t: 'quote', lines: ['도서관에 가서 공부했어요. (I studied at the library.)', '도서관에 가고 공부했어요. (Sounds odd: it does not say where you studied.)'] },
      { t: 'gram', id: '42-1', note: 'The state of wearing something is 「-고 있다 ②」' },
      { t: 'h', text: 'No past tense before -아서/어서' },
      { t: 'p', text: 'Tense is marked once, at the end of the sentence: not 「만났어서」 but 「만나서 … 봤어요」.' },
      { t: 'quote', lines: ['✗ 친구를 만났어서 영화를 봤어요.', '○ 친구를 만나서 영화를 봤어요.'] },
      { t: 'h', text: '-아서/어서 also means "because"' },
      { t: 'p', text: 'In 「배가 아파서 병원에 갔어요」 (I went to the hospital because my stomach hurt), -아서/어서 gives a reason. The same form, a different job.' },
      { t: 'gram', id: '32-1', note: 'Reason -아/어서: same form as sequence -아/어서, different meaning' },
      { t: 'dlg', lines: ['A: 주말에 뭐 했어요? (What did you do on the weekend?)', 'B: 동생 집에 가서 같이 밥을 먹고 산책했어요. (I went to my sibling\'s place, we ate together and then went for a walk.)'] },
      { t: 'link', href: '/blog/why-in-korean-aseo-nikka-english.html', title: 'Giving reasons: -아서/어서 vs -니까', note: 'How reason -아서 differs from -니까' },
    ],
  },
  {
    id: 'mane-hue-dongan',
    alt: 'mane-hue-dongan-english',
    title: '만에 · 후에 · 동안 — 시간 표현 세 가지 구분',
    date: '2026-11-09',
    updated: '2026-11-09',
    tags: ['문법', '초급', '중급'],
    excerpt: '「3년 동안」 「3년 후에」 「3년 만에」는 같은 3년인데 뜻이 다릅니다. 내내였는지, 그 뒤였는지, 오래 걸려 다시였는지로 가릅니다.',
    blocks: [
      { t: 'p', text: '「3년 동안 만났어요」, 「3년 후에 만났어요」, 「3년 만에 만났어요」. 숫자는 같은데 세 문장이 말하는 이야기는 전혀 다릅니다.' },
      { t: 'p', text: '번역기로 돌리면 셋이 비슷하게 나와서 헷갈리기 쉽습니다. 이 글에서는 **그 시간을 어떻게 보느냐**로 셋을 가릅니다.' },
      { t: 'h', text: '동안 — 그 시간 내내' },
      { t: 'p', text: '「동안」은 시간의 길이를 말합니다. 그 시간이 처음부터 끝까지 이어졌다는 뜻입니다. 영어의 for 에 가깝습니다.' },
      { t: 'ex', ko: '3년 동안 한국에서 살았어요.', en: 'I lived in Korea for three years.' },
      { t: 'ex', ko: '방학 동안 매일 운동했어요.', en: 'I worked out every day during the vacation.' },
      { t: 'gram', id: '28-9', note: '동사에 붙일 때는 「-는 동안」 — 예문으로 모양을 봐 두세요' },
      { t: 'h', text: '후에 — 그 시간이 지난 다음' },
      { t: 'p', text: '「후에」는 어떤 때나 일이 끝난 다음을 말합니다. 기준이 되는 때에서 앞으로 얼마나 지났는지를 담담하게 알려 줍니다. 영어의 after, later 에 가깝습니다.' },
      { t: 'ex', ko: '수업 후에 도서관에 가요.', en: 'I go to the library after class.' },
      { t: 'ex', ko: '3년 후에 다시 만났어요.', en: 'We met again three years later.' },
      { t: 'gram', id: '28-2', note: '동사에는 「-(으)ㄴ 후에」 — 「전에」와 짝으로 보면 쉽습니다' },
      { t: 'h', text: '만에 — 그만큼 지나고 나서야, 또는 그만큼만에' },
      { t: 'p', text: '「만에」도 시간이 지난 뒤를 말하지만 **그 사이가 얼마나 되는지**에 무게가 있습니다. 쓰임은 두 가지입니다.' },
      { t: 'list', ordered: true, items: ['오래 끊겼다가 다시 — 「10년 만에 고향에 갔어요」(10년 동안 못 가다가 갔다)', '생각보다 빨리 — 「삼 일 만에 다 끝냈어요」(3일밖에 안 걸렸다)'] },
      { t: 'ex', ko: '오랜만이에요!', en: 'Long time no see! (오래 + 만에)' },
      { t: 'gram', id: '63-1', note: '「얼마 만에」 「처음」과 같이 쓰는 모양을 예문과 대화로 봅니다' },
      { t: 'h', text: '같은 3년, 세 가지 이야기' },
      { t: 'quote', lines: ['3년 동안 만났어요. — 3년 내내 사귀었다', '3년 후에 만났어요. — 어떤 일이 있고 3년 뒤에 만났다', '3년 만에 만났어요. — 3년 못 보다가 드디어 다시 만났다'] },
      { t: 'p', text: '오랜 친구를 다시 만났다면 「후에」보다 「만에」가 자연스럽습니다. 「후에」는 사이가 비었다는 느낌 없이 시간 순서만 말하기 때문입니다.' },
      { t: 'h', text: '하나 더 — -(으)ㄴ 지 얼마 되다' },
      { t: 'p', text: '어떤 일을 한 때부터 지금까지 얼마나 지났는지는 「-(으)ㄴ 지」로 말합니다. 「동안」과 섞어 쓰는 실수가 많습니다.' },
      { t: 'ex', ko: '한국에 온 지 2년 됐어요.', en: 'It has been two years since I came to Korea.' },
      { t: 'gram', id: '28-10', note: '「동안」은 그 시간 내내, 「-(으)ㄴ 지」는 그때부터 지금까지 — 예문으로 견줘 보세요' },
      { t: 'dlg', lines: ['A: 한국어 배운 지 얼마나 됐어요?', 'B: 1년쯤 됐어요. 처음 6개월 동안은 한글만 했어요.'] },
      { t: 'link', href: '/sentence/63-1.html', title: '만에 — 뜻과 예문', note: '예문 · 대화 · 「동안」과 다른 점을 한 쪽에서 볼 수 있습니다' },
    ],
  },
  {
    id: 'mane-hue-dongan-english',
    lang: 'en',
    alt: 'mane-hue-dongan',
    title: '만에 vs 후에 vs 동안: three ways to talk about time in Korean',
    date: '2026-11-09',
    updated: '2026-11-09',
    tags: ['English', 'Grammar'],
    excerpt: '"3년 동안", "3년 후에" and "3년 만에" all contain three years, but they tell three different stories: all through it, after it, or finally again after it.',
    blocks: [
      { t: 'p', text: 'Compare 「3년 동안 만났어요」, 「3년 후에 만났어요」 and 「3년 만에 만났어요」. The number is the same, yet the three sentences describe three different relationships.' },
      { t: 'p', text: 'Translation tools often blur them together. The way to tell them apart is to ask how the speaker sees that stretch of time.' },
      { t: 'h', text: '동안: all through that time (for, during)' },
      { t: 'p', text: '「동안」 measures a length of time that continued from start to finish. It is close to English "for" or "during".' },
      { t: 'ex', ko: '3년 동안 한국에서 살았어요.', en: 'I lived in Korea for three years.' },
      { t: 'ex', ko: '방학 동안 매일 운동했어요.', en: 'I worked out every day during the vacation.' },
      { t: 'gram', id: '28-9', note: 'With a verb it becomes 「-는 동안」; see the pattern in example sentences' },
      { t: 'h', text: '후에: after that point (after, later)' },
      { t: 'p', text: '「후에」 places an event after a reference point. It simply states the order of events, like "after" or "later".' },
      { t: 'ex', ko: '수업 후에 도서관에 가요.', en: 'I go to the library after class.' },
      { t: 'ex', ko: '3년 후에 다시 만났어요.', en: 'We met again three years later.' },
      { t: 'gram', id: '28-2', note: 'With a verb it is 「-(으)ㄴ 후에」; learn it together with 「전에」 (before)' },
      { t: 'h', text: '만에: after a gap of that long, or in only that long' },
      { t: 'p', text: '「만에」 also means "after", but it puts the weight on the gap itself. It has two common uses.' },
      { t: 'list', ordered: true, items: ['Again after a long break: 「10년 만에 고향에 갔어요」 (I went home for the first time in ten years)', 'Faster than expected: 「삼 일 만에 다 끝냈어요」 (I finished it all in just three days)'] },
      { t: 'ex', ko: '오랜만이에요!', en: 'Long time no see! (오래 + 만에)' },
      { t: 'gram', id: '63-1', note: 'See it with 「얼마 만에」 and 「처음」 in examples and a short dialogue' },
      { t: 'h', text: 'Same three years, three stories' },
      { t: 'quote', lines: ['3년 동안 만났어요. (We dated for three whole years.)', '3년 후에 만났어요. (We met three years after something else happened.)', '3년 만에 만났어요. (We finally met again after three years apart.)'] },
      { t: 'p', text: 'If you run into an old friend, 「만에」 sounds natural and 「후에」 does not: 「후에」 only gives the order of events, without the feeling of a gap.' },
      { t: 'h', text: 'One more: -(으)ㄴ 지 (time since)' },
      { t: 'p', text: 'To say how long it has been since something happened, use 「-(으)ㄴ 지 + time + 되다」. Learners often use 「동안」 here by mistake.' },
      { t: 'ex', ko: '한국에 온 지 2년 됐어요.', en: 'It has been two years since I came to Korea.' },
      { t: 'gram', id: '28-10', note: '「동안」 is all through a period; 「-(으)ㄴ 지」 counts from a past moment until now' },
      { t: 'dlg', lines: ['A: 한국어 배운 지 얼마나 됐어요? (How long have you been learning Korean?)', 'B: 1년쯤 됐어요. 처음 6개월 동안은 한글만 했어요. (About a year. For the first six months I only did Hangul.)'] },
      { t: 'link', href: '/sentence/63-1.html', title: '만에: meaning and examples', note: 'Examples, a dialogue and how it differs from 「동안」 on one page' },
    ],
  },
  /* 3D 시험장 홍보(운영자 2026-11-08) */
  {
      "id": "topik-3d-exam-room",
      "lang": "ko",
      "title": "TOPIK 시험 시간에 익숙해지는 법: 3D 시험장에서 시간 재며 풀기",
      "date": "2026-11-08",
      "updated": "2026-11-08",
      "tags": [
          "TOPIK",
          "준비"
      ],
      "excerpt": "집에서 풀 때는 시간이 남는데 시험장에서는 모자라요. 칠판의 남은 시간, 벽시계, 종소리가 있는 3D 교실에서 시험 분위기로 연습하는 방법을 소개합니다.",
      "blocks": [
          {
              "t": "p",
              "text": "집에서 문제를 풀 때는 시간이 넉넉한데, 시험장에서는 마지막 몇 문제를 못 푸는 경우가 많아요. 문제 실력만이 아니라 「시험 시간 안에 푸는 감각」이 따로 필요하기 때문이에요."
          },
          {
              "t": "p",
              "text": "치즈감자에 3D 시험장을 만들었어요. 교실에 앉은 것처럼 칠판에 남은 시간이 보이고, 벽시계가 가고, 종소리가 울립니다. 로그인하지 않아도 무료로 쓸 수 있어요."
          },
          {
              "t": "h",
              "text": "시험장에서 할 수 있는 것"
          },
          {
              "t": "list",
              "items": [
                  "시험 고르기: TOPIK I 읽기 60분, TOPIK I 듣기 40분, TOPIK II 읽기 70분, TOPIK II 쓰기 50분, TOPIK II 듣기 60분, 직접 정한 시간",
                  "칠판에 남은 시간과 진행 막대가 크게 보여요",
                  "시작, 10분 전, 5분 전, 1분 전, 종료에 종소리와 안내 글이 나와요",
                  "걸어 다니며 빈자리에 앉을 수 있어요. 키보드 W A S D, 폰은 화면 방향 단추를 써요",
                  "창밖 해가 시험이 흐를수록 아침에서 노을로 바뀌어요"
              ]
          },
          {
              "t": "h",
              "text": "책상 위 시험지를 누르면 우리 모의고사가 열려요"
          },
          {
              "t": "p",
              "text": "책상에 놓인 시험지를 누르면 교실 위에 팝업이 떠서 치즈감자의 TOPIK 모의고사를 바로 풀 수 있어요. 팝업 위에 남은 시간이 계속 보이고, 접으면 다시 교실이에요. 모의고사 1회는 로그인 없이 시작할 수 있고, 2회부터는 로그인이 필요해요."
          },
          {
              "t": "note",
              "text": "3D 시험장은 시간과 분위기를 연습하는 도구예요. 공식 시험 화면이 아니고, 안내 글도 연습용으로 직접 쓴 것입니다. 모의고사 문제는 모두 새로 만든 창작 문항이에요."
          },
          {
              "t": "h",
              "text": "이렇게 연습해 보세요"
          },
          {
              "t": "list",
              "ordered": true,
              "items": [
                  "내 시험에 맞는 시간을 고르고 시작해요. 읽기는 70분이면 한 문제에 평균 1분 20초쯤이에요.",
                  "10분 전 종소리가 나면 마킹하지 못한 문제가 몇 개인지 세어 봐요.",
                  "시험이 끝난 뒤 시간이 모자랐던 곳을 적어 두고, 다음에는 그 유형을 먼저 풀어 보세요.",
                  "일주일에 한 번, 같은 시간대에 같은 시험으로 해 보면 속도가 어떻게 달라지는지 보여요."
              ]
          },
          {
              "t": "p",
              "text": "로그인한 학습자끼리는 같은 교실에 이름 없이 아바타로 보여요. 혼자 하기 힘들 때 다른 사람이 옆에서 시험을 보는 느낌으로 해 보세요. 채팅은 없어서 조용한 시험장이에요."
          },
          {
              "t": "link",
              "href": "/exam-room/",
              "title": "3D 시험장 들어가기 (무료)",
              "note": "시험을 고르고 시작을 누르면 돼요"
          },
          {
              "t": "link",
              "href": "/topik-reading/",
              "title": "TOPIK 읽기 문제 연습 (무료)",
              "note": "시험장에서 풀기 전에 유형별로 먼저 익혀도 좋아요"
          }
      ]
  },
  /* 예스24 PDF 책 홍보(운영자 2026-11-07) — 링크 번호: 636 쓰기 51~52 · 637 쓰기 53~54 · 638 · 639 · 641 · 642 = 단어장 1 · 2 · 3 · TOPIK I 필수(운영자가 알려 줌, 640 은 안 줌) */
  {
      "id": "yes24-ebooks-where-to-start",
      "lang": "ko",
      "title": "예스24에서 사는 에브리코리안즈 PDF 책 6권: 어떤 책부터 볼까",
      "date": "2026-11-07",
      "updated": "2026-11-07",
      "tags": [
      "TOPIK",
      "준비"
    ],
      "excerpt": "TOPIK 쓰기 문제집 두 권과 단어장 네 권이 예스24 전자책으로 나와 있어요. 지금 내 시험 단계에 맞게 어느 책부터 보면 좋은지 정리했습니다.",
      "blocks": [
          {
              "t": "p",
              "text": "에브리코리안즈 PDF 책 여섯 권을 예스24에서 살 수 있어요. 쓰기 문제집이 두 권, 단어장이 네 권입니다. 모두 이 책을 위해 새로 만든 문제와 낱말이에요. 기출 문제는 하나도 넣지 않았습니다."
          },
          {
              "t": "p",
              "text": "책마다 정답이 뒤에 들어 있고, 사이트에서 무료 샘플 쪽도 받아 볼 수 있어요. 아래에서 내 단계에 맞는 책 하나만 고르면 됩니다."
          },
          {
              "t": "h",
              "text": "쓰기가 가장 어려운 사람: 쓰기 영역 연습문항 두 권"
          },
          {
              "t": "p",
              "text": "TOPIK II 쓰기는 점수를 어디서 깎이는지 모르면 같은 실수를 반복해요. 두 권 모두 문제마다 채점 포인트와 감점 실수를 붙여 두었습니다."
          },
          {
              "t": "p",
              "text": "51~52번은 실용문과 설명문의 빈칸 쓰기예요. 문항 100개에 문체에 맞는 한 문장, 가능한 답 여러 개, 채점 포인트가 있습니다. 88쪽으로 가볍게 시작할 수 있어요."
          },
          {
              "t": "ext",
              "href": "https://www.yes24.com/product/goods/199807636",
              "title": "쓰기 영역 연습문항 51~52 100제 (TOPIK II 대비) (예스24)",
              "note": "실용문 · 설명문 빈칸 쓰기, 모범 답안과 채점 포인트"
          },
          {
              "t": "p",
              "text": "53~54번은 자료 설명과 논술 쓰기예요. 문항 100개에 모범 답안, 채점 기준, 상 · 중 · 하 예시 답안을 점수와 이유까지 붙였습니다. 220쪽이라 51~52번을 끝낸 뒤에 이어 보기를 권해요."
          },
          {
              "t": "ext",
              "href": "https://www.yes24.com/product/goods/199807637",
              "title": "쓰기 영역 연습문항 53~54 100제 (TOPIK II 대비) (예스24)",
              "note": "자료 설명 · 논술 쓰기와 채점 기준"
          },
          {
              "t": "h",
              "text": "낱말이 먼저인 사람: 단어장 네 권"
          },
          {
              "t": "p",
              "text": "낱말장은 외우는 책이 아니라 쓰는 책이에요. 단원마다 낱말 20개에 품사, 영어 뜻, 예문이 있고, 뜻 쓰기와 한국어 쓰기, 내 문장 쓰기, 단원 점검까지 이어집니다. 뒤쪽 정답으로 직접 채점해요."
          },
          {
              "t": "p",
              "text": "TOPIK II 중급 단어장은 급수별로 세 권입니다. 1권은 3~4급, 2권은 5급, 3권은 6급 낱말 1,000개씩이고 모두 50단원이에요. 내 급수에 맞는 한 권만 사도 됩니다."
          },
          {
              "t": "ext",
              "href": "https://www.yes24.com/product/goods/199807638",
              "title": "중급 단어장 워크북 1 (TOPIK II 대비) (예스24)",
              "note": "3~4급 자주 나오는 낱말 1,000개 · 예문과 쓰기 연습"
          },
          {
              "t": "ext",
              "href": "https://www.yes24.com/product/goods/199807639",
              "title": "중급 단어장 워크북 2 (TOPIK II 대비) (예스24)",
              "note": "5급 자주 나오는 낱말 1,000개 · 예문과 쓰기 연습"
          },
          {
              "t": "ext",
              "href": "https://www.yes24.com/product/goods/199807641",
              "title": "중급 단어장 워크북 3 (TOPIK II 대비) (예스24)",
              "note": "6급 자주 나오는 낱말 1,000개 · 예문과 쓰기 연습"
          },
          {
              "t": "p",
              "text": "TOPIK I(1~2급)을 준비하는 초급 학습자는 필수 단어장 한 권으로 충분해요. TOPIK I 낱말 목록 전체인 1,931개를 20개씩 97단원으로 나눴고, 단원 끝에는 헷갈리는 낱말(비슷한 말, 소리가 같은 말)도 짚어 줍니다. 책 속 QR로 같은 낱말의 짝 맞추기 게임도 열려요."
          },
          {
              "t": "ext",
              "href": "https://www.yes24.com/product/goods/199807642",
              "title": "초급 필수 단어장 (TOPIK I 대비) (예스24)",
              "note": "TOPIK I 필수 낱말 1,931개 · 예문과 쓰기 연습"
          },
          {
              "t": "h",
              "text": "어느 책부터 볼까"
          },
          {
              "t": "list",
              "items": [
                  "TOPIK II 쓰기 점수가 안 나온다 → 쓰기 영역 연습문항 51~52, 이어서 53~54",
                  "낱말이 막혀서 읽기도 느리다 → 내 급수의 단어장 한 권(3~4급은 1권, 5급은 2권, 6급은 3권)",
                  "이제 TOPIK I을 시작한다 → 초급 필수 단어장"
              ]
          },
          {
              "t": "h",
              "text": "사기 전에 해 볼 것"
          },
          {
              "t": "p",
              "text": "책 쪽마다 무료 샘플이 있어요. 목차와 몇 단원을 먼저 풀어 보고, 내 공부 방식에 맞는지 본 다음에 사도 늦지 않습니다. 이 책들은 시험 이름을 빌려 대비 범위를 설명할 뿐, 국립국제교육원이 만든 책이 아닌 비공식 학습서예요."
          },
          {
              "t": "link",
              "href": "/shop/",
              "title": "책 전체 보기 · 무료 샘플 받기",
              "note": "사이트 상점에서 책마다 목차, 미리보기, 샘플 쪽을 볼 수 있어요"
          },
          {
              "t": "link",
              "href": "/topik-writing/",
              "title": "TOPIK 쓰기 연습 문제 200개 (무료)",
              "note": "책을 사기 전에 쓰기 문제를 무료로 풀어 볼 수 있어요"
          }
      ]
  },
  /* 책 소개 · 공부법 — 홈 책 코너 마케팅(2026-10-27) */
  {
    "id": "how-to-use-topik-i-reading-practice-tests",
    "lang": "en",
    "title": "How to Use 10 TOPIK I Reading Practice Tests (Without Wasting Them)",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "TOPIK"
    ],
    "excerpt": "A practice test can only be taken once. Here is a simple order for using ten TOPIK I reading tests: learn each question type first, then add the clock, then keep an error log.",
    "blocks": [
      {
        "t": "p",
        "text": "Ten practice tests feel like a lot, until you finish the first one in a rush, check the score, and move on. A practice test is only useful the first time you see it, because after that you remember the answers instead of reading. So the real question is not how many tests you own, but how you spend each one."
      },
      {
        "t": "p",
        "text": "This is the order we recommend. It is also the order our TOPIK I reading workbook is built in: ten tests of 40 questions each, with one page per question type placed before the tests."
      },
      {
        "t": "h",
        "text": "Step 1: Learn the question types before you time yourself"
      },
      {
        "t": "p",
        "text": "TOPIK I reading repeats a small set of question types. Reading a notice, matching a short text to a picture, choosing the sentence that fits, finding the main idea: each type has its own way to solve it and its own small set of words that keep coming back. Spend a first session only on the types, with no timer, and write down the solving method in your own words."
      },
      {
        "t": "h",
        "text": "Step 2: Take the first test without the clock"
      },
      {
        "t": "p",
        "text": "For test 1, read every question slowly and mark the ones where you guessed. A guess that happens to be right is not knowledge, and it will hide a weak spot from you. Check the answers and read the explanation for every question you marked, not just the ones you got wrong."
      },
      {
        "t": "h",
        "text": "Step 3: Add the clock from test 2"
      },
      {
        "t": "p",
        "text": "From the second test on, time yourself. If you run out of time, do not push for speed in everything. Find the question types that slow you down and go back to the type pages for those."
      },
      {
        "t": "h",
        "text": "Step 4: Keep an error log"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Write the question type and the reason you missed it: unknown word, misread sentence, ran out of time, or careless mistake.",
          "Copy the unknown word with the sentence it appeared in. One word with a sentence is easier to remember than a list of words.",
          "Before each new test, read the log once. After three tests you will see the same two or three reasons repeating."
        ]
      },
      {
        "t": "note",
        "title": "These are original questions",
        "text": "The questions in our workbook were written by a Korean teacher in the official format. They are practice material, not past exam papers, so use them to build the habit and the speed, and check the current official guide for the exact format of the test you are taking."
      },
      {
        "t": "p",
        "text": "If you want to see what a unit looks like before you buy anything, the book page has a free sample."
      },
      {
        "t": "link",
        "href": "/shop/topik1-reading-mock/",
        "title": "10 Reading Practice Tests (for TOPIK I)",
        "note": "400 original questions, solving methods for each type, answers and explanations at the back"
      },
      {
        "t": "link",
        "href": "/shop/",
        "title": "Everykoreans book shop",
        "note": "All workbooks, each with a free sample"
      }
    ]
  },
  {
    "id": "scored-sample-answers-for-topik-ii-writing",
    "lang": "en",
    "title": "Why Scored Sample Answers Teach More Than Model Answers (TOPIK II Writing 53–54)",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "TOPIK"
    ],
    "excerpt": "A model answer shows you the top of the mountain. A high, a middle and a low answer with scores show you the steps. Here is how to use scored samples to fix your own TOPIK II writing.",
    "blocks": [
      {
        "t": "p",
        "text": "Most TOPIK II writing books give one model answer per question. It is a good answer, and it is also a problem: you read it, you think “I understand,” and you still cannot write it yourself. The gap between your draft and the model is too wide to see."
      },
      {
        "t": "p",
        "text": "A better teaching tool is three answers to the same question: one high, one middle, one low, each with a score and the reasons. Now the gap is cut into steps, and you can find which step you are standing on."
      },
      {
        "t": "h",
        "text": "What changes between a low and a high answer"
      },
      {
        "t": "p",
        "text": "Take question 53, where you describe data. Here is a low sentence, written by us as an example:"
      },
      {
        "t": "p",
        "text": "그래프는 사람이 많이 늘었습니다."
      },
      {
        "t": "p",
        "text": "It is understandable, but it has several problems. It does not say what the data is. It uses the polite spoken ending ‑습니다 instead of the plain written style ‑다. It does not say when, and it does not say how much. A higher answer fixes each one:"
      },
      {
        "t": "p",
        "text": "조사 결과에 따르면 2020년에 비해 2023년에는 이용자가 두 배로 늘어난 것으로 나타났다."
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Source of the data: 조사 결과에 따르면",
          "Comparison with a time: 2020년에 비해 2023년에는",
          "Size of the change: 두 배로",
          "Written style: 나타났다 (plain form, not ‑습니다)"
        ]
      },
      {
        "t": "h",
        "text": "How to use scored samples"
      },
      {
        "t": "list",
        "ordered": true,
        "items": [
          "Write your own answer first, before you look at any sample.",
          "Read the low sample and say what is wrong with it. If you can name the problems, you already know what to avoid.",
          "Read the middle and the high sample and find the exact words that earn the extra points.",
          "Score your own answer against the criteria and note the one change that would add the most."
        ]
      },
      {
        "t": "p",
        "text": "Question 53 asks for a short description of data and question 54 asks for a longer argument, and the check is different for each: for 53 it is accuracy and written style, for 54 it is structure and how well you support your point. Check the current official guide for the length and the scoring of each question before you plan your practice."
      },
      {
        "t": "note",
        "title": "Original practice material",
        "text": "Our workbook has 100 original questions for 53 and 54, each with a model answer, scoring criteria, and high, middle and low sample answers with scores and reasons. They are not past exam papers."
      },
      {
        "t": "link",
        "href": "/shop/topik2-writing-53-54/",
        "title": "Writing Practice 53–54 (for TOPIK II)",
        "note": "Model answers, scoring criteria and three scored samples for each question"
      },
      {
        "t": "link",
        "href": "/blog/topik-writing-53-english.html",
        "title": "A free guide to question 53",
        "note": "Structure and useful phrases, no purchase needed"
      }
    ]
  },
  {
    "id": "how-to-check-a-korean-workbook-before-you-buy",
    "lang": "en",
    "title": "How to Check a Korean Workbook Before You Buy It: 6 Questions",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "Roadmap"
    ],
    "excerpt": "Not every workbook fits every learner. Six questions you can answer in ten minutes from a sample page, so you only buy a book you will actually finish.",
    "blocks": [
      {
        "t": "p",
        "text": "Most unfinished workbooks were not bad books. They were the wrong book for that learner at that moment. The cover and the page count tell you very little. A sample tells you almost everything, if you know what to look at."
      },
      {
        "t": "h",
        "text": "The six questions"
      },
      {
        "t": "list",
        "ordered": true,
        "items": [
          "Is the level right? Open a unit and read the explanation. You should understand most of it, with a few new things to learn. If everything is new, the book is too hard. If nothing is new, it is too easy.",
          "Does it make you write? Learning sticks when you produce the language. Look for blanks to fill, sentences to complete and tables to copy by hand, not only text to read.",
          "Can you check your own work? A workbook without an answer key is a reading book. Check that the answers are at the back, and that they are more than a bare list.",
          "Is the explanation in a language you read easily? An English explanation of Korean grammar is not the same as a Korean one. Pick the one you can read without stopping.",
          "Is the Korean natural, and is it clear where the examples come from? Examples should sound like something a person would say. For exam books, check whether the questions are past papers or original practice material, and whether the book says so.",
          "Will you actually open it? A book you can print or read on your phone, and a unit you can finish in one sitting, has a better chance than a heavy book that needs a free weekend."
        ]
      },
      {
        "t": "h",
        "text": "How to do it in ten minutes"
      },
      {
        "t": "p",
        "text": "Download the sample. Read one unit slowly, do the practice without looking at the answers, then check. If you made a mistake, see whether the answer key explains why. That one unit answers all six questions."
      },
      {
        "t": "note",
        "title": "Our own samples",
        "text": "Every workbook on our shop has a free sample PDF with the cover, the contents and the first units. You can download it without an email address."
      },
      {
        "t": "link",
        "href": "/shop/",
        "title": "Everykoreans book shop",
        "note": "Pick a book and download its free sample first"
      },
      {
        "t": "link",
        "href": "/blog/korean-workbooks-for-english-speakers.html",
        "title": "Korean Workbooks for English Speakers: Which One to Start With",
        "note": "Our own guide to choosing between the workbooks"
      }
    ]
  },
  {
    "id": "korean-idioms-and-proverbs-you-will-hear",
    "lang": "en",
    "title": "10 Korean Idioms and Proverbs You Will Actually Hear",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "Real Korean"
    ],
    "excerpt": "Ten common Korean idioms, proverbs and four-character idioms with the literal meaning, the real meaning in English and an example sentence for each.",
    "blocks": [
      {
        "t": "p",
        "text": "Korean speakers use idioms and proverbs all the time, and TOPIK reading passages use them too. The trick is that the literal words rarely tell you the meaning. Here are ten that come up often, each with the word-for-word translation, what it really means, and a sentence you can copy."
      },
      {
        "t": "p",
        "text": "There are three kinds. A proverb (속담) is a whole saying. An idiom (관용구) is a short fixed phrase, often built on a body part. A four-character idiom (사자성어) comes from Chinese characters and is usually written in four syllables."
      },
      {
        "t": "h",
        "text": "하늘의 별 따기 — proverb · 속담"
      },
      {
        "t": "p",
        "text": "Literally: “plucking stars from the sky.” Meaning: reaching for the stars; next to impossible."
      },
      {
        "t": "p",
        "text": "성수기에 주말 기차표를 예매하는 건 하늘의 별 따기처럼 어려워.  (Booking weekend train tickets in peak seasons is plucking stars from skies.)"
      },
      {
        "t": "h",
        "text": "누워서 떡 먹기 — proverb · 속담"
      },
      {
        "t": "p",
        "text": "Literally: “eating rice cakes lying down.” Meaning: a piece of cake; as easy as pie."
      },
      {
        "t": "p",
        "text": "컴퓨터 포맷 정도는 오랜 경험이 있어서 내게는 누워서 떡 먹기야.  (Formatting computers is a piece of cake for me thanks to long experience.)"
      },
      {
        "t": "h",
        "text": "시작이 반이다 — proverb · 속담"
      },
      {
        "t": "p",
        "text": "Literally: “the start is half of it.” Meaning: well begun is half done; starting is the hardest part."
      },
      {
        "t": "p",
        "text": "운동하기 귀찮아도 시작이 반이니 일단 운동화부터 신고 나가자.  (Even if unmotivated to exercise, starting is half done, so let's put on shoes.)"
      },
      {
        "t": "h",
        "text": "백지장도 맞들면 낫다 — proverb · 속담"
      },
      {
        "t": "p",
        "text": "Literally: “even a sheet of blank paper is lighter when held together.” Meaning: many hands make light work; cooperation makes any task easier."
      },
      {
        "t": "p",
        "text": "청소가 간단해 보여도 백지장도 맞들면 나으니 같이 청소하자.  (Even if cleaning looks simple, two heads are better than one, so let's do it together.)"
      },
      {
        "t": "h",
        "text": "호랑이도 제 말 하면 온다 — proverb · 속담"
      },
      {
        "t": "p",
        "text": "Literally: “speak of the tiger and it comes.” Meaning: speak of the devil and he appears."
      },
      {
        "t": "p",
        "text": "민수 이야기하고 있었는데 호랑이도 제 말 하면 온다더니 마침 왔네.  (We were just talking about Minsu, and speak of the devil, here he comes.)"
      },
      {
        "t": "h",
        "text": "발이 넓다 — idiom · 관용구"
      },
      {
        "t": "p",
        "text": "Literally: “feet are wide.” Meaning: to have a wide circle of acquaintances; to be well-connected."
      },
      {
        "t": "p",
        "text": "그 친구는 발이 넓어서 어느 모임에 가나 아는 사람이 있어요.  (That friend is so well-connected that he knows someone in every gathering.)"
      },
      {
        "t": "h",
        "text": "귀가 얇다 — idiom · 관용구"
      },
      {
        "t": "p",
        "text": "Literally: “ears are thin.” Meaning: to be gullible; to be easily influenced by others' words."
      },
      {
        "t": "p",
        "text": "귀가 얇아서 남들이 좋다고 추천하는 물건은 바로 사 버려요.  (Because I am gullible, I immediately buy anything others recommend as good.)"
      },
      {
        "t": "h",
        "text": "입이 무겁다 — idiom · 관용구"
      },
      {
        "t": "p",
        "text": "Literally: “mouth is heavy.” Meaning: to be tight-lipped; to be good at keeping secrets."
      },
      {
        "t": "p",
        "text": "그 친구는 입이 무거워서 남에게 개인적인 고민을 털어놓기 좋아요.  (That friend is so tight-lipped that it is easy to confide personal worries to him.)"
      },
      {
        "t": "h",
        "text": "일석이조 — four-character idiom · 사자성어"
      },
      {
        "t": "p",
        "text": "Literally: “one stone, two birds.” Meaning: to kill two birds with one stone."
      },
      {
        "t": "p",
        "text": "자전거로 출퇴근하면 운동도 되고 돈도 아끼니 일석이조예요.  (Commuting by bicycle gives you exercise and saves money, so it kills two birds with one stone.)"
      },
      {
        "t": "h",
        "text": "작심삼일 — four-character idiom · 사자성어"
      },
      {
        "t": "p",
        "text": "Literally: “resolved heart lasts three days.” Meaning: giving up on a resolution after just three days."
      },
      {
        "t": "p",
        "text": "새해 운동 계획이 작심삼일로 끝나지 않게 매일 확인해야겠어요.  (I must check daily so my New Year workout plan does not fizzle out after three days.)"
      },
      {
        "t": "h",
        "text": "How to learn them"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Learn the literal picture first, because a vivid image sticks. “Plucking stars from the sky” is easy to remember, and so is its meaning: nearly impossible.",
          "Copy the example sentence, then change one word to make your own.",
          "Notice the tone. Some idioms are praise, some are warnings, and some are only for casual talk."
        ]
      },
      {
        "t": "p",
        "text": "A full workbook with 449 idioms, proverbs and four-character idioms is now available: 30 units, each with meanings, literal translations, example sentences and writing practice. Every book has a free sample."
      },
      {
        "t": "link",
        "href": "/shop/",
        "title": "Everykoreans book shop",
        "note": "See the workbooks that are available now"
      },
      {
        "t": "link",
        "href": "/blog/",
        "title": "More free articles",
        "note": "Grammar, TOPIK and real-life Korean"
      }
    ]
  },
  /* 책 소개 · 공부법 — 홈 책 코너 마케팅(2026-10-27) */
  {
    "id": "how-to-memorise-korean-vocabulary",
    "lang": "en",
    "title": "How to Memorise Korean Vocabulary: Write It, Say It, Use It",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "Roadmap"
    ],
    "excerpt": "Reading a word list feels productive and is not. A simple write-it, say-it, use-it routine for remembering Korean words, with a weekly rhythm you can keep.",
    "blocks": [
      {
        "t": "p",
        "text": "Most learners start with a word list and read it. It feels like progress, but a week later half the words have gone. The words that stay are the ones you had to produce: write them, say them and put them into a sentence of your own."
      },
      {
        "t": "h",
        "text": "Step 1: Read the word once, with its sentence"
      },
      {
        "t": "p",
        "text": "A word on its own is thin. A word inside a sentence tells you which particle goes with it and how it behaves. Read the example sentence aloud before you do anything else."
      },
      {
        "t": "h",
        "text": "Step 2: Write it three ways"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Cover the Korean and write it from the English meaning.",
          "Cover the meaning and write the English from the Korean.",
          "Write one sentence of your own with the word in it. It does not have to be clever, only correct."
        ]
      },
      {
        "t": "h",
        "text": "Step 3: Check and mark the weak ones"
      },
      {
        "t": "p",
        "text": "Check your answers against a key and mark the words you missed. Those are tomorrow’s words. A short checkup after every 20 words keeps the pile small enough to finish."
      },
      {
        "t": "h",
        "text": "Step 4: Come back after a few days"
      },
      {
        "t": "p",
        "text": "Re-do only the marked words two or three days later, and again a week later. Do not re-do everything. The repetition is for the words that are still shaky."
      },
      {
        "t": "h",
        "text": "A weekly rhythm"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Three days a week: one new unit of about 20 words (steps 1–3).",
          "Two days a week: a short review of the marked words from earlier units (step 4).",
          "One day a week: a game or a quiz on your phone, just for fun."
        ]
      },
      {
        "t": "p",
        "text": "This is exactly how our workbooks are built: 20 words per unit, write the meaning, write the word, write a sentence, take a checkup, and mark it with the answer key. Each unit has a QR code to a free match game for the same words."
      },
      {
        "t": "link",
        "href": "/shop/",
        "title": "See the vocabulary workbooks",
        "note": "Intermediate Vocabulary Workbooks 1–3 (for TOPIK II) are available as PDF"
      },
      {
        "t": "link",
        "href": "/topik-vocabulary-list/",
        "title": "Free TOPIK vocabulary lists",
        "note": "Browse the words online"
      }
    ]
  },
  /* 책 소개 · 공부법 — 홈 책 코너 마케팅(2026-10-27) */
  {
      "id": "native-vs-sino-korean-numbers-english",
      "lang": "en",
      "title": "Korean Numbers: Native Korean vs Sino-Korean, and Which One to Use",
      "date": "2026-11-07",
      "updated": "2026-11-07",
      "tags": [
          "English",
          "Grammar"
      ],
      "excerpt": "Korean has two number systems. Native Korean counts things, ages and the hour; Sino-Korean handles dates, minutes, money and phone numbers. Here is the rule, examples, and the mistakes that give learners away.",
      "blocks": [
          {
              "t": "p",
              "text": "Korean has two number systems. Native Korean numbers (하나, 둘, 셋…) are used for counting things and people, for age, and for the hour on the clock. Sino-Korean numbers (일, 이, 삼…) are used for dates, minutes, money, phone numbers, floors and addresses. Most numbers you say in a day follow this split, so learning it once saves you a lot of guessing."
          },
          {
              "t": "h",
              "text": "Use native Korean numbers for counting and the hour"
          },
          {
              "t": "p",
              "text": "Native Korean numbers go from 하나 (1) to 아흔아홉 (99). They almost always come with a counter such as 개 (things), 명 (people), 잔 (cups) or 권 (books), and the first few numbers change shape in front of a counter: 하나 → 한, 둘 → 두, 셋 → 세, 넷 → 네, 스물 → 스무."
          },
          {
              "t": "ex",
              "ko": "사과 세 개 주세요.",
              "en": "Please give me three apples."
          },
          {
              "t": "ex",
              "ko": "친구가 두 명 왔어요.",
              "en": "Two friends came."
          },
          {
              "t": "ex",
              "ko": "저는 스무 살이에요.",
              "en": "I am twenty years old."
          },
          {
              "t": "ex",
              "ko": "지금 세 시예요.",
              "en": "It is three o'clock now. (the hour uses a native number)"
          },
          {
              "t": "h",
              "text": "Use Sino-Korean numbers for dates, minutes, money and phone numbers"
          },
          {
              "t": "p",
              "text": "Sino-Korean numbers (일, 이, 삼, 사, 오, 육, 칠, 팔, 구, 십) build every number above 99 and are used wherever you read a number off a label, a calendar or a price tag."
          },
          {
              "t": "ex",
              "ko": "오늘은 십일월 칠 일이에요.",
              "en": "Today is November 7th."
          },
          {
              "t": "ex",
              "ko": "이 가방은 이만 원이에요.",
              "en": "This bag is 20,000 won."
          },
          {
              "t": "ex",
              "ko": "제 전화번호는 공일공 일이삼사 오육칠팔이에요.",
              "en": "My phone number is 010-1234-5678."
          },
          {
              "t": "ex",
              "ko": "저는 오 층에 살아요.",
              "en": "I live on the fifth floor."
          },
          {
              "t": "h",
              "text": "Clock time uses both at once"
          },
          {
              "t": "p",
              "text": "The hour is native Korean and the minutes are Sino-Korean. That is why 3:15 is 「세 시 십오 분」 and not 「삼 시 십오 분」."
          },
          {
              "t": "dlg",
              "lines": [
                  "A: 지금 몇 시예요?",
                  "B: 세 시 십오 분이에요."
              ]
          },
          {
              "t": "h",
              "text": "Three mistakes that give learners away"
          },
          {
              "t": "quote",
              "lines": [
                  "세 시 (Correct: three o'clock)",
                  "삼 시 (Incorrect: the hour takes a native number)",
                  "한 개 (Correct: one piece)",
                  "하나 개 (Incorrect: 하나 shortens to 한 before a counter)",
                  "스무 살 (Correct, spoken: twenty years old)",
                  "이십 살 (Incorrect in speech: age is counted with native numbers)"
              ]
          },
          {
              "t": "p",
              "text": "In formal writing you will see age written with the Sino-Korean counter 세 (이십 세), which is why you may see both forms in print. In speech, use the native form."
          },
          {
              "t": "h",
              "text": "Two months are irregular"
          },
          {
              "t": "p",
              "text": "Months use Sino-Korean numbers plus 월, with two exceptions: June is 유월 (not 육월) and October is 시월 (not 십월). The other ten follow the pattern: 일월, 이월, 삼월, 사월, 오월, 칠월, 팔월, 구월, 십일월, 십이월."
          },
          {
              "t": "h",
              "text": "One more rule: big numbers have no native form"
          },
          {
              "t": "p",
              "text": "Native Korean numbers stop at 99. From 100 on you switch to Sino-Korean (백, 천, 만), even when you are counting objects, so 백 개 is correct for 100 items. Fluent speakers mix the two systems quickly because each word has its own habit, so the quickest way to get comfortable is to say real sentences aloud rather than memorise tables."
          },
          {
              "t": "link",
              "href": "/numbers-counters-worksheet/",
              "title": "Numbers and counters worksheet",
              "note": "Free printable practice with an answer key: native and Sino-Korean numbers and the counters that go with them"
          },
          {
              "t": "link",
              "href": "/days-months-dates-worksheet/",
              "title": "Days, months and dates worksheet",
              "note": "Practice 유월, 시월 and every date in a sentence"
          },
          {
              "t": "link",
              "href": "/shop/first-steps-workbook/",
              "title": "Korean First Steps Workbook (PDF)",
              "note": "A beginner workbook with a numbers and counters unit, answers included"
          }
      ]
  },
  {
      "id": "e-vs-eseo-english",
      "lang": "en",
      "title": "에 vs 에서: Where Things Are and Where Things Happen",
      "date": "2026-11-07",
      "updated": "2026-11-07",
      "tags": [
          "English",
          "Grammar"
      ],
      "excerpt": "Both particles can mean 'at' in English, which is why learners mix them up. The difference is simple: 에 marks where something exists or where you are going; 에서 marks where an action happens or where it starts.",
      "blocks": [
          {
              "t": "p",
              "text": "에 marks a place where something exists or a place you are going to, and it also marks a point in time. 에서 marks the place where an action happens and the place something starts from. Both are often translated as 'at' or 'in', which is why English speakers mix them up, but Korean decides by the verb, not by the noun."
          },
          {
              "t": "h",
              "text": "A quick test: look at the verb"
          },
          {
              "t": "p",
              "text": "If the verb is about being somewhere or moving to a place (있다, 없다, 가다, 오다, 살다), use 에. If the verb is an action done at a place (먹다, 공부하다, 일하다, 만나다, 쉬다), use 에서."
          },
          {
              "t": "ex",
              "ko": "집에 있어요.",
              "en": "I am at home. (existing in a place)"
          },
          {
              "t": "ex",
              "ko": "집에서 쉬어요.",
              "en": "I rest at home. (an action done there)"
          },
          {
              "t": "ex",
              "ko": "학교에 가요.",
              "en": "I go to school. (destination)"
          },
          {
              "t": "ex",
              "ko": "학교에서 공부해요.",
              "en": "I study at school. (an action done there)"
          },
          {
              "t": "h",
              "text": "에서 also means 'from'"
          },
          {
              "t": "p",
              "text": "에서 marks where an action starts, so it can be translated as 'from'. It pairs with 까지 ('to') when you describe a route."
          },
          {
              "t": "ex",
              "ko": "서울에서 왔어요.",
              "en": "I came from Seoul."
          },
          {
              "t": "ex",
              "ko": "집에서 학교까지 십 분 걸려요.",
              "en": "It takes ten minutes from home to school."
          },
          {
              "t": "h",
              "text": "에 also marks time"
          },
          {
              "t": "p",
              "text": "에 attaches to clock times, days, months and years, but not to 오늘, 어제, 내일 or 지금."
          },
          {
              "t": "ex",
              "ko": "일곱 시에 일어나요.",
              "en": "I get up at seven."
          },
          {
              "t": "ex",
              "ko": "월요일에 시험이 있어요.",
              "en": "I have an exam on Monday."
          },
          {
              "t": "ex",
              "ko": "어제 친구를 만났어요.",
              "en": "I met a friend yesterday. (no 에 after 어제)"
          },
          {
              "t": "h",
              "text": "The mistakes you will hear most often"
          },
          {
              "t": "quote",
              "lines": [
                  "학교에서 공부해요. (Correct: study at school)",
                  "학교에 공부해요. (Incorrect: studying is an action, so use 에서)",
                  "서울에 있어요. (Correct: I am in Seoul)",
                  "서울에서 있어요. (Incorrect: 있다 is about existing, so use 에)"
              ]
          },
          {
              "t": "h",
              "text": "What about 살다 (to live)?"
          },
          {
              "t": "p",
              "text": "Textbooks teach 「서울에 살아요」 with 에, and that is the form to use first. You will also hear 「서울에서 살아요」, which is natural when the speaker is talking about their life there as an ongoing activity, so do not be surprised when you meet both."
          },
          {
              "t": "dlg",
              "lines": [
                  "A: 어디에 살아요?",
                  "B: 부산에 살아요. 회사는 서울에 있고, 일은 집에서 해요."
              ]
          },
          {
              "t": "link",
              "href": "/location-places-exist-worksheet/",
              "title": "Location and existence worksheet",
              "note": "Free printable practice with 에 and 있다/없다, with an answer key"
          },
          {
              "t": "link",
              "href": "/korean-particles-worksheet/",
              "title": "Korean particles worksheet",
              "note": "Sentences to complete with the right particle, answer key included"
          },
          {
              "t": "link",
              "href": "/compare/26.html",
              "title": "All 20 Korean particles, compared",
              "note": "See 에 and 에서 next to 은/는, 이/가, 을/를 and the rest"
          },
          {
              "t": "link",
              "href": "/shop/particles-workbook/",
              "title": "Korean Particles Workbook (PDF)",
              "note": "20 particles, practised in context, with answers"
          }
      ]
  },
  {
      "id": "korean-irregular-verbs-english",
      "lang": "en",
      "title": "Korean Irregular Verbs: Six Patterns and How to Spot Them",
      "date": "2026-11-08",
      "updated": "2026-11-08",
      "tags": [
          "English",
          "Grammar"
      ],
      "excerpt": "Most Korean irregular verbs fall into six patterns, and each one is triggered by the last letter of the stem. Here are the patterns, the polite forms, and the look-alike verbs that are not irregular.",
      "blocks": [
          {
              "t": "p",
              "text": "A Korean irregular verb is one whose stem changes when you add an ending that starts with a vowel, such as -아요/어요. Most of them fall into six patterns, and each pattern is triggered by the last letter of the stem: ㅂ, ㄷ, ㅅ, 르, ㅡ and ㅎ. Learning the patterns is much faster than memorising verbs one by one."
          },
          {
              "t": "h",
              "text": "ㅂ irregular: ㅂ becomes 우 or 와"
          },
          {
              "t": "p",
              "text": "The final ㅂ turns into 우 before -어요, and into 와 for two common verbs, 돕다 and 곱다."
          },
          {
              "t": "ex",
              "ko": "오늘은 정말 더워요.",
              "en": "It is really hot today. (덥다 → 더워요)"
          },
          {
              "t": "ex",
              "ko": "한국어 문법이 조금 어려워요.",
              "en": "Korean grammar is a little difficult. (어렵다 → 어려워요)"
          },
          {
              "t": "ex",
              "ko": "친구가 저를 도와요.",
              "en": "My friend helps me. (돕다 → 도와요)"
          },
          {
              "t": "h",
              "text": "ㄷ irregular: ㄷ becomes ㄹ"
          },
          {
              "t": "p",
              "text": "Three verbs you will use all the time: 듣다 (to hear), 걷다 (to walk) and 묻다 (to ask)."
          },
          {
              "t": "ex",
              "ko": "저는 음악을 들어요.",
              "en": "I listen to music. (듣다 → 들어요)"
          },
          {
              "t": "ex",
              "ko": "매일 삼십 분 걸어요.",
              "en": "I walk thirty minutes every day. (걷다 → 걸어요)"
          },
          {
              "t": "h",
              "text": "ㅅ irregular: the ㅅ disappears"
          },
          {
              "t": "ex",
              "ko": "집을 지어요.",
              "en": "They build a house. (짓다 → 지어요)"
          },
          {
              "t": "ex",
              "ko": "감기가 나아요.",
              "en": "The cold gets better. (낫다 → 나아요)"
          },
          {
              "t": "h",
              "text": "르 irregular: an extra ㄹ appears"
          },
          {
              "t": "p",
              "text": "For verbs ending in 르, the ㅡ drops and a ㄹ is added to the syllable before it: 모르다 → 몰라요, 부르다 → 불러요, 빠르다 → 빨라요, 다르다 → 달라요."
          },
          {
              "t": "ex",
              "ko": "저는 그 사람을 몰라요.",
              "en": "I do not know that person."
          },
          {
              "t": "ex",
              "ko": "이 기차는 정말 빨라요.",
              "en": "This train is really fast."
          },
          {
              "t": "h",
              "text": "ㅡ irregular: the ㅡ drops"
          },
          {
              "t": "p",
              "text": "If the stem ends in ㅡ, drop it and pick 아 or 어 by looking at the syllable before it. If that syllable has ㅏ or ㅗ, use 아; otherwise use 어. A one-syllable stem like 쓰다 or 크다 takes 어."
          },
          {
              "t": "ex",
              "ko": "요즘 많이 바빠요.",
              "en": "I am very busy these days. (바쁘다 → 바빠요)"
          },
          {
              "t": "ex",
              "ko": "이 꽃은 정말 예뻐요.",
              "en": "This flower is really pretty. (예쁘다 → 예뻐요)"
          },
          {
              "t": "ex",
              "ko": "편지를 써요.",
              "en": "I write a letter. (쓰다 → 써요)"
          },
          {
              "t": "h",
              "text": "ㅎ irregular: some colour and question adjectives"
          },
          {
              "t": "p",
              "text": "A handful of adjectives ending in ㅎ drop it and change the vowel to ㅐ: 어떻다 → 어때요, 그렇다 → 그래요, 파랗다 → 파래요, 노랗다 → 노래요."
          },
          {
              "t": "dlg",
              "lines": [
                  "A: 요즘 어때요?",
                  "B: 괜찮아요. 하늘이 정말 파래요."
              ]
          },
          {
              "t": "h",
              "text": "Look-alike verbs that are NOT irregular"
          },
          {
              "t": "p",
              "text": "Some verbs end in the same letter but stay regular, and this is the trap that catches most learners. 입다 (to wear) is 입어요, 잡다 (to hold) is 잡아요 and 좁다 (to be narrow) is 좁아요. 받다 (to receive) is 받아요 and 닫다 (to close) is 닫아요. 웃다 (to laugh) is 웃어요 and 씻다 (to wash) is 씻어요. 좋다 (to be good) is 좋아요."
          },
          {
              "t": "quote",
              "lines": [
                  "추워요 (Correct: 춥다 is a ㅂ irregular)",
                  "춥어요 (Incorrect)",
                  "입어요 (Correct: 입다 is regular)",
                  "이워요 (Incorrect)",
                  "들어요 (Correct: 듣다 is a ㄷ irregular, to hear)",
                  "듣어요 (Incorrect)"
              ]
          },
          {
              "t": "p",
              "text": "There is no rule that predicts which verb ending in ㅂ, ㄷ or ㅅ is irregular, so learn the common irregular ones as a set of about twenty verbs and treat the rest as regular."
          },
          {
              "t": "link",
              "href": "/irregular-verbs-worksheet/",
              "title": "Irregular verbs worksheet",
              "note": "Free printable practice with an answer key for ㅂ, ㄷ, ㅅ, 르, ㅡ and ㅎ verbs"
          },
          {
              "t": "link",
              "href": "/polite-present-worksheet/",
              "title": "Polite present tense worksheet",
              "note": "Practise the regular -아요/어요 forms first"
          },
          {
              "t": "link",
              "href": "/shop/first-steps-workbook/",
              "title": "Korean First Steps Workbook (PDF)",
              "note": "A beginner workbook with polite present verbs and answer keys"
          }
      ]
  },
  {
      "id": "korean-counters-english",
      "lang": "en",
      "title": "Korean Counters: 개, 명, 마리, 권, 잔 and How to Choose",
      "date": "2026-11-08",
      "updated": "2026-11-08",
      "tags": [
          "English",
          "Grammar"
      ],
      "excerpt": "In Korean you cannot just put a number in front of a noun. You need a counter, and the counter depends on what you are counting. Here are the eight counters that cover most daily life, with the word order and the usual mistakes.",
      "blocks": [
          {
              "t": "p",
              "text": "In Korean you do not put a number directly before a noun. You say the noun, then the number, then a counter that fits the thing you are counting: 사과 세 개 (three apples), 친구 두 명 (two friends), 책 네 권 (four books). The counter depends on the kind of thing, and the number is usually a native Korean number."
          },
          {
              "t": "h",
              "text": "The word order"
          },
          {
              "t": "p",
              "text": "The pattern is noun + number + counter. The first four native numbers change shape in front of a counter: 한, 두, 세, 네. Twenty becomes 스무."
          },
          {
              "t": "ex",
              "ko": "커피 한 잔 주세요.",
              "en": "One coffee, please."
          },
          {
              "t": "ex",
              "ko": "학생이 스무 명 있어요.",
              "en": "There are twenty students."
          },
          {
              "t": "h",
              "text": "Eight counters that cover most days"
          },
          {
              "t": "p",
              "text": "개 is the general counter for objects and is the safe default. 명 is for people, and 분 is the honorific form for people you want to respect. 마리 is for animals, 권 for books, 잔 for cups and glasses, 병 for bottles, and 장 for flat things such as paper and tickets."
          },
          {
              "t": "ex",
              "ko": "고양이가 세 마리 있어요.",
              "en": "I have three cats. (마리 for animals)"
          },
          {
              "t": "ex",
              "ko": "책을 두 권 샀어요.",
              "en": "I bought two books. (권 for books)"
          },
          {
              "t": "ex",
              "ko": "물 두 병 주세요.",
              "en": "Two bottles of water, please. (병 for bottles)"
          },
          {
              "t": "ex",
              "ko": "표 한 장 주세요.",
              "en": "One ticket, please. (장 for flat things)"
          },
          {
              "t": "ex",
              "ko": "손님이 두 분 오셨어요.",
              "en": "Two guests have arrived. (분 for people you respect)"
          },
          {
              "t": "h",
              "text": "Some counters take Sino-Korean numbers"
          },
          {
              "t": "p",
              "text": "Most counters take native numbers, but a few take Sino-Korean ones: 층 (floors), 분 (minutes), 원 (won), 년, 월 and 일 (years, months, days). So you say 오 층, 십 분, 이천 원."
          },
          {
              "t": "p",
              "text": "One counter works in both ways. 번 means 'times' with native numbers (한 번, 두 번), and it marks a number in a list with Sino-Korean numbers (일 번, 이 번). The context tells you which one you need."
          },
          {
              "t": "h",
              "text": "Mistakes learners make"
          },
          {
              "t": "quote",
              "lines": [
                  "친구 두 명 (Correct: 명 for people)",
                  "친구 두 개 (Incorrect: 개 is for objects, not people)",
                  "고양이 세 마리 (Correct: 마리 for animals)",
                  "고양이 세 개 (Incorrect)",
                  "사과 한 개 (Correct: 하나 becomes 한)",
                  "사과 하나 개 (Incorrect)"
              ]
          },
          {
              "t": "p",
              "text": "The most common error is using 개 for everything. It is not wrong for objects, but it sounds flat when a more specific counter exists, and it is wrong for people and animals."
          },
          {
              "t": "p",
              "text": "If you meet an unfamiliar thing, you can often ask the person: 「이건 어떻게 세요?」 (How do you count this?). Native speakers will tell you the right counter, and you will remember it better than from a list. The native-versus-Sino-Korean split behind all this is explained in our guide to Korean numbers."
          },
          {
              "t": "link",
              "href": "/blog/native-vs-sino-korean-numbers-english.html",
              "title": "Korean Numbers: Native Korean vs Sino-Korean",
              "note": "Which number system to use for age, time, dates and money"
          },
          {
              "t": "link",
              "href": "/numbers-counters-worksheet/",
              "title": "Numbers and counters worksheet",
              "note": "Free printable practice with an answer key"
          },
          {
              "t": "link",
              "href": "/shop/first-steps-workbook/",
              "title": "Korean First Steps Workbook (PDF)",
              "note": "A beginner workbook with a numbers and counters unit"
          }
      ]
  },
  {
    "id": "topik-i-vocabulary-study-plan",
    "lang": "en",
    "title": "TOPIK I Vocabulary: A Study Plan for All 1,931 Words",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "TOPIK"
    ],
    "excerpt": "The TOPIK I word list has 1,931 words. Here is how to split it into 97 short units, how fast you can go, and how to check that the words really stuck.",
    "blocks": [
      {
        "t": "p",
        "text": "TOPIK I covers levels 1 and 2, and our TOPIK I word list has 1,931 words. That sounds like a lot until you cut it into pieces. At 20 words a unit it is 97 units."
      },
      {
        "t": "h",
        "text": "How fast can you go?"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "One unit a day: 97 days, about 14 weeks.",
          "Five units a week: about 20 weeks, with weekends free for review.",
          "Three units a week: about 32 weeks. Slower, but easy to keep up next to a job or classes."
        ]
      },
      {
        "t": "p",
        "text": "Pick the pace you can still follow in week six. A slow plan you finish beats a fast plan you drop."
      },
      {
        "t": "h",
        "text": "Each unit, the same way"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Read the 20 words with their example sentences, aloud.",
          "Write the meaning, write the Korean word and write one sentence of your own.",
          "Take the short checkup and mark it against the answer key.",
          "Circle what you missed and re-do only those words a few days later."
        ]
      },
      {
        "t": "h",
        "text": "Do not skip the look-alikes"
      },
      {
        "t": "p",
        "text": "Learners often mix up words that look or sound alike, or that mean almost the same thing in English. Spend a minute on those notes in each unit instead of treating them as extras."
      },
      {
        "t": "h",
        "text": "A book for this is coming"
      },
      {
        "t": "p",
        "text": "We are preparing Beginner Essential Vocabulary (for TOPIK I): all 1,931 words in 97 units, with example sentences, checkups, writing practice and an answer key. Until it is ready, you can browse the same word list for free online."
      },
      {
        "t": "link",
        "href": "/topik-vocabulary-list/",
        "title": "Free TOPIK vocabulary lists",
        "note": "Browse the words online"
      },
      {
        "t": "link",
        "href": "/shop/",
        "title": "Everykoreans book shop",
        "note": "See what is available now and what is coming"
      }
    ]
  },
  /* 책 소개 — 홈 책 코너와 같이 올림(2026-10-27) */
  {
    "id": "korean-workbooks-for-english-speakers",
    "lang": "en",
    "title": "Korean Workbooks for English Speakers: Which One to Start With",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "Roadmap"
    ],
    "excerpt": "A guide to the Everykoreans PDF workbook library: Hangul and particles for beginners, a three-book TOPIK II vocabulary series, TOPIK II writing practice, and what is coming next.",
    "blocks": [
      {
        "t": "p",
        "text": "Everykoreans publishes printable PDF workbooks for people who learn Korean in English. They are workbooks, not textbooks: every unit gives you something to write, and every book has an answer key at the back so you can mark your own work. You download the PDF right after paying, print the pages you want, or fill it in on a tablet."
      },
      {
        "t": "p",
        "text": "The books are written by a Korean teacher and draw on the same material as the free lessons on this site. If you are not sure a book is for you, the free lessons, worksheets and TOPIK practice questions are a good way to try the style first (links at the end)."
      },
      {
        "t": "h",
        "text": "If you are just starting out"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Korean First Steps Workbook (A1): Hangul and final consonants first, then greetings, numbers and dates, family, food, shopping and the basic particles. Each unit has a short explanation, tables to copy, practice and an answer key.",
          "Korean Particles Workbook (A1–A2): 20 particles, one per unit, with the meaning, the form, examples, the trap to avoid and practice. A \"Choose the right particle\" part puts look-alikes side by side, such as 은/는 vs 이/가 and 에 vs 에서."
        ]
      },
      {
        "t": "p",
        "text": "A natural order is First Steps first, then the Particles workbook once your sentences start to grow. If you can already read Hangul and mix up particles, you can go straight to the Particles workbook."
      },
      {
        "t": "h",
        "text": "If you are preparing for TOPIK II"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Intermediate Vocabulary Workbooks 1–3 (for TOPIK II): a three-book series. Book 1 covers words 1–1,000 and Book 2 words 1,001–2,000, ranked by how often they appear in our own TOPIK II practice material. Book 3 collects 940 level-3 words that are not in Books 1 and 2.",
          "TOPIK II Writing 51–52: 100 original practice questions for the two fill-in-the-blank writing tasks, with accepted answers, the scoring point and the mistakes that lose marks."
        ]
      },
      {
        "t": "p",
        "text": "Our TOPIK practice questions are original material written for practice. They are not past exam papers."
      },
      {
        "t": "h",
        "text": "Also in the shop"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Beginner Essential Vocabulary (for TOPIK I): all 1,931 words of the TOPIK I word list in 97 units.",
          "TOPIK I Reading: 10 full practice tests, 400 original questions in the official format.",
          "TOPIK II Writing 53–54: 100 questions with a model answer, scoring criteria and three scored sample answers each.",
          "Essential Korean Idioms: 449 idioms, proverbs and four-character idioms, 30 units."
        ]
      },
      {
        "t": "h",
        "text": "How the workbooks work"
      },
      {
        "t": "p",
        "text": "The vocabulary and idiom books share one pattern: a unit of words with meanings and example sentences, then writing practice (write the meaning, write the Korean word, write your own sentence), a short checkup and an answer key. A QR code in each unit opens a free online match game for the same words, so you can practise on your phone after you have written them out."
      },
      {
        "t": "link",
        "href": "/shop/",
        "title": "Everykoreans book shop",
        "note": "All books, what is inside each one, and the PDF download"
      },
      {
        "t": "link",
        "href": "/worksheets/",
        "title": "Free printable worksheets",
        "note": "Try the worksheet style before you buy a book"
      },
      {
        "t": "link",
        "href": "/topik-writing/",
        "title": "Free TOPIK writing practice",
        "note": "Original questions with model answers and scoring points"
      }
    ]
  },
  /* 책 소개 — 홈 책 코너와 같이 올림(2026-10-27) */
  {
    "id": "topik-ii-vocabulary-workbook-series",
    "lang": "en",
    "title": "Intermediate Vocabulary Workbooks 1–3 (for TOPIK II): How the Series Works and How to Study With It",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "TOPIK"
    ],
    "excerpt": "How the three Intermediate Vocabulary Workbooks (for TOPIK II) are organised (1,000 + 1,000 + 940 words), what one unit contains, and a simple routine for working through them.",
    "blocks": [
      {
        "t": "p",
        "text": "Word lists are easy to read and hard to remember. The Intermediate Vocabulary Workbooks (for TOPIK II) turn a word list into something you write: every unit gives you 20 words, then makes you produce the meaning, the Korean word and a sentence of your own before you check the answer key."
      },
      {
        "t": "h",
        "text": "Three books, one system"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Book 1: words 1–1,000, the words that come up most often in our TOPIK II practice material. 50 units of 20 words, from level 3 to level 6.",
          "Book 2: the next 1,000 words, ranked 1,001 to 2,000 by the same measure. Also 50 units.",
          "Book 3: 940 level-3 words that are not in Books 1 and 2, in 47 units."
        ]
      },
      {
        "t": "p",
        "text": "The ranking comes from our own TOPIK II practice questions, so it shows what appears often in this kind of material. It is not an official frequency list from the exam organisers."
      },
      {
        "t": "h",
        "text": "What is in one unit"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "The 20 words, each with its part of speech, an English meaning and an example sentence with a translation.",
          "A level mark (a cheese) and a frequency mark (a potato) so you can see at a glance which words matter most.",
          "Writing practice: write the meaning, write the Korean word, and write your own sentence.",
          "A unit checkup, and a short note on look-alike words (synonyms and sound-alikes) that learners confuse.",
          "A QR code that opens a free match game for the same 20 words."
        ]
      },
      {
        "t": "p",
        "text": "Answers for every exercise are at the back of the book."
      },
      {
        "t": "h",
        "text": "A simple routine"
      },
      {
        "t": "p",
        "text": "Plan one short, focused session per unit. Fifty units at one unit a day is about seven weeks for a whole book. A pace of three or four units a week is easier to keep up alongside other study, and the checkup at the end of each unit tells you which words to repeat."
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Day 1: read the 20 words aloud, then do the writing practice without looking.",
          "Day 2: do the checkup, mark it with the answer key and circle what you missed.",
          "Day 3: play the QR match game on your phone and re-write only the circled words."
        ]
      },
      {
        "t": "h",
        "text": "Which book first?"
      },
      {
        "t": "p",
        "text": "Start with Book 1 if you are not sure: it holds the most useful words first. If you have already passed level 3 and want to fill the gaps, Book 3 collects level-3 words the other two do not cover."
      },
      {
        "t": "link",
        "href": "/shop/",
        "title": "See the three books in the shop",
        "note": "Contents, units and the PDF download"
      },
      {
        "t": "link",
        "href": "/topik-vocabulary-list/",
        "title": "Free TOPIK vocabulary lists",
        "note": "Browse words online for free"
      }
    ]
  },
  /* 책 소개 — 홈 책 코너와 같이 올림(2026-10-27) */
  {
    "id": "korean-first-steps-and-particles-workbooks",
    "lang": "en",
    "title": "Learning Korean From Zero: The First Steps and Particles Workbooks",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "Roadmap"
    ],
    "excerpt": "What is inside the Korean First Steps Workbook and the Korean Particles Workbook, who each one is for, and how to use them together in your first months of Korean.",
    "blocks": [
      {
        "t": "p",
        "text": "The first months of Korean decide whether you keep going. You need to read the script, say a few useful things, and understand why a small word like 은/는 or 에 changes the meaning. The two beginner workbooks from Everykoreans are built for exactly that stage."
      },
      {
        "t": "h",
        "text": "Korean First Steps Workbook (A1)"
      },
      {
        "t": "p",
        "text": "This workbook is made from our most-used free worksheets. It starts with Hangul and final consonants (받침), then moves through greetings, numbers and dates, family, food, shopping and the basic particles. Every unit has a short explanation, tables to copy by hand, practice, and an answer key at the back."
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Complete beginners who have just learned, or want to learn, Hangul.",
          "Teachers who need homework sheets for A1 classes.",
          "Self-learners who remember things better when they write them down."
        ]
      },
      {
        "t": "h",
        "text": "Korean Particles Workbook (A1–A2)"
      },
      {
        "t": "p",
        "text": "Particles are the small words that glue Korean together, and they are where many learners get stuck. Each unit takes one particle and covers its meaning, its form, examples, the trap to avoid, and practice. A \"Choose the right particle\" part sets look-alikes side by side, for example 은/는 vs 이/가 and 에 vs 에서, and review tests mix everything together. The answer key is at the back, and each unit has a QR code to free online practice."
      },
      {
        "t": "p",
        "text": "If you want the idea behind the most famous pair before you decide, our free article on 은/는 vs 이/가 explains it with one question instead of ten rules."
      },
      {
        "t": "h",
        "text": "Using them together"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Weeks 1–2: work through the Hangul and final-consonant units of First Steps. Read everything aloud.",
          "Weeks 3–6: continue with greetings, numbers, family, food and shopping, and copy the tables by hand.",
          "From week 4 or so: add one Particles unit a week. Re-do the \"Choose the right particle\" pages a few days later without looking."
        ]
      },
      {
        "t": "p",
        "text": "The pace is a suggestion, not a rule. The point is to write a little every day rather than a lot once a week."
      },
      {
        "t": "link",
        "href": "/shop/",
        "title": "See both workbooks in the shop",
        "note": "Contents and the PDF download"
      },
      {
        "t": "link",
        "href": "/blog/eun-neun-vs-i-ga-english.html",
        "title": "은/는 vs 이/가: one question instead of ten rules",
        "note": "Free article"
      },
      {
        "t": "link",
        "href": "/blog/read-hangul-in-a-morning-english.html",
        "title": "Can you really read Hangul in a morning?",
        "note": "Free article"
      }
    ]
  },
  /* 책 소개 — 홈 책 코너와 같이 올림(2026-10-27) */
  {
    "id": "topik-ii-writing-51-52-practice-book",
    "lang": "en",
    "title": "TOPIK II Writing 51–52 Practice Book: What Is Inside and How to Use It",
    "date": "2026-10-27",
    "updated": "2026-10-27",
    "tags": [
      "English",
      "TOPIK"
    ],
    "excerpt": "The TOPIK II Writing 51–52 practice book has 100 original questions with accepted answers, scoring points and common mistakes. Here is how to work through it.",
    "blocks": [
      {
        "t": "p",
        "text": "Questions 51 and 52 are the two fill-in-the-blank tasks at the start of the TOPIK II writing paper. They are short, so they look easy, but a wrong speech style or a spelling slip can cost you the marks. The only reliable way to get faster is to practise many of them and learn exactly what the marker rewards."
      },
      {
        "t": "h",
        "text": "What is in the book"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "100 original questions for Questions 51 and 52, one sentence per blank, in the right style.",
          "For each question, several accepted answers, because the blank can usually be filled in more than one way.",
          "The scoring point: what earns the marks.",
          "The mistakes that lose marks."
        ]
      },
      {
        "t": "p",
        "text": "This is original practice material written for practice. It is not made of past exam papers."
      },
      {
        "t": "h",
        "text": "The one thing to check every time"
      },
      {
        "t": "p",
        "text": "Question 51 usually asks for the formal polite style (-(스)ㅂ니다), as in a notice or an email, while Question 52 asks for the plain written style (-(느)ㄴ다), as in an explanatory text. Before you write anything, look at the sentences around the blank and match their ending exactly."
      },
      {
        "t": "h",
        "text": "How to use it"
      },
      {
        "t": "list",
        "ordered": false,
        "items": [
          "Do ten questions in one sitting with a timer. Aim for about five minutes per question at first and get faster.",
          "Mark your answers, then read the accepted answers and the scoring point, even for the ones you got right.",
          "Keep a list of your repeated mistakes (style, spelling, particle) and re-do those questions a week later."
        ]
      },
      {
        "t": "h",
        "text": "Next in the series"
      },
      {
        "t": "p",
        "text": "A companion book for Questions 53 and 54 is now available: 100 questions with a model answer, scoring criteria and three sample answers (high, middle and low score) with the reasons for each score."
      },
      {
        "t": "link",
        "href": "/shop/topik2-writing-51-52/",
        "title": "TOPIK II Writing 51–52 in the shop",
        "note": "Contents and the PDF download"
      },
      {
        "t": "link",
        "href": "/blog/topik-writing-51-52-english.html",
        "title": "Free guide: how to fill in the blanks in Questions 51 and 52",
        "note": "Strategy article"
      },
      {
        "t": "link",
        "href": "/topik-writing/",
        "title": "Free TOPIK writing practice",
        "note": "More original questions with model answers"
      }
    ]
  },
  /* 오늘의 문법 — tools/blog-grammar.mjs 가 만든 초안. 운영자 한마디를 채워 넣음(2026-10-20) */
  {
    "id": "grammar-daily-2026-10-20",
    "title": "오늘의 문법 4개 — 시간 · A/V-(스)ㅂ니다 · A/V-아/어요 · A/V-았/었어요 (10월 20일)",
    "date": "2026-10-20",
    "updated": "2026-10-20",
    "tags": [
      "문법",
      "초급"
    ],
    "excerpt": "10월 20일의 한국어 문법 4개 — 시간, A/V-(스)ㅂ니다, A/V-아/어요, A/V-았/었어요. 뜻 · 모양 · 예문 · 대화를 치즈감자 문법 자료로 소개합니다.",
    "body": "<p>치즈감자 사이트에 있는 문법 자료로 오늘의 문법 4개를 소개합니다. 뜻 · 모양 · 예문 · 대화를 한곳에 모았고, 문법마다 사이트의 그 문법 쪽으로 이어집니다.</p><p class=\"op-note\">문법은 외우기보다 소리 내서 문장으로 읽어 보세요. 예문 하나만 입에 붙어도 충분해요.</p><h2><a href=\"/sentence/23-5.html\">시간</a> <small>(초급 · 먼저 익힐 것)</small></h2><p>「시」는 순우리말로, 「분」은 한자어로 읽습니다. 한국어에서 가장 자주 틀리는 자리입니다.</p><p><b>In English</b> — Hours are read in native Korean numbers, while minutes are read in Sino-Korean numbers.</p><p><b>모양 · Form</b> — Native Korean number + 「시」 + Sino-Korean number + 「분」</p><h3>예문</h3><ul><li>세 시 삼십 분에 만나요.</li><li>학교가 여덟 시 반에 시작해요.</li></ul><h3>이렇게 말해요</h3><p>A: 오늘 영화 몇 시에 시작해?<br>B: 네 시 반에 시작하니까 얼른 가자.</p><p><b>주의 · Careful</b> — Say 「세 시 삼십 분」, not 「삼 시 삼십 분」. 30 minutes can also be called 「반」.</p><p><a href=\"/sentence/23-5.html\">시간 — 예문 · 연습 더 보기 →</a></p><h2><a href=\"/sentence/24-1.html\">A/V-(스)ㅂ니다</a> <small>(초급 · 시제를 나타낼 때)</small></h2><p>가장 격식 있는 말투입니다. 발표, 회의, 뉴스, 처음 만난 자리에서 씁니다.</p><p><b>In English</b> — The most formal speech style. Used in presentations, meetings, news broadcasts, and when meeting someone for the first time.</p><p><b>모양 · Form</b> — Verb/Adj stem without final consonant + 「-ㅂ니다」 / with final consonant + 「-습니다」</p><h3>예문</h3><ul><li>저는 한국어를 공부합니다.</li><li>내일 회의에 참석하겠습니다.</li><li>감사합니다. <small>(TOPIK Ⅰ 듣기 19번 연습)</small></li><li>알겠습니다. <small>(TOPIK Ⅱ 듣기 12번 연습)</small></li></ul><h3>이렇게 말해요</h3><p>A: 이번 신규 프로젝트 준비는 잘 되어 가고 있습니까?<br>B: 네, 기획안 작성을 오늘 중으로 마무리합니다.</p><p><b>주의 · Careful</b> — Questions end in 「-(스)ㅂ니까?」. Using this style with close friends sounds overly stiff.</p><p><a href=\"/sentence/24-1.html\">A/V-(스)ㅂ니다 — 예문 · 연습 더 보기 →</a></p><h2><a href=\"/sentence/24-2.html\">A/V-아/어요</a> <small>(초급 · 시제를 나타낼 때)</small></h2><p>일상에서 가장 많이 쓰는 말투입니다. 정중하면서도 부드러워 거의 모든 자리에 어울립니다.</p><p><b>In English</b> — The most common everyday polite style. It sounds polite and soft, making it suitable for almost any daily situation.</p><p><b>모양 · Form</b> — After stems ending in 「ㅏ, ㅗ」: 「-아요」 / Other vowels: 「-어요」 / 「하다」 verbs: 「해요」</p><h3>예문</h3><ul><li>매일 아침에 커피를 마셔요.</li><li>주말에는 보통 집에서 쉬어요.</li></ul><h3>이렇게 말해요</h3><p>A: 수진 씨는 퇴근하고 주로 뭐 해요?<br>B: 저는 요가 학원에서 운동해요.</p><p><b>주의 · Careful</b> — Raise your intonation at the end to make it a question without changing the word form, like 「먹어요?」.</p><p><a href=\"/sentence/24-2.html\">A/V-아/어요 — 예문 · 연습 더 보기 →</a></p><h2><a href=\"/sentence/24-3.html\">A/V-았/었어요</a> <small>(초급 · 시제를 나타낼 때)</small></h2><p>이미 끝난 일을 말할 때 씁니다.</p><p><b>In English</b> — Used to talk about actions or states that have already ended in the past.</p><p><b>모양 · Form</b> — After stems ending in 「ㅏ, ㅗ」: 「-았어요」 / Other vowels: 「-었어요」 / 「하다」 verbs: 「했어요」</p><h3>예문</h3><ul><li>어제 친구를 만났어요.</li><li>작년에 한국에 왔어요.</li></ul><h3>이렇게 말해요</h3><p>A: 점심에 뭐 먹었어요?<br>B: 식당에서 따뜻한 우동을 먹었어요.</p><p><b>주의 · Careful</b> — 「-았/었어요」 is for completed events. If an action or state is still ongoing right now, use 「-고 있어요」.</p><p><a href=\"/sentence/24-3.html\">A/V-았/었어요 — 예문 · 연습 더 보기 →</a></p><p>더 많은 문법과 연습은 <a href=\"/#learn\">배우기</a>에서 무료로 할 수 있어요.</p>"
  },
  /* 오늘의 문법 — tools/blog-grammar.mjs 가 만든 초안. 운영자 한마디를 채워 넣음(2026-10-19) */
  {
    "id": "grammar-daily-2026-10-19",
    "title": "오늘의 문법 4개 — N이다 · N이/가 있다·없다 · 숫자 (한자어 · 순우리말) · 날짜와 요일 (10월 19일)",
    "date": "2026-10-19",
    "updated": "2026-10-19",
    "tags": [
      "문법",
      "초급"
    ],
    "excerpt": "10월 19일의 한국어 문법 4개 — N이다, N이/가 있다·없다, 숫자 (한자어 · 순우리말), 날짜와 요일. 뜻 · 모양 · 예문 · 대화를 치즈감자 문법 자료로 소개합니다.",
    "body": "<p>치즈감자 사이트에 있는 문법 자료로 오늘의 문법 4개를 소개합니다. 뜻 · 모양 · 예문 · 대화를 한곳에 모았고, 문법마다 사이트의 그 문법 쪽으로 이어집니다.</p><p class=\"op-note\">문법은 외우기보다 소리 내서 문장으로 읽어 보세요. 예문 하나만 입에 붙어도 충분해요.</p><h2><a href=\"/sentence/23-1.html\">N이다</a> <small>(초급 · 먼저 익힐 것)</small></h2><p>「무엇이다」라고 말할 때 씁니다. 받침이 있으면 「이에요」, 없으면 「예요」로 끝맺습니다.</p><p><b>In English</b> — Used to say what something is. Ends in 「이에요」 if the noun has a final consonant, and 「예요」 if it does not.</p><p><b>모양 · Form</b> — Noun + 「이에요」 / 「예요」 (Formal: Noun + 「입니다」)</p><h3>예문</h3><ul><li>저는 학생이에요.</li><li>이건 제 가방이에요.</li></ul><h3>이렇게 말해요</h3><p>A: 저기 혹시 담당 직원분이신가요?<br>B: 네, 저는 안내원이에요.</p><p><b>주의 · Careful</b> — Use 「이에요」 after a final consonant and 「예요」 after a vowel. It is 「친구예요」, not 「친구이에요」.</p><p><a href=\"/sentence/23-1.html\">N이다 — 예문 · 연습 더 보기 →</a></p><h2><a href=\"/sentence/23-2.html\">N이/가 있다·없다</a> <small>(초급 · 먼저 익힐 것)</small></h2><p>무엇이 있는지 없는지 말할 때 씁니다. 「가지고 있다」는 뜻으로도 씁니다.</p><p><b>In English</b> — Says whether something exists or not. Also used for having something.</p><p><b>모양 · Form</b> — N + 이/가 있어요 · 없어요</p><h3>예문</h3><ul><li>시간이 있어요?</li><li>오늘은 약속이 없어요.</li><li>머리가 아파요. <small>(TOPIK Ⅰ 듣기 9번 연습)</small></li><li>날씨가 좋습니다. <small>(TOPIK Ⅰ 읽기 35번 연습)</small></li></ul><h3>이렇게 말해요</h3><p>A: 민수 씨, 혹시 수첩 가지고 계신가요?<br>B: 아니요, 지금은 수첩이 없어요.</p><p><b>주의 · Careful</b> — 「있다」 covers both existing and owning. You also say 「있어요」 for what you have.</p><p><a href=\"/sentence/23-2.html\">N이/가 있다·없다 — 예문 · 연습 더 보기 →</a></p><h2><a href=\"/sentence/23-3.html\">숫자 (한자어 · 순우리말)</a> <small>(초급 · 먼저 익힐 것)</small></h2><p>한국어에는 숫자가 두 벌 있습니다. 값·날짜·분에는 한자어(일, 이, 삼), 개수·나이·시에는 순우리말(하나, 둘, 셋)을 씁니다.</p><p><b>In English</b> — Korean has two number systems: Sino-Korean (prices, dates, minutes) and native Korean (counting items, age, hours).</p><p><b>모양 · Form</b> — Sino-Korean: 「일, 이, 삼...」 / Native Korean: 「하나, 둘, 셋...」</p><h3>예문</h3><ul><li>커피 두 잔에 팔천 원이에요.</li><li>동생은 스무 살이에요.</li></ul><h3>이렇게 말해요</h3><p>A: 사장님, 사과 한 상자에 얼마예요?<br>B: 사과 세 개에 오천 원이에요.</p><p><b>주의 · Careful</b> — Before counting units, 「하나, 둘, 셋, 넷」 change to 「한, 두, 세, 네」. Say 「두 잔」, not 「둘 잔」.</p><p><a href=\"/sentence/23-3.html\">숫자 (한자어 · 순우리말) — 예문 · 연습 더 보기 →</a></p><h2><a href=\"/sentence/23-4.html\">날짜와 요일</a> <small>(초급 · 먼저 익힐 것)</small></h2><p>날짜는 한자어 숫자로 읽고, 요일은 월·화·수·목·금·토·일에 「요일」을 붙입니다.</p><p><b>In English</b> — Dates are read using Sino-Korean numbers. Days of the week attach 「요일」 to the day name.</p><p><b>모양 · Form</b> — Number + 「월」 + Number + 「일」 / Day + 「요일」</p><h3>예문</h3><ul><li>제 생일은 오월 삼일이에요.</li><li>시험이 다음 주 금요일이에요.</li></ul><h3>이렇게 말해요</h3><p>A: 다음 개강일이 정확히 언제인가요?<br>B: 이번 연수는 구월 시월에 걸쳐 진행됩니다.</p><p><b>주의 · Careful</b> — June is pronounced 「유월」 (not 「육월」), and October is pronounced 「시월」 (not 「십월」).</p><p><a href=\"/sentence/23-4.html\">날짜와 요일 — 예문 · 연습 더 보기 →</a></p><p>더 많은 문법과 연습은 <a href=\"/#learn\">배우기</a>에서 무료로 할 수 있어요.</p>"
  },
  /* 주간 정리 — tools/blog-weekly.mjs 가 만든 초안. 운영자 한마디를 채워 넣음(2026-10-19) */
  {
    "id": "weekly-korean-2026-10-18",
    "title": "이번 주 한국어 정리 — 낱말 40개 · 문법 4개 · TOPIK 4문제 (10월 15일~10월 18일)",
    "date": "2026-10-18",
    "updated": "2026-10-18",
    "tags": [
      "초급",
      "문법",
      "TOPIK"
    ],
    "excerpt": "10월 15일~10월 18일 치즈감자 인스타그램에 올린 주제별 낱말 40개, 문법 4개, TOPIK 연습 4문제(기출 아님)를 예문 · 정답과 함께 한 편에 모았습니다.",
    "body": "<p>치즈감자 인스타그램(@cheese_p_otato)에 10월 15일부터 10월 18일까지 올린 낱말 40개 · 문법 4개 · TOPIK 연습 4문제를 한곳에 모았습니다. 한 주를 마무리하며 소리 내어 한 번씩 읽어 보세요.</p><p class=\"op-note\">낱말은 한꺼번에 외우려 하지 말고 하루 10개씩만 소리 내서 읽어 보세요.</p><h2>이번 주 낱말</h2><h3>전통 · Tradition</h3><ul><li><b><a href=\"/dictionary/%ED%83%9C%EA%B7%B9%EA%B8%B0.html\">태극기</a></b> — Korean national flag<br>태극기가 높이 펄럭여요. <small>(The Taegeukgi flaps high.)</small></li><li><b><a href=\"/dictionary/%EB%AC%B8%ED%99%94.html\">문화</a></b> — culture<br>한국 문화에 관심이 많아요. <small>(I have a lot of interest in Korean culture.)</small></li><li><b><a href=\"/dictionary/%ED%96%89%EC%82%AC.html\">행사</a></b> — event<br>학교에서 봄 행사를 열어요. <small>(The school holds a spring event.)</small></li><li><b><a href=\"/dictionary/%EC%84%B8%EB%B0%B0.html\">세배</a></b> — New Year's bow<br>세배를 하고 세뱃돈을 받았어요. <small>(I bowed and received New Year's gift money.)</small></li><li><b><a href=\"/dictionary/%EB%AC%B8%ED%99%94%EC%9B%90.html\">문화원</a></b> — cultural center<br>한국 문화원에서 한글을 배워요. <small>(I learn Hangeul at the Korean Cultural Center.)</small></li></ul><h3>시간 · 날짜 · Time &amp; dates</h3><ul><li><b><a href=\"/dictionary/%EC%B2%AB%EB%82%A0.html\">첫날</a></b> — first day<br>개학 첫날이라 설레요. <small>(I am excited because it is the first day of school.)</small></li><li><b><a href=\"/dictionary/%EB%8F%99%EC%8B%9C.html\">동시</a></b> — same time / simultaneous<br>두 사람이 동시에 문을 열었어요. <small>(Two people opened the door at the same time.)</small></li><li><b><a href=\"/dictionary/%EC%95%84%EA%B9%8C.html\">아까</a></b> — a while ago / earlier<br>아까 점심시간에 식당에서 리아를 만나요. <small>(I met Lia at the cafeteria a moment ago during lunchtime.)</small></li><li><b><a href=\"/dictionary/%EC%82%AC%ED%9D%98.html\">사흘</a></b> — three days<br>사흘 뒤에 다시 만나기로 했어요. <small>(We decided to meet again three days later.)</small></li><li><b><a href=\"/dictionary/%EB%A7%8C%EB%82%A0.html\">만날</a></b> — every day<br>친구는 만날 지각하면서도 늘 밝게 웃어요. <small>(My friend is late every day, yet always smiles brightly.)</small></li></ul><h3>모양 · 색 · Shapes &amp; colours</h3><ul><li><b><a href=\"/dictionary/%EB%B6%84%ED%99%8D%EC%83%89.html\">분홍색</a></b> — pink<br>분홍색 벚꽃이 길가에 만발했어요. <small>(Pink cherry blossoms bloomed in full along the street.)</small></li><li><b><a href=\"/dictionary/%EB%B9%A8%EA%B0%84%EC%83%89.html\">빨간색</a></b> — red<br>빨간색 사과가 아주 달콤해요. <small>(The red apple is very sweet.)</small></li><li><b><a href=\"/dictionary/%EC%B4%88%EB%A1%9D%EC%83%89.html\">초록색</a></b> — green (color)<br>봄이 되니 산이 온통 초록색이에요. <small>(Spring has come, so the mountains are entirely green.)</small></li><li><b><a href=\"/dictionary/%EC%A3%BC%ED%99%A9%EC%83%89.html\">주황색</a></b> — orange (color)<br>주황색 옷을 입었어요. <small>(I wore orange clothes.)</small></li><li><b><a href=\"/dictionary/%EB%85%B9%EC%83%89.html\">녹색</a></b> — green (color)<br>신호등이 녹색으로 바뀌었어요. <small>(The traffic light turned green.)</small></li></ul><h3>위치 · Position</h3><ul><li><b><a href=\"/dictionary/%EB%B0%96.html\">밖</a></b> — outside<br>날씨가 화창해서 친구들과 밖으로 나가요. <small>(The weather is sunny, so I go outside with my friends.)</small></li><li><b><a href=\"/dictionary/%EA%B0%80%EC%9A%B4%EB%8D%B0.html\">가운데</a></b> — middle / center<br>방 한가운데에 식탁이 있어요. <small>(There is a dining table in the middle of the room.)</small></li><li><b><a href=\"/dictionary/%EC%A3%BC%EC%9C%84.html\">주위</a></b> — surroundings, perimeter<br>호수 주위를 산책해요. <small>(I take a walk around the lake.)</small></li><li><b><a href=\"/dictionary/%EC%A4%91%EC%95%99.html\">중앙</a></b> — middle, center<br>무대 중앙에 서요. <small>(Stand in the middle of the stage.)</small></li><li><b><a href=\"/dictionary/%EC%A4%91%EC%8B%AC.html\">중심</a></b> — center, core<br>서울의 중심에 살아요. <small>(I live in the center of Seoul.)</small></li></ul><h3>식물 · Plants</h3><ul><li><b><a href=\"/dictionary/%EA%BD%83.html\">꽃</a></b> — flower<br>생일 축하 선물로 꽃을 샀어요. <small>(I bought flowers as a birthday gift.)</small></li><li><b><a href=\"/dictionary/%EC%9E%8E.html\">잎</a></b> — leaf<br>초록색 잎이 무성해요. <small>(The green leaves are lush.)</small></li><li><b><a href=\"/dictionary/%EB%82%98%EB%AC%B4.html\">나무</a></b> — tree / wood<br>마당에 사과나무를 심었어요. <small>(I planted an apple tree in the yard.)</small></li><li><b><a href=\"/dictionary/%EC%9E%A5%EB%AF%B8.html\">장미</a></b> — rose<br>빨간 장미가 활짝 폈어요. <small>(Red roses bloomed fully.)</small></li><li><b><a href=\"/dictionary/%ED%94%BC%EB%8B%A4.html\">피다</a></b> — to bloom / blossom<br>공원에 벚꽃이 활짝 피었어요. <small>(Cherry blossoms bloomed fully in the park.)</small></li></ul><h3>영화 · 드라마 · 음악 · Films, dramas &amp; music</h3><ul><li><b><a href=\"/dictionary/%EC%98%81%ED%99%94.html\">영화</a></b> — movie / film<br>주말 저녁에 극장에서 재미있는 영화를 봐요. <small>(I watch an interesting movie at the cinema on weekend evenings.)</small></li><li><b><a href=\"/dictionary/%EB%93%9C%EB%9D%BC%EB%A7%88.html\">드라마</a></b> — drama<br>요즘 한국 드라마를 재미있게 봐요. <small>(These days I enjoy watching Korean dramas.)</small></li><li><b><a href=\"/dictionary/%EA%B7%B9%EC%9E%A5.html\">극장</a></b> — theater / cinema<br>극장 안에 사람이 아주 많아요. <small>(There are many people inside the theater.)</small></li><li><b><a href=\"/dictionary/%EC%97%B0%EA%B7%B9.html\">연극</a></b> — play / theater<br>주말에 대학로에서 연극을 봤어요. <small>(I watched a play in Daehakro on the weekend.)</small></li><li><b><a href=\"/dictionary/%EC%98%81%ED%99%94%EA%B4%80.html\">영화관</a></b> — movie theater<br>주말에 영화관에 가서 영화를 봐요. <small>(I go to the movie theater and watch a movie on the weekend.)</small></li></ul><h3>대학 · University</h3><ul><li><b><a href=\"/dictionary/%EB%8C%80%ED%95%99.html\">대학</a></b> — university / college<br>대학 졸업 후에 회사에 취직할 거예요. <small>(I will get a job at a company after graduating from university.)</small></li><li><b><a href=\"/dictionary/%EB%8C%80%ED%95%99%EA%B5%90.html\">대학교</a></b> — university / college<br>올해 대학교에 입학했어요. <small>(I entered university this year.)</small></li><li><b><a href=\"/dictionary/%EB%8C%80%ED%95%99%EC%9B%90.html\">대학원</a></b> — graduate school<br>대학원에서 한국 문학을 연구해요. <small>(I research Korean literature in graduate school.)</small></li><li><b><a href=\"/dictionary/%EC%88%98%EC%97%85%EB%A3%8C.html\">수업료</a></b> — tuition fee<br>수업료 납부 마감일이 내일이에요. <small>(The tuition fee payment deadline is tomorrow.)</small></li><li><b><a href=\"/dictionary/%ED%95%99%EC%83%9D%ED%9A%8C%EA%B4%80.html\">학생회관</a></b> — student center<br>학생회관 이층에 동아리방이 있어요. <small>(The club room is on the second floor of the student center.)</small></li></ul><h3>운동 · Sports</h3><ul><li><b><a href=\"/dictionary/%EC%8A%A4%ED%82%A4.html\">스키</a></b> — ski / skiing<br>처음 스키를 배웠는데 재미있어요. <small>(I learned to ski for the first time and it's fun.)</small></li><li><b><a href=\"/dictionary/%EC%B6%95%EA%B5%AC.html\">축구</a></b> — soccer / football<br>방과 후에 운동장에서 축구를 해요. <small>(I play soccer in the playground after school.)</small></li><li><b><a href=\"/dictionary/%EC%8A%A4%EC%BC%80%EC%9D%B4%ED%8A%B8.html\">스케이트</a></b> — skating<br>발에 잘 맞는 스케이트를 빌렸어요. <small>(I rented skates that fit my feet well.)</small></li><li><b><a href=\"/dictionary/%EB%86%8D%EA%B5%AC.html\">농구</a></b> — basketball<br>방과 후에 친구들과 농구를 해요. <small>(I play basketball with friends after school.)</small></li><li><b><a href=\"/dictionary/%EC%88%98%EC%98%81%EC%9E%A5.html\">수영장</a></b> — swimming pool<br>더운 여름에는 시원한 물이 가득한 수영장에 가요. <small>(In hot summer, I go to the swimming pool filled with cool water.)</small></li></ul><h2>이번 주 문법</h2><h3><a href=\"/sentence/47-2.html\">'ㄹ' 불규칙</a></h3><p>「ㄹ」 받침이 「ㄴ, ㅂ, ㅅ」 앞에서 사라집니다.</p><p>예) 저 사람을 아세요?</p><h3><a href=\"/sentence/40-2.html\">A/V-(으)ㄹ 거예요 ② (추측)</a></h3><p>아마 그럴 거라고 짐작합니다.</p><p>예) 지금쯤 도착했을 거예요.</p><h3><a href=\"/sentence/28-6.html\">V-(으)면서</a></h3><p>두 가지를 동시에 한다는 뜻입니다.</p><p>예) 음악을 들으면서 공부해요.</p><h3><a href=\"/sentence/37-1.html\">A/V-(으)ㄴ/는데 ② (배경)</a></h3><p>본론을 꺼내기 전에 사정을 먼저 깔아 줍니다. 한국어 대화에서 아주 자주 씁니다.</p><p>예) 지금 밖인데 이따가 전화할게요.</p><h2>이번 주 TOPIK 연습 (기출 아님)</h2><p>사이트에서 직접 만든 연습 문제입니다. 실제 시험에 나온 문제가 아닙니다. 정답은 맨 아래에 있어요.</p><h3>문제 1</h3><blockquote>우체국 이용 안내\n월요일 ~ 금요일: 09:00 ~ 18:00\n토요일, 일요일: 쉬는 날\n위치: 학생회관 1층</blockquote><p><b>다음을 읽고 맞지 않는 것을 고르십시오.</b></p><p>① 평일에는 아침 아홉 시에 문을 엽니다. · ② 토요일에는 우체국 문을 닫습니다. · ③ 우체국은 학생회관 1층에 있습니다. · ④ 일요일에도 편지를 보냅니다.</p><h3>문제 2</h3><blockquote>외출 후에 집에 돌아왔습니다. 비누로 손을 깨끗이 씻습니다. 손을 잘 씻는 것은 건강에 아주 중요합니다.</blockquote><p><b>다음 글의 중심 생각으로 가장 알맞은 것을 고르십시오.</b></p><p>① 건강을 위해 손을 잘 씻어야 합니다. · ② 저는 외출 후에 집에 돌아왔습니다. · ③ 집에 비누가 많이 있습니다. · ④ 밖에서 운동을 많이 했습니다.</p><h3>문제 3</h3><blockquote>형은 스물두 살입니다. 제 동생은 열다섯 살입니다.</blockquote><p><b>무엇에 대한 이야기입니까?</b></p><p>① 음식 · ② 옷 · ③ 장소 · ④ 나이</p><h3>문제 4</h3><blockquote>도서관에 갔습니다. 밖이 잘 보이는 (  )에 앉았습니다.</blockquote><p><b>(  )에 들어갈 말로 가장 알맞은 것을 고르십시오.</b></p><p>① 지하철 · ② 창가 · ③ 칠판 · ④ 우체통</p><h3>정답</h3><ul><li>문제 1: ④ 일요일에도 편지를 보냅니다. — 토요일과 일요일은 쉬는 날이라고 했으니 「일요일에도 편지를 보냅니다.」가 맞지 않습니다. 「평일에는 아침 아홉 시에 문을 엽니다.」는 09:00 과 같습니다. <a href=\"/topik-reading/tr-011.html\">풀어 보기 →</a></li><li>문제 2: ① 건강을 위해 손을 잘 씻어야 합니다. — 손을 잘 씻는 것이 건강에 아주 중요하다고 했습니다. 건강을 위해 손을 잘 씻자는 말입니다. 「저는 외출 후에 집에 돌아왔습니다.」는 글에 나온 사실이지만 글을 여는 배경일 뿐입니다. <a href=\"/topik-reading/tr-173.html\">풀어 보기 →</a></li><li>문제 3: ④ 나이 — 스물두 살과 열다섯 살을 말하고 있으므로 살아온 햇수를 뜻하는 「나이」 이야기입니다. 「장소」는 전혀 나오지 않습니다. <a href=\"/topik-reading/tr-225.html\">풀어 보기 →</a></li><li>문제 4: ② 창가 — 밖이 잘 보이는 자리는 「창가」입니다. 「칠판」은 교실 앞에 걸린 것이라 앉는 자리가 아닙니다. <a href=\"/topik-reading/tr-185.html\">풀어 보기 →</a></li></ul><p>더 많은 낱말 · 문법 · TOPIK 연습은 <a href=\"/#learn\">배우기</a>에서 무료로 할 수 있어요. 매일 새 게시물은 인스타그램 @cheese_p_otato 에 올라옵니다.</p>"
  },
  {
    id: 'topik-writing-53-template',
    alt: 'topik-writing-53-english',
    title: 'TOPIK 쓰기 53번, 네 문장 틀로 쓰기',
    date: '2026-10-18',
    updated: '2026-10-18',
    tags: ['TOPIK', '준비'],
    excerpt: '53번은 자료를 보이는 대로 200~300자로 옮기는 문제입니다. 개요 → 변화 → 원인·순위 → 정리, 네 문장 틀과 자주 쓰는 표현, 깎이는 실수를 정리했습니다.',
    blocks: [
      { t: 'p', text: 'TOPIK 쓰기 53번은 표나 그래프, 조사 결과를 보고 **200~300자**(띄어쓰기 포함)의 글로 옮기는 문제입니다. 내 생각이나 예상을 쓰는 문제가 아니라, 자료에 있는 것을 정확하게 말로 바꾸는 문제입니다.' },
      { t: 'h', text: '네 문장이면 충분하다' },
      { t: 'p', text: '자료가 복잡해 보여도 글은 이 순서로 쓰면 됩니다.' },
      { t: 'p', text: '**① 개요** — 누가, 무엇에 대해, 누구를 대상으로 조사했는지.' },
      { t: 'p', text: '**② 변화** — 언제에서 언제로, 몇 %에서 몇 %로, 몇 %p 늘거나 줄었는지.' },
      { t: 'p', text: '**③ 원인·순위** — 1위, 2위, 3위를 비율과 함께.' },
      { t: 'p', text: '**④ 정리** — 자료에서 바로 말할 수 있는 한 문장(전망은 자료가 뒷받침할 때만).' },
      { t: 'h', text: '자료 설명에 자주 쓰는 표현' },
      { t: 'p', text: '조사했다: 「~을/를 대상으로 ~에 대해 조사하였다」 · 「조사 결과 ~(으)로 나타났다」' },
      { t: 'p', text: '늘었다: 「~에서 ~(으)로 증가하였다」 · 「~%p 증가한 것으로 나타났다」' },
      { t: 'p', text: '줄었다: 「~에서 ~(으)로 감소하였다」 · 「절반으로 줄었다」' },
      { t: 'p', text: '순위: 「가장 높았으며」 · 「1위를 차지하였다」 · 「그 뒤를 이었다」' },
      { t: 'p', text: '정리: 「이처럼」 · 「이와 같이」' },
      { t: 'ex', ko: '조사 결과에 따르면 1인 가구 비율은 2015년 27%에서 2025년 35%로 8%포인트 증가한 것으로 나타났다.', en: 'According to the survey, the share of one-person households rose from 27% in 2015 to 35% in 2025, an increase of 8 percentage points.' },
      { t: 'h', text: '깎이는 실수 세 가지' },
      { t: 'note', title: '53번에서 자주 하는 실수', text: '① %와 %p를 섞어 쓴다 ② 자료에 없는 내 의견이나 전망을 지어 쓴다 ③ 글자 수가 200자에 모자라거나 300자를 넘는다. 문제에 「제목을 쓰지 마십시오」가 있으면 제목 없이 바로 본문을 시작합니다.' },
      { t: 'h', text: '말투는 -(느)ㄴ다체' },
      { t: 'p', text: '53번도 글말투로 씁니다. 「했다」와 「하였다」는 어느 쪽이든 좋지만 한 글 안에서는 하나로 통일합니다.' },
      { t: 'h', text: '직접 써 보기' },
      { t: 'p', text: '이 사이트의 53번 연습 문항은 TOPIK을 주관하는 국립국제교육원과 관계없이 같은 유형으로 새로 만든 창작 문항이고, 문항마다 모범답안과 채점 포인트가 있습니다. 먼저 써 본 뒤에 모범답안을 열어 보세요.' },
      { t: 'link', href: '/topik-writing/w53-1.html', title: '53번 연습 — 1인 가구의 증가 추이와 원인', note: '자료 · 모범답안 · 채점 포인트가 함께 있습니다' },
      { t: 'link', href: '/topik-writing/', title: '쓰기 연습 문항', note: '51~54번 유형을 모범답안·채점 포인트와 함께 연습할 수 있습니다' },
    ],
  },
  {
    id: 'topik-writing-score-tips',
    title: 'TOPIK 쓰기 점수 올리는 법 — 번호마다 깎이는 곳',
    date: '2026-10-18',
    updated: '2026-10-18',
    tags: ['TOPIK', '준비'],
    excerpt: '쓰기는 51~54번이 배점도 시간도 다릅니다. 번호마다 무엇을 보는지, 어디서 깎이는지, 시간을 어떻게 나눌지 한 번에 정리했습니다.',
    blocks: [
      { t: 'p', text: 'TOPIK II 쓰기는 51번 10점, 52번 10점, 53번 30점, 54번 50점으로 모두 100점입니다. 번호마다 배점이 크게 다르니, 어디에 시간을 쓸지부터 정해 두면 점수가 훨씬 안정됩니다.' },
      { t: 'h', text: '시간은 이렇게 나눠 보세요' },
      { t: 'p', text: '쓰기 시험은 50분입니다. 아래는 제 권장 배분이고, 자기 속도에 맞게 조정하세요.' },
      { t: 'p', text: '51번 4분 · 52번 4분 · 53번 12분 · 54번 25분 · 검토 5분' },
      { t: 'h', text: '51번·52번 — 빈칸 한 문장' },
      { t: 'p', text: '두 문제를 합쳐 20점이지만, 문체 하나만 틀려도 점수를 잃습니다. 51번은 지문의 문체(-ㅂ니다, -세요)에, 52번은 -(느)ㄴ다체에 끝을 맞춥니다. 빈칸 앞뒤의 연결어(그러나, 따라서)가 방향을 알려 주니 먼저 읽으세요.' },
      { t: 'h', text: '53번 — 자료는 보이는 대로' },
      { t: 'p', text: '개요, 변화, 원인·순위, 정리의 네 문장 틀로 씁니다. 숫자와 단위(%와 %p)를 자료와 똑같이 옮기고, 자료에 없는 의견은 쓰지 않습니다.' },
      { t: 'h', text: '54번 — 질문 세 개에 모두 답하기' },
      { t: 'p', text: '가장 큰 50점입니다. 지시문의 질문마다 한 문단씩, 서론과 결론을 붙여 문단 3~4개로 씁니다. 질문 하나를 빠뜨리거나 문단을 나누지 않으면 구성에서 깎입니다.' },
      { t: 'note', title: '모든 번호에서 공통으로 깎이는 것', text: '구어체(근데, 너무, 되게)를 쓰면 안 됩니다. 「그런데, 매우」처럼 글말로 바꾸세요. 글자 수는 띄어쓰기를 포함해서 셉니다. 마지막 5분에는 문체, 맞춤법, 띄어쓰기, 글자 수만 확인하세요.' },
      { t: 'h', text: '하루 전에 보는 것' },
      { t: 'p', text: '시험 전날에는 새로 공부하기보다 위 표현과 틀을 한 번 훑는 것이 좋습니다. 모르는 표현이 나오면 모범답안에서 한 문장만 눈으로 읽고 넘어가세요.' },
      { t: 'link', href: '/topik-writing/', title: '쓰기 연습 문항', note: '번호마다 「풀이 방법」과 모범답안 · 채점 포인트가 있습니다' },
      { t: 'link', href: '/blog/topik-writing-54-structure.html', title: 'TOPIK 쓰기 54번, 짜임부터 잡기', note: '54번 문단 구성을 더 자세히' },
    ],
  },
  /* 주간 정리 — tools/blog-weekly.mjs 가 만든 초안(#313). 운영자 한마디를 채워 넣음 */
  {
    "id": "weekly-korean-2026-10-12",
    "title": "이번 주 한국어 정리 — 낱말 70개 · 문법 7개 · TOPIK 7문제 (10월 6일~10월 12일)",
    "date": "2026-10-12",
    "updated": "2026-10-12",
    "tags": [
      "초급",
      "문법",
      "TOPIK"
    ],
    "excerpt": "10월 6일~10월 12일 치즈감자 인스타그램에 올린 주제별 낱말 70개, 문법 7개, TOPIK 연습 7문제(기출 아님)를 예문 · 정답과 함께 한 편에 모았습니다.",
    "body": "<p>치즈감자 인스타그램(@cheese_p_otato)에 10월 6일부터 10월 12일까지 올린 낱말 70개 · 문법 7개 · TOPIK 연습 7문제를 한곳에 모았습니다. 한 주를 마무리하며 소리 내어 한 번씩 읽어 보세요.</p><p class=\"op-note\">이번 주에는 감정 · 일상 낱말과 문법 7개가 있었어요. 낱말마다 예문을 소리 내어 한 번씩 읽고, 문법은 나만의 문장으로 하나씩 바꿔 말해 보세요. TOPIK 문제는 정답을 보기 전에 먼저 풀어 보시고요. 다음 주에도 같이 공부해요!</p><h2>이번 주 낱말</h2><h3>감정 · Emotions</h3><ul><li><b><a href=\"/dictionary/%EC%86%8C%EC%A4%91%ED%95%98%EB%8B%A4.html\">소중하다</a></b> — precious / valuable<br>소중한 친구에게 선물을 주었어요. <small>(I gave a present to my precious friend.)</small></li><li><b><a href=\"/dictionary/%EB%B6%80%EB%9F%BD%EB%8B%A4.html\">부럽다</a></b> — envious<br>시험을 일찍 끝낸 친구가 부러워요. <small>(I envy my friend who finished the exam early.)</small></li><li><b><a href=\"/dictionary/%EC%A7%80%EB%A3%A8%ED%95%98%EB%8B%A4.html\">지루하다</a></b> — boring, tedious<br>수업이 조금 지루해요. <small>(The class is a bit boring.)</small></li><li><b><a href=\"/dictionary/%EC%8B%AB%EB%8B%A4.html\">싫다</a></b> — to dislike / not want<br>저는 비 오는 날이 싫어요. <small>(I dislike rainy days.)</small></li><li><b><a href=\"/dictionary/%EB%B6%88%EC%8C%8D%ED%95%98%EB%8B%A4.html\">불쌍하다</a></b> — pitiful<br>추위에 떠는 강아지가 불쌍해요. <small>(The puppy shivering in the cold is pitiful.)</small></li></ul><h3>신체 · Body parts</h3><ul><li><b><a href=\"/dictionary/%EC%86%90%EA%B0%80%EB%9D%BD.html\">손가락</a></b> — finger<br>피아노를 쳐서 손가락이 길어요. <small>(My fingers are long from playing the piano.)</small></li><li><b><a href=\"/dictionary/%EB%AA%A9.html\">목</a></b> — neck / throat<br>운동을 오래 해서 목이 말라요. <small>(My throat is dry because I exercised for a long time.)</small></li><li><b><a href=\"/dictionary/%EC%86%90%EB%B0%94%EB%8B%A5.html\">손바닥</a></b> — palm (of hand)<br>박수를 치며 손바닥을 부딪쳐요. <small>(I clap my hands and hit my palms together.)</small></li><li><b><a href=\"/dictionary/%EB%B0%9C.html\">발</a></b> — foot<br>새 구두가 작아서 발이 아파요. <small>(My feet hurt because the new shoes are small.)</small></li><li><b><a href=\"/dictionary/%EB%A8%B8%EB%A6%AC.html\">머리</a></b> — head / hair<br>날씨가 더워서 미용실에 가서 머리를 짧게 잘라요. <small>(The weather is hot, so I go to the hair salon and cut my hair short.)</small></li></ul><h3>성격 · Personality</h3><ul><li><b><a href=\"/dictionary/%EC%97%AC%EC%9E%90.html\">여자</a></b> — woman / female<br>안경을 쓴 여자가 제 선생님이에요. <small>(The woman wearing glasses is my teacher.)</small></li><li><b><a href=\"/dictionary/%EB%82%A8%EB%85%80.html\">남녀</a></b> — men and women<br>남녀 학생들이 함께 모여 토론해요. <small>(Male and female students gather together to discuss.)</small></li><li><b><a href=\"/dictionary/%EB%82%A8%EC%84%B1.html\">남성</a></b> — male / man<br>남성 고객을 위한 화장품이 인기예요. <small>(Cosmetics for male customers are popular.)</small></li><li><b><a href=\"/dictionary/%EC%97%AC%EC%84%B1.html\">여성</a></b> — woman, female<br>여성 옷이 많아요. <small>(There are many women's clothes.)</small></li><li><b><a href=\"/dictionary/%EB%82%A8%EC%9E%90.html\">남자</a></b> — man / male<br>남자와 여자가 함께 걸어가요. <small>(A man and a woman walk together.)</small></li></ul><h3>방 · 공간 · Rooms</h3><ul><li><b><a href=\"/dictionary/%EB%AC%B8.html\">문</a></b> — door / gate<br>방이 추워서 문을 닫았어요. <small>(The room was cold, so I closed the door.)</small></li><li><b><a href=\"/dictionary/%EB%B0%A9.html\">방</a></b> — room<br>주말에는 제 방을 깨끗하게 청소해요. <small>(On weekends, I clean my room cleanly.)</small></li><li><b><a href=\"/dictionary/%EC%B9%A8%EC%8B%A4.html\">침실</a></b> — bedroom<br>침실에 큰 침대가 있어요. <small>(There is a big bed in the bedroom.)</small></li><li><b><a href=\"/dictionary/%EA%B1%B0%EC%8B%A4.html\">거실</a></b> — living room<br>거실 소파에 앉아서 책을 읽어요. <small>(I sit on the sofa in the living room and read a book.)</small></li><li><b><a href=\"/dictionary/%EB%B6%80%EC%97%8C.html\">부엌</a></b> — kitchen<br>부엌 싱크대를 깨끗하게 청소해요. <small>(I clean the kitchen sink cleanly.)</small></li></ul><h3>도시의 장소 · Places in town</h3><ul><li><b><a href=\"/dictionary/%EB%8C%80%EA%B5%AC.html\">대구</a></b> — Daegu (city)<br>대구는 여름에 날씨가 무척 더워요. <small>(Daegu is very hot in summer.)</small></li><li><b><a href=\"/dictionary/%EA%B4%91%EC%A3%BC.html\">광주</a></b> — Gwangju (city)<br>광주에는 맛있는 음식이 참 많아요. <small>(There is really a lot of delicious food in Gwangju.)</small></li><li><b><a href=\"/dictionary/%EC%9D%B8%EC%B2%9C.html\">인천</a></b> — Incheon<br>인천 공항에서 비행기를 타요. <small>(I take an airplane at Incheon Airport.)</small></li><li><b><a href=\"/dictionary/%EB%8C%80%EC%A0%84.html\">대전</a></b> — Daejeon (city)<br>기차를 타고 서울에서 대전까지 가요. <small>(I take a train from Seoul to Daejeon.)</small></li><li><b><a href=\"/dictionary/%EC%84%9C%EC%9A%B8.html\">서울</a></b> — Seoul<br>주말에 친구와 함께 서울의 명소를 구경해요. <small>(I tour the sights of Seoul with a friend on the weekend.)</small></li></ul><h3>직업 · Occupations</h3><ul><li><b><a href=\"/dictionary/%EB%B0%B0%EC%9A%B0.html\">배우</a></b> — actor / actress<br>그 배우는 연기를 정말 잘해요. <small>(That actor performs acting really well.)</small></li><li><b><a href=\"/dictionary/%EA%B8%B0%EC%9E%90.html\">기자</a></b> — reporter / journalist<br>신문사 기자가 사건을 취재해요. <small>(The newspaper reporter covers the incident.)</small></li><li><b><a href=\"/dictionary/%EC%8A%A4%ED%83%80.html\">스타</a></b> — star / celebrity<br>텔레비전에 인기 스타가 출연했어요. <small>(A popular star appeared on television.)</small></li><li><b><a href=\"/dictionary/%EA%B0%80%EC%88%98.html\">가수</a></b> — singer<br>제가 제일 좋아하는 가수는 노래를 잘해요. <small>(My favorite singer sings very well.)</small></li><li><b><a href=\"/dictionary/%EC%98%81%ED%99%94%EB%B0%B0%EC%9A%B0.html\">영화배우</a></b> — actor<br>그 영화배우는 연기가 아주 훌륭해요. <small>(That movie actor's acting is very wonderful.)</small></li></ul><h3>교통수단 · Getting around</h3><ul><li><b><a href=\"/dictionary/%EC%A0%95%EB%A5%98%EC%9E%A5.html\">정류장</a></b> — bus stop<br>집 앞 버스 정류장에서 친구를 기다려요. <small>(I wait for my friend at the bus stop in front of my house.)</small></li><li><b><a href=\"/dictionary/%EC%A7%80%ED%95%98%EC%B2%A0%EC%97%AD.html\">지하철역</a></b> — subway station<br>집 근처 지하철역에 가요. <small>(I go to the subway station near my house.)</small></li><li><b><a href=\"/dictionary/%EC%A3%BC%EC%B0%A8.html\">주차</a></b> — parking<br>여기에 차를 주차해요. <small>(I park the car here.)</small></li><li><b><a href=\"/dictionary/%EC%97%AD.html\">역</a></b> — station<br>지하철역 출구 앞에서 만나요. <small>(Let's meet in front of the subway station exit.)</small></li><li><b><a href=\"/dictionary/%EA%B8%B0%EC%B0%A8%EC%97%AD.html\">기차역</a></b> — train station<br>기차역 앞에서 택시를 탔어요. <small>(I took a taxi in front of the train station.)</small></li></ul><h3>길 · 방향 · Directions</h3><ul><li><b><a href=\"/dictionary/%EA%B1%B8%EC%96%B4%EA%B0%80%EB%8B%A4.html\">걸어가다</a></b> — to walk<br>집에서 가까운 학교에 걸어가요. <small>(I walk to school which is close to home.)</small></li><li><b><a href=\"/dictionary/%EB%9B%B0%EC%96%B4%EA%B0%80%EB%8B%A4.html\">뛰어가다</a></b> — to run (there) / dash<br>신호등이 바뀌기 전에 뛰어가요. <small>(I run across before the traffic light changes.)</small></li><li><b><a href=\"/dictionary/%EB%93%A4%EB%A5%B4%EB%8B%A4.html\">들르다</a></b> — to drop by<br>퇴근길에 마트에 잠시 들렀어요. <small>(I dropped by the mart on the way home from work.)</small></li><li><b><a href=\"/dictionary/%EC%98%AC%EB%9D%BC%EA%B0%80%EB%8B%A4.html\">올라가다</a></b> — to go up / ascend<br>엘리베이터를 타고 위로 올라가요. <small>(I take the elevator and go upstairs.)</small></li><li><b><a href=\"/dictionary/%EB%8F%8C%EC%95%84%EA%B0%80%EB%8B%A4.html\">돌아가다</a></b> — to return / go back<br>수업이 끝나고 집으로 돌아가요. <small>(I return home after class.)</small></li></ul><h3>학교생활 · School life</h3><ul><li><b><a href=\"/dictionary/%ED%95%99%EC%83%9D.html\">학생</a></b> — student<br>교실에 학생이 많아요. <small>(There are many students in the classroom.)</small></li><li><b><a href=\"/dictionary/%EC%A4%91%ED%95%99%EC%83%9D.html\">중학생</a></b> — middle school student<br>이제 의젓한 중학생이에요. <small>(Now he is a mature middle school student.)</small></li><li><b><a href=\"/dictionary/%EB%82%A8%ED%95%99%EC%83%9D.html\">남학생</a></b> — male student<br>운동장에서 남학생들이 축구를 해요. <small>(Male students play soccer in the schoolyard.)</small></li><li><b><a href=\"/dictionary/%EC%B4%88%EB%93%B1%ED%95%99%EC%83%9D.html\">초등학생</a></b> — elementary student<br>의젓한 초등학생이 되었어요. <small>(He became a mature elementary student.)</small></li><li><b><a href=\"/dictionary/%EC%84%A0%EC%83%9D%EB%8B%98.html\">선생님</a></b> — teacher<br>선생님이 칠판에 새로운 단어를 적어주세요. <small>(The teacher writes down new words on the board.)</small></li></ul><h3>하루 일과 · Daily routine</h3><ul><li><b><a href=\"/dictionary/%EA%B0%80%EC%A0%B8%EC%98%A4%EB%8B%A4.html\">가져오다</a></b> — to bring / fetch<br>비가 올 것 같아서 우산을 가져왔어요. <small>(I brought an umbrella because it looks like rain.)</small></li><li><b><a href=\"/dictionary/%EC%9E%83%EB%8B%A4.html\">잃다</a></b> — lose<br>방향을 잃지 마세요. <small>(Do not lose your way.)</small></li><li><b><a href=\"/dictionary/%EA%B0%96%EB%8B%A4.html\">갖다</a></b> — to have / hold<br>이 책은 네가 가져도 돼. <small>(You may keep this book.)</small></li><li><b><a href=\"/dictionary/%EB%8F%8C%EB%A0%A4%EC%A3%BC%EB%8B%A4.html\">돌려주다</a></b> — to return / give back<br>빌린 책을 친구에게 돌려줘요. <small>(I return the borrowed book to my friend.)</small></li><li><b><a href=\"/dictionary/%EB%B3%B4%EC%9D%B4%EB%8B%A4.html\">보이다</a></b> — to be seen / show<br>창밖으로 푸른 바다가 잘 보여요. <small>(The blue ocean is clearly seen outside the window.)</small></li></ul><h3>음식 이름 · Dishes</h3><ul><li><b><a href=\"/dictionary/%EA%B9%80%EC%B9%98%EC%B0%8C%EA%B0%9C.html\">김치찌개</a></b> — kimchi stew<br>저녁으로 매콤한 김치찌개를 끓여요. <small>(I cook spicy kimchi stew for dinner.)</small></li><li><b><a href=\"/dictionary/%EA%B0%88%EB%B9%84%ED%83%95.html\">갈비탕</a></b> — short rib soup<br>추운 날씨에 따뜻한 갈비탕을 먹어요. <small>(I eat warm short rib soup in cold weather.)</small></li><li><b><a href=\"/dictionary/%EA%B9%80%EC%B9%98.html\">김치</a></b> — kimchi<br>냉장고에서 맛있게 잘 익은 김치를 꺼내요. <small>(I take well-ripened kimchi out of the refrigerator.)</small></li><li><b><a href=\"/dictionary/%EC%B0%8C%EA%B0%9C.html\">찌개</a></b> — stew / jjigae<br>저녁으로 맛있는 된장찌개를 끓여요. <small>(I cook delicious soybean paste stew for dinner.)</small></li><li><b><a href=\"/dictionary/%EC%84%A4%EB%A0%81%ED%83%95.html\">설렁탕</a></b> — ox bone soup<br>추운 날 따끈한 설렁탕을 먹어요. <small>(I eat steaming ox bone soup on a cold day.)</small></li></ul><h3>인사 · Greetings</h3><ul><li><b><a href=\"/dictionary/%ED%99%98%EC%98%81.html\">환영</a></b> — welcome<br>환영 파티를 열었어요. <small>(We threw a welcome party.)</small></li><li><b><a href=\"/dictionary/%EC%8B%A4%EB%A1%80.html\">실례</a></b> — rudeness<br>실례지만 길 좀 가르쳐 주세요. <small>(Excuse me, but please tell me the way.)</small></li><li><b><a href=\"/dictionary/%EC%9D%B8%EC%82%AC.html\">인사</a></b> — greeting<br>아침에 반갑게 인사를 해요. <small>(I greet gladly in the morning.)</small></li><li><b><a href=\"/dictionary/%EC%95%BC.html\">야</a></b> — hey<br>야, 오늘 방과 후에 같이 놀자. <small>(Hey, let's hang out together after school today.)</small></li><li><b><a href=\"/dictionary/%EC%95%88%EB%85%95%ED%95%98%EC%84%B8%EC%9A%94.html\">안녕하세요</a></b> — hello / hi<br>선생님, 안녕하세요! <small>(Hello, teacher!)</small></li></ul><h3>맛 · Taste</h3><ul><li><b><a href=\"/dictionary/%EB%A7%9B%EC%97%86%EB%8B%A4.html\">맛없다</a></b> — not tasty / bad<br>음식이 식어서 맛없어요. <small>(The food got cold so it is not tasty.)</small></li><li><b><a href=\"/dictionary/%EC%8B%B1%EA%B2%81%EB%8B%A4.html\">싱겁다</a></b> — bland / not salty<br>간을 안 해서 음식이 싱거워요. <small>(The food is bland because it wasn't seasoned.)</small></li><li><b><a href=\"/dictionary/%EC%8B%9C%EB%8B%A4.html\">시다</a></b> — sour<br>귤이 덜 익어서 조금 셔요. <small>(The tangerine is a bit sour because it is not ripe.)</small></li><li><b><a href=\"/dictionary/%EC%A7%9C%EB%8B%A4.html\">짜다</a></b> — salty<br>찌개가 너무 짜서 물을 넣었어요. <small>(The stew was too salty, so I added water.)</small></li><li><b><a href=\"/dictionary/%EB%A7%9B%EC%9E%88%EB%8B%A4.html\">맛있다</a></b> — delicious<br>어머니가 만들어 주신 불고기가 정말 맛있어요. <small>(The bulgogi made by my mother is really delicious.)</small></li></ul><h3>쇼핑 · 가격 · Shopping &amp; prices</h3><ul><li><b><a href=\"/dictionary/%ED%8E%B8%EC%9D%98%EC%A0%90.html\">편의점</a></b> — convenience store<br>퇴근길에 편의점에 들러 시원한 음료수를 샀어요. <small>(On my way home from work, I stopped by a convenience store and bought a cool drink.)</small></li><li><b><a href=\"/dictionary/%EC%8A%88%ED%8D%BC%EB%A7%88%EC%BC%93.html\">슈퍼마켓</a></b> — supermarket<br>저녁거리를 사러 슈퍼마켓에 가요. <small>(I go to the supermarket to buy dinner groceries.)</small></li><li><b><a href=\"/dictionary/%EA%BD%83%EC%A7%91.html\">꽃집</a></b> — flower shop / florist<br>동네 꽃집 앞이 향기로워요. <small>(The front of the neighborhood flower shop is fragrant.)</small></li><li><b><a href=\"/dictionary/%EC%84%9C%EC%A0%90.html\">서점</a></b> — bookstore<br>주말에 서점에서 책을 구경해요. <small>(I browse books at the bookstore on weekends.)</small></li><li><b><a href=\"/dictionary/%EC%8B%9C%EC%9E%A5.html\">시장</a></b> — traditional market<br>주말에 신선한 과일을 사러 활기찬 전통 시장에 가요. <small>(I go to the lively traditional market to buy fresh fruit on the weekend.)</small></li></ul><h2>이번 주 문법</h2><h3><a href=\"/sentence/33-2.html\">V-아/어 줄게요, V-아/어 줄까요?</a></h3><p>내가 해 주겠다고 하거나, 해 줄지 물어봅니다.</p><p>예) 제가 도와 줄게요.</p><h3><a href=\"/sentence/24-5.html\">V-고 있다 ①</a></h3><p>지금 하고 있는 중이라는 뜻입니다.</p><p>예) 지금 밥을 먹고 있어요.</p><h3><a href=\"/sentence/29-2.html\">V-(으)ㄹ 줄 알다/모르다</a></h3><p>그 일을 할 줄 아는지, 즉 배워서 익혔는지를 말합니다.</p><p>예) 저는 수영할 줄 몰라요.</p><h3><a href=\"/sentence/27-4.html\">A/V-(으)ㄴ/는데 ①</a></h3><p>맞서는 내용을 부드럽게 잇습니다. 「-지만」보다 말맛이 훨씬 자연스럽습니다.</p><p>예) 동생은 키가 큰데 저는 작아요.</p><h3><a href=\"/sentence/36-1.html\">A/V-겠어요 ① (의지)</a></h3><p>내가 그렇게 하겠다는 뜻을 밝힙니다.</p><p>예) 제가 하겠습니다.</p><h3><a href=\"/sentence/25-1.html\">단어 부정 (있다↔없다, 알다↔모르다)</a></h3><p>「안」을 붙이지 않고 반대말이 따로 있는 낱말들입니다.</p><p>예) 그 사람 이름은 몰라요.</p><h3><a href=\"/sentence/28-3.html\">V-고 나서</a></h3><p>앞의 일을 다 끝내고 나서 다음 일을 한다는 뜻입니다.</p><p>예) 숙제를 하고 나서 놀았어요.</p><h2>이번 주 TOPIK 연습 (기출 아님)</h2><p>사이트에서 직접 만든 연습 문제입니다. 실제 시험에 나온 문제가 아닙니다. 정답은 맨 아래에 있어요.</p><h3>문제 1</h3><blockquote>체육관 공사 안내\n기간: 11월 1일 ~ 11월 3일\n내용: 바닥 수리\n※ 공사 기간에는 체육관을 못 씁니다.</blockquote><p><b>다음을 읽고 맞지 않는 것을 고르십시오.</b></p><p>① 공사를 삼 일 동안 합니다. · ② 체육관 바닥을 고칩니다. · ③ 공사가 끝나기 전에도 체육관을 씁니다. · ④ 공사 기간에는 체육관에서 운동을 못 합니다.</p><h3>문제 2</h3><blockquote>어제는 친구 생일이었습니다. 그래서 멋진 모자를 (  ).</blockquote><p><b>(  )에 들어갈 말로 가장 알맞은 것을 고르십시오.</b></p><p>① 사고 싶습니다 · ② 삽니다 · ③ 사세요 · ④ 샀습니다</p><h3>문제 3</h3><blockquote>저는 매일 아침 일곱 시(  ) 일어납니다.</blockquote><p><b>(  )에 들어갈 말로 가장 알맞은 것을 고르십시오.</b></p><p>① 에 · ② 를 · ③ 에서 · ④ 하고</p><h3>문제 4</h3><blockquote>발이 조금 차가웠습니다. 그래서 신발을 신기 전에 (  ).</blockquote><p><b>(  )에 들어갈 말로 가장 알맞은 것을 고르십시오.</b></p><p>① 바지를 벗었습니다 · ② 양말을 신었습니다 · ③ 우산을 접었습니다 · ④ 창문을 닦았습니다</p><h3>문제 5</h3><blockquote>하늘이 파랗습니다. 구름은 하얗습니다.</blockquote><p><b>무엇에 대한 이야기입니까?</b></p><p>① 색깔 · ② 직업 · ③ 가구 · ④ 요일</p><h3>문제 6</h3><blockquote>한국어 교실 모임\n언제: 10월 15일 수요일 오후 3시\n어디서: 도서관 3층 세미나실\n준비물: 공책, 연필</blockquote><p><b>다음을 읽고 맞지 않는 것을 고르십시오.</b></p><p>① 모임은 아침에 시작합니다. · ② 수요일 오후에 모입니다. · ③ 도서관 3층에서 모입니다. · ④ 공책과 연필을 가지고 가야 합니다.</p><h3>문제 7</h3><blockquote>고양이가 방에서 잡니다. 강아지는 마당에서 뜁니다.</blockquote><p><b>무엇에 대한 이야기입니까?</b></p><p>① 동물 · ② 교통 · ③ 요일 · ④ 날씨</p><h3>정답</h3><ul><li>문제 1: ③ 공사가 끝나기 전에도 체육관을 씁니다. — 공사 기간에는 못 쓴다고 했으니 「공사가 끝나기 전에도 체육관을 씁니다.」가 맞지 않습니다. 「공사를 삼 일 동안 합니다.」는 십일월 일 일부터 삼 일까지와 같습니다. <a href=\"/topik-reading/tr-053.html\">풀어 보기 →</a></li><li>문제 2: ④ 샀습니다 — 「어제」 있었던 일이니 「샀습니다」입니다. 「사고 싶습니다」는 아직 안 한 일에 씁니다. <a href=\"/topik-reading/tr-048.html\">풀어 보기 →</a></li><li>문제 3: ① 에 — 시간 뒤에는 「에」를 씁니다. 「에서」는 무엇을 하는 곳 뒤에 붙는 말입니다. <a href=\"/topik-reading/tr-006.html\">풀어 보기 →</a></li><li>문제 4: ② 양말을 신었습니다 — 차가운 발에 신발보다 먼저 신는 것은 「양말을 신었습니다」입니다. 「우산을 접었습니다」는 비가 그친 뒤에 하는 일이라 발과 관계가 없습니다. <a href=\"/topik-reading/tr-193.html\">풀어 보기 →</a></li><li>문제 5: ① 색깔 — 파랗고 하얀 빛깔을 말하고 있으므로 시각적인 빛깔인 「색깔」 이야기입니다. 「가구」나 「직업」은 답이 아닙니다. <a href=\"/topik-reading/tr-226.html\">풀어 보기 →</a></li><li>문제 6: ① 모임은 아침에 시작합니다. — 오후 세 시에 모인다고 했으니 「모임은 아침에 시작합니다.」가 맞지 않습니다. 「도서관 3층에서 모입니다.」는 세미나실 자리와 같습니다. <a href=\"/topik-reading/tr-012.html\">풀어 보기 →</a></li><li>문제 7: ① 동물 — 고양이와 강아지를 이야기하고 있으므로 길들여 기르는 생물인 「동물」 이야기입니다. 「교통」은 탈것을 뜻합니다. <a href=\"/topik-reading/tr-223.html\">풀어 보기 →</a></li></ul><p>더 많은 낱말 · 문법 · TOPIK 연습은 <a href=\"/#learn\">배우기</a>에서 무료로 할 수 있어요. 매일 새 게시물은 인스타그램 @cheese_p_otato 에 올라옵니다.</p>"
  },
  {
    id: 'topik-writing-51-52-english',
    lang: 'en',
    title: 'TOPIK Writing Questions 51 and 52: How to Fill In the Blanks',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'Master Questions 51 and 52 on the TOPIK II writing exam. Learn how to identify contextual clues, select the correct speech level, and secure full marks on fill-in-the-blank sentences.',
    blocks: [
      { t: 'p', text: 'Questions 51 and 52 on the TOPIK II exam test your ability to complete two missing sentence fragments (marked as ㉠ and ㉡) within short authentic texts. Question 51 presents a practical interpersonal notice, email, or announcement requiring formal polite style (-(스)ㅂ니다), while Question 52 presents an expository definition or scientific explanation requiring plain written style (-(느)ㄴ다). To secure full marks, you must match the exact speech style of the passage, extract clues from surrounding clauses, and avoid spelling mistakes.' },
      { t: 'h', text: 'Understanding the format: Functional notice vs explanatory paragraph' },
      { t: 'p', text: 'Questions 51 and 52 serve as the gateway to the TOPIK II writing paper. Together, they offer accessible points that every intermediate candidate should aim to maximize before tackling the longer graph description and argumentative essay tasks. Because these two short questions test targeted syntactic precision rather than extensive essay composition, preparing the standard structural patterns yields an immediate score boost.' },
      { t: 'p', text: 'The critical distinction between these two questions lies in their communicative purpose and required register. Question 51 mimics real-world functional correspondence: apartment notices, club invitations, second-hand sale listings, or customer inquiries. Because these texts address public audiences or respected recipients, they strictly require formal deferential honorifics like 「-(스)ㅂ니다」 or polite honorific requests like 「-(으)시기 바랍니다」. Question 52, by contrast, presents objective descriptions of natural phenomena, human psychology, or biological mechanisms, requiring non-honorific plain written style 「-(느)ㄴ다」.' },
      { t: 'list', ordered: false, items: ['Question 51 characteristics: Functional correspondence (emails, lost-and-found notices, announcements) using formal polite endings (-(스)ㅂ니다, -(스)ㅂ니까).', 'Question 52 characteristics: Objective expository texts (scientific facts, psychological insights) using plain written style (-(느)ㄴ다, -다, -(으)ㅁ).', 'Core rule: Never mix speech registers within a question; using informal polite endings (-아요/어요) in either question results in heavy point deductions.', 'Official guidelines: Verify current test administration rules and writing response sheet formats on the official TOPIK website (topik.go.kr).'] },
      { t: 'gram', id: '24-1', note: 'Formal polite predicate ending mandatory for completing Question 51 correspondence' },
      { t: 'h', text: 'Question 51: Matching formal polite style in practical notices' },
      { t: 'p', text: 'To solve Question 51 accurately, identify the writer\'s goal immediately upon reading the prompt. Practical notices almost always revolve around three recurring functional intentions: requesting assistance, expressing gratitude, or providing instruction. Identifying whether the prompt is an announcement or an inquiry clarifies the appropriate sentence ending within seconds.' },
      { t: 'p', text: 'Examine the sentence immediately preceding each blank. If the prompt begins with a conditional clause like 「참석하고 싶으신 분은...」 (Those who wish to attend...), the expected completion naturally involves a deadline or registration method ending in a formal request such as 「신청해 주시기 바랍니다」. If the writer expresses gratitude, patterns like 「감사드립니다」 or 「진심으로 감사드립니다」 fit seamlessly into the blank. Look closely for hints embedded in neighboring sentences that suggest the required verb stem.' },
      { t: 'ex', ko: '동아리 모임에 참석하지 못하시는 분은 미리 연락해 주시기 바랍니다.', en: 'Those who cannot attend the club meeting are requested to contact us in advance. (Our own practice example, not from a past exam)' },
      { t: 'gram', id: '39-2', note: 'Use this necessity pattern when formulating rules or mandatory procedures in practical notices' },
      { t: 'h', text: 'Question 52: Using plain written style in explanatory definitions' },
      { t: 'p', text: 'Question 52 evaluates conceptual precision and academic register. Because the passage is an objective explanation rather than personal correspondence, you must never write honorific suffixes like 「-(으)시-」 or conversational endings. The passage treats the topic from an impartial, scientific perspective.' },
      { t: 'p', text: 'The missing fragment in Question 52 is almost always paired with a parallel syntactic structure elsewhere in the paragraph. For instance, if the first sentence explains that when temperatures drop, blood vessels contract, and the second sentence begins with an opposing transition marker, the required verb is simply the antonym conjugated in plain style: 「확장된다」 or 「늘어난다」. Look for contrastive markers like 「반면에」, 「그러나」, or 「달리」 to locate the matching verb stem.' },
      { t: 'ex', ko: '기온이 내려가면 혈관이 수축하지만, 기온이 올라가면 혈관이 확장된다.', en: 'When the temperature drops, blood vessels contract, but when the temperature rises, blood vessels expand. (Our own practice example, not from a past exam)' },
      { t: 'gram', id: '46-2', note: 'Indirect quotation pattern frequently employed when citing established definitions in expository prose' },
      { t: 'link', href: '/en/topik-writing/', title: 'Interactive TOPIK Writing Practice', note: 'Practice realistic blank-filling exercises and essay prompts with automated feedback' },
      { t: 'h', text: 'Key strategies to find the exact missing phrase' },
      { t: 'p', text: 'Always re-read the entire sentence with your candidate answer inserted to confirm grammatical harmony. Check that your verb matches the preceding particle: if the particle before the blank is accusative 「-을/를」, your answer must be a transitive verb; if the particle is subjective 「-이/가」, consider whether a passive verb or adjective is required. Particle agreement errors are a leading source of lost marks.' },
      { t: 'p', text: 'Keep your answers concise. The testing rubric rewards accurate grammatical conjugation and appropriate vocabulary far more than lengthy, convoluted phrasing. A clean four-to-six syllable phrase that fits the syntactic structure perfectly will earn maximum points. Do not try to write entire compound paragraphs inside the blank box.' },
      { t: 'h', text: 'What happens if I use the wrong speech style in Question 51 or 52?' },
      { t: 'p', text: 'Speech style consistency is one of the strictest grading criteria on the TOPIK writing rubric. If you provide a grammatically correct verb meaning in Question 51 but write it in plain style (-(느)ㄴ다) instead of formal polite style (-(스)ㅂ니다), examiners will deduct partial marks. Similarly, writing formal endings in Question 52 violates the objective expository tone of the text. Always match the established register of the prompt.' },
      { t: 'h', text: 'Can I use informal polite style (-아요/어요) in Question 51?' },
      { t: 'p', text: 'No, you must never use informal polite style (-아요/어요) anywhere on the TOPIK II writing exam. Question 51 requires formal polite style (-(스)ㅂ니다), while Questions 52, 53, and 54 strictly require plain written style (-(느)ㄴ다). The informal polite style is considered a conversational spoken form and is unacceptable in formal Korean written examinations.' },
      { t: 'h', text: 'How much time should I spend on Questions 51 and 52?' },
      { t: 'p', text: 'You should spend no more than ten to twelve minutes total solving both Question 51 and Question 52 combined. That allows approximately five minutes per question to read the context, locate the parallel syntactic clues, and write out your clean final phrases. Spending fifteen or twenty minutes here deprives you of the extensive time required to plan and execute the 600–700 syllable essay in Question 54.' },
      { t: 'link', href: '/topik-vocabulary-list/', title: 'Essential TOPIK Vocabulary Bank', note: 'Review core verbs and collocations commonly tested in fill-in-the-blank writing prompts' },
    ],
  },
  {
    id: 'topik-writing-53-english',
    lang: 'en',
    alt: 'topik-writing-53-template',
    title: 'TOPIK Writing Question 53: Describing a Graph in Korean',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'Master Question 53 on the TOPIK II exam. Learn the formulaic structural templates, trend verbs, and transition phrases needed to summarize data charts and graphs within 200–300 syllables.',
    blocks: [
      { t: 'p', text: 'Question 53 on the TOPIK II exam requires writing a concise 200–300 syllable analytical report summarizing survey data, visual charts, and causal factors without including personal opinions. To score high marks, you must use standard graph-describing formulas, write exclusively in plain written style (-(느)ㄴ다), and structure your paragraph logically from overall survey introduction to numerical trends, underlying causes, and future outlook. Because all data is provided directly in the prompt, mastering fixed connective patterns ensures a rapid, error-free response.' },
      { t: 'h', text: 'The standard structural template for Question 53' },
      { t: 'p', text: 'Question 53 is widely regarded by experienced test takers as the most predictable section of the entire TOPIK II examination. Unlike the creative essay in Question 54, Question 53 requires no original argumentation, personal anecdotes, or philosophical reflection. Your sole objective is to convert visual data into precise, objective Korean prose.' },
      { t: 'p', text: 'A high-scoring response follows a four-part linear framework: introducing the survey organization and topic, reporting primary numerical changes or comparative proportions, explaining the stated underlying causes, and concluding with anticipated future developments. Memorizing the fixed syntactic patterns for each stage allows you to write your response smoothly within ten to twelve minutes during the actual exam.' },
      { t: 'list', ordered: false, items: ['Component 1: Introduction citing the surveying body and research subject using standard citation formulas.', 'Component 2: Numerical progression describing primary increases, decreases, or percentage distributions.', 'Component 3: Causal explanation detailing why the observed shifts occurred using cause-and-effect markers.', 'Component 4: Future outlook describing projected trends using plain-style prospective phrasing.', 'Official guidelines: Verify official writing criteria, score weighting, and answer sheet formats at topik.go.kr.'] },
      { t: 'gram', id: '2-4', note: 'Standard reporting pattern used to introduce survey sources and statistical institutions' },
      { t: 'h', text: 'Opening formulas: Introducing the survey source and subject' },
      { t: 'p', text: 'The opening sentence must state who conducted the survey, who the participants were, and what topic was investigated. Rather than creating novel phrasing, rely on proven institutional formulas that immediately signal formal competence to the evaluator. A crisp introduction sets the stage for a fluent summary.' },
      { t: 'p', text: 'A standard introductory template combines the researching institution with 「-에서 ...을/를 대상으로 ...에 대해 실시한 설문 조사 결과에 의하면」 (According to the results of a survey conducted by [Institution] on [Participants] regarding [Topic]). This formula smoothly incorporates all introductory prompt labels into a single natural sentence, setting a polished academic tone without wasting syllable space.' },
      { t: 'ex', ko: '한국소비자원에서 성인 남녀를 대상으로 온라인 쇼핑 이용 실태에 대해 조사한 결과에 의하면 다음과 같다.', en: 'According to the results of a survey conducted by the Korea Consumer Agency on adult men and women regarding online shopping usage, the findings are as follows. (Our own practice example, not from a past exam)' },
      { t: 'gram', id: '49-2', note: 'Contrasting structure essential for comparing diverging data trends in two chart groups' },
      { t: 'h', text: 'Describing increases, decreases, and percentage shifts' },
      { t: 'p', text: 'The second phase of Question 53 conveys the data figures shown in the graphs. To achieve high marks, vary your vocabulary rather than repeating the same simple verb across multiple sentences. Demonstrating lexical variety in data description signals advanced linguistic control.' },
      { t: 'p', text: 'When describing an upward trend, use dynamic verbs such as 「증가하다」 (to increase), 「크게 늘어나다」 (to rise significantly), or 「급증하다」 (to surge). When describing declines, use terms like 「감소하다」 (to decrease), 「줄어들다」 (to shrink), or 「하락하다」 (to drop). When linking initial figures to end figures, employ the prepositional pair 「-(으)로 ...에서 ...으로 증가하였다」 to indicate starting points and final endpoints clearly.' },
      { t: 'ex', ko: '20대 이용자는 크게 증가한 반면에 60대 이상 이용자는 소폭 감소한 것으로 나타났다.', en: 'While users in their twenties increased significantly, users aged sixty and above showed a slight decrease. (Our own practice example, not from a past exam)' },
      { t: 'link', href: '/en/topik-writing/', title: 'Interactive Graph Writing Exercises', note: 'Practice writing graph summaries with guided phrase templates and sample answers' },
      { t: 'h', text: 'Explaining underlying causes and future prospects' },
      { t: 'p', text: 'Most Question 53 prompts include a secondary diagram explaining the reasons behind the primary trend, followed by a future projection. Connect these elements logically using standard cause-and-effect constructions.' },
      { t: 'p', text: 'Introduce the causal factors with introductory phrases like 「이러한 증가의 원인으로는...을/를 들 수 있다」 (As the cause of this increase, one can cite...). If multiple reasons are provided, connect them using connective suffixes like 「-(으)며」 or coordinating markers like 「뿐만 아니라」. Conclude the paragraph with a brief forward-looking statement such as 「앞으로도 이러한 추세가 계속될 것으로 전망된다」 (It is projected that this trend will continue in the future).' },
      { t: 'p', text: 'Pay strict attention to manuscript grid paper (원고지) conventions while writing. Leave the very first square of your response blank to mark the opening of your paragraph, but do not indent any subsequent lines. Place periods and commas in their own individual grid box without leaving an extra blank box after them. For numbers and percentages, write two numeric digits per grid square (such as \'25\' or \'50\') and give the percentage sign \'%\' its own dedicated square. Observing these visual layout rules signals polished exam preparedness.' },
      { t: 'gram', id: '32-3', note: 'Direct causal connector essential for linking survey shifts to their underlying economic or social factors' },
      { t: 'h', text: 'Can I include my personal opinion in Question 53?' },
      { t: 'p', text: 'No, you must never include personal reflections, feelings, or subjective opinions in Question 53. Expressions like 「제 생각에는」 (In my opinion) or 「바람직하다고 생각한다」 (I think it is desirable) violate the objective reporting requirement and will result in strict score penalties. Question 53 is strictly an objective summary of provided visual facts; save your personal arguments for Question 54.' },
      { t: 'h', text: 'What speech style is mandatory for Question 53?' },
      { t: 'p', text: 'Question 53 must be written exclusively in the plain written register (해라체), ending in forms such as 「-(느)ㄴ다」 for verbs, 「-다」 for adjectives, and 「-(이)다」 for nouns. Never use polite conversational endings (-(스)ㅂ니다 or -아요/어요). Maintaining consistent plain style throughout the entire 200–300 syllable text is a prerequisite for achieving a top-tier score.' },
      { t: 'h', text: 'What happens if I write fewer than 200 or more than 300 syllables?' },
      { t: 'p', text: 'The standard response length for Question 53 is 200 to 300 syllables on the official grid answer sheet. If your writing falls substantially short of the 200-syllable threshold, you will lose points for incomplete structural development. If you write beyond 300 syllables, you risk running out of manuscript space and wasting valuable time needed for Question 54. Aim to finish between 230 and 270 syllables, while maintaining accurate spelling, spacing, and complete data coverage.' },
      { t: 'link', href: '/topik2-words/', title: 'TOPIK II Intermediate and Advanced Lexicon', note: 'Review formal academic vocabulary and data reporting verbs commonly used in essay questions' },
    ],
  },
  {
    id: 'topik-mistakes-to-avoid-english',
    lang: 'en',
    title: '8 Common TOPIK Mistakes (and How to Avoid Them)',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'Avoid the costly strategic and linguistic errors that trip up thousands of TOPIK examinees. Discover the eight most frequent mistakes in reading, writing, and listening, and how to fix them.',
    blocks: [
      { t: 'p', text: 'The most common TOPIK mistakes are strategic rather than purely linguistic, often costing test takers dozens of points regardless of their actual Korean ability. These recurring errors include mismanaging section time, neglecting question stems before reading passages, writing personal opinions in Question 53, and getting stuck on unfamiliar vocabulary. By recognizing and eliminating these eight critical mistakes during your preparation, you can protect your score and perform at your true capability on test day.' },
      { t: 'h', text: 'Mistakes 1–3: Reading blindly, word-by-word translation, and stalling on unknown words' },
      { t: 'p', text: 'The first three common mistakes occur primarily in the reading section. The first error is reading passages blindly from start to finish without reading the question prompt or answer choices first. When you do not know what specific detail or theme is being evaluated, you waste cognitive energy absorbing background details that are irrelevant to answering the question.' },
      { t: 'p', text: 'The second error is translating every sentence into your native language in your head, which cuts your reading speed in half and causes severe time exhaustion. The third error is freezing when encountering an unfamiliar word. Test creators intentionally incorporate low-frequency vocabulary to assess your ability to deduce meaning from contextual clues. Stalling on a single word robs you of time needed for accessible questions later in the test.' },
      { t: 'list', ordered: false, items: ['Mistake 1 (Reading): Reading the passage before inspecting the question prompt and multiple-choice options.', 'Mistake 2 (Reading): Mentally translating Korean sentences word for word into English instead of processing grammatical chunks.', 'Mistake 3 (Reading): Stalling and panicking when encountering unknown vocabulary rather than relying on contextual deduction.', 'Mistake 4 (Writing): Mixing speech styles (e.g., using -아요/어요 in formal writing or combining different endings within one essay).', 'Mistake 5 (Writing): Inserting personal opinions or subjective evaluations into the objective graph report of Question 53.', 'Mistake 6 (Listening): Waiting passively during pause intervals instead of proactively previewing upcoming answer choices.', 'Mistake 7 (Pacing): Miscalculating time and leaving bubble sheets blank or rushing through final questions.', 'Mistake 8 (Preparation): Taking dozens of practice tests without keeping an error analysis notebook to correct recurring weaknesses.'] },
      { t: 'gram', id: '39-2', note: 'Notice this necessity marker when establishing strict exam rules and timing protocols' },
      { t: 'h', text: 'Mistakes 4–6: Writing speech style mismatches, personal opinions in Q53, and passive listening' },
      { t: 'p', text: 'In the writing section, the fourth major mistake is register inconsistency. Using conversational polite style 「-아요/어요」 instead of plain written style 「-(느)ㄴ다」 in Questions 52, 53, and 54 is an immediate red flag that results in harsh rubric penalties. Speech style must remain uniform throughout your entire response.' },
      { t: 'p', text: 'The fifth mistake is injecting personal opinions or moral evaluations into Question 53. Question 53 is strictly an objective summary of provided statistical charts; adding your own feelings like 「바람직하다」 (it is desirable) violates the task prompt. In the listening section, the sixth mistake is sitting passively during the pauses between audio tracks. High-scoring examinees use every second of silence to preview upcoming questions and anticipate vocabulary.' },
      { t: 'gram', id: '26-2', note: 'Modal capability structure helpful for evaluating realistic testing strategies and answer selection' },
      { t: 'link', href: '/en/topik-writing/', title: 'Interactive TOPIK Writing Module', note: 'Practice writing essays and graph summaries with clear register guidelines' },
      { t: 'h', text: 'Mistakes 7–8: Bubble sheet timing errors and neglecting review notebooks' },
      { t: 'p', text: 'The seventh mistake is poor OMR bubble sheet management. Waiting until the final two minutes to transfer fifty answers from your question booklet onto the official answer sheet creates immense panic and frequently leads to misaligned rows where every answer is shifted by one line.' },
      { t: 'p', text: 'Finally, the eighth mistake is the \'practice test treadmill\': solving mock exam after mock exam without performing thorough error analysis. Doing ten practice tests and merely calculating your score will not improve your Korean. You improve by dissecting the questions you missed, analyzing why you fell for specific distractor options, and recording new grammar patterns in a review notebook.' },
      { t: 'gram', id: '27-1', note: 'Conditional connector useful for establishing contingency plans when facing difficult exam questions' },
      { t: 'h', text: 'A pre-exam checklist to prevent test-day panic' },
      { t: 'p', text: 'Establish a disciplined test-day routine to eliminate anxiety. Mark answers on your bubble sheet progressively as you complete each question page rather than waiting until the end. Verify all testing regulations, valid identification requirements, and registration details on the official TOPIK website (topik.go.kr) well before test day.' },
      { t: 'p', text: 'Bring two corrective tape dispensers, confirm your test room assignment early, and review key connective formulas during the morning commute. Entering the examination room with clear strategic rules prevents careless errors and allows your preparation to shine.' },
      { t: 'link', href: '/en/topik-reading/', title: 'Practice Reading Comprehension Online', note: 'Hone your question scanning techniques and eliminate timing mistakes with timed exercises' },
      { t: 'h', text: 'What should I do if I bubble the wrong answer on the OMR sheet?' },
      { t: 'p', text: 'In the TOPIK exam, examinees are permitted to use white corrective tape on their multiple-choice answer sheets. If you realize you marked the wrong bubble, cleanly apply corrective tape over the incorrect circle and re-mark the correct bubble. You can also request a fresh answer sheet from proctors, but do this only if you have sufficient time remaining to transfer your answers safely.' },
      { t: 'h', text: 'Is it better to leave a question blank or guess randomly?' },
      { t: 'p', text: 'Always guess randomly rather than leaving any question blank. The TOPIK examination does not penalize incorrect answers with negative marking. Every multiple-choice question offers a 25% chance of selecting the correct choice purely by guessing, whereas a blank answer guarantees zero points. If time is running out, fill in all remaining bubbles before the proctor calls time.' },
      { t: 'h', text: 'How can I avoid running out of time on the writing section?' },
      { t: 'p', text: 'Allocate your writing time strictly by question: spend approximately ten minutes combined on Questions 51 and 52, twelve to fifteen minutes on Question 53, and reserve the remaining thirty to thirty-five minutes for Question 54. Adhering to these firm temporal checkpoints ensures you complete the high-scoring essay without rushing through introductory sentences.' },
      { t: 'link', href: '/topik-vocabulary-list/', title: 'Comprehensive TOPIK Vocabulary Bank', note: 'Strengthen high-frequency words to prevent vocabulary hesitation during the exam' },
    ],
  },
  {
    id: 'topik-free-practice-english',
    lang: 'en',
    title: 'Free TOPIK Practice Online: What to Use at Each Level',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'Prepare for the TOPIK exam without spending a fortune on textbooks or academies. Discover the best verified free online resources, past papers, listening audio, and interactive practice tools.',
    blocks: [
      { t: 'p', text: 'Preparing for the TOPIK exam does not require costly textbooks or private tutoring when you leverage the wealth of high-quality free resources available online. The official TOPIK website provides authentic past papers for download, while interactive digital platforms allow you to practice listening audio, reading passages, and vocabulary lists directly in your browser. Structuring your preparation around verified free tools ensures comprehensive coverage of all exam skills without unnecessary expenses.' },
      { t: 'h', text: 'Official past exam papers and listening audio files' },
      { t: 'p', text: 'The single most valuable resource for any TOPIK candidate is authentic past examination papers released by the test administrators. While commercial test-prep books offer simulated questions, nothing replicates the precise vocabulary distribution, question phrasing, and listening cadence of actual historical examinations.' },
      { t: 'p', text: 'The National Institute for International Education regularly makes past test papers, listening audio recordings, and official answer sheets available to the public. Downloading these materials allows you to conduct authentic full-length practice simulations under strict exam room conditions. Check the official TOPIK website (topik.go.kr) for formal download archives, registration announcements, and testing schedules.' },
      { t: 'list', ordered: false, items: ['Official test papers: Authentic PDF papers and MP3 audio tracks downloadable directly from the official portal.', 'Interactive browser practice: Digital question banks that deliver instant scoring and translation for reading and listening.', 'Digital vocabulary tools: Spaced repetition flashcards and curated frequency lists categorized by proficiency level.', 'Writing guides: Free template frameworks for structuring Question 53 graph reports and Question 54 argumentative essays.'] },
      { t: 'gram', id: '26-2', note: 'Use this modal expression to describe the wide variety of free study resources you can access online' },
      { t: 'h', text: 'Interactive browser-based reading and listening practice' },
      { t: 'p', text: 'While static PDF papers are essential for full exam simulations, interactive digital platforms provide a far more efficient method for daily skill-building. Solving questions directly in your browser allows you to receive instant feedback, review vocabulary explanations, and test your comprehension on mobile devices.' },
      { t: 'p', text: 'Our interactive reading and listening modules allow you to work through question types categorized by specific skills—from short beginner notices to complex intermediate news editorials. Practicing five to ten interactive questions during your daily commute builds continuous exposure without requiring physical test booklets.' },
      { t: 'link', href: '/en/topik-reading/', title: 'Interactive TOPIK Reading Modules', note: 'Practice reading questions in your web browser with immediate answer verification' },
      { t: 'gram', id: '38-1', note: 'Intentional construction useful for defining weekly self-study milestones and practice targets' },
      { t: 'h', text: 'Curated vocabulary lists and spaced repetition flashcards' },
      { t: 'p', text: 'Vocabulary forms the foundation of all language comprehension, yet buying thick printed vocabulary dictionaries is often counterproductive because physical books cannot track your personal forgetting curve. Free digital spaced repetition tools offer a vastly superior alternative.' },
      { t: 'p', text: 'Access free curated frequency lists organized specifically for TOPIK I and TOPIK II. Focus on high-yield words that appear regularly across multiple examination administrations. By combining digital vocabulary word banks with active sentence practice, you can build an extensive vocabulary base entirely for free.' },
      { t: 'link', href: '/topik-vocabulary-list/', title: 'Complete Free TOPIK Vocabulary Lists', note: 'Explore comprehensive word banks organized by examination level and thematic categories' },
      { t: 'gram', id: '37-1', note: 'Temporal connective essential for organizing your study progression and exam timeline' },
      { t: 'h', text: 'How to structure a completely free self-study curriculum' },
      { t: 'p', text: 'Having access to free materials is only effective if you organize them into a disciplined, structured study curriculum. Without a systematic schedule, it is easy to become overwhelmed by disparate PDFs and disorganized flashcard decks, resulting in erratic progress and lost motivation.' },
      { t: 'p', text: 'Structure your weekly self-study routine around three core pillars: dedicated vocabulary acquisition on Monday and Wednesday, interactive listening and reading drills on Tuesday and Thursday, and full past paper problem solving on Saturday. Review all missed questions on Sunday, documenting unfamiliar expressions in a personal study journal to ensure continuous score progression. This cyclical routine transforms random browsing into an effective test preparation pipeline.' },
      { t: 'p', text: 'When reviewing listening materials from official past papers, employ the shadowing technique. Listen to the recording sentence by sentence while reading the official transcript aloud, matching the native speaker\'s intonation and speed. This trains your vocal cords and auditory cortex simultaneously, helping you adapt to natural Korean spoken tempo without paying for expensive conversational tutoring.' },
      { t: 'link', href: '/en/topik-listening/', title: 'Free Browser-Based Listening Drills', note: 'Enhance your listening comprehension with authentic dialogue recordings online' },
      { t: 'h', text: 'Where can I download official past TOPIK exams for free?' },
      { t: 'p', text: 'Official past examination papers, listening audio tracks, and answer keys are periodically published on the official TOPIK website (topik.go.kr) by the National Institute for International Education. Several non-profit educational archives also host historical public exam papers from previous test administrations, allowing learners worldwide to study authentic materials without paying commercial fees.' },
      { t: 'h', text: 'Are older past TOPIK exams still useful for practice, and how many should I do?' },
      { t: 'p', text: 'Yes, past exams from recent administrations remain extraordinarily useful for practice. While the examination format underwent a major reorganization in 2014—unifying intermediate and advanced tests into TOPIK II—the core grammar syllabus, vocabulary frequency, and question formats used since that reform have remained remarkably consistent. Aim to complete three to five full past papers under strict timed conditions during the month leading up to your exam, and prioritize thorough error analysis over volume.' },
      { t: 'h', text: 'Can I prepare for TOPIK II writing without a paid teacher?' },
      { t: 'p', text: 'Yes, you can achieve a strong score in TOPIK II writing through self-study by mastering standard structural formulas. Question 51 and 52 test predictable functional endings, while Question 53 relies on formulaic data reporting templates that can be memorized completely. For Question 54, studying high-scoring model essays and writing out original drafts using fixed transition phrases will build the structural discipline needed to succeed without expensive tutoring.' },
      { t: 'link', href: '/en/topik-writing/', title: 'Free TOPIK Writing Guides and Practice', note: 'Master standard essay frameworks and practice writing prompts online at no cost' },
    ],
  },
  {
    id: 'topik-i-vs-topik-ii-english',
    lang: 'en',
    title: 'TOPIK I vs TOPIK II: Which One Should You Take?',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'Deciding between TOPIK I and TOPIK II comes down to your practical language goals, your current comfort with Korean, and whether you are ready for a written essay exam. Here is an honest breakdown of how the two tests differ and which one matches your needs.',
    blocks: [
      { t: 'p', text: 'Choosing between TOPIK I and TOPIK II depends primarily on your current Korean proficiency and what you need the certificate for. TOPIK I covers basic communicative competence across beginner Levels 1 and 2 with listening and reading questions, while TOPIK II spans intermediate and advanced Levels 3 through 6 and adds an intensive writing section. If you cannot yet write paragraphs in Korean or are just validating early self-study, start with TOPIK I; if your goal is university admission, professional employment, or long-term residence visas in South Korea, you will need to prepare directly for TOPIK II.' },
      { t: 'h', text: 'The fundamental differences between the two exams' },
      { t: 'p', text: 'Many learners assume that TOPIK is a single progressive ladder where you take test after test in order. In practice, the National Institute for International Education divides the evaluation into two distinct test instruments. You do not register for a single numeric grade; rather, you select either the morning beginner paper or the afternoon intermediate-advanced paper. Your combined performance on the day determines which specific proficiency level appears on your official report.' },
      { t: 'p', text: 'The structural gap between the two exams is significant. While TOPIK I is designed to test basic survival Korean, everyday personal exchanges, and simple informational notices, TOPIK II tests abstract logic, social discourse, formal news reports, and academic analysis. Most importantly, TOPIK I contains exclusively multiple-choice questions across listening and reading sections. TOPIK II introduces subjective written tasks—ranging from short sentence completion to full argumentative essays—which dramatically changes the study methods required for success.' },
      { t: 'list', ordered: false, items: ['TOPIK I evaluation scope: Evaluates Level 1 and Level 2 proficiency using multiple-choice listening and reading sections without any written production tasks.', 'TOPIK II evaluation scope: Evaluates Levels 3, 4, 5, and 6 using listening, reading, and a dedicated written essay section.', 'Pass/Fail nature: Both exams award a level based on overall point thresholds, meaning you can qualify for a level even if one section is notably weaker than another.', 'Official requirements: Check the official testing schedule and operational announcements directly at the official TOPIK website (topik.go.kr) before planning your registration.'] },
      { t: 'gram', id: '26-2', note: 'Use this modal structure when evaluating which exam tier you can realistically attempt right now' },
      { t: 'h', text: 'Who should register for TOPIK I?' },
      { t: 'p', text: 'TOPIK I is best suited for students in their first six to eighteen months of learning Korean who want a recognized external milestone to validate their foundation. If you have mastered Hangul, can understand everyday greetings, order food in restaurants, and navigate simple directions in Seoul, TOPIK I provides a realistic, low-stress target that reinforces essential sentence patterns.' },
      { t: 'p', text: 'It is also the ideal choice for learners who suffer from test anxiety or who have never taken a standardized language exam before. Because there is no writing component, you do not have to worry about complex spelling rules, formal manuscript paper formatting, or Korean punctuation conventions. You can concentrate entirely on comprehension speed and vocabulary recognition. Qualifying for Level 2 proves that you have acquired the foundational grammatical building blocks needed to move into authentic intermediate study.' },
      { t: 'link', href: '/topik1-words/', title: 'TOPIK I Vocabulary Word List', note: 'Review foundational beginner vocabulary terms commonly encountered on the TOPIK I examination' },
      { t: 'h', text: 'Who should aim directly for TOPIK II?' },
      { t: 'p', text: 'You should register for TOPIK II if your primary motivation involves formal institutional recognition in South Korea. The vast majority of Korean universities require at least Level 3 or Level 4 for undergraduate or graduate admission. Similarly, companies recruiting bilingual staff, government scholarship programs like GKS, and immigration visas such as the F-2-7 point-based visa typically award meaningful points only starting from Level 3 or above.' },
      { t: 'p', text: 'Importantly, you are never required to take or pass TOPIK I before signing up for TOPIK II. If you have already studied intermediate grammar, read Korean webtoons or news summaries, and feel capable of composing structured paragraphs, registering for TOPIK I can feel like an unnecessary detour. Even if you only reach Level 3 on your first TOPIK II attempt, that certificate opens institutional doors that a high Level 2 score cannot.' },
      { t: 'gram', id: '39-2', note: 'Notice this obligation pattern when describing mandatory score requirements for admissions or visas' },
      { t: 'h', text: 'How to decide if your level is in the middle' },
      { t: 'p', text: 'The hardest decision faces learners who feel trapped in the transitional zone: comfortable with beginner dialogues, but intimidated by complex reading passages and essay prompts. If you find yourself in this intermediate plateau, evaluate your writing readiness rather than your listening or reading comprehension.' },
      { t: 'p', text: 'Take an untimed practice session with standard writing prompts. If you can comfortably form basic complex sentences using connectors like 「-(으)므로」 or 「-기 때문에」, attempting TOPIK II is usually the better investment of your time. Because TOPIK II combines your scores across listening, writing, and reading, strong performance on listening and reading can carry you to Level 3 even if your writing score remains modest.' },
      { t: 'link', href: '/en/topik-reading/', title: 'Interactive TOPIK Reading Practice', note: 'Test your comprehension across reading passage types to determine where your current reading speed falls' },
      { t: 'gram', id: '27-1', note: 'Helpful conditional connective for framing realistic study scenarios and score targets' },
      { t: 'h', text: 'Can I take TOPIK II without passing TOPIK I?' },
      { t: 'p', text: 'Yes, you can register directly for TOPIK II without ever sitting for TOPIK I. There are no prerequisite levels, mandatory course hours, or required sequence certificates in the TOPIK examination system. Anyone can register for either exam regardless of their prior test history. Choose the exam that aligns with your practical objectives rather than feeling obligated to begin at the bottom.' },
      { t: 'h', text: 'Does TOPIK I include a writing section?' },
      { t: 'p', text: 'No, TOPIK I does not include any writing tasks. The test consists solely of multiple-choice questions split between listening comprehension and reading comprehension. You will only write your name and registration details on your answer sheet; all question answers are marked on an optical mark recognition bubble sheet. If you want to avoid essay writing entirely, TOPIK I is strictly multiple choice.' },
      { t: 'h', text: 'Which exam is needed for Korean university admission or work visas?' },
      { t: 'p', text: 'Korean universities, corporate employers, and professional visa pathways almost universally demand TOPIK II certificates. Undergraduate degree programs normally require a minimum of Level 3 or Level 4, while prestigious graduate programs and corporate job postings frequently prefer Level 5 or Level 6. While a TOPIK I Level 2 certificate is sometimes accepted for specific vocational training or marriage visas, higher academic and corporate goals require TOPIK II. Always verify the precise criteria on official institutional portals and the official TOPIK website (topik.go.kr).' },
      { t: 'link', href: '/topik-vocabulary-list/', title: 'Complete TOPIK Vocabulary Overview', note: 'Explore our curated vocabulary lists categorized by proficiency level and thematic topic' },
    ],
  },
  {
    id: 'topik-levels-explained-english',
    lang: 'en',
    title: 'TOPIK Levels 1–6 Explained: What Each Level Means',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'What does Level 1 versus Level 6 actually mean in real life? Discover how the six TOPIK levels correspond to everyday survival, functional workplace communication, and professional fluency in South Korea.',
    blocks: [
      { t: 'p', text: 'The Test of Proficiency in Korean evaluates language ability across six standardized levels, divided between the beginner TOPIK I exam (Levels 1 and 2) and the intermediate-advanced TOPIK II exam (Levels 3 through 6). Levels 1 and 2 signify basic survival communication for daily transactions, Levels 3 and 4 represent functional independence in community life and regular workplace settings, and Levels 5 and 6 indicate sophisticated academic research and professional executive fluency. Understanding what each tier represents helps you set realistic learning milestones and interpret certificate requirements accurately.' },
      { t: 'h', text: 'The overall level architecture: Two tests, six outcomes' },
      { t: 'p', text: 'Unlike language assessment frameworks that issue a single score or test one level at a time, TOPIK groups test takers into two overarching examination tiers. When you register, you choose whether to sit for TOPIK I or TOPIK II. Your total earned marks across the test sections determine which proficiency level is certified on your transcript.' },
      { t: 'p', text: 'Because the same paper is used to evaluate broad capability ranges, the difficulty within each exam varies considerably from start to finish. In TOPIK I, early questions involve simple one-line store signs, while later questions feature multi-sentence personal narratives. In TOPIK II, early questions test standard daily announcements, whereas final passages analyze sociological phenomena, scientific theories, and cultural philosophies. Check official registration guidelines and schedule notices on the official TOPIK website (topik.go.kr).' },
      { t: 'list', ordered: false, items: ['Level 1 (Beginner): Basic survival Korean for simple transactions, self-introductions, and everyday greetings.', 'Level 2 (Elementary): Routine daily tasks, shopping, asking directions, and short personal messages.', 'Level 3 (Lower Intermediate): Everyday community life, routine office administrative tasks, and university campus interactions.', 'Level 4 (Upper Intermediate): Reading newspaper articles, following broadcast news, and handling regular business discussions.', 'Level 5 (Lower Advanced): Specialized academic research, professional analysis, and formal debate in professional environments.', 'Level 6 (Full Fluency): Near-native expressive precision across complex societal, political, and philosophical domains.'] },
      { t: 'gram', id: '23-2', note: 'Core existential predicate fundamental for Level 1 daily descriptive communication' },
      { t: 'h', text: 'Beginner tiers: Level 1 and Level 2 (Everyday survival)' },
      { t: 'p', text: 'Levels 1 and 2 are awarded through the TOPIK I examination. At Level 1, a speaker can manage survival basics such as ordering meals in a restaurant, asking for prices at convenience stores, and understanding basic signs around transportation hubs. You know how to introduce your nationality, family, and hobbies using foundational present and past tense polite forms.' },
      { t: 'p', text: 'Reaching Level 2 indicates that you have transitioned from isolated survival phrases into cohesive everyday conversation. You can distinguish between polite informal style 「-아요/어요」 and formal polite style 「-(스)ㅂ니다」. You can comfortably read short announcements, make appointments, talk about weekend plans, and send basic text messages to Korean acquaintances. While abstract topics remain beyond your reach, you are fully functional as an independent tourist or visiting resident.' },
      { t: 'link', href: '/topik1-words/', title: 'TOPIK I Core Word Bank', note: 'Explore primary vocabulary terms essential for mastering Level 1 and Level 2 exams' },
      { t: 'h', text: 'Intermediate tiers: Level 3 and Level 4 (Functional independence)' },
      { t: 'p', text: 'Levels 3 and 4 represent the critical milestone for international students and foreign professionals residing in South Korea. At Level 3, you possess sufficient fluency to navigate public facilities, banks, hospitals, and post offices without language assistance. You can express personal opinions, describe reasons using nuanced connectives, and comprehend the main ideas of everyday social conversations.' },
      { t: 'p', text: 'Level 4 expands this capability into broader social, cultural, and workplace interactions. A Level 4 learner can read short editorial columns, understand television dramas without subtitles, and draft formal emails using appropriate honorific registers. Because Level 4 demonstrates solid command of intermediate Korean grammar patterns, it serves as the standard graduation requirement for international undergraduates at many Korean universities.' },
      { t: 'gram', id: '38-1', note: 'Notice this intention marker when articulating personal goals and professional milestones' },
      { t: 'h', text: 'Advanced tiers: Level 5 and Level 6 (Professional and academic fluency)' },
      { t: 'p', text: 'Levels 5 and 6 represent advanced mastery of Korean, enabling unhindered participation in professional, academic, and governmental environments. At Level 5, you can comprehend complex technical discourse, summarize analytical data, and participate actively in intellectual seminars. You understand idiomatic expressions, proverbs, and Sino-Korean roots that convey subtle distinctions in meaning.' },
      { t: 'p', text: 'Level 6 represents the pinnacle of the testing framework. At this level, you can conduct academic research, draft policy briefs, and deliver formal public speeches with rhetorical sophistication. While subtle native cultural nuances may still take a lifetime to absorb, a Level 6 speaker can operate comfortably in virtually any Korean-speaking corporate or university role.' },
      { t: 'link', href: '/topik2-words/', title: 'TOPIK II Intermediate and Advanced Vocabulary', note: 'Expand your vocabulary into advanced Sino-Korean expressions and academic terminology' },
      { t: 'gram', id: '36-2', note: 'Essential temporal connective frequently employed in both intermediate and advanced reading excerpts' },
      { t: 'h', text: 'How long does it typically take to reach each level?' },
      { t: 'p', text: 'Language acquisition speed varies widely depending on your native language background, your daily study consistency, and whether you live in South Korea. As a rough rule of thumb, consistent learners typically achieve Level 1 within three to six months of regular study. Moving from Level 2 to Level 3 often requires another six to twelve months because of the jump into formal writing and abstract vocabulary. Reaching advanced Levels 5 and 6 generally takes two to four years of dedicated study and extensive reading. View these timelines as general estimates rather than rigid guarantees.' },
      { t: 'h', text: 'Can you skip levels and take any test you want?' },
      { t: 'p', text: 'Yes, you are completely free to register for any exam tier regardless of your past testing record. You do not need to hold a Level 1 certificate to sit for TOPIK I, nor do you need to pass TOPIK I before signing up for TOPIK II. If you have been studying Korean independently and feel prepared for intermediate reading and writing tasks, you can register directly for TOPIK II.' },
      { t: 'h', text: 'What level do most employers or universities require?' },
      { t: 'p', text: 'Most South Korean universities set a minimum benchmark of Level 3 for undergraduate admission in humanities and business programs, and Level 4 for graduation. Master\'s and doctoral degree programs frequently expect Level 4 or Level 5. For employment in Korean corporations, Level 4 is usually the entry-level baseline for bilingual positions, while Level 5 or Level 6 is strongly favored for positions requiring negotiation or Korean-language documentation. Consult each institution and the official portal at topik.go.kr for current formal requirements.' },
      { t: 'link', href: '/en/topik-reading/', title: 'Online TOPIK Reading Exercises', note: 'Benchmark your current reading level with realistic practice questions' },
    ],
  },
  {
    id: 'how-to-study-for-topik-i-english',
    lang: 'en',
    title: 'How to Study for TOPIK I (A 3-Month Plan)',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'Prepare effectively for the TOPIK I exam in twelve weeks. Follow this structured three-month study blueprint covering core vocabulary acquisition, listening drills, sentence parsing, and timed practice tests.',
    blocks: [
      { t: 'p', text: 'Preparing for the TOPIK I exam in three months requires a focused progression from foundational vocabulary to rapid reading comprehension and listening stamina. By dividing your twelve weeks into three distinct phases—locking down high-frequency vocabulary and grammar in month one, training sentence parsing and listening in month two, and taking full timed practice tests in month three—you can build solid confidence for Levels 1 and 2. With consistent daily practice, this structured schedule turns an intimidating exam into manageable weekly steps.' },
      { t: 'h', text: 'Month 1: Locking down the core vocabulary and grammar' },
      { t: 'p', text: 'The first four weeks must center on high-frequency beginner vocabulary and essential verb conjugations. TOPIK I tests everyday topics such as weather, food, daily schedules, shopping, public transportation, and family. If you hesitate when encountering basic words like 「약속」 (appointment), 「식당」 (restaurant), or 「계절」 (season), you will waste valuable seconds during the timed reading test. Your primary objective in month one is automatic recognition of these foundational lexical items without pauses or mental translation.' },
      { t: 'p', text: 'Dedicate your study time in month one to mastering foundational sentence structures. Focus heavily on polite style endings 「-아요/어요」, past tense 「-았/었어요」, basic future forms, and fundamental particles like 「이/가」, 「은/는」, 「을/를」, 「에」, and 「에서」. Rather than memorizing abstract grammar rules in isolation, create flashcards with complete example sentences so that you immediately absorb natural word pairings and prepositional usage. Spending twenty minutes each morning reviewing high-yield beginner terms guarantees that you encounter familiar structures throughout subsequent test practice.' },
      { t: 'list', ordered: false, items: ['Weeks 1–2: Master essential numbers, counters, dates, days of the week, basic question words, and common daily action verbs.', 'Weeks 3–4: Solidify past and future conjugations, location markers, and coordinating connectors like 「-고」 and 「-지만」.', 'Daily active habit: Write out five original Korean sentences every evening applying newly learned grammar patterns to reinforce active retention.', 'Official verification: Check the current exam calendar, test locations, and registration rules directly on the official TOPIK website (topik.go.kr).'] },
      { t: 'gram', id: '24-2', note: 'Essential polite informal ending that appears constantly across all TOPIK I listening and reading passages' },
      { t: 'h', text: 'Month 2: Building listening stamina and sentence parsing' },
      { t: 'p', text: 'Once your vocabulary base is established, month two shifts toward developing listening endurance and quick sentence parsing. Many beginner learners struggle on the listening section because spoken Korean links consonant sounds into following vowels, making familiar words sound unrecognizable at normal speaking speed. When words like 「밥을 먹어요」 are pronounced as [바블 머거요], untrained ears frequently fail to detect the individual vocabulary components.' },
      { t: 'p', text: 'Train your ears by listening to dialogues multiple times through focused repetition cycles. In your first pass, listen without reading the transcript and try to grasp the setting and speaker relationship. In your second pass, read along with the Korean transcript to identify which syllables connected and caused auditory confusion. On the reading side, practice identifying the subject, verb, and object of each sentence quickly without mentally translating every word into English. Chunking clauses into logical units will dramatically improve your reading pace.' },
      { t: 'gram', id: '25-1', note: 'Core connecting suffix used to link sequential actions and coordinate related clauses' },
      { t: 'link', href: '/en/topik-listening/', title: 'Interactive TOPIK Listening Drills', note: 'Practice realistic listening questions in your web browser with instant feedback' },
      { t: 'h', text: 'Month 3: Full mock exams and timed problem solving' },
      { t: 'p', text: 'The final four weeks are dedicated to exam simulations, pacing strategy, and targeted weakness elimination. Knowing grammar points in a textbook is useless if you panic when the clock starts ticking under exam room pressure. Take full practice sessions under strict conditions without dictionaries, pausing, or smartphone distractions. Sit at a desk, set an uninterrupted timer, and work through entire question sets from start to finish.' },
      { t: 'p', text: 'After finishing each practice test, spend twice as much time analyzing your errors as you did taking the test. Maintain a dedicated review notebook where you copy incorrect sentences, highlight unfamiliar words, and note why you chose the wrong option. You will quickly discover your personal patterns, whether that means misreading negative questions, overlooking subtle location particles, or rushing through the final multi-paragraph reading passages. Addressing these recurring pitfalls systematically during the final two weeks produces substantial score increases.' },
      { t: 'link', href: '/topik1-words/', title: 'TOPIK I Vocabulary Reference', note: 'Review any unfamiliar vocabulary words discovered during your practice mock tests' },
      { t: 'gram', id: '37-1', note: 'Temporal pattern essential for sequencing actions and understanding scheduling passages' },
      { t: 'h', text: 'How many hours a day should I study for TOPIK I?' },
      { t: 'p', text: 'For most learners, one to two hours of focused, daily study is significantly more effective than cramming for six hours on a weekend. Consistency allows your brain to retain Korean vocabulary through natural spaced repetition and cognitive reinforcement. Divide your daily study into twenty minutes of vocabulary review, twenty minutes of grammar patterns, and thirty to forty minutes of active reading or listening comprehension practice. Short, daily exposures build lasting intuitive recall.' },
      { t: 'h', text: 'Is three months enough if I only know Hangul?' },
      { t: 'p', text: 'Yes, three months is a realistic timeframe to reach Level 1 or Level 2 if you start with solid Hangul reading ability and commit to daily practice. Because TOPIK I contains no written essay component, you only need receptive reading and listening skills rather than active composition skills. Sticking to the three-month schedule outlined here will give you ample time to cover the required beginner grammar syllabus and master the core vocabulary base.' },
      { t: 'h', text: 'What should I do if I keep running out of time in the reading section?' },
      { t: 'p', text: 'Running out of time in TOPIK I reading usually stems from sub-vocalizing and translating every sentence into your native language. Train yourself to read the question prompt and multiple-choice options before reading the short passage. When you already know what information you are seeking—such as a specific location or time—your eyes can scan the text far more quickly. If a question feels baffling, make your best guess and immediately move on rather than stalling.' },
      { t: 'h', text: 'Do I need to practice writing or speaking for TOPIK I?' },
      { t: 'p', text: 'No, TOPIK I does not include any speaking or written essay tasks. The examination consists entirely of multiple-choice questions split between listening comprehension and reading comprehension. However, practicing writing out short sentences during your daily study remains highly recommended because the physical act of writing reinforces spelling, particle usage, and grammatical memory much more effectively than passive recognition alone.' },
      { t: 'link', href: '/en/topik-reading/', title: 'Timed TOPIK Reading Practice', note: 'Train your reading speed and question scanning strategies with interactive exercises' },
    ],
  },
  {
    id: 'topik-reading-tips-english',
    lang: 'en',
    title: 'TOPIK Reading Tips: How to Finish on Time',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'Struggling to finish the TOPIK reading section before time runs out? Learn practical pacing strategies, keyword scanning techniques, and transition word tracking to boost your reading efficiency.',
    blocks: [
      { t: 'p', text: 'The primary obstacle in the TOPIK reading section is time pressure caused by trying to translate every sentence word for word into your native language. To finish all questions on time, you must read question stems and multiple-choice options before reading the passage, track logical transition markers that signal the author\'s primary argument, and enforce strict pacing checkpoints so that unfamiliar vocabulary does not derail your momentum. Adopting these proactive test-taking strategies will help you answer accurately without rushing through the final questions.' },
      { t: 'h', text: 'Read the question stems and answer choices first' },
      { t: 'p', text: 'The single biggest time-wasting habit among intermediate test takers is reading the Korean passage blindly from the first sentence without knowing what the question asks. When you read the text first, your brain must hold dozens of irrelevant details in working memory while trying to comprehend unfamiliar phrasing and complex sentence structures.' },
      { t: 'p', text: 'Always spend five to ten seconds scanning the question prompt and the four answer choices beforehand. Identify the core inquiry: Is the question asking for the central theme (「중심 생각」), a detail that contradicts the passage (「맞지 않는 것」), or the writer\'s emotional attitude? When you know the target in advance, your eyes automatically filter out background noise and zero in on the decisive sentence in the text, saving several minutes across the entire test session.' },
      { t: 'list', ordered: false, items: ['Step 1: Check the question type to determine whether you need the main idea or specific factual verification.', 'Step 2: Underline contrasting keywords and distinctive predicates in the four multiple-choice answer options.', 'Step 3: Scan the passage purposefully, paying special attention to concluding sentences and logical connectors.', 'Official guidelines: Review exam administration policies, registration dates, and test center rules on the official TOPIK website (topik.go.kr).'] },
      { t: 'gram', id: '49-2', note: 'Watch for this contrast connector to quickly spot opposing viewpoints in complex reading passages' },
      { t: 'h', text: 'Track transition words to identify main arguments instantly' },
      { t: 'p', text: 'In intermediate and advanced TOPIK reading passages, Korean writers rarely state their main thesis in the opening sentence. Instead, passages frequently open with a widely accepted background fact or common societal misconception, introduce a pivot word, and then present the author\'s true argument.' },
      { t: 'p', text: 'Connective markers act as navigational road signs. Words like 「그러나」, 「하지만」, 「반면에」, and 「-(으)나」 indicate that the previous claim is being qualified or overturned. Connectives like 「따라서」, 「그러므로」, and 「결국」 signal that the summary conclusion is arriving. In questions asking for the central idea (「중심 생각」), the correct answer choice almost always paraphrases the sentence immediately following these pivot markers.' },
      { t: 'ex', ko: '과거에는 경제 성장이 최우선이었으나, 최근에는 삶의 질을 중시하는 사회적 분위기가 확산되고 있다.', en: 'While economic growth was the top priority in the past, a social atmosphere emphasizing quality of life has recently been spreading. (Our own practice example, not from a past exam)' },
      { t: 'gram', id: '31-2', note: 'Literary contrast connector commonly employed in formal journalistic and expository reading texts' },
      { t: 'h', text: 'Manage your pacing with a strict checkpoint strategy' },
      { t: 'p', text: 'Without deliberate pacing checkpoints, it is easy to spend five minutes agonizing over a single question early in the exam, leaving insufficient time for questions you could have answered easily later on. Because earlier questions are generally shorter and less complex, you need to bank time during the first half of the test to spend on multi-paragraph passages toward the end.' },
      { t: 'p', text: 'Set mental milestones throughout your test session. If you find yourself re-reading a paragraph a third time without understanding the logic, eliminate obviously incorrect options, select your best guess, mark the question number, and move forward immediately. A difficult question is worth no more points than an accessible one that you run out of time to read. Keep your momentum steady across all question blocks.' },
      { t: 'link', href: '/en/topik-reading/', title: 'Interactive TOPIK Reading Drills', note: 'Train your reading pace and practice scanning strategies with realistic passages' },
      { t: 'h', text: 'Skip and return rather than getting trapped by vocabulary' },
      { t: 'p', text: 'Encountering unknown words during the reading exam is completely normal, even for advanced test takers. The test designers intentionally include low-frequency specialized terms to evaluate whether candidates can deduce meaning from surrounding context. If you freeze every time you see an unfamiliar word, your reading speed drops sharply.' },
      { t: 'p', text: 'When an unknown word appears, do not stop. Look at the accompanying particle, check whether it is followed by a positive or negative predicate, and examine whether it is contrasted with a familiar concept. In most cases, understanding the exact dictionary definition is unnecessary to answer the comprehension question accurately. Trust your contextual inference and keep reading.' },
      { t: 'gram', id: '49-3', note: 'Look for this concession marker to detect unexpected outcomes or counter-intuitive findings' },
      { t: 'h', text: 'Should I read the entire passage or just skim for keywords?' },
      { t: 'p', text: 'The ideal technique is a hybrid approach. For questions asking you to verify specific facts, scanning directly for corresponding keywords in the text is fast and effective. However, for questions asking for the main topic or the author\'s underlying attitude, skimming solely for isolated keywords often leads to trap answers. Read the first sentence, the transition markers, and the concluding sentence carefully, while skimming supporting examples.' },
      { t: 'h', text: 'How do I stop translating Korean back into English in my head?' },
      { t: 'p', text: 'Mental translation occurs when you process sentences word by word rather than in grammatical chunks. To break this habit, practice reading Korean texts slightly faster than your comfortable speed using a finger or pointer to keep your eyes moving forward. Training with chunked phrases like noun-particle pairs and verb-connector units helps your brain process Korean syntax directly without intermediate English translation.' },
      { t: 'h', text: 'What order should I tackle the questions in?' },
      { t: 'p', text: 'Most successful candidates solve questions in sequential order because the exam difficulty generally increases from beginning to end. However, if you are targeting a specific intermediate level such as Level 3 or Level 4, it can be advantageous to prioritize the question types you excel at and avoid getting stalled by complex final passages. Practice different pacing sequences during full mock exams to identify what maximizes your total score.' },
      { t: 'link', href: '/topik2-words/', title: 'TOPIK II Intermediate Vocabulary', note: 'Strengthen your vocabulary recognition so you encounter fewer unfamiliar words during reading' },
    ],
  },
  {
    id: 'topik-listening-tips-english',
    lang: 'en',
    title: 'TOPIK Listening Tips: What to Do While You Hear the Audio',
    date: '2026-10-11',
    updated: '2026-10-11',
    tags: ['English', 'TOPIK'],
    excerpt: 'Master the TOPIK listening test by taking control of the silence between audio tracks. Learn how to preview answer choices, identify speaker intent, and take concise notes under exam conditions.',
    blocks: [
      { t: 'p', text: 'Scoring well on the TOPIK listening test depends on what your eyes and pencil do while your ears process the Korean audio. If you wait until the recording finishes before reading the multiple-choice options, you will always lag behind the audio pace and make rushed guesses. The most effective listening strategy is proactive previewing: reading the answer options during the preceding pause, identifying the setting and speaker relationship early, and committing your answer before the next audio prompt begins.' },
      { t: 'h', text: 'Preview the answer choices during the preliminary silence' },
      { t: 'p', text: 'Every question in the TOPIK listening test includes brief intervals of silence between questions, along with introductory spoken instructions at the start of each section. Untrained test takers sit passively during these pauses waiting for the audio to begin. High-scoring candidates treat every second of silence as an invaluable opportunity to read ahead and anticipate content.' },
      { t: 'p', text: 'When you preview the four answer choices in advance, you can predict what the audio will be about before hearing a single syllable. For example, if all four answer choices mention a library, borrowing books, or overdue return fees, you already know the setting and likely vocabulary. This mental preparation eliminates surprise and allows you to listen for specific confirming details rather than trying to decipher the entire conversational context from scratch.' },
      { t: 'list', ordered: false, items: ['Step 1: Use the pause after answering the previous question to scan the four options for the upcoming item immediately.', 'Step 2: Underline distinctive keywords—such as locations, actions, or speaker roles—in each answer choice.', 'Step 3: Listen attentively to the opening sentence of the audio to confirm the conversational context.', 'Official schedule: Always verify testing dates and listening room guidelines on the official TOPIK website (topik.go.kr).'] },
      { t: 'gram', id: '48-1', note: 'Common visual appraisal marker frequently tested in situational listening questions' },
      { t: 'h', text: 'Identify intent, setting, and speaker relationships early' },
      { t: 'p', text: 'Most short dialogue questions test your ability to infer social relationships, emotional attitudes, or immediate subsequent actions. Korean speech styles provide immediate clues about who is speaking. Listen carefully to the speech levels and honorific markers exchanged between speakers right from the initial greeting.' },
      { t: 'p', text: 'If a speaker uses formal deferential style 「-(스)ㅂ니다」 alongside honorific suffixes like 「-(으)시-」, they are likely interacting with a customer, senior colleague, or public client. If they use polite informal style 「-아요/어요」 with casual terms of address, they are likely friends or workplace peers. Recognizing these social dynamics in the opening exchange immediately clarifies the conversational context and narrows the plausible answers.' },
      { t: 'dlg', lines: ['A: 손님, 주문하신 따뜻한 아메리카노 나왔습니다.', 'B: 감사합니다. 혹시 빨대는 어디에 있나요?'] },
      { t: 'p', text: 'In the brief dialogue above (our own practice example, not from a past exam), the words 「손님」 and 「주문하신」 instantly identify the setting as a coffee shop and the speakers as barista and customer.' },
      { t: 'gram', id: '34-1', note: 'Simultaneous action marker frequently used when narrating concurrent events in listening tracks' },
      { t: 'h', text: 'How to take notes without losing the thread of the recording' },
      { t: 'p', text: 'A frequent mistake among examinees is attempting to transcribe entire spoken sentences during the recording. Writing long phrases occupies your working memory and breaks your concentration, causing you to miss the subsequent sentence while your pencil is still moving.' },
      { t: 'p', text: 'If you take notes, write only single symbols or abbreviations on your test paper. Use arrows for sequences (A → B), plus or minus signs for positive or negative outcomes, and question marks for uncertainty. Often, rather than writing separate notes, the most efficient method is marking directly on the answer options: place a small checkmark next to statements you hear confirmed and cross out options that contradict the audio. By reacting directly to the choices, you save time and keep your eyes anchored on the question.' },
      { t: 'link', href: '/en/topik-listening/', title: 'Interactive Listening Drills', note: 'Test your note-taking efficiency with browser-based Korean listening exercises' },
      { t: 'h', text: 'Handling single-play versus double-play audio questions' },
      { t: 'p', text: 'In the TOPIK listening paper, questions are divided between items where the recording plays only once and longer passages where the recording plays twice. Your strategy must adjust according to the playback structure.' },
      { t: 'p', text: 'On single-play questions, you must lock in your answer immediately as the audio finishes and proceed straight to previewing the next item. On double-play questions, use the first playback to understand the overall narrative and answer the first question (typically the main topic), and use the second playback to verify specific factual details for the second question.' },
      { t: 'gram', id: '48-7', note: 'Notice this expression of possibility when speakers convey subtle doubt or qualified opinions' },
      { t: 'h', text: 'What should I do if I miss the first sentence of an audio track?' },
      { t: 'p', text: 'If your attention lapses and you miss the opening line, do not panic and do not keep wondering what you missed. Focus your full attention on the remaining dialogue. Korean conversations frequently summarize the core point or make a concluding request near the end of the exchange. If you remain uncertain when the recording ends, make an educated guess and turn immediately to the next question so you do not sacrifice subsequent items.' },
      { t: 'h', text: 'Should I take notes in English or Korean while listening?' },
      { t: 'p', text: 'Take notes in whichever language requires the least cognitive effort for you, or better yet, use symbols and abbreviations. If writing an English word requires you to translate in your head, write the Korean syllables or shorthand symbols instead. The goal is to record key facts like times, numbers, or decisions with minimal disruption to your listening.' },
      { t: 'h', text: 'How can I improve my listening speed when native speakers sound too fast?' },
      { t: 'p', text: 'When Korean sounds excessively fast, the problem is rarely speaking rate—it is unfamiliarity with sound change rules such as nasalization, batchim liaison, and tensification. Practice shadowing authentic audio while reading transcripts to align your auditory perception with correct Korean pronunciation. As your brain learns to anticipate sound changes naturally, spoken Korean will perceptually slow down.' },
      { t: 'link', href: '/topik-vocabulary-list/', title: 'TOPIK Vocabulary Master List', note: 'Reinforce common listening terms across beginner and intermediate levels' },
    ],
  },
  /* 주간 정리 — tools/blog-weekly.mjs 가 만든 초안. 운영자 한마디를 채워 머지함(2026-10-07) */
  {
    "id": "weekly-korean-2026-10-05",
    "title": "이번 주 한국어 정리 — 낱말 40개 · 문법 4개 · TOPIK 4문제 (9월 29일~10월 5일)",
    "date": "2026-10-05",
    "updated": "2026-10-05",
    "tags": [
      "초급",
      "문법",
      "TOPIK"
    ],
    "excerpt": "9월 29일~10월 5일 치즈감자 인스타그램에 올린 주제별 낱말 40개, 문법 4개, TOPIK 연습 4문제(기출 아님)를 예문 · 정답과 함께 한 편에 모았습니다.",
    "body": "<p>치즈감자 인스타그램(@cheese_p_otato)에 9월 29일부터 10월 5일까지 올린 낱말 40개 · 문법 4개 · TOPIK 연습 4문제를 한곳에 모았습니다. 한 주를 마무리하며 소리 내어 한 번씩 읽어 보세요.</p><p class=\"op-note\">이번 주에는 식당 · 외모 · 나이 낱말이 많았어요. 낱말마다 예문을 소리 내어 한 번씩 읽고, 문제 3번(에 · 에서)은 꼭 다시 풀어 보세요. 다음 주에도 같이 공부해요!</p><h2>이번 주 낱말</h2><h3>관계 · 호칭 · Relationships &amp; titles</h3><ul><li><b><a href=\"/dictionary/%EC%9D%B4%EB%A6%84.html\">이름</a></b> — name<br>공책 맨 앞장에 제 이름을 예쁘게 썼어요. <small>(I wrote my name neatly on the front page of the notebook.)</small></li><li><b><a href=\"/dictionary/%EB%B6%84.html\">분</a></b> — person (hon)<br>저기 계신 분이 우리 한국어 선생님이세요. <small>(The person standing over there is our Korean teacher.)</small></li><li><b><a href=\"/dictionary/%EC%95%84%EC%A3%BC%EB%A8%B8%EB%8B%88.html\">아주머니</a></b> — middle-aged woman<br>식당 아주머니가 아주 친절해요. <small>(The restaurant auntie is very kind.)</small></li><li><b><a href=\"/dictionary/%EC%82%AC%EB%9E%8C.html\">사람</a></b> — person<br>공원에 산책하는 사람이 아주 많아요. <small>(There are very many people walking in the park.)</small></li><li><b><a href=\"/dictionary/%EC%84%B1.html\">성</a></b> — family name / surname<br>그분의 성은 김 씨입니다. <small>(His family name is Kim.)</small></li></ul><h3>재료 · 과일 · 채소 · Ingredients, fruit &amp; vegetables</h3><ul><li><b><a href=\"/dictionary/%EB%AC%B4.html\">무</a></b> — radish<br>소고기 국에 얇게 썬 무를 넣어요. <small>(I put thinly sliced radish into the beef soup.)</small></li><li><b><a href=\"/dictionary/%EA%B3%BC%EC%9D%BC.html\">과일</a></b> — fruit<br>아침마다 신선한 사과와 과일을 먹어요. <small>(I eat fresh apples and fruit every morning.)</small></li><li><b><a href=\"/dictionary/%EC%8C%80.html\">쌀</a></b> — rice (uncooked)<br>밥을 지으려고 쌀을 깨끗이 씻어요. <small>(I wash uncooked rice cleanly to cook rice.)</small></li><li><b><a href=\"/dictionary/%EC%98%A4%EC%9D%B4.html\">오이</a></b> — cucumber<br>오이를 얇게 썰어요. <small>(I slice the cucumber thinly.)</small></li><li><b><a href=\"/dictionary/%EC%B1%84%EC%86%8C.html\">채소</a></b> — vegetable<br>시장에서 오이와 채소를 샀어요. <small>(I bought cucumbers and vegetables at the market.)</small></li></ul><h3>외모 · Appearance</h3><ul><li><b><a href=\"/dictionary/%EB%82%A0%EC%94%AC%ED%95%98%EB%8B%A4.html\">날씬하다</a></b> — slim / slender<br>꾸준히 운동해서 몸이 날씬해요. <small>(I exercise steadily so my body is slim.)</small></li><li><b><a href=\"/dictionary/%EB%9A%B1%EB%9A%B1%ED%95%98%EB%8B%A4.html\">뚱뚱하다</a></b> — fat<br>많이 먹으면 몸이 뚱뚱해져요. <small>(If you eat a lot, your body gets fat.)</small></li><li><b><a href=\"/dictionary/%EC%9E%98%EC%83%9D%EA%B8%B0%EB%8B%A4.html\">잘생기다</a></b> — handsome, good-looking<br>얼굴이 참 잘생겼어요. <small>(His face is very handsome.)</small></li><li><b><a href=\"/dictionary/%EC%98%88%EC%81%98%EB%8B%A4.html\">예쁘다</a></b> — pretty<br>봄이 오자 화단에 핀 꽃들이 참 예뻐요. <small>(As spring comes, the flowers blooming in the flowerbed are very pretty.)</small></li><li><b><a href=\"/dictionary/%EB%AA%BB%EC%83%9D%EA%B8%B0%EB%8B%A4.html\">못생기다</a></b> — ugly<br>못생긴 인형이지만 귀여워요. <small>(It is an ugly doll, but it is cute.)</small></li></ul><h3>나이 · 일생 · Age &amp; life events</h3><ul><li><b><a href=\"/dictionary/%ED%83%9C%EC%96%B4%EB%82%98%EB%8B%A4.html\">태어나다</a></b> — to be born<br>귀여운 조카가 어제 태어났어요. <small>(A cute nephew was born yesterday.)</small></li><li><b><a href=\"/dictionary/%EB%8A%99%EB%8B%A4.html\">늙다</a></b> — to grow old / age<br>나이가 들어도 마음은 늙지 않아요. <small>(Even as age increases, the heart does not age.)</small></li><li><b><a href=\"/dictionary/%EC%97%B0%EC%84%B8.html\">연세</a></b> — age (honorific)<br>연세가 어떻게 되세요? <small>(How old are you?)</small></li><li><b><a href=\"/dictionary/%EC%96%B4%EB%A5%B8.html\">어른</a></b> — adult / elder<br>어른을 보면 먼저 인사해요. <small>(When I see an elder, I greet first.)</small></li><li><b><a href=\"/dictionary/%EC%A0%8A%EB%8B%A4.html\">젊다</a></b> — young<br>마음이 늘 젊어요. <small>(Her heart is always young.)</small></li></ul><h3>식당 · 주문 · Restaurants &amp; ordering</h3><ul><li><b><a href=\"/dictionary/%EB%A0%88%EC%8A%A4%ED%86%A0%EB%9E%91.html\">레스토랑</a></b> — restaurant<br>이 레스토랑은 스테이크가 유명해요. <small>(This restaurant is famous for steaks.)</small></li><li><b><a href=\"/dictionary/%EC%A4%91%EA%B5%AD%EC%A7%91.html\">중국집</a></b> — Chinese restaurant<br>단골 중국집에 갔어요. <small>(I went to my regular Chinese restaurant.)</small></li><li><b><a href=\"/dictionary/%EC%96%91%EC%8B%9D%EC%A7%91.html\">양식집</a></b> — Western restaurant<br>스파게티를 먹으러 양식집에 가요. <small>(I go to a Western restaurant to eat spaghetti.)</small></li><li><b><a href=\"/dictionary/%EC%9D%BC%EC%8B%9D%EC%A7%91.html\">일식집</a></b> — Japanese restaurant<br>근처 일식집에 갔어요. <small>(I went to a nearby Japanese restaurant.)</small></li><li><b><a href=\"/dictionary/%EC%8B%9D%EB%8B%B9.html\">식당</a></b> — restaurant<br>점심에 친구와 식당에 가요. <small>(I go to a restaurant with a friend for lunch.)</small></li></ul><h3>인터넷 · 기기 · Internet &amp; devices</h3><ul><li><b><a href=\"/dictionary/%EC%95%B1.html\">앱</a></b> — app<br>배달 앱으로 저녁을 주문해요. <small>(I order dinner with a delivery app.)</small></li><li><b><a href=\"/dictionary/%ED%9C%B4%EB%8C%80%ED%8F%B0.html\">휴대폰</a></b> — cell phone<br>휴대폰으로 친구와 통화해요. <small>(I talk with a friend on the cell phone.)</small></li><li><b><a href=\"/dictionary/%EC%97%B0%EA%B2%B0.html\">연결</a></b> — connection<br>인터넷 연결이 갑자기 끊겼어요. <small>(The internet connection suddenly cut off.)</small></li><li><b><a href=\"/dictionary/%EC%A0%84%ED%99%94%EA%B8%B0.html\">전화기</a></b> — telephone<br>새 전화기를 샀어요. <small>(I bought a new telephone.)</small></li><li><b><a href=\"/dictionary/%ED%9C%B4%EB%8C%80%EC%A0%84%ED%99%94.html\">휴대전화</a></b> — mobile<br>휴대전화로 사진을 찍어요. <small>(I take photos with my mobile phone.)</small></li></ul><h3>취미 · Hobbies</h3><ul><li><b><a href=\"/dictionary/%EB%B0%94%EC%9D%B4%EC%98%AC%EB%A6%B0.html\">바이올린</a></b> — violin<br>어릴 때부터 바이올린을 연주해요. <small>(I have played the violin since childhood.)</small></li><li><b><a href=\"/dictionary/%ED%94%BC%EC%95%84%EB%85%B8.html\">피아노</a></b> — piano<br>매일 한 시간씩 피아노를 쳐요. <small>(I play the piano for an hour every day.)</small></li><li><b><a href=\"/dictionary/%EC%B6%A4.html\">춤</a></b> — dance / dancing<br>음악에 맞춰 신나게 춤을 춰요. <small>(I dance excitingly to the music.)</small></li><li><b><a href=\"/dictionary/%EC%95%85%EA%B8%B0.html\">악기</a></b> — musical instrument<br>피아노나 기타 같은 악기를 연주해요. <small>(I play musical instruments like the piano or guitar.)</small></li><li><b><a href=\"/dictionary/%EA%B8%B0%ED%83%80.html\">기타</a></b> — etc.<br>동아리에서 통기타를 배워요. <small>(I learn acoustic guitar in the club.)</small></li></ul><h3>수 · 단위 · Numbers &amp; units</h3><ul><li><b><a href=\"/dictionary/%EC%8B%AD.html\">십</a></b> — ten<br>한국어 시험을 시작하기 십 분 전에 교실에 도착해요. <small>(I arrive at the classroom ten minutes before the Korean exam starts.)</small></li><li><b><a href=\"/dictionary/%EB%84%B7%EC%A7%B8.html\">넷째</a></b> — fourth / 4th<br>넷째 주 토요일에 만나요. <small>(Let's meet on the fourth Saturday.)</small></li><li><b><a href=\"/dictionary/%EC%B9%A0%EC%8B%AD.html\">칠십</a></b> — seventy / 70<br>칠십 명의 학생이 참가했어요. <small>(Seventy students participated.)</small></li><li><b><a href=\"/dictionary/%EA%B5%AC%EC%8B%AD.html\">구십</a></b> — ninety / 90<br>책의 구십 쪽을 펴세요. <small>(Please open to page ninety of the book.)</small></li><li><b><a href=\"/dictionary/%EC%97%B4.html\">열</a></b> — ten<br>손가락 열 개를 다 펴 보세요. <small>(Please spread out all ten fingers.)</small></li></ul><h2>이번 주 문법</h2><h3><a href=\"/sentence/23-2.html\">N이/가 있다·없다</a></h3><p>무엇이 있는지 없는지 말할 때 씁니다. 「가지고 있다」는 뜻으로도 씁니다.</p><p>예) 시간이 있어요?</p><h3><a href=\"/sentence/47-5.html\">'르' 불규칙</a></h3><p>「르」로 끝나는 말에 「-아/어」가 붙으면 「ㄹㄹ」이 됩니다.</p><p>예) 저는 노래를 잘 몰라요.</p><h3><a href=\"/sentence/39-2.html\">V-(으)려면</a></h3><p>그렇게 하려고 한다면 이라는 뜻으로, 뒤에 필요한 일이 옵니다.</p><p>예) 표를 사려면 줄을 서야 해요.</p><h3><a href=\"/sentence/26-8.html\">N에서</a></h3><p>무엇을 하는 자리, 또는 시작하는 곳을 가리킵니다.</p><p>예) 도서관에서 공부해요.</p><h2>이번 주 TOPIK 연습 (기출 아님)</h2><p>사이트에서 직접 만든 연습 문제입니다. 실제 시험에 나온 문제가 아닙니다. 정답은 맨 아래에 있어요.</p><h3>문제 1</h3><blockquote>겨울에 집 앞에 눈이 많이 쌓였습니다. 빗자루로 집 앞 눈을 치웠습니다. 눈을 치운 후에는 사람이 다니기에 참 안전합니다.</blockquote><p><b>다음 글의 중심 생각으로 가장 알맞은 것을 고르십시오.</b></p><p>① 안전을 위해 집 앞 눈을 치우는 것이 좋습니다. · ② 겨울에는 항상 눈이 내립니다. · ③ 저는 빗자루를 새로 샀습니다. · ④ 집 앞길이 아주 미끄럽습니다.</p><h3>문제 2</h3><blockquote>비빔밥은 맛있습니다. 김치찌개도 아주 좋아합니다.</blockquote><p><b>무엇에 대한 이야기입니까?</b></p><p>① 식당 · ② 요리 · ③ 시장 · ④ 음식</p><h3>문제 3</h3><blockquote>지현 씨는 금요일마다 미술관(  ) 갑니다. 그림을 봅니다.</blockquote><p><b>(  )에 들어갈 말로 가장 알맞은 것을 고르십시오.</b></p><p>① 의 · ② 을 · ③ 에서 · ④ 에</p><h3>문제 4</h3><blockquote>아이들이 오후에 놀이터에 모입니다. 함께 미끄럼틀을 타고 공놀이도 합니다. 놀이터에서 친구들과 노는 것은 아주 즐겁습니다.</blockquote><p><b>다음 글의 중심 생각으로 가장 알맞은 것을 고르십시오.</b></p><p>① 아이들이 공놀이를 시작했습니다. · ② 놀이터에 미끄럼틀이 있습니다. · ③ 저는 오후에 운동을 합니다. · ④ 놀이터에서 친구들과 노는 것은 즐겁습니다.</p><h3>정답</h3><ul><li>문제 1: ① 안전을 위해 집 앞 눈을 치우는 것이 좋습니다. — 눈을 치운 후에 사람이 다니기 안전하다고 했습니다. 집 앞 눈을 치우자는 말입니다. 「저는 빗자루를 새로 샀습니다.」는 글에 없는 이야기입니다. <a href=\"/topik-reading/tr-178.html\">풀어 보기 →</a></li><li>문제 2: ④ 음식 — 비빔밥과 김치찌개를 말하고 있으니 「음식」 이야기입니다. 「식당」은 음식을 파는 곳인데 어디에서 먹는지는 나오지 않았습니다. <a href=\"/topik-reading/tr-004.html\">풀어 보기 →</a></li><li>문제 3: ④ 에 — 어디로 가는지 말할 때는 「에」를 씁니다. 「에서」는 무엇을 하는 곳에 붙는 말입니다. <a href=\"/topik-reading/tr-050.html\">풀어 보기 →</a></li><li>문제 4: ④ 놀이터에서 친구들과 노는 것은 즐겁습니다. — 놀이터에서 친구들과 노는 것이 아주 즐겁다고 했습니다. 「놀이터에 미끄럼틀이 있습니다.」는 글에 나온 사실이지만 무엇이 있는지일 뿐 하고 싶은 말이 아닙니다. <a href=\"/topik-reading/tr-176.html\">풀어 보기 →</a></li></ul><p>더 많은 낱말 · 문법 · TOPIK 연습은 <a href=\"/#learn\">배우기</a>에서 무료로 할 수 있어요. 매일 새 게시물은 인스타그램 @cheese_p_otato 에 올라옵니다.</p>"
  },
  {
    id: 'textbook-vs-real-korean-english',
    lang: 'en',
    title: 'Textbook Korean vs Real Korean: 20 Phrases That Reveal How Natives Actually Speak',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Bridge the gap between sterile textbook grammar and living Seoul street Korean. Explore 20 side-by-side phrase comparisons, dialogue breakdowns, and links to our complete Real Korean guide.',
    blocks: [
      { t: 'p', text: 'You spent hundreds of hours memorizing vocabulary lists, drilling verb conjugations, and repeating audio dialogues from your introductory Korean textbooks. You arrive in Seoul feeling fully prepared to converse. But as soon as you step into a lively cafe in Hongdae or join colleagues for dinner in Gangnam, a disorienting reality hits: *Nobody speaks like the people in Chapter 1.*' },
      { t: 'p', text: 'Standard language textbooks teach formal, grammatically pristine Korean designed for academic exams, diplomatic speeches, and newspaper editorials. Living spoken Korean, however, is dynamic, highly contextual, rhythm-driven, and loaded with affectionate softeners, conversational contractions, and emotional reactions. Speaking textbook Korean in casual social settings makes you sound like a 1970s news anchor or a visiting robot.' },
      { t: 'p', text: 'This guide serves as the ultimate master gateway to our **Real Korean** series. Below are 20 essential phrases where textbook Korean clashes directly with authentic daily speech.' },
      { t: 'h', text: '20 Textbook vs Real Korean phrases side by side' },
      { t: 'ex', ko: '안녕하십니까? 처음 뵙겠습니다. 만나서 반갑습니다.', en: '1. Textbook greeting: Hello. I see you for the first time. It is a pleasure to make your acquaintance. (Extremely stiff for daily life)' },
      { t: 'ex', ko: '안녕하세요! 반갑습니다~', en: '1. Real Korean greeting: Hello! Great to meet you~ (Warm, polite, and universally natural)' },
      { t: 'ex', ko: '어떻게 지내십니까?', en: '2. Textbook check-in: In what manner are you faring? (Nobody under 70 asks this aloud)' },
      { t: 'ex', ko: '잘 지내셨어요? / 요즘 어떻게 지내요?', en: '2. Real Korean check-in: Have you been doing well? / How have things been lately?' },
      { t: 'ex', ko: '당신의 성함이 무엇입니까?', en: '3. Textbook name query: What is your honorable name? (Sounds like police interrogation)' },
      { t: 'ex', ko: '이름이 어떻게 되세요? / 어떻게 불러드리면 될까요?', en: '3. Real Korean name query: What is your name? / How should I address you?' },
      { t: 'ex', ko: '예, 그렇습니다.', en: '4. Textbook affirmation: Yes, that is precisely so. (Military formal style)' },
      { t: 'ex', ko: '네! / 넵! / 맞아요~', en: '4. Real Korean affirmation: Yes! / Yep! / That\'s right~' },
      { t: 'ex', ko: '아니요, 그렇지 않습니다.', en: '5. Textbook negation: No, that is not the case. (Harsh and blunt)' },
      { t: 'ex', ko: '아… 조금 아닌 것 같아요 / 힘들 것 같아요.', en: '5. Real Korean negation: Ah… I don\'t think so / I think it might be tough.' },
      { t: 'ex', ko: '대단히 감사합니다.', en: '6. Textbook gratitude: I convey my tremendous appreciation. (Sounds like an awards speech)' },
      { t: 'ex', ko: '감사해요! / 너무 고마워요~', en: '6. Real Korean gratitude: Thank you! / Thanks so much~' },
      { t: 'ex', ko: '저의 잘못을 사과합니다.', en: '7. Textbook apology: I hereby apologize for my wrongdoing. (Historical court drama style)' },
      { t: 'ex', ko: '앗, 죄송합니다! / 앗, 미안미안!', en: '7. Real Korean apology: Oh, I\'m so sorry! / Oops, my bad, so sorry!' },
      { t: 'ex', ko: '이것을 저에게 주십시오.', en: '8. Textbook ordering: Bestow this item upon me. (Awkward imperative)' },
      { t: 'ex', ko: '이거 하나 주세요~ / 아이스 아메리카노 한 잔이요!', en: '8. Real Korean ordering: Could I get one of these, please~ / One iced Americano, please!' },
      { t: 'ex', ko: '식사가 참으로 맛있었습니다.', en: '9. Textbook meal praise: The meal was genuinely delicious.' },
      { t: 'ex', ko: '너무 잘 먹었습니다! / 진짜 맛있었어요!', en: '9. Real Korean meal praise: Thank you for the wonderful meal! / It was seriously delicious!' },
      { t: 'ex', ko: '안녕히 가십시오.', en: '10. Textbook farewell (to leaver): Go peacefully. (Very formal and stiff outside official counters)' },
      { t: 'ex', ko: '들어가세요~ / 조심히 가세요!', en: '10. Real Korean farewell (to leaver): Head inside safely~ / Get home safely!' },
      { t: 'ex', ko: '안녕히 계십시오.', en: '11. Textbook farewell (to stayer): Remain peacefully. (Sounds like leaving a formal ceremony)' },
      { t: 'ex', ko: '저 먼저 가볼게요! / 수고하세요~', en: '11. Real Korean farewell (to stayer): I will head out first! / Keep up the great work~' },
      { t: 'ex', ko: '저와 함께 영화를 관람하시겠습니까?', en: '12. Textbook outing offer: Would you like to view a cinematic motion picture with me?' },
      { t: 'ex', ko: '주말에 시간 되면 영화 보러 갈래? / 영화 보러 가실래요?', en: '12. Real Korean outing offer: If you have time this weekend, want to go catch a movie?' },
      { t: 'ex', ko: '함께 식사를 하러 이동합시다.', en: '13. Textbook meal invitation: Let us mobilize to consume food together.' },
      { t: 'ex', ko: '밥 먹으러 가자! / 점심 뭐 먹을까요?', en: '13. Real Korean meal invitation: Let\'s go grab food! / What should we eat for lunch?' },
      { t: 'ex', ko: '당신의 의견에 전적으로 동의합니다.', en: '14. Textbook agreement: I am in total concurrence with your assertion.' },
      { t: 'ex', ko: '그니까요! / 맞아맞아!', en: '14. Real Korean agreement: Exactly! Totally agree! / Right on, so true!' },
      { t: 'ex', ko: '그것은 정말로 경이롭고 놀라운 일입니다.', en: '15. Textbook reaction: That is indeed an extraordinary and wondrous phenomenon.' },
      { t: 'ex', ko: '헐 진짜 대박… / 와 대박이다!', en: '15. Real Korean reaction: Whoa, seriously insane… / Wow, that is epic!' },
      { t: 'ex', ko: '저의 발언을 명확히 이해하셨습니까?', en: '16. Textbook comprehension check: Have you clearly comprehended my oral remarks?' },
      { t: 'ex', ko: '무슨 말인지 알겠지? / 이해되셨나요?', en: '16. Real Korean comprehension check: You know what I mean, right? / Did that make sense?' },
      { t: 'ex', ko: '알겠습니다.', en: '17. Textbook message receipt: Understood.' },
      { t: 'ex', ko: '넵! 확인했습니다~ / ㅇㅋㅇㅋ!', en: '17. Real Korean message receipt: Got it! Checked~ / OK OK!' },
      { t: 'ex', ko: '신체적인 피로가 극에 달했습니다.', en: '18. Textbook exhaustion: My physiological fatigue has reached its absolute apex.' },
      { t: 'ex', ko: '아 오늘 진짜 털렸다… / 기절각이다.', en: '18. Real Korean exhaustion: Ah, my soul got completely drained today… / I am about to pass out.' },
      { t: 'ex', ko: '그 제안은 불필요합니다.', en: '19. Textbook declining assistance: That proposal is unnecessary.' },
      { t: 'ex', ko: '아녜요, 진짜 괜찮아요! 신경 써주셔서 감사해요.', en: '19. Real Korean declining assistance: Oh no, I\'m really totally fine! Thank you so much for caring.' },
      { t: 'ex', ko: '추후에 서신이나 연락을 취하도록 하겠습니다.', en: '20. Textbook parting statement: I shall endeavor to establish correspondence with you at a later juncture.' },
      { t: 'ex', ko: '밥 한번 먹자! 카톡할게~', en: '20. Real Korean parting statement: Let\'s grab a meal sometime! I\'ll Kakao you~' },
      { t: 'h', text: 'Cheese and Potato: The robotic Korean crisis' },
      { t: 'p', text: 'Watch Cheese (🧀) attempt to order coffee and greet Potato (🥔) using literal word-for-word textbook phrases memorized from a classroom primer.' },
      { t: 'dlg', lines: ['A: 치즈야! 주말 잘 보냈어? 오늘 날씨 진짜 좋다!', 'B: 안녕하십니까, 감자 씨. 저는 주말을 매우 유익하게 보냈습니다. 당신은 어떠하십니까?', 'A: 푸하하! 치즈야, 너 오늘 뉴스 앵커 오디션 보러 가?! 왜 이렇게 로봇처럼 말해! ㅋㅋㅋ', 'B: 헐, 교과서에 다 이렇게 적혀 있었는데… 틀린 문장이에요?', 'A: 문법은 맞지만 친구끼리는 너무 딱딱해! \'안녕! 주말 완전 잘 쉬었지~ 너는?\' 이렇게 자연스럽게 말해야지!'] },
      { t: 'p', text: 'Potato coaches Cheese through an everyday cafe conversation, transforming robotic textbook sentences into lively natural dialogue.' },
      { t: 'dlg', lines: ['A: 점원분한테 주문할 때도 \'커피를 저에게 주십시오\' 하지 말고 부드럽게 해봐!', 'B: 사장님, 안녕하세요! 아이스 아메리카노 한 잔이랑 바닐라 라떼 한 잔 부탁드려요~', 'A: 오 치즈야! 완전 자연스러웠어! 말끝에 물결(~) 느낌 나니까 엄청 친절하게 들리잖아!', 'B: 히히, 고마워! \'대단히 감사합니다\' 대신 \'고마워 감자야!\'라고 해야겠네!'] },
      { t: 'h', text: 'The complete Real Korean guide series' },
      { t: 'p', text: 'Mastering real spoken Korean requires looking beyond vocabulary lists into cultural psychology, social hierarchies, and digital etiquette. Dive deep into every specific topic with our in-depth guides:' },
      { t: 'p', text: '1. [Navigating Titles: 언니, 오빠, 누나, 형, 선배, and Why to Avoid 당신](/blog/korean-titles-unni-oppa-sunbae-english.html) — Stop using dictionary pronouns and learn how Koreans address one another without causing offense.' },
      { t: 'p', text: '2. [KakaoTalk Texting Etiquette: ㅋㅋ vs ㅎㅎ, ㅠㅠ, and the 5 Flavors of \'네\'](/blog/kakaotalk-korean-texting-english.html) — Unpack why a single period feels angry in text and how subtle consonant repetitions change emotional tone.' },
      { t: 'p', text: '3. [Korean Text Abbreviations & Slang: From ㄱㅅ to 헐](/blog/korean-texting-abbreviations-english.html) — Decode chat acronyms like ㅇㅋ, ㄹㅇ, ㅈㅅ, and learn when slang makes you sound trendy versus unpolished.' },
      { t: 'p', text: '4. [When to Use Banmal vs Jondaetmal: The Real Social Rules](/blog/when-to-use-banmal-vs-jondaetmal-english.html) — Navigate age, workplace hierarchies, and how to transition gracefully into casual speech without overstepping boundaries.' },
      { t: 'p', text: '5. [Why \'밥 한번 먹어요\' Is Almost Never a Meal Invitation](/blog/lets-eat-sometime-korean-english.html) — Uncover the social ritual of Korean parting phrases and how to distinguish warm social etiquette from genuine dinner plans.' },
      { t: 'p', text: '6. [The 4 Faces of \'괜찮아요\': From \'No Thanks\' to \'I\'m Fine\'](/blog/gwaenchanayo-meanings-english.html) — Master the ultimate Swiss Army knife of the Korean language across dining, shopping, and everyday favors.' },
      { t: 'p', text: '7. [How Koreans Actually React: The Magic of 진짜, 헐, 대박, and 그니까](/blog/korean-reactions-heol-daebak-english.html) — Learn active listening interjections that make native Korean speakers instantly love conversing with you.' },
      { t: 'p', text: '8. [How to Say No in Korean Without Saying 아니요](/blog/how-to-say-no-in-korean-english.html) — Protect relationships with the 4-step cushion formula and master the magic deflection of \'힘들 것 같아요\'.' },
      { t: 'p', text: '9. [The Korean Apology Spectrum: From 미안 to 송구합니다](/blog/korean-apologies-strength-english.html) — Avoid humiliating social blunders by knowing exactly which remorse tier matches your situation.' },
      { t: 'note', title: 'Careful', text: 'Textbook Korean is not \'wrong\'—it serves an indispensable purpose in official society! The formal grammar structures taught in standard textbooks are essential for official TOPIK II writing exams, university essays, legal contracts, television news broadcasts, and formal corporate presentations. If you write casual spoken Korean or text abbreviations like \'대박\' or \'넵\' on a TOPIK exam, your essay score will plummet. Always distinguish between spoken spoken connection with people and formal written accuracy for institutions.' },
      { t: 'gram', id: '27-3', note: 'Use this connective pattern to fluidly contrast textbook conventions with living spoken Korean without sounding awkward or rigid.' },
      { t: 'link', href: '/compare/', title: 'Korean Grammar Contrast & Comparison Guide', text: 'Deepen your understanding of nuanced Korean grammar pairs and conversational connectors.' },
    ],
  },
  {
    id: 'korean-apologies-strength-english',
    lang: 'en',
    title: 'The Korean Apology Spectrum: From \'미안\' to \'송구합니다\'',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Master the 5 levels of saying sorry in Korean. Learn when \'미안\' becomes an accidental insult, how to apologize on the subway versus at work, and why \'죄송합니다\' is your daily lifeline.',
    blocks: [
      { t: 'p', text: 'Imagine rushing to catch a transfer train at Seoul\'s packed Sindorim Station during Monday morning rush hour. As the crowd surges forward, your shoulder bumps firmly against a well-dressed gentleman in his late fifties. Remembering K-drama subtitles that translate \'sorry\' as \'mian\', you turn, offer a friendly smile, nod your head, and chirp: 「미안!」' },
      { t: 'p', text: 'The gentleman stops dead in his tracks. His eyes flare with genuine fury. He squares his shoulders and snaps: 「뭐? 미안?! 너 지금 몇 살이야?!」 (What? \'Mian\'?! How old are you right now?!). You stand frozen on the crowded platform in utter shock. You believed you apologized politely, but in reality, you just delivered a humiliating verbal slap to a stranger older than your father. Why? Because in the Korean language, an apology is never just an expression of remorse—it is a direct statement of social rank, hierarchy, and deference.' },
      { t: 'h', text: 'Textbook apologies versus real spoken Korean' },
      { t: 'ex', ko: '미안합니다.', en: 'Textbook: I am sorry. (Stiff and awkward in daily spoken Korean; feels cold and detached)' },
      { t: 'ex', ko: '앗, 죄송합니다! 다치신 데 없으세요?', en: 'Real Korean: Ah, I\'m so sorry! Are you hurt anywhere? (Immediate natural empathy and reflex)' },
      { t: 'ex', ko: '유감스럽게 생각합니다.', en: 'Textbook: I feel regretful about this matter. (Sounds like a diplomatic foreign ministry press release)' },
      { t: 'ex', ko: '어떡해, 진짜 미안해! 내가 커피 다시 사 올게!', en: 'Real Korean: Oh no, I\'m so sorry! Let me go buy you another coffee right now! (Action-oriented friend apology)' },
      { t: 'ex', ko: '저의 과오를 진심으로 사죄드립니다.', en: 'Textbook: I offer my sincere apologies for my grave errors. (Sounds like a historical drama royal decree)' },
      { t: 'ex', ko: '정말 죄송합니다. 제 실수 때문에 문제가 생겼습니다. 바로 수정하겠습니다.', en: 'Real Korean: I am truly sorry. A problem occurred due to my mistake. I will fix it immediately.' },
      { t: 'h', text: 'Cheese and Potato: The subway collision catastrophe' },
      { t: 'p', text: 'Watch what happens when Cheese (🧀) accidentally steps on someone\'s brand-new white sneakers on Seoul Subway Line 2, and Potato (🥔) has to rescue Cheese from social disaster.' },
      { t: 'dlg', lines: ['A: 치즈야! 방금 저 아저씨 발 밟고 뭐라고 한 거야?! 내가 잘못 들은 거지?!', 'B: 어? \'미안해요~\' 하면서 웃었는데? 미안하다고 사과했잖아!', 'A: 으악 치즈야! 모르는 어른한테 \'미안해요\'라니! 저 아저씨 얼굴 빨개진 거 안 보여?!', 'B: 헐, \'-요\' 붙였으니까 존댓말 아니야? 왜 화를 내셔?', 'A: 낯선 사람이나 어른한테는 무조건 \'죄송합니다\'여야 해! \'미안해요\'는 윗사람이 아랫사람한테 선심 쓰듯 사과할 때나 쓰는 거야!'] },
      { t: 'p', text: 'Later at their office, Potato makes an alarming formatting error on an executive presentation, and Cheese explains how professional Koreans handle workplace accountability.' },
      { t: 'dlg', lines: ['A: 치즈야, 나 어떡하지? 팀장님한테 드릴 보고서에 작년 매출 데이터를 넣어 버렸어 ㅜㅜ', 'B: 감자야, 당황하지 말고 즉시 팀장님 자리로 가서 사과드려! 절대 변명부터 하지 말고!', 'A: \'팀장님 죄송해요, 제가 야근 때문에 너무 피곤해서요\'라고 하면 될까?', 'B: 안 돼! \'죄송해요\' 대신 격식 있는 \'죄송합니다\'를 쓰고, 피곤하다는 핑계 대신 즉각적인 해결책을 말해야 해!', 'A: 알겠어! \'제 불찰로 확인이 미흡했습니다. 10분 내로 최신 수치로 교체해서 다시 보고드리겠습니다\'라고 할게!'] },
      { t: 'h', text: 'The 5 levels of the Korean apology spectrum' },
      { t: 'p', text: 'Understanding when and how to apologize in Korea requires knowing the five distinct tiers of remorse. Choosing the wrong level can transform a genuine apology into an insult, or make a minor daily mishap sound like an international crime.' },
      { t: 'p', text: '**Tier 1: 미안 (Mian) / 미안해 (Mianhae) — Intimate Banmal**' },
      { t: 'p', text: 'This is pure informal language. Use this exclusively with close friends of the same age or younger, your romantic partner, your own children, or younger siblings. If you utter this word to a boss, a mother-in-law, a taxi driver, or a passing stranger, you are stripping away their honor and treating them like a subordinate child.' },
      { t: 'p', text: '**Tier 2: 미안해요 (Mianhaeyo) — Polite Informal**' },
      { t: 'p', text: 'Foreign learners often assume the polite suffix **-요** makes any word universally safe. This is a dangerous misconception. While grammatical, **미안해요** still carries the root **미안** (未安, literally \'not feeling at ease\'). In modern Korean society, it carries a subtle top-down flavor. A manager might say it to an intern for assigning late tasks, or an older university student might say it to a freshman. Using it toward someone higher in social hierarchy sounds disrespectful and dismissive.' },
      { t: 'p', text: '**Tier 3: 죄송해요 (Joesonghaeyo) — Everyday Casual Polite**' },
      { t: 'p', text: 'This uses the root **죄송** (罪悚, literally \'my sin makes me tremble with fear\'). When softened with the informal **-해요** ending, it becomes the ubiquitous daily apology between peers, acquaintances, and casual social encounters. Use it when you arrive seven minutes late to meet a friend at a coffee shop, bump elbows at a bar, or forget to reply to a KakaoTalk message.' },
      { t: 'p', text: '**Tier 4: 죄송합니다 (Joesonghamnida) — The Universal Gold Standard**' },
      { t: 'p', text: 'If you memorize only one apology in the Korean language, make it **죄송합니다**. It is universally respectful, formal, and bulletproof. It is the mandatory choice whenever you interact with elders, superiors at work, professors, clients, customer service representatives, or any stranger on the street. Even if the incident is completely minor, defaulting to **죄송합니다** demonstrates superior manners and defuses potential conflict instantly.' },
      { t: 'p', text: '**Tier 5: 송구합니다 (Songguhamnida) / 면목이 없습니다 (Myeonmogi Eopseumnida) — Deep Humble Remorse**' },
      { t: 'p', text: 'Reserved for catastrophic mistakes, high-stakes business failures, or public crises. You will see corporate executives bowing before cameras uttering **송구스럽습니다** (\'I am filled with profound shame and trembling\'). At work, if your oversight costs the team an important contract, saying 「드릴 말씀이 없을 정도로 면목이 없습니다」 (\'I have no face to show you; I am deeply ashamed\') demonstrates profound gravity.' },
      { t: 'h', text: 'The Korean golden rule: Apologize with your hands and feet' },
      { t: 'p', text: 'In Korean culture, words alone are considered cheap without immediate, visible action. If you spill tea on someone\'s desk, do not stand still repeating \'I am sorry\'. Grab napkins immediately, drop to your knees if necessary, and clean the spill while apologizing. If you make a mistake on a work report, never list external excuses like heavy traffic or personal fatigue; clearly acknowledge the fault and present the corrected draft immediately.' },
      { t: 'note', title: 'Careful', text: 'Never say 「미안해요」 to your Korean boss, professors, clients, in-laws, or elders! Many language apps teach \'미안해요\' as standard polite Korean, but native adults consider it patronizing when directed upward. Always choose 「죄송합니다」 in any upward or unfamiliar social setting. Additionally, never combine an apology with aggressive self-defense: saying 「죄송한데요, 제 탓은 아니잖아요」 (\'I\'m sorry, but it\'s not my fault, is it?\') will immediately escalate a minor misunderstanding into a major emotional conflict.' },
      { t: 'gram', id: '32-3', note: 'When apologizing, use this pattern to clearly explain the underlying cause or take personal ownership of the situation without sounding defensive.' },
      { t: 'link', href: '/blog/when-to-use-banmal-english.html', title: 'When to Use Banmal: The Polite vs Casual Dilemma', text: 'Understand the delicate social boundary between polite honorifics and informal casual speech in Korean society.' },
    ],
  },
  {
    id: 'how-to-say-no-in-korean-english',
    lang: 'en',
    title: 'How to Say No in Korean Without Actually Saying \'아니요\'',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Learn the art of soft refusal in Korea. Discover why blunt \'no\' (아니요) shocks Koreans, master the 4-step cushion formula, non-verbal cues, and why \'힘들 것 같아요\' is your ultimate social shield.',
    blocks: [
      { t: 'p', text: 'It is 5:30 PM on a Thursday at your Seoul office. A friendly coworker stops by your desk, smiles warmly, and asks: 「치즈 씨, 오늘 퇴근하고 시원하게 맥주 한잔하러 갈까요?」 You are exhausted, your laundry is piling up, and you simply want to go home to relax. Remembering Chapter 3 of your beginner textbook, you look them straight in the eye and say: 「아니요. 저는 가고 싶지 않습니다.」' },
      { t: 'p', text: 'Your coworker blinks in stunned disbelief. They freeze, bow awkwardly, stammer an apology, and scurry away looking deeply hurt. You sit at your desk wondering: *What just happened? I was completely honest, polite, and used the formal -습니다 ending!* In South Korea, however, a flat, direct \'No\' (**아니요**) feels less like a simple scheduling conflict and more like a physical door slammed directly in someone\'s face.' },
      { t: 'h', text: 'Textbook honesty versus real Korean soft refusals' },
      { t: 'ex', ko: '아니요. 저는 가지 않겠습니다.', en: 'Textbook: No. I will not go. (Feels harsh, icy, and confrontational to native speakers)' },
      { t: 'ex', ko: '아, 오늘 선약이 있어서 좀 어려울 것 같아요 ㅠㅠ', en: 'Real Korean: Ah, I have a prior commitment today, so it might be a bit difficult ㅠㅠ (Warm, standard polite decline)' },
      { t: 'ex', ko: '그 제안을 거절하겠습니다.', en: 'Textbook: I hereby reject that proposal. (Sounds like a corporate lawsuit or legal deposition)' },
      { t: 'ex', ko: '제안해 주셔서 감사한데, 이번엔 힘들 것 같아요.', en: 'Real Korean: Thank you so much for the offer, but I think it will be tough this time.' },
      { t: 'ex', ko: '당신의 의견은 틀렸습니다.', en: 'Textbook: Your opinion is erroneous and incorrect.' },
      { t: 'ex', ko: '오, 그렇게 볼 수도 있겠네요! 다만…', en: 'Real Korean: Oh, that makes sense too! However… (Validating the person before expressing difference)' },
      { t: 'h', text: 'Cheese and Potato: The hiking invitation shock' },
      { t: 'p', text: 'Watch what happens when Potato (🥔) invites Cheese (🧀) for an early Saturday mountain hike, and Cheese responds with unfiltered textbook honesty.' },
      { t: 'dlg', lines: ['A: 치즈야! 이번 주 토요일에 날씨 좋은데 북한산 등산 갈래? 같이 가자!', 'B: 아니요. 저는 등산을 싫어합니다. 가지 않겠습니다.', 'A: 으악 치즈야! 심장에 칼 맞은 것 같잖아! 그렇게 단칼에 자르면 어떡해?! ㅋㅋㅋ', 'B: 어? 등산 싫어하는 건 사실인데, 솔직하게 말하는 게 예의 아니에요?', 'A: 한국에서는 그렇게 직설적으로 거절하면 \'너랑 놀기 싫다\'로 들려! 부드러운 쿠션어를 써야지!'] },
      { t: 'p', text: 'Potato teaches Cheese the 4-step Korean cushion method. Notice how smooth, pleasant, and relationship-affirming the refusal becomes when Cheese applies it.' },
      { t: 'dlg', lines: ['A: 치즈야, 오늘 퇴근하고 삼겹살에 소주 한잔할래?', 'B: 아 진짜 가고 싶은데… 오늘 집에 일이 있어서 조금 힘들 것 같아 ㅜㅜ 불러줘서 고마워!', 'A: 아 진짜? 아쉽다! 집에 무슨 일 있어? 다음엔 꼭 같이 가자!', 'B: 응응! 다음엔 내가 먼저 연락할게 ㅎㅎ 재미있게 놀아!'] },
      { t: 'h', text: 'The Korean cushion method: The 4-step rejection formula' },
      { t: 'p', text: 'In South Korea\'s high-context culture, preserving the other person\'s social face (**체면**, che-myeon) and relational warmth (**정**, jeong) is infinitely more important than blunt efficiency. When you decline an invitation, you are not just managing your calendar; you are actively reassuring the other person that you appreciate your connection.' },
      { t: 'p', text: 'Native Korean speakers master this interpersonal dance through a four-part psychological rhythm that softens every rejection into a warm social encounter:' },
      { t: 'p', text: '**Step 1: The Positive Hook**: Always begin with appreciation or shared desire: 「진짜 가고 싶은데…」 (\'I really want to go, but…\') or 「불러주셔서 너무 감사한데…」 (\'Thank you so much for asking me…\'). This immediately validates their goodwill and proves you are not rejecting them as a person.' },
      { t: 'p', text: '**Step 2: The Gentle Buffer**: Provide a vague, socially unimpeachable reason: 「선약이 있어서」 (\'I have a prior commitment\'), 「집에 일이 있어서」 (\'I have family matters to attend to\'), or 「몸 상태가 조금 안 좋아서」 (\'I am feeling a bit under the weather\').' },
      { t: 'p', text: '**Step 3: The Magic Softener**: Never say \'I can\'t\' (못 가요) or \'I won\'t\' (안 가요). Both sound stubborn or final. Instead, frame the refusal as a tentative, reluctant probability: **조금 힘들 것 같아요** (\'I think it might be a bit difficult\') or **어려울 것 같아요** (\'It seems somewhat difficult\').' },
      { t: 'p', text: '**Step 4: The Future Bridge**: Close with an optimistic forward-looking promise: 「다음에는 꼭 같이 가요!」 (\'Let\'s definitely go together next time!\') or 「재미있게 다녀오세요!」 (\'Have a fantastic time!\').' },
      { t: 'h', text: 'The magic shield of \'선약\' (Prior commitment)' },
      { t: 'p', text: 'If you need an airtight reason to decline an invitation without invasive follow-up questions, the single best word in the Korean language is **선약** (seonyak). It literally combines \'first / prior\' (선, 先) and \'promise / appointment\' (약, 約).' },
      { t: 'p', text: 'In Korean social etiquette, questioning someone\'s 선약 is considered extremely poor manners. Whether your prior commitment is an important family anniversary or simply lying in bed in your favorite sweatpants watching K-dramas, saying 「제가 그날은 선약이 있어서요」 is accepted instantly with polite, respectful understanding.' },
      { t: 'h', text: 'Non-verbal cues: Sounding reluctant before you speak' },
      { t: 'p', text: 'In Western conversations, answering promptly is often viewed as decisive and honest. In Korea, answering an invitation with an immediate \'No\' feels callous. Native speakers prepare the listener emotionally through subtle physical and vocal cues before uttering a single negative syllable.' },
      { t: 'p', text: 'First, use conversational hesitations: stretching out 「아…」 (ah…), 「그게…」 (well… that is…), or 「음…」 (eum…). Second, you will frequently witness native Koreans tilting their head slightly to one side while drawing air in sharply through their teeth with a soft hissing sound (「쓰읍…」). This involuntary reflex signals: *\'I desperately want to say yes, but painful external circumstances beyond my control prevent me.\'* When the listener sees this cue, they often relieve your pressure immediately by saying: 「아, 바쁘시면 괜찮아요!」 (\'Ah, no problem at all if you are busy!\').' },
      { t: 'h', text: 'Workplace refusals: The art of \'곤란합니다\' and professional deflection' },
      { t: 'p', text: 'In corporate offices and professional client negotiations, declining unreasonable requests requires elevated cushioning. Saying 「안 됩니다」 (\'That is impossible / prohibited\') sounds confrontational and aggressive.' },
      { t: 'p', text: 'Instead, Korean business professionals rely on two indispensable expressions: **지금 일정상으로는 조금 곤란할 것 같습니다** (\'Given our current schedule, that might be somewhat problematic\') and **내부적으로 검토해 보았으나 이번에는 진행이 다소 어려울 것 같습니다** (\'We conducted an internal review, but proceeding appears rather difficult at this time\'). This phrasing signals thorough deliberation and respect rather than flat dismissal.' },
      { t: 'note', title: 'Careful', text: 'When a Korean friend or colleague tells you 「조금 힘들 것 같아요」 (I think it might be a bit difficult), do NOT treat it as a logistical puzzle to solve! Western learners often mistakenly reply: \'Why is it difficult? Can I help you reschedule? What if we push it back to 8:30 PM?\' In Korean culture, \'힘들 것 같아요\' is the universally understood, polite equivalent of \'No\'. Probing further or trying to remove their obstacle corners them, causes embarrassment, and transforms courteous cushioning into intense social anxiety. Simply smile and reply: 「아, 네! 다음에 시간 되실 때 꼭 편하게 봬요~」.' },
      { t: 'gram', id: '40-4', note: 'Notice how using this conjectural ending softens personal statements, transforming harsh refusals into gentle, considerate possibilities.' },
      { t: 'link', href: '/course/grammar-core.html', title: 'Core Grammar & Conversational Softeners', text: 'Learn how to modulate politeness levels, soften assertions, and express indirect nuances in Korean.' },
    ],
  },
  {
    id: 'korean-reactions-heol-daebak-english',
    lang: 'en',
    title: 'Korean Reaction Words: Master 헐, 대박, 그니까, and Active Listening',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Master the art of Korean 맞장구 (reaction words). Discover why silence kills Korean conversations, how to use 헐 and 대박 naturally, and the secret power of 그니까.',
    blocks: [
      { t: 'p', text: 'Imagine sitting across from a Korean friend at a cozy cafe. They lean forward excitedly to tell a dramatic story: they dropped their wallet in a taxi, tracked the vehicle across Gangnam on a rainy night, and recovered it just as the driver was heading home. Throughout the story, you listen with classic Western politeness—holding steady eye contact, waiting patiently, and staying completely silent until they finish speaking.' },
      { t: 'p', text: 'When they reach the climax, they suddenly stop. Looking deflated and uneasy, they ask: 「치즈야… 내 이야기 재미없어? 왜 아무 반응이 없어?」 (Cheese, is my story boring? Why aren\'t you reacting?). In Korean social dynamics, silent listening is not perceived as polite attentiveness; it is interpreted as cold disinterest. In Korean conversation, active vocal reactions (**맞장구**) are the essential oxygen that keeps dialogue alive.' },
      { t: 'h', text: 'Textbook silence versus real Korean reaction fireworks' },
      { t: 'ex', ko: '그것은 참으로 놀라운 사실입니다.', en: 'Textbook: That is truly an astounding piece of information. (Sounds like a robot reciting news)' },
      { t: 'ex', ko: '헐 대박! 진짜로?!', en: 'Real Korean: Omg insane! Are you serious?! (High-energy natural excitement)' },
      { t: 'ex', ko: '당신의 의견에 전적으로 동의합니다.', en: 'Textbook: I consent completely to your stated opinion. (Stiff parliamentary speech)' },
      { t: 'ex', ko: '그니까! 내 말이 그 말이야!', en: 'Real Korean: Exactly! That is literally what I\'m saying! (Pure passionate agreement)' },
      { t: 'ex', ko: '그렇습니까? 저는 그것을 알지 못했습니다.', en: 'Textbook: Is that the case? I was not cognizant of that.' },
      { t: 'ex', ko: '아~ 진짜? 몰랐네!', en: 'Real Korean: Oh really? I had no idea! (Warm, casual conversational acknowledgment)' },
      { t: 'h', text: 'Cheese and Potato: The silent listener awkwardness' },
      { t: 'p', text: 'Watch what happens when Potato (🥔) shares an exciting life update while Cheese (🧀) listens with textbook restraint.' },
      { t: 'dlg', lines: ['A: 치즈야! 나 어제 길 가다가 지갑 주워서 경찰서에 갖다 줬거든?', 'B: (가만히 눈만 깜빡이며 조용히 고개를 끄덕인다)', 'A: 그런데 그 지갑 주인이 알고 보니까 외국계 IT 기업 대표님이었던 거야!', 'B: 네, 그렇군요. 대단하십니다.', 'A: 으악 치즈야! 너 AI 로봇이야? 좀 놀라주면 안 돼?! 사람 무안하게 ㅋㅋㅋ'] },
      { t: 'p', text: 'Once Potato teaches Cheese the art of rhythmic 맞장구, the exact same story turns into an exhilarating, bonding conversation.' },
      { t: 'dlg', lines: ['A: 치즈야! 나 어제 길 가다가 지갑 주워서 경찰서에 갖다 줬거든?', 'B: 헐 진짜?! 어디서 주웠어?', 'A: 강남역 사거리! 그래서 바로 파출소에 맡겼지.', 'B: 오 대박! 착한 일 했네 ㅎㅎ 그래서 어떻게 됐어?', 'A: 대표님이 너무 고맙다고 사례금으로 10만 원 주셨어!', 'B: 와 미쳤다 대박 ㅋㅋㅋ 오늘 저녁 네가 쏴라!'] },
      { t: 'h', text: 'The five essential Korean reaction tools' },
      { t: 'p', text: 'To sound like a native Korean listener in your 20s or 30s, keep these five versatile reaction phrases locked and loaded in your conversational toolkit:' },
      { t: 'p', text: '**1. 아~ 진짜? (A~ jinjja? - Oh really?)**: The undisputed king of Korean conversation. It works for 80 percent of daily interactions. A gentle rising tone expresses curious interest, while a loud, gasping 「아 진짜?!」 signals dramatic disbelief.' },
      { t: 'p', text: '**2. 대박! (Daebak! - Awesome / Insane!)**: Used whenever something exceeds ordinary expectations. Whether someone scored concert tickets, got a promotion, or survived an earthquake, shouting 「대박!」 matches their triumph instantly.' },
      { t: 'p', text: '**3. 헐! (Heol! - Omg / No way!)**: The ultimate reaction for sudden shock, bad luck, absurd rumors, or minor tragedies. When a friend says their phone screen cracked, your immediate reflex must be: 「헐… 어떡해 ㅠㅠ」.' },
      { t: 'p', text: '**4. 그니까! (Geunikka! - I know, right?!)**: Short for 그러니까. It expresses explosive, 100 percent agreement with someone\'s complaint or observation. If a coworker grumbles: \'The subway was packed today,\' chiming in with 「그니까!」 establishes instant emotional kinship.' },
      { t: 'p', text: '**5. 맞아맞아! (Maja-maja! - Exactly / So true!)**: Doubling the word for \'correct\' creates a rapid, enthusiastic stamp of validation. It shows that your minds are operating on the exact same wavelength.' },
      { t: 'h', text: 'Generational exclamations: From 아이고 to 레전드' },
      { t: 'p', text: 'Korean also features rich emotional interjections that span generations. The timeless sigh **아이고** (aigo) expresses physical fatigue, sympathy for someone else\'s hardship (\'아이고 고생 많았네\'), or mild exasperation. Meanwhile, young 20s and 30s Koreans frequently describe an incredible feat, hilarious blunder, or epic restaurant meal as **레전드** (\'legend\' / legendary): 「어제 콘서트 진짜 레전드였어」 (\'Yesterday\'s concert was truly legendary\').' },
      { t: 'p', text: 'When someone explains a fact you did not previously know, distinguish between agreement and discovery. For factual realizations, use **아하!** (\'Aha!\') or **아, 그렇구나!** (\'Oh, I see!\'). For opinions and shared sentiments, use **맞아!** or **그니까!**' },
      { t: 'h', text: 'Digital reaction choruses on KakaoTalk' },
      { t: 'p', text: 'In mobile group messaging, these spoken reactions transform into rapid-fire text bursts. When breaking news or surprising photos land in a group chat, members react with lightning-fast consonant clusters: **ㄹㅇ??** (for real??), **ㅎㄹ** (heol), and **ㄷㅂ** (daebak). Seeing a chorus of \'헐 대박 미쳤다 ㅋㅋㅋ\' scroll across the screen provides instant digital camaraderie.' },
      { t: 'h', text: 'The physical rhythm of Korean listening' },
      { t: 'p', text: 'Vocal interjections are only half the formula; Korean listeners participate physically. While someone speaks, native Koreans continually nod their heads in small, rhythmic pulses (**고개 끄덕임**).' },
      { t: 'p', text: 'They mirror the speaker\'s emotional state in real time: when the speaker looks surprised, the listener widens their eyes; when the speaker sighs in frustration, the listener wrinkles their brow and lets out a sympathetic cluck of the tongue (**쯧쯧** or **아휴**). In Korea, conversation is a cooperative duet, not a solo lecture.' },
      { t: 'h', text: 'Polite adult 맞장구: Elevating to honorifics' },
      { t: 'p', text: 'What should you do when speaking to an older boss, client, or professor where casual slang like 헐 and 대박 would sound disrespectful? You simply upgrade your reaction words into polite -요 forms.' },
      { t: 'p', text: 'To show polite surprise, replace 「진짜?」 with **정말요?** or **아, 진짜요?** To show agreement, replace 「맞아」 with **맞아요~** or **그러게요!** To express polite admiration, replace 「대박」 with **와, 대단하시네요!** or **정말 신기하네요!**' },
      { t: 'p', text: 'These polite upgrades maintain the exact same warmth, rhythm, and active listening energy while honoring professional decorum and social hierarchy.' },
      { t: 'note', title: 'Careful', text: 'Never use casual reaction slang like 「헐」, 「대박」, 「그니까」, or 「미쳤다」 in formal company meetings, presentations, job interviews, or when speaking to university professors and company executives. While lively among peers, using \'헐\' with a senior director makes you sound like a high schooler on a gaming stream. Stick to respectful honorific reactions: 「아, 정말요?」, 「그러셨군요!」, and 「맞습니다」.' },
      { t: 'gram', id: '44-2', note: 'Look at how this spontaneous exclamatory ending lets you express immediate surprise or admiration in natural spoken conversation.' },
      { t: 'link', href: '/course/first-words.html', title: 'First Words & Conversational Reactions', text: 'Practice realistic interactive dialogues to master Korean rhythm, vocal timing, and active listening skills.' },
    ],
  },
  {
    id: 'gwaenchanayo-meanings-english',
    lang: 'en',
    title: 'The Many Faces of \'괜찮아요\': Why One Korean Word Means Yes, No, and I\'m Fine',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Master the ultimate chameleon of Korean conversation: 괜찮아요. Learn how one phrase means \'no thank you\', \'no problem\', \'it tastes great\', and \'that time works for me\'.',
    blocks: [
      { t: 'p', text: 'Spend twenty minutes walking through a Seoul neighborhood and you will hear one ubiquitous phrase ringing out from cafes, subways, convenience stores, and restaurants: **괜찮아요** (gwaenchanayo). At the cash register, the cashier asks: 「영수증 드릴까요?」 (Would you like a receipt?). The customer replies: 「괜찮아요.」 The clerk throws the receipt into the recycling bin.' },
      { t: 'p', text: 'Five minutes later on the subway, someone accidentally bumps your shoulder, bows hastily, and stammers: 「죄송합니다!」 You reply: 「괜찮아요.」 Then your friend points at a fiery bowl of spicy rice cakes and asks: 「이거 매운데 먹을 수 있어?」 You smile and say: 「응, 괜찮아!」 How can a single phrase mean \'no thank you\', \'no problem\', and \'I can handle it\' all at once?' },
      { t: 'h', text: 'Textbook definitions versus real-life chameleon usage' },
      { t: 'ex', ko: '아니요, 그것은 필요하지 않습니다.', en: 'Textbook: No, that item is not necessary. (Blunt, cold, and robotic in shops)' },
      { t: 'ex', ko: '아, 영수증은 괜찮아요~', en: 'Real Korean: Oh, I\'m good without a receipt, thanks! (Polite soft decline)' },
      { t: 'ex', ko: '사과를 수용하겠습니다. 저는 다치지 않았습니다.', en: 'Textbook: I accept your apology. I am uninjured. (Stiff drama dialogue)' },
      { t: 'ex', ko: '아, 괜찮아요! 전혀 안 다쳤어요.', en: 'Real Korean: Oh, don\'t worry about it! I\'m completely fine.' },
      { t: 'ex', ko: '그 식당의 음식은 먹을 만한 가치가 있습니다.', en: 'Textbook: The cuisine of that dining establishment possesses culinary merit.' },
      { t: 'ex', ko: '오, 여기 파스타 생각보다 진짜 괜찮은데?', en: 'Real Korean: Wow, the pasta here is surprisingly good! (Praise of quality)' },
      { t: 'h', text: 'Cheese and Potato: The umbrella misunderstanding' },
      { t: 'p', text: 'Watch what happens when Cheese (🧀) misunderstands the refusal power of 괜찮아요 during a sudden rainstorm with Potato (🥔).' },
      { t: 'dlg', lines: ['A: 비가 갑자기 엄청 쏟아지네! 우산이 없는데 어떡하지?', 'B: 치즈야, 나 가방에 여분 우산 하나 더 있는데 빌려줄까?', 'A: 오! 괜찮아요! (속마음: \'좋아요, 빌려주세요!\')', 'B: 아 그래? 알겠어, 그럼 우산 다시 넣을게. 편의점 가서 사자!', 'A: 헐… 감자야 왜 우산 도로 넣어?! 빌려준다며!', 'B: 치즈 네가 \'괜찮아요\'라고 했잖아! 한국에서 \'괜찮아요\'는 \'필요 없어요\'라는 거절이야 ㅋㅋㅋ'] },
      { t: 'p', text: 'Once Potato explains how native speakers pair words with gestures, Cheese learns how to accept and decline offers like a local.' },
      { t: 'dlg', lines: ['A: 감자야, 가방에 빵 하나 남았는데 너 먹을래?', 'B: (손을 가볍게 흔들며) 아냐 난 괜찮아! 아까 점심 든든하게 먹었어 ㅎㅎ', 'A: 오케이! 그럼 내가 먹을게 ㅋㅋㅋ 우산 빌려줄 때는 \'고마워, 빌려줘!\'라고 할게!', 'B: 바로 그거지! 이제 한국어 마스터했네 ㅋㅋㅋ'] },
      { t: 'h', text: 'The four distinct faces of 괜찮아요' },
      { t: 'p', text: 'To navigate Korean social life smoothly, memorize the four core functional roles this versatile phrase performs in daily interactions:' },
      { t: 'p', text: '**1. The Polite \'No Thank You\' (Soft Rejection)**: When clerks offer shopping bags, receipts, coffee sleeves, or restaurant refills that you don\'t need, saying a harsh **아니요** (\'No!\') sounds abrupt and prickly. Saying **괜찮아요~** with a slight smile softens the refusal into a gentle \'I\'m good, thank you\'.' },
      { t: 'p', text: '**2. The Absolution \'No Problem / I\'m Okay\' (Forgiving Mistakes)**: When someone bumps into you, steps on your toe, spills water, or runs late for an appointment, saying 괜찮아요 reassures them instantly: \'No harm done, please don\'t feel guilty.\'' },
      { t: 'p', text: '**3. The Quality Stamp \'Pretty Good / Decent\' (Evaluation)**: In English, \'it\'s okay\' often implies lukewarm mediocrity. In Korean, saying an album, movie, or restaurant is **괜찮다** carries genuinely positive praise. Telling a friend 「여기 카페 진짜 괜찮다」 means the cafe has great ambiance, good drinks, and is well worth visiting.' },
      { t: 'p', text: '**4. The Schedule Confirmation \'That Works for Me\' (Agreement)**: When coordinating appointment times or meeting locations, asking **내일 2시 괜찮으세요?** (\'Does 2 PM work for you?\') is standard. Replying with **네, 괜찮아요!** signifies clear, conflict-free approval.' },
      { t: 'h', text: 'The intonation map: How pitch dictates meaning' },
      { t: 'p', text: 'Because the exact same Korean syllables represent both questions and answers, your vocal melody tells listeners how to interpret your words.' },
      { t: 'p', text: 'A **rising pitch** at the end (괜찮아요? ↗) turns the phrase into an inquiry: \'Are you hurt?\', \'Does this schedule suit you?\', or \'Are you coping with the workload?\' A **flat or gentle falling pitch** (괜찮아요~ ↘) expresses polite refusal or reassuring forgiveness: \'I am all good, no trouble at all.\'' },
      { t: 'p', text: 'When you want to emphatically assure an anxious friend who spilled tea on your table, stretch the first syllable and add an enthusiastic smile: **진짜 괜찮아요!** (\'Really, please don\'t stress over it!\'). The warm elongation melts away their embarrassment immediately.' },
      { t: 'h', text: 'Agreeing to fun plans: 괜찮아요 versus 좋아요' },
      { t: 'p', text: 'Here is an important nuance when accepting invitations. If a friend asks: 「오늘 저녁에 영화 보러 갈래?」 (\'Do you want to see a movie tonight?\'), what should you say? If you reply 「응, 괜찮아」, it can sound slightly lukewarm, like saying \'I guess that\'s acceptable if there\'s nothing better to do.\'' },
      { t: 'p', text: 'When an offer excites you, always choose **좋아요!** (\'Sounds great! / I\'d love to!\') or **너무 좋지!** rather than 괜찮아요. Reserve 괜찮아요 for verifying logistics—such as meeting times, transit routes, or meeting spots—rather than expressing personal enthusiasm for shared adventures.' },
      { t: 'h', text: 'The cultural hand wave: Master the \'Sonsarae\'' },
      { t: 'p', text: 'Whenever native Koreans use 괜찮아요 to decline an offer—such as extra food, drinks, or paid plastic bags—they almost unconsciously perform a physical gesture called **손사래** (sonsarae). They raise one hand chest-high, palm facing outward toward the speaker, and gently wave it side to side two or three times.' },
      { t: 'p', text: 'This physical gesture clarifies the linguistic ambiguity in a split second. The hand wave visually announces: \'Please do not trouble yourself on my account.\' Adopting this natural body language makes your spoken Korean look and feel instantly authentic.' },
      { t: 'p', text: 'Mastering these subtle contextual shifts will transform your Korean from textbook-rigid to effortlessly warm and natural. By reading the room, listening to the intonation melody, and matching your words with a friendly smile, you will navigate every social situation with genuine confidence.' },
      { t: 'note', title: 'Careful', text: 'Never say 「괜찮아요」 when you actually want what is being offered! English speakers often translate \'It\'s fine by me\' or \'I wouldn\'t mind\' into 괜찮아요, expecting the other person to proceed. In Korea, if a host asks \'Do you want more coffee?\' and you say \'괜찮아요\', they will immediately take your cup away. If you want the item, enthusiastically say: 「네, 감사합니다!」 or 「네, 부탁드릴게요!」.' },
      { t: 'gram', id: '30-6', note: 'Look at how this structure expresses that an action is optional or unnecessary, mirroring the polite refusal nuance of 괜찮아요.' },
      { t: 'link', href: '/sentence/', title: 'Korean Grammar Sentences & Conversational Patterns', text: 'Explore 290 essential Korean grammar points with natural real-life example sentences.' },
    ],
  },
  {
    id: 'lets-eat-sometime-korean-english',
    lang: 'en',
    title: 'Why \'밥 한번 먹어요\' in Korean Is Almost Never an Invitation to Eat',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Discover the true meaning of \'밥 한번 먹어요\' (Let\'s eat sometime). Learn how food greetings evolved in Korea, how to tell real plans from polite goodbyes, and how to avoid calendar confusion.',
    blocks: [
      { t: 'p', text: 'You run into a Korean former colleague or university classmate on the subway platform. You chat happily for three minutes about life and work. As their train arrives, they flash a warm smile, wave their hand, and say: 「언제 밥 한번 먹어요!」 (Let\'s have a meal together sometime!). Thrilled by the invitation, you spend your weekend checking your schedule. On Monday morning, you send a text: 「우리 이번 주 화요일 7시에 홍대에서 밥 먹을까요?」' },
      { t: 'p', text: 'Four hours pass before they reply with a vague, apologetic flurry of emojis: 「아… 치즈 씨! 제가 이번 주에 마감이 몰려서요 ㅠㅠ 시간 될 때 먼저 연락드릴게요~!」 You sit staring at your screen in disbelief. Why on earth did they invite you to eat if they were completely unavailable? Did they lie to your face?' },
      { t: 'h', text: 'Textbook literalism versus social farewells' },
      { t: 'ex', ko: '우리는 조만간 함께 식사를 합시다.', en: 'Textbook: Let us dine together in the near future. (Sounds like a formal meeting plan)' },
      { t: 'ex', ko: '언제 밥 한번 먹어요~', en: 'Real Korean: Let\'s catch up sometime! (90% polite goodbye, 10% literal meal)' },
      { t: 'ex', ko: '당신은 아침 식사를 하셨습니까?', en: 'Textbook: Did you consume your morning meal? (Clinical and unnatural)' },
      { t: 'ex', ko: '밥 먹었어? / 식사하셨어요?', en: 'Real Korean: How are you doing? (Caring everyday greeting among friends and colleagues)' },
      { t: 'ex', ko: '다음에 또 만날 것을 약속합시다.', en: 'Textbook: Let us swear an oath to meet again next time.' },
      { t: 'ex', ko: '조심히 들어가세요~ / 연락할게!', en: 'Real Korean: Get home safely! / I\'ll text you! (Standard warm farewell)' },
      { t: 'h', text: 'Cheese and Potato: The calendar clash' },
      { t: 'p', text: 'Watch what happens when Cheese (🧀) takes Potato\'s (🥔) casual goodbye as a literal restaurant booking request.' },
      { t: 'dlg', lines: ['A: 감자 씨! 지난주에 헤어질 때 밥 한번 먹자고 하셨잖아요. 내일 저녁 6시에 식당 예약할까요?', 'B: 앗… 치즈 씨! \'밥 한번 먹어요\'는 그냥 헤어질 때 기분 좋게 건네는 인사였어요… 내일은 야근이 있어서요 ㅜㅜ', 'A: 네?! 밥을 먹자고 해놓고 약속이 아니었다고요? 한국 사람들은 약속을 왜 거짓말로 해요?!', 'B: 거짓말이 아니에요! 영미권에서 \'We should hang out soon!\' 하고 헤어지는 거랑 똑같아요. 구체적인 날짜가 없으면 따뜻한 작별 인사예요.'] },
      { t: 'p', text: 'Once Potato explains the cultural nuance, Cheese learns how to decode and respond to these friendly farewells with native intuition.' },
      { t: 'dlg', lines: ['A: 감자야, 오늘 커피 잘 마셨어! 조심히 들어가고 조만간 밥 한번 먹자~', 'B: 응응! 치즈도 조심히 가! 나중에 연락할게 ㅋㅋㅋ', 'A: 그래! 다음 주에 시간 괜찮을 때 카톡 줘~', 'B: 넵! 일정 보고 톡 남길게!'] },
      { t: 'h', text: 'Why Korean greetings revolve around rice (밥)' },
      { t: 'p', text: 'To understand why Koreans talk about eating constantly, you have to look into the country\'s modern history. In the decades following the Korean War, food scarcity was a daily reality for millions. Asking someone **밥 먹었어요?** (\'Have you eaten?\') was not small talk about culinary tastes; it was the ultimate, heartfelt inquiry into whether your neighbor was surviving.' },
      { t: 'p', text: 'Over decades of economic development, that deep cultural instinct crystallized into language. Today, **밥** represents physical well-being, affection, and social connection. Telling someone 「언제 밥 한번 먹어요」 is the Korean equivalent of saying: \'I enjoy your presence, I value our connection, and I wish you health and happiness until we cross paths again.\'' },
      { t: 'h', text: 'The litmus test: Real invitation versus polite farewell' },
      { t: 'p', text: 'How do you know whether a Korean person genuinely wants to share a meal or is simply being courteous? Apply these two golden rules:' },
      { t: 'p', text: '**Rule 1: Look for calendar specificity.** If someone says 「언제」 (sometime) or 「조만간」 (in the near future) without naming a day, it is a goodbye phrase. If they follow up with a concrete timeframe—such as 「다음 주 수요일 저녁」 (next Wednesday evening) or 「이번 주말」 (this weekend)—it is an authentic invitation.' },
      { t: 'p', text: '**Rule 2: The smartphone gesture.** If someone truly intends to meet, they will unlock their phone, open their calendar or KakaoTalk, and ask: 「언제 시간 괜찮으세요?」 (When are you free?). If they just smile and keep walking toward the train gates, smile back and wave.' },
      { t: 'h', text: 'When you actually eat: Who pays the bill?' },
      { t: 'p', text: 'If that casual goodbye does evolve into a genuine dinner date, another classic Korean cultural dilemma unfolds at the cash register: who picks up the check? Traditionally in Korean hierarchy, the older person (형, 누나, 선배) or the person who initiated the meal pays 100 percent of the total.' },
      { t: 'p', text: 'However, among modern 20s and 30s peers, splitting the bill evenly (**더치페이** or colloquially **엔빵**) has become widely accepted. Even so, the most gracious Korean compromise is the \'two-round balance\': if an older peer or coworker treats you to dinner, you immediately step up and cover the second round (**2차**): 「밥은 형이 샀으니까 커피는 제가 살게요!」 (\'Since you bought dinner, the coffee is on me!\'). This reciprocal dance honors Korean warmth without bankrupting either person.' },
      { t: 'h', text: 'Other Korean farewells that are not literal promises' },
      { t: 'p', text: 'This social phenomenon is not limited to meals. You will frequently encounter several companion phrases as interactions wrap up.' },
      { t: 'p', text: '**술 한잔해요~** (Let\'s grab a drink sometime) is very common among colleagues and university classmates. Unless someone suggests a specific pub or day, treat it as a friendly salute rather than an immediate itinerary.' },
      { t: 'p', text: '**연락할게~** (I\'ll stay in touch) is the standard sign-off among peers. It expresses good intentions to keep the channel open, but it does not mean you should sit waiting by your phone tonight.' },
      { t: 'p', text: '**조심히 들어가세요~** (Go home safely) is the universal, polite closing wish for anyone heading home in the evening. It provides a warm, respectful conclusion to any encounter.' },
      { t: 'p', text: 'Understanding that 「밥 한번 먹어요」 represents emotional goodwill rather than a rigid calendar appointment will save you from endless social overthinking. When an acquaintance offers the phrase, smile warmly, reply with 「네, 좋아요! 조심히 가세요~」, and carry on with your day in perfect cultural harmony.' },
      { t: 'note', title: 'Careful', text: 'Never assume that someone who says 「밥 한번 먹어요」 is being two-faced or hypocritical. In Korean high-context culture, failing to offer a pleasant closing remark when parting feels cold and dismissive. If you genuinely want to turn a polite farewell into a real lunch or dinner, take the initiative by proposing a concrete date: 「저 다음 주 금요일에 시간 괜찮은데, 그때 점심 같이 하실래요?」' },
      { t: 'gram', id: '28-5', note: 'Notice how this temporal structure is used to describe open-ended conditions like \'when you have free time\' in conversational Korean.' },
      { t: 'link', href: '/course/first-words.html', title: 'First Words & Essential Social Korean', text: 'Master core daily social phrases, natural conversational timing, and cultural greetings.' },
    ],
  },
  {
    id: 'when-to-use-banmal-vs-jondaetmal-english',
    lang: 'en',
    title: 'When to Use Banmal vs Jondaetmal: The Real Social Boundary in Korea',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Demystify Korea\'s honorific boundary. Learn why meeting someone of the same age does not mean instant banmal, how service staff expect to be treated, and how to drop honorifics smoothly.',
    blocks: [
      { t: 'p', text: 'Picture this: you are 24 years old at a language exchange cafe in Hongdae. You introduce yourself to a new acquaintance, and within two minutes, you discover that you were both born in the exact same year. You recall what your textbook taught you: \'People of the same age are friends (친구) and speak casual language (반말).\' Grinning with excitement, you say: 「안녕! 오늘 끝나고 맥주 마실래?」' },
      { t: 'p', text: 'Your new peer flinches, pauses awkwardly, and replies with a stiff smile: 「아… 네, 시간 되면요. 반갑습니다.」 You stand there utterly bewildered. If you are the same age, why did they reply in polite honorifics (**존댓말**)? Did you just break an invisible cultural taboo?' },
      { t: 'h', text: 'Textbook rules versus real-life speech boundaries' },
      { t: 'ex', ko: '우리는 동갑이니까 당장 반말을 합시다.', en: 'Textbook: We are the same age, so let us speak banmal right now. (Aggressive and uncalibrated)' },
      { t: 'ex', ko: '우리 동갑인데 말 편하게 할까요?', en: 'Real Korean: Since we are the same age, shall we speak comfortably? (Warm and respectful invitation)' },
      { t: 'ex', ko: '저에게 편하게 반말로 말씀하십시오.', en: 'Textbook: Please speak to me comfortably in casual speech. (Stiff grammatical construction)' },
      { t: 'ex', ko: '편하게 말씀하세요~ / 말 놓으셔도 돼요!', en: 'Real Korean: Feel free to speak comfortably! / You can drop honorifics! (Everyday native offer)' },
      { t: 'ex', ko: '이 봉투는 얼마입니까?', en: 'Textbook: How much is this plastic bag? (Formal bookish question)' },
      { t: 'ex', ko: '봉투 하나만 같이 주세요~', en: 'Real Korean: Could you add a bag as well please? (Polite conversational customer etiquette)' },
      { t: 'h', text: 'Cheese and Potato: The same-age workplace shock' },
      { t: 'p', text: 'Watch what happens on Cheese\'s (🧀) first day at a Seoul startup when Cheese discovers that coworker Potato (🥔) was born in the exact same year.' },
      { t: 'dlg', lines: ['A: 야 감자야! 우리 둘 다 99년생이니까 바로 친구지? 점심 뭐 먹으러 갈래?', 'B: 어… 치즈 씨, 우리 오늘 처음 뵀잖아요. 회사에서는 존댓말이 편해요.', 'A: 어라? 한국에서는 나이가 같으면 무조건 반말하는 거 아니었어요?', 'B: 절대 아니에요! 처음에는 동갑이라도 존댓말로 거리를 지키고, 친해진 다음에 서로 동의하고 말을 놓는 거예요.'] },
      { t: 'p', text: 'A month later, after working together successfully on a client project, Potato takes the initiative to bridge the social gap naturally.' },
      { t: 'dlg', lines: ['A: 감자 씨, 이번 프로젝트 자료 정리 다 끝났어요!', 'B: 치즈 씨 고생 많았어요! 우리 나이도 같은데 이제 말 편하게 할까요?', 'A: 정말요? 좋아요! 감자야, 그럼 말 놓을게 ㅋㅋㅋ', 'B: 그래 치즈야! 퇴근하고 치맥 하러 가자 ㅋㅋㅋ'] },
      { t: 'h', text: 'The same-age myth: Why instant banmal backfires' },
      { t: 'p', text: 'One of the most persistent misconceptions among Korean learners is that being the same age (**동갑**) grants automatic permission to drop honorifics immediately. In reality, being the same age merely makes it socially acceptable to *ask* for permission to drop honorifics later.' },
      { t: 'p', text: 'When adult Koreans meet for the first time—whether at a party, university orientation, or language meetup—they always begin in the polite **존댓말** (-요 form). This respectful buffer demonstrates maturity and boundaries. Dropping to banmal within five minutes makes you come across as presumptuous, boundary-blind, or lacking manners.' },
      { t: 'h', text: 'The awkward transition period: The speech hangover' },
      { t: 'p', text: 'Once you and a Korean peer officially agree to drop honorifics, brace yourself for the hilarious \'speech hangover\' (**과도기**). Because your brain spent weeks addressing this person in polite -요 and -습니다 endings, your tongue will reflexively stumble for the first hour.' },
      { t: 'p', text: 'You will start sentences in banmal and accidentally finish them in honorifics: 「감자야, 이거 먹어봤어요? 아, 아니… 먹어봤어?」 Do not stress over these slip-ups! Native Koreans go through the exact same comical friction when dropping speech. Simply laugh it off, correct yourself on the spot, and keep going.' },
      { t: 'h', text: 'Convenience stores and service staff: The ultimate test of character' },
      { t: 'p', text: 'A critical rule of contemporary Korean society: **never use banmal with service workers**, regardless of how young they appear. If you enter a convenience store, order coffee at a cafe, or ride in a taxi, you must address clerks, baristas, and drivers in polite honorifics.' },
      { t: 'p', text: 'Using casual banmal with retail staff—saying 「이거 얼마야?」 (How much is this?) or 「물 줘」 (Give me water)—is seen as arrogant entitlement (**갑질**) associated with ill-mannered bullies. Respectable 20s and 30s Koreans always say: 「이거 얼마예요?」, 「봉투 하나만 주세요」, and 「감사합니다, 수고하세요!」 as they exit.' },
      { t: 'h', text: 'Workplace dynamics: The comfort of mutual respect' },
      { t: 'p', text: 'In modern Korean offices, many colleagues maintain mutual honorifics (**상호존대**) for years, even if they eat lunch together daily. Why? Because honorifics act as professional armor. If you maintain polite -요 speech with coworkers, professional disagreements over deadlines or code reviews never feel like personal insults.' },
      { t: 'p', text: 'Even when a senior colleague is several years older, progressive tech companies encourage mutual respect rather than one-way downward speech. This creates psychological safety where junior members can voice ideas without intimidation.' },
      { t: 'h', text: 'How to transition to banmal gracefully' },
      { t: 'p', text: 'When you have shared several meals, had drinks together, or bonded over shared hobbies, the moment to transition will arrive. The older person or either party of the same age will propose the shift using one of these set phrases:' },
      { t: 'p', text: 'To invite someone to lower speech, say **말 편하게 하세요~** (\'Please feel free to speak comfortably\') or **말 놓으셔도 돼요!** (\'You can drop honorifics with me\'). If you want to propose dropping speech mutually with an age peer, suggest: **우리 동갑인데 말 편하게 할까요?** (\'Since we\'re the same age, shall we speak comfortably?\'). Once both parties smile and agree, you can officially step into banmal.' },
      { t: 'note', title: 'Careful', text: 'Never drop honorifics unilaterally without explicit mutual agreement. In Korean criminal law, using aggressive banmal with police officers, taxi drivers, or strangers during an argument can literally be entered as aggravating evidence of disorderly conduct or insult (모욕죄). When in doubt, always stay in the polite -요 form. Nobody in Korea has ever been offended by being spoken to too politely.' },
      { t: 'gram', id: '30-4', note: 'Look at how this permission pattern is used to politely ask whether you may transition to comfortable speech or drop honorifics.' },
      { t: 'link', href: '/compare/', title: 'Korean Grammar Contrast & Comparison Guide', text: 'Compare commonly confused Korean grammar patterns, politeness levels, and sentence endings side by side.' },
    ],
  },
  {
    id: 'korean-texting-abbreviations-english',
    lang: 'en',
    title: 'Korean Texting Abbreviations: From ㄱㅅ and ㅇㅋ to the Legendary 헐',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Crack the code of Korean initial-consonant texting slang (초성). Learn what ㄱㅅ, ㅇㅋ, ㄹㅇ, ㅈㅅ, and 헐 actually mean, and the dangerous places you must never type them.',
    blocks: [
      { t: 'p', text: 'If you have ever peered over a Korean friend\'s shoulder on the subway while they type lightning-fast on KakaoTalk, their screen might have looked like broken mechanical code: 「ㅇㅋ 7시 ㄱㄱ ㄹㅇ ㄱㅅ!」 To an outsider, it resembles keyboard smashing. To a native speaker, however, it is crisp, effortless communication written using initial consonant abbreviations known as **초성** (choseong).' },
      { t: 'p', text: 'Korean Hangul syllables are composed of initial consonants, vowels, and optional final consonants. By dropping the vowels and typing only the first consonant of each syllable, Korean smartphone users can send full thoughts in a fraction of a second. But using these abbreviations at the wrong moment can ruin a job or deeply insult an elder. Here is your definitive guide to real Korean texting slang.' },
      { t: 'h', text: 'Textbook expressions versus initial-consonant slang' },
      { t: 'ex', ko: '대단히 감사합니다.', en: 'Textbook: Thank you very much. (Stiff and formal for a quick chat ping)' },
      { t: 'ex', ko: 'ㄱㅅ / 감사감사', en: 'Real Korean: thx / thanks a lot (Ultra-fast casual appreciation)' },
      { t: 'ex', ko: '정말로 미안합니다. 저의 실수입니다.', en: 'Textbook: I am truly sorry. It is my mistake.' },
      { t: 'ex', ko: 'ㅈㅅ ㅠㅠ / 미안미안', en: 'Real Korean: sry ㅠㅠ / my bad (Quick casual apology among peers)' },
      { t: 'ex', ko: '그것이 정말 사실입니까?', en: 'Textbook: Is that genuinely an undeniable fact?' },
      { t: 'ex', ko: 'ㄹㅇ? / 진짜로?', en: 'Real Korean: fr? / for real? (Short for \'real\' 레알)' },
      { t: 'h', text: 'Cheese and Potato: The office chat disaster' },
      { t: 'p', text: 'Watch what happens when Cheese (🧀) discovers Korean texting abbreviations and decides to try them out on everyone—including the company team leader (팀장님).' },
      { t: 'dlg', lines: ['A: 감자야! 방금 팀장님이 서류 보내주셔서 \'팀장님 ㄱㅅ\'라고 답장 보냈어!', 'B: 뭐라고?! 치즈야 당장 메시지 삭제해! 팀장님한테 초성을 쓰면 어떡해!', 'A: 왜요? 인터넷에서 \'ㄱㅅ\'가 \'감사합니다\'의 줄임말이라고 배웠는데요?', 'B: 친구끼리만 쓰는 거야! 상사한테 \'ㄱㅅ\'라고 보내면 \'야 고맙다\'라고 반말한 거랑 똑같아!'] },
      { t: 'p', text: 'Potato quickly intervenes and shows Cheese how native speakers naturally use these shortcuts with friends and game buddies.' },
      { t: 'dlg', lines: ['A: 감자야, 오늘 퇴근하고 피자 먹으러 갈래? ㅋㅋㅋ', 'B: ㅇㅋ 7시에 회사 앞에서 접선 ㄱㄱ', 'A: ㄹㅇ? 오늘 야근 안 해?', 'B: ㅇㅇ 이미 다 끝냈지! 이따 봐 ㅂㅂ'] },
      { t: 'h', text: 'The essential initial-consonant dictionary' },
      { t: 'p', text: 'Here are the core abbreviations that every 20- and 30-something Korean uses on KakaoTalk, Instagram DMs, and online gaming chats daily:' },
      { t: 'p', text: '**ㄱㅅ** (감사 - Thanks): The universal shortcut for saying thank you. Often doubled as **ㄱㅅㄱㅅ** (thanks thanks).' },
      { t: 'p', text: '**ㅇㅋ** (오키 - Okay): Borrowed from the English \'OK\'. Friendly and neutral.' },
      { t: 'p', text: '**ㅇㅇ** (응응 - Yeah / Yup): The fastest way to confirm agreement in casual banmal. Never use this with superiors!' },
      { t: 'p', text: '**ㄴㄴ** (노노 - No no): Derived from \'No No\'. Used to decline a suggestion or dismiss a worry (\'Don\'t worry about it\' 걱정 ㄴㄴ).' },
      { t: 'p', text: '**ㅈㅅ** (죄송 - Sorry): Short for 죄송합니다 or 죄송. Use this only for minor social slip-ups with friends like running five minutes late.' },
      { t: 'p', text: '**ㄹㅇ** (레알 - For Real): An phonetic transliteration of the English word \'real\'. Used as an interrogative (ㄹㅇ? = \'Are you serious?\') or affirmative (ㄹㅇㅋㅋ = \'Honestly so true\').' },
      { t: 'p', text: '**ㄱㄱ** (고고 - Let\'s Go): Short for \'Go Go\'. Used to enthusiastically accept plans: \'노래방 ㄱㄱ\' (Let\'s head to karaoke!).' },
      { t: 'p', text: '**ㅊㅋ** (축하 - Congrats): Short for 축하해. Often doubled as **ㅊㅋㅊㅋ** for birthdays and promotions.' },
      { t: 'h', text: 'PC bang and online gaming speed culture' },
      { t: 'p', text: 'Nowhere is initial consonant slang more intense than in South Korea\'s vibrant esports and PC bang gaming culture. In fast-paced multiplayer games like League of Legends, Overwatch, or Valorant, taking hands off the mouse to type full words results in immediate in-game death.' },
      { t: 'p', text: 'Gamers rely on ultra-compact two-letter shorthand: **ㅅㄱ** (수고 - \'good game\' or \'well played\'), **ㅈㄱ** (잠깐 - \'wait one second\'), and **ㄷㅊ** (닥쳐 - \'be quiet\', though highly aggressive!). When a team scores an effortless round victory, the chat scrolls with **ㅈㅈ** (Good Game, borrowed from GG) and **ㄱㅅ**.' },
      { t: 'h', text: 'Modern hybrid slang: Numbers and compound contractions' },
      { t: 'p', text: 'Beyond pure consonant initials, Korean digital slang frequently fuses numbers and phonetic wordplay. For example, you will constantly see the phrase **1도 없어** (literally \'don\'t even have 1 degree of it\'), which means having absolutely zero interest, knowledge, or patience for something. Instead of typing the full grammatical negation 전혀 없습니다, young Koreans casually text: 「나 그 사람 관심 1도 없어」 (\'I don\'t care about that person in the slightest\').' },
      { t: 'p', text: 'Another pervasive term is **개이득** (huge unexpected gain or jackpot bargain), combining the slang intensifier 개- with 이득 (profit). If you arrive at a cafe and discover it is free coffee day, texting 「오늘 커피 공짜 개이득 ㅋㅋㅋ」 perfectly captures the thrill. Meanwhile, English acronyms like **TMI** (Too Much Information) and **스포** (short for spoiler 스포일러) have been fully absorbed into everyday Korean texting.' },
      { t: 'h', text: 'The untranslatable power of \'헐\' (Heol)' },
      { t: 'p', text: 'Beyond initial consonants, one standalone syllable reigns supreme in real Korean: **헐** (heol). Dictionaries struggle to translate it because it is not a noun or verb—it is a pure emotional gasp.' },
      { t: 'p', text: 'Depending on your pitch and context, 헐 expresses shock, disbelief, disappointment, or awe. If your friend drops their ice cream cone on the sidewalk, you say: 「헐… 어떡해.」 If your coworker reveals that your favorite celebrity got married secretly, you gasp: 「헐! 진짜로?!」 It is the Korean equivalent of \'OMG\', \'No way\', and \'What on earth\' all rolled into one sound.' },
      { t: 'h', text: 'Avoiding outdated slang traps' },
      { t: 'p', text: 'Slang moves at lightning speed in South Korea. If you study old internet forums from the 2000s, you might encounter words like **즐** (get lost), **안습** (tears in my eyes), or **안물안궁** (didn\'t ask, not curious).' },
      { t: 'p', text: 'Be warned: using these vintage terms today will instantly earn you the title of **부장님** (middle-aged department manager) making cringe-worthy dad jokes. Stick to timeless abbreviations like ㄱㅅ, ㅇㅋ, and ㄹㅇ, which have cemented themselves as permanent fixtures of modern texting.' },
      { t: 'note', title: 'Careful', text: 'Never type initial consonants (초성) like ㄱㅅ or ㅈㅅ to your boss, business partners, professors, or anyone older than you whom you address in honorifics. While typing \'ㅈㅅ\' takes half a second, the recipient interprets it as: \'I cannot even be bothered to spell out an apology to you.\' In professional environments, always type the full honorific phrase: 「감사합니다」 or 「죄송합니다」.' },
      { t: 'gram', id: '41-3', note: 'Look at how this grammatical pattern transforms descriptive words into adverbs, perfect for explaining how to speak quickly and concisely.' },
      { t: 'link', href: '/course/grammar-core.html', title: 'Core Grammar & Sentence Patterns', text: 'Master foundational Korean sentence construction, tense markers, and negative structures step by step.' },
    ],
  },
  {
    id: 'kakaotalk-korean-texting-english',
    lang: 'en',
    title: 'KakaoTalk Korean Texting: The Secret Rules of ㅋㅋ, ㅠㅠ, and the Terrifying Period',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Decode Korean KakaoTalk texting culture. Learn the exact difference between ㅋ and ㅋㅋㅋ, why full stops (.) make Koreans think you are furious, and the five flavors of \'yes\'.',
    blocks: [
      { t: 'p', text: 'You open KakaoTalk to confirm dinner plans with a Korean friend. They text you: 「오늘 7시에 홍대에서 볼래? ㅋㅋㅋ」 You want to show polite, prompt reliability, so you craft a grammatically pristine textbook sentence: 「네, 알겠습니다.」 You press send and admire your proper punctuation. Ten minutes later, your friend nervously replies: 「혹시… 오늘 기분 안 좋은 일 있어? 내가 뭐 실수했어?」' },
      { t: 'p', text: 'Welcome to the unwritten psychological code of Korean mobile messaging. In South Korea, KakaoTalk is not just a chat application; it is an emotional soundstage where punctuation, vowel elongation, and consonant laughter dictate tone far more than dictionary definitions. To text naturally like a 20- or 30-something Korean, you must unlearn textbook grammar and master the digital dialect.' },
      { t: 'h', text: 'Textbook Korean versus real KakaoTalk texting' },
      { t: 'ex', ko: '네, 알겠습니다.', en: 'Textbook: Yes, I understand. (With a period: feels chillingly cold or angry in casual chat)' },
      { t: 'ex', ko: '넵! / 넹~', en: 'Real Korean: Got it! (Energetic, friendly, approachable affirmative)' },
      { t: 'ex', ko: '그 이야기는 대단히 우스꽝스럽습니다.', en: 'Textbook: That story is exceedingly comical. (Unnatural and robotic)' },
      { t: 'ex', ko: 'ㅋㅋㅋㅋ 진짜 웃겨', en: 'Real Korean: Lmao so funny (Standard genuine laughter among friends)' },
      { t: 'ex', ko: '약속 시간에 늦어서 슬픕니다.', en: 'Textbook: I am sad because I am late for our appointment.' },
      { t: 'ex', ko: '미안해 차 너무 막혀 ㅠㅠㅠ', en: 'Real Korean: So sorry, traffic is crazy ㅜㅜ (Visual crying eyes showing real remorse)' },
      { t: 'h', text: 'Cheese and Potato: The chilling period' },
      { t: 'p', text: 'Watch what happens when Cheese (🧀) sends textbook messages with full punctuation to Potato (🥔). Notice the immediate emotional misunderstanding.' },
      { t: 'dlg', lines: ['A: 감자 씨. 내일 과제 회의는 14시에 시작합니다. 늦지 마십시오.', 'B: 헐… 치즈야, 왜 그래? 혹시 나한테 화난 거 있어?', 'A: 아니요? 저는 화나지 않았습니다. 단지 정확한 시간을 전달했을 뿐입니다.', 'B: 문장 끝에 마침표 딱 찍고 딱딱하게 말하니까 엄청 무섭잖아! ㅋㅋㅋ'] },
      { t: 'p', text: 'Here is how Cheese and Potato actually exchange texts once Potato demonstrates natural Korean texting etiquette.' },
      { t: 'dlg', lines: ['A: 감자야 내일 과제 회의 2시에 볼까? ㅎㅎ', 'B: 웅 좋아!! 카페에서 만나자 ㅋㅋㅋ', 'A: 넵! 그럼 내일 봐~', 'B: 오케이 이따 봐 ㅋㅋㅋ'] },
      { t: 'h', text: 'Why the period (.) looks hostile in Korean chat' },
      { t: 'p', text: 'In English, ending a chat message with a period can feel passive-aggressive, but in Korean messaging culture, the full stop (**마침표**) is practically a declaration of psychological warfare. Because chat bubbles already serve as visual sentence boundaries, adding a heavy period signals deliberate emotional finality.' },
      { t: 'p', text: 'When a friend texts 「응.」 or 「네.」 instead of 「응!」 or 「넹~」, Koreans instinctively wonder: Is this person angry at me? Did I offend them? To keep casual conversations warm and breezy, native speakers replace final periods with tildes (~), exclamation marks (!), laughter consonants (ㅋ, ㅎ), or simply omit end punctuation altogether.' },
      { t: 'h', text: 'The science of laughter: ㅋ versus ㅎ' },
      { t: 'p', text: 'The Korean consonant **ㅋ** represents the \'k\' sound in laughter. However, the volume and meaning change drastically depending on count. A single **ㅋ** is dangerous. It reads as a cynical smirk, a condescending snort, or bored sarcasm (\'heh\'). Sending just one ㅋ after someone shares news can destroy a conversation.' },
      { t: 'p', text: 'Two **ㅋㅋ** functions as polite conversational lubricant—it signals: \'I read your message and I am smiling friendly, but I am not laughing out loud.\' Three or more **ㅋㅋㅋ** (or five to ten: ㅋㅋㅋㅋㅋ) represents genuine amusement, equivalent to \'hahaha\' or \'lmao\'.' },
      { t: 'p', text: 'Meanwhile, **ㅎ** represents a softer, warmer breath of laughter (\'h\'). While ㅋㅋㅋ is bouncy and loud, **ㅎㅎ** is gentle, polite, and modest. Young professionals often use ㅎㅎ when texting seniors or colleagues because it conveys good cheer without the informal rowdiness of ㅋㅋㅋ.' },
      { t: 'h', text: 'The five flavors of \'Yes\'' },
      { t: 'p', text: 'One of the most fascinating nuances of modern Korean messaging is how speakers modulate the word **네** (yes) to express exact social distance and energy levels.' },
      { t: 'p', text: 'First is **네.** with a period. This feels stiff, icy, or strictly formal. Avoid it in casual messaging. Second is **네!** with an exclamation mark, which represents a clean, polite, standard respectful affirmative.' },
      { t: 'p', text: 'Third is **넵!** which is the undisputed champion of Korean corporate office chat. It is crisp, professional, and energetic, signaling prompt and willing task execution. Fourth is **넹** or **넴**, which is cute, soft, and friendly—ideal for peers, close seniors, or relaxed team channels.' },
      { t: 'p', text: 'Fifth are the casual banmal forms like **웅** or **어**, used exclusively with romantic partners, intimate childhood friends, or same-age buddies after dropping honorifics.' },
      { t: 'h', text: 'The psychological terror of \'1\' and reading etiquette' },
      { t: 'p', text: 'Inside KakaoTalk, every unread message displays a yellow number **1** next to the chat bubble. The instant the recipient opens the room, that number disappears. This tiny visual cue has spawned an entire cultural vocabulary in South Korea.' },
      { t: 'p', text: 'If someone reads your message and the number 1 vanishes, but they send zero reply, it is called **읽씹** (reading and ignoring). In Korean digital etiquette, 읽씹 is considered a severe social snub. Conversely, leaving a message unopened for days so the 1 remains visible is termed **안읽씹** (ignoring without reading). Many Koreans secretly preview text banners on their lock screens to read messages without triggering the read receipt!' },
      { t: 'h', text: 'Crying eyes: ㅠㅠ and ㅜㅜ' },
      { t: 'p', text: 'The vowel **ㅠ** mimics a pair of eyes with vertical tear streams pouring downward. Koreans use **ㅠㅠ** or **ㅜㅜ** constantly—not just for tragedy, but for everyday empathy, embarrassment, or minor inconveniences like missing a bus or working overtime. Typing 「아 진짜 어떡해 ㅠㅠ」 instantly establishes warm emotional solidarity.' },
      { t: 'note', title: 'Careful', text: 'Never use ㅋㅋㅋ, ㅠㅠ, or cute variants like 넹 in official business emails, job application correspondence, legal contracts, or messages to senior company executives and university professors. In formal writing, stick to clear standard Korean: 「네, 확인하였습니다.」 or 「네, 알겠습니다.」 Save the lively texting consonants for KakaoTalk chats with friends, peers, and friendly colleagues.' },
      { t: 'gram', id: '45-2', note: 'Notice how ending sentences with this background pattern creates a soft, open-ended tone that feels natural in mobile messaging.' },
      { t: 'link', href: '/course/first-words.html', title: 'First Words & Daily Expressions Course', text: 'Master core greetings, conversational building blocks, and natural spoken Korean through interactive dialogues.' },
    ],
  },
  {
    id: 'korean-titles-unni-oppa-sunbae-english',
    lang: 'en',
    title: 'Korean Titles in Real Life: Unni, Oppa, Sunbae, and Why \'You\' Is Dangerous',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Real Korean', 'English'],
    excerpt: 'Learn how Koreans actually address each other. Discover why \'you\' (당신) starts fights, how to use unni, oppa, and sunbae properly, and why everyone at the gym is a 쌤.',
    blocks: [
      { t: 'p', text: 'Imagine walking into a bustling Seoul restaurant on a Friday night. You want to ask for more water, so you remember what your introductory textbook taught you: you flip to the pronoun chapter, look directly at the server, and politely say, 「당신, 물 좀 주세요.」 Instantly, the friendly room freezes. The server looks baffled and slightly offended, your Korean friend covers their face in embarrassment, and you wonder what possibly went wrong.' },
      { t: 'p', text: 'In English, the word \'you\' is universal. It works for your best friend, your boss, the bus driver, and the barista. In Korean, however, there is virtually no safe, all-purpose equivalent of \'you\'. The literal dictionary translations like 「당신」 or 「너」 are either intensely intimate or aggressively confrontational. Instead of using pronouns, Korean relies on a rich, relational system of social titles (호칭). Here is how real Koreans navigate titles in daily life.' },
      { t: 'h', text: 'Textbook phrasing versus real-life titles' },
      { t: 'ex', ko: '당신은 오늘 무엇을 먹고 싶습니까?', en: 'Textbook: What do you want to eat today? (Sounds confrontational or melodramatic)' },
      { t: 'ex', ko: '민수 씨, 오늘 뭐 먹고 싶어요?', en: 'Real Korean: Minsoo, what do you want to eat today? (Use their name plus 씨)' },
      { t: 'ex', ko: '아주머니, 여기 물 좀 가져다주십시오.', en: 'Textbook: Middle-aged woman, please bring water here. (Risk of offending the server)' },
      { t: 'ex', ko: '사장님, 여기 물 좀 더 주세요~', en: 'Real Korean: Boss/manager, could we get some more water here? (Friendly, respectful, and safe)' },
      { t: 'ex', ko: '저의 선생님께 질문이 있습니다.', en: 'Textbook: I have a question for my honorable teacher. (Stiff and bookish in casual settings)' },
      { t: 'ex', ko: '쌤, 이거 질문 하나만 드려도 돼요?', en: 'Real Korean: Teacher, can I ask a quick question about this? (Natural spoken contraction)' },
      { t: 'h', text: 'Cheese and Potato: The restaurant encounter' },
      { t: 'p', text: 'To understand how jarring textbook titles sound in real conversations, watch what happens when Cheese (🧀) takes Potato (🥔) out for grilled pork belly (삼겹살) using rigid vocabulary memorized from an old grammar guide.' },
      { t: 'dlg', lines: ['A: 당신, 이 고깃집의 대표 메뉴는 무엇입니까?', 'B: 으악, 치즈야! 나한테 \'당신\'이라고 부르지 마. 싸우자는 줄 알았잖아.', 'A: 어? 교과서에서 \'you\'가 \'당신\'이라고 배웠는데요?', 'B: 한국에서 \'당신\'은 부부끼리 부르거나 길거리에서 싸울 때만 쓰는 말이야. 그냥 \'감자야\'나 \'형\'이라고 불러.'] },
      { t: 'p', text: 'Once Potato explains the social rules, Cheese switches to authentic titles used by 20- and 30-something Koreans. Notice how the tone immediately transforms from stiff confrontation to warm camaraderie.' },
      { t: 'dlg', lines: ['A: 감자 형, 삼겹살 2인분 먼저 시킬까?', 'B: 그래, 좋아! 저기 이모님이나 사장님 부르면 돼.', 'A: 사장님, 여기 삼겹살 2인분하고 된장찌개 하나 주세요!', 'B: 완벽해! 한국 사람처럼 주문 아주 잘하네.'] },
      { t: 'h', text: 'The family titles: Unni, Oppa, Nuna, and Hyeong' },
      { t: 'p', text: 'International K-pop and drama fans frequently know the words **오빠** (oppa), **언니** (unni), **누나** (nuna), and **형** (hyeong). In literal terms, these represent older sibling terms: a female calls an older female 「언니」 and an older male 「오빠」, while a male calls an older male 「형」 and an older female 「누나」.' },
      { t: 'p', text: 'However, using them in real life requires mutual closeness. Calling an older male coworker 「오빠」 in an office setting or addressing a stranger on the subway as 「오빠」 sounds bizarrely flirtatious or unprofessional. You only adopt these sibling titles after you have established a personal friendship outside work and the older person explicitly invites you to use them.' },
      { t: 'h', text: 'Workplace etiquette: The critical danger of \'Surname + 씨\'' },
      { t: 'p', text: 'Many beginners assume that adding the polite suffix **씨** (ssi) works anywhere. However, placement matters tremendously. Attaching 씨 to someone\'s given name or full name—such as 「민수 씨」 or 「김민수 씨」—is polite and common among adult colleagues of similar corporate standing.' },
      { t: 'p', text: 'Never attach 씨 to a surname alone! Calling someone 「김 씨」 (Kim-ssi) or 「박 씨」 (Park-ssi) is deeply condescending in modern Korean; it sounds like an aristocrat addressing an indentured servant or a foreman barking orders at casual manual laborers. In professional companies, the golden formula is always **Surname + Job Title + 님**, such as 「김 대리님」 (Assistant Manager Kim), 「이 과장님」 (Manager Lee), or 「박 팀장님」 (Team Leader Park).' },
      { t: 'h', text: 'School and customer titles: Sunbae, Sajangnim, and Ssaem' },
      { t: 'p', text: 'In university circles or career clubs, senior classmates are addressed as **선배** (sunbae) or **선배님** (sunbaenim). Interestingly, you rarely call someone **후배** (hubae, junior) to their face; juniors are simply called by their given name, such as 「치즈야」 or 「치즈 씨」.' },
      { t: 'p', text: 'When shopping, dining, or riding taxis, the universal magic word is **사장님** (sajangnim). While it literally means \'company president,\' Koreans use it for cafe baristas, convenience store owners, and market vendors. While older generations used **아줌마** (ajumma) or **이모** (imo), modern 20s and 30s avoid 「아줌마」 because it can inadvertently offend younger female proprietors. Sticking with 「사장님」 is always polite and flattering.' },
      { t: 'p', text: 'Finally, whenever you interact with an instructor—whether a school teacher, your pilates instructor, a personal trainer at the gym, or your hair stylist—the go-to colloquial title is **쌤** (ssaem). It is a cheerful, affectionate contraction of 선생님 (seonsaengnim) that conveys deep respect without feeling stiff or ancient.' },
      { t: 'h', text: 'Asking someone\'s name without sounding rude' },
      { t: 'p', text: 'Early textbooks often feature the awkward question, 「당신의 이름은 무엇입니까?」 Nobody in Seoul says this. If you are meeting someone at a gathering or business lunch and need to clarify how to refer to them, use one of these smooth native alternatives:' },
      { t: 'p', text: 'In polite social settings, ask **성함이 어떻게 되세요?** (formal) or **이름이 어떻게 되세요?** (friendly polite). If you are uncertain which social title or honorific level they prefer, say **혹시 어떻게 불러드리면 될까요?** (\'How should I comfortably address you?\'). This gentle inquiry lets the other person choose between their name, job title, or casual sibling term.' },
      { t: 'note', title: 'Careful', text: 'Never use 「당신」 with strangers, superiors, or colleagues. While poetic songs and soap operas feature married couples saying 「당신」 lovingly, using it in daily conversation sounds like an accusation: \'Hey you, what do you think you are doing?\' In office environments, always use the person\'s name plus their job title (e.g. 김 대리님, 이 과장님) or given name plus 씨 (e.g. 지민 씨).' },
      { t: 'gram', id: '26-10', note: 'Look at how particles attach when addressing or directing actions toward specific people and social titles.' },
      { t: 'link', href: '/blog/when-to-use-banmal-english.html', title: 'When to Use Banmal: The Polite vs Casual Dilemma', text: 'Understand the delicate social boundary between polite honorifics and informal casual speech in Korean society.' },
    ],
  },
  {
    id: 'korean-visa-extension-form-english',
    lang: 'en',
    title: 'Completing the Korean Unified Visa Extension Form: Boxes, Fees, and Checklists',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Navigate the Korean immigration unified application form (통합신청서). Learn how to request visa extensions, update workplaces, calculate government revenue stamps, and assemble required attachments.',
    blocks: [
      { t: 'p', text: 'Every foreign national residing in South Korea will inevitably encounter the Immigration Unified Application Form, officially designated as **통합신청서 (신고서)**. This multi-purpose document is the universal gateway through which the Korea Immigration Service (출입국·외국인관서) administers visa extensions, status changes, workplace modifications, and alien registration card re-issuances.' },
      { t: 'p', text: 'Filing an extension of stay (체류기간 연장허가) requires strict adherence to statutory deadlines and meticulous documentary evidence. An incomplete form or missing tax certificate can lead to rejection or temporary status gaps. Below is an annotated breakdown of the standard Korean immigration unified application form.' },
      { t: 'doc', title: '통합신청서 (신고서) — 체류기간 연장 (Unified Application Form)', sub: '(Example — made-up values)', rows: [{ k: '1. 신청 업무 선택 (Application Type)', v: '체류기간 연장허가 (Extension of Stay) [V] 체크', tip: 'Application category checkbox. Selecting extension of stay allows foreign residents to prolong lawful status before current ARC validity expires.' }, { k: '2. 인적사항 (Applicant Info)', v: '성명: TRAN VAN MINH / 생년월일: 1996.08.14 / 국적: 베트남', tip: 'Personal identification. English spelling and birthdate must match your international passport and Alien Registration Card identically.' }, { k: '3. 외국인등록번호 및 여권정보', v: '960814-5****** / 여권번호: B12345678 / 만료일: 2029.05.20', tip: 'ARC and passport credentials. Your passport must remain valid beyond the requested visa extension term, or extension will be capped at passport expiry.' }, { k: '4. 체류자격 및 직종 (Visa Status)', v: 'E-9 (비전문취업) / 직종: 제조업 기계 조작원', tip: 'Current visa status and occupation. Ensure your reported job matches the designated industry category permitted under your visa class.' }, { k: '5. 국내 체류지 (Domestic Address)', v: '경기도 화성시 향남읍 발안로 123 / 010-1234-5678', tip: 'Registered address. Must match your residential lease agreement; any unreported address change within 14 days incurs administrative fines.' }, { k: '6. 근무처 / 소속기관 (Employer)', v: '사업체명: (주)대림테크 / 사업자등록번호: 123-45-67890', tip: 'Employer details. For employment visas (E-9, E-7), the registered corporate tax number and physical workplace address must be documented.' }, { k: '7. 수수료 및 정부수입인지 (Fees)', v: '정부수입인지 60,000원 납부 영수증 첨부', tip: 'Application fee. Most visa extensions require 60,000 KRW in government revenue stamps (정부수입인지), payable in cash at the immigration finance desk.' }] },
      { t: 'h', text: 'The four-month application window' },
      { t: 'p', text: 'Under Ministry of Justice regulations, foreign residents may apply for an extension of stay starting **four months prior** to the expiration date printed on the back of their physical Alien Registration Card (외국인등록증). Waiting until the final week before expiry is extremely risky; immigration processing can take several weeks, and unexpected document deficiencies may leave you stranded without lawful status.' },
      { t: 'p', text: 'If your stay expires by even a single day without a submitted application, you instantly transition into illegal stay status (불법체류). Overstaying incurs severe compounding monetary fines and jeopardizes all future Korean visa renewals or permanent residency (F-5) eligibility. Always set calendar alarms at least 90 days before your card expiration date.' },
      { t: 'h', text: 'Assembling the mandatory documentary dossier' },
      { t: 'p', text: 'The unified form is only the cover sheet; immigration adjudicators evaluate your petition based on accompanying official attachments. Depending on your visa category, these supporting documents typically fall into three primary groups: identity, employment or enrollment, and residency.' },
      { t: 'p', text: 'For work visa holders (E-9, E-7, E-2), mandatory attachments include your signed renewal employment contract (표준근로계약서), your company\'s business registration certificate (사업자등록증 사본), and an official Certificate of Income Amount (**소득금액증명원**) issued by the National Tax Service proving taxable earnings. For students (D-2), enrollment certificates and official transcripts demonstrating satisfactory GPA are required.' },
      { t: 'h', text: 'Proof of residency: Preventing administrative rejections' },
      { t: 'p', text: 'Immigration officers rigorously verify where foreign residents sleep at night. To prove your domestic address, you must furnish a certified copy of your residential lease contract (임대차계약서). If your name does not appear directly on the lease—such as when an employer provides company dormitory housing or when living with a roommate—you must submit a **Confirmation of Accommodation Provision** (거주/숙소제공확인서).' },
      { t: 'p', text: 'This accommodation form must be signed by the primary leaseholder or business representative, accompanied by a copy of their National ID card and the underlying building lease. Submitting outdated utility bills or informal handwritten notes will result in immediate document deficiency notices (보완요구서).' },
      { t: 'h', text: 'HiKorea electronic petitions versus branch visits' },
      { t: 'p', text: 'South Korea\'s official immigration portal, **HiKorea** (hikorea.go.kr), allows foreign nationals to submit electronic petitions (전자민원) for many visa categories from home. Applying online saves hours of waiting in crowded branch waiting rooms. Scanned PDF copies of supporting files can be uploaded directly.' },
      { t: 'p', text: 'If your visa type mandates an in-person appearance—such as status changes or initial fingerprint registrations—you must reserve a visit slot (**방문예약**) on HiKorea weeks in advance. Walk-in tickets are no longer issued for routine petitions at major urban branches like Seoul, Incheon, or Suwon. Arrive 15 minutes before your reserved appointment with cash to purchase physical Revenue Stamps (정부수입인지) from the on-site Shinhan or Woori bank counter.' },
      { t: 'h', text: 'Card printing and digital confirmation certificates' },
      { t: 'p', text: 'When your extension is approved during an in-person appointment, the immigration adjudicator feeds your existing plastic Alien Registration Card into a thermal printer behind the counter. The new expiration date is stamped onto the grid on the back of the card within seconds.' },
      { t: 'p', text: 'However, if you apply electronically via HiKorea, the new date is updated in the Ministry of Justice central database, but your physical card remains visually unprinted. In this situation, log into HiKorea to print out the official **Confirmation of Visa Extension** (체류기간 연장허가 확인서). This paper certificate carries legal authority equal to an updated card. Whenever needed, you can also drop by any municipal immigration office to have the new date stamped onto your physical card free of charge.' },
      { t: 'dlg', lines: ['A: 체류기간 연장을 신청하러 왔는데 어떤 서류를 함께 제출해야 하나요?', 'B: 통합신청서와 함께 여권, 외국인등록증, 근로계약서, 소득금액증명원을 제출해 주세요.', 'A: 정부수입인지 수수료는 어디에서 납부하면 됩니까?', 'B: 출입국청사 1층에 있는 은행 창구에서 6만 원 수입인지를 구매해 오시면 됩니다.'] },
      { t: 'h', text: 'Essential visa extension vocabulary' },
      { t: 'ex', ko: '체류기간이 만료되기 전에 하이코리아에서 방문 예약을 신청했습니다.', en: 'Before my period of stay expired, I booked an appointment on HiKorea.' },
      { t: 'ex', ko: '통합신청서의 체류기간 연장허가 항목에 체크 표시를 하고 인적사항을 적었습니다.', en: 'I checked the extension box on the unified form and wrote my personal details.' },
      { t: 'ex', ko: '여권 유효기간이 1년 미만으로 남은 경우 체류기간 연장이 제한될 수 있습니다.', en: 'If less than a year remains on your passport, the extension period may be restricted.' },
      { t: 'ex', ko: '거주지 입증을 위해 임대차계약서 사본과 숙소제공확인서를 함께 제출했습니다.', en: 'To prove residency, I submitted a copy of the lease and accommodation form.' },
      { t: 'ex', ko: '은행 창구에서 정부수입인지를 구입하여 신청서에 영수증을 부착했습니다.', en: 'I purchased revenue stamps at the bank desk and attached the receipt to the form.' },
      { t: 'ex', ko: '전자민원으로 연장 신청을 하면 수수료 10% 감면 혜택을 받을 수 있습니다.', en: 'Filing an extension via electronic petition grants a 10% discount on fees.' },
      { t: 'gram', id: '28-1', note: 'Use this temporal structure when stating critical deadlines, preparatory steps, and statutory time limits that must be observed prior to an event.' },
      { t: 'note', title: 'Immigration Contact Center multi-language assistance', text: 'For questions about required visa extension attachments, eligible quota dates, or HiKorea technical support, dial the Ministry of Justice Immigration Contact Center at 1345 (available in 20 languages). Operating hours are Monday through Friday from 09:00 to 18:00 without reservation.' },
      { t: 'link', href: '/eps-topik/', title: 'EPS-TOPIK Workplace & Administrative Korean', text: 'Practice essential Korean administrative vocabulary and dialogue questions for visa processing and workplace legal rights.' },
    ],
  },
  {
    id: 'korean-work-safety-form-english',
    lang: 'en',
    title: 'Reading a Korean Workplace Safety Checklist: PPE, Hazards, and Stop-Work Rights',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Navigate Korean factory and construction safety documents (작업안전수칙). Learn how PPE mandates, hazard warnings, machine lockout protocols, and stop-work rights protect workers.',
    blocks: [
      { t: 'p', text: 'Every morning across South Korea\'s manufacturing plants, construction sites, and agricultural facilities, teams gather for a pre-shift safety briefing known as **TBM** (Tool Box Meeting). Before heavy presses cycle, cranes lift, or chemicals flow, supervisors present a daily safety checklist and work permit (일일 작업안전 점검표). Signing this document signifies that hazards have been surveyed, protective gear is fitted, and machinery safeguards are functioning.' },
      { t: 'p', text: 'For migrant workers holding E-9 non-professional visas, E-7 technical visas, or H-2 work permits, understanding these safety sheets is literally a matter of life and limb. Korean labor law establishes strict industrial protections that prioritize worker health above production quotas. Below is an annotated breakdown of a standard Korean industrial safety checklist.' },
      { t: 'doc', title: '일일 작업안전 점검표 및 안전작업허가서 (Daily Workplace Safety Checklist)', sub: '(Example — made-up values)', rows: [{ k: '1. 작업장 및 공정명 (Process)', v: '제2가공공장 프레스 가공 라인 (Line 2)', tip: 'Worksite location and mechanical line. Safety protocols vary drastically between mechanical pressing, automated laser cutting, welding, and chemical dipping.' }, { k: '2. 필수 보호구 착용 (Mandatory PPE)', v: '안전모(턱끈 체결), 안전화, 방진마스크, 보안경 착용', tip: 'Personal Protective Equipment. Employers are legally obligated to supply certified safety gear free of charge; working without required gear is strictly prohibited.' }, { k: '3. 작업 전 기계 점검 (Safety Check)', v: '프레스 방호장치(광전자식 센서), 비상정지 스위치 정상 확인', tip: 'Machine safeguard check. Verify that photoelectric sensors and emergency shut-off switches halt equipment instantly before feeding any raw materials.' }, { k: '4. 위험 요소 확인 (Hazards)', v: '협착 위험(끼임), 분진 흡입 위험, 감전 위험 사전 차단', tip: 'Hazard checklist. Pinpoints mechanical pinch points, airborne toxic dusts, or high-voltage risks requiring active interlocks and ventilation.' }, { k: '5. 정비 시 작업 수칙 (LOTO Rule)', v: '기계 점검 및 이물질 제거 시 전원 차단(LOTO) 및 표지 부착', tip: 'Lockout/Tagout (LOTO). Never clear jams or lubricate gears while power is connected. Main circuit breakers must be padlocked and tagged with warning signs.' }, { k: '6. 비상 대피 및 연락망 (Emergency)', v: '사내 안전관리자(내선 119), 관할 119 안전센터', tip: 'Emergency contacts. Memorize the locations of emergency eyewash fountains, chemical spill kits, fire extinguishers, and factory muster points.' }, { k: '7. 근로자 서명 (Worker Signature)', v: '작업자 서명: MINH (안전수칙 교육 이수 완료)', tip: 'Worker acknowledgement signature. Never sign blindly; sign only after the safety foreman explains daily hazards in understandable terms or with pictorial diagrams.' }] },
      { t: 'h', text: 'Mandatory PPE: Your employer\'s legal obligation' },
      { t: 'p', text: 'Under Article 38 of the Occupational Safety and Health Act (산업안전보건법), employers are legally mandated to furnish personal protective equipment (개인보호구) suited to your specific assignment at zero cost to you. If a manager demands that you buy your own steel-toed boots (안전화) or hard hat (안전모) out of your monthly paycheck, that deduction is illegal.' },
      { t: 'p', text: 'Different tasks require specific safety ratings. High-impact overhead environments require a certified hard hat with the chin strap tightly buckled (턱끈 체결). Metal-cutting and woodworking stations mandate safety goggles (보안경) and dust respirators (방진마스크). When handling organic solvents or acidic cleaners, chemical-resistant rubber gauntlets and vapor respirators (방독마스크) are strictly required.' },
      { t: 'h', text: 'Handling hazardous chemicals and MSDS sheets' },
      { t: 'p', text: 'In paint shops, electroplating facilities, plastic molding lines, and agricultural greenhouses, workers handle volatile industrial reagents and toxic solvents. Under Korea\'s chemical safety laws, every container holding hazardous substances must display a GHS pictographic warning label indicating flammability, toxicity, or corrosive properties.' },
      { t: 'p', text: 'Furthermore, a comprehensive **Material Safety Data Sheet** (물질안전보건자료 or MSDS) must be posted in direct sight of the workstation. The MSDS outlines first-aid measures in the event of skin contact or inhalation, proper fire suppression chemicals, and required ventilation procedures. Before opening any chemical vat, inspect the nearest emergency eyewash station (비상 세안기) to confirm water pressure.' },
      { t: 'h', text: 'The deadly risk of machine jams and the LOTO protocol' },
      { t: 'p', text: 'The single most frequent fatal accident type in Korean manufacturing plants is the entanglement or pinch accident (**끼임·협착 사고**). These devastating injuries occur almost exclusively when an operator attempts to dislodge a jammed workpiece, clear metal shavings, or adjust a conveyor belt while the electric motor is energized.' },
      { t: 'p', text: 'Korean safety regulations demand absolute adherence to the **LOTO (Lockout / Tagout)** principle. Whenever entering the machine perimeter for maintenance, power switches must be shut down, locked with a physical padlock, and labeled with a warning sign stating \'Machine Under Inspection\' (**점검 중 조작 금지**). Never bypass or tape over infrared light curtains (방호장치) to speed up assembly cycles.' },
      { t: 'h', text: 'Exercising your legal right to stop dangerous work' },
      { t: 'p', text: 'Under Article 52 of the Occupational Safety and Health Act, every worker in South Korea possesses the statutory **Right to Stop Work** (작업중지권). If you observe an imminent risk of industrial catastrophe—such as unstable scaffolding in high winds, damaged electrical wiring near puddles, defective machine brakes, or toxic gas leaks—you have the legal authority to halt operations immediately and evacuate to a safe zone.' },
      { t: 'p', text: 'The law explicitly protects workers who invoke this right: employers are prohibited from firing, disciplining, withholding wages, or discriminating against any employee who stops work due to reasonable safety fears. Immediately report the hazardous condition to your company safety officer (안전관리자) or union representative.' },
      { t: 'h', text: 'Industrial accident insurance (산재보험) covers everyone' },
      { t: 'p', text: 'If an injury occurs on the job or while commuting directly between home and factory, you are fully shielded by Industrial Accident Compensation Insurance (산업재해보상보험). This state-backed insurance covers 100 percent of hospital treatment, rehabilitation therapy, and pays 70 percent of your average daily wage throughout your temporary disability leave (**휴업급여**).' },
      { t: 'p', text: 'Crucially, Korean industrial accident insurance applies regardless of fault, regardless of whether your employer consents, and regardless of your visa status. Even undocumented foreign workers are fully eligible for industrial accident compensation without being handed over to immigration authorities during medical recovery.' },
      { t: 'dlg', lines: ['A: 반장님, 3번 프레스 기계의 안전 센서가 작동하지 않습니다.', 'B: 센서가 고장 났으면 기계를 가동하면 안 됩니다. 즉시 전원을 끄세요.', 'A: 수리 기사가 올 때까지 작업을 중단하고 다른 공정을 진행할까요?', 'B: 맞습니다. 수리가 완료되어 안전 점검표를 다시 작성하기 전까지는 절대 작동 금지입니다.'] },
      { t: 'h', text: 'Essential workplace safety vocabulary' },
      { t: 'ex', ko: '작업장에 들어서기 전에 안전모 턱끈을 조이고 안전화를 반드시 착용해야 합니다.', en: 'Before entering the worksite, fasten your helmet strap and put on safety boots.' },
      { t: 'ex', ko: '기계 점검 중에는 전원을 차단하고 조작 금지 표지판을 부착해야 합니다.', en: 'During machine inspection, cut the power and affix an operation prohibition sign.' },
      { t: 'ex', ko: '위험한 상황이 발생했을 때는 작업중지권을 발동하고 안전한 곳으로 대피하세요.', en: 'When a dangerous situation occurs, invoke stop-work authority and evacuate safely.' },
      { t: 'ex', ko: '기계에 손이 끼이는 협착 사고를 방지하기 위해 방호장치를 절대 해제하지 마세요.', en: 'Never disable safety guards in order to prevent mechanical pinch-point accidents.' },
      { t: 'ex', ko: '업무 중 부상을 당한 경우 외국인 근로자도 산재보험 혜택을 전액 받을 수 있습니다.', en: 'Foreign workers who suffer on-the-job injuries are fully covered by accident insurance.' },
      { t: 'ex', ko: '일일 안전점검표에 적힌 주의사항을 이해한 후 본인 이름을 서명했습니다.', en: 'After understanding the precautions on the daily safety checklist, I signed my name.' },
      { t: 'gram', id: '30-5', note: 'Use this prohibition structure to emphasize non-negotiable safety rules, prohibited behaviors, and hazardous actions that must never occur in the workplace.' },
      { t: 'note', title: 'Industrial safety hotlines and accident reporting', text: 'To report hazardous factory conditions, uncertified machinery, or employer safety violations anonymously, call the Korea Occupational Safety and Health Agency (KOSHA) at 1644-4500 or the Ministry of Employment and Labor hotline at 1350. For industrial injury compensation claims, contact the Korea Workers\' Compensation & Welfare Service at 1588-0075.' },
      { t: 'link', href: '/eps-topik/', title: 'EPS-TOPIK Industrial Safety Practice', text: 'Review official safety signs, equipment terms, and emergency commands tested on the EPS-TOPIK employment exam.' },
    ],
  },
  {
    id: 'korean-phone-contract-english',
    lang: 'en',
    title: 'Reading a Korean Mobile Phone Contract: Plans, Commitments, and Penalties',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Understand your Korean mobile phone contract (통신 가입신청서). Learn how contract periods (약정기간), terminal installment fees, early cancellation penalties, and MVNOs work.',
    blocks: [
      { t: 'p', text: 'In South Korea, a mobile phone number is vastly more than a communication tool—it serves as your universal digital national identity. Every online banking transfer, grocery delivery order, parcel tracking request, and government immigration portal relies on telecom-based identity verification (휴대폰 본인인증). Because this verification system requires an active phone line registered to your exact legal name, signing a mobile subscription agreement (이동통신 가입신청서) is an essential milestone.' },
      { t: 'p', text: 'However, commercial retail shops often present complex multi-page service agreements packed with jargon regarding installment financing, optional add-on services, and contractual lock-in periods. Understanding the fine print ensures you select the most economical plan while steering clear of surprise cancellation penalties. Below is an annotated breakdown of a standard Korean mobile phone contract.' },
      { t: 'doc', title: '이동통신 가입신청서 및 약정 확인서 (Mobile Phone Subscription Agreement)', sub: '(Example — made-up values)', rows: [{ k: '1. 가입자 정보 (Subscriber)', v: 'NGUYEN VAN HAI / 971105-5******', tip: 'Subscriber name and Alien Registration Number. Must match your ARC letter-for-letter to enable mandatory PASS digital identity verification.' }, { k: '2. 가입 요금제 (Monthly Plan)', v: '5G 베이직 (월 55,000원 / 데이터 15GB + 1Mbps 무제한)', tip: 'Base monthly tariff. Pay close attention to high-speed data allowances and throttled safety speeds (QoS) once monthly data caps are exhausted.' }, { k: '3. 약정 유형 (Commitment)', v: '선택약정할인 (24개월 약정 / 월 25% 기본료 할인)', tip: 'Contractual commitment. Choose between upfront device subsidies (공시지원금) or monthly 25 percent selective plan discounts (선택약정할인).' }, { k: '4. 단말기 할부 원금 및 수수료', v: '출고가 1,200,000원 (24개월 할부 / 연 5.9% 할부이자)', tip: 'Handset financing details. Financing a smartphone across 24 or 36 months incurs an annual financing interest fee of 5.9 percent.' }, { k: '5. 부가서비스 (Optional Add-ons)', v: '단말기 파손보험 (월 4,500원), 컬러링 (월 990원)', tip: 'Value-added services. Retail agencies frequently bundle temporary paid insurances during signup; verify when you can cancel them penalty-free.' }, { k: '6. 중도 해지 할인반환금 (Penalties)', v: '약정 만료 전 해지 시 잔여 약정 기간 비례 반환금 청구', tip: 'Early termination penalty (위약금). Canceling service, porting numbers, or leaving Korea before the contract term matures triggers penalty clawbacks.' }, { k: '7. 납부 방법 (Billing & Payment)', v: '신한은행 자동이체 (매월 25일 출금)', tip: 'Payment method. Can be linked to automatic bank transfer (자동이체), domestic credit cards, or foreign resident check cards.' }] },
      { t: 'h', text: 'The power of phone identity verification (본인확인)' },
      { t: 'p', text: 'In South Korea, your mobile phone is an official electronic signature. Through the nationwide **PASS** application or simple SMS verification codes (문자 본인확인), service providers verify that you are the genuine account holder. To ensure this works seamlessly, your telecom subscription must be registered under your physical Alien Registration Card (ARC), not a temporary tourist passport.' },
      { t: 'p', text: 'If you initially purchased a 90-day prepaid SIM using your passport upon arrival, visit an official carrier retail branch the moment your physical ARC is issued. Request an **Alien Registration Information Update** (외국인등록번호 명의변경/실명전환). This simple administrative step connects your existing phone number directly to your registered legal alien identity.' },
      { t: 'h', text: 'Big Three carriers versus Budget Phone MVNOs (알뜰폰)' },
      { t: 'p', text: 'The Korean telecommunications landscape is dominated by the \'Big Three\' Mobile Network Operators (MNOs): SK Telecom (SKT), KT, and LG Uplus (LGU+). While they operate physical customer centers and offer extensive membership perks (멤버십 할인), their monthly plans generally range between 50,000 KRW and 90,000 KRW with two-year mandatory contracts.' },
      { t: 'p', text: 'For budget-conscious international residents, Mobile Virtual Network Operators (MVNOs), widely called **알뜰폰** (Affordable Phones), offer significant savings. MVNOs rent transmission towers directly from the Big Three, guaranteeing identical 4G LTE and 5G call quality and network speeds for half the price—often between 15,000 KRW and 30,000 KRW per month. Best of all, most MVNO plans are SIM-only (USIM 요금제) with zero contractual lock-in periods.' },
      { t: 'h', text: 'Handset subsidies versus 25% monthly plan discounts' },
      { t: 'p', text: 'When buying a new smartphone through a major carrier, Korean law gives you an either-or choice regarding discounts. Option A is the Device Subsidy (**공시지원금**), which provides an upfront cash discount off the retail purchase price of the phone. Option B is the Selective Contract Discount (**선택약정할인**), which deducts exactly 25 percent off your monthly plan fee every billing cycle for 12 or 24 months.' },
      { t: 'p', text: 'In almost all cases, selecting the 25 percent monthly discount yields much larger cumulative savings over two years, especially if you enroll in high-data or unlimited plans. Furthermore, if you bring an unlocked smartphone purchased overseas or bought outright from manufacturers (**자급제폰**), you can immediately sign up for the 25 percent selective discount without buying any new equipment.' },
      { t: 'h', text: 'Verifying device eligibility via IMEI lookups' },
      { t: 'p', text: 'Before bringing a second-hand smartphone or overseas device into a Korean telecom shop, check its 15-digit International Mobile Equipment Identity (IMEI) number. Dialing *#06# on your device keypad displays the IMEI instantly. You can enter this sequence into the official Korean Association for ICT Promotion portal (imei.kr) to verify two critical safety points.' },
      { t: 'p', text: 'First, the system verifies that the handset is not flagged as lost or stolen (분실·도난 여부 확인). Second, it verifies whether the handset is eligible for the 25 percent monthly plan discount (25% 요금할인 대상 단말기 조회). If a previous owner enrolled the device in an unfinished 24-month contract, the system will block selective discounts until the original obligation is formally resolved.' },
      { t: 'h', text: 'Early cancellation penalties and departing Korea' },
      { t: 'p', text: 'Before signing a 24-month contract, evaluate how long you plan to remain in South Korea. If your work visa or study program concludes in 12 months, signing a two-year contract is risky. Terminating the contract prematurely triggers an **Early Termination Penalty** (위약금 or 할인반환금).' },
      { t: 'p', text: 'Under Korean telecom formulas, the carrier claws back the monthly 25 percent discounts you enjoyed during the earlier months of the contract. Additionally, any remaining installments on your handset hardware balance must be paid in full upon cancellation. If your visa duration is under two years, opt for a 12-month selective contract or choose an uncontracted MVNO SIM plan.' },
      { t: 'dlg', lines: ['A: 자급제 휴대폰을 가지고 있는데 요금 할인을 받을 수 있나요?', 'B: 네, 선택약정할인을 신청하시면 매달 요금의 25%를 할인받으실 수 있습니다.', 'A: 1년 약정과 2년 약정 중에서 선택할 수 있나요?', 'B: 네, 체류 기간에 맞춰 1년 약정을 선택하셔도 동일하게 25% 할인이 적용됩니다.'] },
      { t: 'h', text: 'Essential telecom vocabulary' },
      { t: 'ex', ko: '외국인등록증 발급 후 통신사에 방문하여 여권 명의를 등록증 명의로 전환했습니다.', en: 'After receiving my ARC, I visited the telecom branch to switch my passport identity to my ARC.' },
      { t: 'ex', ko: '알뜰폰 요금제는 약정 기간 없이 저렴한 기본료로 통신 서비스를 이용할 수 있습니다.', en: 'MVNO budget plans let you use telecom services at low rates with no commitment period.' },
      { t: 'ex', ko: '선택약정할인을 통해 매달 이동통신 기본요금의 25%를 감면받고 있습니다.', en: 'Through the selective discount, I receive a 25% monthly reduction off my base telecom bill.' },
      { t: 'ex', ko: '약정 기간 만료 전에 해지할 경우 누적된 할인반환금이 청구될 수 있습니다.', en: 'If you terminate before contract expiration, accumulated discount penalties may be billed.' },
      { t: 'ex', ko: '휴대폰 본인인증을 통과해야 한국의 주요 온라인 서비스에 가입할 수 있습니다.', en: 'You must pass mobile identity verification to sign up for major Korean online services.' },
      { t: 'ex', ko: '자급제 단말기를 구입하면 통신사 약정이나 부가서비스 가입 의무가 없습니다.', en: 'Buying an unlocked phone frees you from telecom contract terms or required add-ons.' },
      { t: 'gram', id: '39-3', note: 'Use this concessive grammar pattern when discussing plan terms, contract durations, and scenarios where penalties apply regardless of circumstances.' },
      { t: 'note', title: 'Telecom dispute mediation and IMEI verification', text: 'To verify if an unlocked phone qualifies for the 25% selective discount, check its IMEI at the Korea Association for ICT Promotion portal (imei.kr). For unfair retail sales practices, unauthorized contracts, or penalty disputes, contact the Korea Communications Commission helpline at 1335.' },
      { t: 'link', href: '/course/', title: 'Everyday Korean Practical Dialogues', text: 'Learn practical Korean dialogues for shopping, telecom agencies, electronic registrations, and local services.' },
    ],
  },
  {
    id: 'korean-delivery-text-english',
    lang: 'en',
    title: 'Reading Korean Delivery Messages: Tracking, Drop-Off Requests, and Locker Codes',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Master Korean parcel delivery notifications (택배 문자). Learn how to track shipments, specify drop-off locations, retrieve packages from smart lockers, and contact couriers.',
    blocks: [
      { t: 'p', text: 'South Korea is globally renowned for its hyper-efficient logistics networks, where online orders placed late at night arrive at your doorstep before sunrise. Whether you order fresh groceries via dawn delivery (새벽배송) or household goods through regular parcel services, communication between couriers and customers is maintained through automated text messages and KakaoTalk notifications (알림톡).' },
      { t: 'p', text: 'For foreign residents who cannot read Korean rapidly, deciphering shipping alerts, building entrance access codes, and locker combination pins can mean the difference between a smooth delivery and a missing parcel. Below is an annotated breakdown of a standard Korean parcel delivery notification.' },
      { t: 'doc', title: 'CJ대한통운 / 우체국택배 배송 알림톡 (Parcel Delivery Notice)', sub: '(Example — made-up values)', rows: [{ k: '1. 운송장번호 (Waybill No.)', v: '6849-2104-5821 (우체국택배)', tip: 'Tracking or waybill number. Enter these digits into Korean search engines (Naver or Daum) to view real-time transit scans and assigned dispatch hubs.' }, { k: '2. 배송 예정 시간 (Est. Arrival)', v: '2026.10.15 14:00 ~ 16:00 배송 예정', tip: 'Estimated delivery window. Couriers organize route stops sequentially; adverse weather or high parcel volume may slightly alter arrival times.' }, { k: '3. 배송 희망 장소 (Location)', v: '문 앞 (공동현관 비밀번호: #1234*)', tip: 'Drop-off spot. Popular options include front door (문 앞), security office (경비실), smart electronic locker (무인택배함), or in-person handover (직접 수령).' }, { k: '4. 공동현관 출입정보 (Keypad)', v: '호출버튼 + 1234 + 종버튼 (Keypad info)', tip: 'Building common entrance passcode. Crucial for villas and officetels; without this access sequence, drivers cannot reach your upper apartment door.' }, { k: '5. 부재 시 위탁 장소 (Backup)', v: '경비실 위탁 (부재 시)', tip: 'Contingency instructions. If the courier cannot access the corridor or concerns exist regarding outdoor theft, the parcel is deposited with the building concierge.' }, { k: '6. 배송기사 연락처 (Courier)', v: '김철수 기사님 (010-9876-5432)', tip: 'Assigned courier phone number. Drivers manage hundreds of boxes daily; sending a polite, short text message is far more effective than telephone calls.' }, { k: '7. 배송 완료 사진 (Photo Proof)', v: '[사진 확인 링크 첨부]', tip: 'Delivery completion photo link. Displays the parcel placed outside your door with the unit number clearly captured to eliminate delivery disputes.' }] },
      { t: 'h', text: 'The language of Korean parcel tracking' },
      { t: 'p', text: 'When you buy items through Korean e-commerce platforms like Coupang, Naver Shopping, or Gmarket, you will receive real-time status updates at each logistics milestone. The progression begins with **상품준비중** (preparing shipment), moves to **집화완료** (picked up by courier), enters the regional consolidation hub (**간선상하차**), and finally switches to **배송출발** (out for delivery).' },
      { t: 'p', text: 'On the morning of the delivery date, an automated message arrives stating your estimated delivery timeframe (배송 예정 시간). At this juncture, the message usually contains an interactive link allowing you to update delivery preferences or provide temporary entrance codes if you will not be home.' },
      { t: 'h', text: 'Selecting drop-off spots: Front door versus security desks' },
      { t: 'p', text: 'In South Korea, unattended doorstep delivery (**문 앞 배송**) is standard practice due to exceptionally low petty theft rates and widespread CCTV surveillance in residential hallways. However, if your building lacks an elevator, does not have security cameras, or opens directly onto an exposed public street, you may prefer safer alternatives.' },
      { t: 'p', text: 'You can instruct the courier to deposit parcels at the **경비실** (building security office), where guards log boxes into a ledger. In single-family residential alleys or low-rise villas without guards, some residents request items to be tucked inside the outdoor fire hydrant box (**소화전 함**) or behind the exterior shoe cabinet (**신발장 안**) to keep them out of public view.' },
      { t: 'h', text: 'Navigating smart parcel lockers (무인택배함)' },
      { t: 'p', text: 'Many modern residential complexes, officetels, and municipal subway stations feature automated electronic parcel lockers known as **무인택배함**. If a courier drops your package in a smart locker, you will receive an SMS containing two vital pieces of information: the locker cabinet number (**보관함 번호**) and a temporary four- to six-digit passcode (**비밀번호**).' },
      { t: 'p', text: 'To retrieve your parcel, approach the central touch kiosk, tap **물품 찾기** (Retrieve Item), type in your apartment unit number, enter the designated locker number, and key in the secret passcode. Some commercial lockers enforce a free storage window of 24 to 48 hours; exceeding this period incurs small daily storage penalties.' },
      { t: 'h', text: 'Convenience store pickup networks and managing returns' },
      { t: 'p', text: 'If you live alone or frequently travel for work, receiving home deliveries can feel inconvenient. South Korea\'s omnipresent 24-hour convenience store chains—notably GS25 and CU—offer dedicated branch pickup services known as **반값택배** (Half-Price Delivery) or **알뜰택배**. When ordering online, you can designate a neighborhood store branch as the delivery destination; the store clerks hold your box behind the counter until you present the barcode on your smartphone.' },
      { t: 'p', text: 'Furthermore, returning unwanted purchases (반품) is remarkably straightforward. Most e-commerce mobile applications allow you to request automated return pickup (**반품 회수 요청**). You simply re-tape the original parcel box, write your order number on the exterior carton, and leave it outside your apartment front door before 09:00 AM on the scheduled pickup morning. The courier collects the package and leaves an automated pickup receipt via text.' },
      { t: 'h', text: 'Etiquette for contacting couriers and resolving lost parcels' },
      { t: 'p', text: 'Korean couriers handle grueling delivery quotas. If you must adjust delivery instructions or ask about a delayed box, avoid calling repeatedly while they are driving or carrying heavy packages up staircases. Instead, send a brief, courteous text message including your address and unit number.' },
      { t: 'p', text: 'If a notification announces **배송 완료** (delivery completed) but your parcel is nowhere to be found, check the photo proof link first. It may turn out the box was placed in front of your neighbor\'s door or left with security. If the item was genuinely misdelivered or lost, notify the shopping platform customer service center (고객센터) immediately to initiate an insurance reimbursement or complimentary replacement.' },
      { t: 'dlg', lines: ['A: 기사님, 오늘 배송 예정인 택배를 문 앞에 두고 가 주시겠어요?', 'B: 네, 알겠습니다. 공동현관 비밀번호를 문자로 남겨 주시면 올라가겠습니다.', 'A: 공동현관 비밀번호는 #1234* 입니다. 안전하게 배송 부탁드립니다.', 'B: 확인했습니다. 문 앞에 배송 후 완료 사진을 전송해 드리겠습니다.'] },
      { t: 'h', text: 'Essential delivery vocabulary' },
      { t: 'ex', ko: '운송장번호를 택배사 웹사이트에 입력하여 실시간 배송 위치를 조회했습니다.', en: 'I entered the tracking number on the courier website to view the real-time location.' },
      { t: 'ex', ko: '부재 시 물품을 문 앞이나 경비실에 보관해 달라고 요청했습니다.', en: 'I requested the parcel to be left at the front door or security office if absent.' },
      { t: 'ex', ko: '공동현관 비밀번호를 정확하게 기재해야 기사님이 세대 앞까지 올라올 수 있습니다.', en: 'You must record the entrance code correctly so the courier can reach your door.' },
      { t: 'ex', ko: '무인택배함 보관 문자에 적힌 인증번호를 입력하고 물건을 찾았습니다.', en: 'I entered the passcode from the smart locker text message and retrieved the parcel.' },
      { t: 'ex', ko: '배송 완료 알림톡에 첨부된 사진을 통해 물품 도착 여부를 확인했습니다.', en: 'I verified the item arrival through the photo attached to the completion notice.' },
      { t: 'ex', ko: '택배가 오배송된 경우 즉시 쇼핑몰 고객센터에 연락하여 처리해야 합니다.', en: 'If a parcel is misdelivered, contact the shopping mall customer center immediately.' },
      { t: 'gram', id: '33-1', note: 'Use this polite request structure when communicating delivery instructions, drop-off locations, or assistance requests to service providers.' },
      { t: 'note', title: 'Major courier customer service hotlines', text: 'For parcel tracking inquiries or lost item investigations, call major carriers directly: CJ Logistics (1588-1255), Korea Post Parcel (1588-1300), Hanjin Logistics (1588-0011), or Lotte Global Logistics (1588-2121). For unresolved consumer compensation disputes, dial 1372 (Korea Consumer Agency).' },
      { t: 'link', href: '/course/', title: 'Situational Korean Daily Life Courses', text: 'Practice realistic dialogues and communication patterns for shopping, postal services, and neighborhood interactions.' },
    ],
  },
  {
    id: 'korean-maintenance-bill-english',
    lang: 'en',
    title: 'Reading a Korean Apartment Maintenance Bill: General Fees, Heating, and Electricity',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Demystify your monthly Korean apartment maintenance statement (관리비 고지서). Learn how common fees, electricity, water, city gas heating, and payment deadlines work.',
    blocks: [
      { t: 'p', text: 'Every month, residential tenants in South Korea receive an itemized building maintenance statement, commonly termed a **관리비 고지서** (maintenance bill). Whether slipped under your front door or deposited into your lobby mailbox, this document details building management costs alongside your personal electricity, water, and heating consumption.' },
      { t: 'p', text: 'For newcomers unfamiliar with Korean communal housing systems, deciphering the difference between shared common fees and private utility usage can prevent costly surprises. Below is an annotated breakdown of a standard Korean apartment and officetel maintenance invoice.' },
      { t: 'doc', title: '아파트 관리비 및 사용료 납부고지서 (Apartment Maintenance Bill)', sub: '(Example — made-up values)', rows: [{ k: '1. 동·호수 및 부과년월', v: '104동 702호 / 2026년 10월분', tip: 'Building number, unit number, and billing cycle. Maintenance bills reflect resource usage from the previous calendar month.' }, { k: '2. 일반관리비 (General Management)', v: '52,400원', tip: 'Shared administrative expenses. Covers administrative office staff salaries, computer maintenance, insurance premiums, and common supplies.' }, { k: '3. 청소비 및 경비비 (Cleaning & Security)', v: '31,800원', tip: 'Communal upkeep and security. Covers stairwell sanitation, waste disposal management, security guard patrols, and complex lighting.' }, { k: '4. 세대 전기료 (Household Electricity)', v: '28,650원 (사용량: 185 kWh)', tip: 'Individual electricity charge. Measured by your home meter. Korea enforces progressive tariff tiers where high consumption triggers premium per-unit rates.' }, { k: '5. 세대 수도료 (Household Water)', v: '14,200원 (사용량: 12 ㎥)', tip: 'Individual water consumption. Combines municipal clean water supply and municipal sewage processing fees based on cubic meters used.' }, { k: '6. 세대 난방비 및 온수비 (Heating)', v: '41,500원', tip: 'Radiant floor heating (난방) and hot tap water (급탕). Present on bills in district or central heating complexes; individual boilers receive separate gas bills.' }, { k: '7. 납기 내 금액 및 납부기한', v: '168,550원 / 2026.11.30까지', tip: 'Total due and payment deadline. Missing this date incurs an automatic 2 percent late surcharge (연체료) added to the subsequent month\'s invoice.' }] },
      { t: 'h', text: 'Shared building overhead versus individual household consumption' },
      { t: 'p', text: 'Korean maintenance invoices are divided into two distinct sections: shared communal costs (공용 관리비) and individual consumption charges (개별 사용료). Common maintenance fees are apportioned across all residents based on their apartment unit\'s registered floor area (전용면적). These include general management, elevator electricity, hallway lighting, communal disinfection, and fire safety inspections.' },
      { t: 'p', text: 'Individual consumption charges reflect your personal lifestyle. Hallway meter readers inspect your private dials every month to record kilowatt-hours of power, cubic meters of water, and gigacalories of district heating. Being conscious of your daily consumption directly curbs this portion of the bill.' },
      { t: 'h', text: 'Electricity billing and the progressive tariff trap' },
      { t: 'p', text: 'Korea Electric Power Corporation (KEPCO) applies a progressive tariff structure (누진제) to residential electricity. Consumption is divided into three volume tiers. If your household remains in Tier 1 (under 200 kWh per month), electricity is inexpensive. However, pushing past Tier 2 (over 400 kWh) causes the per-kilowatt rate to jump dramatically.' },
      { t: 'p', text: 'During sweltering summer months, running older air conditioners on maximum blast 24 hours a day can catapult your household into Tier 3, resulting in bills that double or triple unexpectedly. Using energy-saving inverter units and setting thermostats between 25 and 26 degrees Celsius keeps consumption within affordable brackets.' },
      { t: 'h', text: 'Heating systems: District heating versus individual city gas' },
      { t: 'p', text: 'South Korean homes use **ondol** (온돌), a traditional radiant underfloor heating system. The mechanism powering your floor depends on the building type. Modern large apartment complexes frequently use District Heating (지역난방), where hot water piped from regional plants warms floors and provides domestic tap water; this fee appears directly on your main apartment maintenance bill.' },
      { t: 'p', text: 'In villas, officetels, and studio flats (원룸), homes usually feature individual gas boilers (개별난방). In these properties, your maintenance bill covers only common upkeep and water, while heating and cooking fuel arrive via a separate monthly City Gas (도시가스) envelope. In winter, never turn the boiler off completely when leaving for work; switch it to **Out-of-Home Mode** (외출 모드) to prevent pipes from freezing (동파) while avoiding the surge in fuel needed to reheat freezing water.' },
      { t: 'h', text: 'Settling bills: Virtual accounts, auto-debit, and payment deadlines' },
      { t: 'p', text: 'At the bottom of your bill, the management office prints dedicated Virtual Bank Accounts (가상계좌) under major banks like Shinhan, Woori, and KB. You can pay via mobile banking transfer, register for monthly automatic bank withdrawal (자동이체), or pay at convenience store registers by scanning the printed barcode before the deadline (납부기한).' },
      { t: 'p', text: 'Missing the deadline incurs a 2 percent late surcharge (연체료). Furthermore, prolonged utility arrears can lead to service suspensions. If you plan to travel abroad for several weeks, ensure your auto-debit account has sufficient funds to avoid unpaid balances.' },
      { t: 'h', text: 'Moving out: Claiming your Long-Term Repair Reserve refund' },
      { t: 'p', text: 'Here is a crucial money-saving tip every renter in Korea must know: inspect your bill for an item called **장기수선충당금** (Long-Term Repair Reserve Fund). Under the Housing Act, this fund finances major building structural restorations like exterior painting and elevator replacements. By law, this is the legal property owner\'s obligation, not the tenant\'s.' },
      { t: 'p', text: 'Because the management office bills it alongside monthly maintenance for convenience, tenants pay it upfront. When your lease terminates and you move out, request a payment certificate (장기수선충당금 납부확인서) from the management office. Hand this document to your landlord, and they are legally required to reimburse the cumulative sum—often amounting to several hundred thousand won—directly to you in cash or bank transfer.' },
      { t: 'dlg', lines: ['A: 이번 달 관리비 고지서에 가상계좌 번호가 적혀 있는데 모바일로 이체하면 되나요?', 'B: 네, 고지서에 표시된 가상계좌로 납부기한 전까지 정확한 금액을 입금하시면 됩니다.', 'A: 매달 계좌이체하기 번거로운데 자동이체 신청도 가능한가요?', 'B: 관리사무소에 방문하시거나 거래 은행 앱에서 관리비 자동이체를 신청하실 수 있습니다.'] },
      { t: 'h', text: 'Essential maintenance bill vocabulary' },
      { t: 'ex', ko: '관리비 고지서에 명시된 납부기한 내에 지정된 가상계좌로 입금해야 합니다.', en: 'You must transfer payment to the designated virtual account within the deadline on the bill.' },
      { t: 'ex', ko: '여름철 에어컨을 과도하게 사용하면 누진세가 적용되어 전기 요금이 급증합니다.', en: 'Excessive air conditioner use in summer triggers progressive rates, spiking power bills.' },
      { t: 'ex', ko: '겨울철 외출할 때는 보일러를 외출 모드로 설정하여 배관 동파를 예방하세요.', en: 'When going out in winter, set the boiler to out-of-home mode to prevent frozen pipes.' },
      { t: 'ex', ko: '이사할 때 관리사무소에서 중간관리비 영수증을 받아 정산해야 합니다.', en: 'When moving out, obtain an intermediate maintenance bill from the office to settle costs.' },
      { t: 'ex', ko: '임차인은 퇴거 시 집주인에게 장기수선충당금 반환을 청구할 권리가 있습니다.', en: 'Tenants have the legal right to claim a refund of the repair reserve fund upon moving out.' },
      { t: 'ex', ko: '도시가스 요금은 아파트 관리비와 별도로 고지서가 발송됩니다.', en: 'City gas charges are billed via a separate invoice from the apartment maintenance bill.' },
      { t: 'gram', id: '30-3', note: 'Use this structure when expressing mandatory civic obligations, payment deadlines, and household maintenance responsibilities.' },
      { t: 'note', title: 'Utility hotlines and landlord dispute channels', text: 'For electricity inquiries and progressive tier consultations, call KEPCO at 123. For city gas concerns or boiler leak checks, contact your regional city gas provider printed on the gas bill. For unresolved maintenance fee disputes, ask the management office (관리사무소) for an itemized explanation first, then contact the housing department of your district office (구청).' },
      { t: 'link', href: '/course/', title: 'Everyday Korean Living Skills', text: 'Explore step-by-step practical guides and situational Korean lessons for managing apartments, groceries, and domestic life.' },
    ],
  },
  {
    id: 'korean-bank-account-form-english',
    lang: 'en',
    title: 'Opening a Korean Bank Account: Application Forms, ARC Rules, and Limit Accounts',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Step-by-step walkthrough of opening a bank account in South Korea. Learn how to complete the application form, overcome limit account (한도제한계좌) caps, and set up mobile banking.',
    blocks: [
      { t: 'p', text: 'Establishing a domestic commercial bank account is one of the very first financial milestones for any international resident arriving in South Korea. Without an active local bank account, receiving monthly wages, transferring apartment deposits, setting up recurring utility auto-debits, and purchasing public transit passes becomes nearly impossible.' },
      { t: 'p', text: 'However, South Korea enforces stringent anti-fraud regulations and the Real-Name Financial Transactions Act (금융실명제). To open an account without multiple frustrating trips to the teller window, you must understand the mandatory customer questionnaire, identity verification rules, and documentation needed to lift restrictive daily transfer caps. Below is an annotated breakdown of a standard Korean bank account application form.' },
      { t: 'doc', title: '입출금 예금 통장 개설 신청서 (Bank Account Application Form)', sub: '(Example — made-up values)', rows: [{ k: '1. 성명 (Full Legal Name)', v: 'TRAN VAN MINH', tip: 'Full name. Must match the exact character sequence, capital lettering, and word spacing printed on your Alien Registration Card (ARC) and passport.' }, { k: '2. 실명확인번호 (ARC Number)', v: '960814-5******', tip: 'Alien Registration Number. Bank tellers query the Ministry of Justice real-time immigration verification system to validate your lawful stay.' }, { k: '3. 자택 주소 및 연락처', v: '경기도 수원시 팔달구 매산로 15, 201호 / 010-1234-5678', tip: 'Domestic address and phone number. Your mobile phone must be registered under your own name and ARC to enable digital SMS identity verification.' }, { k: '4. 직업 및 직장 정보 (Employer)', v: '대한기계공업 (주) / 031-987-6543', tip: 'Employer name and contact. Crucial for establishing account legitimacy and proving eligibility for unrestricted salary deposit accounts.' }, { k: '5. 거래 목적 (Account Purpose)', v: '급여 수령 및 일상 생활비 지출', tip: 'Financial purpose. Selecting salary receipt (급여 수령) requires supporting evidence such as an employment contract or certificate of employment.' }, { k: '6. 자금 원천 (Source of Funds)', v: '근로 소득 (Monthly Earned Income)', tip: 'Source of funds. Mandatory compliance item under the Act on Reporting and Using Specified Financial Transaction Information to combat money laundering.' }, { k: '7. 전자금융 및 체크카드 신청', v: '스마트폰 뱅킹 신청 / 후불교통 체크카드 발급', tip: 'Digital banking & debit card. Opting for mobile banking and a debit card with postpaid transit functionality (후불교통) simplifies subway and bus commutes.' }] },
      { t: 'h', text: 'The Real-Name Financial System and the 100% name match rule' },
      { t: 'p', text: 'Under Korea\'s Real-Name Financial Transactions Act, financial institutions are legally barred from opening accounts under nicknames, shortened initials, or unverified aliases. For foreign nationals, your legal name in banking databases must match your physical Alien Registration Card down to the single space. If your passport displays middle names, ensure the teller enters them in the identical sequence.' },
      { t: 'p', text: 'A tiny spelling discrepancy will prevent you from completing telecom identity authentication (본인확인). Because Korean online shopping portals, food delivery apps, and mobile payments authenticate identity by comparing your telecom subscriber name with bank records, maintaining perfect name synchronization across your alien registration, SIM card, and bank account is critical.' },
      { t: 'h', text: 'Conquering the \'Limit Account\' (한도제한계좌) obstacle' },
      { t: 'p', text: 'To curb voice phishing syndicates and illegal account trafficking, Korean regulators require banks to classify all newly opened checking accounts as **Transaction Limit Accounts** (한도제한계좌) unless definitive proof of financial purpose is furnished. In a limit account, your daily electronic transfers via smartphone banking and ATM withdrawals are capped between 300,000 KRW and 1,000,000 KRW.' },
      { t: 'p', text: 'While 300,000 KRW suffices for grocery shopping, it makes paying monthly rent or wiring money to family back home virtually impossible. To unlock normal account limits on day one, bring proof of purpose (금융거래 목적 확인서류). For employed workers, present your signed standard employment contract (근로계약서), a recent certificate of employment (재직증명서), or company business registration certificate (사업자등록증 사본).' },
      { t: 'h', text: 'Alternative methods to lift transaction limits later' },
      { t: 'p', text: 'If you are an international student, job seeker (D-10), or working holiday visa holder without an immediate employment certificate, your initial account will be opened as a limit account. Do not panic; you can upgrade the account after establishing a regular transaction pattern.' },
      { t: 'p', text: 'Most commercial banks will lift transfer restrictions if you maintain three consecutive months of automatic salary transfers (급여이체), set up recurring automated utility debits (공과금 자동이체) for phone or electricity bills, or demonstrate consistent card spending on your linked debit card. Once these criteria are met, visit the branch with your ARC and bankbook (통장) to remove the ceiling.' },
      { t: 'h', text: 'Designating your foreign exchange bank for overseas remittances' },
      { t: 'p', text: 'Sending money back home to support family or repay student loans requires compliance with South Korea\'s Foreign Exchange Transactions Act (외국환거래법). Under these laws, every resident foreign national must select and designate a single commercial bank branch as their **Designated Foreign Exchange Bank** (거래외국환은행 지정).' },
      { t: 'p', text: 'When opening your account, ask the bank clerk to complete this designation on the spot. You will need to show your passport, ARC, and employment contract proving earned income in Korea. Once registered, you gain access to streamlined digital remittance channels with significantly discounted exchange rates, lower wire transfer fees, and the ability to send funds 24/7 directly from your banking smartphone application without making monthly branch visits.' },
      { t: 'h', text: 'Check cards, transit chips, and digital certificates' },
      { t: 'p', text: 'When completing the application, always request a **Check Card** (체크카드)—the Korean equivalent of a Visa or Mastercard debit card. Ask the teller specifically for a card with built-in postpaid transit capabilities (후불교통카드). This allows you to tap subway turnstiles and city buses nationwide without preloading separate plastic T-money cards; charges are automatically settled from your account once a month.' },
      { t: 'p', text: 'Finally, have the banker assist you in installing the bank\'s mobile application and generating a Financial Certificate (금융인증서) or Joint Certificate (공동인증서). Securely store your account password (4 digits) and digital transfer PIN (6 digits). Never share your physical security card (보안카드) or OTP device numbers with anyone claiming to represent police or tax officers.' },
      { t: 'dlg', lines: ['A: 급여를 이체받기 위해 입출금 통장을 개설하러 왔습니다.', 'B: 외국인등록증과 재직증명서 또는 근로계약서를 함께 제출해 주시겠습니까?', 'A: 서류를 제출하면 일일 이체 한도 제한을 바로 해제할 수 있나요?', 'B: 네, 재직 서류로 급여 목적이 확인되면 일반 계좌로 개설하여 한도를 풀어 드립니다.'] },
      { t: 'h', text: 'Essential banking vocabulary' },
      { t: 'ex', ko: '금융실명제에 따라 외국인등록증 상의 영문 성명과 정확히 일치해야 합니다.', en: 'Under the real-name financial system, your name must match your ARC spelling exactly.' },
      { t: 'ex', ko: '통장 개설 시 금융거래 목적을 증빙하는 재직증명서를 제출했습니다.', en: 'When opening the bankbook, I submitted a certificate of employment proving account purpose.' },
      { t: 'ex', ko: '한도제한계좌는 모바일 뱅킹을 통한 하루 이체 금액이 제한됩니다.', en: 'A transaction limit account restricts the daily transfer amount via mobile banking.' },
      { t: 'ex', ko: '급여 이체 실적이 3개월 이상 쌓이면 한도 해제를 신청할 수 있습니다.', en: 'Once salary deposits accumulate for three months, you can apply to lift limits.' },
      { t: 'ex', ko: '후불교통 기능이 포함된 체크카드로 버스와 지하철을 편리하게 이용합니다.', en: 'I conveniently use buses and subways with a check card featuring postpaid transit.' },
      { t: 'ex', ko: '전자금융 거래 시 필요한 보안카드와 비밀번호를 안전하게 보관해야 합니다.', en: 'You must securely store the security card and passwords needed for digital transactions.' },
      { t: 'gram', id: '38-4', note: 'Use this grammar pattern when stating financial objectives, administrative purposes, and official requirements for opening accounts.' },
      { t: 'note', title: 'Sunday foreign worker banking branches and assistance', text: 'Several major Korean commercial banks (such as Hana, Shinhan, and KB) operate specialized Sunday branches in industrial clusters including Ansan, Gimpo, Itaewon, and Uijeongbu with multilingual staff. For banking fraud reporting or consumer disputes, call the Financial Supervisory Service helpline at 1332.' },
      { t: 'link', href: '/course/', title: 'Practical Korean Conversation Courses', text: 'Master practical conversational patterns for visiting Korean banks, telecom agencies, and public institutions.' },
    ],
  },
  {
    id: 'korean-hospital-form-english',
    lang: 'en',
    title: 'Filling Out a Korean Hospital Intake Form: Symptoms, History, and Prescriptions',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Navigate medical visits in South Korea with confidence. Learn how to fill out clinic intake forms (문진표), describe symptom progression, report allergies, and pick up pharmacy prescriptions.',
    blocks: [
      { t: 'p', text: 'Seeking medical care in a foreign country can be intimidating, especially when illness strikes suddenly and medical terminology feels unfamiliar. Fortunately, South Korea boasts one of the most accessible and efficient healthcare systems in the world. Walk-in consultations at neighborhood primary care clinics (의원) require no weeks-long waitlists, and consultations are remarkably affordable under National Health Insurance.' },
      { t: 'p', text: 'Upon arriving at an internal medicine clinic (내과), orthopedic center (정형외과), or ENT specialist (이비인후과), the reception desk will hand you a first-visit questionnaire known as a **문진표** (medical intake questionnaire). Filling out this document accurately ensures that attending physicians diagnose your condition swiftly without prescribing contraindicated drugs. Below is an annotated breakdown of a standard Korean clinic intake form.' },
      { t: 'doc', title: '초진 환자 문진표 (First-Visit Medical Intake Form)', sub: '(Example — made-up values)', rows: [{ k: '1. 인적사항 (Patient Info)', v: 'JOHN SMITH / 920512-5******', tip: 'Full name and Alien Registration Number. Reception inputs this number to verify your active National Health Insurance coverage instantly.' }, { k: '2. 내원 목적 및 주증상', v: '어제부터 시작된 심한 두통 및 38도 고열', tip: 'Chief medical complaint. State your primary symptom clearly, noting whether pain is dull (묵직하다), throbbing (욱신거리다), or stabbing (찌릿하다).' }, { k: '3. 증상 발생 시기 (Onset)', v: '2일 전 저녁 식사 후부터 지속됨', tip: 'Onset timing. Clearly articulating whether symptoms began hours or days ago helps doctors distinguish acute infections from chronic conditions.' }, { k: '4. 과거 병력 (Medical History)', v: '고혈압 (약 복용 중), 천식 없음', tip: 'Past medical history. Always disclose chronic conditions like hypertension, diabetes (당뇨), hepatitis (간염), or kidney disorders.' }, { k: '5. 현재 복용 중인 약물', v: '혈압약 매일 아침 복용', tip: 'Current medications. List daily prescription medicines, over-the-counter painkillers, or dietary supplements to prevent dangerous pharmacological clashes.' }, { k: '6. 약물 및 식품 알레르기', v: '페니실린 계열 항생제 알레르기 (두드러기)', tip: 'Drug and food allergies. Vital safety item. Disclose allergic reactions such as penicillin rash, NSAID sensitivity, or food anaphylaxis.' }, { k: '7. 여성 환자 확인 (Women\'s Health)', v: '임신 가능성 없음 / 수유 중 아님', tip: 'Pregnancy or lactation status. Essential for female patients, as many antibiotics, analgesics, and X-ray procedures are prohibited during pregnancy.' }] },
      { t: 'h', text: 'At reception: Insurance verification and clinic tiers' },
      { t: 'p', text: 'In South Korea, medical institutions are organized into three tiers: primary neighborhood clinics (1차 의원), general secondary hospitals (2차 병원), and tertiary university medical centers (3차 상급종합병원). For colds, mild sprains, skin rashes, or digestive issues, visit a local neighborhood clinic first. You do not need a prior appointment; simply walk in during clinic operating hours and present your Alien Registration Card (외국인등록증) or mobile health insurance pass.' },
      { t: 'p', text: 'The receptionist checks your national health database record within seconds. Under statutory National Health Insurance (국민건강보험), patients typically pay only 20 to 30 percent of primary consultation costs out of pocket, with basic visits often costing less than 10,000 KRW including diagnostic tests. If you require specialized tertiary hospital care, you must first obtain a referral slip (진료의뢰서) from a primary clinic to qualify for insurance coverage.' },
      { t: 'h', text: 'Describing pain and symptoms with precise Korean terms' },
      { t: 'p', text: 'Korean medical vocabulary offers rich, descriptive nuances for physical discomfort. When speaking to the physician or filling out the intake form, choosing the right adjective makes an immediate difference. For headaches or muscle aches, **욱신거리다** describes a throbbing, pulsating sensation, while **지끈거리다** captures a splitting tension headache. If pain feels like sharp needles pricking your skin or nerves, use **콕콕 쑤시다** or **찌릿하다**.' },
      { t: 'p', text: 'For gastrointestinal distress, **속이 메스껍다** signifies nausea, whereas **속이 쓰리다** indicates burning acid reflux or stomach irritation. If your joints or back feel heavy and stiff, doctors recognize **뻐근하다** or **묵직하다**. When tracking fever, tell the doctor whether chills accompanied the temperature (오한이 들다) and whether the fever responded to over-the-counter antipyretics.' },
      { t: 'h', text: 'Drug safety and the national DUR checking network' },
      { t: 'p', text: 'When the doctor inputs your prescription into their clinical software, Korea\'s nationwide Drug Utilization Review (DUR) system automatically audits the selected compounds against your prescription history across all clinics in real time. The DUR system flags dangerous duplicate ingredients or harmful pharmacological interactions before the doctor prints the order.' },
      { t: 'p', text: 'However, the electronic DUR network cannot track over-the-counter remedies, imported medications, or undocumented drug allergies. That is why completing Section 6 on your intake form is vital. If you ever experienced hives (두드러기), facial swelling (부종), or shortness of breath (호흡 곤란) after taking antibiotics or pain relievers, make sure the physician records the allergy on your permanent clinic profile.' },
      { t: 'h', text: 'Receiving your prescription and visiting the pharmacy' },
      { t: 'p', text: 'At the conclusion of your consultation, the clinic desk issues two copies of your medical prescription (처방전)—one marked for the dispensing pharmacy (약국 제출용) and one for your personal records (환자 보관용). Take the pharmacy copy to any dispensary located right outside the clinic or nearby.' },
      { t: 'p', text: 'Korean pharmacies pack your tablets into transparent individualized dose packets (약포지) labeled with morning, afternoon, or evening icons. The paper medicine bag (약봉투) doubles as an official legal receipt and drug manual, detailing the active chemical names of each pill, photographic identification guides, and dietary recommendations such as taking doses 30 minutes after meals (식후 30분).' },
      { t: 'h', text: 'Claiming private insurance: Documents to request' },
      { t: 'p', text: 'If you hold private Korean indemnity medical insurance (실손의료보험) or overseas travel health coverage, you can recover a major portion of your out-of-pocket clinic and pharmacy costs. Before leaving the clinic, ask the front desk for an itemized medical expense receipt (진료비 영수증) and a detailed calculation statement (진료비 세부내역서). Both documents are issued free of charge upon request.' },
      { t: 'p', text: 'For small claims under 100,000 KRW, most domestic insurance mobile apps allow you to snap photos of your pharmacy medicine bag and clinic receipt to receive reimbursements within 24 to 48 hours without submitting physical doctor certificates.' },
      { t: 'dlg', lines: ['A: 어제 저녁부터 열이 나고 목이 심하게 부어서 진료를 받고 싶습니다.', 'B: 네, 외국인등록증을 보여주시고 이 문진표의 증상과 복용 중인 약을 적어 주세요.', 'A: 페니실린 계열 항생제에 두드러기 반응이 있는데 여기에 표시하면 되나요?', 'B: 네, 알레르기 항목에 적어 주시면 원장님께서 다른 계열 약으로 처방해 주십니다.'] },
      { t: 'h', text: 'Essential clinic and symptom vocabulary' },
      { t: 'ex', ko: '외국인등록번호로 건강보험 가입 여부를 접수처에서 바로 조회할 수 있습니다.', en: 'At reception, your health insurance coverage can be verified immediately using your ARC number.' },
      { t: 'ex', ko: '약물 알레르기가 있는 경우 문진표에 반드시 적어 의사에게 알려야 합니다.', en: 'If you have drug allergies, you must write them on the intake form to inform the doctor.' },
      { t: 'ex', ko: '감기 증상이 심해져서 동네 내과 의원에 진료를 받으러 갔습니다.', en: 'As my cold symptoms became worse, I went to a local internal medicine clinic for treatment.' },
      { t: 'ex', ko: '진료가 끝난 후 처방전 2부 중 1부를 인근 약국에 제출했습니다.', en: 'After consultation, I submitted one of the two prescription copies to a nearby pharmacy.' },
      { t: 'ex', ko: '약봉투 겉면에 적힌 복용법과 주의사항을 꼼꼼하게 읽어 보았습니다.', en: 'I carefully read the dosage instructions and precautions printed on the medicine packet.' },
      { t: 'ex', ko: '상급종합병원에서 진료를 받으려면 1차 의료기관의 진료의뢰서가 필요합니다.', en: 'To receive care at a tertiary general hospital, a referral slip from a primary clinic is required.' },
      { t: 'gram', id: '42-3', note: 'Use this grammar structure to describe how symptoms or physical conditions change, worsen, or evolve over time.' },
      { t: 'note', title: 'Emergency medical translation and night clinics', text: 'In a medical emergency, dial 119 immediately for ambulance dispatch with multi-language translation support. For after-hours non-emergency medical inquiries, night-duty pharmacies, or hospital navigation in English, call the 1330 Korea Travel Hotline (interpretation available) or the Dasan Call Center at 120 in Seoul.' },
      { t: 'link', href: '/course/', title: 'Practical Korean Life & Hospital Dialogues', text: 'Practice interactive dialogues for visiting Korean doctors, pharmacies, and emergency services.' },
    ],
  },
  {
    id: 'korean-lease-contract-english',
    lang: 'en',
    title: 'Reading a Korean Lease Contract: Security Deposits, Maintenance Fees, and Tenant Rights',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Navigating a Korean residential lease agreement (부동산 임대차계약서). Learn how security deposits, monthly rent, management fees, special clauses, and fixed dates protect foreign tenants.',
    blocks: [
      { t: 'p', text: 'Finding and renting an apartment, officetel, or studio flat (원룸) in South Korea is an exciting milestone for foreign workers, international students, and resident expatriates. However, Korea\'s unique rental structure—characterized by substantial security deposits (보증금) and intricate legal covenants—makes signing a lease contract (부동산 임대차계약서) a process where thorough legal diligence is paramount.' },
      { t: 'p', text: 'Whether you are renting through a monthly rent model (월세) or a lump-sum deposit lease (전세), understanding every paragraph in the standard real estate agreement shields your hard-earned money against landlord defaults and unexpected utility charges. Below is an annotated breakdown of a standard Korean residential lease contract.' },
      { t: 'doc', title: '부동산 임대차계약서 (Standard Residential Lease Contract)', sub: '(Example — made-up values)', rows: [{ k: '1. 부동산의 표시 (Property)', v: '서울특별시 마포구 백범로 12길 34, 302호', tip: 'Property address and unit number. Must match the Certified Real Estate Register (등기부등본) exactly. A single mismatched digit can destroy your legal tenant protections.' }, { k: '2. 보증금 (Security Deposit)', v: '10,000,000원', tip: 'Total deposit amount. Always transfer funds directly into the registered landlord\'s personal bank account, never to the real estate broker or property manager.' }, { k: '3. 계약금 및 잔금 (Payment)', v: '계약금 1,000,000원 (계약 시) / 잔금 9,000,000원 (입주 시)', tip: 'Down payment and remaining balance. The standard down payment is 10 percent upon contract signing, with the final 90 percent settled on move-in day upon key handover.' }, { k: '4. 차임 (월세) 및 납부일', v: '월 650,000원 (매월 25일 후불)', tip: 'Monthly rent and due date. Confirm whether payment is scheduled in advance (선불) or arrears (후불) to prevent administrative penalties or accounting misunderstandings.' }, { k: '5. 관리비 (Maintenance Fee)', v: '월 80,000원 (인터넷·수도 포함, 전기·난방 별도)', tip: 'Management fee breakdown. Scrutinize what amenities are bundled into the flat fee versus utilities billed separately according to individual room meters.' }, { k: '6. 임대차 기간 (Lease Term)', v: '2026.11.01 ~ 2028.10.31 (24개월)', tip: 'Lease duration. Under the Housing Lease Protection Act, residential tenants are entitled to a statutory minimum of two years, even if a one-year term was initially penned.' }, { k: '7. 특약사항 (Special Conditions)', v: '퇴실 시 청소비 10만 원 공제, 반려동물 사육 금지', tip: 'Special contractual terms. Read every custom covenant carefully. Landlords frequently include repair obligations, move-out cleaning fees, or wallpaper restoration clauses here.' }] },
      { t: 'h', text: 'Verifying the Certified Register: Debt ratios and ownership' },
      { t: 'p', text: 'Before putting any down payment on the table, demand a fresh copy of the Certified Real Estate Register (등기부등본), issued on the exact date of signing. In Section Eul (을구), inspect any collateral mortgages (근저당권) established by commercial banks or private lenders. The golden safety benchmark in Korean real estate states that the building\'s total debt plus the collective security deposits of all residents should never exceed 70 to 80 percent of the property\'s estimated market value.' },
      { t: 'p', text: 'Furthermore, cross-reference Section Gap (갑구) to confirm that the person sitting across the negotiation table is indeed the registered legal owner. Verify their National Identification Card or Alien Registration Card against the title deed. If an agent or family member signs on the owner\'s behalf, you must insist on a formal power of attorney (위임장) accompanied by the owner\'s official seal certificate (인감증명서).' },
      { t: 'h', text: 'The golden trio: Move-in, address change, and fixed date' },
      { t: 'p', text: 'Signing the lease is only half the battle; establishing legal priority over your deposit requires three simultaneous actions upon taking possession. First is taking actual physical occupancy (주택의 인도). Second is reporting your change of residence (체류지 변경신고 for foreigners, equivalent to 전입신고) within 14 days of moving. Third is receiving the **Fixed Date stamp** (확정일자) at your local community service center (주민센터) or registry office.' },
      { t: 'p', text: 'Together, these three steps create two vital legal protections under the Housing Lease Protection Act: **opposing power** (대항력), which prevents a new landlord or creditor from evicting you, and the **preferential repayment right** (우선변제권), which guarantees that your deposit will be reimbursed ahead of junior creditors if the building is placed in public auction.' },
      { t: 'h', text: 'Deposit guarantee insurance: An extra shield for foreign tenants' },
      { t: 'p', text: 'For added peace of mind, especially when placing deposits above twenty or thirty million won, consider subscribing to Deposit Return Guarantee Insurance (전세보증금 반환보증보험). Public guarantee bodies such as the Korea Housing & Urban Guarantee Corporation (HUG) and Seoul Guarantee Insurance (SGI) indemnify your full deposit if the lessor fails to repay it upon lease completion. Foreign residents with valid alien registration can apply through designated commercial banks or online guarantee portals by submitting a certified lease copy and proof of residency.' },
      { t: 'h', text: 'Deconstructing maintenance fees and utility bills' },
      { t: 'p', text: 'In recent years, many rental listings advertise attractive monthly rents while quietly imposing inflated monthly management fees (관리비). Always ask the licensed real estate broker (공인중개사) for an itemized breakdown of building maintenance. Standard building fees typically cover elevator upkeep, stairwell cleaning, security personnel, and common area lighting.' },
      { t: 'p', text: 'Some buildings bundle high-speed fiber internet and municipal water into the fixed maintenance fee, while city gas heating (도시가스) and household electricity are measured by individual household meters. Clarifying these terms prevents surprise bills during freezing Korean winter months when floor radiant heating (보일러) runs around the clock.' },
      { t: 'h', text: 'Special clauses and contract termination etiquette' },
      { t: 'p', text: 'Article 7 (특약사항) overrides generic assumptions and often contains decisive conditions regarding deposit deductions. Photograph every scratch, tile crack, or water stain on your first afternoon inside the apartment and send timestamped pictures to the landlord or broker. Korean courts distinguish between normal wear and tear (자연 마모) from ordinary living, which landlords must absorb, and intentional damage (훼손), which tenants must repair.' },
      { t: 'p', text: 'When your lease reaches its conclusion, notice must be served between two and six months before the expiration date if you intend to move out. If neither party communicates intentions during this window, the lease enters an **implicit renewal** (묵시적 갱신) under the same terms for another two years. Tenants who encounter implicit renewal can terminate the agreement anytime with three months\' advance notice.' },
      { t: 'dlg', lines: ['A: 계약서 작성이 끝났는데, 보증금을 지키려면 주민센터에 가야 하나요?', 'B: 네, 잔금을 치르고 입주하신 날에 바로 주민센터에서 체류지 변경 신고와 확정일자를 받으셔야 합니다.', 'A: 외국인등록증과 임대차계약서 원본만 챙겨서 가면 되나요?', 'B: 맞습니다. 서류를 제출하시면 계약서에 확정일자 도장을 바로 찍어 줍니다.'] },
      { t: 'h', text: 'Essential lease vocabulary' },
      { t: 'ex', ko: '계약하기 전에 등기부등본을 열람하여 근저당권 설정 여부를 확인했습니다.', en: 'Before signing the contract, I reviewed the certified register to check for mortgages.' },
      { t: 'ex', ko: '이사한 날로부터 14일 이내에 관할 주민센터에 체류지 변경 신고를 마쳐야 합니다.', en: 'You must complete the change of residence notification within 14 days of moving.' },
      { t: 'ex', ko: '확정일자를 받아 두어야 경매 시 보증금을 우선하여 변제받을 수 있습니다.', en: 'You must obtain a fixed date stamp to secure preferential repayment of your deposit in an auction.' },
      { t: 'ex', ko: '특약사항에 명시되지 않은 수리 비용은 임대인과 사전에 협의해야 합니다.', en: 'Repair costs not specified in special conditions must be discussed with the landlord in advance.' },
      { t: 'ex', ko: '월세 외에 관리비에 어떤 항목이 포함되어 있는지 꼼꼼하게 따져 보세요.', en: 'Carefully examine which specific items are included in the maintenance fee besides monthly rent.' },
      { t: 'ex', ko: '임대차 계약이 묵시적으로 갱신되면 이전 계약과 동일한 조건으로 연장됩니다.', en: 'If a lease is implicitly renewed, it extends under the exact same terms as the prior contract.' },
      { t: 'gram', id: '39-2', note: 'Use this structure when explaining prerequisites for legal protections, administrative filings, and housing security procedures.' },
      { t: 'note', title: 'Tenant legal aid and deposit dispute arbitration', text: 'If a landlord refuses to return your security deposit or demands unwarranted deductions, consult the Korea Real Estate Board Tenant Dispute Mediation Committee (1644-2828) or seek free legal counseling from the Seoul Global Center (02-2075-4180).' },
      { t: 'link', href: '/course/', title: 'Korean Practical Course Library', text: 'Browse practical situational dialogues and everyday vocabulary lessons designed for foreign residents in Korea.' },
    ],
  },
  {
    id: 'korean-pay-slip-english',
    lang: 'en',
    title: 'Reading a Korean Pay Slip: Base Salary, Overtime, and Deductions Explained',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Demystify your monthly Korean wage statement (급여명세서). Learn how base pay, overtime premiums, the four social insurances, and income tax withholdings are calculated.',
    blocks: [
      { t: 'p', text: 'Receiving your monthly pay slip in South Korea can feel overwhelming when confronted with a dense matrix of Korean payroll abbreviations, insurance subtractions, and tax withholdings. Yet understanding every line item on this document is essential for verifying that your employer has paid you accurately according to statutory labor regulations.' },
      { t: 'p', text: 'Under Article 48, Paragraph 2 of the Labor Standards Act (근로기준법), all employers throughout South Korea must provide an itemized wage statement (급여명세서) every payday, whether via printed paper, email, or mobile messaging. Failure to provide an itemized statement carries administrative fines up to 5,000,000 KRW. Use the annotated breakdown below to audit your own monthly pay.' },
      { t: 'doc', title: '월별 급여명세서 (Itemized Monthly Pay Slip)', sub: '(Example — made-up values)', rows: [{ k: '사원명 / 지급일', v: 'MINH / 2026년 10월 10일' }, { k: '기본급 (Base Salary)', v: '2,150,000원', tip: 'Contractual base wage for 209 statutory hours. Divide this figure by 209 to determine your ordinary hourly wage (통상시급), which sets all overtime rates.' }, { k: '연장근로수당 (Overtime)', v: '231,340원', tip: 'Overtime compensation. Statutory formula: ordinary hourly wage multiplied by overtime hours worked multiplied by the 1.5 premium rate.' }, { k: '야간·휴일근로수당 (Night / Holiday)', v: '154,230원', tip: 'Special shift premiums. Work performed between 22:00 and 06:00, or on scheduled rest days, receives an additional 50 percent hourly premium.' }, { k: '국민연금 (National Pension)', v: '96,750원', tip: 'Statutory pension deduction (4.5% employee share, matched by 4.5% employer share). Foreign workers from qualifying countries can claim this back upon final departure.' }, { k: '건강보험 및 요양보험', v: '86,410원', tip: 'National Health Insurance (3.545% employee share) combined with Long-term Care Insurance for the elderly. Both are shared equally with your employer.' }, { k: '고용보험 (Employment)', v: '19,350원' }, { k: '소득세 및 지방소득세', v: '42,500원', tip: 'Withholding tax deducted at source using national tax withholding brackets, combined with a 10 percent local resident income surtax.' }, { k: '차인지급액 (Net Pay)', v: '2,290,560원', tip: 'Net take-home pay. Total gross earnings minus total deductions. This exact sum must match the actual deposit into your bank account.' }] },
      { t: 'h', text: 'Gross earnings: Calculating base wage and overtime premiums' },
      { t: 'p', text: 'Your total compensation begins with gross earnings (지급총액), which combines contractual base pay with performance or statutory allowances. For full-time employees working 40 hours per week, your base salary covers 209 standard hours per month, incorporating the mandatory weekly paid holiday (주휴수당). Dividing your base pay by 209 gives your **ordinary hourly wage** (통상시급).' },
      { t: 'p', text: 'This ordinary hourly wage is the mathematical basis for all statutory overtime allowances. When you work beyond 8 hours a day, the law guarantees time-and-a-half (150 percent). If overtime takes place late at night between 22:00 and 06:00, or during a public holiday, premiums stack together. For instance, working 4 overtime hours at night entitles you to base overtime (150%) plus night differential (50%), totaling 200 percent of your base hourly rate.' },
      { t: 'h', text: 'The statutory minimum wage sanity check' },
      { t: 'p', text: 'Every year, the Korean government announces a nationwide statutory minimum hourly wage (최저시급). To confirm that your monthly base salary is legally compliant, calculate your base wage divided by 209 contractual hours. If that resulting hourly number falls even one won below the prevailing minimum wage rate, your contract violates the Minimum Wage Act (최저임금법). Fixed overtime allowances or discretionary bonuses cannot be bundled together to mask a sub-minimum base salary.' },
      { t: 'h', text: 'The four social insurances: Who pays what?' },
      { t: 'p', text: 'South Korea\'s comprehensive social safety net (4대 사회보험) is funded through shared contributions between employees and employers. On your pay slip, deductions appear under the deduction total (공제총액). National Pension (국민연금) charges 9 percent of gross income, with 4.5 percent deducted from your wage and the remaining 4.5 percent paid directly by the employer. Foreign nationals on E-9, E-7, or F visas should review bilateral social security treaties, as many nationalities can claim a lump-sum refund (반환일시금) with accrued interest upon permanently departing South Korea.' },
      { t: 'p', text: 'National Health Insurance (국민건강보험) operates similarly, split evenly at roughly 3.5 percent each for worker and firm (the rate is reset every year), plus a small surcharge for long-term elderly care. Employment Insurance (고용보험) finances unemployment benefits and vocational training; employees contribute 0.9 percent. Crucially, **Industrial Accident Compensation Insurance (산재보험)** never appears as a deduction on your pay slip because it is funded 100 percent by the employer. If an employer ever deducts accident insurance from your wage, that deduction is strictly illegal.' },
      { t: 'h', text: 'Income tax withholding versus year-end tax settlement' },
      { t: 'p', text: 'Every month, your company withholds estimated national income tax (소득세) and local income tax (지방소득세) using the National Tax Service simplified tax withholding table (근로소득 간이세액표). Because this monthly figure is only an estimate based on income brackets and reported family dependents, it is reconciled every February during the **Year-End Tax Settlement** (연말정산).' },
      { t: 'p', text: 'During tax settlement, you submit receipts for qualifying medical expenditures, debit and credit card spending, public transportation costs, education expenses, and monthly rent payments. If too much tax was deducted across the prior year, you will receive a handsome tax refund on your February or March pay slip. Conversely, if insufficient tax was withheld, a secondary tax settlement deduction will be applied.' },
      { t: 'h', text: 'Auditing discrepancies and bank transfer validation' },
      { t: 'p', text: 'Always compare your pay slip with your personal work attendance records and your bank account transaction statement. Check whether all approved overtime hours, weekend shifts, and meal subsidies were included in the gross calculation. Article 43 of the Labor Standards Act mandates that wages must be paid in full, in legal currency, directly to the worker\'s own bank account on a fixed date every month.' },
      { t: 'p', text: 'Employers are strictly forbidden from paying through third parties, retaining wages as forced savings, or applying arbitrary deductions labeled as administrative fees or accommodation costs without prior written consent. If you notice any discrepancy between your pay slip total and the money entering your bank account, immediately request clarification from the accounting department in writing.' },
      { t: 'dlg', lines: ['A: 이번 달 급여명세서에서 연장근로수당 계산 내역을 확인하고 싶습니다.', 'B: 지난달에 총 15시간 연장 근무를 하셔서 통상시급의 1.5배로 산정했습니다.', 'A: 제 통상시급이 기본급 209시간 기준으로 정확하게 계산된 것인가요?', 'B: 네, 기본급을 209시간으로 나눈 시급에 1.5를 곱하여 정확히 지급되었습니다.'] },
      { t: 'h', text: 'Essential pay slip vocabulary' },
      { t: 'ex', ko: '급여명세서에는 기본급과 각종 수당의 계산 방법이 적혀 있어야 합니다.', en: 'The pay slip must include the calculation methods for base pay and various allowances.' },
      { t: 'ex', ko: '야간근로는 통상임금의 50% 이상을 가산하여 지급해야 합니다.', en: 'Night work must be paid with an additional premium of at least 50% of ordinary wages.' },
      { t: 'ex', ko: '산재보험료는 사업주가 전액 부담하므로 급여에서 공제하지 않습니다.', en: 'Industrial accident insurance is fully paid by the employer, so it is not deducted from wages.' },
      { t: 'ex', ko: '연말정산을 통해 지난 1년간 납부한 세금을 정확하게 정산합니다.', en: 'Through the year-end tax settlement, taxes paid over the past year are accurately adjusted.' },
      { t: 'ex', ko: '실지급액은 지급총액에서 4대 보험과 세금을 공제한 나머지 금액입니다.', en: 'The net pay is the remaining amount after deducting four major insurances and taxes from gross earnings.' },
      { t: 'ex', ko: '출국 시 국민연금 반환일시금을 신청하려면 여권과 비행기 표가 필요합니다.', en: 'To apply for a national pension lump-sum refund upon departure, a passport and flight ticket are needed.' },
      { t: 'gram', id: '39-1', note: 'Use this conditional pattern when explaining payroll requirements, overtime thresholds, and eligibility criteria for allowances.' },
      { t: 'note', title: 'Unpaid wages and payroll consultation', text: 'If your employer fails to provide an itemized pay slip, delays wage deposits, or makes unlawful deductions, file a wage claim petition (임금체불 진정서) through the Ministry of Employment and Labor website (moel.go.kr) or dial 1350 for multi-language labor counseling.' },
      { t: 'link', href: '/eps-topik/', title: 'EPS-TOPIK Vocabulary & Reading Exercises', text: 'Learn practical Korean industrial terminology and wage calculation phrases through interactive practice tests.' },
    ],
  },
  {
    id: 'korean-employment-contract-english',
    lang: 'en',
    title: 'Reading a Korean Employment Contract: Key Clauses and Common Traps',
    date: '2026-09-28',
    updated: '2026-09-28',
    tags: ['Life in Korea', 'English'],
    excerpt: 'Before signing a standard employment contract in Korea, examine these essential clauses. Learn how working hours, rest periods, overtime wages, dormitory deductions, and social insurance are documented.',
    blocks: [
      { t: 'p', text: 'Every international resident working in South Korea must sign a written employment contract before beginning work. Under Article 17 of Korea\'s Labor Standards Act (근로기준법), employers are legally obligated to issue a signed duplicate copy detailing mandatory working conditions directly to the employee. Verbal promises made during interviews or informal hiring chats carry virtually no weight in wage disputes, labor arbitration hearings, or immigration audits.' },
      { t: 'p', text: 'For workers holding E-9 non-professional employment visas, E-7 specialized occupation visas, D-10 job seeker visas, F-visa family residents, or working holiday visas, the standard employment contract (표준근로계약서) serves as the legal bedrock for your lawful stay and labor rights. Before picking up a pen or stamping your personal seal (도장), review the document line by line against the annotated example below.' },
      { t: 'doc', title: '표준근로계약서 (Standard Employment Contract)', sub: '(Example — made-up values)', rows: [{ k: '사업체명', v: '한양정밀공업 (주)' }, { k: '1. 근로계약기간', v: '2026.10.01 ~ 2027.09.30', tip: 'Contract period. Check if a probation period (수습기간) is included. Probation cannot exceed three months, and wage reductions are illegal for contracts under one year.' }, { k: '2. 근무장소', v: '경기도 안산시 단원구 산단로 45', tip: 'Workplace location. E-9 and E-7 visa holders cannot work at an unauthorized branch or factory without prior immigration permission. Unauthorized relocation risks deportation.' }, { k: '3. 업무내용', v: '금속 가공 기계 조작 및 부품 포장', tip: 'Job description. Performing duties outside your approved visa category violates immigration law. Ensure the stated tasks reflect what you actually do daily.' }, { k: '4. 소정근로시간', v: '09:00 ~ 18:00 (휴게시간: 12:00 ~ 13:00)', tip: 'Contracted hours and break time. Statutory hours cannot exceed 8 hours per day or 40 hours per week. Unpaid break time must be at least 1 hour for an 8-hour shift.' }, { k: '5. 근무일 및 주휴일', v: '매주 월요일~금요일 근무, 주휴일: 매주 일요일', tip: 'Workdays and weekly holiday. If you complete all scheduled workdays in a week, you earn one mandatory paid rest day per week (주휴일), creating entitlement to weekly holiday pay.' }, { k: '6. 임금 (기본급)', v: '월 2,150,000원 (매월 10일 통장 입금)', tip: 'Base wage and payment date. Monthly salary must never fall below statutory minimum wage for 209 contractual hours. Wages must be transferred directly to your bank account.' }, { k: '7. 사회보험 적용', v: '국민연금, 건강보험, 고용보험, 산재보험 가입', tip: 'Four major social insurances. Industrial accident insurance (산재보험) covers workplace injuries 100% at the employer\'s expense, regardless of visa status or fault.' }] },
      { t: 'h', text: 'Contracted hours versus overtime: The 209-hour standard' },
      { t: 'p', text: 'In South Korea, standard full-time employment is legally defined as 40 hours per week (8 hours per day, 5 days per week). When calculating monthly salaries, the Ministry of Employment and Labor adds 8 weekly paid holiday hours to the 40 worked hours, totaling 48 paid hours per week. Multiplying 48 hours by the average 4.345 weeks in a month yields the famous **209-hour standard**.' },
      { t: 'p', text: 'Any labor performed beyond your 8 daily contracted hours constitutes overtime work (연장근로). Overtime, night work performed between 22:00 and 06:00 (야간근로), and holiday shifts (휴일근로) must each be compensated with an extra 50 percent premium above your ordinary hourly wage (통상임금). Total combined overtime cannot exceed 12 hours per week under Korea\'s 52-hour statutory workweek cap. Keep your own calendar log of punch-in and punch-out stamps to compare against your monthly pay slip.' },
      { t: 'h', text: 'Weekly holiday allowance: Demystifying 주휴수당' },
      { t: 'p', text: 'Many foreign employees are surprised to find extra paid hours on their contract. Under Article 55 of the Labor Standards Act, any worker who logs at least 15 scheduled hours per week and completes all agreed shifts must receive at least one paid day off every week. This statutory entitlement is called **주휴수당** (weekly holiday allowance).' },
      { t: 'p', text: 'If an employer pays by the hour or day instead of a fixed monthly salary, verify whether the quoted hourly rate already bundles weekly holiday pay or excludes it. If your contract states an hourly wage without clear notation, your employer must calculate and add weekly holiday hours whenever you maintain full attendance during the working week. Clear documentation prevents wage shortfalls at the end of the month.' },
      { t: 'h', text: 'Annual paid leave entitlements (연차유급휴가)' },
      { t: 'p', text: 'Another crucial right frequently overlooked is statutory annual paid leave under Article 60 of the Labor Standards Act. During your first year of employment, you accrue one day of paid vacation for every month of perfect attendance, up to a maximum of 11 days. After completing your first full year with at least 80 percent attendance, you receive 15 days of paid annual leave. If you do not use these days due to business needs, unused leave must be compensated as cash allowance upon contract conclusion.' },
      { t: 'h', text: 'Probation periods and legal wage limits' },
      { t: 'p', text: 'Employers frequently request a probation period (수습기간). Korean labor law permits companies to pay 90 percent of the statutory minimum wage during probation, but only under strict legal criteria: the total contract duration must be one year or longer, and the reduced rate cannot apply for more than three months. For simple manual labor roles designated by national occupational standards, no wage deduction is permitted even during probation. If your contract is for ten or eleven months, any probation discount is completely unlawful.' },
      { t: 'h', text: 'Dormitory deductions and severance pay safeguards' },
      { t: 'p', text: 'A common point of dispute for overseas workers involves housing and utilities deductions. Under Ministry guidelines, employers cannot unilaterally withdraw money from your pay packet for food or dormitory accommodation. Any deduction requires a separate written consent form (기숙사비 공제 동의서) clearly stating the accommodation type, facilities provided, and itemized monthly fees. Temporary container units or makeshift structures have strict deduction caps and safety standards.' },
      { t: 'p', text: 'Furthermore, every worker who remains with an enterprise for one full year or longer is entitled to statutory severance pay (퇴직금), equivalent to at least 30 days of average wages for each consecutive year of service. For E-9 workers, employers are mandated to deposit monthly premiums into Departure Guarantee Insurance (출국만기보험). If the accumulated insurance fund upon departure falls short of your legal severance entitlement, the employer is legally obligated to settle the remaining balance in cash before you leave the country.' },
      { t: 'dlg', lines: ['A: 근로계약서 내용 중에서 수습 기간 급여 규정을 확인하고 싶습니다.', 'B: 네, 계약서 제1조에 적힌 대로 수습 3개월 동안은 기본급의 90%가 지급됩니다.', 'A: 계약 기간이 1년 이상인 경우에만 90% 감액이 가능한 것으로 알고 있습니다.', 'B: 맞습니다. 이번 계약은 1년 계약이므로 해당 법적 기준을 정확히 준수하고 있습니다.'] },
      { t: 'h', text: 'Essential contract vocabulary' },
      { t: 'ex', ko: '표준근로계약서 사본 1부를 근로자에게 반드시 교부해야 합니다.', en: 'The employer must deliver one copy of the standard employment contract to the worker.' },
      { t: 'ex', ko: '소정근로시간을 초과하여 일하면 연장근로수당이 지급됩니다.', en: 'If you work beyond the contracted working hours, overtime allowance will be paid.' },
      { t: 'ex', ko: '주 15시간 이상 일하고 개근하면 주휴수당을 받을 권리가 생깁니다.', en: 'If you work 15 or more hours per week without unexcused absences, you earn weekly holiday pay.' },
      { t: 'ex', ko: '수습기간 중이라도 4대 보험은 첫날부터 의무적으로 가입해야 합니다.', en: 'Even during probation, the four major social insurances must be registered from day one.' },
      { t: 'ex', ko: '기숙사비나 식대를 급여에서 공제하려면 사전에 서면 동의서가 필요합니다.', en: 'To deduct dormitory or meal expenses from wages, prior written consent is required.' },
      { t: 'ex', ko: '근로 장소를 변경하려면 관할 고용센터와 출입국사무소에 신고해야 합니다.', en: 'To change workplace locations, you must report to the competent job center and immigration office.' },
      { t: 'gram', id: '27-1', note: 'Use this structure when discussing compulsory labor standards and contractual obligations that employers or employees must fulfill.' },
      { t: 'note', title: 'Official verification and dispute assistance', text: 'If you suspect unfair contract clauses, unrecorded overtime, or wage theft, contact the Ministry of Employment and Labor hotline at 1350 (press English options) or consult the Foreign Worker Support Center (1644-0644). For visa transfer regulations, consult the Immigration Contact Center at 1345.' },
      { t: 'link', href: '/eps-topik/', title: 'EPS-TOPIK Practice & Mock Tests', text: 'Practice workplace reading comprehension and industrial safety dialogues tailored for employment permit system workers.' },
    ],
  },
  {
    id: 'topik-writing-54-structure-english',
    lang: 'en',
    alt: 'topik-writing-54-structure',
    title: 'TOPIK writing Q54: how to structure the essay',
    date: '2026-09-23',
    updated: '2026-09-25',
    tags: ['English', 'TOPIK'],
    excerpt: 'Question 54 awards up to 50 points, yet many test takers lose marks despite flawless grammar because their essay structure is disorganized. Here is the standard outline that scorers expect.',
    blocks: [
      { t: 'p', text: 'Question 54 of the TOPIK II exam asks you to write an argumentative essay of 600 to 700 characters. Worth 50 points, it frequently determines whether a test taker achieves Level 4 or Level 6. Scorers routinely penalise essays that have zero spelling mistakes simply because the underlying paragraph structure lacks logical coherence.' },
      { t: 'p', text: 'Because time pressure in the writing section is intense, memorising a predictable structural framework before exam day is the single most reliable way to score 40 points or higher.' },
      { t: 'h', text: 'Every prompt contains two or three sub-questions' },
      { t: 'p', text: 'Under the main topic description, the test sheet lists two or three bullet points. Treat these bullet points as your paragraph blueprint. Dedicating exactly one body paragraph to each bullet point guarantees you answer every required grading criterion.' },
      { t: 'p', text: 'If a prompt asks: 1. Why is lifelong learning necessary? 2. What difficulties do adults face when learning? 3. What measures are needed to support them? — your essay must follow this exact sequence across paragraphs 2, 3, and 4.' },
      { t: 'h', text: 'Introduction: Do not copy the prompt' },
      { t: 'p', text: 'The single most common deduction in the introduction is copying sentences directly from the question sheet. Scorers disregard copied lines when calculating total character count. Open your essay by framing why the issue matters in your own words in two or three sentences.' },
      { t: 'note', title: 'Common mistake', text: 'Paraphrasing only one particle from the prompt still counts as plagiarising the question prompt. Always introduce the topic using fresh vocabulary.' },
      { t: 'p', text: 'A reliable formula for your opening sentence is stating a broad social phenomenon: 「최근 우리 사회에서는 ~에 대한 관심이 높아지고 있다」 (Recently in our society, interest in ~ has been rising) or 「현대 사회에서 ~은 중요한 문제로 부각되고 있다」 (In modern society, ~ is emerging as a critical issue).' },
      { t: 'h', text: 'Body paragraphs: One claim plus evidence' },
      { t: 'p', text: 'Never list bare opinions without justification. Structure each body paragraph with a clear opening claim followed by concrete reasoning or real-world examples.' },
      { t: 'ex', ko: '현대 사회에서 평생 교육은 필수적이다. 기술이 빠르게 변화하여 새로운 지식을 습득해야 하기 때문이다.', en: 'Lifelong education is essential in modern society, because rapid technological change requires acquiring new knowledge.' },
      { t: 'gram', id: '38-4', note: 'State public goals and personal purposes in formal essay arguments' },
      { t: 'p', text: 'Connect your ideas using written transition words like 「이에 따라」 (accordingly), 「반면에」 (on the other hand), and 「따라서」 (therefore), rather than conversational fillers like 그리고 or 그래서.' },
      { t: 'gram', id: '41-1', note: 'Use relative clauses to construct sophisticated formal noun phrases' },
      { t: 'h', text: 'Conclusion: Synthesise without introducing new arguments' },
      { t: 'p', text: 'Your conclusion should briefly summarise your core arguments and offer a forward-looking recommendation or social call to action. Never introduce an entirely new argument in the final sentence.' },
      { t: 'p', text: 'Close with formal necessity structures such as 「-(으)ㄹ 필요가 있다」 (there is a need to), 「-(으)려고 노력해야 한다」 (efforts must be made to), or 「-는 것이 바람직하다」 (it is desirable that).' },
      { t: 'h', text: 'Use the plain written style (-는다 / -다)' },
      { t: 'p', text: 'Never write Question 54 in conversational polite styles (해요체 or 합니다체). Academic essays must be written in the plain narrative style (해라체), ending in 「-는다/다」, 「-(으)ㄹ 필요가 있다」, or 「-는 것이 바람직하다」.' },
      { t: 'list', items: ['Action verbs: -(느)ㄴ다 (생각한다, 발생한다, 증가한다)', 'Descriptive adjectives: -다 without ㄴ/는 (중요하다, 심각하다, 필요하다)', 'Copula nouns: -이다 / -가 아니다 (문제이다, 원인이 아니다)', 'Past tense: -았다/었다 (나타났다, 발전했다)', 'Future and conjecture: -(으)ㄹ 것이다 / -(으)ㄹ 것으로 보인다'], ordered: false },
      { t: 'h', text: 'Mastering the manuscript grid (원고지) layout' },
      { t: 'p', text: 'Writing on manuscript paper follows precise spacing rules that examiners inspect during grading. Violating basic grid formatting costs valuable points even when your text is well written.' },
      { t: 'list', items: ['Indent the very first square of every new paragraph by exactly one blank space', 'Never leave a blank square at the start of normal continuing lines inside a paragraph', 'Place periods, commas, and quotation marks in the bottom-left corner of their own square', 'Write Arabic numbers and Latin letters two per square (e.g. \'20\' or \'AI\' share a single box)', 'If punctuation falls at the end of a line, write it in the margin rather than starting a new line with a period'], ordered: false },
      { t: 'h', text: 'Time allocation strategy for the 50-minute writing section' },
      { t: 'p', text: 'The TOPIK II writing test allows exactly 50 minutes for Questions 51 through 54. Running out of time on Question 54 is the number one cause of failed score goals.' },
      { t: 'list', items: ['Minutes 0 to 10: Complete Question 51 and Question 52 (fill-in-the-blank short questions)', 'Minutes 10 to 25: Complete Question 53 (data and graph description, 200 to 300 characters)', 'Minutes 25 to 30: Outline Question 54 (brainstorm keywords and assign bullet points to paragraphs)', 'Minutes 30 to 48: Write Question 54 steadily on the manuscript grid', 'Minutes 48 to 50: Final proofread for missing particles, spelling errors, and plain-style verb endings'], ordered: true },
      { t: 'h', text: 'Frequently asked questions' },
      { t: 'p', text: 'What happens if I write fewer than 600 characters?' },
      { t: 'p', text: 'The official prompt sets the target length at 600 to 700 characters. If your essay stops short of 600 characters, scorers apply tiered deductions. Essays below 500 characters lose substantial points, and writing under 400 characters risks receiving a zero on the task achievement rubric.' },
      { t: 'p', text: 'Can I use first-person pronouns like 나 or 저?' },
      { t: 'p', text: 'Avoid 「나」, 「저」, and 「우리」 in formal essays. Instead of writing 「제 생각에는」 (In my opinion), phrase your stance objectively: 「~라고 볼 수 있다」 (It can be viewed that ~) or 「~라는 점에 주목해야 한다」 (We must pay attention to the fact that ~). Refer to society as 「현대 사회의 구성원」 or 「사람들」 rather than our group.' },
      { t: 'p', text: 'Should I write a separate title on the top line of the grid?' },
      { t: 'p', text: 'No. Unlike Korean school writing contests, TOPIK Question 54 does not require a title. Begin immediately on the first line with an indented square and your opening introduction sentence. Writing a title wastes valuable manuscript space.' },
      { t: 'h', text: 'Quick self-check quiz' },
      { t: 'p', text: 'Check your knowledge of TOPIK Question 54 essay rules:' },
      { t: 'list', items: ['1. 원고지에서 문단이 바뀔 때 첫 칸은: (비워 둔다 / 채워 쓴다)', '2. 학술 논술문 종결 어미로 알맞은 것은: (중요합니다 / 중요하다 / 중요해요)', '3. 본론 문단을 구성할 때 가장 좋은 기준은: (문제에 제시된 소주제 질문들 / 떠오르는 생각 순서)', '4. 서론을 작성할 때 피해야 할 것은: (문제지 지문 문장 그대로 베껴 쓰기 / 화제 제시하기)'], ordered: true },
      { t: 'note', title: 'Quiz answers and explanations', text: '1. 비워 둔다 — indent the first square of every new paragraph by one block. 2. 중요하다 — adjectives in plain style take -다 directly without ㄴ/는. 3. 문제에 제시된 소주제 질문들 — each sub-question bullet should form its own body paragraph. 4. 문제지 지문 문장 그대로 베껴 쓰기 — copied sentences are excluded from character count.' },
      { t: 'link', href: '/topik-writing/', title: 'TOPIK Writing Practice Sets', note: 'Review full sample essays for Question 53 and Question 54 with scoring breakdowns' },
      { t: 'link', href: '/compare/', title: 'Grammar Comparison Guides', note: 'Explore advanced formal connectors and sentence structures for academic writing' },
    ],
  },
  {
    id: 'seyo-family-english',
    lang: 'en',
    alt: 'seyo-family',
    title: '-세요 and its family: requests, prohibitions, and permissions',
    date: '2026-09-23',
    updated: '2026-09-25',
    tags: ['English', 'Grammar'],
    excerpt: 'Almost every Korean learner memorises -세요 first, but asking, forbidding, permitting, and restricting each use distinct grammar patterns. Here is the whole family laid out side by side.',
    blocks: [
      { t: 'p', text: 'Virtually every beginner learns 「-세요」 during their first Korean lesson. But in everyday interactions, knowing how to ask politely is only one piece of the puzzle. You also need to know how to decline an action, ask for permission, and warn someone about rules.' },
      { t: 'p', text: 'Because these patterns share a courteous tone and often occur together in cafes and airports, learners easily confuse their functions. Here is the entire family compared side by side.' },
      { t: 'h', text: '1. Polite requests: -(으)세요' },
      { t: 'p', text: 'Use 「-(으)세요」 to politely ask someone to perform an action or give instructions. Because it incorporates the subject honorific 「-(으)시-」, it is perfectly safe to use with elders, teachers, and store clerks.' },
      { t: 'ex', ko: '여기에 이름을 써 주세요.', en: 'Please write your name here.' },
      { t: 'p', text: 'Note the attachment rule: verb stems ending in a vowel take 「-세요」 (가다 → 가세요), while stems ending in a consonant take 「-으세요」 (앉다 → 앉으세요). Verbs with a ㄹ final consonant drop the ㄹ entirely before attaching 세요 (만들다 → 만드세요, 살다 → 사세요).' },
      { t: 'gram', id: '30-1', note: 'Learn how polite imperative endings attach to consonant and vowel stems' },
      { t: 'h', text: 'The two faces of -(으)세요: request vs honorific statement' },
      { t: 'p', text: 'A frequent point of confusion for beginners is that 「-(으)세요」 serves two distinct grammatical roles depending on intonation and context.' },
      { t: 'p', text: 'First, it acts as a polite imperative or request: 「조용히 하세요」 (Please be quiet). Second, when used with elders or respected subjects, it functions as a regular present-tense honorific statement or question: 「선생님, 지금 어디 가세요?」 means "Teacher, where are you going?", not "Teacher, please go somewhere!".' },
      { t: 'h', text: '2. Polite negative requests: -지 마세요' },
      { t: 'p', text: 'English speakers often try to make negative requests by adding 「안」 in front of -세요 (like 안 가세요, which means "Are you not leaving?"). To tell someone politely not to do something, use 「-지 마세요」.' },
      { t: 'ex', ko: '여기에 주차하지 마세요.', en: 'Please do not park here.' },
      { t: 'ex', ko: '너무 걱정하지 마세요.', en: 'Please do not worry too much.' },
      { t: 'gram', id: '30-2', note: 'Notice how negative requests attach uniformly to verb stems without sound changes' },
      { t: 'h', text: '3. Granting and asking permission: -아/어도 되다' },
      { t: 'p', text: 'While -세요 directs an action, 「-아/어도 되다」 removes an obstacle. It tells the listener that doing something is completely fine.' },
      { t: 'quote', lines: ['여기 앉으세요. (Request: Please take a seat here.)', '여기 앉아도 돼요. (Permission: You may sit here if you like.)', '사진을 찍어도 돼요? (Question: May I take photos?)'] },
      { t: 'p', text: 'In public facilities, museums, and cafes, asking 「-아/어도 돼요?」 is the standard way to verify whether an action is permitted before proceeding.' },
      { t: 'gram', id: '34-1', note: 'Examine how permission questions work in restaurants and museums' },
      { t: 'h', text: '4. Stating rules and boundaries: -(으)면 안 되다' },
      { t: 'p', text: 'When an action violates rules, safety guidelines, or social etiquette, use 「-(으)면 안 되다」. While -지 마세요 is a polite personal plea, -(으)면 안 되다 states that an action is objectively forbidden.' },
      { t: 'ex', ko: '여기서 담배를 피우면 안 돼요.', en: 'You must not smoke here.' },
      { t: 'ex', ko: '시험 중에 휴대전화를 사용하면 안 됩니다.', en: 'You must not use mobile phones during the exam.' },
      { t: 'gram', id: '34-2', note: 'Study how strict prohibitions and societal rules are expressed' },
      { t: 'h', text: 'Polite requests for help: -아/어 주세요 vs -(으)세요' },
      { t: 'p', text: 'Compare 「이 책을 읽으세요」 and 「이 책을 읽어 주세요」. The first is an instruction: "Please read this book (for your own benefit)". The second is a personal favor: "Please read this book (for me / help me out)".' },
      { t: 'p', text: 'Whenever you ask someone to do something that benefits you personally — such as fetching water, translating a phrase, or opening a door — pair the verb with 「-아/어 주다」 before attaching -세요. In restaurants, say 「물 좀 주세요」 (Please give me water) or 「메뉴판 좀 보여 주세요」 (Please show me the menu).' },
      { t: 'h', text: 'Formal announcements: -(으)십시오 vs -(으)세요' },
      { t: 'p', text: 'On public transit announcements, in written safety manuals, and across news broadcasts, you will rarely hear 「-(으)세요」. Instead, official Korean relies on 「-(으)십시오」.' },
      { t: 'quote', lines: ['출입문이 닫힙니다. 안전선 밖으로 물러서 주십시오. (Official subway announcement: Doors closing. Please step behind the safety line.)', '비상구 위치를 확인하십시오. (Flight safety manual: Please check the emergency exit location.)'] },
      { t: 'p', text: 'Use 「-(으)세요」 in spoken conversations with real human beings in front of you. Reserve 「-(으)십시오」 for public addresses, formal speeches, and printed notices.' },
      { t: 'h', text: 'Real-world dialogues in cafes and offices' },
      { t: 'p', text: 'Notice how these four grammar patterns interact dynamically during daily routines:' },
      { t: 'dlg', lines: ['A: 저기요, 여기 노트북 충전기 꽂아도 돼요?', 'B: 네, 저쪽 벽에 있는 콘센트 쓰세요.'] },
      { t: 'p', text: 'The customer asks for permission using 「꽂아도 돼요?」, and the barista grants it while offering a polite direction with 「쓰세요」.' },
      { t: 'dlg', lines: ['A: 회의실 불을 끄고 나갈까요?', 'B: 아직 다른 팀이 회의 중이니까 불 끄지 마세요.'] },
      { t: 'p', text: 'Colleague B prevents an inconvenient action with the gentle negative request 「불 끄지 마세요」.' },
      { t: 'h', text: 'Frequently asked questions' },
      { t: 'p', text: 'Can I use -세요 when asking my boss or professor for a favor?' },
      { t: 'p', text: 'While -세요 is polite, giving a bare imperative to someone of much higher status can sound slightly direct. When asking a superior or professor for assistance, Korean speakers soften the request by adding conditional or question endings: 「확인해 주실 수 있으세요?」 (Could you possibly check this?) or 「검토해 주시겠어요?」 (Would you mind reviewing this?).' },
      { t: 'p', text: 'What is the difference between 하지 마세요 and 하면 안 돼요?' },
      { t: 'p', text: '「하지 마세요」 is an interpersonal request asking someone to refrain from an action ("Please do not do that"). 「하면 안 돼요」 is an objective rule stating that the action is impermissible under company policy, law, or etiquette ("You cannot do that / it is against regulations").' },
      { t: 'p', text: 'Why do some verbs change completely with -세요?' },
      { t: 'p', text: 'Certain common verbs have specialized honorific replacement stems. For example, instead of 먹으세요, native speakers use 「드세요」 (or 「잡수세요」). Instead of 자세요, use 「주무세요」. Instead of 있으세요 when asking someone to stay, use 「계세요」 (as in 안녕히 계세요).' },
      { t: 'h', text: 'Quick self-check quiz' },
      { t: 'p', text: 'Select the most appropriate pattern for each real-life scenario:' },
      { t: 'list', items: ['1. 도서관에서 친구에게 조용히 하라고 부탁할 때: (조용히 하세요 / 조용히 하면 안 돼요)', '2. 미술관에서 플래시 촬영이 금지되어 있음을 안내할 때: (촬영하지 마세요 / 촬영하면 안 됩니다)', '3. 식당에서 빈자리에 앉아도 되는지 물어볼 때: (앉으세요? / 앉아도 돼요?)', '4. 추운 날씨에 감기 걸리지 말라고 당부할 때: (감기 걸리지 마세요 / 감기 걸리면 안 돼요)'], ordered: true },
      { t: 'note', title: 'Quiz answers and explanations', text: '1. 조용히 하세요 — direct polite request to a peer. 2. 촬영하면 안 됩니다 — official rule/prohibition in a museum. 3. 앉아도 돼요? — checking permission before sitting. 4. 감기 걸리지 마세요 — caring personal wish and request.' },
      { t: 'p', text: 'Next time you are at a cafe in Seoul: ask for water with 「-아/어 주세요」, check if you can plug in your laptop with 「-아/어도 돼요?」, and look out for 「-지 마세요」 on signs.' },
      { t: 'link', href: '/course/first-words.html', title: 'First Words Course', note: 'Practice practical polite requests with native audio dialogues' },
      { t: 'link', href: '/compare/', title: 'Grammar Comparison Guides', note: 'Compare closely related Korean honorific and sentence ending patterns' },
    ],
  },
  {
    id: 'an-vs-mot-english',
    lang: 'en',
    alt: 'an-vs-mot',
    title: '안 vs 못: two ways to say "not" in Korean',
    date: '2026-09-23',
    updated: '2026-09-25',
    tags: ['English', 'Grammar'],
    excerpt: 'Translation apps render both as "I do not", but confusing 안 and 못 can make you sound accidentally cold or rude. Here is the distinction between choice and ability.',
    blocks: [
      { t: 'p', text: 'Compare 「저는 매운 음식을 안 먹어요」 and 「저는 매운 음식을 못 먹어요」. English translation tools often render both sentences as "I do not eat spicy food". Yet to a native Korean speaker, they convey fundamentally different attitudes.' },
      { t: 'p', text: 'In Korean, negation divides cleanly along one question: is this your deliberate choice, or an external inability?' },
      { t: 'h', text: '안: Negation of will and choice' },
      { t: 'p', text: '「안」 expresses that you are capable of doing something, but actively choose not to. It indicates intention, decision, or personal preference.' },
      { t: 'ex', ko: '저는 커피를 안 마셔요.', en: 'I do not drink coffee. (by personal choice)' },
      { t: 'ex', ko: '주말에는 일을 안 해요.', en: 'I do not work on weekends. (my decision)' },
      { t: 'gram', id: '25-1', note: 'Examine how short negation and long negation patterns express personal decisions' },
      { t: 'h', text: '못: Negation of ability and circumstance' },
      { t: 'p', text: '「못」 indicates that regardless of your desire, external circumstances, physical limitations, or lack of skill prevent you from doing it.' },
      { t: 'ex', ko: '감기에 걸려서 학교에 못 갔어요.', en: 'I caught a cold, so I could not go to school.' },
      { t: 'ex', ko: '한국어를 아직 잘 못해요.', en: 'I cannot speak Korean well yet.' },
      { t: 'gram', id: '25-2', note: 'Learn how inability and situational obstacles differ from voluntary choices' },
      { t: 'h', text: 'Why confusing them causes social awkwardness' },
      { t: 'p', text: 'Suppose a coworker invites you to dinner tonight. If you reply 「오늘 안 가요」, you are saying "I choose not to go" — which sounds blunt, almost dismissive. If you say 「오늘 선약이 있어서 못 가요」 (I have a prior engagement, so I cannot go), you express that you would attend if you were free.' },
      { t: 'dlg', lines: ['A: 오늘 저녁에 같이 밥 먹을래요?', 'B: 미안해요, 약속이 있어서 오늘은 못 가요.'] },
      { t: 'h', text: 'Adjectives take 안, not 못' },
      { t: 'p', text: 'Because adjectives describe states rather than intentional actions, adjectives almost never take 「못」.' },
      { t: 'quote', lines: ['날씨가 안 좋아요. (Correct: The weather is not good.)', '날씨가 못 좋아요. (Incorrect — weather has no ability or skill.)', '방이 안 넓어요. (Correct: The room is not spacious.)'] },
      { t: 'p', text: 'Adjectives describe inherent qualities, measurements, emotions, or environmental conditions. Since a room cannot exert willpower or possess physical capability, saying 「방이 못 넓어요」 makes no sense in Korean. When negating descriptive verbs, always stick to 「안」 or the long form 「-지 않다」.' },
      { t: 'h', text: 'Word order trap: noun + 하다 compound verbs' },
      { t: 'p', text: 'A frequent error among beginner learners involves placing the negative adverb before compound verbs that end in 「하다」. Verbs like 「공부하다」 (to study), 「운동하다」 (to exercise), and 「요리하다」 (to cook) consist of an independent Sino-Korean noun combined with the verb 「하다」.' },
      { t: 'p', text: 'In short negation with 「안」 and 「못」, the adverb must slip inside the compound, directly before 「하다」.' },
      { t: 'list', items: ['공부 안 해요 (Correct: I do not study) vs 안 공부해요 (Incorrect)', '운동 못해요 (Correct: I cannot exercise) vs 못 운동해요 (Incorrect)', '요리 안 해요 (Correct: I do not cook) vs 안 요리해요 (Incorrect)', '수영 못해요 (Correct: I cannot swim) vs 못 수영해요 (Incorrect)'], ordered: false },
      { t: 'p', text: 'Pure native verbs ending in 하다, such as 「좋아하다」 (to like) and 「싫어하다」 (to dislike), are single unbreakable words. For those verbs, place the adverb right at the front: 「안 좋아해요」 (I do not like it).' },
      { t: 'h', text: 'Short negation vs long negation: 안 vs -지 않다 and 못 vs -지 못하다' },
      { t: 'p', text: 'Korean offers two structural styles of negation: short negation placed directly in front of the verb, and long negation attached as an ending to the verb stem.' },
      { t: 'p', text: 'Short negation with 「안」 and 「못」 belongs primarily to spontaneous spoken conversation, text messages, and casual daily chats. Long negation with 「-지 않다」 and 「-지 못하다」 sounds more deliberate, formal, and objective.' },
      { t: 'ex', ko: '회의에 참석하지 못했습니다.', en: 'I was unable to attend the meeting. (formal written register)' },
      { t: 'ex', ko: '비가 오지 않습니다.', en: 'It is not raining. (official announcement or formal statement)' },
      { t: 'p', text: 'In formal presentations, business reports, news broadcasts, and TOPIK essays, long negation is strongly preferred. In everyday exchanges with friends, shopkeepers, and coworkers, short negation is the natural default.' },
      { t: 'h', text: 'The tricky spelling: 못하다 vs 못 하다' },
      { t: 'p', text: 'Korean orthography distinguishes between the single compound verb 「못하다」 (written without a space) and the adverb phrase 「못 하다」 (written with a space).' },
      { t: 'p', text: 'When you write 「못하다」 as one word, it means to perform poorly or lack proficiency: 「노래를 못해요」 means "I am bad at singing", and 「수학을 못해요」 means "I am poor at maths". When you write 「못 하다」 with a space, it indicates that a circumstance physically prevents you from performing the act: 「시간이 없어서 숙제를 못 했어요」 means "Because I had no time, I could not do the homework".' },
      { t: 'h', text: 'Real-life dialogues: dietary choices and polite refusals' },
      { t: 'p', text: 'Notice how native speakers shift between 「안」 and 「못」 depending on whether they are expressing an ethical preference, a biological limitation, or a polite scheduling conflict.' },
      { t: 'dlg', lines: ['A: 돼지고기 드실 수 있어요?', 'B: 종교적인 이유로 돼지고기는 안 먹어요.'] },
      { t: 'p', text: 'In the exchange above, Person B chooses 「안 먹어요」 because following a religious dietary rule represents a conscious commitment rather than a physical inability. Compare that with an allergy scenario below:' },
      { t: 'dlg', lines: ['A: 땅콩 아이스크림 주문할까요?', 'B: 제가 견과류 알레르기가 있어서 못 먹어요.'] },
      { t: 'p', text: 'Because food allergies cause severe medical reactions, Person B uses 「못 먹어요」. Saying 「안 먹어요」 in an allergy context would fail to communicate the biological danger.' },
      { t: 'h', text: 'Frequently asked questions' },
      { t: 'p', text: 'Is 못 more polite than 안 when turning down an invitation?' },
      { t: 'p', text: 'Yes, in social contexts turning down an invitation with 「못 가요」 sounds significantly softer than 「안 가요」. Using 「안 가요」 implies that you simply do not want to see the person or attend the event. Using 「못 가요」 signals that you would love to join if circumstances permitted.' },
      { t: 'p', text: 'Can I use 못 with verbs of knowing like 알다?' },
      { t: 'p', text: 'No. The verb 「알다」 (to know) does not take 「못」 or 「안」 in modern standard Korean. Instead, Korean uses the dedicated antonym verb 「모르다」 (to not know). You never say 「못 알아요」 or 「안 알아요」; you simply say 「몰라요」.' },
      { t: 'p', text: 'What about 있다 and 없다?' },
      { t: 'p', text: 'Similarly, 「있다」 (to exist, to have) has its own lexical opposite 「없다」 (to not exist, to lack). Native speakers never say 「안 있어요」 or 「못 있어요」 to indicate absence; they say 「없어요」.' },
      { t: 'h', text: 'Quick self-check quiz' },
      { t: 'p', text: 'Test your understanding by choosing between 안 and 못 for each sentence below:' },
      { t: 'list', items: ['1. 다리를 다쳐서 축구를 (안 / 못) 해요.', '2. 저는 건강을 위해서 탄산음료를 (안 / 못) 마셔요.', '3. 이 치마는 허리가 너무 좁아서 (안 / 못) 맞아요.', '4. 오늘 너무 바빠서 점심을 (안 / 못) 먹었어요.'], ordered: true },
      { t: 'note', title: 'Quiz answers and explanations', text: '1. 못 — an injured leg is a physical obstacle. 2. 안 — giving up soda for health is a conscious personal lifestyle choice. 3. 안 — 맞다 in the sense of fitting is descriptive, so it takes 안. 4. 못 — severe busyness prevented eating lunch despite hunger.' },
      { t: 'p', text: 'Remember: use 「안」 for deliberate decisions and descriptive adjectives. Reserve 「못」 when physical limits, skill, or busy schedules hold you back.' },
      { t: 'link', href: '/course/grammar-core.html', title: 'Building Sentences Course', note: 'Practice negative sentences with audio exercises and interactive quizzes' },
      { t: 'link', href: '/compare/', title: 'Grammar Comparisons', note: 'Explore side-by-side breakdowns of confusing Korean grammar pairs' },
    ],
  },
  {
    id: 'why-in-korean-aseo-nikka-english',
    lang: 'en',
    alt: 'why-in-korean-aseo-nikka',
    title: 'Saying "because" in Korean: -아서 vs -니까',
    date: '2026-09-23',
    updated: '2026-09-25',
    tags: ['English', 'Grammar'],
    excerpt: 'Both translate as "because" in English, yet swapping them creates awkward sentences. Here are three practical tests to choose the right cause connector every time.',
    blocks: [
      { t: 'p', text: 'Compare two common phrases: 「늦어서 죄송합니다」 and 「늦었으니까 죄송합니다」. The first is textbook natural Korean. The second sounds defensive, almost like arguing. Yet English dictionaries translate both endings simply as "because".' },
      { t: 'p', text: 'Learners struggle with Korean reason connectors not because the concepts differ, but because each grammar pattern imposes strict constraints on what type of clause can follow.' },
      { t: 'h', text: 'Rule 1: Use -(으)니까 with commands and suggestions' },
      { t: 'p', text: 'This single boundary resolves 80 percent of learner mistakes. Whenever the second half of your sentence is an imperative, suggestion, or request ending in 「-세요」, 「-(으)ㅂ시다」, or 「-(으)ㄹ까요?」, you cannot use 「-아/어서」.' },
      { t: 'quote', lines: ['비가 오니까 우산을 가져가세요. (Correct: It is raining, so take an umbrella.)', '비가 와서 우산을 가져가세요. (Incorrect — native speakers never say this.)'] },
      { t: 'p', text: 'Notice this on subway announcements and road signs: 「위험하니까 조심하세요」 (It is dangerous, so please be careful). In customer service and safety instructions, 「-(으)니까」 is standard.' },
      { t: 'gram', id: '32-2', note: 'Notice how commands and proposals naturally pair with this ending' },
      { t: 'h', text: 'Rule 2: Use -아/어서 for greetings, apologies, and thanks' },
      { t: 'p', text: 'Social formulas require 「-아/어서」. Using 「-(으)니까」 when apologising or thanking someone makes it sound as though you are presenting an intellectual argument rather than expressing sincere emotion.' },
      { t: 'ex', ko: '늦어서 죄송합니다.', en: 'Sorry for being late.' },
      { t: 'ex', ko: '도와주셔서 감사합니다.', en: 'Thank you for helping me.' },
      { t: 'ex', ko: '만나서 반갑습니다.', en: 'Nice to meet you.' },
      { t: 'p', text: 'Saying 「도와줬으니까 감사합니다」 sounds bizarrely transactional. Memorise these everyday courtesy phrases as single chunks.' },
      { t: 'gram', id: '32-1', note: 'Review standard cause-and-effect clauses used in daily conversation' },
      { t: 'h', text: 'Rule 3: Past tense marking differs' },
      { t: 'p', text: 'Never attach past tense markers 「-았/었-」 directly inside 「-아/어서」. The tense is marked only on the final verb at the end of the sentence.' },
      { t: 'quote', lines: ['바빠서 못 갔어요. (Correct: I was busy, so I could not go.)', '바빴어서 못 갔어요. (Incorrect — double past tense is redundant.)', '어제 바빴으니까 오늘은 쉴게요. (Correct — -(으)니까 accepts past tense freely.)'] },
      { t: 'p', text: 'Because 「-아/어서」 establishes a continuous sequential relationship where the first event naturally flows into the second, Korean grammar requires the entire sentence to share the tense of the concluding verb. Marking the past inside 「-아/어서」 is grammatically invalid on formal proficiency tests like TOPIK.' },
      { t: 'h', text: 'Objective cause vs subjective reasoning' },
      { t: 'p', text: 'Beyond grammar rules, a subtle difference in attitude separates these two endings. 「-아/어서」 presents an objective, widely accepted natural consequence. Anyone looking at the situation would agree with the link.' },
      { t: 'ex', ko: '배가 너무 아파서 병원에 다녀왔어요.', en: 'My stomach hurt so much that I went to the hospital.' },
      { t: 'p', text: 'By contrast, 「-(으)니까」 highlights the speaker\'s personal judgment, observation, or deduction. The reason serves as justification for what the speaker believes or proposes.' },
      { t: 'ex', ko: '제가 직접 먹어 보니까 아주 맛있더라고요.', en: 'I tasted it myself, and found it delicious.' },
      { t: 'h', text: 'What about 때문에 and -기 때문에?' },
      { t: 'p', text: '「때문에」 connects directly to nouns (비 때문에), or to verbs using 「-기 때문에」 (춥기 때문에). It provides a neutral, objective explanation and is especially common in formal writing and news broadcasts.' },
      { t: 'ex', ko: '폭설 때문에 비행기가 결항되었습니다.', en: 'Due to heavy snowfall, flights were cancelled.' },
      { t: 'ex', ko: '물가가 올랐기 때문에 소비가 줄어들었습니다.', en: 'Because prices rose, consumer spending declined.' },
      { t: 'gram', id: '32-3', note: 'Learn formal noun and verb combinations used in essays and news' },
      { t: 'h', text: 'The busy excuse trap: -느라고 vs -아/어서' },
      { t: 'p', text: 'Intermediate learners often encounter another reason connector: 「-느라고」. While 「-아/어서」 simply links a cause to an effect, 「-느라고」 specifies that focusing your energy on one active task directly caused a negative outcome or prevented you from doing something else.' },
      { t: 'ex', ko: '시험공부를 하느라고 어젯밤에 잠을 못 잤어요.', en: 'Because I was studying for the exam, I could not sleep last night.' },
      { t: 'p', text: 'Notice two strict restrictions: the subject of both clauses must be the identical person, and the second clause must describe an undesirable consequence or sacrifice. You cannot use 「-느라고」 with adjectives or positive results. For simple neutral facts, stick with 「-아/어서」.' },
      { t: 'h', text: 'Side-by-side comparison summary' },
      { t: 'list', items: ['-아/어서: Objective cause, apologies and thanks, strictly NO past tense in clause 1, NO imperatives or suggestions in clause 2', '-(으)니까: Subjective reasoning and discovery, allows past tense (-았/었으니까), MANDATORY for imperatives (-세요) and suggestions (-ㅂ시다)', '-기 때문에: Formal and written cause, objective facts, pairs with nouns directly (N 때문에), common in reports and essays'], ordered: false },
      { t: 'h', text: 'Real-world dialogues: choosing the right connector' },
      { t: 'p', text: 'Listen to how native speakers switch between connectors in common daily interactions:' },
      { t: 'dlg', lines: ['A: 이번 주말에 등산하러 갈까요?', 'B: 날씨가 추우니까 따뜻하게 입고 오세요.'] },
      { t: 'p', text: 'Because Person B provides a piece of advice ending in the imperative 「입고 오세요」, only 「추우니까」 fits. Using 「추워서」 here would sound unnatural.' },
      { t: 'dlg', lines: ['A: 민수 씨, 어제 동창 모임에 왜 안 왔어요?', 'B: 갑자기 회사에 급한 일이 생겨서 못 갔어요.'] },
      { t: 'p', text: 'In reporting an objective sequence of events explaining why one missed a gathering, 「일이 생겨서」 provides the courteous, natural answer.' },
      { t: 'h', text: 'Frequently asked questions' },
      { t: 'p', text: 'Can I use -아/어서 when asking someone out for lunch?' },
      { t: 'p', text: 'No. If you want to invite someone by saying "I am hungry, so shall we eat?", you must use 「-(으)니까」: 「배고프니까 같이 밥 먹을까요?」. Because the sentence ends with a suggestion 「-(으)ㄹ까요?」, 「배고파서 같이 밥 먹을까요?」 is ungrammatical.' },
      { t: 'p', text: 'Why do I hear Koreans say 바빴어서 on TV dramas?' },
      { t: 'p', text: 'In colloquial casual speech, some native speakers slip into double past tense marking like 「피곤했어서」 or 「바빴어서」 to emphasize that the state occurred in the remote past. However, Korean language institutes and TOPIK examiners strictly classify this as colloquial error. In formal writing, interviews, and language exams, stick firmly to 「피곤해서」.' },
      { t: 'p', text: 'How do I choose between (이)라서 and (이)기 때문에 for nouns?' },
      { t: 'p', text: 'With nouns, 「(이)라서」 represents the spoken colloquial form of -아/어서: 「주말이라서 길이 막혀요」 (It is the weekend, so roads are congested). By contrast, 「명사 + 때문에」 or 「명사 + (이)기 때문에」 represents formal and written style: 「주말 때문에」 or 「주말이기 때문에」. Use 「(이)라서」 in daily chat and 「때문에」 in formal reports.' },
      { t: 'h', text: 'Quick self-check quiz' },
      { t: 'p', text: 'Choose the correct ending for each sentence below:' },
      { t: 'list', items: ['1. 길이 많이 (막혀서 / 막히니까) 지하철을 탑시다.', '2. 초대해 주 (셔서 / 시니까) 진심으로 감사드립니다.', '3. 어제 비가 많이 (와서 / 왔어서) 야구 경기가 취소되었어요.', '4. 창밖을 (보니까 / 봐서) 눈이 하얗게 쌓여 있었어요.'], ordered: true },
      { t: 'note', title: 'Quiz answers and explanations', text: '1. 막히니까 — ending in proposal 탑시다 requires -(으)니까. 2. 셔서 — expressions of gratitude require -아/어서. 3. 와서 — standard past causal clause without double past marking. 4. 보니까 — discovering a situation upon looking calls for -(으)니까.' },
      { t: 'link', href: '/course/grammar-core.html', title: 'Building Sentences Course', note: 'Study fundamental verb endings and connecting clauses with audio drills' },
      { t: 'link', href: '/compare/', title: 'Grammar Comparison Guides', note: 'Explore 73 side-by-side comparisons of easily confused Korean grammar points' },
    ],
  },
  {
    id: 'when-to-use-banmal-english',
    lang: 'en',
    alt: 'when-to-use-banmal',
    title: 'When to use banmal: the polite vs casual dilemma',
    date: '2026-09-23',
    updated: '2026-09-25',
    tags: ['English', 'Grammar'],
    excerpt: 'Standard textbooks rarely explain when it is actually safe to drop honorifics. Here is how casual speech differs from respect, and how to navigate Korean social levels.',
    blocks: [
      { t: 'p', text: 'Korean textbooks usually start with polite 「-아요/어요」 and stay there indefinitely. When learners watch Korean dramas or talk with friends, they discover that nobody speaks exclusively in standard polite forms. Deciding when to switch to casual speech (반말) causes endless anxiety for beginners.' },
      { t: 'p', text: 'Dropping honorifics too early can cause genuine offense, while clinging to stiff formality with a close friend feels emotionally distant. Understanding the social mechanics behind speech levels is essential for building natural friendships in Korea.' },
      { t: 'h', text: 'The safe baseline: 해요체 works almost everywhere' },
      { t: 'p', text: 'As a beginner or intermediate learner, you can use 「해요체」 (-아요/어요) in nearly any daily situation. It is neither stiffly formal nor rude. Native speakers never take offence at a foreign learner speaking standard polite Korean.' },
      { t: 'p', text: 'There are four primary speech levels you will encounter in real life.' },
      { t: 'list', items: ['합쇼체 (-습니다 / -습니까): Formal polite style used in presentations, news broadcasts, business meetings, and customer service.', '해요체 (-아요 / -어요): Informal polite style used for the vast majority of everyday conversations with colleagues and acquaintances.', '해체 (-아 / -어): Casual speech (반말) reserved for close friends, younger siblings, and children.', '해라체 (-(느)ㄴ다): Plain narrative style. This is primarily a written style for newspapers, books, and essays, not spoken rudeness.'], ordered: false },
      { t: 'h', text: 'Speech level and honorifics are two different axes' },
      { t: 'p', text: 'The biggest point of confusion for English speakers is conflating speech level with subject honorifics. Whom you are addressing (the listener) and whom you are talking about (the grammatical subject) are separate choices.' },
      { t: 'quote', lines: ['동생이 집에 가요. (Polite style to listener, younger subject)', '할머니께서 집에 가세요. (Polite style to listener, honored subject with -(으)시-)'] },
      { t: 'p', text: 'In both sentences, the speaker speaks politely to the listener using 「-요」. The honorific infix 「-(으)시-」 is added only because grandmother is the respected subject. You can even use casual speech with a friend while still respecting your grandmother: 「할머니 주무셔」.' },
      { t: 'gram', id: '28-1', note: 'Use this marker to honor the person performing an action regardless of speech style' },
      { t: 'h', text: 'Special honorific vocabulary' },
      { t: 'p', text: 'Certain frequent Korean verbs change completely when referring to an elder or respected subject.' },
      { t: 'list', items: ['먹다 (eat) becomes 「드시다」 or 「잡수시다」', '자다 (sleep) becomes 「주무시다」', '있다 (stay/exist) becomes 「계시다」', '말하다 (speak) becomes 「말씀하시다」', '주다 (give) becomes 「드리다」 when offering something to an elder'], ordered: false },
      { t: 'gram', id: '28-2', note: 'Review verbs that replace everyday roots entirely in polite contexts' },
      { t: 'h', text: 'Why Koreans ask your age: the birth-year contract' },
      { t: 'p', text: 'Foreigners often feel caught off guard when a new Korean acquaintance asks 「몇 살이세요?」 (How old are you?) within minutes of meeting. This is not personal nosiness. Korean society uses age to calibrate the linguistic baseline between two speakers.' },
      { t: 'p', text: 'If you were born in the identical year, you are 「동갑」 (peers of the same age). Same-age peers can transition to mutual banmal quite naturally after establishing friendship. If there is an age gap, the younger person generally continues to use polite language unless explicitly told otherwise.' },
      { t: 'h', text: 'How to transition to banmal: the invitation phrases' },
      { t: 'p', text: 'Do not assume that casual conversation automatically allows banmal. Switching to banmal requires explicit mutual consent, usually initiated by the older person: 「말 편하게 하세요」 (feel free to speak casually).' },
      { t: 'dlg', lines: ['A: 우리 말 편하게 할까요?', 'B: 네, 편하게 말해요.'] },
      { t: 'p', text: 'Common phrases used to lower speech levels include:' },
      { t: 'list', items: ['말 편하게 하세요. (Please speak comfortably / feel free to use casual language.)', '말 놓으셔도 돼요. (You may lower your speech with me.)', '우리 말 놓을까? (Shall we speak casually together? — between same-age peers)', '이제 편하게 불러. (Call me comfortably from now on.)'], ordered: false },
      { t: 'h', text: 'Where banmal is strictly prohibited' },
      { t: 'p', text: 'Even native Korean adults who are close friends refrain from banmal in specific environments. Dropping honorifics in these situations creates awkwardness or professional reprimands.' },
      { t: 'list', items: ['In the workplace: During meetings, client calls, or company presentations, maintain formal or polite speech with colleagues, even if you are best friends outside work', 'With service workers: Always address restaurant waitstaff, taxi drivers, and hotel clerks in polite language; using banmal with customer service staff is considered extremely rude', 'With strangers of any age: Even if someone looks younger than you, address them with -요 until you establish an introduction', 'In university clubs: Senior students (선배) and junior students (후배) typically maintain polite speech until formal club hierarchies allow lowering language'], ordered: false },
      { t: 'h', text: 'Real-world dialogues: negotiating speech levels' },
      { t: 'p', text: 'Here is how two university students break the ice and negotiate their speech style:' },
      { t: 'dlg', lines: ['A: 혹시 몇 년생이세요?', 'B: 저는 2002년생이에요. 혹시 동갑이세요?', 'A: 맞아요! 저도 2002년생이에요. 우리 이제 말 편하게 하자.', 'B: 그래, 좋아! 앞으로 친하게 지내자.'] },
      { t: 'p', text: 'Notice that they begin with full honorifics (몇 년생이세요?). Once they verify they share the exact same birth year, Person A proposes switching with 「우리 이제 말 편하게 하자」, and Person B immediately accepts.' },
      { t: 'h', text: 'Frequently asked questions' },
      { t: 'p', text: 'Can I use banmal with someone younger than me right away?' },
      { t: 'p', text: 'No. Unless the person is an obvious young child (under 10), speaking uninvited banmal to an adult simply because they are a few years younger sounds arrogant. Adult strangers always deserve polite speech.' },
      { t: 'p', text: 'What if someone speaks banmal to me first?' },
      { t: 'p', text: 'If an older person or colleague speaks banmal to you, do not automatically mirror it back. In Korean relationships, asymmetric speech levels are common: an older mentor may speak banmal to you while you respond in jondaetmal. Only speak banmal back if they explicitly invite you to speak mutually comfortably.' },
      { t: 'p', text: 'Why do some married couples speak polite Korean to each other?' },
      { t: 'p', text: 'Many modern Korean couples choose to maintain mutual 해요체 (-아요/어요) even after decades of marriage. They find that polite speech prevents heated arguments, preserves emotional respect, and models courteous behavior for their children.' },
      { t: 'h', text: 'Quick self-check quiz' },
      { t: 'p', text: 'Determine whether casual speech (반말) is appropriate in each scenario:' },
      { t: 'list', items: ['1. 식당에서 아르바이트생에게 물을 달라고 할 때: (반말 / 존댓말)', '2. 회사 공식 회의에서 입사 동기이자 친구에게 발언할 때: (반말 / 존댓말)', '3. 대학 축제에서 처음 만난 동갑내기 친구와 합의 후 이야기할 때: (반말 / 존댓말)', '4. 동아리 선배가 \'말 편하게 해\'라고 했을 때 혼자 바로 반말을 쓸지: (상대에게 확인 후 신중히 사용 / 즉시 반말)'], ordered: true },
      { t: 'note', title: 'Quiz answers and explanations', text: '1. 존댓말 — service staff must always be addressed politely. 2. 존댓말 — professional settings demand formality regardless of private friendship. 3. 반말 — same-age peers who mutually agree to lower language. 4. 상대에게 확인 후 신중히 사용 — junior students usually ease into softened polite speech rather than jumping abruptly to pure banmal.' },
      { t: 'p', text: 'Remember the golden rule of Korean etiquette: when uncertain, stay polite. Using honorifics by accident merely sounds slightly formal. Dropping honorifics without permission can ruin a relationship.' },
      { t: 'link', href: '/course/grammar-core.html', title: 'Building Sentences Course', note: 'Practice basic honorific verb stems and particle contrasts' },
      { t: 'link', href: '/compare/', title: 'Grammar Comparison Guides', note: 'Explore comparisons between casual speech, polite style, and formal honorifics' },
    ],
  },
  {
    id: 'topik-6-for-free-english',
    lang: 'en',
    alt: 'topik-6-for-free',
    title: 'How to reach TOPIK level 6 for free',
    date: '2026-09-23',
    updated: '2026-09-25',
    tags: ['English', 'TOPIK'],
    excerpt: 'Language academies often charge hundreds of dollars a month for TOPIK prep. Here is a structured roadmap from Hangul to Level 6 using free resources available on this site.',
    blocks: [
      { t: 'p', text: 'Commercial Korean courses often charge hefty monthly subscriptions, and purchasing individual textbooks for every single level quickly adds up. Preparing from complete beginner all the way to TOPIK Level 6 without spending money is entirely possible. This guide is not marketing copy; it details the specific free learning tools available on this platform and explains how to use them in a logical sequence so that each stage builds on the previous one rather than leaving gaps.' },
      { t: 'h', text: 'Step 1: From Hangul to structured sentences' },
      { t: 'p', text: 'If you cannot read the alphabet yet, begin with the Read Korean course. Hangul was engineered to be learned quickly: King Sejong designed it in the fifteenth century with the explicit goal that ordinary people should be able to learn it within a few days. The course walks through vowels, consonants, and syllable construction systematically, with native audio attached to every combination so you build correct pronunciation habits from the start rather than learning bad habits from romanised spellings.' },
      { t: 'p', text: 'Once you can sound out any word, move through the introductory grammar courses. These cover survival greetings, ordering food, asking for directions, and the basic mechanics of Korean sentences: the role of particles, how verbs conjugate, and why Korean sentences end with the verb instead of beginning with it. These foundational habits matter because the writing section of TOPIK II expects you to construct sentences naturally, not to translate English patterns word for word.' },
      { t: 'link', href: '/course/', title: 'Interactive Courses', note: 'Explore structured courses covering beginner through advanced grammar in bite-sized lessons' },
      { t: 'h', text: 'Step 2: Master 290 grammar patterns in context' },
      { t: 'p', text: 'Memorising isolated grammar rules breaks down as you reach intermediate and advanced levels. A rule that works in isolation often needs adjustment when it meets another grammar pattern. In real communication, subtle nuances distinguish seemingly similar endings — for example, -(으)ㄹ 것이다 sounds like a neutral prediction, while -(으)ㄹ 텐데 signals that the speaker expects a specific result based on prior knowledge. TOPIK II reading passages rely heavily on these distinctions.' },
      { t: 'p', text: 'The sentence builder on this site includes 290 essential grammar points across beginner, intermediate, and advanced tiers. Each point comes with clear definitions, natural example sentences, and interactive drills where you write your own sentences rather than merely skimming a rule. Writing practice turns passive recognition into active production — exactly what the essay questions on TOPIK II demand.' },
      { t: 'gram', id: '42-3', note: 'Describe how your Korean reading ability gradually improves as you accumulate practice hours' },
      { t: 'p', text: 'Work through the grammar points in level order. Do not skip ahead to advanced patterns until the intermediate ones feel automatic. The TOPIK II reading section expects you to identify grammar in complex contexts, and that only happens when the underlying patterns are already familiar enough that you do not need to actively puzzle them out.' },
      { t: 'link', href: '/sentence/', title: '290 Korean Grammar Patterns', note: 'Browse points by level with authentic examples and interactive practice' },
      { t: 'h', text: 'Step 3: Train with authentic exam question formats' },
      { t: 'p', text: 'To be completely transparent, the questions on this site are original practice exercises written to match official TOPIK patterns, not leaked past exam papers. Every reading and listening question comes with line-by-line answer explanations, and essay questions provide model answers with analytical scoring rubrics that explain why particular phrasing receives full marks and why common learner mistakes lose points.' },
      { t: 'list', items: ['TOPIK Reading: Work through short announcements, news editorials, and long narrative passages. Every unfamiliar vocabulary item links to an instant glossary lookup so you do not lose momentum mid-passage.', 'TOPIK Listening: Listen to realistic dialogues recorded at official test tempo. Synchronous scripts let you follow along and identify exactly where your comprehension broke down so you can target that specific pattern.', 'TOPIK Writing: Question 53 asks you to complete a short passage. Question 54 asks you to write an argumentative essay of 600 to 700 characters. Both question types require grammatical range and vocabulary appropriate to the written register, which is more formal than conversational Korean.'], ordered: false },
      { t: 'gram', id: '38-2', note: 'Express intention and purpose when describing why you are training with each question type' },
      { t: 'p', text: 'When practising essay writing, study the model answers carefully before drafting your own. Notice how strong answers use connecting expressions to link paragraphs, how they balance both sides of an argument before stating a conclusion, and how they avoid casual speech endings. These are patterns you can learn systematically rather than hoping they appear naturally.' },
      { t: 'link', href: '/topik-writing/', title: 'TOPIK Writing Practice', note: 'Study essay outlines, sample answers, and key scoring criteria' },
      { t: 'h', text: 'Step 4: Consistent spaced repetition' },
      { t: 'p', text: 'Most learners who fall short of Level 6 do not fail because study material is unavailable. They fall short because they stop studying after two or three weeks when the initial excitement fades. Steady daily habits matter far more than weekend study marathons followed by days of inactivity. The brain consolidates new language patterns during sleep and downtime, so spreading practice across more days produces stronger retention than cramming the same total hours into fewer sessions.' },
      { t: 'gram', id: '41-2', note: 'Turn verbs into nouns to track daily habits like reading Korean and reviewing grammar' },
      { t: 'p', text: 'Build a daily rhythm that fits your actual schedule rather than an ideal one. Solve three reading passages in the morning, review five grammar points during your commute, and draft one short writing outline in the evening. Even thirty minutes of focused practice each day adds up to over 180 hours across a year — more than enough to move from beginner to advanced if the practice is deliberate rather than passive.' },
      { t: 'h', text: 'What free actually means here' },
      { t: 'p', text: 'Every resource linked in this guide is available without registration or payment. No premium tier unlocks grammar points that the free version hides. No listening questions are paywalled. The courses, the grammar drills, the reading passages, and the essay practice are all open. The only investment required is time — and for TOPIK Level 6, that investment is measured in months of consistent practice, not in hundreds of dollars of course fees.' },
      { t: 'link', href: '/topik-reading/', title: 'TOPIK Reading Practice', note: 'Passages at every TOPIK difficulty level with vocabulary notes and answer explanations' },
      { t: 'link', href: '/topik-listening/', title: 'TOPIK Listening Practice', note: 'Dialogues recorded at authentic test speed with full transcripts' },
    ],
  },
  {
    id: 'which-topik-level-do-you-need-english',
    lang: 'en',
    alt: 'which-topik-level-do-you-need',
    title: 'Which TOPIK level do you actually need?',
    date: '2026-09-23',
    updated: '2026-09-25',
    tags: ['English', 'TOPIK'],
    excerpt: 'You do not register for a specific level. You choose between two exams, and your score determines your level from 1 to 6. Here is how the structure works and where to aim.',
    blocks: [
      { t: 'p', text: 'Setting a goal like "I want to be good at Korean" often leads to burnout because there is no finish line. The Test of Proficiency in Korean, commonly known as TOPIK, provides clear benchmarks that give your study a direction. Even if you never plan to submit a TOPIK certificate to a university or employer, understanding how the level system works helps you measure realistic progress and choose appropriate study material at each stage.' },
      { t: 'h', text: 'You choose the exam, not the level' },
      { t: 'p', text: 'A common misconception among beginners is that you register for a specific grade, such as Level 3. In reality, there are only two separate examinations offered, and your score on the day determines which level appears on your certificate.' },
      { t: 'list', items: ['TOPIK I: Evaluates beginner ability through 30 listening questions and 40 reading questions. Based on your combined score, you receive either Level 1 or Level 2. There is no writing section in TOPIK I whatsoever.', 'TOPIK II: Evaluates intermediate to advanced ability through 50 listening questions, 4 essay and sentence-writing tasks, and 50 reading questions. Depending on your final score, you receive Level 3, 4, 5, or 6. The same exam determines all four outcomes.'], ordered: false },
      { t: 'p', text: 'This structure has a practical implication: if you are aiming for Level 5 or 6, you cannot simply "try for Level 5" in isolation. You register for TOPIK II and hope your performance that day clears the threshold for Level 5 rather than landing in Level 4. Planning around score thresholds is therefore more useful than planning around level labels alone.' },
      { t: 'gram', id: '39-2', note: 'Use this pattern when setting score prerequisites for a target certificate level' },
      { t: 'h', text: 'Score thresholds for each level' },
      { t: 'p', text: 'The TOPIK exam is scored out of 300 points. Levels are awarded based on the following approximate thresholds, which have remained broadly consistent across recent administrations. Always verify with the official TOPIK announcement before your registration date.' },
      { t: 'list', items: ['Level 1: TOPIK I, 80 points and above', 'Level 2: TOPIK I, 140 points and above', 'Level 3: TOPIK II, 120 points and above', 'Level 4: TOPIK II, 150 points and above', 'Level 5: TOPIK II, 190 points and above', 'Level 6: TOPIK II, 230 points and above'], ordered: false },
      { t: 'h', text: 'Common benchmarks for real-world goals' },
      { t: 'p', text: 'Requirements vary widely by institution and change over time. Always check the official website of the university or employer you are applying to rather than relying on summaries written months earlier. The following reflects how levels are commonly used in practice across Korea.' },
      { t: 'list', items: ['Undergraduate admissions: Most Korean universities set Level 3 as the minimum requirement for admission, with many academic programmes recommending Level 4 for students who need to attend lectures taught entirely in Korean.', 'Graduation requirements: Universities often ask international students to advance one level above their entry score before graduating. A student admitted with Level 3 is typically expected to obtain Level 4 before receiving a degree.', 'Graduate school: Level 4 or 5 is standard depending on the academic field. Programmes taught in English may waive the requirement, but Korean-language programmes often set Level 5 as a strict prerequisite.', 'Employment: Companies hiring for roles where Korean communication is essential typically look for Level 4 or higher. Some professional roles in government and finance specify Level 5.', 'Visa and immigration: Points-based criteria change frequently. Check official immigration announcements directly rather than third-party blogs, as many such posts describe eligibility requirements that have since changed.'], ordered: false },
      { t: 'gram', id: '38-4', note: 'Express the purpose behind preparing for a specific certificate level' },
      { t: 'h', text: 'A practical default target' },
      { t: 'p', text: 'If you do not have a specific deadline from an employer or university, Level 4 is the most practical default target for most learners. Level 4 marks the threshold where you can understand news articles, follow structured academic discussions, and handle everyday professional interactions without relying on a dictionary at every turn. It represents genuine communicative independence rather than just tourist-level survival ability.' },
      { t: 'p', text: 'Level 6 is a realistic long-term target for motivated learners who plan to work or study in Korea, but it should be approached after Level 4 is stable. Jumping straight from beginner material into TOPIK II preparation wastes study time because the gap between Level 2 and Level 3 is considerable. Building a strong foundation in reading and grammar first makes the later jump to Level 5 and 6 much more efficient.' },
      { t: 'link', href: '/topik-reading/', title: 'TOPIK Reading Practice', note: 'Solve reading passages with line-by-line grammar analysis and vocabulary notes' },
      { t: 'link', href: '/topik-listening/', title: 'TOPIK Listening Practice', note: 'Listen to authentic dialogue audio paired with full transcripts' },
      { t: 'h', text: 'How to build toward your target level' },
      { t: 'p', text: 'Identify your current approximate level honestly. If you cannot read Korean comfortably, begin with the Hangul course and foundational grammar before attempting any practice questions. If you can already handle short passages but lose comprehension in longer ones, focus on building vocabulary range and practising the longer reading formats that appear in TOPIK II.' },
      { t: 'gram', id: '38-5', note: 'Express deciding on a concrete study schedule aligned to your target level' },
      { t: 'p', text: 'TOPIK is offered several times a year overseas and more frequently inside Korea. Registration windows close weeks before the exam date, and the schedule varies by country. Build your study timeline around the next available exam date that is realistically achievable rather than the nearest one that is only weeks away. Attempting TOPIK II before your vocabulary and grammar are solid enough for Level 3 is unlikely to yield the score you need and costs both money and confidence.' },
      { t: 'p', text: 'Choose your target level, verify the current registration dates on the official TOPIK website, and work backward to build a weekly study plan that reaches your target score before the exam date. Consistent daily practice over several months beats intensive last-minute cramming at every proficiency level.' },
      { t: 'link', href: '/course/', title: 'Interactive Courses', note: 'Start from Hangul or jump into intermediate grammar with structured lessons' },
      { t: 'link', href: '/sentence/', title: '290 Grammar Patterns', note: 'Build active writing skill with interactive sentence drills at every level' },
    ],
  },
  {
    id: 'read-hangul-in-a-morning-english',
    lang: 'en',
    alt: 'read-hangul-in-a-morning',
    title: 'Can you really learn to read Hangul in one morning?',
    date: '2026-09-23',
    updated: '2026-09-25',
    tags: ['English', 'Roadmap'],
    excerpt: 'People often say you can learn Hangul in a single morning. That claim is half true and half misleading. Here is what actually happens in three hours, and what takes several weeks.',
    blocks: [
      { t: 'p', text: 'Search for advice on how to learn Korean, and you will quickly see people claiming that Hangul can be learned in a single morning. Some even say two hours. That claim is neither a total lie nor the whole truth. It helps to separate what genuinely takes one morning from what takes weeks of practice, because conflating the two sets up beginners for unnecessary frustration when their reading speed after three hours does not match the advertising.' },
      { t: 'h', text: 'Why Hangul is fast to learn' },
      { t: 'p', text: 'Most alphabets in the world evolved slowly from pictograms over thousands of years. Letters lost their original shapes through centuries of handwriting, so nobody can explain why the letter A looks like an upside-down ox head. You simply memorise the shapes.' },
      { t: 'p', text: 'Hangul is different. King Sejong and his scholars designed it in 1443 and published it in 1446. The explicit design goal was that ordinary people should be able to learn it in a few days. The shapes of the letters reflect that design philosophy directly, which is why the system feels learnable in a way that random letter shapes do not.' },
      { t: 'list', items: ['The five basic consonants mirror speech organs: 「ㄱ」 shows the tongue root blocking the throat, 「ㄴ」 shows the tongue tip touching the upper gums, 「ㅁ」 outlines the mouth, 「ㅅ」 depicts the teeth, and 「ㅇ」 represents the throat.', 'Adding a stroke strengthens the sound: 「ㄱ」 becomes 「ㅋ」, 「ㄴ」 becomes 「ㄷ」 then 「ㅌ」, 「ㅁ」 becomes 「ㅂ」 then 「ㅍ」, and 「ㅅ」 becomes 「ㅈ」 then 「ㅊ」. You do not memorise unrelated shapes; you add a single stroke.', 'Doubling a letter creates a tense consonant: 「ㄲ」, 「ㄸ」, 「ㅃ」, 「ㅆ」, 「ㅉ」. The rule is visible at a glance — two of the same character equals the tense version.', 'Vowels are built from three components: a horizontal line, a vertical line, and a short tick. Adding a second tick adds a y sound: 「ㅏ」 becomes 「ㅑ」, and 「ㅓ」 becomes 「ㅕ」.'], ordered: false },
      { t: 'p', text: 'You do not memorise forty random shapes. You learn five base shapes and two simple rules about how strokes extend them. That is why one morning is genuinely enough to understand the alphabet on paper and decode unfamiliar syllables by sounding them out.' },
      { t: 'h', text: 'Letters sit in syllable blocks' },
      { t: 'p', text: 'Unlike English letters written in a continuous linear row, Korean letters assemble into neat square blocks. Each block corresponds to exactly one spoken syllable. The consonant 「ㅎ」, vowel 「ㅏ」, and final consonant 「ㄴ」 assemble together as 「한」. The word 한국어 (Korean language) contains three blocks and three syllables.' },
      { t: 'p', text: 'Beginners sometimes find this arrangement unfamiliar at first because no European writing system organises letters this way. But it actually speeds up reading once you get used to it. Because every block is one rhythmic beat, your eyes can easily see where syllables begin and end, which removes the ambiguity that plagues learners of English about where word stress falls.' },
      { t: 'link', href: '/course/hangul.html', title: 'Read Korean — Hangul Reading Course', note: 'Practice every vowel, consonant, and syllable combination with clear audio' },
      { t: 'h', text: 'What does not happen in one morning' },
      { t: 'p', text: 'Here is the honest part that short online videos typically omit. Recognising twenty-four letters and understanding how they combine into syllable blocks is not the same as fluent reading. Real Korean speech involves a set of pronunciation rules where written letters change their sound when they meet adjacent sounds in a word. These rules are completely regular and can be learned, but they cannot be absorbed in three hours.' },
      { t: 'list', items: ['Final consonants carry over into following vowels: 「한국어」 is written with 「국」 and 「어」 as separate blocks, but spoken as [한구거] because the ㄱ of 국 links to the following vowel.', 'The consonant 「ㅎ」 softens or disappears between voiced sounds: 「좋아요」 is pronounced [조아요] because the ㅎ between two voiced sounds weakens and disappears.', 'Certain consonants assimilate to match their neighbours: 「신라」 is pronounced [실라], and 「학년」 is pronounced [항년] because consonants change to match the sounds beside them.'], ordered: false },
      { t: 'p', text: 'These assimilation rules cannot be absorbed in three hours. Expecting to read street signs fluently on day one leads to needless frustration, not because Hangul is difficult but because the pronunciation layer on top of the written system requires separate practice with audio.' },
      { t: 'gram', id: '43-2', note: 'Use this pattern when describing how much time or effort a learning goal requires' },
      { t: 'h', text: 'A realistic timeline for beginners' },
      { t: 'p', text: 'If you plan your first month with realistic expectations, Korean feels far more manageable than the ambitious claims on YouTube suggest. The timeline below is not a guarantee — individual variation is significant — but it reflects what most learners who practice daily report.' },
      { t: 'list', items: ['Morning 1 (3 hours): Memorise basic consonants, basic vowels, and how to combine them into simple syllables without final consonants.', 'Days 2 to 4: Practice final consonants (받침) and simple batchim combinations. Start using audio from the beginning so your eyes and ears connect the written and spoken forms together.', 'Weeks 2 to 3: Read short words aloud alongside audio recordings to pick up sound change patterns naturally. Do not try to memorise the rules abstractly; let the audio examples build the habit.', 'Week 4: Read full sentences slowly without relying on romanised spellings. At this point most learners can decode any written Korean word, even if they do not know its meaning.'], ordered: true },
      { t: 'gram', id: '39-1', note: 'Connect study conditions and expected outcomes naturally — useful for describing your own learning plan' },
      { t: 'p', text: 'Never rely on romanisation such as guk or annyeong as a learning crutch. Roman letters map poorly onto Korean phonemes — the romanisation system was designed for non-learners to approximate sounds, not to help learners build accurate reading habits. Romanisation also slows down your reading speed because you are decoding through a second layer instead of reading the actual script directly. Spend your first morning with the actual alphabet, and leave the sound change rules for the weeks ahead when you have audio to guide you.' },
      { t: 'link', href: '/course/first-words.html', title: 'First Words Course', note: 'Read your first real vocabulary words and greetings with native audio' },
    ],
  },
  {
    id: 'travel-korean-survival-guide-english',
    lang: 'en',
    alt: 'travel-korean-survival-guide',
    title: 'Travel Korean Survival Guide: 43 Essential Phrases in 3 Tiers',
    date: '2026-09-20',
    updated: '2026-09-25',
    tags: ['English', 'Travel'],
    excerpt: 'From airport arrival to subway transit, hotel check-in, ordering food, and handling emergencies — master 43 essential travel phrases split into Easy, Standard, and Accurate tiers with audio, PDF pamphlet, and recording studio.',
    blocks: [
      { t: 'p', text: 'Travelling in Korea without speaking Korean can feel intimidating, but you do not need hundreds of grammar rules to get around comfortably. In fact, most traditional phrasebooks fail because they hand you long, literary sentences that are awkward to say under pressure.' },
      { t: 'p', text: 'Instead, we organized 43 essential phrases into **7 real-life situations** and broke each one into **3 difficulty tiers** so you always have the right phrase ready.' },
      { t: 'h', text: 'The 3-Tier Approach: Speak at your own comfort level' },
      { t: 'list', items: ['**Tier 1: Easy (Keywords)** — Single words or ultra-short phrases. If you freeze up, just saying the keyword with a questioning tone gets your point across immediately.', '**Tier 2: Standard (Polite 해요체)** — The universal sweet spot. Polite, friendly, and respectful. Use this in 95% of everyday interactions with store clerks, hotel staff, and taxi drivers.', '**Tier 3: Accurate (Formal & Polite)** — Complete, idiomatic sentences with proper honorific particles. Perfect when you want to sound polished or when filling out official forms.'], ordered: false },
      { t: 'note', title: 'Why not memorize full textbook sentences?', text: 'When ordering food in a busy Seoul restaurant, saying 「메뉴판 주세요」(Menu, please) is 100 times more effective than stuttering through a complex sentence. Start with what works, then upgrade as you get more confident.' },
      { t: 'h', text: 'Key pronunciation tip: Linking and sound changes' },
      { t: 'p', text: 'Before memorizing phrases, keep three simple pronunciation rules in mind so that locals understand you on the first try. First, 「감사합니다」(Thank you) is pronounced [감사함니다] because ㅂ sounds like ㅁ before ㄴ. Second, consonants at the end of a syllable block slide over into the next syllable when it begins with ㅇ — so 「얼마예요」 sounds like [얼마예요] and 「화장실 어디예요」 flows smoothly together. Third, speak rhythmically beat by beat rather than sliding vowels together like in English.' },
      { t: 'h', text: '1. Airport & Arrival (공항 & 입국)' },
      { t: 'p', text: 'Right after landing at Incheon or Gimpo, you need your passport, luggage, a transit card or SIM card, and local currency.' },
      { t: 'ex', ko: '여기 여권이요.', en: 'Here is my passport. (Standard)' },
      { t: 'ex', ko: '환전 어디서 해요?', en: 'Where can I exchange money? (Standard)' },
      { t: 'ex', ko: '유심 카드 있나요?', en: 'Do you have SIM cards? (Standard)' },
      { t: 'dlg', lines: ['A: 여권 보여주시겠어요?', 'B: 네, 여기 여권이요.'] },
      { t: 'note', title: 'Money exchange: the word counters use', text: '「돈을 바꾸고 싶어요」(I want to change money) is perfectly fine Korean, but at the airport the word on every sign is 「환전」(currency exchange). Asking 「환전 어디서 해요?」(Where can I exchange money?), or pointing at your cash and saying 「환전해 주세요」(Please exchange this), matches what staff expect to hear.' },
      { t: 'h', text: '2. Transit & Directions (교통 & 길 찾기)' },
      { t: 'p', text: 'The Seoul subway and bus system is world-class, but knowing how to ask for an exit or top up your T-money card saves precious vacation time.' },
      { t: 'ex', ko: '교통카드 충전해 주세요.', en: 'Please top up my transit card. (Standard)' },
      { t: 'ex', ko: '홍대입구역 어떻게 가요?', en: 'How do I get to Hongdae station? (Standard)' },
      { t: 'ex', ko: '화장실 어디예요?', en: 'Where is the restroom? (Standard)' },
      { t: 'dlg', lines: ['A: 어디로 가세요?', 'B: 명동역 가주세요. (To Myeongdong station, please.)'] },
      { t: 'note', title: 'Subway tip: Exit numbers and card tap', text: 'Seoul subway stations are huge, and destinations are always marked by exit number rather than street name. When asking for directions, ask for the exit number: 「몇 번 출구예요?」(Which exit is it?). Always tap your T-money card when boarding and getting off buses to avoid maximum fare penalties.' },
      { t: 'ex', ko: '몇 번 출구예요?', en: 'Which exit is it? (Standard)' },
      { t: 'h', text: '3. Dining & Cafe (식당 & 카페)' },
      { t: 'p', text: 'Food is the highlight of any trip to Korea. These four phrases cover almost every meal:' },
      { t: 'list', items: ['**Calling staff:** 「저기요!」(Excuse me!) — Raise your hand slightly and say this clearly.', '**Ordering:** 「이거 하나 주세요」(One of this, please).', '**Controlling spice:** 「안 맵게 해주세요」(Please make it not spicy) or 「덜 맵게 해주세요」(Less spicy, please).', '**Side dish refill:** 「반찬 더 주세요」(More side dishes, please — standard side dishes in Korea are free to refill!).', '**Bill:** 「계산해 주세요」(Bill, please).'], ordered: false },
      { t: 'gram', id: '30-1', note: '-(으)세요 is the foundation of polite requests in restaurants: 「물 주세요」(Water please), 「메뉴판 주세요」(Menu please).' },
      { t: 'p', text: 'Korean dining culture has a few unique customs. You do not need to wait by the door in casual restaurants; find an open table and sit down. Spoons, chopsticks, and napkins are usually kept in a hidden drawer on the side of the table under the tabletop. Water and additional kimchi are often self-service (셀프).' },
      { t: 'dlg', lines: ['A: 주문하시겠어요?', 'B: 네, 비빔밥 하나 주세요.'] },
      { t: 'ex', ko: '물은 셀프예요?', en: 'Is water self-service? (Standard)' },
      { t: 'h', text: '4. Shopping & Store (쇼핑 & 편의점)' },
      { t: 'p', text: 'From cosmetics shopping in Olive Young to picking up late-night snacks at GS25 or CU:' },
      { t: 'ex', ko: '이거 얼마예요?', en: 'How much is this? (Standard)' },
      { t: 'ex', ko: '입어봐도 돼요?', en: 'Can I try this on? (Standard)' },
      { t: 'ex', ko: '봉투 필요 없어요.', en: 'I do not need a plastic bag. (Standard)' },
      { t: 'ex', ko: '택스프리 돼요?', en: 'Is tax refund available? (Standard)' },
      { t: 'p', text: 'In major shopping areas like Myeongdong, Seongsu, and Hongdae, shops offer immediate tax refunds at the checkout counter. Keep your physical passport with you while shopping, as photos on your phone are not accepted for tax-free processing.' },
      { t: 'h', text: '5. Emergency & Pharmacy (약국 & 긴급상황)' },
      { t: 'p', text: 'Korean pharmacies (약국) are everywhere and can prescribe over-the-counter medicine for common ailments on the spot.' },
      { t: 'ex', ko: '두통약 주세요.', en: 'Please give me headache medicine. (Standard)' },
      { t: 'ex', ko: '감기약 주세요.', en: 'Please give me cold medicine. (Standard)' },
      { t: 'ex', ko: '지갑을 잃어버렸어요.', en: 'I lost my wallet. (Standard)' },
      { t: 'ex', ko: '도와주세요!', en: 'Please help me! (Standard)' },
      { t: 'h', text: '6. Hotel & Accommodation (호텔 & 숙소)' },
      { t: 'p', text: 'Hotel staff at international chains speak English, but boutique hotels, guesthouses, and Hanok stays often have Korean-speaking front desk hosts. These phrases ensure smooth check-in and check-out:' },
      { t: 'ex', ko: '체크인 하려고요.', en: 'I would like to check in. (Standard)' },
      { t: 'ex', ko: '짐을 맡길 수 있을까요?', en: 'Could I leave my luggage here? (Accurate)' },
      { t: 'ex', ko: '와이파이 비밀번호가 뭐예요?', en: 'What is the Wi-Fi password? (Standard)' },
      { t: 'dlg', lines: ['A: 예약자 성함이 어떻게 되세요?', 'B: 제임스입니다. 여기 여권이요.'] },
      { t: 'h', text: 'Frequently Asked Questions for Korea Travelers' },
      { t: 'h', text: 'Do I need to speak Korean to travel in Seoul?' },
      { t: 'p', text: 'No, you do not need to be fluent. Subway signs, announcements, ticket machines, and major tourist spots all have clear English translations. However, knowing the survival phrases in this guide makes your trip significantly smoother when taking taxis, ordering at neighbourhood restaurants, or visiting traditional markets where English is rarely spoken.' },
      { t: 'h', text: 'Is English widely spoken in Korea?' },
      { t: 'p', text: 'Younger Koreans and staff at airport desks, brand hotels, and tourist boutiques often speak conversational English. In local eateries, street stalls, and neighbourhood convenience stores, staff usually understand only basic English keywords. Having polite Korean phrases ready shows respect and gets you much warmer service.' },
      { t: 'h', text: 'Can I pay with credit cards everywhere in Korea?' },
      { t: 'p', text: 'South Korea is one of the most cashless societies in the world. Visa and Mastercard are accepted at virtually every café, restaurant, convenience store, and taxi. The only situations where physical cash is required are traditional street food stalls (like Gwangjang Market) and topping up transit cards (T-money) at subway station machines.' },
      { t: 'h', text: 'What is the single most useful Korean phrase?' },
      { t: 'p', text: 'The absolute golden phrase is 「이거 주세요」(This one, please). Paired with pointing at a menu item or a physical object, it solves 80% of your daily purchasing interactions across Korea.' },
      { t: 'h', text: 'Five phrases to memorize before boarding' },
      { t: 'list', items: ['**1. 안녕하세요** (Annyeonghaseyo) — Hello / Good morning / Good evening.', '**2. 감사합니다** (Gamsahamnida) — Thank you.', '**3. 저기요** (Jeogiyo) — Excuse me (to get attention in restaurants).', '**4. 이거 주세요** (Igeo juseyo) — This one, please.', '**5. 화장실 어디예요?** (Hwajangsil eodiyeyo?) — Where is the restroom?'], ordered: true },
      { t: 'h', text: 'Practice Tools: Free in your browser' },
      { t: 'p', text: 'We built three dedicated tools to help you practice and take these phrases on the road:' },
      { t: 'link', href: '/travel-guide.html', title: 'Pocket Travel Guide (Printable A4 / PDF)', note: 'One A4 page per situation (airport, transit, hotel, dining, shopping, sightseeing, pharmacy). Print it, or save the PDF offline on your phone.' },
      { t: 'link', href: '/record-travel.html', title: 'Travel Recording Studio', note: 'Record your own voice for each phrase, compare with native audio, and export as audio clips.' },
      { t: 'link', href: '/', title: 'Interactive Travel Korean on Cheesepotato', note: 'Switch between Easy, Standard, and Accurate tiers with one click and hear native TTS audio.' },
    ],
  },
  {
    id: 'travel-korean-survival-guide',
    lang: 'ko',
    alt: 'travel-korean-survival-guide-english',
    title: '한국 여행 생존 가이드 — 7대 상황 43개 필수 구문과 3단계 말하기',
    date: '2026-09-20',
    updated: '2026-09-20',
    tags: ['여행', '회화', '초급'],
    excerpt: '공항 입국부터 지하철·버스 환승, 숙소 체크인, 식당 주문, 쇼핑, 관광, 약국/응급까지 — 7대 핵심 상황별 43개 실전 구문을 쉬운 말·보통 말·정확한 말 3단계로 정리했습니다. 포켓 팜플렛 PDF와 녹음 스튜디오도 무료로 제공합니다.',
    blocks: [
      { t: 'p', text: '외국인 친구가 한국을 여행할 때 가장 난감해하는 순간은 "문법은 조금 배웠는데, 식당이나 지하철에서 바로 입이 떨어지지 않을 때"입니다. 교재에 나오는 긴 문장은 막상 현장에서 말하려 하면 머릿속이 하얘지기 십상입니다.' },
      { t: 'p', text: '치즈감자에서는 한국 여행자가 반드시 마주치는 **7대 핵심 상황**(공항, 교통, 숙소, 식당, 쇼핑, 관광, 응급)에서 가장 자주 쓰이는 **43개 필수 구문**을 엄선하고, 학습자의 실력에 맞춰 **3단계(쉬운 말 / 보통 말 / 정확한 말)**로 나누었습니다.' },
      { t: 'h', text: '왜 3단계 난이도로 나누었는가?' },
      { t: 'list', items: [
        '**🟢 쉬운 버전 (단어 키워드)** — 긴 문장이 버거울 땐 핵심 단어에 물음표만 붙여도 통합니다. 예: 「여권이요」, 「환전소?」, 「충전요」',
        '**🟡 보통 버전 (존댓말 해요체)** — 가장 안전하고 자연스러운 일상 한국어입니다. 식당, 편의점, 택시 등 한국 여행의 90% 이상을 이 말투로 해결할 수 있습니다. 예: 「여기 여권이요」, 「환전 어디서 해요?」',
        '**🟣 정확한 버전 (격식체/정중체)** — 서류 작성, 호텔 리셉션, 공적인 자리에서 쓰는 품격 있는 문장입니다. 예: 「여권 여기 있습니다」, 「환전소가 어디에 있습니까?」'
      ], ordered: false },
      { t: 'note', title: '실전 대화 팁: "저기요"와 "주세요"', text: '식당이나 매장에서 직원을 부를 때는 가볍게 손을 들며 「저기요」라고 부르고, 원하는 물건 뒤에 「주세요」만 붙이면 모든 주문이 끝납니다. 「물 주세요」, 「메뉴판 주세요」, 「계산해 주세요」 셋만 외워도 식당 이용이 편안해집니다.' },
      { t: 'h', text: '상황별 꼭 알아야 할 핵심 구문' },
      { t: 'p', text: '여행에서 가장 많이 쓰이는 대표 구문들입니다:' },
      { t: 'ex', ko: '교통카드 충전해 주세요.', en: 'Please top up my transit card.' },
      { t: 'ex', ko: '덜 맵게 해주세요.', en: 'Please make it less spicy.' },
      { t: 'ex', ko: '반찬 더 주세요.', en: 'More side dishes, please. (한국 식당에서는 기본 반찬 리필이 무료입니다!)' },
      { t: 'ex', ko: '입어봐도 돼요?', en: 'Can I try this on?' },
      { t: 'ex', ko: '사진 좀 찍어주시겠어요?', en: 'Could you take a picture for me?' },
      { t: 'gram', id: '30-1', note: '식당과 매장에서 가장 많이 쓰는 정중한 요청 표현 -(으)세요입니다.' },
      { t: 'dlg', lines: [
        'A: 주문하시겠어요?',
        'B: 비빔밥 하나 주세요. 덜 맵게 해주세요.'
      ] },
      { t: 'h', text: '무료로 제공되는 학습 도구 & 자료' },
      { t: 'p', text: '여행 한국어는 웹 브라우저에서 인터랙티브하게 학습할 수 있을 뿐만 아니라, 오프라인 여행 중에도 활용할 수 있도록 두 가지 특별 도구를 함께 제공합니다:' },
      { t: 'link', href: '/travel-guide.html', title: '포켓 여행 가이드 (A4 인쇄 / PDF 다운로드)', note: '공항 · 교통 · 숙소 · 식당 · 쇼핑 · 관광 · 약국, 상황마다 따로 A4 한 장. 인쇄하거나 PDF 로 받아 두면 비행기나 지하철에서 인터넷 없이도 꺼내볼 수 있습니다.' },
      { t: 'link', href: '/record-travel.html', title: '직접 녹음 스튜디오', note: '내 목소리로 43개 문장을 직접 녹음하고 들어보며 발음을 교정할 수 있는 전용 웹 녹음실입니다.' },
      { t: 'link', href: '/', title: '치즈감자 여행 한국어 화면 바로가기', note: '7대 상황별 그리드 카드로 원하는 상황을 골라 3단계 토글과 원어민 음성으로 바로 연습해 보세요.' },
    ],
  },
  {
    id: 'eun-neun-vs-i-ga-english',
    lang: 'en',
    alt: 'eun-neun-vs-i-ga',
    title: '은/는 vs 이/가: one question instead of ten rules',
    date: '2026-09-14',
    updated: '2026-09-25',
    tags: ['English', 'Grammar'],
    excerpt: 'The most asked question in Korean grammar, and the one most explanations get wrong by giving you a list to memorise. Here is the single question to ask instead.',
    blocks: [
      { t: 'p', text: '「저는 학생이에요」 and 「제가 학생이에요」 are both correct sentences that mean different things. This is the question Korean learners ask most, and most answers hand you a list of ten rules. The list does not help when you are actually writing a sentence, because each item on the list covers a different situation and none of them tell you which to apply when the situation you are in does not match any example cleanly.' },
      { t: 'p', text: 'One question works better than the list.' },
      { t: 'quote', lines: ['Am I bringing this up for the first time, or have we been talking about it?'] },
      { t: 'h', text: 'New information takes 이/가. Old information takes 은/는' },
      { t: 'p', text: 'The first two sentences of any Korean folk tale show this more clearly than any grammar explanation.' },
      { t: 'quote', lines: ['옛날에 한 할아버지**가** 살았습니다.', '그 할아버지**는** 매일 산에 나무를 하러 갔습니다.'] },
      { t: 'p', text: 'In the first sentence the old man appears for the first time — 이/가. By the second sentence he is someone we both know about — 은/는. Swap them and the first sentence sounds wrong, because 은/는 treats a stranger as though you already knew him. Folk tales follow this rule without exception because it mirrors how all Korean discourse introduces and maintains topics.' },
      { t: 'p', text: 'This is why introducing yourself is 「저**는** 학생이에요」. You are not new information — you are standing right there. 「제**가** 학생이에요」 is closer to 「**I** am the student」, carrying the specific implication that you are identifying which person among several is the student. Outside that context it sounds odd, even to native speakers who could not explain why.' },
      { t: 'gram', id: '26-1', note: 'Start with this one. The examples are all first-mention sentences, which is the clearest case' },
      { t: 'h', text: 'The question decides the answer' },
      { t: 'p', text: 'Question words make the rule visible and testable. When a question asks about something unknown, the unknown slot takes 이/가. The answer fills that same slot, so it also takes 이/가. When a question is about a known topic, the topic takes 은/는.' },
      { t: 'quote', lines: ['누**가** 왔어요? — 제임스**가** 왔어요.', '제임스**는** 왔어요? — 네, 제임스**는** 왔어요.'] },
      { t: 'p', text: '「누가」 asks about something unknown — the identity of the person — so 이/가. The answer fills the same unknown slot, so 이/가. 「제임스는 왔어요?」 is what you ask when James is already the established topic and you only want to confirm whether he showed up. The question and answer share the same discourse position, and that position determines the particle.' },
      { t: 'h', text: '은/는 is closer to 「as for」' },
      { t: 'p', text: 'If you read 은/는 as 「as for」, contrast falls out on its own without needing a separate rule for it.' },
      { t: 'ex', ko: '커피는 좋아하는데 우유는 싫어해요.', en: 'As for coffee I like it, but as for milk I do not.' },
      { t: 'p', text: 'Two things are being weighed against each other, so both take 은/는. Using 이/가 here breaks the comparison because 이/가 would introduce each item as if it had never been mentioned, which clashes with the structure of the contrast.' },
      { t: 'note', title: 'The part that surprises people', text: '은/는 drags in what you did **not** say. 「저는 김치**는** 먹어요」 lands as 「I eat kimchi — *unlike some other thing*」, and the listener will assume there is something you cannot eat. If you did not mean that, say 「김치**를** 먹어요」. This catches learners constantly because you can make a sentence grammatically correct and culturally misleading at the same time.' },
      { t: 'gram', id: '26-2', note: 'Worth reading the watch-out section here specifically — the implied contrast is the part that causes real misunderstandings in everyday conversation' },
      { t: 'h', text: 'Inside a modifying clause, only 이/가 is possible' },
      { t: 'p', text: 'Everything above is about nuance and discourse position. This part is a hard grammatical rule with no exceptions. The subject of a clause that modifies a noun must take 이/가, regardless of whether that subject is new or old information.' },
      { t: 'quote', lines: ['제**가** 만든 음식 (correct)', '저**는** 만든 음식 (not possible)'] },
      { t: 'p', text: '「제가 좋아하는 노래」, 「비**가** 오는 날」, 「사람**이** 많은 곳」 — all the same slot. Learners hit this constantly once sentences get longer, not because the rule is hard to understand but because the habit of starting sentences with 「저는」 follows them automatically into the modifying clause, where 은/는 is simply not available.' },
      { t: 'gram', id: '41-1', note: 'This is the structure the rule above lives inside. If modifying clauses are still new, read this first' },
      { t: 'h', text: 'The short version' },
      { t: 'list', items: ['First mention · question words and their answers · subject inside a modifying clause → **이/가**', 'Already the topic · contrast · anywhere 「as for」 fits → **은/는**', 'If you do not want to imply something unsaid, avoid 은/는'], ordered: false },
      { t: 'p', text: 'Knowing the rules does not make the right particle come out when you are speaking. This is a case where the gap between recognising and producing is unusually wide. You can pass a multiple-choice quiz on this topic and still reach for the wrong particle the moment you are composing a real sentence, because comprehension activates a different mental pathway than production does.' },
      { t: 'p', text: 'The fastest way to close that gap is to write your own sentences — full sentences describing something real about your day — and notice which particle you reached for first and why. Start with simple first-mention sentences using 이/가: 오늘 친구**가** 왔어요. Then practice topic sentences using 은/는: 그 친구**는** 서울에서 왔어요. Then try contrast: 저**는** 커피는 좋아하는데 차**는** 별로예요. Writing this way builds the habit faster than any amount of reading about the rule.' },
      { t: 'link', href: '/course/bg-04.html', title: 'Telling 이/가 and 은/는 apart — two lessons', note: 'Built around asking 「is this new, or are we already talking about it」 rather than memorising a list' },
      { t: 'link', href: '/compare/26.html', title: 'All 20 Korean particles, compared', note: 'See 이/가 and 은/는 next to 을/를, 도, 만 and the rest, with the form and watch-outs for each' },
    ],
  },
  {
    id: 'how-to-learn-korean',
    lang: 'en',
    title: 'How to Learn Korean: the order that actually works',
    date: '2026-09-14',
    updated: '2026-09-14',
    tags: ['English', 'Roadmap'],
    excerpt: 'A step-by-step path from the Hangul letters to TOPIK level 6, with an honest estimate of how long each stage takes and what usually goes wrong. Everything linked here is free and needs no sign-up.',
    blocks: [
      { t: 'p', text: 'Most people who quit Korean do not quit because they ran out of material. There is more free Korean material online than anyone could work through in a decade. They quit because nobody told them what order to do it in, so every session starts with a decision instead of with studying.' },
      { t: 'p', text: 'This is the order. It is the same order our own lessons are built in, and each step below links straight to the part of this site that covers it. Everything is free and works in the browser with no sign-up.' },
      { t: 'h', text: 'Step 1 — Read Hangul (one morning)' },
      { t: 'p', text: 'Do not skip this and do not use romanization as a crutch. Romanization cannot represent Korean sounds accurately, and every week you spend reading 「annyeonghaseyo」 instead of 「안녕하세요」 is a week you will have to undo later.' },
      { t: 'p', text: 'Hangul is genuinely fast because it was designed to be. It was created in the 1440s with the stated goal of being learnable quickly, and the shapes still show it: five basic consonants drawn after the shape of the mouth and tongue, extra strokes for stronger sounds, doubled letters for tense sounds. You are learning a handful of shapes and two or three rules, not forty separate symbols.' },
      { t: 'note', title: 'What one morning does not buy you', text: 'You will be able to turn letters into sounds. You will **not** yet know what the words mean, and you will not yet handle the places where spelling and pronunciation differ — 「좋아요」 is said [조아요], 「신라」 is said [실라]. Those come with weeks of listening, not with one morning.' },
      { t: 'link', href: '/course/hangul.html', title: 'Read Korean — the alphabet in ten lessons', note: 'Starts from why the letters look the way they do and ends with you reading real signs and menus' },
      { t: 'h', text: 'Step 2 — Your first hundred words, out loud' },
      { t: 'p', text: 'Learn greetings, ordering food, asking where something is, numbers, and the words for the things in front of you. Not because it is easy, but because these are the words you can use the same day, and using a word once is worth more than reading it five times.' },
      { t: 'p', text: 'Say them out loud. Korean has sounds English does not distinguish — the three-way split between ㄱ, ㅋ and ㄲ is the classic one — and you cannot hear a difference you have never tried to produce.' },
      { t: 'link', href: '/course/first-words.html', title: 'First Words — greetings, ordering, directions', note: 'The phrases you use on day one, with audio for every line' },
      { t: 'h', text: 'Step 3 — Build the sentence skeleton' },
      { t: 'p', text: 'This is where Korean stops feeling like a phrasebook. Korean sentences put the verb at the end and mark each word\'s job with a particle, so word order is far freer than in English. Once you can build a sentence yourself, every new word multiplies instead of just adding.' },
      { t: 'p', text: 'Four things carry most of the weight at this stage.' },
      { t: 'gram', id: '23-1', note: 'Start here. Saying what something **is** is the shortest complete sentence you can make' },
      { t: 'gram', id: '24-2', note: 'The polite ending you will use in almost every sentence for the next year' },
      { t: 'gram', id: '26-1', note: 'The subject marker — worth practising before the topic marker below, because the contrast is what makes both click' },
      { t: 'gram', id: '26-2', note: 'The topic marker. This pair confuses people for years; writing your own sentences is the fastest way through' },
      { t: 'note', title: 'The one that takes longest', text: '은/는 versus 이/가 is the single most asked question in Korean and no explanation fixes it on its own. The short version: **이/가** introduces something new, **은/는** marks what you are already talking about, or contrasts it with something else. The long version only sinks in by writing sentences and being corrected.' },
      { t: 'link', href: '/course/grammar-core.html', title: 'Building Sentences — tense, negation, particles', note: 'The skeleton course. Tense, negation and the particles above, in the order they build on each other' },
      { t: 'h', text: 'Step 4 — Politeness, which most textbooks under-teach' },
      { t: 'p', text: 'Textbooks teach 해요체 and stop. In practice you have to choose a speech level for every person you talk to, and getting it wrong is more noticeable than a grammar mistake.' },
      { t: 'p', text: 'The safe answer while you are learning: use 해요체 with everyone. It is neither stiff nor rude. But learn early that **how you speak to someone** and **who you are speaking about** are two separate dials — 「할머니께서 집에 가세요」 adds -(으)시- because the grandmother is the subject, not because of who is listening.' },
      { t: 'gram', id: '30-1', note: 'The polite request form. You will hear this everywhere before you ever need to produce it' },
      { t: 'h', text: 'Step 5 — Join sentences together' },
      { t: 'p', text: 'Beginners produce a string of short sentences. Intermediate speakers connect them. This is the step that makes you sound less like a textbook, and it is mostly a matter of collecting connectors and knowing which one fits.' },
      { t: 'gram', id: '32-1', note: 'The basic 「because」. Learn what can and cannot follow it — that restriction is the whole trick' },
      { t: 'gram', id: '41-1', note: 'Modifiers. This is how 「the book I read yesterday」 becomes one Korean phrase, and it unlocks long sentences' },
      { t: 'link', href: '/compare/', title: 'Confusable expressions, compared side by side', note: '73 sets of expressions that translate the same into English but are not interchangeable' },
      { t: 'h', text: 'Step 6 — TOPIK, if you need a number' },
      { t: 'p', text: 'If you need Korean for a university, a visa or a job, you will eventually need a TOPIK level. Worth knowing before you register: you do not choose a level. You choose a test — TOPIK I or TOPIK II — and the score you get decides your level.' },
      { t: 'p', text: 'Level 4 is the most commonly requested, so it is a sensible default target. Cut-off scores and requirements change, so check the official site rather than any number you read in a blog post, including this one.' },
      { t: 'note', title: 'About our practice questions', text: 'The 1,059 TOPIK-style questions on this site are **original items written to match the format**, not past papers, and we are not affiliated with the institute that runs the exam. Each one comes with an explanation of why the answer is right; the writing tasks come with a model answer and the points examiners mark down for.' },
      { t: 'link', href: '/topik-reading/', title: 'TOPIK reading practice', note: 'Sorted by question type, with the passage, the four options and the reasoning on the same page' },
      { t: 'h', text: 'How long does this take' },
      { t: 'p', text: 'For a native English speaker, Korean is in the hardest group the US Foreign Service Institute classifies — roughly 2,200 class hours to reach professional working proficiency. That figure is for full-time intensive study with an instructor, so treat it as a shape rather than a schedule: this is a multi-year project, not a summer one.' },
      { t: 'p', text: 'More useful as a guide: reading Hangul takes a morning. Getting to the point where you can order food, ask directions and explain yourself badly but successfully takes a few months of steady work. Getting to TOPIK level 4 takes most people a year or two. Anyone promising much faster is selling something.' },
      { t: 'h', text: 'What actually goes wrong' },
      { t: 'list', items: ['**Collecting instead of studying.** Six apps, four textbooks, a Netflix list, and forty minutes a day spent choosing between them. Pick one path and follow it until it stops working.', '**Reading grammar without producing it.** You can understand an explanation of -는 바람에 completely and still never use it. Recognising and producing are different skills and only one of them is practised by reading.', '**Skipping listening until later.** Korean flattens and blends sounds heavily in speech. If you only ever read, your first real conversation will be a shock.', '**Studying hard for two weeks, then nothing.** Twenty minutes daily beats four hours on Sunday, and it is not close.'], ordered: false },
      { t: 'h', text: 'A free path through this site' },
      { t: 'p', text: 'Read Korean → First Words → Building Sentences → the 290 grammar points, writing your own sentence for each → TOPIK practice if you need a score. Words you do not know are clickable while you study, and go into a wordbook that asks you again before you forget them.' },
      { t: 'p', text: 'There is no install and no sign-up. Signing in only matters if you want your progress to follow you to another device.' },
      { t: 'link', href: '/sentence/', title: 'All 290 grammar points', note: 'Each one has its meaning, form, what to watch out for, examples and a dialogue — and a box to write your own sentence' },
    ],
  },
  {
    id: 'reasons-intermediate',
    title: '이유를 말하는 법, 중급 편 — 거든요, 느라고, 바람에, 탓에',
    date: '2026-09-20',
    updated: '2026-09-20',
    tags: ['문법', '중급'],
    excerpt: '아/어서·으니까·때문에로는 못 담는 이유 표현들입니다. 상대가 모르는 걸 알려줄 때, 그거 하느라 다른 일을 못 했을 때, 뜻밖의 일 탓에 이렇게 됐을 때 쓰는 말을 모았습니다.',
    blocks: [
      { t: 'p', text: '초급에서 이유를 말할 때 아/어서, (으)니까, 때문에를 배웁니다. 그런데 실제 대화를 들어 보면 「느라고」, 「거든요」, 「-는 바람에」 같은 말이 훨씬 자주 들립니다. 셋보다 더 자연스럽고 구체적인 이유 표현들입니다.' },
      { t: 'h', text: '상대가 모르는 이유를 새로 알려줄 때 — 거든요' },
      { t: 'p', text: '듣는 사람이 모르고 있던 사정을 밝혀 줄 때 씁니다. 질문에 답하는 자리보다, 상대가 궁금해할 만한 걸 먼저 짚어 주는 자리에 잘 맞습니다.' },
      { t: 'ex', ko: '저 오늘 좀 피곤해요. 어제 잠을 못 잤거든요.', en: 'I am a bit tired today. I could not sleep last night, you see.' },
      { t: 'gram', id: '51-1', note: '상대가 몰랐던 사정을 알려 주는 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '그것 하느라 다른 일을 못 했을 때 — 느라고' },
      { t: 'p', text: '무언가를 하는 데 시간과 힘을 쓰느라 다른 일에 못 미쳤다는 뜻입니다. 뒤에는 늘 아쉽거나 안 좋은 결과가 옵니다.' },
      { t: 'ex', ko: '어제 시험공부 하느라고 잠을 못 잤어요.', en: 'I could not sleep because I was studying for the test.' },
      { t: 'gram', id: '51-3', note: '뒤에 반드시 안 좋은 결과가 온다는 점을 예문으로 확인하세요' },
      { t: 'h', text: '예상 밖의 일 탓에 — 는 바람에' },
      { t: 'p', text: '생각지도 못한 일이 갑자기 터져서 그 탓에 이렇게 됐다는 뜻입니다. 「느라고」와 달리 내가 일부러 한 일이 아니어도 씁니다.' },
      { t: 'quote', lines: ['버스를 놓치는 바람에 회의에 늦었어요.', '갑자기 비가 오는 바람에 소풍이 취소됐어요.'] },
      { t: 'gram', id: '51-4', note: '뜻밖의 사건이 원인이 되는 자리를 예문으로 보면 느라고와 갈립니다' },
      { t: 'h', text: '못마땅한 원인을 짚을 때 — 는 탓에' },
      { t: 'p', text: '「는 바람에」와 비슷한데, 원인이 된 것을 나무라는 듯한 말투가 더해집니다. 좋지 않은 일의 책임을 누구, 또는 무엇에 돌릴 때 씁니다.' },
      { t: 'ex', ko: '길이 막힌 탓에 약속 시간에 늦었어요.', en: 'Because of the traffic, I was late for the appointment.' },
      { t: 'gram', id: '51-5', note: '책임을 짚듯 원인을 나무라는 말투를 예문으로 확인해 보세요' },
      { t: 'h', text: '넷을 어떻게 가르나' },
      { t: 'list', ordered: false, items: ['**상대가 모르는 사정**을 알려주면 → 거든요', '**그거 하느라** 다른 일을 못 했으면 → 느라고 (안 좋은 결과만)', '**뜻밖의 일** 탓이면 → 는 바람에', '**나무라듯** 원인을 짚으면 → 는 탓에'] },
      { t: 'p', text: '넷 다 아/어서나 때문에로 옮겨도 뜻은 통하지만, 말맛이 사라집니다. 어느 상황에서 어떤 걸 쓰는지는 예문을 직접 여러 번 만들어 봐야 몸에 붙습니다.' },
      { t: 'link', href: '/sentence/', title: '문법 표현 목록', note: '이유를 나타내는 다른 표현들도 함께 볼 수 있습니다' },
    ],
  },
  {
    id: 'recalling-with-deon',
    title: '예전 기억을 말할 때 — 던, 더라고요, 던데요',
    date: '2026-09-19',
    updated: '2026-09-19',
    tags: ['문법', '중급'],
    excerpt: '직접 보고 겪은 걸 나중에 전할 때 쓰는 표현들입니다. 던 하나가 명사를 꾸미기도, 문장을 끝맺기도, 상대의 반응을 기다리기도 합니다.',
    blocks: [
      { t: 'p', text: '「어제 갔던 식당」, 「진짜 맛있더라고요」, 「사람이 많던데요」. 셋 다 「던」이 들어가는데, 지나간 일을 그냥 말하는 게 아니라 **내가 직접 보고 겪은 것**이라는 표시가 담겨 있습니다.' },
      { t: 'h', text: '예전 그 일을 명사 앞에 붙일 때 — 던' },
      { t: 'p', text: '예전에 하던, 또는 하다가 만 일을 명사 앞에 붙여 꾸밀 때 씁니다. 지금은 끝났거나 잠깐 멈춘 일이라는 느낌이 남습니다.' },
      { t: 'ex', ko: '어릴 때 살던 동네에 다시 가 봤어요.', en: 'I went back to the neighborhood I used to live in as a kid.' },
      { t: 'gram', id: '55-1', note: '예전에 하던, 하다 만 느낌이 어떻게 남는지 예문으로 확인해 보세요' },
      { t: 'h', text: '직접 겪어 보니 그렇더라고 전할 때 — 더라고요' },
      { t: 'p', text: '내가 직접 보거나 겪은 일을 지금 상대에게 새롭게 전할 때 씁니다. 남에게 들은 이야기에는 못 씁니다 — 반드시 내가 직접 겪은 일이어야 합니다.' },
      { t: 'dlg', lines: ['A: 그 식당 어땠어요?', 'B: 생각보다 훨씬 맛있더라고요.'] },
      { t: 'gram', id: '55-2', note: '내가 직접 겪은 일에만 쓸 수 있다는 점을 예문으로 확인해 보세요' },
      { t: 'h', text: '전하면서 반응을 기다릴 때 — 던데요' },
      { t: 'p', text: '직접 본 것을 전하면서, 말끝을 살짝 열어 상대의 반응을 기다리는 말투입니다. 「더라고요」보다 더 대화를 이어 가려는 느낌이 강합니다.' },
      { t: 'ex', ko: '아까 보니까 사람들이 줄을 많이 서 있던데요.', en: 'I saw quite a lot of people lining up earlier.' },
      { t: 'gram', id: '55-3', note: '말끝을 열어 상대의 반응을 기다리는 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '셋을 가르는 기준' },
      { t: 'p', text: '셋 다 **내가 직접 겪었다**는 전제는 같습니다. 다른 것은 그 겪은 일을 어떻게 처리하느냐입니다.' },
      { t: 'list', ordered: false, items: ['겪은 일로 **명사를 꾸미면** → 던', '겪은 일을 **새롭게 전달**하면 → 더라고요', '겪은 일을 전하며 **반응을 기다리면** → 던데요'] },
      { t: 'note', title: '자주 하는 실수', text: '「더라고요」는 남에게 들은 이야기에는 쓸 수 없습니다. 「친구가 그러던데 거기 맛있대요」처럼 들은 말을 전할 때는 간접 인용을 따로 씁니다.' },
      { t: 'p', text: '이 셋은 문법책보다 대화에서 훨씬 많이 만나는 표현들입니다. 드라마나 예능에서 누가 무언가를 전할 때 어떤 말투를 쓰는지 눈여겨보면 감이 빨리 옵니다.' },
      { t: 'link', href: '/sentence/', title: '문법 표현 목록', note: '직접 겪은 일을 전하는 다른 표현들도 함께 볼 수 있습니다' },
    ],
  },
  {
    id: 'passive-and-causative',
    title: '저절로 됐다 vs 누가 시켰다 — 피동과 사동',
    date: '2026-09-18',
    updated: '2026-09-18',
    tags: ['문법', '중급'],
    excerpt: '문을 닫았다와 문이 닫혔다는 다른 문장입니다. 누가 했는지, 저절로 됐는지, 남에게 시켰는지 — 이 구분이 한국어 문장의 방향을 바꿉니다.',
    blocks: [
      { t: 'p', text: '「문을 닫았어요」와 「문이 닫혔어요」는 뜻이 다릅니다. 앞은 누군가 닫은 것이고, 뒤는 문이 저절로, 또는 누가 닫았는지 밝히지 않고 그냥 그렇게 된 것입니다.' },
      { t: 'p', text: '이렇게 저절로 됨을 나타내는 것이 **피동**, 반대로 남에게 시켜서 하게 만드는 것이 **사동**입니다.' },
      { t: 'h', text: '저절로 그렇게 됐다 — 아/어지다' },
      { t: 'p', text: '누가 했는지 밝히지 않고, 그냥 그런 상태가 되었다고 말할 때 씁니다. 책임을 딱히 묻지 않는 부드러운 말투이기도 합니다.' },
      { t: 'ex', ko: '요즘 날씨가 많이 따뜻해졌어요.', en: 'The weather has gotten a lot warmer these days.' },
      { t: 'gram', id: '56-2', note: '누가 했는지 밝히지 않고 그렇게 되었다는 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '내 뜻과 상관없이 그리됐다 — 게 되다' },
      { t: 'p', text: '「아/어지다」와 비슷하지만, 상황이나 사정이 그렇게 만들었다는 느낌이 더 강합니다. 내가 정한 것이 아니라 흘러가다 보니 그리됐다는 뜻입니다.' },
      { t: 'ex', ko: '이직을 하게 되면서 지방으로 이사했어요.', en: 'After I ended up changing jobs, I moved to the countryside.' },
      { t: 'gram', id: '56-3', note: '내 뜻과 상관없이 상황이 그렇게 만든 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '남에게 하도록 시키다 — 게 하다' },
      { t: 'p', text: '피동과 반대 방향입니다. 내가 누군가에게 그 일을 하도록 시키거나, 그렇게 하게끔 둔다는 뜻입니다.' },
      { t: 'ex', ko: '엄마는 저에게 매일 일기를 쓰게 하셨어요.', en: 'My mom had me write in my diary every day.' },
      { t: 'gram', id: '57-2', note: '남에게 시키는 방향을 피동 표현들과 견주어 보세요' },
      { t: 'h', text: '짧게 줄이는 낱말들도 있다' },
      { t: 'p', text: '「아/어지다」, 「게 되다」, 「게 하다」처럼 붙여 만드는 것 말고, 아예 동사 자체가 짧게 바뀌는 낱말들도 있습니다. 피동은 「보다→보이다」, 「듣다→들리다」처럼, 사동은 「먹다→먹이다」, 「입다→입히다」처럼 바뀝니다.' },
      { t: 'list', ordered: false, items: ['피동: 보다→보이다, 듣다→들리다, 닫다→닫히다', '사동: 먹다→먹이다, 입다→입히다, 앉다→앉히다'] },
      { t: 'gram', id: '56-1', note: '짧게 줄여 피동을 만드는 낱말들을 한자리에서 봅니다' },
      { t: 'gram', id: '57-1', note: '짧게 줄여 사동을 만드는 낱말들을 한자리에서 봅니다' },
      { t: 'h', text: '방향을 헷갈리지 않으려면' },
      { t: 'p', text: '문장을 만들기 전에 주어에게 물어보면 됩니다. **주어가 스스로 겪는 건가, 남에게 시키는 건가.** 앞이면 피동, 뒤면 사동입니다.' },
      { t: 'p', text: '짧게 줄이는 낱말은 동사마다 형태가 달라서 통째로 외우는 수밖에 없습니다. 대신 문장에서 자주 쓰는 것부터 하나씩 늘려 가면 됩니다.' },
      { t: 'link', href: '/sentence/', title: '문법 표현 목록', note: '피동·사동 말고도 문장의 방향을 바꾸는 표현들을 볼 수 있습니다' },
    ],
  },
  {
    id: 'confirming-what-you-heard',
    title: '들은 말 되묻기 — 다고요?, 다면서요?, 다니요?',
    date: '2026-09-17',
    updated: '2026-09-17',
    tags: ['문법', '중급'],
    excerpt: '믿기지 않아 되묻는지, 사실인지 확인하는지, 놀라서 되묻는지에 따라 표현이 갈립니다. 모양은 비슷해도 담긴 감정이 다릅니다.',
    blocks: [
      { t: 'p', text: '「내일부터 휴가라고요?」, 「내일부터 휴가라면서요?」, 「내일부터 휴가라니요?」. 셋 다 들은 말을 되묻는 모양인데, 담긴 마음은 다 다릅니다.' },
      { t: 'h', text: '못 믿겠어서 되물을 때 — 다고요?' },
      { t: 'p', text: '들은 말이 뜻밖이거나 믿기지 않아서 다시 한번 확인하듯 물을 때 씁니다. 「진짜예요?」에 가까운 되물음입니다.' },
      { t: 'ex', ko: '이번 주말에 결혼한다고요? 처음 듣는데요.', en: 'You are getting married this weekend? I am hearing this for the first time.' },
      { t: 'gram', id: '52-1', note: '믿기지 않아 되묻는 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '들은 얘기를 전하며 의견을 물을 때 — 다고 하던데' },
      { t: 'p', text: '남에게 들은 이야기를 상대에게 전하면서, 그에 대한 생각이나 반응을 슬쩍 물어볼 때 씁니다.' },
      { t: 'ex', ko: '이 식당 맛없다고 하던데, 그래도 가 볼까요?', en: 'I heard this restaurant is not good, but should we still go?' },
      { t: 'gram', id: '52-2', note: '들은 말을 전하며 의견을 구하는 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '맞는지 확인하며 물을 때 — 다면서요?' },
      { t: 'p', text: '이미 들어서 알고 있는 사실이 맞는지 확인하는 물음입니다. 「다고요?」와 달리 못 믿겠다는 느낌보다는 그냥 사실 확인에 가깝습니다.' },
      { t: 'dlg', lines: ['A: 다음 달에 이사한다면서요?', 'B: 네, 맞아요. 회사가 옮겨져서요.'] },
      { t: 'gram', id: '52-3', note: '이미 들어서 아는 사실을 확인하는 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '뜻밖이라 놀라서 되물을 때 — 다니요?' },
      { t: 'p', text: '넷 중 놀라움이 가장 큽니다. 들은 말이 너무 뜻밖이라 그 자체를 되뇌듯 되묻는 말투입니다.' },
      { t: 'ex', ko: '버스가 끊겼다니요? 아직 열 시밖에 안 됐는데요.', en: 'The last bus is already gone? It is not even ten yet.' },
      { t: 'gram', id: '52-4', note: '뜻밖이라 놀라며 되묻는 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '넷을 가르는 기준' },
      { t: 'list', ordered: false, items: ['**못 믿겠어서** 되물으면 → 다고요?', '**들은 말을 전하며** 의견을 구하면 → 다고 하던데', '**사실을 확인**하면 → 다면서요?', '**놀라서** 되물으면 → 다니요?'] },
      { t: 'p', text: '넷 다 간접 인용(-다고, -다면)에서 갈라져 나온 표현들이라 모양이 비슷합니다. 어떤 마음이 담겼는지는 억양과 상황이 더 많이 말해 줍니다.' },
      { t: 'link', href: '/sentence/', title: '문법 표현 목록', note: '간접 인용에서 갈라져 나온 다른 표현들도 함께 볼 수 있습니다' },
    ],
  },
  {
    id: 'topik-writing-54-structure',
    alt: 'topik-writing-54-structure-english',
    title: 'TOPIK 쓰기 54번, 짜임부터 잡기',
    date: '2026-09-16',
    updated: '2026-09-16',
    tags: ['TOPIK', '준비'],
    excerpt: '54번은 문법보다 짜임에서 점수가 갈립니다. 질문별로 문단을 나누고, 서론에 문제를 되풀이하지 않고, 결론에 새 주장을 넣지 않는 법을 정리했습니다.',
    blocks: [
      { t: 'p', text: 'TOPIK 쓰기 54번은 600~700자로 자기 생각을 쓰는 문제입니다. 급수를 가르는 문제로 꼽히는데, 문법이 맞아도 점수가 안 나오는 경우가 흔합니다. 글의 짜임이 안 잡혀서입니다.' },
      { t: 'p', text: '54번에서 무엇을 어떻게 짜야 하는지만 정리합니다.' },
      { t: 'h', text: '문제는 질문 두세 개로 나뉜다' },
      { t: 'p', text: '54번 문제지를 보면 큰 주제 아래 작은 질문이 두세 개 딸려 있습니다. 이 질문들이 곧 문단을 나누는 기준입니다 — 질문 하나에 문단 하나로 답한다고 생각하면 짜임이 훨씬 쉬워집니다.' },
      { t: 'h', text: '서론 — 문제를 다시 쓰지 않는다' },
      { t: 'p', text: '서론에서 흔한 실수는 문제 지문을 그대로 옮겨 적는 것입니다. 대신 주제가 왜 중요한지, 또는 그 주제를 어떻게 볼 것인지를 내 말로 짧게 엽니다.' },
      { t: 'note', title: '자주 하는 실수', text: '문제에 나온 문장을 토씨만 바꿔서 서론에 다시 쓰면 그만큼 내 생각을 쓸 자리가 줄어듭니다. 서론은 두세 문장이면 충분합니다.' },
      { t: 'h', text: '본론 — 질문마다 근거를 하나씩' },
      { t: 'p', text: '본론은 주장만 나열하면 감점됩니다. 질문마다 **주장 한 문장 + 근거나 예시 한두 문장**으로 묶어야 합니다.' },
      { t: 'ex', ko: '교육에서 경쟁은 필요하다. 경쟁이 있어야 학생들이 더 노력하기 때문이다.', en: 'Competition is necessary in education, because it motivates students to work harder.' },
      { t: 'p', text: '문단을 연결할 때는 「그리고」, 「그래서」보다 글말에 맞는 접속 표현을 씁니다.' },
      { t: 'gram', id: '38-4', note: '목적을 밝히며 근거를 이어 갈 때 자주 쓰는 자리입니다' },
      { t: 'gram', id: '49-2', note: '찬반이 갈리는 주제에서 두 입장을 나란히 놓을 때 씁니다' },
      { t: 'gram', id: '59-1', note: '근거를 하나 더 보탤 때 본론에서 자주 쓰는 표현입니다' },
      { t: 'h', text: '결론 — 새 주장을 넣지 않는다' },
      { t: 'p', text: '결론에서 갑자기 새로운 근거나 주장을 꺼내면 글이 흔들려 보입니다. 본론에서 이미 한 말을 간추리고, 필요하면 앞으로의 방향을 한 문장으로 덧붙이는 정도로 끝냅니다.' },
      { t: 'h', text: '말투부터 틀리면 다 소용없다' },
      { t: 'p', text: '54번은 반드시 글말투(-ㄴ다체)로 써야 합니다. 「-습니다」나 「-아/어요」로 쓰면 형식에서부터 감점입니다. 시험이라는 걸 의식해서 오히려 더 공손하게 쓰려다 이 실수가 흔히 나옵니다.' },
      { t: 'h', text: '직접 써 봐야 늘어난다' },
      { t: 'p', text: '이 사이트의 쓰기 연습 문항은 TOPIK을 주관하는 국립국제교육원과 관계없이 같은 유형으로 새로 만든 창작 문항입니다. 문항마다 모범답안과 채점 포인트, 흔한 감점 요인을 같이 볼 수 있습니다.' },
      { t: 'p', text: '채점 기준과 글자 수 같은 세부 사항은 회차마다 안내가 나오니, 시험 직전에는 공식 안내에서 그해 기준을 한 번 더 확인하는 편이 안전합니다.' },
      { t: 'link', href: '/topik-writing/', title: '쓰기 연습 문항', note: '51~54번 유형을 모범답안·채점 포인트와 함께 연습할 수 있습니다' },
    ],
  },
  {
    id: 'wanting-in-korean',
    title: '원하는 걸 말하는 법 — 고 싶다와 았으면 좋겠다',
    date: '2026-09-15',
    updated: '2026-09-15',
    tags: ['문법', '초급'],
    excerpt: '둘 다 「원한다」는 뜻이지만 내가 직접 할 수 있는 일인지, 내 힘 밖의 일인지에 따라 갈립니다. 남의 바람을 전할 때 쓰는 법도 다릅니다.',
    blocks: [
      { t: 'p', text: '「저는 한국에 가고 싶어요」와 「한국에 갔으면 좋겠어요」. 둘 다 한국에 가고 싶다는 말인데, 영어로 옮기면 둘 다 그냥 「want to」가 됩니다.' },
      { t: 'p', text: '한국어에서는 이 둘이 꽤 다른 느낌을 줍니다.' },
      { t: 'h', text: '내가 직접 할 수 있으면 고 싶다' },
      { t: 'p', text: '「-고 싶다」는 내가 직접 하는 일에 씁니다. 먹고 싶다, 가고 싶다, 자고 싶다처럼 스스로 움직여서 이룰 수 있는 바람입니다.' },
      { t: 'ex', ko: '저는 이번 방학에 제주도에 가고 싶어요.', en: 'I want to go to Jeju Island this vacation.' },
      { t: 'gram', id: '31-1', note: '가장 먼저 배우는 바람 표현이라 뒤 표현과 나란히 보면 차이가 잘 보입니다' },
      { t: 'h', text: '내 힘 밖의 일이면 았으면 좋겠다' },
      { t: 'p', text: '「-았/었으면 좋겠다」는 내 힘만으로는 안 되는 일, 아직 그렇지 않은 일에 씁니다. 날씨, 시험 결과, 남의 마음처럼 내가 직접 어떻게 할 수 없는 일에 훨씬 자연스럽습니다.' },
      { t: 'ex', ko: '내일 눈이 안 왔으면 좋겠어요.', en: 'I hope it does not snow tomorrow.' },
      { t: 'gram', id: '31-2', note: '내 힘 밖의 일을 바라는 자리를 고 싶다와 견주어 보세요' },
      { t: 'h', text: '같은 일도 어느 쪽을 쓰느냐로 느낌이 갈린다' },
      { t: 'quote', lines: ['취직하고 싶어요. (내가 노력해서 이루려는 바람)', '취직했으면 좋겠어요. (결과가 그렇게 되기를 바라는 마음)'] },
      { t: 'p', text: '「취직하고 싶어요」는 내가 애써서 이루겠다는 의지가 느껴지고, 「취직했으면 좋겠어요」는 결과만 그렇게 되기를 바라는 조금 더 힘이 빠진 말투입니다.' },
      { t: 'h', text: '남의 바람을 전할 때는 고 싶다를 못 쓴다' },
      { t: 'p', text: '「-고 싶다」는 원래 내 마음에만 씁니다. 남의 마음을 그대로 전하려면 「-고 싶어 하다」로 바꿔야 합니다.' },
      { t: 'dlg', lines: ['A: 동생은 뭐 하고 싶대요?', 'B: 동생은 유학 가고 싶어 해요.'] },
      { t: 'p', text: '반면 「-았/었으면 좋겠다」는 남에 대한 바람에도 그대로 씁니다. 「동생이 잘됐으면 좋겠어요」처럼요.' },
      { t: 'h', text: '정리' },
      { t: 'list', ordered: false, items: ['**내가 직접** 할 수 있는 일 → -고 싶다', '**내 힘 밖**의 일, 결과를 바랄 때 → -았/었으면 좋겠다', '**남의 마음**을 전할 때는 -고 싶어 하다'] },
      { t: 'p', text: '바람을 나타내는 말은 문법보다 태도가 드러나는 자리라, 표현을 하나 바꾸는 것만으로도 말투가 꽤 달라집니다.' },
      { t: 'link', href: '/sentence/', title: '문법 표현 목록', note: '고 싶다·았으면 좋겠다 말고도 마음을 나타내는 표현들을 볼 수 있습니다' },
    ],
  },
  {
    id: 'neunde-three-ways',
    title: '-는데 하나로 세 가지를 한다',
    date: '2026-09-14',
    updated: '2026-09-14',
    tags: ['문법', '초급'],
    excerpt: '-는데 하나가 대조하고, 사정을 깔고, 말끝을 여는 세 가지 일을 다 합니다. 형태는 같아도 뒤에 무엇이 오느냐로 갈립니다.',
    blocks: [
      { t: 'p', text: '「-는데」는 한국어 대화에서 정말 자주 나오는데, 정작 뜻을 물으면 설명하기 어렵습니다. 그도 그럴 것이, 이 표현 하나가 세 가지 다른 일을 합니다.' },
      { t: 'h', text: '맞서는 내용을 이을 때' },
      { t: 'p', text: '가장 먼저 배우는 쓰임입니다. 「-지만」과 비슷한데, 「-지만」보다 훨씬 부드럽고 자연스럽게 들립니다.' },
      { t: 'quote', lines: ['값은 비싼데 맛있어요.', '값은 비싸지만 맛있어요.'] },
      { t: 'p', text: '뜻은 같지만 「-는데」 쪽이 대화에서 훨씬 많이 들립니다. 「-지만」은 어딘가 또박또박 설명하는 느낌이 남습니다.' },
      { t: 'gram', id: '27-4', note: '-지만과 나란히 놓고 말맛 차이를 예문으로 보세요' },
      { t: 'h', text: '본론 앞에 사정을 깔 때' },
      { t: 'p', text: '두 번째 쓰임은 맞서는 내용이 전혀 아닙니다. 본론을 꺼내기 전에 상황을 먼저 설명해 주는 것입니다.' },
      { t: 'ex', ko: '내일 시험이 있는데, 혹시 오늘 좀 일찍 끝낼 수 있을까요?', en: 'I have a test tomorrow, so could we finish a bit early today?' },
      { t: 'p', text: '여기서 「내일 시험이 있는데」는 뒤에 나올 부탁의 이유를 미리 깔아 주는 자리입니다. 한국어 대화는 본론으로 바로 들어가지 않고 이렇게 사정을 먼저 까는 경우가 많습니다.' },
      { t: 'gram', id: '37-1', note: '본론 앞에 상황을 까는 자리를 예문으로 보면 대화가 훨씬 자연스러워집니다' },
      { t: 'h', text: '말끝을 열어 둘 때' },
      { t: 'p', text: '세 번째는 문장을 아예 「-는데요」로 끝맺는 것입니다. 다 말하지 않고 여운을 남겨, 상대의 반응을 기다리는 말투입니다.' },
      { t: 'dlg', lines: ['A: 이거 누가 만들었어요?', 'B: 제가 만들었는데요.', 'A: 진짜 잘 만드셨네요.'] },
      { t: 'p', text: 'B의 대답이 「제가 만들었어요」였다면 그냥 사실 전달로 끝났을 것입니다. 「만들었는데요」로 끝맺으면서 상대가 어떻게 반응할지 살짝 기다리는 느낌이 남습니다.' },
      { t: 'gram', id: '45-2', note: '말끝을 열어 두는 이 쓰임을 따로 예문으로 봐 두면 대화체가 훨씬 자연스러워집니다' },
      { t: 'h', text: '그래서 셋을 어떻게 가르나' },
      { t: 'p', text: '문장이 끝나지 않고 뒤에 다른 말이 이어지면 첫 번째나 두 번째이고, 뜻으로 갈립니다. 문장이 「-는데요」로 뚝 끊기면 세 번째입니다.' },
      { t: 'list', ordered: false, items: ['뒤에 **맞서는 내용**이 오면 → 대조', '뒤에 **부탁·질문**이 오면 → 사정 깔기', '문장이 **거기서 끝나면** → 여운 남기기'] },
      { t: 'p', text: '셋 다 형태가 똑같아서 문법책만 봐서는 구분이 잘 안 붙습니다. 실제 대화나 드라마 대사에서 어떤 자리에 나오는지를 눈여겨보는 편이 빠릅니다.' },
      { t: 'link', href: '/compare/', title: '헷갈리는 표현 견주기', note: '비슷하게 생긴 표현들을 나란히 놓고 보는 목록입니다' },
    ],
  },
  {
    id: 'seyo-family',
    alt: 'seyo-family-english',
    title: '시키기, 말리기, 허락하기 — -세요 식구들',
    date: '2026-09-13',
    updated: '2026-09-13',
    tags: ['문법', '초급'],
    excerpt: '정중하게 시키는 말, 말리는 말, 허락하는 말, 막는 말 — 모양은 -세요에서 다 갈라져 나오지만 쓰는 자리는 전혀 다릅니다.',
    blocks: [
      { t: 'p', text: '한국어를 배우면 「-세요」부터 배웁니다. 그런데 정중하게 시키고, 말리고, 허락하고, 막는 말은 전부 다른 표현입니다. 모양이 비슷해서 자주 섞입니다.' },
      { t: 'p', text: '넷을 한자리에 모아 놓고 언제 쓰는지만 짚어 봅니다.' },
      { t: 'h', text: '하라고 할 때 — -세요' },
      { t: 'p', text: '정중하게 시키거나 권할 때 씁니다. 높임의 뜻도 함께 담겨서, 웃어른에게도 편하게 쓸 수 있습니다.' },
      { t: 'ex', ko: '여기에 이름을 써 주세요.', en: 'Please write your name here.' },
      { t: 'gram', id: '30-1', note: '가장 먼저 익히는 표현이지만 아래 셋과 나란히 보면 쓰임이 더 또렷해집니다' },
      { t: 'h', text: '하지 말라고 할 때 — -지 마세요' },
      { t: 'p', text: '「-세요」의 반대말이 「안 -세요」가 아니라 「-지 마세요」라는 점이 낯섭니다. 정중하게 말리는 말입니다.' },
      { t: 'ex', ko: '여기에 주차하지 마세요.', en: 'Please do not park here.' },
      { t: 'gram', id: '30-2', note: '-세요와 짝지어 보면 형태 차이가 바로 보입니다' },
      { t: 'h', text: '해도 괜찮다고 할 때 — -아/어도 되다' },
      { t: 'p', text: '허락하는 말입니다. 「-세요」와 달리 하라고 권하는 것이 아니라, 해도 괜찮다고 자리를 터 주는 것입니다.' },
      { t: 'quote', lines: ['여기 앉으세요. (앉으라고 권함)', '여기 앉아도 돼요. (앉아도 괜찮다고 허락)'] },
      { t: 'gram', id: '30-4', note: '권하는 말과 허락하는 말이 어떻게 다른지 예문으로 갈라 보세요' },
      { t: 'h', text: '그러면 안 된다고 막을 때 — -(으)면 안 되다' },
      { t: 'p', text: '「-지 마세요」보다 조금 더 단호하게, 규칙이나 원칙을 들어 막을 때 씁니다. 안내문이나 표지판에 자주 보입니다.' },
      { t: 'ex', ko: '수업 중에는 휴대폰을 쓰면 안 돼요.', en: 'You cannot use your phone during class.' },
      { t: 'gram', id: '30-5', note: '규칙을 들어 막는 자리를 지 마세요와 견주어 보면 말맛 차이가 보입니다' },
      { t: 'h', text: '표지판에서 만나는 이 네 식구' },
      { t: 'dlg', lines: ['A: 여기서 사진 찍어도 돼요?', 'B: 아니요, 여기서는 찍으면 안 돼요. 저쪽으로 가세요.'] },
      { t: 'p', text: '이 짧은 대화 안에 허락을 묻고(-아/어도 되다), 막고(-(으)면 안 되다), 다시 권하는(-세요) 말까지 다 들어 있습니다.' },
      { t: 'h', text: '정리' },
      { t: 'list', ordered: false, items: ['정중하게 **시키거나 권하면** → -세요', '정중하게 **말리면** → -지 마세요', '**허락하면** → -아/어도 되다', '규칙을 들어 **막으면** → -(으)면 안 되다'] },
      { t: 'link', href: '/course/grammar-core.html', title: 'Building Sentences 코스', note: '시제·부정·조사 같은 문장의 뼈대를 다루는 코스입니다' },
    ],
  },
  {
    id: 'an-vs-mot',
    alt: 'an-vs-mot-english',
    title: '안 하는지 못 하는지 — 부정 표현 구분',
    date: '2026-09-12',
    updated: '2026-09-12',
    tags: ['문법', '초급'],
    excerpt: '「안」은 내가 정해서 안 하는 것, 「못」은 하고 싶어도 안 되는 것입니다. 뜻은 비슷해도 상대가 듣는 느낌은 전혀 다릅니다.',
    blocks: [
      { t: 'p', text: '「저는 매운 걸 안 먹어요」와 「저는 매운 걸 못 먹어요」는 완전히 다른 뜻입니다. 앞은 안 먹기로 정한 것이고, 뒤는 먹고 싶어도 몸이 안 받는 것입니다.' },
      { t: 'p', text: '그런데 번역기는 둘 다 그냥 「I do not eat」으로 옮겨서, 배우는 사람은 이 차이를 스스로 알아채기 어렵습니다.' },
      { t: 'h', text: '안 — 내 뜻으로 안 한다' },
      { t: 'p', text: '「안」은 내가 선택해서 하지 않는다는 뜻입니다. 할 수는 있지만 하지 않기로 한 것입니다.' },
      { t: 'ex', ko: '저는 커피를 안 마셔요.', en: 'I do not drink coffee. (by choice)' },
      { t: 'gram', id: '25-2', note: '내 뜻으로 하지 않는다는 자리를 예문으로 보면 못과 갈립니다' },
      { t: 'h', text: '못 — 하고 싶어도 안 된다' },
      { t: 'p', text: '「못」은 내 뜻과 상관없이 할 수 없다는 뜻입니다. 능력이 없거나, 사정이 있거나, 몸이 안 따라 줄 때 씁니다.' },
      { t: 'ex', ko: '어제 너무 피곤해서 숙제를 못 했어요.', en: 'I could not do my homework because I was too tired.' },
      { t: 'gram', id: '25-3', note: '능력이나 사정 때문에 못 하는 자리를 따로 봐 두면 안과 안 섞입니다' },
      { t: 'h', text: '같은 동사, 다른 이유' },
      { t: 'quote', lines: ['저는 술을 안 마셔요. (마시고 싶지만 안 마시기로 함)', '저는 술을 못 마셔요. (몸이 술을 못 받음)'] },
      { t: 'p', text: '같은 「마시다」인데 안을 쓰면 「내 선택」, 못을 쓰면 「내 사정」으로 들립니다. 술자리에서 이 둘을 바꿔 말하면 상대가 오해하기 딱 좋습니다.' },
      { t: 'h', text: '낱말이 통째로 바뀌는 경우도 있다' },
      { t: 'p', text: '「안」이나 「못」을 그냥 못 붙이고 반대말이 아예 따로 있는 낱말도 있습니다. 「있다」의 반대는 「안 있다」가 아니라 「없다」입니다.' },
      { t: 'list', ordered: false, items: ['있다 ↔ 없다', '알다 ↔ 모르다'] },
      { t: 'gram', id: '25-1', note: '안·못을 못 붙이고 반대말이 따로 있는 낱말을 한자리에서 봅니다' },
      { t: 'h', text: '구분하는 법' },
      { t: 'p', text: '문장을 만들기 전에 스스로 물어보면 됩니다. **할 수 있는데 안 하는 건가, 하고 싶은데 안 되는 건가.** 앞이면 안, 뒤면 못입니다.' },
      { t: 'dlg', lines: ['A: 왜 전화 안 받았어요?', 'B: 회의 중이어서 못 받았어요.'] },
      { t: 'p', text: '이 대화에서 B가 「안 받았어요」라고 했다면 일부러 안 받았다는 뜻이 되어 버립니다. 못을 써야 사정이 있었다는 뜻이 정확히 전해집니다.' },
      { t: 'link', href: '/sentence/', title: '문법 표현 목록', note: '안·못 말고도 부정을 나타내는 표현들을 예문과 함께 볼 수 있습니다' },
    ],
  },
  {
    id: 'guessing-in-korean',
    title: '짐작해서 말하기 — 겠어요, 거예요, 것 같다',
    date: '2026-09-11',
    updated: '2026-09-11',
    tags: ['문법', '초급'],
    excerpt: '「겠어요」·「거예요」·「것 같다」는 모두 짐작을 나타내지만 무엇을 보고 짐작했느냐에 따라 갈립니다. 그 기준을 정리했습니다.',
    blocks: [
      { t: 'p', text: '「아마 오늘 덥겠어요」, 「오늘 더울 거예요」, 「오늘 더운 것 같아요」. 셋 다 한국어를 배우는 사람에게는 그냥 「아마 그럴 것이다」로 뭉뚱그려 외워집니다.' },
      { t: 'p', text: '그런데 한국 사람은 이 셋을 아무 데나 바꿔 쓰지 않습니다. **무엇을 보고 짐작했는지**에 따라 갈립니다.' },
      { t: 'h', text: '지금 보고 바로 말하면 겠어요' },
      { t: 'p', text: '「겠어요」는 눈앞에서 본 것에 바로 반응할 때 씁니다. 냄새를 맡고, 하늘을 보고, 표정을 보고 그 자리에서 짐작하는 말입니다.' },
      { t: 'ex', ko: '우와, 이 냄새 진짜 맛있겠어요.', en: 'Wow, that smells really good.' },
      { t: 'gram', id: '40-1', note: '지금 본 것에 바로 반응하는 자리를 예문으로 보면 감이 옵니다' },
      { t: 'h', text: '그런데 겠어요는 다짐할 때도 쓴다' },
      { t: 'p', text: '같은 「겠어요」가 「제가 하겠습니다」처럼 스스로 하겠다는 다짐으로도 쓰여서 헷갈립니다. 구분법은 하나입니다 — **주어가 나 자신이면 다짐, 남이나 상황이면 짐작**입니다.' },
      { t: 'quote', lines: ['제가 해 보겠습니다. (다짐)', '이 김치 맵겠어요. (짐작)'] },
      { t: 'gram', id: '36-1', note: '다짐으로 쓰는 자리를 짐작 자리와 나란히 보면 헷갈리지 않습니다' },
      { t: 'h', text: '미리 근거를 갖고 헤아리면 거예요' },
      { t: 'p', text: '「(으)ㄹ 거예요」는 지금 눈앞에 없어도 씁니다. 일기예보를 보고, 시간표를 보고, 이미 아는 정보로 미리 헤아릴 때 씁니다.' },
      { t: 'ex', ko: '일기예보 보니까 내일은 비가 올 거예요.', en: 'According to the forecast, it will rain tomorrow.' },
      { t: 'gram', id: '40-2', note: '근거를 두고 미리 헤아리는 자리를 예문으로 확인해 보세요' },
      { t: 'h', text: '확신이 없을 때는 것 같다' },
      { t: 'p', text: '「것 같다」는 셋 중 가장 조심스럽습니다. 확신이 없을 때는 물론이고, 확신이 있어도 부드럽게 말하려고 일부러 씁니다.' },
      { t: 'p', text: '그래서 한국 사람은 자기 감정을 말할 때도 「기쁜 것 같아요」처럼 말할 때가 있습니다. 단정 짓지 않고 한 발 물러서는 말투입니다.' },
      { t: 'dlg', lines: ['A: 이 옷 저한테 어때요?', 'B: 음, 좀 큰 것 같아요.'] },
      { t: 'gram', id: '40-4', note: '가장 조심스러운 말투라 실제 대화에 제일 많이 나옵니다' },
      { t: 'h', text: '정리' },
      { t: 'list', ordered: false, items: ['**지금 보고** 바로 반응하면 → 겠어요', '**근거를 두고** 미리 헤아리면 → (으)ㄹ 거예요', '**확신 없이** 부드럽게 말하면 → 것 같다', '셋 다 헷갈리면 것 같다가 가장 무난합니다'] },
      { t: 'p', text: '셋의 뜻은 사전에 다 「추측」이라고만 나와서 글로는 안 잡힙니다. 표현마다 예문을 몇 개씩 직접 써 보면서 몸에 익히는 편이 빠릅니다.' },
      { t: 'link', href: '/sentence/', title: '문법 표현 목록', note: '표현마다 예문을 직접 써 보고 확인받을 수 있습니다' },
    ],
  },
  {
    id: 'why-in-korean-aseo-nikka',
    alt: 'why-in-korean-aseo-nikka-english',
    title: '이유를 말하는 세 가지 — 아/어서, (으)니까, 때문에',
    date: '2026-09-10',
    updated: '2026-09-10',
    tags: ['문법', '초급'],
    excerpt: '셋 다 「때문에」로 번역되는데 아무 데나 바꿔 쓰면 어색해집니다. 뒤에 무슨 말이 오느냐만 보면 거의 갈립니다.',
    blocks: [
      { t: 'p', text: '「늦어서 죄송합니다」와 「늦었으니까 죄송합니다」. 앞은 자연스럽고 뒤는 어색합니다. 그런데 사전을 찾으면 둘 다 이유를 나타낸다고 나옵니다.' },
      { t: 'p', text: '이유 표현이 헷갈리는 것은 뜻이 비슷해서가 아니라, **뜻은 같은데 뒤에 올 수 있는 말이 다르기** 때문입니다. 그래서 뜻을 아무리 외워도 안 풀립니다.' },
      { t: 'h', text: '뒤에 부탁이나 명령이 오면 (으)니까' },
      { t: 'p', text: '이것 하나가 셋을 가르는 가장 굵은 선입니다. 뒤에 「-세요」, 「-읍시다」, 「-지 마세요」가 오면 -아/어서는 못 씁니다.' },
      { t: 'quote', lines: ['비가 오니까 우산을 가져가세요. (○)', '비가 와서 우산을 가져가세요. (×)'] },
      { t: 'p', text: '그래서 길에서 듣는 말, 가게에서 듣는 말은 거의 (으)니까입니다. 「위험하니까 뒤로 물러나 주세요」처럼요.' },
      { t: 'gram', id: '32-2', note: '부탁·권유·명령 앞에서 쓰는 자리를 예문으로 보면 빨리 붙습니다' },
      { t: 'h', text: '사과하고 감사할 때는 아/어서' },
      { t: 'p', text: '반대로 이 자리에서는 (으)니까가 어색합니다. 사과와 감사는 정해진 말투가 있어서, 여기서 (으)니까를 쓰면 따지는 것처럼 들립니다.' },
      { t: 'ex', ko: '늦어서 죄송합니다.', en: 'Sorry for being late.' },
      { t: 'ex', ko: '도와주셔서 감사합니다.', en: 'Thank you for helping me.' },
      { t: 'p', text: '이 두 문장은 통째로 외워 두는 편이 낫습니다. 한국에서 하루에 몇 번씩 쓰는 말인데, 여기서 틀리면 바로 티가 납니다.' },
      { t: 'gram', id: '32-1', note: '가장 먼저 익힐 이유 표현입니다. 예문부터 보세요' },
      { t: 'h', text: '글에서 원인을 짚을 때는 때문에' },
      { t: 'p', text: '때문에는 셋 중 가장 딱딱합니다. 그래서 말할 때보다 글에서 훨씬 자주 보입니다. 뉴스, 보고서, TOPIK 읽기 지문에서 만나는 것이 대부분 이것입니다.' },
      { t: 'quote', lines: ['눈 때문에 길이 막혔습니다.', '값이 올랐기 때문에 사람들이 덜 삽니다.'] },
      { t: 'note', title: '자주 하는 실수', text: '「저 때문에」는 되는데 「저이기 때문에」는 안 됩니다. 명사 뒤에는 **때문에**, 동사·형용사 뒤에는 **-기 때문에**입니다. 「이다」가 낄 자리가 아닙니다.' },
      { t: 'gram', id: '32-3', note: 'TOPIK 읽기에서 자주 나오는 꼴이라 형태를 눈에 익혀 두면 좋습니다' },
      { t: 'h', text: '실제로는 이렇게 섞여 나옵니다' },
      { t: 'dlg', lines: ['A: 오늘 왜 이렇게 늦었어요?', 'B: 길이 너무 막혀서요. 눈 때문에 버스가 안 왔어요.', 'A: 그럼 다음부터는 좀 일찍 나오세요.', 'B: 네, 늦어서 죄송합니다.'] },
      { t: 'p', text: '짧은 대화 하나에 셋이 다 들어 있습니다. 이유를 대는 자리에는 -아/어서, 원인을 짚는 자리에는 때문에, 사과에는 다시 -아/어서입니다.' },
      { t: 'h', text: '정리' },
      { t: 'list', items: ['뒤에 **부탁·권유·명령**이 오면 → (으)니까', '**사과·감사**는 → 아/어서', '**글에서 원인**을 짚으면 → 때문에', '헷갈리면 (으)니까가 가장 덜 어색합니다. 다만 사과에는 쓰지 마세요'], ordered: false },
      { t: 'p', text: '규칙을 알아도 문장이 바로 나오지는 않습니다. 표현마다 자기 문장을 써서 확인받는 칸이 있으니, 위 세 가지로 각각 한 문장씩 써 보는 것이 가장 빠릅니다.' },
      { t: 'link', href: '/compare/32.html', title: '이유와 원인을 나타낼 때 — 세 표현 견주기', note: '셋을 한 쪽에 놓고 형태와 주의할 점을 나란히 봅니다' },
    ],
  },
  {
    id: 'eun-neun-vs-i-ga',
    alt: 'eun-neun-vs-i-ga-english',
    title: '은/는과 이/가 — 규칙 열 개 대신 질문 하나',
    date: '2026-09-10',
    updated: '2026-09-10',
    tags: ['문법', '초급'],
    excerpt: '한국어를 몇 년 한 사람도 끝까지 헷갈리는 자리입니다. 외울 규칙을 늘리는 대신, 문장을 쓸 때마다 스스로에게 던질 질문 하나로 정리했습니다.',
    body:
      '<p>「저는 학생이에요」와 「제가 학생이에요」는 둘 다 맞는 문장인데 뜻이 다릅니다. ' +
      '이걸 설명해 달라는 질문을 가장 많이 받습니다. 그리고 대부분의 설명이 규칙을 열 개쯤 ' +
      '늘어놓고 끝납니다 — 외울 것이 늘어날 뿐, 막상 문장을 쓸 때는 도움이 안 됩니다.</p>' +
      '<p>규칙 대신 질문 하나로 시작하는 편이 낫습니다.</p>' +

      '<blockquote>지금 이 말을 처음 꺼내는 건가, 아니면 아까부터 하던 얘기인가?</blockquote>' +

      '<h2>처음 꺼내면 이/가, 하던 얘기면 은/는</h2>' +
      '<p>옛날이야기의 첫 두 문장이 이 규칙을 가장 깔끔하게 보여 줍니다.</p>' +
      '<blockquote>옛날에 한 할아버지<b>가</b> 살았습니다.<br>' +
      '그 할아버지<b>는</b> 매일 산에 나무를 하러 갔습니다.</blockquote>' +
      '<p>첫 문장에서 할아버지는 처음 등장합니다 — 이/가. 두 번째 문장부터는 이미 아는 사람이 ' +
      '됐습니다 — 은/는. 순서를 바꿔 「옛날에 한 할아버지는 살았습니다」라고 하면 어색한데, ' +
      '듣는 사람이 모르는 할아버지를 이미 아는 것처럼 말하기 때문입니다.</p>' +
      '<p>그래서 자기소개는 「저<b>는</b> 학생이에요」입니다. 「저」는 지금 마주 보고 있는 사람이라 ' +
      '새로 꺼낼 것이 없으니까요. 반대로 「제<b>가</b> 학생이에요」는 「(그 학생이 누구냐면) 저예요」에 ' +
      '가깝습니다. 누가 학생인지 묻는 자리가 아니면 이상하게 들립니다.</p>' +

      '<h2>묻는 말이 답을 정해 준다</h2>' +
      '<p>이 규칙이 눈에 보이는 자리가 의문사입니다.</p>' +
      '<blockquote>누<b>가</b> 왔어요? — 제임스<b>가</b> 왔어요.<br>' +
      '제임스<b>는</b> 왔어요? — 네, 제임스<b>는</b> 왔어요.</blockquote>' +
      '<p>「누가」는 모르는 것을 묻는 자리라 이/가가 붙고, 답도 그 자리를 그대로 채우므로 ' +
      '이/가입니다. 「제임스는 왔어요?」는 이미 제임스 얘기를 하고 있을 때 — 왔는지 안 왔는지만 ' +
      '묻는 것입니다. 「누가 왔어요?」에 「제임스는 왔어요」라고 답하면 묻지도 않은 다른 사람 ' +
      '얘기를 꺼내는 느낌이 됩니다.</p>' +

      '<h2>은/는은 「말하자면」에 가깝다</h2>' +
      '<p>은/는이 붙으면 그 앞말이 「~로 말하자면」으로 바뀐다고 생각하면 대조가 저절로 ' +
      '풀립니다.</p>' +
      '<blockquote>커피<b>는</b> 좋아하는데 우유<b>는</b> 싫어해요.</blockquote>' +
      '<p>「커피로 말하자면 좋아하고, 우유로 말하자면 싫어한다」. 둘을 견주고 있으니 양쪽 다 ' +
      '은/는입니다. 여기에 이/가를 쓰면 비교하던 흐름이 끊깁니다.</p>' +
      '<p>말하지 않은 쪽까지 딸려 오는 것도 은/는입니다. 「저는 김치<b>는</b> 먹어요」라고 하면 ' +
      '듣는 사람은 「그럼 못 먹는 게 따로 있구나」로 알아듣습니다. 그럴 뜻이 아니었다면 ' +
      '「김치<b>를</b> 먹어요」라고 해야 합니다 — 이건 실제로 학습자가 자주 겪는 오해입니다.</p>' +

      '<h2>문장 속의 문장에는 은/는이 못 들어간다</h2>' +
      '<p>여기서부터는 취향이 아니라 규칙입니다. 명사를 꾸미는 자리(관형절) 안의 주어는 ' +
      '반드시 이/가입니다.</p>' +
      '<blockquote>제<b>가</b> 만든 음식 (○)<br>저<b>는</b> 만든 음식 (×)</blockquote>' +
      '<p>「제가 좋아하는 노래」, 「비<b>가</b> 오는 날」, 「사람<b>이</b> 많은 곳」 — 전부 같은 ' +
      '자리입니다. 문장이 길어지기 시작하면 이 규칙이 자주 걸리는데, 규칙이 어려워서가 아니라 ' +
      '「저는」으로 문장을 시작하는 버릇이 관형절 안까지 따라 들어가기 때문입니다.</p>' +

      '<h2>정리하면</h2>' +
      '<ul>' +
      '<li>처음 꺼내는 것 · 의문사 자리와 그 답 · 관형절 안의 주어 → <b>이/가</b></li>' +
      '<li>이미 하던 얘기 · 대조 · 「~로 말하자면」 → <b>은/는</b></li>' +
      '<li>말하지 않은 쪽까지 딸려 오게 하고 싶지 않다면 은/는을 피한다</li>' +
      '</ul>' +
      '<p>그래도 규칙을 다 안다고 문장이 바로 나오지는 않습니다. 이 자리는 읽어서 아는 것과 ' +
      '써서 아는 것의 차이가 유난히 큽니다. 이 사이트에는 ' +
      '<a href="/sentence/26-1.html">N이/가</a>와 <a href="/sentence/26-2.html">N은/는</a> 쪽이 ' +
      '따로 있고, 두 표현을 <a href="/compare/26.html">조사 20가지</a> 안에서 나란히 견줘 볼 수도 ' +
      '있습니다. 문장을 직접 써서 확인받고 싶으면 ' +
      '<a href="/course/bg-04.html">「이/가 와 은/는 가려 쓰기」</a> 코스에 그 연습이 두 레슨 ' +
      '들어 있습니다.</p>',
  },

  {
    id: 'read-hangul-in-a-morning',
    alt: 'read-hangul-in-a-morning-english',
    title: '한글은 정말 한나절이면 읽나',
    date: '2026-09-09',
    updated: '2026-09-09',
    tags: ['한글', '초급'],
    excerpt: '「한글은 하루면 뗀다」는 말은 과장이 아닙니다. 다만 정확히 무엇이 하루 만에 되는지, 무엇은 안 되는지는 나눠서 말해야 합니다.',
    body:
      '<p>한국어를 배우려고 검색하면 「한글은 하루면 뗀다」는 말을 꼭 만납니다. 반은 맞고 반은 ' +
      '오해를 부르는 말입니다. 무엇이 하루 만에 되고 무엇은 안 되는지 나눠서 적어 봅니다.</p>' +

      '<h2>왜 빠른가 — 자연히 생긴 글자가 아니라서</h2>' +
      '<p>세상 글자 대부분은 그림에서 조금씩 닳아 만들어졌습니다. 그래서 왜 이 모양인지 설명할 ' +
      '방법이 없고, 결국 통째로 외웁니다. 한글은 다릅니다. 1443년에 만들어져 1446년에 반포된, ' +
      '만든 사람과 만든 이유가 남아 있는 글자입니다. 그리고 그 이유가 「배우기 쉬울 것」이었습니다.</p>' +
      '<p>그 결과가 글자 모양에 그대로 남아 있습니다.</p>' +
      '<ul>' +
      '<li><b>기본 자음 다섯 개는 소리 내는 몸의 모양</b>입니다. ㄱ은 혀뿌리가 목구멍을 막는 모양, ' +
      'ㄴ은 혀끝이 윗잇몸에 닿는 모양, ㅁ은 입, ㅅ은 이, ㅇ은 목구멍입니다.</li>' +
      '<li><b>획을 하나 더하면 소리가 세집니다.</b> ㄱ→ㅋ, ㄴ→ㄷ→ㅌ, ㅁ→ㅂ→ㅍ, ㅅ→ㅈ→ㅊ. ' +
      '새 글자를 외우는 게 아니라 아는 글자에 줄을 하나 긋는 것입니다.</li>' +
      '<li><b>겹쳐 쓰면 된소리입니다.</b> ㄲ ㄸ ㅃ ㅆ ㅉ — 이건 규칙이랄 것도 없습니다.</li>' +
      '<li><b>모음은 점과 선의 조합</b>입니다. ㅣ와 ㅡ에 점을 어디에 찍느냐로 ㅏ ㅓ ㅗ ㅜ가 갈리고, ' +
      '점을 하나 더 찍으면 y 소리가 붙어 ㅑ ㅕ ㅛ ㅠ가 됩니다.</li>' +
      '</ul>' +
      '<p>그래서 실제로 외우는 것은 마흔 개가 아니라 <b>기본 몇 개와 규칙 두어 개</b>입니다. 한나절이라는 ' +
      '말이 나오는 이유가 이것입니다.</p>' +

      '<h2>네모 한 칸에 모아 쓴다</h2>' +
      '<p>낱자를 알파벳처럼 옆으로 늘어놓지 않고 한 칸에 모읍니다. ㅎ+ㅏ+ㄴ 이 「한」이 되는 ' +
      '식입니다. 자음+모음이면 두 자리, 받침까지 있으면 세 자리로 앉습니다.</p>' +
      '<p>처음에는 이게 어려워 보이는데, 오히려 읽기를 쉽게 만드는 쪽입니다. 글자 한 칸이 소리 한 ' +
      '덩어리라, 어디서 끊어 읽어야 할지 눈으로 바로 보입니다.</p>' +

      '<h2>하루 만에 안 되는 것</h2>' +
      '<p>여기가 정직하게 말해야 할 자리입니다. 글자를 다 익혀도 <b>쓰인 대로 소리 나지 않는 ' +
      '자리</b>가 남습니다.</p>' +
      '<ul>' +
      '<li>받침이 뒤 글자로 넘어갑니다 — 「한국어」는 [한구거]</li>' +
      '<li>ㅎ이 약해지거나 사라집니다 — 「좋아요」는 [조아요]</li>' +
      '<li>옆 소리에 끌려 바뀝니다 — 「신라」는 [실라], 「학년」은 [항년]</li>' +
      '</ul>' +
      '<p>이건 하루에 안 됩니다. 몇 주에 걸쳐 귀로 익는 쪽에 가깝습니다. 다만 <b>글자를 소리로 ' +
      '바꾸는 것 자체</b>는 정말로 한나절이면 됩니다 — 소리 규칙을 아직 몰라도 간판과 메뉴판은 ' +
      '읽힙니다. 읽기 시작하면 그다음부터는 눈에 들어오는 한국어의 양이 달라집니다.</p>' +

      '<h2>그리고 읽는 것과 아는 것은 다르다</h2>' +
      '<p>한글을 뗐다고 한국어를 아는 것은 아닙니다. 「아메리카노」를 읽을 수 있게 된 것과 ' +
      '카페에서 주문할 수 있게 된 것은 다른 일입니다. 이 말을 굳이 적는 이유는, 한글을 하루 만에 ' +
      '떼고 나서 「생각보다 한국어가 안 늘었다」고 실망하는 경우가 흔하기 때문입니다. 실망할 일이 ' +
      '아니라 원래 그 둘이 다른 단계입니다.</p>' +

      '<h2>해 보려면</h2>' +
      '<p>이 사이트의 <a href="/course/hangul.html">Read Korean</a> 코스가 딱 이 한나절을 ' +
      '레슨 열 개로 나눠 놓은 것입니다. 위에 적은 순서 그대로 — 왜 이런 글자인지에서 시작해 ' +
      '모음 여섯, 모아쓰기, 자음 더하기, 획 더하기, 된소리, 받침, 소리 나는 대로 안 읽히는 자리까지 ' +
      '가고, 마지막 두 레슨은 진짜 한국어를 읽어 보는 것입니다. 회원가입도 설치도 없습니다.</p>' +
      '<p>다 읽을 수 있게 되면 <a href="/course/first-words.html">First Words</a>로 넘어가면 ' +
      '됩니다 — 인사말과 주문, 길 묻기처럼 당장 쓰는 말부터 나옵니다.</p>',
  },

  {
    id: 'which-topik-level-do-you-need',
    alt: 'which-topik-level-do-you-need-english',
    title: 'TOPIK, 몇 급이 필요한지부터 정하기',
    date: '2026-09-08',
    updated: '2026-09-08',
    tags: ['TOPIK', '준비'],
    excerpt: '급수를 골라서 시험을 보는 게 아닙니다. 시험 종류를 고르면 점수에 따라 급수가 나옵니다. 이 구조를 알고 목표를 정해야 공부가 끝납니다.',
    body:
      '<p>「한국어를 잘하고 싶다」는 목표는 끝나지 않습니다. 어디까지 가야 끝인지가 없기 ' +
      '때문입니다. TOPIK 급수를 목표로 삼으면 적어도 끝이 생깁니다 — 그래서 시험을 볼 생각이 ' +
      '없더라도 급수 구조는 알아 두는 편이 좋습니다.</p>' +

      '<h2>급수를 고르는 게 아니라 시험을 고른다</h2>' +
      '<p>가장 많이 하는 오해입니다. 원서를 낼 때 「3급 시험」을 신청하는 것이 아닙니다. ' +
      '시험은 두 종류뿐입니다.</p>' +
      '<ul>' +
      '<li><b>TOPIK I</b> — 듣기 30문항 + 읽기 40문항. 여기서 나오는 급수가 1급 또는 2급입니다.</li>' +
      '<li><b>TOPIK II</b> — 듣기 50문항 + 쓰기 4문항 + 읽기 50문항. 3급부터 6급까지 나옵니다.</li>' +
      '</ul>' +
      '<p>즉 <b>점수를 받으면 그 점수에 해당하는 급수가 따라옵니다.</b> TOPIK I 에는 쓰기가 없고, ' +
      '쓰기는 TOPIK II 에만 있습니다. 이 사이트가 TOPIK I 에 쓰기 연습을 안 두는 것도 실제 시험이 ' +
      '그렇기 때문입니다.</p>' +
      '<p>커트라인은 오랫동안 크게 바뀌지 않았지만, 제도와 회차 안내는 바뀔 수 있습니다. ' +
      '접수 전에 <a href="https://www.topik.go.kr">공식 안내</a>에서 그해 기준을 한 번 확인하세요 — ' +
      '이 글을 포함해 남이 정리해 둔 숫자를 그대로 믿을 자리가 아닙니다.</p>' +

      '<h2>어디에 몇 급이 필요한가</h2>' +
      '<p>여기서 딱 잘라 말할 수 있으면 좋겠지만, 정직한 답은 <b>지원하려는 곳의 모집요강이 ' +
      '유일한 기준</b>이라는 것입니다. 학교마다, 전공마다, 회사마다 다릅니다. 대체로 이런 ' +
      '언저리에서 이야기가 오갑니다.</p>' +
      '<ul>' +
      '<li><b>학부 입학</b> — 3급을 최소로 두고 4급을 요구하는 곳이 많습니다.</li>' +
      '<li><b>졸업 요건</b> — 입학보다 한 급 위를 요구하는 경우가 흔합니다. 입학 3급, 졸업 4급 식입니다.</li>' +
      '<li><b>대학원</b> — 4~5급 언저리. 전공에 따라 더 높기도 합니다.</li>' +
      '<li><b>취업</b> — 업무에 한국어를 쓰는 자리라면 대체로 4급 이상을 봅니다.</li>' +
      '<li><b>비자·체류 관련</b> — 점수가 반영되는 제도가 있지만 <b>자주 바뀝니다.</b> 여기서 정리해 ' +
      '드리지 않는 이유가 그것입니다. 반드시 그 시점의 공식 안내로 확인하세요.</li>' +
      '</ul>' +
      '<p>목표가 안 잡히면 <b>4급</b>을 잠정 목표로 두는 것이 무난합니다. 요구 기준으로 가장 자주 ' +
      '등장하는 급수이고, 4급이면 일상과 업무의 기본은 넘어갑니다.</p>' +

      '<h2>급수별로 실제로 뭘 해야 하나</h2>' +
      '<ul>' +
      '<li><b>1~2급</b> — 한글을 읽고, 인사·주문·길 묻기 같은 자리를 넘깁니다. 문법은 시제·부정·조사 ' +
      '같은 뼈대입니다. 한글부터 시작해도 몇 달 안에 닿는 구간입니다.</li>' +
      '<li><b>3~4급</b> — 여기가 대부분의 목표이자 가장 많이 멈추는 구간입니다. 문법 표현을 아는 데서 ' +
      '<b>쓸 수 있는 데</b>로 넘어가야 합니다. 「-는 바람에」를 읽고 알아보는 것과 그 표현으로 문장을 ' +
      '만드는 것은 다릅니다.</li>' +
      '<li><b>5~6급</b> — 어휘의 폭과 글의 논리입니다. 특히 쓰기 53·54번에서 갈립니다. 문법이 맞는 ' +
      '것만으로는 부족하고 주장과 근거가 서야 합니다.</li>' +
      '</ul>' +

      '<h2>이 사이트에 있는 것</h2>' +
      '<p>연습 문항이 1,059개 있습니다. TOPIK I 은 듣기 26·읽기 209, TOPIK II 는 듣기 19·읽기 605· ' +
      '쓰기 200입니다. <b>기출문제가 아니라 같은 유형으로 새로 만든 창작 문항</b>이고, TOPIK 을 ' +
      '주관하는 국립국제교육원과 아무 관계가 없습니다 — 이건 분명히 밝혀 둡니다.</p>' +
      '<p>대신 문항마다 왜 그 답인지 해설이 붙어 있고, 쓰기는 모범답안과 채점 포인트, 흔한 감점 ' +
      '요인까지 같이 봅니다. 시계와 답안지가 붙은 모의고사 형태로도 풀 수 있습니다.</p>' +
      '<ul>' +
      '<li><a href="/topik-reading/">읽기 연습 문항</a></li>' +
      '<li><a href="/topik-listening/">듣기 연습 문항</a></li>' +
      '<li><a href="/topik-writing/">쓰기 연습 문항</a> — 51~54번 유형</li>' +
      '</ul>' +
      '<p>목표 급수를 정하고 나면 남은 건 유형에 익숙해지는 일입니다. 시험은 한국어 실력만 재는 게 ' +
      '아니라 <b>정해진 시간 안에 정해진 형식을 처리하는 일</b>이기도 해서, 그 부분은 따로 연습하면 ' +
      '확실히 줄어듭니다.</p>',
  },

  {
    id: 'when-to-use-banmal',
    alt: 'when-to-use-banmal-english',
    title: '존댓말과 반말 — 교재가 잘 안 알려 주는 부분',
    date: '2026-09-07',
    updated: '2026-09-07',
    tags: ['문법', '회화'],
    excerpt: '교재는 해요체만 가르치고 끝납니다. 실제로는 상대마다 말투를 갈라 써야 하고, 여기서 나오는 실수는 문법 실수보다 크게 남습니다.',
    body:
      '<p>한국어 교재는 대개 「-아요/어요」로 시작해서 「-아요/어요」로 끝납니다. 그러다 한국 ' +
      '드라마를 보면 아무도 그렇게만 말하지 않고, 실제로 사람을 만나면 언제 말을 놓아야 하는지 ' +
      '알 수가 없습니다. 이 글은 그 사이의 이야기입니다.</p>' +

      '<h2>먼저, 안전한 답</h2>' +
      '<p><b>해요체 하나면 거의 다 됩니다.</b> 과하게 딱딱하지도, 무례하지도 않습니다. 처음 배우는 ' +
      '사람이 굳이 다른 말투를 서둘러 익힐 이유는 없습니다. 아래 이야기는 「그다음」에 대한 ' +
      '것입니다.</p>' +

      '<h2>말투는 크게 넷</h2>' +
      '<ul>' +
      '<li><b>합쇼체</b>(-습니다/-십니까) — 발표, 뉴스, 처음 뵙는 자리, 손님을 맞는 자리</li>' +
      '<li><b>해요체</b>(-아요/어요) — 일상 대부분</li>' +
      '<li><b>해체 = 반말</b>(-아/어) — 친구, 아랫사람, 가족</li>' +
      '<li><b>해라체</b>(-(느)ㄴ다) — 사람에게 말할 때가 아니라 <b>글에 쓰는 말투</b>입니다. 신문, 논문, 책</li>' +
      '</ul>' +
      '<p>마지막 것이 특히 오해를 삽니다. 「-(느)ㄴ다」는 반말이 아니라 <b>글말</b>입니다. 이걸 모르고 ' +
      '읽으면 신문이 독자에게 반말하는 것처럼 보입니다.</p>' +

      '<h2>가장 중요한 것 — 말투와 높임은 다른 축이다</h2>' +
      '<p>여기가 학습자가 가장 오래 헷갈리는 자리입니다. <b>누구에게 말하느냐</b>(말투)와 ' +
      '<b>문장 속 주어가 누구냐</b>(-(으)시-)는 서로 다른 문제입니다.</p>' +
      '<blockquote>동생이 집에 <b>가요</b>. (해요체, 높임 없음)<br>' +
      '할머니께서 집에 <b>가세요</b>. (해요체 + -(으)시-)</blockquote>' +
      '<p>둘 다 듣는 사람에게는 똑같이 해요체로 말하고 있습니다. 달라진 것은 문장 안의 주어가 ' +
      '웃어른이냐 아니냐입니다. 그래서 친구에게 반말로 말하면서도 할머니 얘기를 할 때는 ' +
      '「할머니 주무셔」처럼 -(으)시-가 들어갑니다.</p>' +
      '<p>몇몇 낱말은 아예 통째로 바뀝니다.</p>' +
      '<ul>' +
      '<li>먹다 → 드시다 · 잡수시다</li>' +
      '<li>있다 → 계시다</li>' +
      '<li>자다 → 주무시다</li>' +
      '<li>말하다 → 말씀하시다</li>' +
      '<li>주다 → 드리다 (내가 웃어른에게 줄 때)</li>' +
      '</ul>' +

      '<h2>반말은 언제 쓰나</h2>' +
      '<p>규칙보다 기준 하나를 기억하는 편이 낫습니다. <b>확실하지 않으면 존댓말</b>입니다. ' +
      '존댓말로 실수하면 「좀 딱딱한 사람」에서 끝나지만, 반말로 실수하면 관계가 상합니다. 두 실수의 ' +
      '값이 전혀 다릅니다.</p>' +
      '<p>반말로 넘어가도 되는 자리는 대체로 이렇습니다.</p>' +
      '<ul>' +
      '<li>상대가 먼저 「말 놓으세요」라고 했을 때 — 이게 가장 확실합니다</li>' +
      '<li>확실히 나이나 지위가 아래이면서 이미 친해진 사이</li>' +
      '<li>아이에게</li>' +
      '</ul>' +
      '<p>나이가 같아도 처음 만나면 존댓말로 시작합니다. 한국에서 처음 만난 사람에게 나이를 묻는 ' +
      '것이 무례가 아닌 이유도 여기에 있습니다 — 말투를 정하려면 필요한 정보라서 그렇습니다. ' +
      '그리고 한쪽만 말을 놓는 것은 어색하니, 넘어갈 때는 대개 서로 확인하고 같이 넘어갑니다.</p>' +

      '<h2>시험에서는 또 다르다</h2>' +
      '<p>TOPIK II 쓰기 53·54번은 <b>글말(-(느)ㄴ다)로 써야 합니다.</b> 「-습니다」로 쓰면 감점입니다. ' +
      '말하기에서 안전했던 습관이 시험에서는 그대로 감점 요인이 되는 셈입니다. 실제로 흔한 ' +
      '실수라, 이 사이트의 <a href="/topik-writing/">쓰기 연습 문항</a>에는 문항마다 감점 요인을 ' +
      '따로 적어 두었습니다.</p>' +

      '<h2>연습할 곳</h2>' +
      '<ul>' +
      '<li><a href="/course/bg-d-03.html">존댓말 -(으)시- 사람에 맞게 바꾸기</a> — 같은 문장을 ' +
      '주어만 바꿔 다시 써 보는 레슨 세 개</li>' +
      '<li><a href="/course/ad-02-01.html">격식·비격식 화법 4단계 매칭</a> — 회의·술자리·사설처럼 ' +
      '상황을 주고 말투를 고릅니다</li>' +
      '<li><a href="/compare/50.html">서술체와 반말체</a> — <a href="/sentence/50-1.html">-(느)ㄴ다</a>와 ' +
      '<a href="/sentence/50-2.html">반말체</a>를 나란히 놓고 봅니다</li>' +
      '</ul>' +
      '<p>말투는 문법처럼 맞고 틀리고가 아니라 관계를 드러내는 장치라, 규칙만 외워서는 잘 안 ' +
      '붙습니다. 드라마나 예능을 볼 때 <b>누가 누구에게 어떤 말투를 쓰는지</b>를 한 번씩 짚어 보면 ' +
      '생각보다 빨리 감이 옵니다.</p>',
  },

  {
    id: 'topik-6-for-free',
    alt: 'topik-6-for-free-english',
    title: 'TOPIK 6급까지, 무료로 준비하는 법',
    date: '2026-09-06',
    updated: '2026-09-10',
    tags: ['TOPIK', '준비'],
    excerpt: '학원비도 교재값도 없이 한글부터 TOPIK 6급 수준까지 준비하는 방법을 정리했습니다. 광고가 아니라, 이 사이트에 실제로 있는 것만 순서대로 썼습니다.',
    body:
      '<p>TOPIK 준비 학원 한 달 수강료가 몇십만 원인 경우가 흔합니다. 급수마다 교재도 따로 사야 하고요. ' +
      '그런데 한글부터 TOPIK 6급 수준까지, 돈 한 푼 안 들이고 준비하는 게 실제로 가능합니다. ' +
      '이 글은 광고가 아니라, 저희가 만들고 있는 사이트(치즈감자)에 실제로 있는 것만 순서대로 정리한 안내입니다.</p>' +

      '<h2>1단계 — 한글부터 문장까지</h2>' +
      '<p>한글을 하나도 모른다면 「Read Korean」 코스부터 시작합니다. 한글은 원래 한나절이면 읽을 수 있도록 ' +
      '설계된 글자라, 이 코스도 그 전제로 만들어졌습니다. 이어서 인사말·주문·길찾기 같은 생존 표현을 다루는 ' +
      '「First Words」, 그다음 시제·부정·조사처럼 문장을 실제로 만드는 원리를 다루는 「Building Sentences」로 ' +
      '넘어갑니다.</p>' +
      '<p>지금 초급·중급·고급을 합쳐 코스 21개, 레슨 82개가 있습니다. 꼭 순서대로 풀 필요는 없습니다 — ' +
      '이미 말은 하는데 문법만 정리하러 오는 사람도 있으니까요.</p>' +

      '<h2>2단계 — 문법을 표현으로 익히기</h2>' +
      '<p>단순 암기만으로는 급수가 올라갈수록 한계가 옵니다. 「예문 만들기」에는 문법 표현 290개가 있고, ' +
      '표현마다 뜻풀이·예문·대화문이 붙어 있습니다. 그리고 그 표현으로 직접 문장을 써 보고 확인받는 칸이 있어요 ' +
      '— 읽기만 하고 넘어가지 않게 만든 구조입니다.</p>' +

      '<h2>3단계 — 실전 유형으로 훈련하기</h2>' +
      '<p>TOPIK I·II의 읽기·듣기·쓰기 연습 문항이 1,059개 있습니다. <b>기출문제가 아니라 같은 유형으로 새로 ' +
      '만든 창작 문항</b>입니다 — 이 부분은 정직하게 밝혀 둡니다. 대신 문항마다 왜 그 답인지 설명이 붙어 있고, ' +
      '쓰기는 모범답안과 채점 포인트까지 같이 봅니다. 시간을 재는 모의고사 형태로도 풀 수 있습니다.</p>' +

      '<h2>4단계 — 단어는 매일 조금씩</h2>' +
      '<p>국립국어원 뜻풀이를 담은 사전에 낱말 5,346개가 있고, 공부하다 모르는 낱말을 누르면 바로 뜻이 ' +
      '나옵니다. 외워야 할 단어는 내 단어장에 담아 두면 간격을 두고 다시 물어보는 복습 알림이 옵니다 — 한 번에 ' +
      '몰아서 외우고 잊어버리는 대신, 잊을 때쯤 다시 보게 하는 방식입니다.</p>' +

      '<h2>제일 어려운 건 꾸준히 하는 것</h2>' +
      '<p>사실 TOPIK 6급까지 가는 데 필요한 자료가 없어서 못 가는 사람은 별로 없습니다. 며칠 하다 마는 게 ' +
      '진짜 이유입니다. 그래서 로그인하면 연속 학습일이 남고, 스트릭이 끊기려 하거나 복습할 단어가 쌓이면 ' +
      '화면 위에 알려 줍니다. 진도는 기기를 바꿔도 그대로 이어집니다.</p>' +

      '<h2>정리</h2>' +
      '<p>한글 → 생존 표현 → 문장 만들기 → 문법 표현 290개 → TOPIK 유형 연습 → 단어 복습, 이 순서면 됩니다. ' +
      '설치도 회원가입도 필요 없고, 로그인은 진도를 여러 기기에서 이어 보고 싶을 때만 하면 됩니다.</p>',
  },
];
