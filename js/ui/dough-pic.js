// 반죽이 산책 · 반죽이 큰 그림 (부엌 탁자 위)
// look: walk.js doughLook() 또는 { color }. 걸을수록 커지고, 딱 좋을 때 반짝이고, 오래 걸으면 축 처져요
import { banjukSrc } from './banjuk.js';

export function doughPic({ color, state = '', sx = 1.15, sy = 1.15 }) {
  const w = 37 * sx, h = 42.5 * sy;
  const star = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * .28} ${y - r * .28} L${x + r} ${y} L${x + r * .28} ${y + r * .28} L${x} ${y + r} L${x - r * .28} ${y + r * .28} L${x - r} ${y} L${x - r * .28} ${y - r * .28} Z"/>`;
  return `<svg class="dough-pic ${state}" viewBox="-32 -42 64 64" aria-hidden="true">
    <image href="${banjukSrc(color)}" x="${(-w / 2).toFixed(1)}" y="${(20 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"/>
    ${state === 'ready' ? `<g class="stars">${star(-26, -22, 5)}${star(27, -30, 5)}${star(28, -6, 3.5)}</g>` : ''}</svg>`;
}
