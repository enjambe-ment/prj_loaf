// 반죽이 산책 · 주문 판정 (순수 함수: 화면·저장을 몰라요)
//
// 결과 네 가지
//   over   : 너무 부풀었어요 → 드릴 수 없고 주문은 남아요
//   miss   : 열쇠말을 못 맞췄어요 → 조언 한마디
//   ok     : 열쇠말을 맞췄어요 → 먹이를 받아요. 숨은 빵이 남았으니 주문도 남아요
//   hidden : 숨은 빵 → 이야기 한 조각
// 날씨는 기온대(추운 날·선선한 날·더운 날)만 봐요. 비나 습도까지 보면 같은 날씨가 너무 드물게 와요.
import { ORDER, NUTTY, WORDS_OF_ORDER } from '../data/orders.js';

const CHECK = {
  폭신: ({ state }) => state === 'ready',
  고소: ({ scents, taste }) => taste === 'nutty' || scents.some(s => NUTTY.includes(s.tag))
};
// 고소 ✓ 표시용: 지금 이대로면 고소한 빵이 되나
export const isNutty = (scents, taste) => CHECK.고소({ scents, taste });

// temp: 주문이 기다리는 기온대, dough.temp: 이번 판의 기온대, taste: 발효종의 바탕 맛
export function judge({ temp, dough, scents, state, taste }) {
  const missing = ORDER.words.filter(w => !CHECK[w]({ state, scents, taste }));
  const conds = {
    weather: dough.temp === temp,
    place: scents.some(s => s.tag === ORDER.hidden.scent),
    state: state === 'ready'
  };
  const met = Object.values(conds).filter(Boolean).length;
  const result = state === 'over' ? 'over' : missing.length ? 'miss' : met === 3 ? 'hidden' : 'ok';
  return { id: ORDER.id, result, missing, conds, near: result !== 'hidden' && met === 2 };
}

// 사장님이 하는 말 (hidden은 이야기로 이어져서 여기 없어요)
export function replyOf(o) {
  if (o.result === 'miss') return WORDS_OF_ORDER[o.missing[0]].miss;
  if (o.result === 'ok') return `${ORDER.ok} ${ORDER.okHint[o.conds.place ? 'weather' : 'place']}`;
  return '';
}

export const isClue = tag => tag === ORDER.hidden.scent;
