// 한 판과 굽기
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRun, proofOf, stateOf, runState, addDistance, addScent, addPathPoint, isStale, normalizePath, minutesOf } from '../../js/core/run.js';
import { bake, scoreOf, tierOf } from '../../js/core/bake.js';
import { doughOf, nameOf } from '../../js/core/weather.js';
import { SUITS, SCENTS, ZONE_SCENT } from '../../js/data/flavors.js';
import { RUN } from '../../js/data/run-rules.js';

const T0 = Date.UTC(2026, 11, 21, 9);
const DAY = '2026-12-21';
// 날씨 세 축으로 반죽 만들기
const doughFor = (temp, hum, sky) => {
  const t = { cold: 2, cool: 18, hot: 29 }[temp], rh = { dry: 30, normal: 60, humid: 85 }[hum];
  const code = { clear: 0, cloudy: 3, rain: 61, snow: 71 }[sky];
  return doughOf({ temp: t, hum: rh, feelsMax: t, feelsMin: t, skyHours: { [sky]: 15 }, pm10: null, pm25: null });
};
const wallRun = (dough) => createRun({ day: DAY, at: T0, clock: 'wall', dough });

test('벽시계 판: 걸은 시간만큼 부풀어요', () => {
  const r = wallRun(doughFor('cool', 'normal', 'clear'));   // 18℃
  const sweet = r.dough.traits.sweetMin;
  assert.equal(minutesOf(r, T0 + 10 * 6e4), 10);
  assert.equal(runState(r, T0), 'rising');
  assert.equal(runState(r, T0 + sweet * 6e4), 'ready');
  assert.equal(runState(r, T0 + sweet * 2 * 6e4), 'over');
  assert.ok(Math.abs(proofOf(r, T0 + sweet * 6e4) - 1) < 1e-9);
});

test('데모 판: 걸은 거리로 세요', () => {
  const r = createRun({ day: DAY, at: T0, clock: 'distance', dough: doughFor('cool', 'normal', 'clear') });
  addDistance(r, 400);
  assert.equal(minutesOf(r, T0 + 99e6), 400 * RUN.demoMinPerUnit);
});

test('딱 좋은 구간: 습하면 좁아요', () => {
  assert.equal(stateOf(0.8, 0.25), 'ready');
  assert.equal(stateOf(0.8, 0.15), 'rising');
  assert.equal(stateOf(1.2, 0.15), 'over');
});

test('향은 같은 곳에서 한 번만, 습하면 더 진하게 묻어요', () => {
  const r = wallRun(doughFor('cool', 'humid', 'cloudy'));
  assert.equal(addScent(r, 'butter', '흰 지붕 빵집', 3), true);
  assert.equal(addScent(r, 'butter', '흰 지붕 빵집', 5), false);
  assert.equal(addScent(r, 'butter', '다른 빵집', 5), true);
  assert.equal(r.scents.length, 2);
  assert.ok(r.scents[0].amt > 1);
});

test('걸은 길: 가까운 점은 버리고, 많아지면 줄여요', () => {
  const r = wallRun(doughFor('cool', 'normal', 'clear'));
  assert.equal(addPathPoint(r, 3, 3), false);
  for (let i = 1; i <= 200; i++) addPathPoint(r, i * 20, Math.sin(i) * 50);
  assert.ok(r.path.length <= RUN.pathMax, String(r.path.length));
  assert.ok(r.path.length >= RUN.pathMax / 2);
  const n = normalizePath(r.path);
  for (const [x, y] of n) assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1);
  assert.deepEqual(normalizePath([[0, 0]]), []);
});

test('오래된 판은 다음에 열 때 구워요', () => {
  const r = wallRun(doughFor('cool', 'normal', 'clear'));
  assert.equal(isStale(r, T0 + 2 * 36e5, DAY), false);
  assert.equal(isStale(r, T0 + 13 * 36e5, DAY), true);
  const d = createRun({ day: DAY, at: T0, clock: 'distance', dough: r.dough });
  assert.equal(isStale(d, T0 + 36e5, '2026-12-22'), true);
});

// 어떤 날씨든 할 수 있는 가장 좋은 산책
function bestScore(dough) {
  let best = 0;
  const tags = Object.keys(SCENTS);
  for (let mask = 0; mask < 1 << tags.length; mask++) {
    const r = wallRun(dough);
    tags.forEach((t, i) => { if (mask & (1 << i)) addScent(r, t, '어딘가 ' + t, 1); });
    best = Math.max(best, scoreOf({ run: r, minutes: dough.traits.sweetMin, recent: [] }).score);
  }
  return best;
}
const ALL = [];
for (const temp of ['cold', 'cool', 'hot']) for (const hum of ['dry', 'normal', 'humid']) for (const sky of ['clear', 'cloudy', 'rain', 'snow']) ALL.push([temp, hum, sky]);

test('날씨는 최고 점수를 바꾸지 않아요 (모든 날씨에서 인생 빵이 가능)', () => {
  for (const w of ALL) assert.equal(bestScore(doughFor(...w)), 100, w.join(' '));
});

test('같은 판이면 같은 빵, 길이 다르면 다른 빵', () => {
  const make = (extra) => {
    const r = wallRun(doughFor('cold', 'humid', 'cloudy'));
    addScent(r, 'butter', '흰 지붕 빵집', 5); addScent(r, 'grass', '공원', 20);
    addPathPoint(r, 100, 0); addPathPoint(r, 100, 100 + extra);
    return bake({ run: r, minutes: 40, recent: [] });
  };
  assert.deepEqual(make(0), make(0));
  assert.notEqual(make(0).seed, make(30).seed);
});

test('기획안의 예처럼 맛 노트가 나와요', () => {
  const r = wallRun(doughFor('cold', 'humid', 'rain'));
  addScent(r, 'butter', '단골 빵집', 5);
  const b = bake({ run: r, minutes: r.dough.traits.sweetMin, recent: [] });
  assert.equal(b.note, '첫맛은 비 갠 골목처럼 서늘하고, 속은 쫀득해요. 껍질은 촉촉해요. 끝에 단골 빵집의 버터 향이 은은하게 남아요.');
});

test('모든 날씨·향·부풂에서 맛 노트에 제빵 용어가 없어요', () => {
  const JARGON = /수화|크럼|기공|발효 온도|오버프루프|글루텐|undefined|null|NaN/;
  const tags = [...Object.keys(SCENTS)];
  for (const w of ALL) for (const min of [3, 30, 120]) for (const tag of [null, ...tags]) {
    const r = wallRun(doughFor(...w));
    if (tag) addScent(r, tag, ZONE_SCENT.park.tag === tag ? '공원' : '골목 가게', 1);
    const b = bake({ run: r, minutes: min, recent: [] });
    for (const text of [b.note, b.why, b.tier]) assert.ok(text && !JARGON.test(text), `${w} ${min} ${tag}: ${text}`);
  }
});

test('단계와 빵 노래', () => {
  assert.equal(tierOf(100), '인생 빵'); assert.equal(tierOf(75), '아주 잘 구워졌어요');
  assert.equal(tierOf(50), '잘 구워졌어요'); assert.equal(tierOf(10), '아쉬워요');
  const r = wallRun(doughFor('cool', 'normal', 'clear'));
  assert.equal(bake({ run: r, minutes: 1, recent: [] }).sings, false);
});

test('요즘 빵에 없던 향이면 더 맛있어요', () => {
  const r = wallRun(doughFor('cool', 'normal', 'clear')); addScent(r, 'grass', '공원', 1);
  const fresh = scoreOf({ run: r, minutes: 30, recent: [] }).p.novelty;
  const stale = scoreOf({ run: r, minutes: 30, recent: [{ scents: [{ tag: 'grass' }] }] }).p.novelty;
  assert.ok(fresh > stale);
});

test('왜 이렇게 구워졌을까: 가장 많이 놓친 것', () => {
  const d = doughFor('cool', 'humid', 'clear');
  const r = wallRun(d); addScent(r, 'grass', '공원', 1); addScent(r, 'coffee', '카페', 2);
  assert.match(bake({ run: r, minutes: d.traits.sweetMin * 0.3, recent: [] }).why, /일찍/);
  assert.match(bake({ run: r, minutes: d.traits.sweetMin * 3, recent: [] }).why, /오래/);
  assert.match(bake({ run: r, minutes: d.traits.sweetMin, recent: [] }).why, /습해서/);
  assert.ok(SUITS.cool.includes('grass'));
});
