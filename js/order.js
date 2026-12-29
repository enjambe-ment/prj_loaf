// 반죽이 산책 · 주문 진행 (S.owners를 바꾸고 commit만 해요)
// S.owners.bakery = { stories: 읽은 조각 수, temp: 기다리는 기온대, want: 시험판 질문의 답 }
import { S, commit } from './store.js';
import { ORDER } from './data/orders.js';
import { judge } from './core/order.js';

const mine = () => S.owners[ORDER.owner] || {};
const edit = patch => { S.owners[ORDER.owner] = { ...mine(), ...patch }; };

export const storyCount = () => mine().stories || 0;
export const orderOpen = () => storyCount() === 0;
export const orderTemp = () => mine().temp || '';
export const wantAnswer = () => mine().want || '';
export const answerWant = v => { edit({ want: v }); commit(); };

// 산책을 나설 때: 처음이면 오늘 기온대가 기다리는 날씨가 돼요. 그래서 어느 계절에 시작해도 첫 산책에서 만들 수 있어요
export function takeOrder(dough) {
  if (!orderOpen()) return null;
  if (!orderTemp()) edit({ temp: dough.temp });
  return { id: ORDER.id, temp: orderTemp() };
}
export const judgeRun = (run, state) => run.order && orderOpen() ? judge({ temp: run.order.temp, dough: run.dough, scents: run.scents, state, taste: run.taste }) : null;

// 아직 드리지 않은 가장 최근 빵 (굽고 그냥 닫았어도 나중에 드릴 수 있게)
export const canGive = b => !!(b && b.order && !b.order.given && b.order.result !== 'over' && orderOpen());
export const waitingBread = () => { const b = S.breads[S.breads.length - 1]; return canGive(b) ? b : null; };

export function giveBread(b) {
  if (!canGive(b)) return false;
  b.order.given = true;
  if (b.order.result === 'ok') S.pantry.flour = (S.pantry.flour || 0) + 1;
  if (b.order.result === 'hidden') edit({ stories: 1 });
  commit();
  return true;
}
