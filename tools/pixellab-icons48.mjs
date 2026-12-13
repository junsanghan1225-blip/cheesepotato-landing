// 사용: NODE_USE_ENV_PROXY=1 node tools/pixellab-icons48.mjs assets/pixel48/_palette.png <출력 폴더> [이름 …] — 씨앗 12 · 47 두 장씩, 고른 것을 assets/pixel48/<이름>.png 로
// 분위기(남색 · 크림 · 주황 · 노랑)에 맞춘 굵은 픽셀 아이콘 — 48px 로 그려 2배로 쓴다. 팔레트 고정 · 같은 설정 · 같은 씨앗
import fs from 'node:fs';
const [pal, out, ...only] = process.argv.slice(2);
const H = { 'Content-Type': 'application/json', Authorization: 'Bearer x' };
const SET = { words: 'an open book with a red bookmark', grammar: 'two puzzle pieces, orange and yellow', topik: 'an exam answer sheet with an orange header, rows of answer bubbles and a pencil', writing: 'a yellow pencil over a sheet of lined paper', listening: 'headphones with orange ear cups', reading: 'an open book with a magnifying glass', speaking: 'a retro microphone', dictionary: 'a thick closed book with a magnifying glass', worksheet: 'a paper sheet with check boxes and a paper clip', book: 'a stack of three books', path: 'a treasure map with a red dotted path', leveltest: 'an archery target with an arrow', review: 'a card with two circular arrows', stats: 'a bar chart on a small easel', class: 'a small school house', video: 'a film clapperboard', qa: 'a speech bubble with a question mark', story: 'a spool of red thread', translate: 'a globe with a speech bubble', tip: 'a glowing light bulb', note: 'a red push pin', lock: 'a golden padlock', speaker: 'a speaker with sound waves', cheese: 'a wedge of yellow cheese with holes', potato: 'a golden brown potato' };
const STY = 'retro 16-bit game item icon, chunky pixels, bold 1px black outline, flat colors with one shade, simple readable silhouette, no text';
const palB64 = fs.readFileSync(pal).toString('base64');
async function one(k, seed) {
  const body = { description: `${SET[k]}, ${STY}`, image_size: { width: 48, height: 48 }, outline: 'single color black outline', shading: 'basic shading', detail: 'low detail', no_background: true, text_guidance_scale: 9, color_image: { type: 'base64', base64: palB64, format: 'png' }, seed };
  for (let i = 0; i < 3; i++) { const r = await fetch('https://api.pixellab.ai/v2/create-image-pixflux', { method: 'POST', headers: H, body: JSON.stringify(body) });
    if (r.ok) { const j = await r.json(); fs.writeFileSync(`${out}/${k}-${seed}.png`, Buffer.from((j.image?.base64 || '').replace(/^data:image\/png;base64,/, ''), 'base64')); return; }
    console.log('retry', k, r.status, (await r.text()).slice(0, 150)); await new Promise((s) => setTimeout(s, 2500)); }
}
const keys = only.length ? only : Object.keys(SET); const jobs = []; for (const k of keys) for (const sd of [12, 47]) jobs.push([k, sd]);
for (let i = 0; i < jobs.length; i += 5) await Promise.all(jobs.slice(i, i + 5).map(([k, s]) => one(k, s)));
