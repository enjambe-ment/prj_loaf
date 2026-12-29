// 반죽이 산책 · 섬 그림: 식물, 추억 빵조각, 종이배, 유리병 (임시 그림. 색연필 그림이 나오면 여기만 바꿔요)
// 동네 나무는 둥근 초록이에요. 섬의 식물은 모양도 색도 겹치지 않게 그려요.
const INK = '#6B4A33';
const L = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const stem = (d, color, w = 5) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${INK}" stroke-width="${w + 3}"/><path d="${d}" stroke="${color}" stroke-width="${w}"/></g>`;
const spiral = (cx, cy, r, turns, start = 0) => Array.from({ length: 48 }, (_, i) => { const t = i / 47, a = start + t * turns * Math.PI * 2, q = r * (.1 + .9 * t); return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; }).join(' ');
const star = (cx, cy, r, n = 6, k = .5) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; }).join(' ') + 'Z';
const puffs = (cx, cy, r, n) => { const p = i => { const a = i / n * Math.PI * 2; return `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`; }, q = (r * Math.sin(Math.PI / n) * 1.12).toFixed(1); return `M${p(0)} ` + Array.from({ length: n }, (_, i) => `A${q} ${q} 0 0 1 ${p(i + 1)}`).join(' ') + 'Z'; };
const tear = (x, y, r) => `M${x} ${y - r * 1.9} Q${x + r * 1.5} ${y - r * .1} ${x + r * .72} ${y + r * .7} Q${x} ${y + r * 1.35} ${x - r * .72} ${y + r * .7} Q${x - r * 1.5} ${y - r * .1} ${x} ${y - r * 1.9}Z`;

// ═════════ 추억 빵조각: 가운데 (0,0), 반지름 약 20. 위는 껍질, 아래는 손으로 뜯은 속살 ═════════
const CRUST = '#D79A55', SHINE = '#F0CE94', CREAM = '#FCEED2';
// top: 껍질 윗선 (-20,3 → 20,3). 식물마다 달라요. shine: 껍질 무늬, under: 껍질과 속살의 경계
const UNDER = 'Q15 -7 0 -7 Q-15 -7 -20 3Z';
const PIECE = {
  first: { top: 'M-20 3 Q-23 -17 0 -18 Q23 -17 20 3', shine: 'M-12 -7 Q-8 -13 0 -13 M7 -12 Q11 -11 13 -7' },
  twirl: { top: 'M-20 3 Q-23 -13 -7 -15 Q6 -17 1 -26 Q19 -26 18 -11 Q21 -5 20 3', shine: 'M-13 -7 Q-6 -11 3 -11 Q12 -12 11 -20' },
  puff:  { top: 'M-20 3 Q-27 -9 -13 -12 Q-11 -24 1 -20 Q13 -24 14 -11 Q27 -8 20 3', shine: 'M-16 -5 Q-14 -8 -10 -8 M-4 -15 Q1 -17 6 -14 M11 -7 Q15 -8 17 -5' },
  drop:  { top: 'M-20 3 Q-21 -8 -8 -14 Q-2 -18 0 -27 Q3 -18 9 -14 Q21 -8 20 3', shine: 'M-12 -6 Q-5 -11 -2 -17 M6 -11 Q11 -9 13 -5' },
  star:  { top: 'M-20 3 L-23 -14 L-10 -12 L0 -26 L10 -12 L23 -14 L20 3', shine: 'M-17 -9 L-12 -7 M-4 -14 L0 -19 L4 -14 M12 -7 L17 -9' },
  lamp:  { top: 'M-20 3 L-25 -3 L0 -26 L25 -3 L20 3', shine: 'M-13 -7 L-7 -13 M-3 -17 L0 -20 L3 -17 M7 -13 L13 -7', under: 'L16 -3 L0 -16 L-16 -3Z' }
};
const TORN = 'Q24 8 18 11 Q19 17 12 15 Q8 21 3 16 Q-3 21 -7 16 Q-13 19 -14 13 Q-22 14 -19 8 Q-23 6 -20 3Z';
// 속살에 비치는 추억: 걸은 길(집에서 나선 점선) · 가게 문 · 종이배
function trail(path) {
  const xs = path.map(p => p[0]), ys = path.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const ky = Math.min(25 / (w || .01), 13 / (h || .01)), kx = Math.min(25 / (w || .01), ky * 1.7);   // 속살이 옆으로 넓어서 길도 조금 넓게 펴요
  const at = ([x, y]) => `${((x - Math.min(...xs) - w / 2) * kx).toFixed(1)} ${((y - Math.min(...ys) - h / 2) * ky + 5).toFixed(1)}`;
  return `<path d="M${path.map(at).join(' L')}" fill="none" stroke="#A9622A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 2.9"/><path d="M-3 .4 L0 -2.8 L3 .4 M-2 0 V2.8 H2 V0" transform="translate(${at(path[0])})" fill="#E2584B" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>`;
}
const shopDoor = color => `<path d="M-5 14 V5 Q-5 0 0 0 Q5 0 5 5 V14Z" fill="${color}" ${L}/><path d="M-14 3 H-8 V9 H-14Z M8 3 H14 V9 H8Z" fill="#FFF3B8" ${L}/><circle cx="2.4" cy="8" r=".9" fill="${INK}"/>`;
const paperBoat = `<path d="M0 -5 L6 4 H-6Z" fill="#FFFDF4" ${L}/><path d="M-10 4 H10 L6 10 H-6Z" fill="#F6E2B8" ${L}/><path d="M-11 13 q3 -2.500 6 0 t6 0 t6 0" fill="none" stroke="#7FB6D3" stroke-width="1.8" stroke-linecap="round"/>`;
// inside: 속살에 그릴 추억 (안 받은 조각은 비워 둬요)
const piece = (kind, inside = '') => {
  const p = PIECE[kind] || PIECE.first;
  return `<path d="${p.top} ${TORN}" fill="${CREAM}" ${L}/><g fill="#EFD7A9"><ellipse cx="-15" cy="6" rx="1.8" ry="1.2"/><ellipse cx="16" cy="6" rx="1.4" ry="1"/><ellipse cx="-9" cy="14" rx="1.6" ry="1"/><ellipse cx="8" cy="15" rx="1.8" ry="1"/></g>${inside}
    <path d="${p.top} ${p.under || UNDER}" fill="${CRUST}" ${L}/><path d="${p.shine}" fill="none" stroke="${SHINE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="${CRUST}"><circle cx="-14" cy="21" r="1.3"/><circle cx="11" cy="21.500" r="1.6"/><circle cx="17" cy="17" r=".9"/></g>`;
};
const steam = color => `<g class="steam" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"><path d="M-8 -28 q-5 -5 0 -10 t0 -10"/><path d="M7 -28 q-5 -5 0 -10 t0 -10"/></g>`;
// 손에 든 조각. path: 그날 걸은 길, color: 가게 색
export function piecePic(kind, { hot = false, path = [], color = '#F2A56B' } = {}) {
  const inside = kind === 'lamp' ? shopDoor(color) : kind === 'first' ? paperBoat : path.length > 1 ? trail(path) : '';
  return `<svg class="piece" viewBox="${hot ? '-30 -54 60 78' : '-27 -29 54 54'}" aria-hidden="true">${hot ? steam('#C9AE8C') : ''}${piece(kind, inside)}</svg>`;
}

// ═════════ 식물: 100 x 140, 뿌리는 (50, 134) ═════════
// at: 조각이 열리는 자리 (등불꽃은 불빛 아래)
const BODY = {
  first: { at: [50, 74], draw: () => `<path d="M36 134 Q32 112 50 110 Q68 112 64 134 Z" fill="#C9B3DE" ${L}/><path d="M42 126 Q50 120 58 126" fill="none" stroke="#A78FC4" stroke-width="2" stroke-linecap="round"/>
    <path d="M50 110 Q44 98 51 88 Q57 76 50 60" fill="none" ${L}/>
    <path d="M14 42 Q10 24 28 22 Q34 6 52 10 Q70 4 76 20 Q92 24 86 42 Q78 60 50 58 Q22 60 14 42Z" fill="#8CC7BE" ${L}/><path d="M24 40 Q28 30 38 32 M46 24 Q54 16 64 22 M62 44 Q72 44 76 36" fill="none" stroke="#C6E6DF" stroke-width="3" stroke-linecap="round"/>` },
  yawn: { at: null, draw: () => `${stem('M50 134 Q58 112 50 78', '#8FA8B8', 5)}<path d="M52 116 Q70 118 82 100 Q60 94 52 116Z M53 124 Q36 124 26 110 Q46 104 53 124Z" fill="#A9C6D0" ${L}/>
    <path d="${puffs(50, 46, 26, 9)}" fill="#EE9C8C" ${L}/><circle cx="50" cy="46" r="20" fill="#FBEBD0" ${L}/><path d="M37 41 q4 4 8 0 M55 41 q4 4 8 0" fill="none" ${L}/><ellipse cx="50" cy="54" rx="6" ry="8" fill="#8A4B45" ${L}/><path d="M46 59 q4 -4 8 0" fill="#EE9C8C"/>` },
  cap: { at: null, draw: () => `<path d="M36 134 Q38 112 34 96 H66 Q62 112 66 134 Q50 139 36 134Z" fill="#F0D9E0" ${L}/><path d="M28 98 Q24 80 30 74 Q10 70 16 52 Q22 40 36 46 Q46 30 60 42 Q78 36 84 52 Q88 70 70 74 Q76 82 72 98 Q50 106 28 98Z" fill="#9FB0DC" ${L}/><path d="M32 86 Q50 92 69 86" fill="none" stroke="#6F84BD" stroke-width="2.4" stroke-linecap="round"/><g fill="#E4EAF8"><circle cx="32" cy="60" r="4.500"/><circle cx="52" cy="54" r="5.500"/><circle cx="70" cy="62" r="4"/><circle cx="47" cy="72" r="3"/></g>` },
  twirl: { at: [76, 84], draw: () => `${stem('M50 134 Q42 112 52 94 Q60 78 48 62', '#E3A79B', 6)}${stem('M52 96 Q66 92 74 74', '#E3A79B', 3)}
    <circle cx="46" cy="38" r="30" fill="#C9B3DE" ${L}/><path d="${spiral(46, 38, 25, 2.6, 1)}" fill="none" stroke="#8F76B3" stroke-width="3" stroke-linecap="round"/>
    <path d="${spiral(28, 112, 9, 1.6, 2)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M46 122 Q36 124 34 118" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` },
  puff: { at: [50, 92], draw: () => `${stem('M50 134 Q34 104 24 62', '#9FB0DC', 3)}${stem('M50 134 Q50 96 54 44', '#9FB0DC', 3)}${stem('M50 134 Q68 108 80 74', '#9FB0DC', 3)}
    <path d="${puffs(24, 48, 13, 7)}" fill="#F6D9D2" ${L}/><path d="${puffs(55, 28, 17, 8)}" fill="#FBEBD0" ${L}/><path d="${puffs(80, 62, 12, 7)}" fill="#E9C4D4" ${L}/>
    <g fill="${INK}"><circle cx="21" cy="47" r="1.6"/><circle cx="28" cy="50" r="1.6"/><circle cx="50" cy="26" r="1.8"/><circle cx="58" cy="32" r="1.8"/><circle cx="60" cy="22" r="1.8"/><circle cx="79" cy="61" r="1.6"/></g>` },
  drop: { at: [50, 96], draw: () => `${stem('M22 134 Q12 60 48 24 Q84 -2 90 44', '#6FA9B8', 4)}${stem('M30 62 Q50 50 60 66', '#6FA9B8', 2.5)}
    <path d="M46 26 V40 M66 16 V34 M88 40 V54 M60 66 V72 M34 44 V54" stroke="${INK}" stroke-width="1.6" fill="none"/>
    <path d="${tear(46, 52, 7)}" fill="#A9D3E9" ${L}/><path d="${tear(67, 50, 9)}" fill="#7FB6D3" ${L}/><path d="${tear(88, 66, 7)}" fill="#A9D3E9" ${L}/>
    <path d="M22 134 Q8 128 6 116 Q20 116 22 134Z M23 128 Q36 126 40 114 Q26 114 23 128Z" fill="#B7D8D2" ${L}/>` },
  star: { at: [24, 92], draw: () => `${stem('M54 134 L52 108 L56 82 L52 56 L55 36', '#A9B8DE', 6)}<path d="M48 108 H57 M51 82 H61 M47 56 H57" ${L}/>${stem('M53 100 Q36 96 26 78', '#A9B8DE', 2.5)}${stem('M55 74 Q72 72 80 60', '#A9B8DE', 2.5)}
    <path d="${star(55, 26, 23, 6, .42)}" fill="#FFF3D2" ${L}/><circle cx="55" cy="26" r="5" fill="#EE9C8C" ${L}/><path d="${star(82, 56, 13, 6, .42)}" fill="#F6D9D2" ${L}/><circle cx="82" cy="56" r="3" fill="#EE9C8C"/>` },
  lamp: { at: [73, 112], draw: c => `${stem('M34 134 Q28 70 46 38 Q58 18 72 34', '#8FA38C', 4)}<path d="M34 110 Q16 106 12 92 Q30 90 34 110Z M34 122 Q50 118 54 104 Q38 104 34 122Z" fill="#B9C7B0" ${L}/>
    <circle class="glow" cx="72" cy="60" r="27" fill="#FFE08A" opacity=".5"/><path d="M72 34 Q54 40 54 72 Q60 66 66 73 Q72 67 78 73 Q84 66 90 72 Q90 40 72 34Z" fill="${c}" ${L}/><circle cx="72" cy="76" r="5" fill="#FFF3B8" ${L}/>` }
};
// bears: 조각이 열려 있어요. ripe: 아직 안 받아서 김이 나요
export function plantPic(kind, { bears = false, ripe = false, color = '#F2A56B' } = {}) {
  const b = BODY[kind] || BODY.puff;
  return `<svg class="plant" viewBox="0 -4 100 142" aria-hidden="true">${b.draw(color)}${bears && b.at ? `<g transform="translate(${b.at[0]} ${b.at[1]}) scale(.86)">${ripe ? steam('#FFFDF4') : ''}${piece(kind)}</g>` : ''}</svg>`;
}
// 눌리지 않는 작은 풀
export const tuftPic = (i = 0) => `<svg class="tuft" viewBox="0 0 40 30" aria-hidden="true">${[
  `<path d="M8 29 Q6 14 14 12 Q20 12 17 18 M20 29 Q20 8 28 6 Q35 7 31 13 M30 29 Q32 20 37 20" fill="none" stroke="#B67F9B" stroke-width="2.4" stroke-linecap="round"/>`,
  `<path d="M6 29 Q4 18 12 18 Q20 18 18 29Z" fill="#8CC7BE" ${L}/><path d="M18 29 Q17 12 26 12 Q36 13 33 29Z" fill="#EE9C8C" ${L}/><path d="M22 20 h.1 M28 18 h.1 M27 24 h.1" stroke="#FFF3D2" stroke-width="3" stroke-linecap="round"/>`][i % 2]}</svg>`;
export const bottlePic = () => `<svg class="thing" viewBox="0 0 80 50" aria-hidden="true"><g transform="rotate(-10 40 25)"><path d="M22 12 H52 Q56 12 58 18 H68 V32 H58 Q56 38 52 38 H22 Q14 38 14 25 Q14 12 22 12Z" fill="#CFE8E4" ${L}/><path d="M67 19 H75 V31 H67Z" fill="#C98F5E" ${L}/><path d="M22 19 H48 V31 H22Z" fill="#FFFDF4" ${L}/><path d="M26 23 H44 M26 27 H38" stroke="#B9A288" stroke-width="1.6"/></g></svg>`;
export const boatPic = (cls = 'thing') => `<svg class="${cls}" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 8 L47 36 H13Z" fill="#FFFDF4" ${L}/><path d="M30 8 L30 36" ${L} stroke-opacity=".5"/><path d="M5 34 Q30 40 55 34 L45 50 Q30 54 15 50Z" fill="#F6E2B8" ${L}/><path d="M6 55 Q14 51 22 55 T38 55 T54 55" fill="none" stroke="#7FB6D3" stroke-width="3" stroke-linecap="round"/></svg>`;
