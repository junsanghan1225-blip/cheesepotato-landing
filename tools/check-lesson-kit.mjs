#!/usr/bin/env node
/* CI 검사 — docs/lesson-kit/*.json 모양(문항 수 · 정답 번호 · 예문 원본 번호) + /lesson-kit/ 쪽이 자료와 같은지 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [path.join(ROOT, 'tools/build-lesson-kit.mjs'), '--check'], { stdio: 'inherit' });
