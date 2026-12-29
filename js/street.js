// 반죽이 산책 · 골목 장면에서 지도 위에 뜨는 것 (반죽이 상태, 부엌으로, 지금 앞에 있는 가게)
import { S, on, esc, cur, peek, tierOf } from './store.js';
import { tileOf } from './data/shops.js';
import { SCENTS } from './data/flavors.js';
import { RUN_SAY } from './data/weather-rules.js';
import { runMinutes, runNow, isRunning } from './walk.js';
import { nearShop } from './demo-map.js';
import { openShop } from './shop-scene.js';

const runChip = document.getElementById('runChip'), homeBtn = document.getElementById('homeBtn'), shopChip = document.getElementById('shopChip');

export function renderStreet() {
  const real = S.mode === 'real', r = S.run;
  homeBtn.hidden = !!r;   // 산책 중에는 걸어서 돌아가요
  runChip.hidden = !r;
  if (r) {
    const st = runNow(), wrongMap = real !== isRunning('wall');
    runChip.className = 'chip ' + st;
    runChip.innerHTML = wrongMap ? `${real ? '데모 지도' : '실제 위치'}에서 나선 산책이에요. 그 지도로 돌아가서 끝내요`
      : `<b>${RUN_SAY[st][0]}</b> <small>${Math.floor(runMinutes())}분${r.scents.map(s => ` <span title="${esc(SCENTS[s.tag].n)}">${SCENTS[s.tag].e}</span>`).join('')}</small>`;
  }
  // 실제 지도: 고른 가게. 데모 지도: 바로 앞에 선 가게 (말풍선 대신 이름표)
  const shop = real ? cur() : nearShop();
  shopChip.hidden = !shop || (real && !shop.real);
  if (shopChip.hidden) return;
  shopChip.style.setProperty('--t', tileOf(shop));
  shopChip.innerHTML = `${esc(shop.n)} <small>${tierOf(peek(shop.id).visits)} · ${peek(shop.id).visits}번 ›</small>`;
  shopChip.setAttribute('aria-label', `${shop.n} 가게 안 보기`);
}
shopChip.addEventListener('click', () => openShop(S.mode === 'real' ? cur() : nearShop() || cur()));
on('change', renderStreet); on('run', renderStreet); on('near', renderStreet);
