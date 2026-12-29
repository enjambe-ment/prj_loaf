// 반죽이 산책 · 기록 모양과 옮기기 (순수 함수: localStorage를 몰라요)
//
// normalize(raw)는 어느 버전의 기록이든 받아 v3 모양으로 돌려줘요. raw는 바꾸지 않아요.
// - v2 기록(banjuk-walk-v2)과 그보다 예전 기록도 그대로 읽혀요. 빈 칸만 채워요.
// - v3에서 새로 생긴 칸(jars, pantry, run, breads, flavorMap, owners, legacy)은 아직 비어 있어요.
//   새 기획(REFACTOR_PLAN.md)의 M2~M5에서 하나씩 쓰기 시작해요.
// - 가게 기록의 inv·made(재료와 만든 메뉴)는 레시피가 살아 있는 동안 그대로 둬요.
//   레시피를 지우는 M5에서 legacy로 옮겨요. 걸어서 얻은 건 잃지 않아요.

export const VERSION = 3;

// 가게 하나의 기록. days: 들른 날짜 목록 → 단골 지수를 계산해요
export const blankShop = () => ({ visits:0, inv:{}, made:{}, found:[], lastVisit:'', lastTalk:'', days:[] });

// 발효종 항아리 하나. 여러 개 키울 수 있어서 배열(jars)로 둬요. 처음 하나는 우리 집 발효종, 나머지는 빵집에서 받아요.
// mass: 발효종 크기. 판이 끝난 반죽이가 다시 붙으면 커져요 (2026-12-21 결정).
export const blankJar = (id = 'jar1') => ({ id, name:'', mass:1, fedAt:null, food:{}, taste:{ sour:0, nutty:0, sweet:0 }, scents:{}, lineage:[], asleep:false });

// 섬: first = 둥실나무 빵을 받은 날, drift = 개천에 띄워 보낸 반죽이 (core/island.js)
export const blankIsland = () => ({ first:'', drift:[] });

// mode: 'demo' = 그려둔 동네 지도, 'real' = 카카오맵 + 실제 위치
// places: 실제 지도에서 찾은 가게 { id: { n, kind, lat, lng, cat } }
// jar: 다음 산책에 쓸 발효종 (jars의 id)
export const fresh = () => ({
  v: VERSION,
  shops:{}, cur:'bakery', dayOffset:0, hourOffset:0, x:200, y:500, mode:'demo',
  places:{}, closed:{}, missed:{}, wish:{}, gradeFix:{},
  jars:[blankJar()], jar:'jar1', pantry:{}, run:null, breads:[], flavorMap:{}, owners:{}, legacy:{},
  island:blankIsland()
});

const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const OBJ_KEYS = ['shops', 'places', 'closed', 'missed', 'wish', 'gradeFix', 'pantry', 'flavorMap', 'owners', 'legacy'];

export function normalize(raw) {
  const s = Object.assign(fresh(), isObj(raw) ? structuredClone(raw) : {});
  for (const k of OBJ_KEYS) if (!isObj(s[k])) s[k] = {};
  for (const [id, x] of Object.entries(s.shops)) {
    const y = { ...blankShop(), ...(isObj(x) ? x : {}) };
    for (const k of ['inv', 'made']) if (!isObj(y[k])) y[k] = {};
    for (const k of ['found', 'days']) if (!Array.isArray(y[k])) y[k] = [];
    if (!y.days.length && y.lastVisit) y.days = [y.lastVisit];
    s.shops[id] = y;
  }
  if (!Array.isArray(s.jars) || !s.jars.length) s.jars = [blankJar()];
  s.jars = s.jars.map((j, i) => ({ ...blankJar('jar' + (i + 1)), ...(isObj(j) ? j : {}) }));
  if (!s.jars.some(j => j.id === s.jar)) s.jar = s.jars[0].id;
  if (!Array.isArray(s.breads)) s.breads = [];
  if (!isObj(s.run)) s.run = null;
  s.island = { ...blankIsland(), ...(isObj(s.island) ? s.island : {}) };
  s.island.drift = Array.isArray(s.island.drift) ? s.island.drift.filter(d => isObj(d) && d.id && d.day).map(d => ({ sky:'cloudy', taste:'mild', got:'', ...d, scents: Array.isArray(d.scents) ? d.scents : [] })) : [];
  for (const k of ['dayOffset', 'hourOffset']) if (!Number.isFinite(s[k])) s[k] = 0;
  s.v = VERSION;
  return s;
}
