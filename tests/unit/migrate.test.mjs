// 기록 옮기기: 예전 기록이 하나도 사라지지 않고 v3 모양이 되는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, fresh, VERSION } from '../../js/core/migrate.js';

// 실제 v2 기록과 같은 모양 (데모 가게 + 실제 가게 + 문 닫음 + 찜 + 등급 고침)
const V2 = {
  shops: {
    bakery: { visits: 6, inv: { flour: 3, butter: 1 }, made: { croissant: 2 }, found: ['flour', 'sugar', 'butter', 'note'], lastVisit: '2026-12-20', lastTalk: '2026-12-20', days: ['2026-11-01', '2026-11-15', '2026-12-20'] },
    k123: { visits: 2, inv: { bean: 1 }, made: {}, found: ['bean'], lastVisit: '2026-12-01', lastTalk: '', days: ['2026-11-30', '2026-12-01'] }
  },
  cur: 'k123', dayOffset: 2, x: 150, y: 300, mode: 'real',
  places: { k123: { n: '창가 커피', kind: 'cafe', lat: 37.59, lng: 127.06, cat: '음식점 > 카페' } },
  closed: { kimbap: { date: '2026-12-10', note: '계란말이' } },
  missed: { g1: true }, wish: { k999: true }, gradeFix: { k123: 'branch' }
};

test('v2 기록의 모든 값이 그대로 남아요', () => {
  const s = normalize(V2);
  for (const k of Object.keys(V2)) assert.deepEqual(s[k], V2[k], k);
});

test('v3 새 칸이 생겨요', () => {
  const s = normalize(V2);
  assert.equal(s.v, VERSION);
  assert.equal(s.hourOffset, 0);
  assert.equal(s.jars.length, 1);
  assert.equal(s.jars[0].mass, 1);
  assert.deepEqual(s.pantry, {});
  assert.equal(s.run, null);
  assert.deepEqual(s.breads, []);
  assert.deepEqual(s.legacy, {});
});

test('입력을 바꾸지 않아요', () => {
  const before = JSON.stringify(V2);
  normalize(V2);
  assert.equal(JSON.stringify(V2), before);
});

test('아주 예전 기록: 빈 칸을 채우고, days가 없으면 lastVisit로 만들어요', () => {
  const s = normalize({ shops: { bakery: { visits: 1, lastVisit: '2025-03-02' } } });
  assert.deepEqual(s.shops.bakery.days, ['2025-03-02']);
  assert.deepEqual(s.shops.bakery.inv, {});
  assert.deepEqual(s.closed, {});
});

test('망가진 기록도 열려요', () => {
  for (const raw of [null, 'x', [], { shops: null, jars: 'x', breads: {}, run: 5, dayOffset: 'a' }, { shops: { a: null } }]) {
    const s = normalize(raw);
    assert.equal(s.v, VERSION);
    assert.ok(Array.isArray(s.jars) && s.jars.length === 1);
    assert.ok(Array.isArray(s.breads));
    assert.equal(s.run, null);
    assert.equal(s.dayOffset, 0);
  }
  assert.deepEqual(normalize({ shops: { a: null } }).shops.a.days, []);
});

test('v3 기록은 한 번 더 넣어도 같아요', () => {
  const once = normalize(V2);
  assert.deepEqual(normalize(once), once);
  assert.deepEqual(normalize(fresh()), fresh());
});
