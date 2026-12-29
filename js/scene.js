// 반죽이 산책 · 그림책 장면 넘기기
//   kitchen 부엌(나서기 전·돌아온 뒤) → street 골목(지도) → shop 가게 안(들르기) → 오븐 앞(굽기 결과, ui/bread.js 창)
//   island 섬(부엌 선반의 종이배로 가요)
// 장면은 겹쳐 놓고 위에 덮어요. 지도는 늘 뒤에 있어서 크기를 잃지 않아요 (카카오맵이 깨지지 않게).
import { emit } from './store.js';
import { hideToast } from './toast.js';

const LAYERS = { kitchen: document.getElementById('kitchen'), shop: document.getElementById('shop'), island: document.getElementById('island') };
const street = document.getElementById('mapWrap');
let now = 'street';
export const scene = () => now;

export function showScene(name) {
  if (name === now) return;
  now = name; hideToast();
  document.body.dataset.scene = name;
  for (const [k, node] of Object.entries(LAYERS)) node.hidden = k !== name;
  street.inert = name !== 'street';
  emit('scene', name);
}
