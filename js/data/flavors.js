// 반죽이 산책 · 향과 맛 규칙표 (값만 있어요. 계산은 core/bake.js)
//
// 화면에 나오는 낱말은 누구나 아는 말만 써요: 바삭, 쫀득, 폭신, 촉촉, 고소, 새콤, 달콤 …
// 제빵 용어(수화율, 크럼, 기공, 발효 온도 …)는 쓰지 않아요. tests/unit/bake.test.mjs가 막아요.

// 반죽이에 묻는 향
export const SCENTS = {
  butter: { n: '버터 향',      e: '🧈' },
  sesame: { n: '참기름 향',    e: '🫗' },
  broth:  { n: '짭짤한 육수 향', e: '🍲' },
  coffee: { n: '커피 향',      e: '☕' },
  grass:  { n: '풀 향',        e: '🌿' },
  water:  { n: '물가 향',      e: '💧' }
};
// 가게 업종 → 묻는 향
export const SCENT_OF_KIND = { bakery: 'butter', kimbap: 'sesame', ramen: 'broth', cafe: 'coffee' };
// 지나가기만 해도 묻는 곳 (데모 지도의 공원·개천)
export const ZONE_SCENT = { park: { tag: 'grass', from: '공원' }, river: { tag: 'water', from: '개천' } };

// 오늘 기온과 어울리는 향. 어느 날씨든 어울리는 향이 셋 있어서, 날씨가 최고 점수를 바꾸지 않아요.
export const SUITS = {
  cold: ['butter', 'broth', 'coffee'],
  cool: ['grass', 'coffee', 'butter'],
  hot:  ['water', 'grass', 'sesame']
};

// 숨은 점수 (화면에 숫자로 안 나와요). 날씨는 여기 들어가지 않아요.
export const SCORE = {
  proof: 45,       // 딱 좋을 때 돌아왔나
  harmony: 25,     // 오늘과 어울리는 곳에 들렀나 (어울리는 향 suitFull개면 만점)
  vigor: 15,       // 나설 때 발효종 기운 (M4 전까지는 늘 가득)
  novelty: 15,     // 요즘 빵에 없던 향이 있나
  suitFull: 2,
  proofFalloff: 0.6, // 딱 좋은 구간을 벗어난 만큼(비율) 줄어서 이만큼 벗어나면 0
  recent: 3          // 요즘 = 최근 빵 몇 개
};
export const BREAD_TIERS = [[90, '인생 빵'], [70, '아주 잘 구워졌어요'], [50, '잘 구워졌어요'], [0, '아쉬워요']];
export const OVER_TIER = '너무 부풀었어요';   // 딱 좋은 때를 지나면 점수와 상관없이 실패예요
export const SING_AT = 50;   // 이 점수부터 빵이 노래해요

// 맛 노트 조각
export const FIRST = {
  place: { grass: '공원 바람처럼 싱그럽고', water: '물가 바람처럼 맑고' },
  sky:   { rain: '비 갠 골목처럼 서늘하고', snow: '첫눈처럼 깨끗하고' },
  temp:  { cold: '겨울 골목처럼 서늘하고', cool: '선선한 저녁처럼 가볍고', hot: '여름 그늘처럼 시원하고' }
};
export const INSIDE = { humid: '쫀득', normal: '폭신', dry: '폭신' };
export const PROOF_WORD = { under: '덜 부풀어 촘촘하지만 ', over: '많이 부풀어 납작해졌지만 ', ready: '' };
export const CRUST_LINE = { 바삭: '껍질은 바삭해요.', 촉촉: '껍질은 촉촉해요.', 보통: '' };

// "왜 이렇게 구워졌을까?" 한 줄
export const WHY = {
  under: '조금 일찍 돌아와서 덜 부풀었어요. 오늘 같은 날은 조금 더 걸어도 괜찮아요.',
  over: '오래 걸어서 많이 부풀었어요. 오늘 같은 날은 조금 일찍 돌아와도 돼요.',
  harmony: '오늘 날씨와 어울리는 곳에 들르면 더 맛있어져요.',
  novelty: '요즘 빵에 없던 향을 묻혀 오면 더 맛있어져요.',
  humid: '오늘은 습해서 속이 쫀득해졌어요.',
  dry: '오늘은 건조해서 껍질이 바삭해졌어요.',
  normal: '딱 좋을 때 돌아와서 고르게 부풀었어요.'
};
