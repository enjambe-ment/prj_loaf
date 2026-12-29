// 반죽이 산책 · 한 판 (순수 함수: 화면·저장을 몰라요)
//
// 한 판 = 집을 나서서 돌아올 때까지. 반죽이는 걸은 시간만큼 부풀어요.
// - clock 'wall'    : 실제 지도. 벽시계로 세요 (화면이 꺼져 위치를 못 받아도 시간은 흘러요)
// - clock 'distance': 데모 지도. 걸은 거리로 세요 (RUN.demoMinPerUnit)
// 걸은 길은 시작점에서 얼마나 떨어졌는지만 남겨요. 실제 좌표는 남기지 않아요.
import { RUN } from '../data/run-rules.js';

// taste: 오늘 떼어 온 발효종의 바탕 맛 (data/jars.js)
export function createRun({ day, at, clock, dough, where = '', jarId = 'jar1', taste = 'mild', vigor = 1 }) {
  return { day, startedAt: at, clock, dough, where, jarId, taste, vigor, walkedMin: 0, scents: [], path: [[0, 0]], notified: '' };
}

export const minutesOf = (run, nowMs) => run.clock === 'wall' ? Math.max(0, (nowMs - run.startedAt) / 6e4) : run.walkedMin;
// 부풂: 1 = 딱 좋은 때
export const proofOf = (run, nowMs) => minutesOf(run, nowMs) / run.dough.traits.sweetMin;
export function stateOf(proof, window) {
  if (proof < 1 - window) return 'rising';
  if (proof > 1 + window) return 'over';
  return 'ready';
}
export const runState = (run, nowMs) => stateOf(proofOf(run, nowMs), run.dough.traits.window);

// 데모 지도: 걸은 거리 더하기
export function addDistance(run, units) { run.walkedMin += units * RUN.demoMinPerUnit; return run; }

// 향 묻히기. 같은 곳의 같은 향은 한 판에 한 번만. 새로 묻었으면 true
export function addScent(run, tag, from, atMin) {
  if (run.scents.some(s => s.tag === tag && s.from === from)) return false;
  run.scents.push({ tag, from, at: Math.round(atMin), amt: run.dough.traits.pickup });
  return true;
}

// 걸은 길 점 하나 (시작점 기준 상대 좌표). 너무 가까우면 버리고, 너무 많으면 하나 걸러 하나씩 줄여요
export function addPathPoint(run, dx, dy, step = RUN.pathStep) {
  const last = run.path[run.path.length - 1];
  const minStep = step * 2 ** (run.pathHalvings || 0);
  if (Math.hypot(dx - last[0], dy - last[1]) < minStep) return false;
  run.path.push([Math.round(dx), Math.round(dy)]);
  if (run.path.length > RUN.pathMax) {
    run.path = run.path.filter((p, i) => i % 2 === 0 || i === run.path.length - 1);
    run.pathHalvings = (run.pathHalvings || 0) + 1;
  }
  return true;
}

// 오래 내버려 둔 판(창을 닫고 잊은 경우)은 다음에 열 때 바로 구워요
export const isStale = (run, nowMs, todayKey) => nowMs - run.startedAt > RUN.autoFinishH * 36e5 || (run.clock === 'distance' && run.day !== todayKey);

// 걸은 길을 0~1 칸에 맞춰요 (빵 단면 무늬용). 가로세로 비율은 지켜요
export function normalizePath(path) {
  if (!path || path.length < 2) return [];
  const xs = path.map(p => p[0]), ys = path.map(p => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const span = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY) || 1;
  const offX = (1 - (Math.max(...xs) - minX) / span) / 2, offY = (1 - (Math.max(...ys) - minY) / span) / 2;
  return path.map(([x, y]) => [+((x - minX) / span + offX).toFixed(3), +((y - minY) / span + offY).toFixed(3)]);
}
