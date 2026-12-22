/* 문법 짚을 점 검사 — docs/grammar-points.json 모양 · grammar-points.js 가 원본과 같은지. 고치려면 node tools/build-grammar-points.mjs */
process.argv.push('--check');
await import('./build-grammar-points.mjs');
