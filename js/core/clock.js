// 반죽이 산책 · 시계 (순수 함수: 화면·저장을 몰라요)
//
// 게임 속 '지금'은 실제 시각에 개발용 시간 당기기(dayOffset 일, hourOffset 시간)를 더한 값이에요.
// 발효종처럼 몇 시간에 걸쳐 바뀌는 것을 시험하려고 시간 단위로도 당길 수 있어요.

export const HOUR_MS = 36e5, DAY_MS = 864e5;
const pad = n => String(n).padStart(2, '0');

// 당긴 시각 (Date). 날짜는 setDate로 더해서, 예전처럼 달력 날짜 기준으로 넘어가요.
export function shiftedDate(realMs, { dayOffset = 0, hourOffset = 0 } = {}) {
  const d = new Date(realMs + (Number(hourOffset) || 0) * HOUR_MS);
  d.setDate(d.getDate() + (Number(dayOffset) || 0));
  return d;
}

// 이 기기 시간대 기준 'YYYY-MM-DD'
export const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const timeLabel = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const dayLabel = key => `${+key.slice(5, 7)}월 ${+key.slice(8, 10)}일`;
// 'YYYY-MM-DD' → 날짜 번호 (두 날짜 사이 날 수를 셀 때)
export const dayNum = key => Math.round(Date.parse(key + 'T00:00:00Z') / DAY_MS);
