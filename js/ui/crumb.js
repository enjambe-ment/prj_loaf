// 반죽이 산책 · 빵 단면 그리기 (빵 한 개 → SVG 글자)
//
// 같은 빵이면 늘 같은 그림이에요 (빵의 seed로만 무늬를 정해요, Math.random을 쓰지 않아요).
// - 껍질 색: 오늘 날씨의 껍질(바삭·보통·촉촉)
// - 속 구멍: 딱 좋게 부풀면 크고 고르게, 덜 부풀면 작고 촘촘하게, 너무 부풀면 크고 납작하게
// - 속 무늬: 오늘 걸은 길 모양
// - 위 칼집: 터진 모양이 매번 달라요

function rng(seed) {   // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const CRUST = { 바삭: '#A9622A', 보통: '#C4843F', 촉촉: '#D6A564' };
const HOLES = { ready: { n: 26, r: [3, 8], squash: 1 }, rising: { n: 46, r: [1.5, 4], squash: 1 }, over: { n: 14, r: [6, 12], squash: .55 } };

export function crumbSvg(b) {
  const r = rng(b.seed), crust = CRUST[b.dough.crust] || CRUST.보통;
  const flat = b.state === 'over' ? 18 : b.state === 'rising' ? 8 : 0;   // 너무 부풀면 납작, 덜 부풀면 조금 낮게
  const top = 26 + flat, cx = 100, base = 122;
  const loaf = `M18 ${base} C18 ${top + 30} 52 ${top} ${cx} ${top} C148 ${top} 182 ${top + 30} 182 ${base} Z`;
  const inner = `M28 ${base - 6} C28 ${top + 36} 58 ${top + 9} ${cx} ${top + 9} C142 ${top + 9} 172 ${top + 36} 172 ${base - 6} Z`;
  // 속 구멍: 속 안쪽(대충 타원)에만
  const h = HOLES[b.state] || HOLES.ready, holes = [];
  for (let i = 0, tries = 0; i < h.n && tries < 400; tries++) {
    const x = 34 + r() * 132, y = top + 16 + r() * (base - top - 26);
    const nx = (x - cx) / 68, ny = (y - (top + base) / 2) / ((base - top) / 2);
    if (nx * nx + ny * ny > .78) continue;
    const rad = h.r[0] + r() * (h.r[1] - h.r[0]);
    holes.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rad.toFixed(1)}" ry="${(rad * h.squash * (.7 + r() * .3)).toFixed(1)}" transform="rotate(${Math.round(r() * 40 - 20)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
    i++;
  }
  // 걸은 길 무늬
  const pts = (b.path || []).map(([x, y]) => `${(48 + x * 104).toFixed(1)},${(top + 22 + y * (base - top - 36)).toFixed(1)}`);
  const path = pts.length > 1 ? `<polyline points="${pts.join(' ')}" fill="none" stroke="${crust}" stroke-opacity=".38" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  // 칼집 (위쪽이 터진 모양)
  const ex = 70 + r() * 50, ew = 18 + r() * 16, lift = 4 + r() * 6;
  const ear = `<path d="M${(ex - ew).toFixed(1)} ${top + 4} Q${ex.toFixed(1)} ${(top - lift).toFixed(1)} ${(ex + ew).toFixed(1)} ${top + 6}" fill="none" stroke="#F3DDB3" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg class="crumb" viewBox="0 0 200 140" role="img" aria-label="빵 단면: 속 무늬에 오늘 걸은 길이 남았어요">
    <path d="${loaf}" fill="${crust}"/><path d="${inner}" fill="#F7EBD2"/>
    <g fill="#E3CDA2">${holes.join('')}</g>${path}${ear}</svg>`;
}
