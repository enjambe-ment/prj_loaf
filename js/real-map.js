// 반죽이 산책 · 실제 지도 모드 (카카오맵 + 브라우저 위치)
//
// - 위치: 브라우저 Geolocation. https 또는 localhost에서만 동작해요.
// - 지도와 가게 찾기: 카카오맵 JavaScript SDK (services 라이브러리). 키는 js/config.js에 넣어요.
//   카카오 개발자 사이트 > 앱 > 플랫폼 키 > JavaScript 키 > JavaScript SDK 도메인에 배포 주소(https://banjuk-walk.vercel.app)와
//   개발 주소(http://localhost:8765, 포트까지)를 모두 등록해야 지도가 떠요.
// - 들르기: 실제 가게에서 VISIT_RADIUS_M 안에 있을 때만 켜져요.
// - PC는 위치가 와이파이·IP로 잡혀서 오차가 커요. 그래서 PC에서는 '주변 가게 둘러보기'로만 쓰고,
//   들르기는 휴대폰에서 하도록 안내해요.

import { S, st, peek, commit, emit, on, esc, realShop, today, knownShops } from './store.js';
import { tileOf } from './data/shops.js';
import { visit, doneHere, announceVisit } from './game.js';
import { openShop } from './shop-scene.js';
import { showScene } from './scene.js';
import { newJarAt } from './jar.js';
import { toast } from './toast.js';
import { followerColors, hideHint } from './demo-map.js';
import { banjukSrc } from './ui/banjuk.js';
import { setWeatherPlace } from './weather-api.js';
import { isRunning, canStart, start, finish, addPoint, doughLook } from './walk.js';

const CFG = window.DANGOL_CONFIG || {};
const VISIT_RADIUS_M = 50;     // 가게와 이만큼 가까워야 들르기 가능
const MAX_ACCURACY_M = 80;     // 위치 오차가 이보다 크면 판정하지 않아요 (실내·지하·PC 등)
const SEARCH_RADIUS_M = 800;   // 주변 가게 찾는 반경
const RESEARCH_AFTER_M = 300;  // 이만큼 움직이면 주변 가게를 다시 찾아요
const KEEP_PLACES_M = 3000;    // 기록 없는 가게는 이보다 멀어지면 저장에서 지워요 (저장 공간이 끝없이 늘지 않게)
const IS_PC = document.body.dataset.layout === 'pc';

// 카카오 검색어 → 게임 업종. category_name 예: "음식점 > 분식 > 김밥"
const KIND_QUERIES = [
  { kind: 'bakery', q: '베이커리', test: c => /베이커리|제과|빵/.test(c) },
  { kind: 'kimbap', q: '김밥',     test: (c, n) => /김밥/.test(c) || (/분식/.test(c) && /김밥/.test(n)) },   // '분식'으로만 분류된 김밥집도 포함
  { kind: 'ramen',  q: '라멘',     test: c => /라멘|일본식라면|라면/.test(c) },
  { kind: 'cafe',   q: '카페',     test: c => /^카페|> 카페|커피/.test(c) && !/베이커리|제과/.test(c) }
];
const KIND_EMOJI = { bakery: '🥐', kimbap: '🍙', ramen: '🍜', cafe: '☕' };

const kmapEl = document.getElementById('kmap'), realEnter = document.getElementById('realEnter'),
      modeBtn = document.getElementById('modeBtn'), recenterBtn = document.getElementById('recenter'), hint = document.getElementById('hint');
let kmap = null, places = null, meOverlay = null, accCircle = null, watchId = null;
let me = null, lastSearchAt = null, realPath = [], folOverlays = [], shopOverlays = {};

export const getMe = () => me;

// 두 좌표 사이 거리 (미터)
export function distM(a, b) {
  const R = 6371000, r = x => x * Math.PI / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// ───────── 모드 바꾸기 ─────────
const DEMO_HINT = IS_PC ? '방향키·WASD나 클릭으로 걷고, 가게 앞에서 Enter' : '지도를 탭해서 가게까지 걸어가 보세요';
export function setMode(mode) {
  S.mode = mode;
  const real = mode === 'real';
  document.getElementById('map').toggleAttribute('hidden', real);   // SVG는 .hidden이 없어서 속성으로
  kmapEl.hidden = !real;
  document.body.dataset.mode = mode;
  modeBtn.textContent = real ? '데모 지도로' : '실제 위치로';
  hint.textContent = DEMO_HINT; hint.hidden = real;
  if (!real) {
    realEnter.hidden = true; recenterBtn.hidden = true;
    setWeatherPlace(null);   // 데모 지도는 서울 날씨
    if (watchId !== null) { navigator.geolocation.clearWatch(watchId); watchId = null; }
  }
  ensureCur(); commit(); emit('followers');
}
// 지금 고른 가게가 지금 지도에 없으면(문 닫음·모드 바뀜) 첫 가게를 골라요
export function ensureCur() {
  const list = sortedShops();
  if (list.length && !list.some(s => s.id === S.cur)) S.cur = list[0].id;
}
// 실제 지도에서는 가까운 가게부터
export function sortedShops() {
  const list = knownShops();
  if (S.mode === 'real' && me) list.sort((a, b) => distM(me, a) - distM(me, b));
  return list;
}

modeBtn.addEventListener('click', () => { if (S.mode === 'real') setMode('demo'); else startReal(); });

// 지도를 손으로 움직이면 내 위치를 따라가지 않아요. '내 위치'를 누르면 다시 따라가요.
let follow = true;
recenterBtn.addEventListener('click', () => { follow = true; if (me && kmap) kmap.panTo(new kakao.maps.LatLng(me.lat, me.lng)); recenterBtn.classList.remove('off'); });

export function startReal() {
  if (!CFG.kakaoJsKey) { toast('🔑', '카카오 키가 아직 없어요', 'js/config.js에 JavaScript 키를 넣어 주세요'); return; }
  if (!window.isSecureContext || !navigator.geolocation) { toast('📍', '여기서는 위치를 쓸 수 없어요', 'https 주소로 열어 주세요'); return; }
  modeBtn.disabled = true;
  loadKakao().then(() => {
    setMode('real'); hideHint();
    if (!kmap) {
      kmap = new kakao.maps.Map(kmapEl, { center: new kakao.maps.LatLng(37.5665, 126.9780), level: 3 });
      places = new kakao.maps.services.Places();
      kakao.maps.event.addListener(kmap, 'dragstart', () => { follow = false; recenterBtn.classList.add('off'); });
    } else kmap.relayout();
    Object.keys(shopOverlays).forEach(drawShop);
    toast('📍', '위치를 확인하는 중이에요', '브라우저가 위치 권한을 물어보면 허용해 주세요');
    updateRealEnter();
    watchId = navigator.geolocation.watchPosition(onPosition, onPosError, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  }).catch(async () => toast(...await whyNoMap()))
    .finally(() => { modeBtn.disabled = false; });
}

// 지도를 못 불러온 까닭. 카카오 서버에는 닿는데 막혔다면 거의 언제나 지금 주소가 카카오에 등록되지 않은 거예요
// (등록 안 된 주소에서 부르면 401 "domain mismatched"가 와요. 화면 코드로는 그 글을 읽을 수 없어서 닿는지만 봐요)
async function whyNoMap() {
  const reached = await fetch(sdkUrl(), { mode: 'no-cors', cache: 'no-store' }).then(() => true, () => false);
  return reached ? ['🗺️', '이 주소는 아직 카카오에 등록되지 않았어요', `카카오 개발자 사이트 › 앱 › 플랫폼 키 › JavaScript 키 › JavaScript SDK 도메인에 ${location.origin} 을 더해 주세요`, 12000]
    : ['🗺️', '지도를 불러오지 못했어요', '인터넷 연결을 확인하고 잠시 뒤에 다시 눌러 주세요'];
}

const sdkUrl = () => `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(CFG.kakaoJsKey)}&libraries=services&autoload=false`;
let kakaoPromise = null;
function loadKakao() {
  if (window.kakao && window.kakao.maps && window.kakao.maps.services) return Promise.resolve();
  if (kakaoPromise) return kakaoPromise;
  kakaoPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = sdkUrl();
    s.onload = () => { try { kakao.maps.load(resolve); } catch (e) { reject(e); } };
    s.onerror = reject;
    document.head.appendChild(s);
  });
  kakaoPromise.catch(() => { kakaoPromise = null; });
  return kakaoPromise;
}

// 지난번에 실제 위치 모드였으면: 위치 권한이 이미 허용된 경우에만 바로 켜요.
// (페이지를 열자마자 권한 창이 뜨지 않게)
export async function resumeReal() {
  try {
    const p = await navigator.permissions.query({ name: 'geolocation' });
    if (p.state === 'granted') { startReal(); return; }
  } catch {}
  toast('📍', '데모 지도로 열었어요', '내 주변 가게를 보려면 ‘실제 위치로’를 눌러 주세요');
}

function onPosError(err) {
  const msg = err.code === 1 ? '위치 권한이 꺼져 있어요' : err.code === 3 ? '위치를 늦게 받고 있어요' : '위치를 받을 수 없어요';
  toast('📍', msg, err.code === 1 ? '브라우저 주소창의 위치 권한을 허용해 주세요' : '창가나 밖에서 다시 시도해 보세요');
  if (err.code === 1) setMode('demo');
}

// ───────── 위치가 바뀔 때마다 ─────────
function onPosition(p) {
  if (S.mode !== 'real') return;
  me = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy };
  // 걷는 중이면 걸은 길을 남겨요: 나선 곳에서 몇 m 떨어졌는지만 (나선 곳 좌표는 메모리에만 두고 저장하지 않아요)
  if (isRunning('wall') && me.acc <= MAX_ACCURACY_M) {
    if (!runOrigin) runOrigin = { lat: me.lat, lng: me.lng };
    addPoint((me.lng - runOrigin.lng) * 111320 * Math.cos(me.lat * Math.PI / 180), (runOrigin.lat - me.lat) * 110540);
  }
  setWeatherPlace(me);   // 약 2km 칸으로 뭉개서 날씨를 물어요 (칸이 같으면 다시 묻지 않아요)
  const ll = new kakao.maps.LatLng(me.lat, me.lng);
  if (!meOverlay) {
    meOverlay = new kakao.maps.CustomOverlay({ position: ll, content: '<div class="me-dot" aria-label="내 위치"></div>', zIndex: 5 });
    meOverlay.setMap(kmap);
    accCircle = new kakao.maps.Circle({ center: ll, radius: me.acc, strokeWeight: 2, strokeColor: '#4A3527', strokeOpacity: .5, strokeStyle: 'shortdash', fillColor: '#4A3527', fillOpacity: .04 });
    accCircle.setMap(kmap);
    kmap.setCenter(ll);
  } else { meOverlay.setPosition(ll); accCircle.setPosition(ll); accCircle.setRadius(me.acc); if (follow) kmap.panTo(ll); }
  recenterBtn.hidden = false;

  // 걸은 길: 5m 넘게 움직였을 때만 기록 → 반죽이가 이 길을 따라와요
  const lastP = realPath[realPath.length - 1];
  if (!lastP || distM(lastP, me) > 5) { realPath.push({ lat: me.lat, lng: me.lng }); if (realPath.length > 60) realPath.shift(); drawRealFollowers(); }

  if (!lastSearchAt || distM(lastSearchAt, me) > RESEARCH_AFTER_M) { lastSearchAt = { ...me }; searchNearby(); }
  updateRealEnter();
}

// ───────── 주변 실제 가게 찾기 ─────────
function searchNearby() {
  const loc = new kakao.maps.LatLng(me.lat, me.lng);
  pruneFarPlaces();
  let left = KIND_QUERIES.length;
  KIND_QUERIES.forEach(kq => {
    places.keywordSearch(kq.q, (data, status) => {
      if (status === kakao.maps.services.Status.OK) {
        data.filter(d => kq.test(d.category_name, d.place_name)).forEach(d => {
          const id = 'k' + d.id;
          if (!S.places[id]) S.places[id] = { n: d.place_name, kind: kq.kind, lat: +d.y, lng: +d.x, cat: d.category_name };
          drawShop(id);
        });
      }
      if (--left === 0) { ensureCur(); commit(); emit('followers'); }   // 네 번 다 끝나면 한 번만 다시 그려요
    }, { location: loc, radius: SEARCH_RADIUS_M, sort: kakao.maps.services.SortBy.DISTANCE });
  });
}

// 기록이 하나도 없는 먼 가게는 지워요 (들렀거나·찜했거나·문 닫음·등급 고침이 있으면 남겨요)
function pruneFarPlaces() {
  for (const id of Object.keys(S.places)) {
    const keep = peek(id).visits > 0 || S.wish[id] || S.closed[id] || S.gradeFix[id] || S.cur === id;
    if (!keep && distM(me, S.places[id]) > KEEP_PLACES_M) {
      delete S.places[id]; delete S.shops[id];
      if (shopOverlays[id]) { shopOverlays[id].ov.setMap(null); delete shopOverlays[id]; }
    }
  }
}

function drawShop(id) {
  const p = S.places[id]; if (!p) return;
  let o = shopOverlays[id];
  if (!o) {
    const node = document.createElement('button');
    node.addEventListener('click', () => { S.cur = id; commit(); });
    const ov = new kakao.maps.CustomOverlay({ position: new kakao.maps.LatLng(p.lat, p.lng), content: node, yAnchor: 1, zIndex: 3 });
    ov.setMap(kmap); o = shopOverlays[id] = { ov, node };
  }
  const v = peek(id).visits, shop = realShop(id), gone = !!S.closed[id];
  o.ov.setMap(gone ? null : kmap);
  o.node.className = 'kpin' + (v ? ' visited' : '') + (S.cur === id ? ' cur' : '');
  o.node.style.setProperty('--t', tileOf(shop || { kindId: p.kind }));
  const jar = shop && newJarAt(shop);   // 아직 안 받은 발효종이 있는 빵집
  o.node.innerHTML = `<span aria-hidden="true">${KIND_EMOJI[p.kind]}</span><b>${esc(p.n)}</b>${jar ? '<i>발효종</i>' : ''}${v ? `<i>${v}번</i>` : ''}`;
  o.node.setAttribute('aria-label', `${p.n}${jar ? ' · 발효종 있어요' : ''}${v ? ` · 방문 ${v}번` : ''}`);
}

// 지도에서 가게 쪽으로 옮겨요 (내 단골·발견 탭의 '지도에서 보기')
export function focusPlace(id) {
  const p = S.places[id]; if (!p || !kmap) return;
  follow = false; recenterBtn.classList.add('off');
  kmap.relayout(); kmap.panTo(new kakao.maps.LatLng(p.lat, p.lng));
}
export const relayout = () => { if (kmap) kmap.relayout(); };

// ───────── 들르기 판정 ─────────
export function realNear() {
  if (!me || me.acc > MAX_ACCURACY_M) return null;
  let best = null, bestD = Infinity;
  Object.keys(S.places).forEach(id => { if (S.closed[id]) return; const d = distM(me, S.places[id]); if (d < bestD) { bestD = d; best = id; } });
  return best && bestD <= VISIT_RADIUS_M ? { shop: realShop(best), d: Math.round(bestD) } : null;
}

let lastNear = null;
function updateRealEnter() {
  if (S.mode !== 'real') return;
  const n = realNear();
  realEnter.hidden = false; realEnter.style.removeProperty('--t');
  const off = text => { realEnter.textContent = text; realEnter.disabled = true; };
  if (!me) return off('위치를 확인하는 중…');
  if (me.acc > MAX_ACCURACY_M) return off(IS_PC ? `PC는 위치 오차가 커요 (약 ${Math.round(me.acc)}m) · 들르기는 휴대폰에서` : `위치 오차가 커요 (약 ${Math.round(me.acc)}m)`);
  if (!n) { lastNear = null; return off(`가게 ${VISIT_RADIUS_M}m 안으로 가면 들를 수 있어요`); }
  // 새 가게 앞에 도착했을 때 한 번만 그 가게를 골라 줘요 (그 뒤엔 다른 가게를 골라도 그대로 둬요)
  if (lastNear !== n.shop.id) { lastNear = n.shop.id; if (S.cur !== n.shop.id) { S.cur = n.shop.id; commit(); } }
  const done = doneHere(n.shop);
  realEnter.style.setProperty('--t', tileOf(n.shop));
  realEnter.textContent = done ? `${n.shop.n} 둘러보기` : `${n.shop.n} 들르기 (${n.d}m)`;
  realEnter.disabled = false;
}

realEnter.addEventListener('click', () => {
  const n = realNear(); if (!n) return;   // 누르는 순간에도 다시 확인
  if (doneHere(n.shop)) return openShop(n.shop);
  const got = visit(n.shop);
  if (got) announceVisit(got);
});

// ───────── 한 판: 산책 나가기 · 집에 왔어요 ─────────
// 실제 지도에서는 집 위치를 저장하지 않고 버튼으로 시작·끝을 정해요. 시간은 벽시계로 세요.
const runBtn = document.getElementById('runBtn');
let runOrigin = null;
function updateRunBtn() {
  const show = S.mode === 'real' && (canStart() || isRunning('wall'));
  runBtn.hidden = !show; if (!show) return;
  runBtn.textContent = isRunning('wall') ? '🏠 집에 왔어요' : '🥯 산책 나가기';
}
runBtn.addEventListener('click', () => { if (isRunning('wall')) { showScene('kitchen'); finish(); } else if (start('wall')) runOrigin = null; });
on('run', () => { updateRunBtn(); updateRealEnter(); drawRealFollowers(); });
on('change', updateRunBtn);

// 반죽이: 걸은 길을 따라 뒤에 줄지어 서요. 걷는 중에는 오늘의 반죽이 한 마리만 (커지고·반짝이고·처져요)
function drawRealFollowers() {
  if (!kmap) return;
  folOverlays.forEach(o => o.setMap(null)); folOverlays = [];
  if (S.mode !== 'real') return;
  const look = doughLook();
  if (look) {
    const pt = realPath[Math.max(0, realPath.length - 2)]; if (!pt) return;
    const ov = new kakao.maps.CustomOverlay({ position: new kakao.maps.LatLng(pt.lat, pt.lng), content: `<div class="kfol dough ${look.state}" style="--c:${look.color};--sx:${look.sx.toFixed(2)};--sy:${look.sy.toFixed(2)}"><img src="${banjukSrc(look.color, true)}" alt=""></div>`, zIndex: 4 });
    ov.setMap(kmap); folOverlays.push(ov);
    return;
  }
  followerColors(12).forEach((c, i) => {
    const pt = realPath[Math.max(0, realPath.length - 2 - i)]; if (!pt) return;
    const ov = new kakao.maps.CustomOverlay({ position: new kakao.maps.LatLng(pt.lat, pt.lng), content: `<div class="kfol"><img src="${banjukSrc(c, true)}" alt=""></div>`, zIndex: 4 });
    ov.setMap(kmap); folOverlays.push(ov);
  });
}

on('change', () => { if (kmap) { Object.keys(shopOverlays).forEach(drawShop); updateRealEnter(); } });
on('followers', drawRealFollowers);
on('reset', () => { Object.values(shopOverlays).forEach(o => o.ov.setMap(null)); shopOverlays = {}; realPath = []; });
