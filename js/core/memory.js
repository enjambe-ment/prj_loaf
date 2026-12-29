// 반죽이 산책 · 추억 빵조각에 담기는 글 (순수 함수: 같은 기록이면 늘 같은 글)
//
// 실제로 걷고 들른 기록만 이어 붙여요. 기록에 없는 일은 지어내지 않아요.
// 돌려주는 모양: { name: 무엇의 추억인지, lines: [한 줄씩 …] }
import { SCENTS, SCENT_OF_KIND, ZONE_SCENT } from '../data/flavors.js';
import { dayLabel } from './clock.js';

// 견주는 날(base)과 해가 다르면 해도 붙여요: 12월 29일 / 2026년 12월 29일
export const dateIn = (key, base) => (key.slice(0, 4) === base.slice(0, 4) ? '' : `${key.slice(0, 4)}년 `) + dayLabel(key);

const ZONES = Object.values(ZONE_SCENT).map(z => z.tag);
const placesOf = (scents, zone) => [...new Set(scents.filter(s => ZONES.includes(s.tag) === zone).map(s => s.from))];
const smell = tag => SCENTS[tag] ? [`가까이 대니 ${SCENTS[tag].n}이 나요.`] : [];

function wentTo(scents) {
  const shops = placesOf(scents, false).join(', '), zones = placesOf(scents, true).join('과 ');   // 공원, 개천: 둘 다 받침이 있어요
  if (shops && zones) return `${shops}에 들르고, ${zones}을 지나왔어요.`;
  if (shops) return `${shops}에 들렀어요.`;
  return zones ? `${zones}을 지나왔어요.` : '어디에도 들르지 않고 걷기만 했어요.';
}

// 띄워 보낸 반죽이의 추억 = 그날의 산책. bread: 그날의 빵 기록 (없으면 null)
export function walkMemory(drift, bread, today) {
  const { day, scents } = bread || drift, last = scents[scents.length - 1];
  return { name: dateIn(day, today), lines: [
    ...smell(last && last.tag),
    bread ? `${bread.dough.name}이와 ${bread.minutes}분을 걸었어요.` : '반죽이와 오래 걸은 날이에요.',
    wentTo(scents),
    '너무 부풀어 버렸지만,', '함께 걸은 길은 이 조각에 남았어요.'
  ] };
}

// 문 닫은 가게의 추억 = 내가 그 가게에 다닌 날들. record: 가게 기록, closed: { date }
function visitsLine({ visits, days, lastVisit }, today) {
  const list = [...new Set(days.length ? days : lastVisit ? [lastVisit] : [])].sort(), first = list[0], last = list[list.length - 1];
  if (!visits || !last) return '한 번도 들르지 못한 곳이에요.';
  if (visits === 1) return `${dateIn(last, today)}에 한 번 들른 곳이에요.`;
  // 예전 기록에는 들른 날짜가 다 남아 있지 않아요. 그때는 처음 간 날을 말하지 않아요
  if (visits > list.length) return `모두 ${visits}번 들른 곳이에요. 마지막은 ${dateIn(last, today)}이었어요.`;
  return `${dateIn(first, today)}부터 ${dateIn(last, first)}까지 ${visits}번 들른 곳이에요.`;
}
export function shopMemory({ shop, record, closed, breads, today }) {
  const tag = SCENT_OF_KIND[shop.kindId], baked = breads.filter(b => b.scents.some(s => s.from === shop.n)).length;
  return { name: shop.n, lines: [
    ...smell(tag),
    visitsLine(record, today),
    ...(baked ? [`이 집 ${SCENTS[tag].n}이 밴 빵을 ${baked}개 구웠어요.`] : []),
    ...(closed.date ? [`${dateIn(closed.date, today)}에 문 닫은 걸 알았어요.`] : [])
  ] };
}
