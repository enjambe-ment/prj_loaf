// 반죽이 산책 · 오늘 날씨 받아 오기 (Open-Meteo, 키 없음)
//
// - 위치는 core/weather.js의 cellOf로 약 2km 칸으로 뭉갠 뒤에만 보내요. 정확한 위치는 이 기기를 떠나지 않아요.
// - 데모 지도와 PC 화면은 서울 날씨, 실제 지도(휴대폰)는 내 칸의 날씨를 써요.
// - 날짜 + 칸마다 한 번만 받아서 이 기기에 넣어 둬요 (localStorage CACHE_KEY, 게임 기록과 따로).
// - 못 받으면 '맑고 선선한 기본 반죽'으로 열고, 10분 뒤 다음 기회에 다시 받아 봐요.
// - Open-Meteo 무료 사용은 비상업 기준이에요. 출시 전에 조건을 확인하고, 필요하면 이 파일만 기상청으로 바꿔요.
import { today, emit, on } from './store.js';
import { cellOf, SEOUL, summarizeDay, doughOf } from './core/weather.js';

const CACHE_KEY = 'banjuk-weather-v1', CACHE_MAX = 12;
const RETRY_MS = 10 * 60 * 1000, TIMEOUT_MS = 8000;
const IS_PC = document.body.dataset.layout === 'pc';

let place = { cell: SEOUL, here: false };
let state = { key: '', status: 'loading', dough: doughOf(null), here: false };
let inflight = '', failAt = {};

export const getWeather = () => state;

// 실제 지도에서 위치를 받으면 불러요. null이면 서울로 돌아가요.
export function setWeatherPlace(ll) {
  const next = ll && !IS_PC ? { cell: cellOf(ll.lat, ll.lng), here: true } : { cell: SEOUL, here: false };
  if (next.cell.key === place.cell.key && next.here === place.here) return;
  place = next; refresh();
}

const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch { return {}; } };
function writeCache(key, summary) {
  try {
    const c = readCache(); c[key] = { summary, at: Date.now() };
    const keep = Object.keys(c).sort((a, b) => c[b].at - c[a].at).slice(0, CACHE_MAX);
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(keep.map(k => [k, c[k]]))));
  } catch {}
}

function set(next) { state = next; emit('weather'); }

export function refresh() {
  const day = today(), key = day + '|' + place.cell.key, here = place.here;
  const cached = readCache()[key];
  if (cached && cached.summary) {
    if (state.key !== key || state.status !== 'ok') set({ key, status: 'ok', dough: doughOf(cached.summary), here });
    return;
  }
  if (inflight === key) return;
  if (failAt[key] && Date.now() - failAt[key] < RETRY_MS) return;
  if (state.key !== key) set({ key, status: 'loading', dough: doughOf(null), here });
  inflight = key;
  fetchDay(place.cell, day).then(summary => {
    writeCache(key, summary);
    if (inflight === key) set({ key, status: 'ok', dough: doughOf(summary), here });
  }).catch(() => {
    failAt[key] = Date.now();
    if (inflight === key) set({ key, status: 'fallback', dough: doughOf(null), here });
  }).finally(() => { if (inflight === key) inflight = ''; });
}

async function getJSON(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

async function fetchDay(cell, day) {
  const q = `latitude=${cell.lat}&longitude=${cell.lng}&timezone=auto&start_date=${day}&end_date=${day}`;
  const [w, a] = await Promise.allSettled([
    getJSON(`https://api.open-meteo.com/v1/forecast?${q}&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code`),
    getJSON(`https://air-quality-api.open-meteo.com/v1/air-quality?${q}&hourly=pm10,pm2_5`)
  ]);
  if (w.status !== 'fulfilled') throw w.reason;
  const summary = summarizeDay(w.value.hourly, a.status === 'fulfilled' ? a.value.hourly : null);   // 미세먼지는 못 받아도 괜찮아요
  if (!summary) throw new Error('no data');
  return summary;
}

// 기록이 바뀔 때마다 확인해요: 날짜가 바뀌었거나(개발용 하루 지나기 포함) 못 받은 지 10분이 지났으면 다시 받아요
on('change', refresh);
refresh();
