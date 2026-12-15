#!/usr/bin/env node
/* CI 검사 — docs/tests/*.json 모양(보기 안에 정답 · 정답 번호 · 문항 수 · 빈칸 표시 · O/X 고친 문장) + /tests/ 쪽이 자료와 같은지 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [path.join(ROOT, 'tools/build-tests.mjs'), '--check'], { stdio: 'inherit' });
