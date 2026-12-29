// 반죽이 산책 · 섬 장면 (잃어버린 것들이 모이는 섬) + 개천에 띄워 보내기
//
// 부엌 선반의 종이배를 누르면 와요. 식물을 누르면 추억 빵조각을 받아요. 받은 조각은 섬에서도 가방에서도 다시 꺼내 봐요.
// 등불꽃 = 내가 '문 닫았어요'를 누른 가게(S.closed). 유리병 = 다른 단골들의 추억(지어낸 예시).
import { tileOf } from './data/shops.js';
import { JAR_TASTES } from './data/jars.js';
import { ISLAND, PLANTS, LETTERS, FIRST_MEMORY } from './data/island.js';
import { canFloat, floatOf, breadOf, plantsOn, onTheWay, ripeOn, pickPiece, piecesFrom } from './core/island.js';
import { walkMemory, shopMemory } from './core/memory.js';
import { isBakery } from './core/jar.js';
import { S, on, commit, esc, today, peek, getShop } from './store.js';
import { newJarAt, takeSpoon } from './jar.js';
import { reopen, saveMemory, toggleMiss } from './game.js';
import { scene, showScene } from './scene.js';
import { openCard, closeCard } from './ui/card.js';
import { plantPic, piecePic, tuftPic, bottlePic, boatPic } from './ui/plants.js';
import { doughPic } from './ui/dough-pic.js';
import { toast } from './toast.js';

const el = document.getElementById('island'), box = document.getElementById('bread');
const plants = () => plantsOn(S.island, S.closed, today());
export const ripeCount = () => ripeOn(S.island, S.closed, today());

// ═════════ 섬 그리기 ═════════
// shopId: 방금 문 닫은 가게. 새로 핀 등불꽃 앞으로 가요
export function openIsland(shopId = null) {
  showScene('island');
  const bloom = shopId && plantBtn('shop:' + shopId);
  if (bloom) { bloom.scrollIntoView({ block: 'center' }); bloom.focus({ preventScroll: true }); }
}
const plantBtn = id => [...el.querySelectorAll('[data-plant]')].find(n => n.dataset.plant === id);
// 풀이 난 자리 (땅 크기에 대한 %)
const TUFTS = [[24, 14], [66, 12], [84, 34], [9, 44], [46, 48], [88, 66], [12, 78], [62, 86], [34, 90]];
const nameOf = p => p.shop ? getShop(p.shop).n : PLANTS[p.kind].n;
function say(list) {
  const ripe = list.filter(p => p.ripe).length, coming = onTheWay(S.island, today()).length;
  if (ripe) return ['추억이 빵조각으로 구워졌어요', '김이 나는 식물을 눌러 보세요.'];
  if (coming) return ['저기, 뭔가 떠내려와요', '개천에 띄운 반죽이는 내일이면 닿아요.'];
  return ['오늘은 조용해요', '너무 부푼 반죽이를 개천에 띄우면 여기로 흘러와요.'];
}
function render() {
  if (scene() !== 'island') return;
  const keep = el.contains(document.activeElement) ? document.activeElement.dataset.plant : null;
  const list = plants(), [head, sub] = say(list);
  el.innerHTML = `<header class="i-head"><h2>${ISLAND}</h2><p aria-live="polite"><b>${head}</b><span>${sub}</span></p></header>
    <div class="i-land"><div class="i-field">${TUFTS.map(([x, y], i) => `<i class="i-tuft" style="left:${x}%;top:${y}%">${tuftPic(i)}</i>`).join('')}${list.map(p => `<button class="i-plant" data-plant="${esc(p.id)}" aria-label="${esc(nameOf(p))}${p.ripe ? ', 새 추억 빵조각이 열렸어요' : p.bears ? ', 추억 빵조각' : ''}">
      ${plantPic(p.kind, { ...p, color: colorOfShop(p) })}<span>${esc(nameOf(p))}</span></button>`).join('')}</div>
      <div class="i-shore"><button class="i-bottle" data-i="letters">${bottlePic()}<span>유리병 편지</span></button>
      ${onTheWay(S.island, today()).length ? `<div class="i-coming" aria-hidden="true">${boatPic('')}${doughPic({ color: colorOf(onTheWay(S.island, today())[0]), state: 'over', sx: 1.3, sy: .8 })}</div>` : ''}</div></div>
    <button class="i-door" data-i="home">종이배 타고 부엌으로</button>`;
  if (keep) plantBtn(keep)?.focus({ preventScroll: true });
}
const colorOf = d => (JAR_TASTES[d.taste] || JAR_TASTES.mild).color;
const colorOfShop = p => p.shop ? tileOf(getShop(p.shop)) : undefined;

// ═════════ 추억 빵조각 ═════════
const close = '<button class="btn on" data-act="closeBread">닫기</button>';
const breadOfPlant = p => p.dough ? breadOf(p.dough, S.breads) : null;
function memoryOf(p) {
  if (p.shop) return shopMemory({ shop: getShop(p.shop), record: peek(p.shop), closed: S.closed[p.shop], breads: S.breads, today: today() });
  return p.dough ? walkMemory(p.dough, breadOfPlant(p), today()) : FIRST_MEMORY;
}
const picOf = (p, hot) => piecePic(p.kind, { hot, path: breadOfPlant(p)?.path, color: colorOfShop(p) });
// 가방에 보여 줄 조각들
export const myPieces = () => piecesFrom(S.island, S.closed, today()).map(p => ({ id: p.id, name: memoryOf(p).name, pic: picOf(p) }));

function openPlant(id) {
  const p = plants().find(x => x.id === id); if (!p) return;
  if (p.bears) return openPiece(p, receive(p) ? 'new' : 'island');
  const k = PLANTS[p.kind];
  openCard(`<div class="i-pic">${plantPic(p.kind)}</div><h2 id="breadTitle">${k.n}</h2><p class="b-note">${k.line}</p><p class="b-sub">원래부터 섬에 살던 식물이에요.</p>${close}`);
}
// 조각 받기. 문 닫은 빵집의 발효종은 우리 집 선반에서 계속 자라요 (발효종을 못 받은 예전 기록이면 이때 옮겨 와요)
function receive(p) {
  if (!pickPiece(S.island, S.closed, p.id, today())) return false;
  const shop = p.shop && getShop(p.shop);
  if (shop && peek(p.shop).visits && newJarAt(shop)) takeSpoon(shop);
  commit(); return true;
}
// where: 'new' 방금 받았어요 · 'island' 섬에서 다시 봐요 · 'bag' 가방에서 꺼냈어요
function openPiece(p, where) {
  const k = PLANTS[p.kind], m = memoryOf(p), shop = p.shop && getShop(p.shop), bag = where === 'bag';
  const lines = shop && isBakery(shop) && !newJarAt(shop) ? [...m.lines, '이 집 발효종은 지금도 우리 부엌에서 자라요.'] : m.lines;
  openCard(`<p class="b-day">${k.n}에서 구워진 ${k.bread} 조각</p><h2 id="breadTitle">${esc(m.name)}의 추억</h2>
    <div class="i-pic${shop ? ' low' : ''}">${picOf(p, true)}</div>
    <div class="i-memo">${lines.map(t => `<p class="b-note">${esc(t)}</p>`).join('')}</div>
    ${shop ? `<label for="goneNote">나의 추억</label>
    <textarea id="goneNote" maxlength="200" placeholder="뭘 먹었는지, 사장님이 뭐라고 하셨는지…">${esc(S.closed[p.shop].note)}</textarea>
    <button class="btn on" data-lamp="save" data-id="${esc(p.shop)}">빵조각에 담기</button>` : ''}
    ${bag ? '' : `<p class="b-return">${where === 'new' ? '부엌의 가방에 넣어 뒀어요. 언제든 다시 꺼내 볼 수 있어요.' : k.line}</p>`}
    ${shop && !bag ? `<button class="btn" data-lamp="undo" data-id="${esc(p.shop)}">잘못 눌렀어요 · 아직 영업 중</button>` : ''}
    <button class="btn${shop ? '' : ' on'}" ${bag ? 'data-k="bag">가방으로 돌아가기' : 'data-act="closeBread">닫기'}</button>`, bag ? '[data-k="bag"]' : undefined, 'island-scene');
}

// ═════════ 유리병 편지: 다른 단골들의 추억 (예시) ═════════
const missCount = g => g.miss + (S.missed[g.id] ? 1 : 0);
function openLetters() {
  openCard(`<div class="i-pic low">${bottlePic()}</div><h2 id="breadTitle">유리병 편지</h2><p class="b-sub">다른 단골들이 띄워 보낸 추억이에요. 지금은 지어낸 예시예요.</p>
    ${LETTERS.map(g => `<button class="i-letter" data-letter="${g.id}"><b>${esc(g.name)}</b><small>${g.years} · ${missCount(g)}명이 그리워해요</small></button>`).join('')}${close}`);
}
function openLetter(id) {
  const g = LETTERS.find(x => x.id === id), mine = !!S.missed[id];
  openCard(`<p class="b-day">${g.years} · ${esc(g.addr)} · 지금은 ${esc(g.now)} · 예시</p><h2 id="breadTitle">${esc(g.name)}</h2>
    ${g.notes.map(n => `<blockquote class="g-note"><p>${esc(n.text)}</p><span>${esc(n.who)} · ${n.badge}</span></blockquote>`).join('')}
    <div class="g-line-list">${g.timeline.map(t => `<div class="g-step ${t.cur ? 'cur' : ''}"><i></i><div><span>${t.when}</span><b>${esc(t.name)}</b></div></div>`).join('')}</div>
    <button class="btn on" data-miss="${id}" aria-pressed="${mine}">${mine ? '그리워하는 중' : '나도 그리워요'} · ${missCount(g)}명</button>
    <button class="btn" data-i="letters">다른 편지 보기</button><button class="btn" data-act="closeBread">닫기</button>`, `[data-miss]`);
}

// ═════════ 개천에 띄워 보내기 (너무 부푼 날, 오븐 앞에서) ═════════
let leaving = null;
// 물길은 왼쪽에서 오른쪽으로. 배는 다리 밑으로 지나가요 (자리는 css의 .r-*)
const hillPic = () => '<svg class="r-hill" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q60 4 130 24 T260 18 T400 26 V60 H0Z" fill="#BFD49A"/><path d="M0 30 Q60 4 130 24 T260 18 T400 26" fill="none" stroke="#6B4A33" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>';
const bridgePic = () => `<svg class="r-bridge" viewBox="0 0 90 220" preserveAspectRatio="none" aria-hidden="true"><path d="M12 6 H78 V214 H12Z" fill="#E8CFA6" stroke="#6B4A33" stroke-width="2"/><path d="${Array.from({ length: 11 }, (_, i) => `M12 ${24 + i * 18} H78`).join(' ')}" stroke="#C9A876" stroke-width="2.5"/><path d="M8 0 V220 M82 0 V220" stroke="#6B4A33" stroke-width="10" stroke-linecap="round"/><path d="M8 1 V219 M82 1 V219" stroke="#C98F5E" stroke-width="6.5" stroke-linecap="round"/></svg>`;
export function openRiver(bread) {
  if (!canFloat(bread)) return;
  leaving = bread;
  openCard(`<div class="r-art">${hillPic()}<div class="r-water"></div><div class="r-boat">${boatPic('r-paper')}${doughPic({ color: colorOf(bread), state: 'over', sx: 1.3, sy: .8 })}</div>${bridgePic()}</div>
    <div class="r-text" aria-live="polite"><h2 id="breadTitle">종이배에 태웠어요</h2><p class="b-note">너무 부푼 반죽이가 물 위에서 살짝 흔들려요.</p></div>
    <button class="btn on" data-i="letGo">손 놓기</button><button class="btn" data-act="closeBread">그냥 데리고 있기</button>`, '[data-i="letGo"]', 'river-scene');
}
function letGo() {
  if (!canFloat(leaving)) return;
  leaving.floated = true; S.island.drift.push(floatOf(leaving, today())); leaving = null; commit();
  box.querySelector('.r-art').classList.add('go');
  box.querySelector('.r-text').innerHTML = '<h2 id="breadTitle">잘 가, 반죽이</h2><p class="b-note">다리 밑을 지나 멀리 흘러가요. 이 물은 어디에 닿을까요?</p>';
  box.querySelector('[data-i="letGo"]').remove();
  const b = box.querySelector('[data-act="closeBread"]'); b.textContent = '부엌으로 돌아가기'; b.classList.add('on'); b.focus({ preventScroll: true });
}

// ═════════ 누르기 ═════════
const DO = { letters: openLetters, home: () => showScene('kitchen'), letGo };
function onClick(e) {
  const t = e.target.closest('[data-i],[data-plant],[data-piece],[data-letter],[data-miss],[data-lamp]'); if (!t) return;
  const d = t.dataset;
  if (d.i) return DO[d.i]();
  if (d.plant) return openPlant(d.plant);
  if (d.piece) return openPiece(plants().find(p => p.id === d.piece), 'bag');
  if (d.letter) return openLetter(d.letter);
  if (d.miss) { toggleMiss(d.miss); return openLetter(d.miss); }
  if (d.lamp === 'save') { saveMemory(d.id, document.getElementById('goneNote').value.trim()); closeCard(); toast('🏮', '추억을 빵조각에 담았어요', '이 기기에만 저장돼요'); }
  if (d.lamp === 'undo') {
    if (S.closed[d.id].note && !confirm('여기 담은 글도 같이 지워져요. 다시 영업 중으로 돌려놓을까요?')) return;
    reopen(d.id); closeCard(); toast('🏠', '다시 영업 중으로 돌려놨어요', '내 단골에 다시 보여요');
  }
}
el.addEventListener('click', onClick);
box.addEventListener('click', onClick);
el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); showScene('kitchen'); } });
on('change', render);
on('scene', s => { if (s === 'island') { render(); el.scrollTop = 0; el.focus({ preventScroll: true }); } });
