// 반죽이 산책 · 발효종 항아리 (순수 함수: 화면·저장을 몰라요)
import { blankJar } from './migrate.js';
import { hashStr } from '../data/shops.js';
import { HOME_JAR_NAME, FRANCHISE_JAR, JAR_TASTES, LOCAL_TASTES } from '../data/jars.js';

export const isBakery = shop => !!shop && shop.kindId === 'bakery';
const isFranchise = shop => shop.grade === 'franchise';

// 빵집마다 자기 항아리가 하나. 프랜차이즈는 어느 지점이나 같은 하나
export const jarIdOf = shop => isFranchise(shop) ? FRANCHISE_JAR.id : 'jar-' + shop.id;
export const tasteOfShop = shop => isFranchise(shop) ? 'mild' : shop.real ? LOCAL_TASTES[hashStr(shop.id + '|jar') % LOCAL_TASTES.length] : 'nutty';

// 그 빵집에서 처음 받는 한 숟갈 → 새 항아리
export function jarOf(shop) {
  const j = blankJar(jarIdOf(shop)), t = tasteOfShop(shop);
  if (t !== 'mild') j.taste[t] = 1;
  j.name = isFranchise(shop) ? FRANCHISE_JAR.name : `${shop.n} 발효종`;
  j.lineage = [shop.n];
  return j;
}

export const jarName = jar => (jar && jar.name) || HOME_JAR_NAME;
// 바탕 맛: 가장 진한 맛 하나. 아직 아무 맛도 배지 않았으면 담백해요
export function mainTaste(jar) {
  const [k, v] = Object.entries((jar && jar.taste) || {}).sort((a, b) => b[1] - a[1])[0] || [];
  return v > 0 && JAR_TASTES[k] ? k : 'mild';
}
