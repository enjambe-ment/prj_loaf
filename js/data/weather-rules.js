// 반죽이 산책 · 날씨 → 오늘의 반죽 규칙표 (값만 있어요. 계산은 core/weather.js)
//
// 수치는 첫 구현안이에요 (REFACTOR_PLAN.md 3.1). 여기만 고치면 규칙이 바뀌어요.

// 하루 날씨를 낼 때 보는 시간 (이 기기 시간 기준, 7시~21시)
export const DAY_HOURS = [7, 21];

// 세 축: 기온 × 습도 × 하늘
export const TEMP = [   // 낮 평균 기온(℃)
  { id: 'cold', max: 9.5 },
  { id: 'cool', max: 25.5 },
  { id: 'hot',  max: Infinity }
];
export const HUM = [    // 낮 평균 상대습도(%)
  { id: 'dry',    max: 40.5 },
  { id: 'normal', max: 74.5 },
  { id: 'humid',  max: Infinity }
];

// WMO 날씨 코드 → 하늘
export const SKY_OF_CODE = {
  clear:  [0, 1],
  cloudy: [2, 3, 45, 48],
  rain:   [51, 53, 55, 61, 80],             // 가벼운 비·이슬비·약한 소나기
  snow:   [71, 73, 75, 77, 85, 86],
  storm:  [56, 57, 63, 65, 66, 67, 81, 82, 95, 96, 99]   // 강한 비·어는 비·뇌우 → 쉬는 날
};
// 비·눈은 낮 동안 이만큼 이상 시간에 있어야 그날의 하늘이 돼요 (잠깐 지나간 비는 치지 않아요)
export const WET_HOURS = 2;

// 쉬는 날 (1단계 근사. 2단계에서 기상청 특보·에어코리아로 바꿔요)
export const REST = {
  hotFeels: 33,     // 낮 최고 체감 기온 이상
  coldFeels: -12,   // 낮 최저 체감 기온 이하
  stormHours: 2,    // 강한 비·뇌우가 이 시간 이상
  pm10: 150,        // 미세먼지(㎍/㎥)가 2시간 넘게 이 값 이상 = 주의보 기준
  pm25: 75          // 초미세먼지(㎍/㎥)가 2시간 넘게 이 값 이상 = 주의보 기준
};
export const REST_WHY = {
  hot: '아주 더운 날이에요', cold: '아주 추운 날이에요', storm: '비바람이 센 날이에요', dust: '공기가 아주 나쁜 날이에요'
};

// 딱 좋은 때(분): 더우면 빨리, 추우면 천천히. 한 판 길이 결정(출퇴근 10분 ~ 일부러 30~60분)에 맞춰 범위를 잡았어요.
//   sweetMin = clamp(30 × 2^((15 − 기온) / 15), 10, 60)  → 30℃ ≈ 15분, 15℃ = 30분, 0℃ ≈ 60분
export const SWEET = { base: 30, pivotC: 15, halfC: 15, min: 10, max: 60 };
// 딱 좋은 구간의 너비 (딱 좋은 때의 ±비율). 습하면 무거워서 빨리 지쳐요 → 좁게
export const WINDOW = { humid: 0.15, normal: 0.25, dry: 0.25 };
// 향이 묻는 정도. 습하면 잘 달라붙어요
export const PICKUP = { humid: 1.4, normal: 1, dry: 0.8 };
// 껍질
export const CRUST = { dry: '바삭', normal: '보통', humid: '촉촉' };

// 반죽 이름 낱말: [이어 쓸 때, 끝낼 때]
export const WORDS = {
  temp: { cold: ['춥고', '추운'], cool: ['선선하고', '선선한'], hot: ['덥고', '더운'] },
  hum:  { dry: ['건조하고', '건조한'], humid: ['습하고', '습한'] },
  sky:  { cloudy: ['흐리고', '흐린'] }
};
// 비·눈 오는 날은 반죽 이름 자체가 달라요
export const SPECIAL_NOUN = { rain: '빗방울 반죽', snow: '하얀 반죽' };
export const BASE_NAME = '맑고 선선한 기본 반죽';

// 오늘 반죽을 쉬운 말로 (부엌의 반죽이 말풍선). 숫자 대신 누구나 아는 감각으로만 말해요
export const DOUGH_HINT = {
  temp: { cold: '추운 날이라 천천히 부풀어요. 오래 걸어도 괜찮아요.', cool: '선선한 날이라 알맞게 부풀어요.', hot: '더운 날이라 빨리 부풀어요. 짧게 걸어도 금방 구울 때가 돼요.' },
  hum:  { humid: '습해서 향이 잘 묻지만, 묵직해서 금방 지쳐요.', dry: '건조해서 껍질이 바삭하게 구워져요.', normal: '' },
  sky:  { rain: '비 오는 날에만 나오는 빵이 있어요.', snow: '아주 드문 하얀 반죽이에요.', clear: '', cloudy: '' }
};
// 걷는 중 반죽이 상태: [제목, 덧붙이는 말]
export const RUN_SAY = {
  rising: ['반죽이가 부풀고 있어요', ''],
  ready: ['반죽이가 반짝여요!', '지금 집에 돌아가면 딱 좋아요.'],
  over: ['너무 부풀어서 축 처졌어요', '집에 돌아가 쉬어요. 내일 새 반죽이와 다시 걸어요.']
};
