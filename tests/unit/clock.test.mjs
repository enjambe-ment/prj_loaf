// 시계: 개발용 시간 당기기가 예전(날짜만 당기기)과 같게 움직이는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shiftedDate, dateKey, dayLabel, timeLabel, dayNum, HOUR_MS } from '../../js/core/clock.js';

// 예전 today(): new Date()에 setDate(+dayOffset)
const oldToday = (ms, dayOffset) => { const d = new Date(ms); d.setDate(d.getDate() + dayOffset); return dateKey(d); };

test('날짜만 당기면 예전 today()와 같아요', () => {
  const base = new Date(2026, 11, 21, 15, 30).getTime();
  for (const off of [0, 1, 10, 11, 40, 365, -3]) assert.equal(dateKey(shiftedDate(base, { dayOffset: off })), oldToday(base, off), String(off));
});

test('시간을 당기면 날짜가 넘어가요', () => {
  const base = new Date(2026, 11, 21, 22, 0).getTime();
  assert.equal(dateKey(shiftedDate(base, { hourOffset: 3 })), '2026-12-22');
  assert.equal(timeLabel(shiftedDate(base, { hourOffset: 3 })), '01:00');
  assert.equal(shiftedDate(base, { hourOffset: 3 }).getTime() - base, 3 * HOUR_MS);
});

test('당기기 값이 없거나 이상하면 0으로 봐요', () => {
  const base = new Date(2026, 0, 1, 9).getTime();
  assert.equal(shiftedDate(base).getTime(), base);
  assert.equal(shiftedDate(base, { dayOffset: undefined, hourOffset: NaN }).getTime(), base);
});

test('글자 모양', () => {
  assert.equal(dayLabel('2026-12-01'), '12월 1일');
  assert.equal(dayNum('2026-12-21') - dayNum('2026-11-21'), 30);
});
