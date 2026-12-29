// 주문 판정: 어느 계절에 시작해도 첫 산책에서 엄마빵을 만들 수 있는지, 못 맞추면 도움이 되는 말이 나오는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge, replyOf } from '../../js/core/order.js';
import { SHOPS } from '../../js/data/shops.js';
import { HOME, SHOP_FRONT, SHOP_REACH } from '../../js/data/map.js';
import { RUN } from '../../js/data/run-rules.js';
import { createRun, addScent, stateOf } from '../../js/core/run.js';
import { bake } from '../../js/core/bake.js';
import { doughOf } from '../../js/core/weather.js';
import { ORDER, STORY, WORDS_OF_ORDER } from '../../js/data/orders.js';

const dough = (t, rh = 60, sky = 'clear') => doughOf({ temp: t, hum: rh, feelsMax: t, feelsMin: t, skyHours: { [sky]: 15 }, pm10: null, pm25: null });
const butter = [{ tag: 'butter', from: '흰 지붕 빵집' }], sesame = [{ tag: 'sesame', from: '모퉁이 김밥' }];

test('모든 날씨에서 첫 산책에 엄마빵을 만들 수 있어요', () => {
  for (const t of [-5, 5, 18, 31]) for (const rh of [30, 60, 85]) for (const sky of ['clear', 'cloudy', 'rain', 'snow']) {
    const d = dough(t, rh, sky);
    assert.equal(judge({ temp: d.temp, dough: d, scents: butter, state: 'ready' }).result, 'hidden', `${t} ${rh} ${sky}`);
  }
});

test('데모 지도: 더운 날에도 빵집에 다녀오면 너무 부풀지 않아요', () => {
  const shop = SHOPS.find(x => x.id === 'bakery');
  assert.ok(SHOP_FRONT < SHOP_REACH);   // 가게 앞에 서면 들르기 버튼이 떠야 해요
  const oneWay = Math.hypot(shop.x - HOME.x, shop.y + SHOP_FRONT - HOME.y);   // 가게 앞에 서는 자리 (demo-map.js walkToShop)
  const minutes = (oneWay * 2 - RUN.homeR) * RUN.demoMinPerUnit;
  for (const t of [26, 30, 33]) for (const rh of [30, 60, 85]) {
    const d = dough(t, rh);
    assert.notEqual(stateOf(minutes / d.traits.sweetMin, d.traits.window), 'over', `${t}℃ ${rh}% ${minutes.toFixed(1)}분`);
  }
});

test('네 가지 결과', () => {
  const d = dough(18), j = (scents, state, temp = 'cool') => judge({ temp, dough: d, scents, state });
  assert.equal(j(butter, 'over').result, 'over');
  assert.deepEqual(j(butter, 'rising').missing, ['폭신']);
  assert.deepEqual(j([], 'ready').missing, ['고소']);
  assert.equal(j(sesame, 'ready').result, 'ok');
  assert.equal(j(butter, 'ready', 'cold').result, 'ok');
});

test('사장님 말은 놓친 것을 알려 줘요', () => {
  const d = dough(18), say = (scents, state, temp = 'cool') => replyOf(judge({ temp, dough: d, scents, state }));
  assert.match(say(butter, 'rising'), /폭신/);
  assert.match(say([], 'ready'), /고소/);
  assert.match(say(sesame, 'ready'), /버터/);
  assert.match(say(butter, 'ready', 'cold'), /날씨/);
});

test('두 조건만 맞으면 될 뻔했다고 알려 줘요', () => {
  const d = dough(18);
  assert.equal(judge({ temp: 'cool', dough: d, scents: sesame, state: 'ready' }).near, true);
  assert.equal(judge({ temp: 'cool', dough: d, scents: butter, state: 'ready' }).near, false);
  assert.equal(judge({ temp: 'cool', dough: d, scents: [], state: 'rising' }).near, false);
});

test('습한 날에도 폭신을 맞추면 맛 노트가 폭신하다고 말해요', () => {
  const d = dough(5, 85, 'rain'), run = createRun({ day: '2026-12-28', at: 0, clock: 'distance', dough: d });
  addScent(run, 'butter', '빵집', 5);
  const order = judge({ temp: 'cold', dough: d, scents: run.scents, state: 'ready' });
  const b = bake({ run, minutes: d.traits.sweetMin, order });
  assert.match(b.note, /속은 폭신해요/);
  assert.doesNotMatch(b.why, /쫀득/);
  assert.equal(b.sings, true);
});

test('너무 부푼 빵은 점수가 높아도 노래하지 않아요', () => {
  const d = dough(18, 60), run = createRun({ day: '2026-12-28', at: 0, clock: 'distance', dough: d });
  addScent(run, 'butter', '빵집', 5); addScent(run, 'grass', '공원', 6);
  const b = bake({ run, minutes: d.traits.sweetMin * 1.3 });
  assert.ok(b.score >= 50); assert.equal(b.state, 'over'); assert.equal(b.sings, false);
});

test('주문과 이야기에 빠진 글이 없어요', () => {
  for (const w of ORDER.words) assert.ok(WORDS_OF_ORDER[w].hint && WORDS_OF_ORDER[w].miss);
  for (const p of STORY.pieces) assert.ok(p.text.length >= 3 && p.next);
});
