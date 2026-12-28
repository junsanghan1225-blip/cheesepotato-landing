/* 목록 쪽의 화면 말을 두 말로(운영자 2026-12-28 「페이지마다 통일성 · 언어부터 다 손보고」).
   만든 HTML 의 글 마디를 훑어 docs/i18n/pages-en.json(한국어 → 영어)에 있는 말이면 T(한, 영) 로 바꾼다 — 고른 말만 보인다(site-hd.js).
   배우는 내용(낱말 · 문법 이름 · 문항 제목)은 사전에 없으니 그대로 한국어로 남는다.
   「한국어 · English」 한 마디, 「한국어 <small>English</small>」 도 둘로 가른다. */
import fs from 'node:fs';
import { T } from './site-header.mjs';
const D = JSON.parse(fs.readFileSync(new URL('../../docs/i18n/pages-en.json', import.meta.url), 'utf8'));
export const words = D.words;   // 만드는 도구가 자료에서 아는 짝(갈래 이름 · 책 이름)을 더 넣는다
const PAT = D.patterns.map(([re, en]) => [new RegExp(`^${re}$`), en]);
const HAN = /[가-힣]/, NOT_EN = /^(TOPIK|EPS|PDF|CSV|AI|A4|Pro|Word|QR|Q5|RSS|Anki)\b/;
export const en = (ko) => D.words[ko] ?? PAT.reduce((r, [re, to]) => r ?? (re.test(ko) ? ko.replace(re, to).replace(/\{([^}]*)\}/g, (_, k) => D.words[k] ?? k) : null), null);
const node = (raw, pair) => {
  const [, a, t, z] = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!HAN.test(t)) return raw;
  const e = en(t.replace(/\s+/g, ' ')); if (e != null) return a + T(t, e) + z;
  if (!pair) return raw;
  const m = t.match(/^(.*[가-힣][^·]*?) (?:·|—) ([A-Z][^가-힣]{2,})$/s);
  return m && !NOT_EN.test(m[2]) ? a + T(m[1], m[2]) + z : raw;
};
const SKIP = /^(script|style|svg|textarea|title|option)$/, VOID = /^(br|img|input|hr|meta|link|path|circle|rect|source|wbr|col)$/;
/* detail = 낱말 · 문법 · 문항 한 쪽: 제목 · 단추 · 곁칸 안이나 여러 낱말로 된 글만 바꾼다(표제어 「말」이 Language 가 되지 않게). 짝 가르기도 안 한다 — 낱말 뜻은 두 말이 함께 보여야 한다 */
const LAB = /^(h2|h3|h4|summary|button|th|aside)$/;
export function bi(html, detail = false) {
  if (!detail) html = html.replace(/>([^<>]*[가-힣][^<>]*?)\s*<small([^>]*)>\s*([^<가-힣]*[A-Za-z]{2}[^<가-힣]*?)\s*<\/small>/g, (all, k, at, e) => (NOT_EN.test(e) || /class="l-/.test(at) ? all : `>${T(k.trim(), e)}`));
  else html = html.replace(/>([^<>]*[가-힣][^<>]*?)\s*<small([^>]*)>\s*([^<가-힣]*[A-Za-z]{2}[^<가-힣]*?)\s*<\/small>/g, (all, k, at, e) => (en(k.trim()) == null || /class="l-/.test(at) ? all : `>${T(k.trim(), e)}`));
  const st = []; let skip = 0, lab = 0, ar = 0;
  return html.replace(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g, (x) => {
    if (x.startsWith('<!--')) return x;
    if (x[0] !== '<') return skip || (ar && !/[←→]/.test(x)) || (detail === 'word' && !lab && !/\S\s+\S/.test(x.trim())) ? x : node(x, !detail);
    const n = (x.match(/^<\/?([a-z0-9-]+)/i) || [])[1]?.toLowerCase(); if (!n || VOID.test(n) || x.endsWith('/>')) {
      return skip ? x : x.replace(/ (placeholder)="([^"]*[가-힣][^"]*)"/, (y, k, v) => (en(v) ? `${y} data-ph-en="${en(v)}"` : y)); }
    if (x[1] === '/') { while (st.length) { const s = st.pop(); if (s.k) skip--; if (s.l) lab--; if (s.a) ar--; if (s.n === n) break; } return x; }
    const k = SKIP.test(n) || /class="l-(ko|en)"/.test(x) || /translate="no"/.test(x), l = LAB.test(n), a = /^<a [^>]*href="\/(dictionary|sentence|korean-word-for)\/[^"]+"/.test(x); st.push({ n, k, l, a }); if (a) ar++; if (k) skip++; if (l) lab++;
    return x;
  });
}
/* 아직 짝이 없는 한국어 마디(검사 · 사전 채우기용) */
export const left = (html, detail) => { const out = []; bi(html, detail).replace(/<(script|style|svg)[\s\S]*?<\/\1>|<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>|<span class="l-(ko|en)">[\s\S]*?<\/span>/g, '<i>').replace(/>([^<]*[가-힣][^<]*)</g, (_, t) => out.push(t.trim().replace(/\s+/g, ' '))); return out; };
