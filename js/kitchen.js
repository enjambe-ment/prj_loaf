// 반죽이 산책 · 부엌 장면 (나서기 전 · 돌아온 뒤)
// 탭 대신 물건을 눌러요: 창문(날씨) · 벽 쪽지(주문) · 선반 항아리(발효종) · 가방 · 공책(도감) · 액자(내 단골) · 지도(발견) · 종이배(섬)
import { S, on, esc, commit, today, nowDate, dayLabel, timeLabel, peek, getShop, resetAll, DEV } from './store.js';
import { scene, showScene } from './scene.js';
import { getWeather } from './weather-api.js';
import { todayBread, start, canStart, isRunning, devWalk, finish } from './walk.js';
import { DOUGH_HINT } from './data/weather-rules.js';
import { JAR_TASTES } from './data/jars.js';
import { mainTaste } from './core/jar.js';
import { currentJar, pickJar } from './jar.js';
import { orderCard, orderMini, toggleWord } from './ui/order-card.js';
import { jarsShelf } from './ui/jars.js';
import { doughPic } from './ui/dough-pic.js';
import { crumbSvg } from './ui/crumb.js';
import { windowPic, bagPic, bookPic, framePic, mapPic } from './ui/things.js';
import { boatPic } from './ui/plants.js';
import { showBread, showStory } from './ui/bread.js';
import { openCard, closeCard, cardOpen } from './ui/card.js';
import { waitingBread } from './order.js';
import { bookGrid } from './ui/book.js';
import { showView } from './pages.js';
import { openIsland, ripeCount, myPieces } from './island.js';
import { standAtDoor } from './demo-map.js';
import { setMode, relayout } from './real-map.js';
import { toast } from './toast.js';

const el = document.getElementById('kitchen'), noteBtn = document.getElementById('noteBtn');

// ═════════ 그리기 ═════════
const SHELF = [['bag', '가방', bagPic], ['book', '도감', bookPic], ['mine', '내 단골', framePic], ['find', '발견', mapPic], ['isle', '섬', boatPic]];
function talk() {
  const b = todayBread(), w = getWeather(), d = w.dough;
  if (b) return `<b>${esc(b.order && b.order.result === 'hidden' ? '숨은 빵, 엄마빵!' : b.tier)}</b><span>내일 새 날씨로 새 반죽이를 만들어요.</span>`;
  if (w.status === 'loading') return '<b>창밖을 보는 중…</b>';
  if (d.rest) return `<b>${esc(d.rest.text)}</b><span>오늘은 쉬어도 괜찮아요. 걷는다면 짧게 걸어요.</span>`;
  return `<b>${esc(d.name)}</b><span>${[DOUGH_HINT.temp[d.temp], DOUGH_HINT.hum[d.hum], DOUGH_HINT.sky[d.sky]].filter(Boolean).join(' ')}</span>`;
}
function render() {
  if (scene() !== 'kitchen') return;
  const keep = el.contains(document.activeElement) ? document.activeElement.dataset : null;
  const b = todayBread(), w = getWeather(), scroll = el.querySelector('.jars-shelf')?.scrollLeft || 0;
  el.innerHTML = `<h2 class="sr-only">우리 집 부엌</h2>
    <button class="k-menu" data-k="menu" aria-label="설정">⋯</button>
    <div class="k-window">${windowPic(w.dough.sky)}<p>${dayLabel(today())}<br><small>${w.here ? '내 동네 날씨' : '서울 날씨'}</small></p></div>
    <div class="k-note">${orderCard()}</div>
    ${jarsShelf()}
    <div class="k-shelf">${SHELF.map(([k, n, pic]) => `<button data-k="${k}"${k === 'isle' && ripeCount() ? ' class="ripe" aria-label="섬, 새 추억 빵조각이 기다려요"' : ''}>${pic()}<span>${n}</span></button>`).join('')}</div>
    <div class="k-table">
      <p class="k-say">${talk()}</p>
      ${b ? `<button class="k-bread" data-act="showBread" aria-label="오늘 구운 빵 다시 보기">${crumbSvg(b)}</button>` : doughPic({ color: JAR_TASTES[mainTaste(currentJar())].color, sx: 1.3, sy: 1.3 })}
    </div>
    <button class="k-door" data-k="door">${isRunning() ? '골목으로 돌아가기' : b ? '골목 구경하러 나가기' : '문 열고 산책 나가기'}</button>`;
  el.querySelector('.jars-shelf').scrollLeft = scroll;
  const again = keep && [...el.querySelectorAll('button')].find(n => ['k', 'jar', 'word', 'act'].some(k => keep[k] && n.dataset[k] === keep[k]) && (!keep.jar || n.dataset.jar === keep.jar) && (!keep.word || n.dataset.word === keep.word));
  if (again) again.focus({ preventScroll: true });
}
function renderNote() { noteBtn.innerHTML = orderMini(); }

// ═════════ 펼쳐 보는 것들 ═════════
const close = '<button class="btn on" data-act="closeBread">닫기</button>';
function openBag() {
  const mine = Object.keys(S.shops).filter(id => S.shops[id].visits > 0 && getShop(id).id === id).map(id => {
    const shop = getShop(id), x = peek(id), have = shop.items.filter(i => x.inv[i.k]);
    return have.length ? `<h3 class="book-h">${esc(shop.n)}</h3><div class="grid">${have.map(i => `<div class="slot" style="background:${i.c}55"><div class="e" aria-hidden="true">${i.e}</div><b>${i.n}</b><span>×${x.inv[i.k]}</span></div>`).join('')}</div>` : '';
  }).join('');
  const memo = myPieces(), pieces = memo.length ? `<h3 class="book-h">추억 빵조각</h3><div class="grid">${memo.map(p => `<button class="slot isle" data-piece="${esc(p.id)}">${p.pic}<b>${esc(p.name)}</b></button>`).join('')}</div>` : '';
  openCard(`<h2 id="breadTitle">가방</h2>${pieces}${mine || (memo.length ? '' : '<p class="b-sub">아직 비어 있어요. 골목의 가게에 들르면 재료가 하나씩 들어와요.</p>')}
    <p class="note">재료는 그 재료를 받은 가게 안에서 메뉴로 만들 수 있어요.</p>${close}`);
}
export function openMenu() {
  const pc = document.body.dataset.layout === 'pc', b = (k, n) => `<button class="link" data-m="${k}">${n}</button>`;
  openCard(`<h2 id="breadTitle">설정</h2><div class="links">
    <a class="link" href="../?v=${pc ? 'm' : 'pc'}">${pc ? '모바일' : 'PC'} 화면으로 보기</a>${b('reset', '처음부터 다시')}
    ${DEV ? `<p class="note">개발용</p>${b('nextDay', '하루 지나기')}${b('nextHours', '3시간 지나기')}${isRunning() ? b('walk10', '10분 걸은 걸로') + b('home', '바로 집에 돌아온 걸로') : ''}` : ''}</div>${close}`);
}
const openNote = () => openCard(`<h2 id="breadTitle" class="sr-only">오늘의 주문</h2><div class="k-note">${orderCard()}</div>${close}`);

const MENU = {
  reset() { if (confirm('모은 재료와 기록을 모두 지울까요?')) { closeCard(); resetAll(); setMode('demo'); showScene('kitchen'); } },
  nextDay() { closeCard(); S.dayOffset += 1; commit(); toast('🌙', '하루가 지났어요', today()); },
  nextHours() { closeCard(); S.hourOffset += 3; commit(); toast('⏰', '3시간이 지났어요', `${today()} ${timeLabel(nowDate())}`); },
  walk10() { closeCard(); devWalk(10); },
  home() { closeCard(); if (S.run.clock === 'distance' && S.run.walkedMin < 1) devWalk(1); finish(); }
};
const THINGS = {
  menu: openMenu, bag: openBag,
  book: () => openCard(`<h2 id="breadTitle">도감</h2>${bookGrid()}${close}`),
  mine: () => showView('mine'), find: () => showView('find'), isle: () => openIsland(),
  door: goOut
};
// 문 열기: 데모 지도는 집을 벗어나면 산책이 시작되고, 실제 지도는 문을 여는 순간 시작돼요
function goOut() {
  showScene('street');
  if (S.mode === 'real') { relayout(); if (canStart()) start('wall'); }
  else if (!isRunning('distance')) standAtDoor();
}

// 부엌, 골목의 쪽지, 쪽지 창에서 같이 쓰는 단추
function onAct(e) {
  const t = e.target.closest('[data-k],[data-act],[data-m]'); if (!t) return;
  const { k, act, m } = t.dataset;
  if (m) return MENU[m]();
  if (k) return THINGS[k]();
  if (act === 'showBread' && todayBread()) showBread(todayBread());
  if (act === 'giveBread' && waitingBread()) showBread(waitingBread());
  if (act === 'readStory') showStory();
  if (act === 'jar') pickJar(t.dataset.jar);
  if (act === 'word') {
    toggleWord(t.dataset.word); render();
    const box = document.querySelector('#bread .k-note');
    if (cardOpen() && box) { box.innerHTML = orderCard(); box.querySelector(`[data-word="${t.dataset.word}"]`).focus(); }
  }
}
el.addEventListener('click', onAct);
document.getElementById('bread').addEventListener('click', onAct);
noteBtn.addEventListener('click', openNote);
document.getElementById('menuBtn').addEventListener('click', openMenu);
document.getElementById('homeBtn').addEventListener('click', () => showScene('kitchen'));

const both = () => { render(); renderNote(); };
on('change', both); on('run', both); on('weather', both); on('banjuk', render);
on('scene', s => { if (s === 'kitchen') { render(); el.scrollTop = 0; el.focus({ preventScroll: true }); } });
on('home', () => showScene('kitchen'));
