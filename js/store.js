// 반죽이 산책 · 저장된 기록, 날짜, 가게 찾기, 화면 갱신 알림
//
// 기록은 이 브라우저의 localStorage 한 칸(KEY)에 모두 들어 있어요.
// 모바일 화면(/m/)과 PC 화면(/pc/)은 같은 주소(origin)라서 같은 기록을 같이 써요.
// 기록을 바꾼 곳은 commit()을 부르고, 화면은 on('change')로 듣고 다시 그려요.
// 기록 모양과 예전 기록 옮기기는 core/migrate.js에 있어요.

import { SHOPS, shopById, gradeOf, stockFor, TIERS } from './data/shops.js';
import { fresh, normalize, blankShop } from './core/migrate.js';
import { shiftedDate, dateKey } from './core/clock.js';
export { blankShop };
export { dayLabel, timeLabel } from './core/clock.js';

// ═════════ 상태 ═════════
// v3부터 새 칸에 저장해요. 예전 칸(v2)은 지우지 않고 남겨 둬요 (되돌릴 수 있게).
export const KEY = 'banjuk-walk-v3';
export const OLD_KEYS = ['banjuk-walk-v2'];

const readJSON = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
function load() {
  for (const k of [KEY, ...OLD_KEYS]) {
    const raw = readJSON(k);
    if (raw && typeof raw === 'object') return normalize(raw);
  }
  return fresh();
}

export const S = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }

// ═════════ 화면 갱신 알림 ═════════
const listeners = {};
export const on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
export const emit = (ev, ...args) => (listeners[ev] || []).forEach(fn => fn(...args));
export function commit() { save(); emit('change'); }

export function resetAll() {
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, fresh()); save();
  emit('reset'); emit('change');
}

// 가게 기록: st()는 없으면 만들어요(기록을 바꿀 때), peek()은 만들지 않고 읽기만 해요(화면 그릴 때)
const EMPTY = blankShop();
export const st = (id = S.cur) => (S.shops[id] = S.shops[id] || blankShop());
export const peek = (id = S.cur) => S.shops[id] || EMPTY;

// ═════════ 개발용 도구 ═════════
// '하루 지나기'와 '사장님 화면 보기'는 누구나 누르면 게임 규칙이 무너져서 평소엔 숨겨요.
// localhost에서 열거나 주소 뒤에 ?dev=1을 붙이면 보여요 (?dev=0으로 끄기).
export const DEV = (() => {
  let on = ['localhost', '127.0.0.1'].includes(location.hostname);
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('dev')) sessionStorage.setItem('banjuk-dev', q.get('dev') === '0' ? '0' : '1');
    const v = sessionStorage.getItem('banjuk-dev');
    if (v) on = v === '1';
  } catch {}
  return on;
})();

// ═════════ 날짜 · 번호 · 글자 ═════════
// 게임 속 지금: 실제 시각 + 개발용 시간 당기기 (core/clock.js)
export const nowDate = () => shiftedDate(Date.now(), S);
export const now = () => nowDate().getTime();
export const today = () => dateKey(nowDate());
// 사장님 번호: 가게 비밀값 + 날짜로 매일 바뀌어요.
// 주의: 서버가 없어서 비밀값이 소스에 들어 있어요. 진짜 서비스에서는 서버가 번호를 만들어야 해요.
export const ownerCode = (shop, day) => { let h = 2166136261; for (const ch of shop.secret + '|' + day) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return String((h >>> 0) % 10000).padStart(4, '0'); };
// 화면에 넣을 글자 (가게 이름·사용자가 쓴 글이 HTML로 해석되지 않게)
export const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
export const tierOf = v => TIERS.filter(t => v >= t[0]).pop()[1];

// ═════════ 가게 찾기 ═════════
// 실제 가게: 업종 틀(SHOPS)을 빌리되, 프랜차이즈인지 동네 가게인지에 따라 그 가게만의 재료가 달라져요
const realCache = new Map();
export function realShop(id) {
  const p = S.places[id]; if (!p || !shopById[p.kind]) return null;
  const grade = S.gradeFix[id] || gradeOf(p.n, p.cat);   // 사용자가 고친 등급이 있으면 그걸로
  const key = id + '|' + grade + '|' + p.n;
  if (!realCache.has(key)) {
    const base = shopById[p.kind];
    realCache.set(key, { ...base, ...stockFor(base, grade, id), autoGrade: gradeOf(p.n, p.cat), id, n: p.n, kindId: p.kind, lat: p.lat, lng: p.lng, secret: base.secret + '|' + id, real: true });
  }
  return realCache.get(key);
}
export const shopExists = id => !!(shopById[id] || realShop(id));
export function getShop(id) { return shopById[id] || realShop(id) || SHOPS[0]; }
export const cur = () => getShop(S.cur);
// 업종 id: 데모 가게는 자기 id, 실제 가게는 찾을 때 붙인 업종
export const kindOf = id => shopById[id] ? id : (S.places[id] && S.places[id].kind) || null;
export const isClosed = id => !!S.closed[id];

// 지금 모드의 지도에 있는 가게 (문 닫은 가게는 빼요)
export function knownShops() {
  const list = S.mode === 'real' ? Object.keys(S.places).map(realShop).filter(Boolean) : SHOPS;
  return list.filter(s => !isClosed(s.id));
}
