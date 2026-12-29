// 반죽이 산책 · 데모 지도: 그리기, 걷기, 반죽이 따라오기, 가게 들르기
//
// 걷는 방법: 지도를 탭/클릭 · 가게를 탭/클릭 · (키보드) 방향키나 WASD · 가게에 포커스 두고 Enter
import { SHOPS, TILE, GONE_TILE, itemOf, shapeSvg } from './data/shops.js';
import { BLOCKS, RIVER, BRIDGES, PARKS, HOME, MAP_W, MAP_H, SHOP_FRONT, SHOP_REACH } from './data/map.js';
import { S, save, peek, on, emit, commit, today, knownShops, isClosed } from './store.js';
import { visit, doneHere, announceVisit, TALK_AT } from './game.js';
import { newJarAt } from './jar.js';
import { openShop } from './shop-scene.js';
import { isBakery } from './core/jar.js';
import { FLAGS } from './flags.js';
import { RUN } from './data/run-rules.js';
import { isRunning, canStart, start, finish, addDistance, addPoint, zoneScent, doughLook } from './walk.js';
import { cardOpen } from './ui/card.js';
import { scene, showScene } from './scene.js';
import { banjukSrc, RATIO } from './ui/banjuk.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const a in attrs) n.setAttribute(a, attrs[a]); if (parent) parent.appendChild(n); return n; };
// 색연필로 그린 듯 조금 삐뚤한 네모 (자리에서 계산해서 늘 같은 모양이에요)
function wob([x, y, w, h], k = 1.8) {
  const j = n => (Math.sin(x * 12.9 + y * 78.2 + n * 37.7) * 43758.5) % 1 * k, r = Math.min(9, w / 4, h / 4);
  const c = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b], i) => [a + j(i), b + j(i + 4)]);
  const to = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * r / l, a[1] + (b[1] - a[1]) * r / l]; };
  const f = p => p.map(v => v.toFixed(1)).join(' ');
  return 'M' + f(to(c[0], c[1])) + c.map((_, i) => { const a = c[i], b = c[(i + 1) % 4], n = c[(i + 2) % 4]; return ` Q${f([(a[0] + b[0]) / 2 + j(i + 8), (a[1] + b[1]) / 2 + j(i + 12)])} ${f(to(b, a))} Q${f(b)} ${f(to(b, n))}`; }).join('') + 'Z';
}
const LINE = { stroke: '#6B4A33', 'stroke-width': 1.1, 'stroke-opacity': .55, 'stroke-linejoin': 'round' };
const rect = (b, fill, parent) => el('path', { d: wob(b), fill, ...LINE }, parent);

const svg = document.getElementById('map');
const enterBtn = document.getElementById('enterBtn');
const SPEED = 130;           // 1초에 걷는 거리 (지도 단위)

// ═════════ 바탕 그리기 ═════════
// 바닥은 종이색 = 길. 블록이 화면 끝까지 이어져서 넓은 화면에서도 동네가 꽉 차 보여요
const defs = el('defs', {}, svg);
const hatch = (id, color, gap) => { const p = el('pattern', { id, width: gap, height: gap, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(38)' }, defs); el('path', { d: `M0 1 H${gap}`, stroke: color, 'stroke-width': 1.3, 'stroke-opacity': .4 }, p); return `url(#${id})`; };
const pencil = (d, fill, line) => { const p = el('path', { d, fill, ...LINE }, svg); el('path', { d, fill: line }, svg); return p; };   // 바탕색 위에 빗금
pencil(BLOCKS.map(b => wob(b)).join(''), '#F1E4CB', hatch('hBlock', '#E0CDA9', 6));
const river = pencil(wob(RIVER), '#A9D3E9', hatch('hRiver', '#7FB6D3', 5)); BRIDGES.forEach(b => rect(b, '#E8CFA6', svg));
pencil(PARKS.map(b => wob(b)).join(''), '#CFE0A8', hatch('hPark', '#A9C479', 5));
PARKS.forEach(([x, y, , h]) => [[30, .36, 15], [72, .68, 19]].forEach(([dx, dy, r]) => {
  el('path', { d: `M${x + dx} ${y + h * dy} v${r + 8}`, ...LINE, 'stroke-width': 3, 'stroke-opacity': .8 }, svg);
  el('circle', { cx: x + dx, cy: y + h * dy, r, fill: '#A6C878', ...LINE }, svg);
  el('path', { d: `M${x + dx - r * .5} ${y + h * dy + 2} q${r * .4} ${-r * .7} ${r * .9} ${-r * .6}`, fill: 'none', stroke: '#E4EFC4', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
}));
const home = el('g', { transform: `translate(${HOME.x} ${HOME.y})` }, svg);
el('path', { d: 'M-15 -1 V19 Q0 21 15 19 V-1 Z', fill: '#FFF6E2', ...LINE, 'stroke-opacity': .8 }, home);
el('path', { d: 'M-21 1 Q-9 -9 0 -19 Q10 -9 21 1 Q0 -2 -21 1 Z', fill: '#C98F5E', ...LINE, 'stroke-opacity': .8 }, home);
el('path', { d: 'M-4 19.500 V8 Q0 4 4 8 V19.500 Z', fill: '#8A5E3C' }, home);
el('text', { y: 38, 'text-anchor': 'middle', 'font-size': 11, fill: '#4A3527' }, home).textContent = '우리 집';
const [gShops, gTrail, gFol, gDough, gPlayer, gTap] = ['shops', 'trail', 'followers', 'dough', 'player', 'tapMark'].map(id => el('g', { id }, svg));

// ═════════ 가게 ═════════
const bubbles = {}, bubbleTexts = {}, shopNodes = {};
SHOPS.forEach(s => {
  const g = el('g', { transform: `translate(${s.x} ${s.y})`, class: 'shop', tabindex: 0, role: 'button' }, gShops);
  const tile = rect([-30, -44, 60, 60], TILE[s.id], g);
  const shape = el('g', { transform: 'translate(-30 -44)' }, g);
  const label = el('text', { y: 32, 'text-anchor': 'middle', 'font-size': 12, fill: '#4A3527' }, g); label.textContent = s.n;
  const b = el('g', { style: 'display:none' }, g);
  rect([-36, -70, 72, 22], '#4A3527', b);
  bubbleTexts[s.id] = el('text', { x: 0, y: -55, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#FCF7EB' }, b);
  bubbles[s.id] = b; shopNodes[s.id] = { g, tile, shape, label };
  const go = e => { e.stopPropagation(); walkToShop(s.id); };
  g.addEventListener('click', go);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } });
});
function paintShops() {
  SHOPS.forEach(s => {
    const n = shopNodes[s.id], gone = isClosed(s.id);
    n.tile.setAttribute('fill', gone ? GONE_TILE : TILE[s.id]);
    n.shape.innerHTML = shapeSvg(gone ? 'gone' : s.id, 'rgba(255,255,255,.55)').replace('<svg ', '<svg width="60" height="60" ');
    n.g.setAttribute('aria-label', gone ? `${s.n} (문 닫음)` : `${s.n}으로 걸어가기 · 방문 ${peek(s.id).visits}번`);
    // 말풍선: 아직 안 받은 발효종이 있는 빵집 → 말 걸 수 있는 사장님
    const x = peek(s.id), jar = !gone && newJarAt(s);
    const talk = FLAGS.ownerCode && !gone && x.visits >= TALK_AT && x.lastVisit === today() && x.lastTalk !== today();
    bubbleTexts[s.id].textContent = jar ? '발효종 있어요' : '사장님 계셔요';
    bubbles[s.id].style.display = jar || talk ? 'block' : 'none';
  });
}

// ═════════ 나와 반죽이 ═════════
// 반죽이 그림 (ui/banjuk.js). 발이 (0, 10)에 닿아요. w: 그림 너비
function banjuk(color, parent, w = 30) {
  const g = el('g', {}, parent), h = w * RATIO;
  el('image', { x: -w / 2, y: 10 - h, width: w, height: h, href: banjukSrc(color, true) }, g);
  return g;
}
// 나: 검은 원 + 흰 점. 바깥 고리가 숨 쉬듯 커졌다 작아져요
el('circle', { cx: 0, cy: 0, r: 11, fill: '#4A3527' }, gPlayer);
el('circle', { cx: 0, cy: 0, r: 4, fill: '#FCF7EB' }, gPlayer);
const ring = el('circle', { cx: 0, cy: 0, r: 16, fill: 'none', stroke: '#4A3527', 'stroke-width': 2, opacity: .35 }, gPlayer);

// 오늘의 반죽이: 걷는 동안만 한 마리가 따라와요. 걸을수록 커지고, 딱 좋을 때 반짝이고, 오래 걸으면 축 처져요
let doughColor = '#F3DDB3';
const doughBody = banjuk(doughColor, gDough, 38).firstChild;   // 색은 오늘 쓴 발효종을 따라가요
const sparkle = el('text', { x: 20, y: -26, 'text-anchor': 'middle', 'font-size': 12 }, gDough); sparkle.textContent = '✨';
gDough.style.display = 'none';
const paintDough = () => doughBody.setAttribute('href', banjukSrc(doughColor, true));
on('banjuk', paintDough);

// 옆으로는 화면에 보이는 동네 끝까지 걸을 수 있어요 (폰은 좁게, PC는 넓게 보여요)
const wrap = document.getElementById('mapWrap');
let seen = [0, MAP_W];   // 지금 화면에 보이는 왼쪽·오른쪽 끝
function measure() {
  if (svg.hasAttribute('hidden')) return;   // 실제 지도를 보는 동안은 그대로 둬요
  const m = svg.getScreenCTM(), r = wrap.getBoundingClientRect();
  if (m && m.a && r.width) seen = [(r.left - m.e) / m.a, (r.right - m.e) / m.a];
}
measure();
const clampX = x => Math.max(seen[0] + 10, Math.min(seen[1] - 10, x)), clampY = y => Math.max(10, Math.min(MAP_H - 10, y));
let pos = { x: clampX(+S.x || 200), y: clampY(+S.y || 500) }, target = null, walkPath = [], lastPetal = { ...pos };
const resetPath = () => { walkPath = Array.from({ length: 200 }, () => ({ ...pos })); };
resetPath();
const petalColors = Object.values(TILE);   // 걸은 자리에 업종 색 작은 네모가 남아요

// 키보드로 걷기: keyboard.js가 이 값을 바꿔요 (-1 ~ 1)
export const keyMove = { x: 0, y: 0 };

function toSvg(evt) { const p = svg.createSVGPoint(); p.x = evt.clientX; p.y = evt.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
export function goTo(p) {
  target = { x: clampX(p.x), y: clampY(p.y) };
  gTap.innerHTML = '';
  const c = el('rect', { x: target.x - 6, y: target.y - 6, width: 12, height: 12, fill: 'none', stroke: '#4A3527', 'stroke-width': 2 }, gTap);
  c.style.transformOrigin = `${target.x}px ${target.y}px`; c.style.transformBox = 'view-box';
  c.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 600, fill: 'forwards' });
  hideHint();
}
export function walkToShop(id) {
  const s = SHOPS.find(x => x.id === id); if (!s) return;
  S.cur = id; commit();
  goTo({ x: s.x, y: s.y + SHOP_FRONT });
}
svg.addEventListener('click', e => { if (S.mode !== 'real') goTo(toSvg(e)); });

let hintHidden = false;
export function hideHint() {
  if (hintHidden) return;
  hintHidden = true; document.getElementById('hint').classList.add('gone');
  const help = document.getElementById('keyHelp'); if (help) help.open = false;   // PC: 처음 걸으면 키보드 도움말을 접어요 (? 로 다시 열기)
}

// 빵집에서 만난 재료만 반죽이가 되어 따라와요 (화면이 붐비지 않게 최대 16마리). 김이나 원두는 반죽이가 되지 않아요
let folNodes = [];
export function followerColors(max) {
  const list = [];
  knownShops().filter(isBakery).forEach(s => peek(s.id).found.forEach(k => { const it = itemOf(s, k); if (it) list.push(it.c); }));
  return list.slice(0, max);
}
function rebuildFollowers() { gFol.innerHTML = ''; folNodes = followerColors(16).map(c => banjuk(c, gFol)); }

// ═════════ 매 프레임 ═════════
let last = performance.now(), t = 0;
function frame(now) {
  if (scene() !== 'street') { last = now; requestAnimationFrame(frame); return; }   // 부엌이나 가게 안에 있는 동안 골목은 쉬어요
  const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
  let moving = false;
  const before = { ...pos };
  if (cardOpen()) { /* 창이 떠 있는 동안은 걸음을 멈춰요. 닫으면 가던 길을 마저 가요 (발효종 카드를 읽기도 전에 빵이 구워지지 않게) */ }
  else if (S.mode !== 'real' && (keyMove.x || keyMove.y)) {
    target = null; hideHint();
    const len = Math.hypot(keyMove.x, keyMove.y);
    pos.x = clampX(pos.x + keyMove.x / len * SPEED * dt); pos.y = clampY(pos.y + keyMove.y / len * SPEED * dt);
    moving = true;
  } else if (target) {
    const dx = target.x - pos.x, dy = target.y - pos.y, d = Math.hypot(dx, dy), step = SPEED * dt;
    if (d <= step) { pos = { ...target }; target = null; stopped(); }
    else { pos.x += dx / d * step; pos.y += dy / d * step; }
    moving = true;
  }
  if (!cardOpen()) checkHome();
  if (moving) {
    onWalk(Math.hypot(pos.x - before.x, pos.y - before.y));
    walkPath.push({ ...pos }); if (walkPath.length > 260) walkPath.shift();
    if (Math.hypot(pos.x - lastPetal.x, pos.y - lastPetal.y) > 14) dropPetal();
  }
  const bob = moving ? Math.sin(t * 14) * 1.5 : 0;
  gPlayer.setAttribute('transform', `translate(${pos.x} ${pos.y + bob})`);
  ring.setAttribute('r', 16 + Math.sin(t * 3) * 1.5);
  folNodes.forEach((n, i) => {
    const h = walkPath[Math.max(0, walkPath.length - 1 - (i + 1) * 13)];
    const hop = moving ? Math.abs(Math.sin(t * 12 + i)) * -3 : Math.sin(t * 2 + i) * .8;
    n.setAttribute('transform', `translate(${h.x} ${h.y + 6 + hop})`);
  });
  const look = doughLook();
  gFol.style.display = look ? 'none' : '';
  gDough.style.display = look ? '' : 'none';
  if (look) {
    if (doughColor !== look.color) { doughColor = look.color; paintDough(); }
    const h = walkPath[Math.max(0, walkPath.length - 24)];
    const hop = moving ? Math.abs(Math.sin(t * 12)) * -3 : Math.sin(t * 2) * .8;
    gDough.setAttribute('transform', `translate(${h.x} ${h.y + 6 + hop}) scale(${look.sx.toFixed(3)} ${look.sy.toFixed(3)})`);
    sparkle.style.opacity = look.state === 'ready' ? (.55 + .45 * Math.sin(t * 6)).toFixed(2) : 0;
  }
  updateEnter(moving);
  requestAnimationFrame(frame);
}
// ═════════ 한 판 (walk.js) ═════════
// 우리 집을 벗어나면 시작, 걸은 거리만큼 부풀고, 공원·개천을 지나면 향이 묻고, 집에 돌아오면 구워요
const inRect = ([x, y, w, h]) => pos.x >= x && pos.x <= x + w && pos.y >= y && pos.y <= y + h;
const atHome = p => Math.hypot(p.x - HOME.x, p.y - HOME.y) <= RUN.homeR;
const goingHome = () => target ? atHome(target) : !(keyMove.x || keyMove.y);   // 집을 눌렀거나, 키보드를 놓고 멈췄거나
function onWalk(d) {
  if (S.mode === 'real') return;
  if (!S.run && !atHome(pos) && !(target && atHome(target)) && canStart()) start('distance');
  if (!isRunning('distance')) return;
  addDistance(d);
  addPoint(pos.x - HOME.x, pos.y - HOME.y);
  if (PARKS.some(inRect)) zoneScent('park');
  if (inRect(RIVER)) zoneScent('river');
}
// 집 앞을 지나가기만 하면 끝나지 않아요 (하루 하나뿐인 반죽이가 길을 지나다 구워지지 않게)
let away = false;   // 문을 나선 뒤 집 앞을 벗어났나
function checkHome() {
  if (S.mode === 'real') return;
  if (!atHome(pos)) { away = true; return; }
  if (!goingHome() || !(isRunning('distance') || (away && !S.run))) return;
  target = null; stopped();
  showScene('kitchen');   // 부엌을 먼저 깔고, 구웠으면 그 위에 빵이 떠요
  if (S.run) finish();
}
// 부엌에서 문을 열고 나왔을 때 서는 자리
export function standAtDoor() {
  pos = { x: clampX(HOME.x + 32), y: HOME.y + 14 }; target = null; away = false; resetPath(); stopped();
}

// 걸음을 멈춘 자리만 저장해요 (매 프레임 저장하지 않게)
export function stopped() { S.x = Math.round(pos.x); S.y = Math.round(pos.y); save(); }

function dropPetal() {
  lastPetal = { ...pos };
  const p = el('rect', { x: pos.x - 2.5 + (Math.random() * 6 - 3), y: pos.y + 6 + (Math.random() * 4 - 2), width: 5, height: 5, fill: petalColors[(Math.random() * petalColors.length) | 0] }, gTrail);
  p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 9000, fill: 'forwards' }).onfinish = () => p.remove();
}

// ═════════ 가게 근처: 들르기 ═════════
export function nearShop() {
  if (S.mode === 'real' || target || keyMove.x || keyMove.y) return null;
  return SHOPS.find(s => !isClosed(s.id) && Math.hypot(pos.x - s.x, pos.y - s.y) < SHOP_REACH) || null;
}
let enterKey = '', lastNear = null;
function updateEnter(moving) {
  const s = moving ? null : nearShop();
  const done = s ? doneHere(s) : false;
  const goHome = done && isRunning('distance');   // 걷는 중이면 막대를 '집으로'로 바꿔요 (폰에서는 막대가 우리 집을 가려서 눌러 갈 수 없어요)
  const key = S.mode + '|' + (s ? s.id + done + goHome : '');
  if (key === enterKey) return;      // 바뀐 게 있을 때만 화면을 고쳐요
  enterKey = key; emit('near');
  enterBtn.hidden = !s;
  // 가게 앞에 서면 내가 가게 이름 위에 서게 돼요. 그동안은 이름을 감춰요 (아래 막대와 위 칸에 나와 있어요)
  SHOPS.forEach(x => { shopNodes[x.id].label.style.opacity = s && s.id === x.id ? 0 : 1; });
  // 새 가게 앞에 도착했을 때 한 번만 그 가게를 골라 줘요 (서 있는 동안 다른 가게를 골라도 그대로 둬요)
  const arrived = s && s.id !== lastNear; lastNear = s ? s.id : null;
  if (!s) return;
  if (arrived && S.cur !== s.id) { S.cur = s.id; commit(); }
  enterBtn.textContent = goHome ? '집으로 돌아가기' : done ? '가게 안 둘러보기' : `${s.n} 들르기`;
  enterBtn.style.setProperty('--t', goHome ? '#F6E2B8' : TILE[s.id]);
}

export function visitNear() {
  const s = nearShop(); if (!s) return false;   // 가게 근처가 아니면 아무 일도 없어요
  if (doneHere(s) && isRunning('distance')) { goTo(HOME); return true; }
  if (doneHere(s)) { openShop(s); return true; }
  const got = visit(s); if (got) announceVisit(got);
  enterKey = '';
  return true;
}
enterBtn.addEventListener('click', visitNear);

// 안내 문구는 개천 위에 띄워요 (지도 크기가 바뀌면 다시 맞춰요)
const hintEl = document.getElementById('hint');
function placeHint() {
  const r = river.getBoundingClientRect(), w = wrap.getBoundingClientRect();
  if (r.height) hintEl.style.top = Math.round(r.top + r.height / 2 - w.top) + 'px';
}
// 화면 크기가 바뀌어 내가 화면 밖에 있게 되면 안으로 데려와요
new ResizeObserver(() => { placeHint(); measure(); if (!target) pos.x = clampX(pos.x); }).observe(wrap);

// ═════════ 시작 ═════════
on('change', () => { paintShops(); enterKey = ''; });
on('run', () => { enterKey = ''; });
on('followers', rebuildFollowers);
on('reset', () => { pos = { x: S.x, y: S.y }; target = null; resetPath(); rebuildFollowers(); });
paintShops(); rebuildFollowers();
requestAnimationFrame(frame);
