/* 문법 화면 「한국 사람은 이렇게 말해요」 — 교과서 문장 ↔ 실제로 하는 말(문법 리빌딩, 계획 docs/plans/grammar-rebuild.md).
   운영자 2026-12-15 「이건 나한테 검사받아야 돼」: ok: true 인 쌍만 화면에 나온다. 검사 전 초안은 ok 를 빼 두고,
   운영자가 보려면 주소 끝에 ?draft 를 붙인다(예: /?draft#learn/sentence/32-1). 고치면 node tools/stamp.mjs.
   모양: { 문법 id: [{ book: 교과서 문장, say: 실제 말, note: 한 줄 설명, en: 영어 한 줄, ok?: true }] } */
export const GRAMMAR_NATIVE = {
  '32-1': [
    /* 2026-12-28 운영자 검사: 1 · 2 · 3 좋아 */
    { book: '배가 고파서 밥을 먹었어요.', say: '배고파서 밥 먹었어요.', note: '말할 때는 조사(을/를)를 자주 빼고, 「배가 고프다」를 「배고프다」 한 낱말처럼 붙여 말해요.', en: 'In speech, particles drop and 배가 고프다 becomes one word.', ok: true },
    { book: 'A: 왜 안 먹어요?  B: 배가 불러서 안 먹어요.', say: 'B: 배불러서요.', note: '이유만 대답할 때는 뒤를 빼고 「-아서요」로 끝내요.', en: 'When the reason is the whole answer, stop at -아서요.', ok: true },
    { book: '늦어서 미안해요.', say: '늦어서 죄송해요. / (친구에게) 늦어서 미안!', note: '사과 · 인사는 「-아서」로 굳어진 말이에요 — 「늦으니까 미안해요」는 쓰지 않아요.', en: 'Apologies and greetings are fixed with -아서.', ok: true },
  ],
  '51-4': [
    /* 2026-12-28 운영자 검사: 「완전」 쌍 빼(젊은 말투), 5 좋아, 글 비교 쌍 바꿔 → 「그만」 쌍(같은 날 「켜」) */
    { book: '알람이 울리지 않는 바람에 늦잠을 잤어요.', say: '알람이 안 울리는 바람에요…', note: '변명할 때는 뒤를 흐리고 「-는 바람에요」로 끝내기도 해요.', en: 'As an excuse, people often trail off with -는 바람에요.', ok: true },
    { book: '발이 미끄러지는 바람에 넘어졌어요.', say: '발이 미끄러지는 바람에 그만 넘어졌어요.', note: '「그만」을 붙이면 「나도 모르게, 어쩔 수 없이」 그렇게 됐다는 느낌이 살아나요.', en: 'Adding 그만 gives the feeling that it happened before you could help it.', ok: true },
  ],
};
