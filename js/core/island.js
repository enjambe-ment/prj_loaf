// 반죽이 산책 · 섬 (순수 함수: 화면·저장을 몰라요)
//
// 섬에서는 추억이 빵조각이 돼요. 잃어버린 것 하나 = 식물 하나 = 추억 빵조각 하나예요.
// island = { first: 둥실나무 조각을 받은 날, drift: [띄워 보낸 반죽이] }
// 반죽이 하나 = { id, day: 띄운 날, sky, taste, scents, got: 조각을 받은 날 }
// closed = { 가게 id: { date: 문 닫은 걸 안 날, note: 내가 쓴 글, got: 조각을 받은 날 } }
// 조각에 담기는 글은 core/memory.js
import { PLANT_OF_SKY, NATIVES } from '../data/island.js';

export const canFloat = bread => !!bread && bread.state === 'over' && !bread.floated;

// 너무 부푼 판의 빵 기록 → 떠내려가는 반죽이. id로 그날의 빵 기록을 다시 찾아요
const driftId = (bread, day) => `${day}-${bread.seed}`;
export const floatOf = (bread, day) => ({
  id: driftId(bread, day), day, sky: bread.dough.sky, taste: bread.taste || 'mild',
  scents: bread.scents.map(({ tag, from }) => ({ tag, from })), got: ''
});
export const breadOf = (drift, breads) => breads.find(b => driftId(b, drift.day) === drift.id) || null;

const arrived = (d, today) => d.day < today;   // 다음 날 닿아요 (날짜는 'YYYY-MM-DD'라 글자로 견줘요)
export const onTheWay = (island, today) => island.drift.filter(d => !arrived(d, today));

// 섬에 있는 식물 전부, 온 순서대로. bears: 추억 빵조각이 열리는 식물, ripe: 아직 안 받은 조각이 있어요
export function plantsOn(island, closed, today) {
  const piece = got => ({ bears: true, ripe: !got, got: got || '' });
  const dough = island.drift.filter(d => arrived(d, today)).map(d => ({ id: d.id, kind: PLANT_OF_SKY[d.sky] || 'puff', day: d.day, dough: d, ...piece(d.got) }));
  const shops = Object.entries(closed).map(([id, c]) => ({ id: 'shop:' + id, kind: 'lamp', day: c.date || '', shop: id, ...piece(c.got) }));
  return [{ id: 'first', kind: 'first', day: '', ...piece(island.first) },
    ...NATIVES.map(kind => ({ id: kind, kind, day: '', bears: false, ripe: false, got: '' })),
    ...[...dough, ...shops].sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0)];
}
export const ripeOn = (island, closed, today) => plantsOn(island, closed, today).filter(p => p.ripe).length;

// 조각 받기: 식물마다 한 번만. 받았으면 true (island나 closed에 받은 날을 적어요)
export function pickPiece(island, closed, id, today) {
  const p = plantsOn(island, closed, today).find(x => x.id === id);
  if (!p || !p.ripe) return false;
  if (p.shop) closed[p.shop].got = today; else if (p.dough) p.dough.got = today; else island.first = today;
  return true;
}
// 지금까지 받은 추억 빵조각 (가방에 보여요)
export const piecesFrom = (island, closed, today) => plantsOn(island, closed, today).filter(p => p.got);
