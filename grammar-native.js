/* 문법 화면 「한국 사람은 이렇게 말해요」 — 교과서 문장 ↔ 실제로 하는 말(문법 리빌딩, 계획 docs/plans/grammar-rebuild.md).
   운영자 2026-12-15 「이건 나한테 검사받아야 돼」: ok: true 인 쌍만 화면에 나온다. 검사 전 초안은 ok 를 빼 두고,
   운영자가 보려면 주소 끝에 ?draft 를 붙인다(예: /?draft#learn/sentence/32-1). 고치면 node tools/stamp.mjs.
   모양: { 문법 id: [{ book: 교과서 문장, say: 실제 말, note: 한 줄 설명, en: 영어 한 줄, ok?: true }] } */
export const GRAMMAR_NATIVE = {
  '32-1': [
    { book: '배가 고파서 밥을 먹었어요.', say: '배고파서 밥 먹었어요.', note: '말할 때는 조사(을/를)를 자주 빼고, 「배가 고프다」를 「배고프다」 한 낱말처럼 붙여 말해요.', en: 'In speech, particles drop and 배가 고프다 becomes one word.' },
    { book: 'A: 왜 안 먹어요?  B: 배가 불러서 안 먹어요.', say: 'B: 배불러서요.', note: '이유만 대답할 때는 뒤를 빼고 「-아서요」로 끝내요.', en: 'When the reason is the whole answer, stop at -아서요.' },
    { book: '늦어서 미안해요.', say: '늦어서 죄송해요. / (친구에게) 늦어서 미안!', note: '사과 · 인사는 「-아서」로 굳어진 말이에요 — 「늦으니까 미안해요」는 쓰지 않아요.', en: 'Apologies and greetings are fixed with -아서.' },
  ],
  '51-4': [
    { book: '지하철이 멈추는 바람에 늦었어요.', say: '지하철이 멈추는 바람에 완전 늦었어요.', note: '말할 때는 「완전 · 그만 · 결국」을 붙여 억울한 느낌을 살려요.', en: 'In speech, 완전 · 그만 · 결국 add the "it wasn\'t my fault" feeling.' },
    { book: '알람이 울리지 않는 바람에 늦잠을 잤어요.', say: '알람이 안 울리는 바람에요…', note: '변명할 때는 뒤를 흐리고 「-는 바람에요」로 끝내기도 해요.', en: 'As an excuse, people often trail off with -는 바람에요.' },
    { book: '비가 오는 바람에 소풍이 취소됐어요.', say: '(글) 우천으로 인해 소풍이 취소되었습니다.', note: '「-는 바람에」는 말에서 많이 쓰고, 안내문 · 뉴스 같은 글에서는 「-(으)로 인해」를 써요.', en: 'Speech uses -는 바람에; notices and news use -(으)로 인해.' },
  ],
};
