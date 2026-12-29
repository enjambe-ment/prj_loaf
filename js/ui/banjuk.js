// 반죽이 산책 · 반죽이 그림 한 장(img/banjuk.webp)을 색만 바꿔 여러 곳에 써요
// 원본은 art/원본/banjuk.png. 몸은 재료·발효종 색으로 물들고, 모자는 늘 흰색이에요.
import { emit } from '../store.js';

const RAW = new URL('../../img/banjuk.webp', import.meta.url).href;
export const RATIO = 551 / 480;   // 세로 / 가로
const MILD = '#F3DDB3';           // 담백한 발효종 = 그림 원래 색
const HAT = [[203, -9], [407, -9], [407, 111], [361, 116], [349, 147], [305, 147], [268, 141], [228, 118], [211, 74]];
const im = new Image(), cache = new Map();
im.onload = () => { emit('followers'); emit('banjuk'); emit('change'); };
im.src = RAW;

// small: 지도 위 작은 그림. 작게 줄여도 보이게 갈색 선을 굵게 둘러요
export function banjukSrc(color = MILD, small = false) {
  if (!im.complete || !im.naturalWidth) return RAW;
  const key = color + small;
  if (!cache.has(key)) cache.set(key, draw(color, small));
  return cache.get(key);
}
function draw(color, small) {
  const W = small ? 160 : 480, k = W / 480, pad = small ? 6 : 0;
  const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * RATIO); return c; };
  const c = make(), x = c.getContext('2d'), put = ctx => ctx.drawImage(im, pad, pad, c.width - pad * 2, c.height - pad * 2);
  put(x);
  if (color !== MILD) {
    x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in'; put(x);
    x.globalCompositeOperation = 'source-over'; x.save(); x.beginPath();
    const s = (c.width - pad * 2) / 480;
    HAT.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * s + pad, b * s + pad)); x.clip(); put(x); x.restore();
  }
  if (!small) return c.toDataURL('image/webp', .9);
  const sil = make(), sx = sil.getContext('2d'); put(sx); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#6B4A33'; sx.fillRect(0, 0, W, sil.height);
  const o = make(), ox = o.getContext('2d');
  for (let i = 0; i < 16; i++) ox.drawImage(sil, Math.cos(i * Math.PI / 8) * 5, Math.sin(i * Math.PI / 8) * 5);
  ox.drawImage(c, 0, 0);
  return o.toDataURL();
}
