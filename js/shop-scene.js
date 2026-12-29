// 반죽이 산책 · 가게 안 장면 (들르면 받은 것이 크게 보여요) + 재료 · 만들기 · 사장님 탭, 사장님 화면(개발용)
import { TIERS, GRADE, itemOf, tileOf, shapeSvg, shapeColor } from './data/shops.js';
import { S, peek, on, commit, esc, cur, today, tierOf, ownerCode, DEV } from './store.js';
import { baking, make, canMake, lockedBy, talkStatus, tryCode, cycleGrade, slotTitle, BAKE_MS } from './game.js';
import { FLAGS } from './flags.js';
import { JAR_TASTES } from './data/jars.js';
import { isBakery, jarName, mainTaste } from './core/jar.js';
import { jarPic } from './ui/jars.js';
import { scene, showScene } from './scene.js';
import { toast } from './toast.js';

const $ = id => document.getElementById(id);
const panel = $('panel'), room = $('shop');
const OFF = [...(FLAGS.recipes ? [] : ['make']), ...(FLAGS.ownerCode ? [] : ['talk'])];   // flags.js에서 끈 탭
document.querySelectorAll('.tabs [role=tab]').forEach(b => { if (OFF.includes(b.dataset.tab)) b.hidden = true; });
const tabBtns = [...document.querySelectorAll('.tabs [role=tab]')].filter(b => !b.hidden);
let tab = 'bag', got = null;

// got: 방금 들러서 받은 것 (game.js visit()). 없으면 그냥 둘러보는 거예요
export function openShop(shop, gift = null) {
  got = gift; tab = 'bag';
  if (S.cur !== shop.id) { S.cur = shop.id; commit(); }
  showScene('shop'); selectTab('bag'); render();
  room.scrollTop = 0; panel.scrollTop = 0;
  $('leaveBtn').focus({ preventScroll: true });
}
on('visited', g => openShop(g.shop, g));
const leave = () => showScene('street');
$('leaveBtn').addEventListener('click', leave);
room.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); leave(); } });

// ═════════ 진열대: 받은 것 ═════════
// 데모 가게만 사장님이 말해요 (실제 가게 사장님의 말을 지어내지 않아요)
function gotHtml(shop) {
  if (!got || got.shop.id !== shop.id) return `<div class="g-pic shape-pic">${shapeSvg(shop.kindId, shapeColor(shop))}</div><p class="g-line">${peek(shop.id).visits ? '오늘은 둘러만 봐요.' : '아직 들러 보지 않은 가게예요.'}</p>`;
  const { item, isNew, spoon, scent, why } = got;
  const scentLine = scent ? `<p class="g-scent">${scent.clue ? '“어? 뭔가 묻었어” ' : ''}${esc(scent.text)}</p>` : '';
  if (spoon && spoon.isNew) return `<div class="g-pic">${jarPic(spoon.jar)}</div>
    <p class="g-line">${shop.real ? '발효종을 한 숟갈 받았어요' : '“우리 가게 발효종이에요. 한 숟갈 가져가서 키워 봐요.”'}</p>
    <p class="g-sub"><b>${esc(jarName(spoon.jar))}</b> · ${JAR_TASTES[mainTaste(spoon.jar)].n}. 부엌 선반에 놓아 뒀어요. 다음 산책부터 이 발효종으로 반죽이를 만들 수 있어요.</p>
    ${scentLine}${item ? `<p class="g-sub">가방에 ${item.e} ${item.n}도 하나 넣었어요.</p>` : ''}
    ${shop.real ? '<p class="g-sub">게임 속 발효종이에요. 이 가게가 실제로 쓰는 발효종이라는 뜻은 아니에요.</p>' : ''}`;
  return `<div class="g-pic emoji" aria-hidden="true">${item.e}</div><p class="g-line">${item.n} 하나를 받았어요</p>
    ${scentLine}<p class="g-sub">${spoon ? '발효종도 한 숟갈 더 얹었어요. ' : ''}${isNew ? '처음 만난 재료예요.' : esc(why) + '예요.'}</p>`;
}

// ═════════ 탭 ═════════
function selectTab(name, focus) {
  tab = name;
  tabBtns.forEach(b => { const on = b.dataset.tab === name; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  panel.setAttribute('aria-labelledby', 'tab-' + name);
  renderPanel();
}
tabBtns.forEach(b => b.addEventListener('click', () => selectTab(b.dataset.tab)));
// 탭 목록 안에서는 ← → 로 옮겨 다녀요
document.querySelector('.tabs').addEventListener('keydown', e => {
  const i = tabBtns.findIndex(b => b.dataset.tab === tab);
  const j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabBtns.length - 1 : null;
  if (j === null) return;
  e.preventDefault(); e.stopPropagation();
  selectTab(tabBtns[(j + tabBtns.length) % tabBtns.length].dataset.tab, true);
});

// 이 가게가 어떤 가게인지, 여기서만 나오는 재료가 뭔지
function gradeLine(shop) {
  const g = GRADE[shop.grade] || GRADE.local;
  const fix = shop.real ? ` <button class="link inline" data-act="gradeFix">등급이 틀렸나요?</button>` : '';
  const body = shop.grade === 'franchise' ? '어느 지점이나 같은 재료예요. 이 가게만의 특별 재료는 동네 가게에서 나와요.'
    : `여기서만 나오는 재료 ${shop.special.length}가지 (단골이 되면 열려요)`;
  return `${g.e} <b>${g.n}</b> · ${body}${fix}<br><small>특별 재료는 게임 속 보상이에요. 이 가게가 실제로 쓰는 재료라는 뜻은 아니에요.</small>`;
}

const PANELS = {
  bag(shop, x) {
    return `<div class="grid">${shop.items.map(i => {
      const open = x.found.includes(i.k) || (x.visits >= i.min && !i.talkOnly), c = x.inv[i.k] || 0;
      return open ? `<div class="slot ${i.special ? 'special' : ''}" style="background:${i.c}33" title="${slotTitle(i)}"><div class="e" aria-hidden="true">${i.e}</div><b>${i.n}</b><span>×${c}</span></div>`
                  : `<div class="slot locked ${i.special ? 'special' : ''}"><div class="e" aria-hidden="true">${i.special ? '✨' : '🔒'}</div><b>???</b><span>${i.talkOnly ? '사장님께' : '방문 ' + i.min + '번'}</span></div>`;
    }).join('')}</div>
    <p class="note grade">${gradeLine(shop)}</p>
    <p class="note">${esc(shop.n)}의 재료예요. 실제로 들렀을 때만, 가게마다 하루 한 번 받아요. 돈으로 사거나 뽑기로 얻을 수 없어요. ${isBakery(shop) ? '처음 만난 재료는 반죽이가 되어 따라오고, 들를 때마다 이 집 발효종을 한 숟갈 받아요.' : `여기서 ${esc(shop.kind)} 메뉴를 만들 때 써요.`}</p>`;
  },
  make(shop, x) {
    return shop.recipes.map(r => {
      const lock = lockedBy(shop, r), can = canMake(shop, r);
      const mine = baking && baking.shopId === shop.id && baking.k === r.k;
      const needs = lock ? `아직 못 만난 재료: ${lock.n}` : Object.entries(r.needs).map(([k, n]) => `${itemOf(shop, k).e}${x.inv[k] || 0}/${n}`).join('  ');
      const left = mine ? Math.max(0, baking.until - performance.now()) : 0;
      return `<div class="row"><div class="ic" aria-hidden="true">${lock ? '❔' : r.e}</div><div class="tx"><b>${lock ? '???' : r.n}</b><span>${needs}</span>
        ${mine ? `<div class="oven" role="progressbar" aria-label="${shop.verb} 중"><i style="--from:${Math.round(100 - left / BAKE_MS * 100)}%;animation-duration:${Math.round(left)}ms"></i></div>` : ''}</div>
        <button class="btn ${can && !baking ? 'on' : ''}" data-make="${r.k}" ${can && !baking ? '' : 'aria-disabled="true"'}>${mine ? '굽는 중' : can ? shop.verb : '부족'}</button></div>`;
    }).join('');
  },
  talk(shop) {
    const status = talkStatus(shop);
    // 사장님 번호를 끄면(flags.js) 말 걸기 칸 없이 아래 링크만 남아요
    const talk = !FLAGS.ownerCode ? '' : `<div class="talk"><h3>${esc(shop.n)} 사장님께 말 걸기</h3>
      <p class="note">계산할 때 "오늘 뭐가 제일 맛있어요?" 하고 말 걸어 보세요. 사장님이 알려주는 4자리 번호를 넣으면 사장님 쪽지를 받아요. 앱 안에서는 얻을 수 없어요.</p>
      ${status ? `<p class="note"><b>${status}</b></p>` :
        `<form class="code-form" data-act="code"><input id="codeIn" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" placeholder="0000" aria-label="사장님이 알려준 4자리 번호">
         <button class="btn on">쪽지 받기</button></form>`}
    </div>`;
    return `${talk}${DEV && FLAGS.ownerCode ? '<div class="links"><button class="link" data-act="owner">사장님 화면 보기 (개발용)</button></div>' : ''}`;
  }
};

function renderPanel() {
  const shop = cur();
  $('tab-make').textContent = shop.station;
  // 입력 중인 번호는 다시 그려도 지워지지 않게
  const input = $('codeIn'), typed = input ? input.value : '', focused = input && document.activeElement === input;
  panel.innerHTML = PANELS[tab](shop, peek(shop.id));
  const again = $('codeIn');
  if (again) { again.value = typed; if (focused) again.focus(); }
}

panel.addEventListener('click', e => {
  const shop = cur(), mk = e.target.closest('[data-make]');
  if (mk) { if (!make(shop, mk.dataset.make) && !baking) toast('🧺', '재료가 부족해요', '가게에 더 들러서 재료를 모아 보세요'); return; }
  const act = e.target.closest('[data-act]'); if (!act) return;
  if (act.dataset.act === 'gradeFix') { const g = GRADE[cycleGrade(shop)]; toast(g.e, `${g.n}(으)로 바꿨어요`, '한 번 더 누르면 다음 등급으로 바뀌어요'); }
  if (act.dataset.act === 'owner') openOwner(shop);
});
panel.addEventListener('submit', e => { e.preventDefault(); if ($('codeIn') && tryCode(cur(), $('codeIn').value) && $('codeIn')) $('codeIn').value = ''; });

// ═════════ 사장님 화면 (개발용) ═════════
const owner = $('owner'); let ownerReturn = null;
function openOwner(shop) {
  ownerReturn = document.activeElement;
  $('ownerShop').textContent = `사장님 화면 · ${shop.n}`;
  $('ownerCode').textContent = ownerCode(shop, today());
  owner.hidden = false; $('ownerClose').focus();
}
function closeOwner() { owner.hidden = true; if (ownerReturn && ownerReturn.isConnected) ownerReturn.focus(); }
$('ownerClose').addEventListener('click', closeOwner);
owner.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); if (e.key === 'Escape') closeOwner(); } });

// ═════════ 다시 그리기 ═════════
function render() {
  if (scene() !== 'shop') return;
  const shop = cur(), v = peek(shop.id).visits, next = TIERS.find(t => t[0] > v), prev = TIERS.filter(t => t[0] <= v).pop();
  room.style.setProperty('--t', tileOf(shop));
  $('shopName').textContent = shop.n;
  $('shopTier').textContent = `${tierOf(v)} · 방문 ${v}번${next ? ` · ${next[1]}까지 ${next[0] - v}번` : ''}`;
  $('tierBar').style.width = next ? ((v - prev[0]) / (next[0] - prev[0]) * 100) + '%' : '100%';
  $('gotBox').innerHTML = gotHtml(shop);
  renderPanel();
}
on('change', render);
