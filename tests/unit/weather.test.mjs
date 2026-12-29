// 날씨 → 오늘의 반죽
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cellOf, SEOUL, summarizeDay, skyOfDay, doughOf, nameOf, restOf, FALLBACK_SUMMARY } from '../../js/core/weather.js';

// 하루 24시간 Open-Meteo 모양 만들기. f(h) → { t, rh, feels, code }
function hourly(f) {
  const o = { time: [], temperature_2m: [], relative_humidity_2m: [], apparent_temperature: [], weather_code: [] };
  for (let h = 0; h < 24; h++) {
    const v = f(h);
    o.time.push(`2026-12-21T${String(h).padStart(2, '0')}:00`);
    o.temperature_2m.push(v.t); o.relative_humidity_2m.push(v.rh); o.apparent_temperature.push(v.feels ?? v.t); o.weather_code.push(v.code ?? 0);
  }
  return o;
}
const day = (o, air) => doughOf(summarizeDay(hourly(() => o), air));

test('위치는 약 2km 칸으로 뭉개요', () => {
  const a = cellOf(37.5947, 127.0598), b = cellOf(37.5951, 127.0602);
  assert.equal(a.key, b.key);
  assert.equal(a.key, '37.60,127.06');
  assert.ok(Math.abs(a.lat - 37.5947) <= 0.01 && Math.abs(a.lng - 127.0598) <= 0.01);
  assert.equal(SEOUL.key, '37.56,126.98');
});

test('낮(7~21시)만 봐요', () => {
  // 밤에는 영하 20도, 낮에는 20도 → 낮 기준으로 선선함, 쉬는 날 아님
  const s = summarizeDay(hourly(h => h >= 7 && h <= 21 ? { t: 20, rh: 50 } : { t: -20, rh: 90 }));
  assert.equal(s.temp, 20); assert.equal(s.hum, 50); assert.equal(s.feelsMin, 20);
  assert.equal(doughOf(s).rest, null);
});

test('기획안의 예: 춥고 습하고 흐린 반죽', () => {
  assert.equal(day({ t: 2, rh: 85, code: 3 }).name, '춥고 습하고 흐린 반죽');
});

test('반죽 이름', () => {
  assert.equal(nameOf({ temp: 'cool', hum: 'normal', sky: 'clear' }), '맑고 선선한 기본 반죽');
  assert.equal(nameOf({ temp: 'hot', hum: 'humid', sky: 'clear' }), '덥고 습한 반죽');
  assert.equal(nameOf({ temp: 'cold', hum: 'normal', sky: 'cloudy' }), '춥고 흐린 반죽');
  assert.equal(nameOf({ temp: 'cool', hum: 'dry', sky: 'clear' }), '선선하고 건조한 반죽');
  assert.equal(nameOf({ temp: 'cool', hum: 'normal', sky: 'cloudy' }), '선선하고 흐린 반죽');
  assert.equal(nameOf({ temp: 'cool', hum: 'humid', sky: 'rain' }), '선선하고 습한 빗방울 반죽');
  assert.equal(nameOf({ temp: 'cold', hum: 'normal', sky: 'snow' }), '추운 하얀 반죽');
});

test('모든 조합의 이름에 제빵 용어가 없어요', () => {
  const JARGON = /수화|크럼|기공|발효 온도|오버프루프|글루텐/;
  for (const temp of ['cold', 'cool', 'hot']) for (const hum of ['dry', 'normal', 'humid']) for (const sky of ['clear', 'cloudy', 'rain', 'snow']) {
    const n = nameOf({ temp, hum, sky });
    assert.ok(n.endsWith('반죽'), n); assert.ok(!JARGON.test(n), n); assert.ok(!/undefined/.test(n), n);
  }
});

test('비·눈은 2시간 이상일 때만 그날의 하늘이 돼요', () => {
  assert.equal(skyOfDay({ clear: 14, rain: 1 }), 'clear');
  assert.equal(skyOfDay({ clear: 13, rain: 2 }), 'rain');
  assert.equal(skyOfDay({ cloudy: 10, snow: 3, rain: 2 }), 'snow');
  assert.equal(skyOfDay({ clear: 5, cloudy: 10 }), 'cloudy');
  assert.deepEqual(day({ t: 15, rh: 60, code: 61 }).traits.tags, ['빗방울']);
});

test('딱 좋은 때: 더우면 짧게, 추우면 길게 (10~60분)', () => {
  const m = t => day({ t, rh: 60 }).traits.sweetMin;
  assert.ok(m(30) >= 10 && m(30) <= 15, `30℃ ${m(30)}`);
  assert.equal(m(15), 30);
  assert.ok(m(0) >= 55 && m(0) <= 60, `0℃ ${m(0)}`);
  assert.equal(m(45), 10); assert.equal(m(-20), 60);
  for (let t = -20; t < 40; t++) assert.ok(m(t) >= m(t + 1), `${t}℃`);   // 따뜻할수록 짧아지기만 해요
});

test('습하면 향이 잘 묻고 딱 좋은 구간이 좁아요', () => {
  const humid = day({ t: 15, rh: 85 }).traits, dry = day({ t: 15, rh: 30 }).traits;
  assert.ok(humid.pickup > dry.pickup);
  assert.ok(humid.window < dry.window);
  assert.equal(dry.crust, '바삭');
});

test('쉬는 날', () => {
  assert.equal(day({ t: 31, rh: 70, feels: 35 }).rest.why, 'hot');
  assert.equal(day({ t: -8, rh: 40, feels: -15 }).rest.why, 'cold');
  assert.equal(day({ t: 18, rh: 90, code: 65 }).rest.why, 'storm');
  assert.equal(restOf({ ...FALLBACK_SUMMARY, pm10: 160 }), 'dust');
  assert.equal(restOf({ ...FALLBACK_SUMMARY, pm25: 80 }), 'dust');
  assert.equal(day({ t: 18, rh: 50, code: 61 }).rest, null);   // 가벼운 비는 쉬지 않아요
});

test('미세먼지는 2시간 넘게 이어질 때만 쉬어요, 못 받아도 괜찮아요', () => {
  const time = hourly(() => ({ t: 0, rh: 0 })).time;
  const spike = { time, pm10: Array.from({ length: 24 }, (_, h) => h === 12 ? 170 : 30), pm2_5: Array(24).fill(20) };
  const long = { time, pm10: Array(24).fill(30), pm2_5: Array.from({ length: 24 }, (_, h) => h === 12 || h === 13 ? 80 : 40) };
  assert.equal(day({ t: 15, rh: 50 }, spike).rest, null);
  assert.equal(day({ t: 15, rh: 50 }, long).rest.why, 'dust');
  assert.equal(day({ t: 15, rh: 50 }, null).rest, null);
});

test('날씨를 못 받으면 기본 반죽', () => {
  assert.equal(doughOf(null).name, '맑고 선선한 기본 반죽');
  assert.equal(summarizeDay({ time: [] }), null);
  assert.equal(summarizeDay(null), null);
});
