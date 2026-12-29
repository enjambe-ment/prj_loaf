// 반죽이 산책 · 한 판 진행 (S.run을 바꾸고 commit/save만 해요. 그리기는 지도·시트·빵 화면이 맡아요)
//
// - 데모 지도: 우리 집을 벗어나면 시작, 돌아오면 끝 (demo-map.js가 불러요)
// - 실제 지도: '산책 나가기' · '집에 왔어요' 버튼 (real-map.js)
// - 하루에 반죽이는 하나예요. 오늘 빵을 구웠으면 내일 새 반죽이를 만들어요.
// - 끝나면 굽고(core/bake.js) 빵 일기(S.breads)에 남겨요. 남은 반죽이는 발효종에 붙어 발효종이 조금 커져요.
// 알림: emit('run') = 반죽이 상태가 바뀜(시트·지도 다시 그리기), emit('bread', 빵) = 갓 구운 빵
import { S, save, commit, emit, today, now } from './store.js';
import { getWeather } from './weather-api.js';
import { createRun, minutesOf, proofOf, runState, addDistance as addDist, addScent, addPathPoint, isStale } from './core/run.js';
import { bake } from './core/bake.js';
import { SCENTS, SCENT_OF_KIND, ZONE_SCENT } from './data/flavors.js';
import { RUN, FEED_OF_KIND, RETURN } from './data/run-rules.js';
import { JAR_TASTES } from './data/jars.js';
import { mainTaste, jarName } from './core/jar.js';
import { currentJar } from './jar.js';
import { takeOrder, judgeRun, orderOpen } from './order.js';
import { isClue } from './core/order.js';
import { toast } from './toast.js';

export const todayBread = () => S.breads.find(b => b.day === today()) || null;
export const isRunning = (clock) => !!S.run && (!clock || S.run.clock === clock);
export const canStart = () => !S.run && !todayBread();
export const runMinutes = () => S.run ? minutesOf(S.run, now()) : 0;
export const runNow = () => S.run ? runState(S.run, now()) : null;

// ═════════ 시작 ═════════
export function start(clock) {
  if (!canStart()) return false;
  const w = getWeather(), jar = currentJar();
  S.run = createRun({ day: today(), at: now(), clock, dough: w.dough, where: w.here ? '내 동네' : '서울', jarId: jar.id, taste: mainTaste(jar) });
  S.run.order = takeOrder(w.dough);
  S.run.notified = 'rising';
  commit(); emit('run');
  toast('🥯', '오늘의 반죽이와 나섰어요', w.dough.rest ? `${w.dough.rest.text}. 무리하지 말고 짧게 걸어요` : `${w.dough.name}이에요`);
  return true;
}

// ═════════ 걷는 동안 ═════════
let lastMin = -1, saveAt = 0;
export function addDistance(units) {
  if (!isRunning('distance')) return;
  addDist(S.run, units);
  tick();
}
export function addPoint(dx, dy, step) {
  if (S.run && addPathPoint(S.run, dx, dy, step)) maybeSave();
}
const maybeSave = () => { if (performance.now() - saveAt > 2000) { saveAt = performance.now(); save(); } };

// 지나가기만 해도 묻는 향 (데모 지도의 공원·개천)
export function zoneScent(zone) {
  const z = ZONE_SCENT[zone]; if (!S.run || !z) return;
  if (addScent(S.run, z.tag, z.from, runMinutes())) {
    save(); emit('run');
    toast(SCENTS[z.tag].e, `${SCENTS[z.tag].n}이 묻었어요`, `${z.from}을 지나왔어요`);
  }
}

// 가게에 들르면: 걷는 중이면 그 가게 냄새(향)가 묻어요. 발효종 먹이는 빵집에서만 받아요. 가게 알림에 붙일 말을 돌려줘요
export function onVisit(shop, visits) {
  const feeds = FEED_OF_KIND[shop.kindId] || [];
  if (feeds.length) { const f = feeds[visits % feeds.length]; S.pantry[f] = (S.pantry[f] || 0) + 1; }
  const tag = SCENT_OF_KIND[shop.kindId];
  return S.run && tag ? rub(shop, tag) : null;
}
// 가게 향 묻히기. 돌려주는 말: { text, clue }. clue면 숨은 빵 조건 하나를 채운 거예요
function rub(shop, tag) {
  if (!addScent(S.run, tag, shop.n, runMinutes())) return null;
  save(); emit('run');
  const clue = !!S.run.order && orderOpen() && isClue(tag);
  if (clue) try { navigator.vibrate && navigator.vibrate([60, 60, 60]); } catch {}
  return { clue, text: clue ? `${shop.n}의 ${SCENTS[tag].n}이 반죽이에 배었어요` : `반죽이에 ${SCENTS[tag].n}이 묻었어요` };
}
// 나서기 전에 이미 들른 가게도, 걷는 중에 다시 가면 향은 묻어요 (재료는 하루 한 번)
export const canRub = shop => !!S.run && !!SCENT_OF_KIND[shop.kindId] && !S.run.scents.some(s => s.tag === SCENT_OF_KIND[shop.kindId] && s.from === shop.n);
export const rubAgain = shop => canRub(shop) ? rub(shop, SCENT_OF_KIND[shop.kindId]) : null;

// 상태가 바뀔 때 한 번만 알려 줘요 (화면을 안 봐도 되게 진동도)
const SAY = {
  ready: ['✨', '반죽이가 반짝여요!', '지금 집에 돌아가면 딱 좋아요'],
  over:  ['🫠', '반죽이가 축 처졌어요', '너무 부풀었어요. 내일 새 반죽이와 다시 걸어요']
};
function tick() {
  if (!S.run) return;
  const st = runNow();
  if (st !== S.run.notified) {
    const prev = S.run.notified; S.run.notified = st; save(); emit('run');
    if (SAY[st] && !(prev === 'over' && st === 'ready')) {
      toast(...SAY[st]);
      try { navigator.vibrate && navigator.vibrate(st === 'ready' ? [120, 80, 120] : 300); } catch {}
    }
  }
  const m = Math.floor(runMinutes());
  if (m !== lastMin) { lastMin = m; maybeSave(); emit('run'); }
}
setInterval(() => { if (isRunning('wall')) tick(); }, 1000);

// ═════════ 끝 ═════════
// quiet: 오래된 판을 열 때 굽는 경우 (빵은 다음에 화면이 뜨면 보여 줘요)
export function finish({ quiet = false } = {}) {
  if (!S.run) return null;
  const run = S.run, minutes = minutesOf(run, now());
  if (minutes < RUN.minMin && !quiet) {
    S.run = null; commit(); emit('run');
    toast('🏠', '금방 돌아왔어요', '반죽이는 발효종으로 돌아갔어요. 다시 나서면 새로 시작해요');
    return null;
  }
  const bread = bake({ run, minutes, recent: S.breads, order: judgeRun(run, runNow()) });
  bread.unseen = true;
  bread.taste = run.taste;
  bread.jar = jarName(returnToJar(run));
  S.breads.push(bread);
  S.run = null;
  commit(); emit('run');
  if (!quiet) emit('bread', bread);
  return bread;
}

// 남은 반죽이가 발효종에 붙어요: 발효종이 조금 커지고, 묻혀 온 향이 조금 남아요
function returnToJar(run) {
  const jar = S.jars.find(j => j.id === run.jarId) || S.jars[0];
  jar.mass = Math.min(RETURN.massMax, +((jar.mass || 1) + RETURN.massGain).toFixed(2));
  for (const k of Object.keys(jar.scents)) jar.scents[k] = +(jar.scents[k] * RETURN.scentKeep).toFixed(3);
  for (const s of run.scents) jar.scents[s.tag] = +((jar.scents[s.tag] || 0) + s.amt * (1 - RETURN.scentKeep)).toFixed(3);
  return jar;
}

// 반죽이 모습: 걸을수록 커지고, 딱 좋을 때 반짝이고, 너무 오래 걸으면 축 처져요
export function doughLook() {
  if (!S.run) return null;
  const p = proofOf(S.run, now()), state = runNow();
  const s = 0.8 + 0.6 * Math.min(p, 1.2);
  return { state, sx: state === 'over' ? s * 1.15 : s, sy: state === 'over' ? s * 0.72 : s, color: (JAR_TASTES[S.run.taste] || JAR_TASTES.mild).color };
}

// 개발용: 시간 건너뛰기
export function devWalk(min) {
  if (!S.run) return;
  if (S.run.clock === 'distance') S.run.walkedMin += min; else S.run.startedAt -= min * 6e4;
  save(); tick(); emit('run');
}

// 열 때: 오래된 판은 바로 구워 둬요
if (S.run && isStale(S.run, now(), today())) finish({ quiet: true });
