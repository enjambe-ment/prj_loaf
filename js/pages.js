// 반죽이 산책 · 큰 탭 바꾸기 (산책 · 내 단골 · 발견) + 내 단골 · 발견 페이지
//
// 내 단골: 들른 날짜로 단골 지수를 계산해요 (계산은 game.js의 dangolScore).
// 발견: 아직 안 가본 가게. 찜한 곳 → 동네 가게 → 체인 → 프랜차이즈 → 가까운 순서.
import { SHOPS, GRADE, GRAY, tileOf, shapeSvg, shapeColor } from './data/shops.js';
import { S, peek, on, commit, esc, getShop, knownShops } from './store.js';
import { toast } from './toast.js';
import { dangolScore, myShopIds, markClosed, toggleWish, SEASONS } from './game.js';
import { walkToShop } from './demo-map.js';
import { getMe, distM, focusPlace, relayout } from './real-map.js';
import { openIsland } from './island.js';
import { showScene } from './scene.js';

export const pageEl = document.getElementById('page');
const navBtns = [...document.querySelectorAll('#appNav [data-view]')];
let view = 'walk', mineId = null, findKind = 'all', findLocalOnly = false;

// ═════════ 탭 바꾸기 ═════════
const RENDER = { mine: renderMine, find: renderFind };
export function showView(v, { keepScroll } = {}) {
  view = v;
  pageEl.hidden = v === 'walk';
  document.body.dataset.view = v;
  navBtns.forEach(b => b.setAttribute('aria-current', b.dataset.view === v ? 'page' : 'false'));
  if (RENDER[v]) RENDER[v]();
  if (v === 'walk') relayout();
  if (!keepScroll) pageEl.scrollTop = 0;
}
navBtns.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
// 기록이 바뀌면 보고 있는 페이지를 다시 그려요 (스크롤은 그대로)
on('change', () => {
  const typing = pageEl.contains(document.activeElement) && /^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName);
  if (RENDER[view] && !typing) RENDER[view]();
});

// 골목으로 나가서 그 가게를 골라 둬요 (데모 지도면 걸어가고, 실제 지도면 지도를 옮겨요)
function goToShop(id) {
  if (!S.places[id]) { showView('walk'); showScene('street'); walkToShop(id); return; }
  if (S.mode !== 'real') { toast('🗺️', '실제 지도의 가게예요', '골목 오른쪽 위 ‘실제 위치로’를 켜면 지도에서 볼 수 있어요'); return; }
  showView('walk'); showScene('street'); S.cur = id; commit(); focusPlace(id);
}

// ═════════ 내 단골 ═════════
function renderMine() {
  const list = myShopIds().map(dangolScore).sort((a, b) => b.score - a.score);
  if (!list.length) {
    pageEl.innerHTML = `<header class="p-head"><h1>내 단골</h1><p>들른 날짜가 쌓이면 가게마다 단골 지수가 생겨요.</p></header>
      <div class="tile empty" style="--t:${GRAY}">${shapeSvg('bakery', '#fff')}<h3>아직 들른 가게가 없어요</h3>
      <button class="cat link-btn" data-act="walk">골목에 나가 가게에 들러 보세요 →</button></div>`;
    return;
  }
  const f = list.find(d => d.id === mineId) || list[0], shop = getShop(f.id), x = peek(f.id);
  const bar = (label, val, max) => `<div class="m-bar"><span>${label}</span><div role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${val}"><i style="width:${Math.round(100 * val / max)}%"></i></div><em>${val}</em></div>`;
  const left = SEASONS.filter((n, i) => !f.seasons[i]);
  const made = shop.recipes.filter(r => x.made[r.k]).length;
  const cycle = f.mean ? `보통 ${Math.round(f.mean)}일마다` : '';
  const lastTxt = f.since === 0 ? '오늘 다녀옴' : `마지막 ${f.since}일 전`;
  const g = GRADE[shop.grade] || GRADE.local;
  pageEl.innerHTML = `<header class="p-head"><h1>내 단골</h1><p>많이 간 곳보다 오래, 꾸준히 간 곳이 높아요.</p></header>
    <div class="mine-wrap">
    <div class="mine-main">
      <div class="tile hero" style="--t:${tileOf(shop)}">${shapeSvg(shop.kindId, shapeColor(shop))}
        <div class="t-top"><span class="score" aria-label="단골 지수 ${f.score}점">${f.score}</span><h3>${esc(shop.n)}</h3></div>
        <span class="cat">${shop.kind} · ${g.n} · ${x.visits}번 · ${Math.max(1, Math.round(f.months))}개월째</span>
        <div class="t-acts"><button data-act="go"><i aria-hidden="true">⌖</i>지도에서 보기</button><button data-act="closed"><i aria-hidden="true">✕</i>문 닫았어요</button></div></div>
      <p class="m-cycle ${f.overdue ? 'warn' : ''}">${[cycle, lastTxt].filter(Boolean).join(' · ')}${f.overdue ? ' — 평소보다 오래 안 갔어요' : ''}</p>
      <section class="m-sec"><h2>단골 지수 ${f.score}</h2>
        ${bar('방문 횟수', f.p.freq, 35)}${bar('함께한 기간', f.p.span, 25)}${bar('꾸준함', f.p.steady, 20)}${bar('최근 방문', f.p.recent, 10)}${bar('알아봐 줌', f.p.known, 10)}</section>
      <section class="m-sec"><h2>사계절 단골 <small>${left.length ? (left.length === 1 ? left[0] + '만 남았어요' : (4 - left.length) + '/4') : '달성'}</small></h2>
        <div class="m-seasons">${SEASONS.map((n, i) => `<i class="${f.seasons[i] ? 'on' : ''}" style="--t:${tileOf(shop)}">${n}</i>`).join('')}</div></section>
      <section class="m-sec"><h2>이 가게 메뉴 도감 <small>${made}/${shop.recipes.length}</small></h2>
        <div class="m-menus">${shop.recipes.map(r => `<i class="${x.made[r.k] ? 'on' : ''}" style="--t:${tileOf(shop)}">${x.made[r.k] ? r.n : '???'}</i>`).join('')}</div></section>
    </div>
    <section class="m-sec mine-list"><h2>자주 가는 곳</h2>
      ${list.map(d => { const s = getShop(d.id); return `<button class="m-item ${d.id === f.id ? 'on' : ''}" data-pick="${esc(d.id)}" aria-pressed="${d.id === f.id}"><i style="--t:${tileOf(s)}">${d.score}</i><span><b>${esc(s.n)}</b><small>${s.kind} · ${peek(d.id).visits}번</small></span><small>${d.since === 0 ? '오늘' : d.since + '일 전'}</small></button>`; }).join('')}
    </section>
    </div>
    <p class="p-foot">지수는 이 기기에 남은 방문 날짜로 계산해요. 실제 지도에서는 가게 50m 안에서 들렀을 때만 방문이 쌓여요.</p>`;
  pageEl.dataset.mineShop = f.id;
}

// ═════════ 발견 ═════════
function renderFind() {
  const rank = { local: 0, branch: 1, franchise: 2 }, me = getMe();
  const dist = s => (S.mode === 'real' && me && s.lat) ? distM(me, s) : null;
  const list = knownShops().filter(s => peek(s.id).visits === 0)
    .filter(s => findKind === 'all' || s.kindId === findKind)
    .filter(s => !findLocalOnly || s.grade === 'local')
    .sort((a, b) => (S.wish[b.id] ? 1 : 0) - (S.wish[a.id] ? 1 : 0) || rank[a.grade] - rank[b.grade] || (dist(a) || 0) - (dist(b) || 0));
  const chips = [['all', '전체'], ...SHOPS.map(s => [s.id, s.kind])];
  const empty = S.mode !== 'real' && !list.length ? '데모 지도의 가게는 다 가 봤어요. 골목 오른쪽 위 ‘실제 위치로’를 켜면 내 주변 가게가 여기 떠요.'
    : !list.length ? '이 조건에서 안 가본 가게가 없어요.' : '';
  pageEl.innerHTML = `<header class="p-head"><h1>발견</h1><p>아직 안 가본 가게. 그 가게에만 있는 재료가 나오는 동네 가게부터 보여줘요. 회색은 프랜차이즈예요.</p></header>
    <div class="p-filter" role="group" aria-label="업종 고르기">${chips.map(([k, n]) => `<button data-kind="${k}" aria-pressed="${findKind === k}">${n}</button>`).join('')}
      <button data-act="localOnly" aria-pressed="${findLocalOnly}">동네 가게만</button></div>
    ${empty ? `<div class="tile empty" style="--t:${GRAY}"><h3>${empty}</h3></div>` : ''}
    <div class="t-grid find-grid">${list.slice(0, 30).map((s, i) => { const g = GRADE[s.grade] || GRADE.local, d = dist(s), w = !!S.wish[s.id]; return `<article class="tile ${i === 0 ? 'wide' : ''}" style="--t:${tileOf(s)}">${shapeSvg(s.kindId, shapeColor(s))}
      <h3>${esc(s.n)}</h3>
      <p class="t-sub">${s.special.length ? '여기서만 · ' + s.special.join(', ') : '어느 지점이나 같은 재료'}</p>
      <span class="cat">${s.kind} · ${g.n}${d != null ? ' · ' + (d < 1000 ? Math.round(d) + 'm' : (d / 1000).toFixed(1) + 'km') : ''}</span>
      <div class="t-acts"><button data-go="${esc(s.id)}"><i aria-hidden="true">⌖</i>지도</button><button data-wish="${esc(s.id)}" aria-pressed="${w}"><i aria-hidden="true">${w ? '★' : '☆'}</i>${w ? '가볼 곳' : '찜'}</button></div></article>`; }).join('')}</div>
    <p class="p-foot">‘찐단골이 많이 모인 곳’ 순위는 여러 사람의 기록이 모여야 만들 수 있어서, 서버가 생기면 붙일게요.</p>`;
}

// ═════════ 클릭 (페이지 하나에 한 번만 달아요) ═════════
pageEl.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset;
  if (d.pick) { mineId = d.pick; renderMine(); pageEl.scrollTop = 0; }
  else if (d.kind) { findKind = d.kind; renderFind(); }
  else if (d.wish) toggleWish(d.wish);
  else if (d.go) goToShop(d.go);
  else if (d.act === 'localOnly') { findLocalOnly = !findLocalOnly; renderFind(); }
  else if (d.act === 'walk') showView('walk');
  else if (d.act === 'go') goToShop(pageEl.dataset.mineShop);
  else if (d.act === 'closed') {
    const id = pageEl.dataset.mineShop, shop = getShop(id);
    if (!confirm(`${shop.n}이(가) 문을 닫았나요? 섬에 등불꽃으로 옮겨서 기록을 남겨둘게요.`)) return;
    mineId = null; markClosed(id); showView('walk'); openIsland(id);
  }
});
