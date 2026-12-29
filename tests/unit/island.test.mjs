import test from 'node:test';
import assert from 'node:assert/strict';
import { canFloat, floatOf, plantsOn, onTheWay, ripeOn, pickPiece, piecesFrom } from '../../js/core/island.js';
import { normalize, blankIsland } from '../../js/core/migrate.js';
import { PLANTS, PLANT_OF_SKY, NATIVES } from '../../js/data/island.js';

const over = (extra = {}) => ({ state: 'over', seed: 7, taste: 'nutty', dough: { sky: 'rain' }, scents: [{ tag: 'butter', from: '흰 지붕 빵집', at: 3 }], ...extra });

test('너무 부푼 반죽이만, 한 번만 띄워 보내요', () => {
  assert.equal(canFloat(over()), true);
  assert.equal(canFloat(over({ floated: true })), false);
  for (const state of ['ready', 'rising']) assert.equal(canFloat(over({ state })), false);
  assert.equal(canFloat(null), false);
});

test('띄운 날은 오는 중, 다음 날 식물이 되어 조각이 열려요', () => {
  const is = blankIsland(); is.drift.push(floatOf(over(), '2026-12-31'));
  assert.equal(onTheWay(is, '2026-12-31').length, 1);
  assert.ok(!plantsOn(is, {}, '2026-12-31').some(p => p.dough));
  assert.equal(onTheWay(is, '2027-01-01').length, 0);
  const p = plantsOn(is, {}, '2027-01-01').find(x => x.dough);
  assert.equal(p.kind, 'drop'); assert.equal(p.ripe, true); assert.equal(p.dough.taste, 'nutty');
});

test('추억 빵조각은 식물마다 하나만 받아요. 식물과 조각은 그대로 남아요', () => {
  const is = blankIsland(), day = '2026-12-31'; is.drift.push(floatOf(over(), '2026-12-30'));
  const id = is.drift[0].id;
  assert.equal(ripeOn(is, {}, day), 2);   // 둥실나무 + 떠내려온 반죽이
  assert.equal(pickPiece(is, {}, id, day), true); assert.equal(pickPiece(is, {}, id, day), false);
  assert.equal(pickPiece(is, {}, 'first', day), true); assert.equal(pickPiece(is, {}, 'first', '2027-01-05'), false);
  assert.equal(pickPiece(is, {}, NATIVES[0], day), false); assert.equal(pickPiece(is, {}, '없는 것', day), false);
  assert.equal(ripeOn(is, {}, '2027-01-05'), 0);
  assert.deepEqual(piecesFrom(is, {}, day).map(p => p.id), ['first', id]);
  assert.equal(plantsOn(is, {}, '2027-06-01').find(p => p.id === id).bears, true);
});

test('문 닫은 가게는 등불꽃이 되고, 추억 빵조각이 하나 열려요', () => {
  const is = blankIsland(), day = '2026-12-29', closed = { cafe: { date: '2026-12-01', note: '창가 자리' }, bakery: { date: day, note: '' } };
  assert.equal(ripeOn(is, closed, day), 3);
  assert.equal(pickPiece(is, closed, 'shop:cafe', day), true); assert.equal(pickPiece(is, closed, 'shop:cafe', day), false);
  assert.deepEqual(closed.cafe, { date: '2026-12-01', note: '창가 자리', got: day });
  assert.deepEqual(piecesFrom(is, closed, day).map(p => p.shop), ['cafe']);
  const p = plantsOn(is, closed, day).find(x => x.shop === 'cafe');
  assert.equal(p.kind, 'lamp'); assert.equal(p.bears, true); assert.equal(p.ripe, false);
});

test('하늘마다 다른 식물이고, 원래 살던 식물에만 조각이 없어요', () => {
  assert.equal(new Set(Object.values(PLANT_OF_SKY)).size, 4);
  for (const k of [...Object.values(PLANT_OF_SKY), 'first', 'lamp']) assert.ok(PLANTS[k].bread);
  for (const p of plantsOn(blankIsland(), {}, '2026-12-02')) assert.equal(p.bears, !NATIVES.includes(p.kind));
  const is = blankIsland(); is.drift.push(floatOf(over({ dough: { sky: '모르는 하늘' } }), '2026-12-01'));
  assert.equal(plantsOn(is, {}, '2026-12-02').find(p => p.dough).kind, 'puff');
});

test('예전 기록에는 빈 섬이 생기고, 문 닫은 가게와 그리워요는 그대로예요', () => {
  const s = normalize({ v: 3, closed: { cafe: { date: '2026-11-01', note: '창가 자리' } }, missed: { g1: true } });
  assert.deepEqual(s.island, blankIsland()); assert.equal(s.closed.cafe.note, '창가 자리'); assert.equal(s.missed.g1, true);
  const bad = normalize({ v: 3, island: { first: '2026-12-01', drift: [null, { id: 'a' }, { id: 'b', day: '2026-12-01' }] } });
  assert.equal(bad.island.first, '2026-12-01'); assert.equal(bad.island.drift.length, 1); assert.deepEqual(bad.island.drift[0].scents, []);
});
