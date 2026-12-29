// 반죽이 산책 · 게임 규칙 (들르기, 재료, 굽기, 사장님 쪽지, 단골 지수)
//
// 여기 함수들은 기록(S)을 바꾸고 commit()만 불러요. 화면 효과는 부르는 쪽이 맡아요.
// 기록은 효과보다 먼저 저장해요 → 애니메이션 도중에 창을 닫아도 재료가 사라지지 않아요.

import { itemOf, RARITY } from './data/shops.js';
import { S, st, peek, today, commit, emit, ownerCode, getShop } from './store.js';
import { dangolOf, SEASONS } from './core/dangol.js';
import { FLAGS } from './flags.js';
import { toast } from './toast.js';
import { onVisit, canRub, rubAgain } from './walk.js';
import { newJarAt, takeSpoon } from './jar.js';
import { isBakery } from './core/jar.js';
export { SEASONS };

export const TALK_AT = 3;        // 이 방문 횟수부터 사장님께 말 걸 수 있어요
export const BAKE_MS = 2400;

export const visitedToday = id => peek(id).lastVisit === today();
// 오늘 더 할 일이 없는 가게 (이미 들렀고, 묻힐 향도 새로 받을 발효종도 없어요)
export const doneHere = shop => visitedToday(shop.id) && !canRub(shop) && !newJarAt(shop);

// 방문 횟수에 따라 나오는 재료. 그 횟수에 처음 열리는 재료가 있으면 그걸 줘요.
export function pickDrop(shop, count) {
  const pool = shop.items.filter(i => count >= i.min && !i.talkOnly);
  const freshOne = pool.find(i => i.min === count);
  if (freshOne) return freshOne;
  const total = pool.reduce((a, i) => a + i.w, 0); let r = (count * 7919 + 13 + shop.id.length * 31) % total;
  for (const i of pool) { if (r < i.w) return i; r -= i.w; }
  return pool[0];
}

// 재료 하나 받기 (기록만). 처음 만난 재료면 true
function addItem(shop, item) {
  const x = st(shop.id);
  x.inv[item.k] = (x.inv[item.k] || 0) + 1;
  if (x.found.includes(item.k)) return false;
  x.found.push(item.k); return true;
}

export const announceScent = s => toast(s.clue ? '❗' : '🥯', s.clue ? '“어? 뭔가 묻었어”' : '향이 묻었어요', s.text);

// 들른 뒤: 가게 안 장면(shop-scene.js)이 열려서 받은 것을 보여 줘요. got: visit()이 돌려준 것
export function announceVisit(got) {
  if (got.isNew) emit('followers');
  emit('visited', got);
}

// 가게 들르기. 받은 것을 돌려줘요 (오늘 더 받을 게 없으면 null)
export function visit(shop) {
  if (visitedToday(shop.id)) {
    // 오늘 들렀어도 이 빵집의 발효종이 아직 없으면 꼭 받아요
    const spoon = newJarAt(shop) ? takeSpoon(shop) : null;
    if (spoon) { const scent = rubAgain(shop); commit(); return { shop, spoon, scent }; }
    const again = rubAgain(shop);
    if (again) { announceScent(again); emit('change'); return null; }
    toast('🕰️', '오늘은 이미 들렀어요', '재료는 가게마다 하루 한 번만 받아요.'); return null;
  }
  const x = st(shop.id);
  x.visits += 1; x.lastVisit = today();
  if (!x.days.includes(today())) x.days.push(today());
  S.cur = shop.id;
  const item = pickDrop(shop, x.visits), isNew = addItem(shop, item);
  const spoon = takeSpoon(shop);           // 빵집이면 언제나 발효종 한 숟갈
  const scent = onVisit(shop, x.visits);   // 걷는 중이면 향이 묻어요 (+ 빵집이면 발효종 먹이)
  commit();
  if (FLAGS.ownerCode && x.visits === TALK_AT) setTimeout(() => toast('💬', '이제 사장님께 말 걸 수 있어요', '사장님 탭을 열어 보세요'), 2600);
  return { shop, item, isNew, why: `${shop.n} 방문 ${x.visits}번째`, scent, spoon };
}

// ═════════ 굽기 (오븐 · 도마 · 냄비 · 머신) ═════════
export let baking = null;   // { shopId, k, until }
export const lockedBy = (shop, r) => Object.keys(r.needs).map(k => itemOf(shop, k)).find(i => !i || !peek(shop.id).found.includes(i.k));
export const canMake = (shop, r) => !lockedBy(shop, r) && Object.entries(r.needs).every(([k, n]) => (peek(shop.id).inv[k] || 0) >= n);

export function make(shop, k) {
  const r = shop.recipes.find(q => q.k === k);
  if (baking || !r || !canMake(shop, r)) return false;
  const x = st(shop.id);
  Object.entries(r.needs).forEach(([kk, n]) => { x.inv[kk] -= n; });
  x.made[k] = (x.made[k] || 0) + 1;
  const first = x.made[k] === 1;
  baking = { shopId: shop.id, k, until: performance.now() + BAKE_MS };
  commit();
  setTimeout(() => {
    baking = null; emit('change');
    toast(r.e, `${r.n} 완성!`, first ? '도감에 새로 올렸어요' : `${x.made[k]}번째예요`);
  }, BAKE_MS);
  return true;
}

// ═════════ 사장님 쪽지 ═════════
export function talkStatus(shop) {
  const x = peek(shop.id);
  if (x.visits < TALK_AT) return `${shop.n}에 ${TALK_AT - x.visits}번 더 가면 말 걸 수 있어요.`;
  if (x.lastVisit !== today()) return '오늘 이 가게에 들른 뒤에 말 걸 수 있어요.';
  if (x.lastTalk === today()) return '오늘은 쪽지를 이미 받았어요. 다음 방문에 또 만나요.';
  return '';
}
export function tryCode(shop, code) {
  if (!FLAGS.ownerCode) return false;
  if (talkStatus(shop)) return false;
  if (String(code).trim() !== ownerCode(shop, today())) { toast('🤔', '번호가 달라요', '사장님께 한 번 더 여쭤봐요'); return false; }
  const x = st(shop.id), note = itemOf(shop, 'note');
  x.lastTalk = today();
  const isNew = addItem(shop, note);
  commit(); if (isNew) emit('followers');
  toast(note.e, `${note.n} +1`, isNew && isBakery(shop) ? `${note.n} 반죽이가 따라오기 시작했어요` : '사장님이 직접 건넨 쪽지예요');
  return true;
}

export const slotTitle = i => i.talkOnly ? '사장님 선물' : i.special ? '이 가게에서만 나오는 재료' : RARITY(i.min);

// ═════════ 찜 · 문 닫음 · 그리워요 · 등급 고치기 ═════════
export function toggleWish(id) { S.wish[id] = !S.wish[id]; if (!S.wish[id]) delete S.wish[id]; commit(); }
export function markClosed(id) { S.closed[id] = { date: today(), note: '' }; if (S.cur === id) S.cur = ''; commit(); }
export function reopen(id) { delete S.closed[id]; commit(); }
export function saveMemory(id, note) { if (S.closed[id]) { S.closed[id].note = note; commit(); } }
export function toggleMiss(gid) { S.missed[gid] = !S.missed[gid]; if (!S.missed[gid]) delete S.missed[gid]; commit(); }
export function cycleGrade(shop) {
  const order = ['local', 'branch', 'franchise'], next = order[(order.indexOf(shop.grade) + 1) % 3];
  if (next === shop.autoGrade) delete S.gradeFix[shop.id]; else S.gradeFix[shop.id] = next;
  commit(); return next;
}

// ═════════ 단골 지수 ═════════
// 계산은 core/dangol.js (순수 함수). 여기서는 가게 기록과 오늘 날짜를 넘겨 줘요.
export const dangolScore = id => ({ id, ...dangolOf(peek(id), today()) });

// 내 단골 목록: 한 번이라도 들렀고, 문 닫지 않은 가게
export function myShopIds() {
  return Object.keys(S.shops).filter(id => S.shops[id].visits > 0 && !S.closed[id] && getShop(id) && (getShop(id).id === id));
}
