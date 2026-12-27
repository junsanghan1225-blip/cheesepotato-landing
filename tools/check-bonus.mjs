#!/usr/bin/env node
/* docs/bonus/*.json 검사 — 단원이 책 틀에 있는지 · 개수 · 보기 번호 · 풀이 · 책 안 문장과 겹침 · 줄표. */
import { spawnSync } from 'node:child_process';
import { bonusFiles, validateBonus } from './bonus-data.mjs';
let bad = 0, units = 0;
for (const f of bonusFiles()) { const e = validateBonus(f); e.forEach((m) => console.error('✗', m)); bad += e.length; }
/* 구매자 · 선물 코드(Pro 를 여는 열쇠)가 공개 저장소에 들어오면 막는다 — CP-XX-XXXXXX 같은 보기는 괜찮다. 코드 자체는 찍지 않는다. */
const g = spawnSync('git', ['grep', '-hoIE', 'CP-[A-Z]{2}-[A-Z0-9]{6}\\b'], { encoding: 'utf8', maxBuffer: 1e8 });
if (g.status > 1 || g.error) { console.error('✗ 코드 검사를 못 돌렸다', g.stderr || g.error); bad++; }
const leak = new Set((g.stdout || '').split('\n').filter((c) => c && !c.endsWith('-XXXXXX')));
if (leak.size) { console.error(`✗ 저장소에 진짜 책 코드가 ${leak.size}개 있다 — git grep -nE "CP-[A-Z]{2}-[A-Z0-9]{6}"`); bad++; }
console.log(bad ? `보너스 자료 오류 ${bad}` : `보너스 자료 OK (${bonusFiles().length}권)`);
process.exit(bad ? 1 : 0);
