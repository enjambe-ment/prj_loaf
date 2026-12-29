// 반죽이 산책 · 굽기 결과 (빵 한 개를 크게 보여 줘요)
//
// 순서: 단면 → (잘 구워졌으면) 빵이 노래해요 → 맛 노트 → 사장님께 드리기 → 반응 → (숨은 빵이면) 이야기
// 숫자 점수는 보여 주지 않아요. 단계 말과 맛 노트만.
import { S, save, on, esc, dayLabel } from '../store.js';
import { SCENTS } from '../data/flavors.js';
import { ORDER, STORY } from '../data/orders.js';
import { replyOf } from '../core/order.js';
import { canGive, giveBread, wantAnswer, answerWant } from '../order.js';
import { crumbSvg } from './crumb.js';
import { playSinging } from './sound.js';
import { openCard } from './card.js';
import { canFloat } from '../core/island.js';
import { openRiver } from '../island.js';

const box = document.getElementById('bread');
let shown = null;

export function showBread(b, { sing = false } = {}) {
  shown = b;
  const o = b.order, found = o && o.result === 'hidden';
  const scents = b.scents.length
    ? `<ul class="b-scents">${b.scents.map(s => `<li>${SCENTS[s.tag] ? SCENTS[s.tag].e : ''} ${esc(SCENTS[s.tag] ? SCENTS[s.tag].n : s.tag)} <small>${esc(s.from)}</small></li>`).join('')}</ul>` : '';
  const give = canGive(b), float = canFloat(b);
  openCard(`<p class="b-day">${dayLabel(b.day)}의 빵${found ? ' · 숨은 빵을 찾았어요' : ''}</p>
    <h2 id="breadTitle">${found ? ORDER.hidden.name : esc(b.tier)}</h2>
    <p class="b-sub">${esc(b.dough.name)} · ${b.minutes}분 걸음</p>
    ${crumbSvg(b)}
    ${b.sings ? `<p class="b-sing" aria-live="polite">타닥타닥… 빵이 노래해요</p>` : ''}
    <p class="b-note">${esc(b.note)}</p>
    ${scents}
    ${o && o.near ? `<p class="b-near">뭔가 될 뻔했어요. 딱 하나가 달랐던 것 같아요.</p>` : ''}
    ${o && o.result === 'over' ? `<p class="b-near">${ORDER.over}</p>` : ''}
    <details class="b-why"><summary>왜 이렇게 구워졌을까?</summary><p>${esc(b.why)}</p></details>
    <p class="b-return">${b.floated ? '축 처진 반죽이는 개천에 띄워 보냈어요.' : float ? `${esc(b.jar || '발효종')}에 조금 붙이고, 축 처진 반죽이가 남았어요. 개천에 띄워 보낼까요?` : `남은 반죽이는 ${esc(b.jar || '발효종')}에 붙었어요. 발효종이 조금 커졌어요.`}</p>
    ${float ? '<button class="btn on" data-act="float">개천에 띄워 보내기</button>' : ''}
    ${give ? `<button class="btn on" data-act="give">${ORDER.from}께 드리기</button>` : ''}
    <button class="btn${give || float ? '' : ' on'}" data-act="closeBread">${give ? '나중에 드리기' : '닫기'}</button>`,
  give ? '[data-act="give"]' : float ? '[data-act="float"]' : '[data-act="closeBread"]', 'oven-scene');
  if (b.unseen) { b.unseen = false; save(); }
  if (sing && b.sings) playSinging();
}

function give() {
  const b = shown; if (!giveBread(b)) return;
  if (b.order.result === 'hidden') return showStory({ first: true });
  const ok = b.order.result === 'ok';
  openCard(`<p class="b-day">${ORDER.from}</p>
    <h2 id="breadTitle" class="b-say">“${replyOf(b.order)}”</h2>
    <p class="b-sub">${ok ? '고맙다며 발효종에게 줄 밀가루를 나눠 주셨어요. 주문은 아직 남아 있어요.' : '주문은 그대로 남아 있어요. 내일 새 반죽이와 다시 걸어 봐요.'}</p>
    <button class="btn on" data-act="closeBread">닫기</button>`);
}

// 이야기 한 조각. 문장이 하나씩 나타나고, 마지막 말이 다음 숨은 빵의 단서예요
export function showStory({ first = false } = {}) {
  const p = STORY.pieces[0], ask = !wantAnswer();
  openCard(`<p class="b-day">${ORDER.from} · ${STORY.title} 1/${STORY.total}</p>
    <h2 id="breadTitle" class="sr-only">${STORY.title}, 첫 번째 이야기</h2>
    <div class="b-story${first ? ' slow' : ''}">${p.text.map((t, i) => `<p style="--i:${i}">${t}</p>`).join('')}
      <p class="next" style="--i:${p.text.length}">“${p.next}”</p></div>
    ${ask ? `<div class="b-ask" role="group" aria-labelledby="askQ"><p id="askQ">다음 이야기가 궁금해서 또 걷고 싶어졌나요? <small>시험판 질문이에요. 답은 이 기기에만 남아요.</small></p>
      <button class="btn" data-want="yes">네, 걷고 싶어요</button><button class="btn" data-want="no">아직 잘 모르겠어요</button></div>` : ''}
    <button class="btn on" data-act="closeBread">닫기</button>`);
}

box.addEventListener('click', e => {
  if (e.target.closest('[data-act="give"]')) return give();
  if (e.target.closest('[data-act="float"]')) return openRiver(shown);
  const w = e.target.closest('[data-want]');
  if (w) {
    answerWant(w.dataset.want);
    box.querySelector('.b-ask').innerHTML = '<p role="status">답해 줘서 고마워요.</p>';
    box.querySelector('[data-act="closeBread"]').focus();
  }
});

on('bread', b => showBread(b, { sing: true }));
// 창을 닫았다 열었거나, 오래된 판을 열면서 구운 빵은 다음에 열 때 보여 줘요 (소리 없이)
export function showUnseen() { const b = S.breads.find(x => x.unseen); if (b) showBread(b); }
