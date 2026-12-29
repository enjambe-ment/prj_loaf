// 단골 지수: core/dangol.js로 옮긴 계산이 옛 game.js의 계산과 똑같은지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dangolOf } from '../../js/core/dangol.js';

// 옮기기 전 game.js의 dangolScore 본문 그대로 (peek(id) → x, today() → todayKey)
const SEASONS = ['봄', '여름', '가을', '겨울'];
const seasonOf = d => { const m = +d.slice(5, 7); return m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3; };
const dayNum = d => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5);
function oldScore(x, todayKey) {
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

const shop = (o) => ({ visits: 0, inv: {}, made: {}, found: [], lastVisit: '', lastTalk: '', days: [], ...o });
const CASES = [
  shop({}),
  shop({ visits: 1, lastVisit: '2026-12-21' }),
  shop({ visits: 2, days: ['2026-12-01', '2026-12-08'], lastVisit: '2026-12-08' }),
  shop({ visits: 12, found: ['note'], days: ['2025-01-03', '2025-04-10', '2025-07-01', '2025-10-20', '2026-01-05', '2026-12-20'] }),
  shop({ visits: 40, days: Array.from({ length: 40 }, (_, i) => `2026-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + i % 28).padStart(2, '0')}`) }),
  shop({ visits: 5, days: ['2026-06-01', '2026-06-08', '2026-06-15'] })   // 오래 안 감 → overdue
];

test('옛 계산과 똑같아요', () => {
  for (const todayKey of ['2026-12-21', '2027-03-01']) {
    CASES.forEach((x, i) => assert.deepEqual(dangolOf(x, todayKey), oldScore(x, todayKey), `case ${i} @ ${todayKey}`));
  }
});

test('점수는 0~100', () => {
  for (const x of CASES) { const { score } = dangolOf(x, '2026-12-21'); assert.ok(score >= 0 && score <= 100); }
});
