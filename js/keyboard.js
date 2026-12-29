// 반죽이 산책 · 키보드로 놀기 (PC에서 주로 쓰지만, 키보드를 연결한 태블릿에서도 돼요)
//   방향키 / WASD : 걷기        Enter / E : 가게 들르기
//   1 ~ 9         : 그 가게로 걷기   M : 지도 모드 바꾸기   ? : 도움말
// 글을 쓰는 칸이나 버튼에 포커스가 있을 때는 그 칸의 기본 동작을 막지 않아요.
import { keyMove, visitNear, stopped, walkToShop } from './demo-map.js';
import { S, commit } from './store.js';
import { sortedShops } from './real-map.js';
import { scene } from './scene.js';
import { toast } from './toast.js';

const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
const held = new Set();
const onWalk = () => document.body.dataset.view === 'walk' && scene() === 'street' && document.getElementById('owner').hidden && document.getElementById('bread').hidden;
const busyTarget = t => t.closest('input, textarea, select, [contenteditable], #page, #owner, #bread');

function sync() {
  keyMove.x = 0; keyMove.y = 0;
  held.forEach(k => { keyMove.x += DIRS[k][0]; keyMove.y += DIRS[k][1]; });
}

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !onWalk() || busyTarget(e.target)) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (DIRS[k] && S.mode !== 'real') { e.preventDefault(); held.add(k); sync(); return; }
  if ((k === 'Enter' || k === 'e') && !e.repeat && S.mode !== 'real') {
    if (e.target.closest('button, a, [role=button]')) return;   // 포커스된 버튼은 원래대로 눌려요
    e.preventDefault();
    if (!visitNear()) toast('🚶', '가게 앞까지 걸어가 주세요', '가게 가까이 가면 들를 수 있어요');
    return;
  }
  if (/^[1-9]$/.test(k)) {
    const s = sortedShops()[+k - 1];
    if (s) { e.preventDefault(); if (S.mode === 'real') { S.cur = s.id; commit(); } else walkToShop(s.id); }
    return;
  }
  if (k === 'm') { e.preventDefault(); document.getElementById('modeBtn').click(); }
  if (k === '?') { e.preventDefault(); const h = document.getElementById('keyHelp'); if (h) h.open = !h.open; }
});
addEventListener('keyup', e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (held.delete(k)) { sync(); if (!held.size) stopped(); }
});
// 창을 벗어나면 누르고 있던 키를 놓은 걸로 쳐요 (계속 걸어가는 버그 막기)
addEventListener('blur', () => { if (held.size) { held.clear(); sync(); stopped(); } });
