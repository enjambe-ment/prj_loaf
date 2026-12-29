// 반죽이 산책 · 오늘의 주문 쪽지 (부엌 벽, 골목 왼쪽 위의 작은 쪽지)
import { ORDER, STORY, WORDS_OF_ORDER, DAY_WORD } from '../data/orders.js';
import { isNutty } from '../core/order.js';
import { mainTaste } from '../core/jar.js';
import { orderOpen, orderTemp, waitingBread, storyCount } from '../order.js';
import { currentJar } from '../jar.js';
import { S } from '../store.js';

let openWord = '';   // 힌트를 펼친 열쇠말
export const toggleWord = w => { openWord = openWord === w ? '' : w; };

const block = html => `<div class="order-card">${html}</div>`;
const gotNutty = () => isNutty(S.run ? S.run.scents : [], S.run ? S.run.taste : mainTaste(currentJar()));

// 골목에서는 열쇠말만 작게. 누르면 쪽지가 펼쳐져요
export function orderMini() {
  if (!orderOpen()) return '<small>사장님 수첩</small> 다음 단서';
  return `<small>주문</small> ${ORDER.words.map(w => `${w}${w === '고소' && gotNutty() ? ' <span aria-label="맞췄어요">✓</span>' : ''}`).join(' · ')}`;
}

export function orderCard() {
  if (!orderOpen()) {
    const p = STORY.pieces[storyCount() - 1];
    return block(`<p class="d-k">사장님 수첩 · ${STORY.title} ${storyCount()}/${STORY.total}</p>
      <p class="o-line">“${p.next}”</p>
      <p class="o-sub">다음 숨은 빵의 단서예요. 다음 이야기는 아직 준비 중이에요.</p>
      <button class="btn on" data-act="readStory">이야기 다시 읽기</button>`);
  }
  // 고소는 이미 배인 향이나 고른 발효종으로 맞췄으면 ✓. 폭신은 반짝임이 알려 줘서 따로 표시하지 않아요
  const nutty = gotNutty();
  const words = ORDER.words.map(w => {
    const got = w === '고소' && nutty;
    return `<button class="o-word${got ? ' got' : ''}" data-act="word" data-word="${w}" aria-expanded="${openWord === w}">${w}${got ? ' <span aria-label="맞췄어요">✓</span>' : ''}</button>`;
  }).join('');
  const day = orderTemp() ? DAY_WORD[orderTemp()] : '오늘 같은 날';
  return block(`<p class="d-k">오늘의 주문 · ${ORDER.from}</p>
    <p class="o-line">“${ORDER.line}”</p>
    <div class="o-words" role="group" aria-label="열쇠말. 누르면 힌트가 보여요">${words}</div>
    <p class="o-sub">${openWord ? WORDS_OF_ORDER[openWord].hint : `기다리는 날씨: ${day} · 열쇠말을 누르면 힌트가 보여요`}</p>
    ${waitingBread() ? `<button class="btn on" data-act="giveBread">구운 빵 드리기</button>` : ''}`);
}
