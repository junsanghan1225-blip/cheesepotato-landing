// 책 PDF 는 글꼴을 local('Pretendard Variable') 로 부른다 — 컴퓨터에 그 글꼴이 없으면 브라우저가 아무 글꼴(중국어 고딕 · 영어 명조)로
// 조용히 바꿔 찍어 「글자 폰트가 이상하다」가 된다(운영자 2026-12-17 「멈추게 고쳐」). 그래서 만들기 전에 없으면 멈춘다.
import { execFileSync } from 'node:child_process';

export function needFont(name = 'Pretendard Variable') {
  if (process.env.SKIP_FONT_CHECK === '1') return;   // 글꼴 없이 화면 확인만 할 때
  let list = '';
  try { list = execFileSync('fc-list', [':', 'family'], { encoding: 'utf8' }); } catch (e) { list = ''; }
  if (list.split('\n').some((l) => l.split(',').some((f) => f.trim() === name))) return;
  console.error(`\n멈춤 — 글꼴 「${name}」가 이 컴퓨터에 없습니다. 이대로 만들면 다른 글꼴로 바뀌어 찍힙니다.
설치(한 번만):
  d=$(mktemp -d) && (cd "$d" && npm pack pretendard@1.3.9 --silent && tar xzf pretendard-1.3.9.tgz) \\
    && mkdir -p ~/.fonts && cp "$d"/package/dist/public/variable/PretendardVariable.ttf ~/.fonts/ && fc-cache -f
확인: fc-list | grep -i pretendard\n`);
  process.exit(1);
}
