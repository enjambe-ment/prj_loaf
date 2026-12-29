// 반죽이 산책 · 단골 지수 (순수 함수: 가게 기록 하나와 오늘 날짜만 받아요)
//
// 많이 간 것보다 오래, 꾸준히 간 걸 높게 쳐요.
//   방문 횟수 35 (로그 스케일) · 함께한 기간 25 (36개월까지) · 꾸준함 20 (방문 간격이 고를수록)
//   최근 방문 10 (발길이 끊기면 줄어요) · 알아봐 줌 10 (사장님께 쪽지를 받았으면)
import { dayNum } from './clock.js';

export const SEASONS = ['봄', '여름', '가을', '겨울'];
const seasonOf = d => { const m = +d.slice(5, 7); return m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3; };

export function dangolOf(x, todayKey) {
  const v = x.visits;
  const days = [...new Set(x.days.length ? x.days : (x.lastVisit ? [x.lastVisit] : []))].sort();
  const now = dayNum(todayKey);
  const months = days.length ? (now - dayNum(days[0])) / 30.4 : 0;
  const gaps = days.slice(1).map((d, i) => dayNum(d) - dayNum(days[i]));
  const mean = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
  const sd = gaps.length ? Math.sqrt(gaps.reduce((a, g) => a + (g - mean) ** 2, 0) / gaps.length) : 0;
  const since = days.length ? Math.max(0, now - dayNum(days[days.length - 1])) : Infinity;
  const p = {
    freq:   Math.min(35, Math.round(35 * Math.log(1 + v) / Math.log(41))),
    span:   Math.min(25, Math.round(25 * Math.min(months, 36) / 36)),
    steady: gaps.length >= 2 ? Math.round(20 * (1 - Math.min(sd / mean, 1))) : gaps.length === 1 ? 5 : 0,
    recent: since <= 14 ? 10 : since <= 30 ? 7 : since <= 60 ? 3 : 0,
    known:  x.found.includes('note') ? 10 : 0
  };
  const score = p.freq + p.span + p.steady + p.recent + p.known;
  const seasons = SEASONS.map((n, i) => days.some(d => seasonOf(d) === i));
  return { score, p, days, mean, since, months, seasons, overdue: gaps.length >= 2 && since > mean * 2 };
}
