import test from 'node:test';
import assert from 'node:assert/strict';
import { walkMemory, shopMemory, dateIn } from '../../js/core/memory.js';
import { floatOf, breadOf } from '../../js/core/island.js';
import { ZONE_SCENT, SCENT_OF_KIND } from '../../js/data/flavors.js';
import { FIRST_MEMORY } from '../../js/data/island.js';

const B = { tag: 'butter', from: '흰 지붕 빵집' }, C = { tag: 'coffee', from: '창가 카페' }, R = { tag: 'water', from: '개천' }, P = { tag: 'grass', from: '공원' };
const bread = (extra = {}) => ({ day: '2026-12-29', dough: { name: '춥고 습하고 흐린 반죽', sky: 'cloudy' }, minutes: 85, scents: [B, R], seed: 7, state: 'over', ...extra });
const memo = (b, today = '2026-12-31') => walkMemory(floatOf(b, b.day), b, today);

test('띄워 보낸 반죽이의 추억: 그날 걸은 시간과 들른 곳이 그대로 담겨요', () => {
  assert.deepEqual(memo(bread()), { name: '12월 29일', lines: [
    '가까이 대니 물가 향이 나요.', '춥고 습하고 흐린 반죽이와 85분을 걸었어요.', '흰 지붕 빵집에 들르고, 개천을 지나왔어요.',
    '너무 부풀어 버렸지만,', '함께 걸은 길은 이 조각에 남았어요.'] });
  assert.ok(memo(bread({ scents: [B, C, B] })).lines.includes('흰 지붕 빵집, 창가 카페에 들렀어요.'));
  assert.ok(memo(bread({ scents: [P, R] })).lines.includes('공원과 개천을 지나왔어요.'));
});

test('아무 데도 들르지 않은 날에는 향 이야기를 하지 않아요', () => {
  const { lines } = memo(bread({ scents: [] }));
  assert.equal(lines.length, 4); assert.ok(lines.includes('어디에도 들르지 않고 걷기만 했어요.')); assert.ok(!/향이/.test(lines.join()));
});

test('늦게 띄워도 걸은 날의 추억이고, 빵 기록을 못 찾으면 아는 것만 말해요', () => {
  const b = bread(), d = floatOf(b, '2026-12-30');
  assert.equal(breadOf(d, [bread({ seed: 8 }), b]), b);
  assert.equal(walkMemory(d, b, '2026-12-31').name, '12월 29일');
  assert.equal(breadOf(d, []), null);
  const lost = walkMemory(d, null, '2026-12-31'); assert.equal(lost.name, '12월 30일'); assert.ok(!/분을|undefined/.test(lost.lines.join()));
});

test('해가 바뀌면 지난해 추억에는 해도 붙어요', () => {
  assert.equal(dateIn('2026-12-29', '2026-12-31'), '12월 29일'); assert.equal(dateIn('2026-12-29', '2027-01-01'), '2026년 12월 29일');
  assert.equal(memo(bread(), '2027-01-02').name, '2026년 12월 29일');
});

const cafe = { n: '창가 카페', kindId: 'cafe' }, today = '2027-01-03';
const shop = (record, o = {}) => shopMemory({ shop: cafe, record: { visits: 0, days: [], lastVisit: '', ...record }, closed: { date: '2027-01-02', note: '' }, breads: [], today, ...o }).lines;

test('문 닫은 가게의 추억: 다닌 날과 이 집 향이 밴 빵이 담겨요', () => {
  const record = { visits: 3, days: ['2026-09-30', '2026-11-02', '2026-12-20'], lastVisit: '2026-12-20' };
  assert.deepEqual(shop(record, { breads: [bread({ scents: [C, B, C] }), bread({ scents: [B] })] }), [
    '가까이 대니 커피 향이 나요.', '2026년 9월 30일부터 12월 20일까지 3번 들른 곳이에요.', '이 집 커피 향이 밴 빵을 1개 구웠어요.', '1월 2일에 문 닫은 걸 알았어요.']);
  assert.ok(shop({ visits: 2, days: ['2026-12-20', '2027-01-01'] }).includes('2026년 12월 20일부터 2027년 1월 1일까지 2번 들른 곳이에요.'));
});

test('기록이 모자라면 모르는 것은 말하지 않아요', () => {
  assert.ok(shop({ visits: 1, days: ['2027-01-01'] }).includes('1월 1일에 한 번 들른 곳이에요.'));
  assert.ok(shop({ visits: 12, days: ['2026-12-20'], lastVisit: '2026-12-20' }).includes('모두 12번 들른 곳이에요. 마지막은 2026년 12월 20일이었어요.'));   // 처음 간 날은 몰라요
  assert.ok(shop({}).includes('한 번도 들르지 못한 곳이에요.'));
  assert.ok(!/undefined|NaN/.test(shop({ visits: 4, lastVisit: '2026-12-20' }, { closed: { note: '' } }).join()));
});

test('지나온 곳 이름은 모두 받침으로 끝나고, 모든 업종에 향이 있어요 (문장이 어색해지지 않게)', () => {
  for (const { from } of Object.values(ZONE_SCENT)) assert.ok((from.charCodeAt(from.length - 1) - 0xAC00) % 28 > 0, from);
  for (const kindId of ['bakery', 'kimbap', 'ramen', 'cafe']) assert.ok(SCENT_OF_KIND[kindId]);
  assert.ok(FIRST_MEMORY.name && FIRST_MEMORY.lines.length);
});
