// 픽셀 아이콘 세트 — 운영자 2026-12-10 「C 스타일 128px · 통일성 강조」. assets/pixel/ref/ 의 네 장을 스타일 기준으로 PixelLab generate-with-style-v2 가 4장씩 뽑는다(키는 환경의 네트워크 비밀 값 · 코드에 없음).
// NODE_USE_ENV_PROXY=1 node tools/pixellab-icons.mjs assets/pixel/ref <출력 폴더> [한 개만]  →  고른 것을 assets/pixel/<이름>.png 로 옮긴다
import fs from 'node:fs';
const [ref, out, only] = process.argv.slice(2);
const API = 'https://api.pixellab.ai/v2', H = { 'Content-Type': 'application/json', Authorization: 'Bearer x' };
const st = ['words', 'topik', 'writing', 'listen'].map((k) => ({ image: { type: 'base64', base64: fs.readFileSync(`${ref}/${k}.png`).toString('base64'), format: 'png' }, width: 128, height: 128 }));
const SET = {
  words: 'an open notebook with a red bookmark', grammar: 'two interlocking puzzle pieces, red and yellow', topik: 'an exam answer sheet with red check marks and a pencil',
  writing: 'a yellow pencil writing on lined paper', listening: 'a pair of black headphones with red ear cups', reading: 'an open book with a magnifying glass',
  speaking: 'a retro microphone', worksheet: 'a printed worksheet page with check boxes and a paper clip', book: 'a stack of three closed books',
  dictionary: 'a thick closed dictionary book with a magnifying glass', path: 'a folded treasure map with a dotted path', leveltest: 'an archery target with an arrow in the center',
  review: 'a flashcard with two circular arrows', stats: 'a small bar chart board', class: 'a small school building', video: 'a film clapperboard',
  qa: 'a speech bubble with a question mark', story: 'a spool of red thread', translate: 'a globe with a speech bubble', tip: 'a glowing light bulb',
  note: 'a red push pin', lock: 'a golden padlock', speaker: 'a speaker with sound waves', cheese: 'a wedge of yellow cheese with holes, no face', potato: 'a golden potato, no face',
};
const STYLE = 'clean crisp pixel art item icon, bold black outline, warm saturated colors, sharp pixels, no noise, no text, no letters, no words';
async function one(k) {
  const r = await fetch(`${API}/generate-with-style-v2`, { method: 'POST', headers: H, body: JSON.stringify({ style_images: st, description: `${SET[k]}, centered single object, no text`, style_description: STYLE, no_background: true, seed: 5 }) });
  if (!r.ok) return console.log('fail', k, r.status, (await r.text()).slice(0, 200));
  const { background_job_id: id, job_id } = await r.json(); const jid = id || job_id;
  for (let t = 0; t < 90; t++) {
    await new Promise((s) => setTimeout(s, 4000));
    const j = await (await fetch(`${API}/background-jobs/${jid}`, { headers: H })).json();
    if (j.status === 'completed' || j.status === 'succeeded') {
      const imgs = j.last_response?.images || j.result?.images || j.images || [];
      imgs.forEach((im, i) => fs.writeFileSync(`${out}/${k}-${i + 1}.png`, Buffer.from(String(im.base64 || im).replace(/^data:image\/png;base64,/, ''), 'base64')));
      return console.log('ok', k, imgs.length);
    }
    if (j.status === 'failed') return console.log('failed', k, JSON.stringify(j).slice(0, 300));
    if (t === 0 && only) console.log(JSON.stringify(j).slice(0, 400));
  }
  console.log('timeout', k);
}
const keys = only ? [only] : Object.keys(SET);
for (let i = 0; i < keys.length; i += 4) await Promise.all(keys.slice(i, i + 4).map(one));
