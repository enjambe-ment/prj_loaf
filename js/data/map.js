// 반죽이 산책 · 데모 지도 모양 (화면과 상관없는 값만 있어요)
// ═════════ 데모 지도 모양 (viewBox 0 0 400 560) ═════════
// 바닥은 흰색 = 길. 블록은 회색 타일, 그 사이 흰 틈이 골목이에요.
// 가게와 우리 집은 모두 viewBox 안에 있어요. 바깥은 화면이 넓을 때(PC) 이어져 보이는 동네예요.
export const MAP_W = 400, MAP_H = 560;
const COLS = Array.from({ length: 27 }, (_, i) => 82 + 130 * (i - 13));   // 블록 너비 106 + 골목 24
const ROWS = [[-392, 84], [-284, 76], [-184, 160], [0, 108], [132, 160], [352, 76], [452, 108], [584, 160], [768, 76]];
export const PARK = [212, 132, 106, 98];
export const PARKS = [PARK, [472, 352, 106, 76], [-178, 0, 106, 108], [732, 0, 106, 108], [-438, 452, 106, 108]];
// 바깥 동네는 블록을 둘로 나눈 곳을 섞어서 똑같은 칸이 반복돼 보이지 않게 해요 (늘 같은 모양)
const split = (x, y, h, n) => n === 0 && h >= 100 ? [[x, y, 106, h - 62], [x, y + h - 50, 106, 50]]
  : n === 2 ? [[x, y, 47, h], [x + 59, y, 47, h]] : [[x, y, 106, h]];
export const BLOCKS = [
  ...COLS.flatMap((x, i) => ROWS.flatMap(([y, h], j) => {
    if (x === PARK[0] && y === PARK[1]) return [];
    const outside = x < -48 || x > 342 || y < 0 || y > 452, park = PARKS.some(p => p[0] === x && p[1] === y);
    return outside && !park ? split(x, y, h, (i * 3 + j * 5) % 4) : [[x, y, 106, h]];
  })),
  [212, 242, 106, 50]   // 공원 아래 작은 블록
];
const EDGE = 1800;   // 개천은 화면 끝까지
export const RIVER = [-EDGE, 306, MAP_W + EDGE * 2, 34], BRIDGE = [188, 300, 24, 46];
export const BRIDGES = [-3, -2, -1, 0, 1, 2, 3, 4].map(i => [188 + 260 * i, 300, 24, 46]);
export const HOME = { x: 136, y: 496 };
export const SHOP_FRONT = 30;   // 가게 앞에 서는 자리: 중심에서 이만큼 아래
export const SHOP_REACH = 54;   // 가게 중심에서 이만큼 가까우면 들르기 버튼이 떠요
