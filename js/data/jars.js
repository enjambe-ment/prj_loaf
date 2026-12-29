// 반죽이 산책 · 발효종 (값만 있어요. 계산은 core/jar.js)
//
// 발효종은 빵집에서만 얻어요. 빵집에 들를 때마다 그 집 발효종을 한 숟갈 꼭 받아요.
// 김밥집·라멘집·카페는 발효종과 상관없어요. 지나간 가게의 냄새(향)만 반죽이에 배요.
// 더 센 발효종은 없어요. 바탕 맛이 다를 뿐이에요.
export const HOME_JAR_NAME = '우리 집 발효종';
export const SPOON = 0.1;   // 이미 있는 발효종에 한 숟갈 더 얹으면 이만큼 커져요

// color: 항아리 속 발효종과 반죽이 색, note: 맛 노트에 붙는 한마디
export const JAR_TASTES = {
  mild:  { n: '담백한 맛', color: '#F3DDB3', note: '' },
  nutty: { n: '고소한 맛', color: '#E6B877', note: '씹을수록 고소해요.' },
  sour:  { n: '새콤한 맛', color: '#EFE08F', note: '씹을수록 새콤해요.' },
  sweet: { n: '달콤한 맛', color: '#F7C3A2', note: '씹을수록 달콤해요.' }
};
export const LOCAL_TASTES = ['nutty', 'sour', 'sweet'];   // 동네 빵집마다 이 가운데 하나
// 프랜차이즈 빵집은 어느 지점이나 같은 발효종 하나예요
export const FRANCHISE_JAR = { id: 'jar-franchise', name: '프랜차이즈 발효종' };
