// 반죽이 산책 · 도감: 업종별로 모아요. 데모·실제 지도, 문 닫은 가게까지 모든 기록을 합쳐요
import { SHOPS } from '../data/shops.js';
import { S, kindOf } from '../store.js';

export function bookGrid() {
  const madeOf = (kind, rk) => Object.keys(S.shops).filter(id => kindOf(id) === kind).reduce((a, id) => a + (S.shops[id].made[rk] || 0), 0);
  const total = SHOPS.reduce((a, s) => a + s.allRecipes.length, 0), got = SHOPS.reduce((a, s) => a + s.allRecipes.filter(r => madeOf(s.id, r.k)).length, 0);
  return `<p class="b-sub">가게 안에서 만든 메뉴 ${got}/${total}</p>` + SHOPS.map(s => `<h3 class="book-h">${s.kind}</h3><div class="grid">${s.allRecipes.map(r => {
    const m = madeOf(s.id, r.k);
    return m ? `<div class="slot made"><div class="e" aria-hidden="true">${r.e}</div><b>${r.n}</b><span>${m}번</span></div>`
             : `<div class="slot locked"><div class="e" aria-hidden="true">❔</div><b>???</b><span>아직</span></div>`;
  }).join('')}</div>`).join('');
}
