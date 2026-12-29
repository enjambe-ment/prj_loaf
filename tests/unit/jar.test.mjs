// 발효종: 빵집에서는 꼭 받고, 다른 가게는 발효종과 상관없는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBakery, jarIdOf, jarOf, jarName, mainTaste, tasteOfShop } from '../../js/core/jar.js';
import { JAR_TASTES, LOCAL_TASTES, HOME_JAR_NAME, FRANCHISE_JAR } from '../../js/data/jars.js';
import { SHOPS, stockFor, hashStr } from '../../js/data/shops.js';
import { FEED_OF_KIND } from '../../js/data/run-rules.js';
import { normalize, fresh, blankJar } from '../../js/core/migrate.js';
import { judge, isNutty } from '../../js/core/order.js';
import { createRun, addScent } from '../../js/core/run.js';
import { bake } from '../../js/core/bake.js';
import { doughOf } from '../../js/core/weather.js';

const bakery = SHOPS.find(s => s.id === 'bakery'), others = SHOPS.filter(s => s.id !== 'bakery');
// store.js realShop()이 만드는 실제 가게와 같은 모양
const real = (id, grade, kindId = 'bakery') => ({ id, n: `빵집 ${id}`, kindId, grade, real: true });
const dough = (t = 18, rh = 60) => doughOf({ temp: t, hum: rh, feelsMax: t, feelsMin: t, skyHours: { clear: 15 }, pm10: null, pm25: null });

test('어떤 등급의 빵집이든 발효종이 하나 나와요', () => {
  for (const shop of [bakery, real('k1', 'local'), real('k2', 'branch'), real('k3', 'franchise')]) {
    assert.ok(isBakery(shop));
    const j = jarOf(shop);
    assert.equal(j.id, jarIdOf(shop));
    assert.ok(j.id && j.id !== 'jar1' && j.name.includes('발효종'), shop.id);
    assert.equal(j.mass, 1);
    assert.equal(mainTaste(j), tasteOfShop(shop));
    assert.ok(JAR_TASTES[mainTaste(j)]);
  }
});

test('김밥집·라멘집·카페는 발효종과 상관없어요', () => {
  assert.deepEqual(Object.keys(FEED_OF_KIND), ['bakery']);
  for (const s of others) {
    assert.equal(isBakery(s), false);
    for (const grade of ['local', 'branch', 'franchise']) for (let i = 0; i < 60; i++) for (const it of stockFor(s, grade, 'k' + i).items) assert.doesNotMatch(it.n, /발효종|반죽|효모/, `${s.id} ${it.n}`);
  }
  assert.equal(isBakery(null), false);
});

test('빵집 재료에도 발효종이 따로 없어요 (들르면 늘 받으니까)', () => {
  for (const i of [...bakery.baseItems, ...bakery.premium]) assert.doesNotMatch(i.n, /발효종/);
  for (const r of bakery.allRecipes) for (const k of Object.keys(r.needs)) assert.ok([...bakery.baseItems, ...bakery.premium].some(i => i.k === k), `${r.n} ${k}`);
});

test('동네 빵집은 저마다, 프랜차이즈는 어느 지점이나 같은 하나', () => {
  assert.notEqual(jarIdOf(real('k1', 'local')), jarIdOf(real('k2', 'local')));
  assert.equal(jarIdOf(real('k3', 'franchise')), jarIdOf(real('k4', 'franchise')));
  assert.equal(jarOf(real('k3', 'franchise')).name, FRANCHISE_JAR.name);
  const count = {};
  for (let i = 0; i < 900; i++) { const t = tasteOfShop(real('k' + (1000 + i), 'local')); count[t] = (count[t] || 0) + 1; assert.equal(t, tasteOfShop(real('k' + (1000 + i), 'local'))); }
  assert.deepEqual(Object.keys(count).sort(), [...LOCAL_TASTES].sort());
  for (const t of LOCAL_TASTES) assert.ok(count[t] > 200, `${t} ${count[t]}`);   // 한쪽으로 쏠리지 않아요
  assert.ok(Number.isInteger(hashStr('k1|jar')));
});

test('예전 기록에는 고른 발효종 칸만 생기고, 있던 항아리는 그대로예요', () => {
  const old = { shops: {}, jars: [{ ...blankJar(), mass: 1.7, scents: { butter: .3 } }] };
  const s = normalize(old);
  assert.equal(s.jar, 'jar1'); assert.equal(s.jars[0].mass, 1.7); assert.deepEqual(s.jars[0].scents, { butter: .3 });
  assert.equal(jarName(s.jars[0]), HOME_JAR_NAME);
  const two = { ...fresh(), jars: [blankJar(), jarOf(bakery)], jar: 'jar-bakery' };
  assert.equal(normalize(two).jar, 'jar-bakery');
  assert.equal(normalize({ ...two, jar: '없는 항아리' }).jar, 'jar1');
});

test('고소한 발효종이면 빵집에 안 들러도 고소가 채워져요', () => {
  const d = dough(), j = taste => judge({ temp: 'cool', dough: d, scents: [], state: 'ready', taste });
  assert.equal(j('nutty').result, 'ok');
  for (const t of ['mild', 'sour', 'sweet', undefined]) assert.deepEqual(j(t).missing, ['고소'], String(t));
  assert.equal(isNutty([], 'nutty'), true); assert.equal(isNutty([], 'mild'), false);
  assert.equal(isNutty([{ tag: 'sesame', from: '모퉁이 김밥' }], 'mild'), true);
});

test('더 센 발효종은 없어요: 점수와 단계는 같고 맛 노트만 달라요', () => {
  const made = Object.keys(JAR_TASTES).map(taste => {
    const run = createRun({ day: '2026-12-29', at: 0, clock: 'distance', dough: dough(), taste });
    addScent(run, 'butter', '흰 지붕 빵집', 5);
    return bake({ run, minutes: run.dough.traits.sweetMin });
  });
  assert.equal(new Set(made.map(b => b.score + b.tier + b.sings)).size, 1);
  assert.equal(new Set(made.map(b => b.note)).size, made.length);
});
