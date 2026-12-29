// 나눈 데이터 파일이 예전 data.js와 같은 값을 내보내는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as shops from '../../js/data/shops.js';
import * as map from '../../js/data/map.js';

test('예전 data.js가 내보내던 이름이 모두 있어요 (KEY는 store.js로 옮김)', () => {
  const OLD = ['SHOPS', 'TIERS', 'RARITY', 'shopById', 'itemOf', 'KNOWN_FRANCHISE', 'VENUE_RE', 'GENERIC_LEAF', 'gradeOf', 'GRADE', 'hashStr', 'stockFor',
    'TILE', 'GRAY', 'GONE_TILE', 'tileOf', 'shapeSvg', 'shapeColor', 'MAP_W', 'MAP_H', 'BLOCKS', 'RIVER', 'BRIDGE', 'PARK', 'HOME', 'SHOP_REACH'];
  const have = new Set([...Object.keys(shops), ...Object.keys(map)]);
  for (const n of OLD) assert.ok(have.has(n), n);
});

test('데모 가게 4곳이 동네 가게로 준비돼요', () => {
  assert.deepEqual(shops.SHOPS.map(s => s.id), ['bakery', 'kimbap', 'ramen', 'cafe']);
  for (const s of shops.SHOPS) {
    assert.equal(s.kindId, s.id);
    assert.equal(s.grade, 'local');
    assert.equal(s.special.length, 2);
    assert.ok(s.recipes.length > 0);
  }
});

test('가게 등급 판정', () => {
  assert.equal(shops.gradeOf('파리바게뜨 이문점', '음식점 > 간식 > 제과,베이커리 > 파리바게뜨'), 'franchise');
  assert.equal(shops.gradeOf('스타벅스 회기역점', '음식점 > 카페'), 'franchise');
  assert.equal(shops.gradeOf('골목 빵집', '음식점 > 간식 > 제과,베이커리'), 'local');
  assert.equal(shops.gradeOf('작은빵 회기점', '음식점 > 간식 > 제과,베이커리'), 'branch');
});

test('지도 모양', () => {
  assert.equal(map.MAP_W, 400); assert.equal(map.MAP_H, 560);
  assert.deepEqual(map.HOME, { x: 136, y: 496 });
});
