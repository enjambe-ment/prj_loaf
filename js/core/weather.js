// 반죽이 산책 · 날씨 → 오늘의 반죽 (순수 함수: 네트워크·화면을 몰라요)
//
// 1) summarizeDay(hourly, air): 시간별 날씨 → 하루 날씨 한 줄 (낮 7~21시만)
// 2) doughOf(summary): 하루 날씨 → 오늘의 반죽 { 이름, 세 축, 성질, 쉬는 날 }
// 같은 날 같은 위치 칸이면 누구나 같은 반죽이 나와요.
import { DAY_HOURS, TEMP, HUM, SKY_OF_CODE, WET_HOURS, REST, REST_WHY, SWEET, WINDOW, PICKUP, CRUST, WORDS, SPECIAL_NOUN, BASE_NAME } from '../data/weather-rules.js';

// ═════════ 위치 뭉개기 ═════════
// 날씨를 물을 때는 0.02°(약 2km) 칸의 가운데만 보내요. 칸이 같으면 같은 반죽이에요.
export const CELL_DEG = 0.02;
export function cellOf(lat, lng) {
  const r = v => +(Math.round(v / CELL_DEG) * CELL_DEG).toFixed(2);
  const c = { lat: r(lat), lng: r(lng) };
  return { ...c, key: `${c.lat.toFixed(2)},${c.lng.toFixed(2)}` };
}
export const SEOUL = cellOf(37.5665, 126.9780);   // 데모 지도·PC 화면의 기본 날씨

// ═════════ 하루 날씨 ═════════
const skyOfCode = code => Object.keys(SKY_OF_CODE).find(k => SKY_OF_CODE[k].includes(code)) || 'cloudy';
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const nums = a => (a || []).filter(v => typeof v === 'number' && Number.isFinite(v));
// 2시간 넘게 이어진 가장 높은 값 (주의보처럼 잠깐 튄 값은 치지 않아요)
export const sustained = a => a.length < 2 ? null : Math.max(...a.slice(1).map((v, i) => Math.min(v, a[i])));

// hourly: Open-Meteo 모양 { time:['2026-12-21T07:00',...], temperature_2m, relative_humidity_2m, apparent_temperature, weather_code }
// air: { time, pm10, pm2_5 } (없어도 돼요)
export function summarizeDay(hourly, air) {
  const inDay = t => { const h = +String(t).slice(11, 13); return h >= DAY_HOURS[0] && h <= DAY_HOURS[1]; };
  const pick = (src, field) => (src && Array.isArray(src.time)) ? src.time.map((t, i) => inDay(t) ? src[field]?.[i] : null) : [];
  const temps = nums(pick(hourly, 'temperature_2m'));
  if (!temps.length) return null;
  const hums = nums(pick(hourly, 'relative_humidity_2m'));
  const feels = nums(pick(hourly, 'apparent_temperature'));
  const codes = nums(pick(hourly, 'weather_code'));
  const hours = {}; for (const c of codes) { const s = skyOfCode(c); hours[s] = (hours[s] || 0) + 1; }
  const pm10 = nums(pick(air, 'pm10')), pm25 = nums(pick(air, 'pm2_5'));
  return {
    temp: +mean(temps).toFixed(1),
    hum: hums.length ? Math.round(mean(hums)) : 60,
    feelsMax: feels.length ? Math.max(...feels) : Math.max(...temps),
    feelsMin: feels.length ? Math.min(...feels) : Math.min(...temps),
    skyHours: hours,
    pm10: sustained(pm10),
    pm25: sustained(pm25)
  };
}

// 비·눈은 WET_HOURS 이상일 때만. 그 밖에는 맑은 시간과 흐린 시간 중 많은 쪽
export function skyOfDay(skyHours = {}) {
  const h = k => skyHours[k] || 0;
  if (h('snow') >= WET_HOURS) return 'snow';
  if (h('rain') + h('storm') >= WET_HOURS) return 'rain';
  return h('clear') > h('cloudy') ? 'clear' : 'cloudy';
}

// 아무것도 못 받았을 때 쓰는 하루 (맑고 선선함 = 기본 반죽)
export const FALLBACK_SUMMARY = Object.freeze({ temp: 18, hum: 55, feelsMax: 18, feelsMin: 18, skyHours: { clear: 15 }, pm10: null, pm25: null });

// ═════════ 오늘의 반죽 ═════════
const band = (table, v) => table.find(b => v <= b.max).id;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function restOf(s) {
  if (s.feelsMax >= REST.hotFeels) return 'hot';
  if (s.feelsMin <= REST.coldFeels) return 'cold';
  if ((s.skyHours?.storm || 0) >= REST.stormHours) return 'storm';
  if ((s.pm10 != null && s.pm10 >= REST.pm10) || (s.pm25 != null && s.pm25 >= REST.pm25)) return 'dust';
  return null;
}

export function nameOf({ temp, hum, sky }) {
  if (temp === 'cool' && hum === 'normal' && sky === 'clear') return BASE_NAME;
  const parts = [WORDS.temp[temp], WORDS.hum[hum], WORDS.sky[sky]].filter(Boolean);
  const noun = SPECIAL_NOUN[sky] || '반죽';
  return parts.map((p, i) => p[i === parts.length - 1 ? 1 : 0]).join(' ') + ' ' + noun;
}

export function doughOf(summary) {
  const s = summary || FALLBACK_SUMMARY;
  const axes = { temp: band(TEMP, s.temp), hum: band(HUM, s.hum), sky: skyOfDay(s.skyHours) };
  const sweetMin = Math.round(clamp(SWEET.base * 2 ** ((SWEET.pivotC - s.temp) / SWEET.halfC), SWEET.min, SWEET.max));
  const rest = restOf(s);
  return {
    name: nameOf(axes),
    ...axes,
    traits: {
      sweetMin,                          // 딱 좋은 때까지 걸을 시간(분)
      window: WINDOW[axes.hum],          // 딱 좋은 구간 너비 (±비율)
      pickup: PICKUP[axes.hum],          // 향이 묻는 정도
      crust: CRUST[axes.hum],
      tags: axes.sky === 'rain' ? ['빗방울'] : axes.sky === 'snow' ? ['눈'] : []
    },
    rest: rest ? { why: rest, text: REST_WHY[rest] } : null
  };
}
