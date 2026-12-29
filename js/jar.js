// 반죽이 산책 · 발효종 고르기와 받기 (S.jars, S.jar를 바꿔요)
import { S, commit } from './store.js';
import { isBakery, jarIdOf, jarOf } from './core/jar.js';
import { SPOON } from './data/jars.js';
import { RETURN } from './data/run-rules.js';

export const currentJar = () => S.jars.find(j => j.id === S.jar) || S.jars[0];
// 걷는 중에는 못 바꿔요 (오늘의 반죽이는 이미 떼어 냈어요)
export function pickJar(id) {
  if (S.run || !S.jars.some(j => j.id === id)) return false;
  S.jar = id; commit(); return true;
}

const jarFrom = shop => S.jars.find(j => j.id === jarIdOf(shop));
// 이 빵집의 발효종을 아직 안 받았나
export const newJarAt = shop => isBakery(shop) && !jarFrom(shop);
// 빵집에 들르면 언제나 한 숟갈: 처음이면 새 항아리, 다음부터는 그 항아리가 조금 커져요. 빵집이 아니면 null (저장은 부르는 쪽이 해요)
export function takeSpoon(shop) {
  if (!isBakery(shop)) return null;
  const have = jarFrom(shop);
  if (have) { have.mass = Math.min(RETURN.massMax, +((have.mass || 1) + SPOON).toFixed(2)); return { jar: have, isNew: false }; }
  const jar = jarOf(shop);
  S.jars.push(jar);
  return { jar, isNew: true };
}
