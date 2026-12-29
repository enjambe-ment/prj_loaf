// 반죽이 산책 · 가운데 뜨는 창 하나 (굽기 결과 · 사장님 반응 · 이야기 · 발효종 받기가 같이 써요)
const box = document.getElementById('bread');
let returnFocus = null;

// look: 창이 아니라 화면 전체 장면으로 볼 때의 모양 (oven-scene 오븐 앞, river-scene 개천, island-scene 섬의 빵)
export function openCard(html, focusSel = '[data-act="closeBread"]', look = '') {
  if (box.hidden) returnFocus = document.activeElement;
  box.innerHTML = `<div class="b-card">${html}</div>`;
  box.className = look;
  box.hidden = false; box.scrollTop = 0;
  box.querySelector(focusSel).focus({ preventScroll: true });
}
export const cardOpen = () => !box.hidden;
export function closeCard() {
  box.hidden = true;
  // 눌렀던 단추가 다시 그려져 사라졌으면 지금 장면으로 돌아가요
  if (returnFocus && returnFocus.isConnected) returnFocus.focus(); else document.querySelector('#kitchen:not([hidden]),#island:not([hidden])')?.focus({ preventScroll: true });
}
const writing = () => !!box.querySelector('textarea');   // 쓰던 글이 바깥을 눌러 사라지지 않게

box.addEventListener('click', e => { if ((e.target === box && !writing()) || e.target.closest('[data-act="closeBread"]')) closeCard(); });
box.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); closeCard(); } });
