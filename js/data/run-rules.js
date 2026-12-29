// 반죽이 산책 · 한 판 규칙표 (값만 있어요. 계산은 core/run.js)
// 첫 구현안이에요 (REFACTOR_PLAN.md 3.3). 여기만 고치면 규칙이 바뀌어요.

export const RUN = {
  homeR: 44,            // 데모 지도: 우리 집에서 이만큼 벗어나면 판이 시작, 들어오면 끝 (지도 단위)
  demoMinPerUnit: 1 / 36, // 데모 지도는 걸은 거리로 시간을 세요: 36단위 = 1분 (집 ↔ 빵집 왕복 ≈ 14분. 아주 더운 날에도 딱 좋을 때 돌아올 수 있게)
  minMin: 1,            // 이만큼은 걸어야 '돌아왔다'로 쳐요 (집 앞에서 서성이다 끝나지 않게)
  autoFinishH: 12,      // 이보다 오래된 판은 다음에 열 때 바로 구워요 (벌 없음)
  pathStep: 14,         // 걸은 길: 이 거리마다 점 하나 (데모 단위, 실제 지도는 미터)
  pathMax: 40           // 점이 이보다 많아지면 하나 걸러 하나씩 줄여요
};

// 발효종 먹이는 빵집에서만 받아요 (먹이 주기는 M4에서 열려요). 다른 가게는 발효종과 상관없어요
export const FEED_OF_KIND = { bakery: ['flour', 'whole', 'rye'] };
export const FEED_NAME = { flour: '밀가루', whole: '통밀', rye: '호밀', water: '물', honey: '꿀', fruit: '과일' };

// 판이 끝난 반죽이 일부는 빵이 되고, 나머지는 발효종에 붙어요 (2026-12-21 결정)
export const RETURN = { massGain: 0.1, massMax: 5, scentKeep: 0.9 };
