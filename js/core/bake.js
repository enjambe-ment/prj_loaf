// 반죽이 산책 · 굽기 (순수 함수: 같은 판이면 늘 같은 빵)
//
// bake({ run, minutes, recent, order }) → 빵
//   order: 주문 판정 (core/order.js, 주문 없이 걸었으면 null)
//   run: 끝난 한 판 (core/run.js), minutes: 걸은 분, recent: 최근 빵들 (요즘 없던 향 찾기)
// 숨은 점수는 화면에 숫자로 나오지 않아요. 단계('잘 구워졌어요', '인생 빵' …)와 맛 노트로만 보여요.
// 날씨는 점수에 들어가지 않아요. 질감·향·맛 노트만 바꿔요 ("다른 맛"이지 "더 좋은 맛"이 아니에요).
import { SCENTS, SUITS, SCORE, BREAD_TIERS, OVER_TIER, SING_AT, FIRST, INSIDE, PROOF_WORD, CRUST_LINE, WHY } from '../data/flavors.js';
import { JAR_TASTES } from '../data/jars.js';
import { stateOf, normalizePath } from './run.js';
import { hashStr } from '../data/shops.js';

export function scoreOf({ run, minutes, recent = [] }) {
  const t = run.dough.traits, proof = minutes / t.sweetMin;
  const dev = Math.abs(proof - 1);
  const fit = dev <= t.window ? 1 : Math.max(0, 1 - (dev - t.window) / SCORE.proofFalloff);
  const tags = [...new Set(run.scents.map(s => s.tag))];
  const suited = tags.filter(tag => SUITS[run.dough.temp].includes(tag)).length;
  const seen = new Set(recent.slice(-SCORE.recent).flatMap(b => b.scents.map(s => s.tag)));
  const fresh = tags.some(tag => !seen.has(tag));
  const p = {
    proof: Math.round(SCORE.proof * fit),
    harmony: Math.round(SCORE.harmony * Math.min(1, suited / SCORE.suitFull)),
    vigor: Math.round(SCORE.vigor * Math.max(0, Math.min(1, run.vigor ?? 1))),
    novelty: !tags.length ? 0 : fresh ? SCORE.novelty : Math.round(SCORE.novelty / 2)
  };
  return { score: p.proof + p.harmony + p.vigor + p.novelty, p, proof, state: stateOf(proof, t.window) };
}

export const tierOf = score => BREAD_TIERS.find(([min]) => score >= min)[1];

// 맛 노트: [첫맛 ← 걸은 곳·날씨] + [속 ← 습도·부풂] + [껍질] + [바탕 맛 ← 발효종] + [끝맛 ← 마지막에 들른 가게]
// inside: 주문의 '폭신'을 맞췄으면 습한 날에도 폭신하다고 말해요 (사장님 반응과 어긋나지 않게)
export function noteOf(run, state, inside = INSIDE[run.dough.hum]) {
  const d = run.dough, place = [...run.scents].reverse().find(s => FIRST.place[s.tag]);
  const first = place ? FIRST.place[place.tag] : FIRST.sky[d.sky] || FIRST.temp[d.temp];
  const lines = [`첫맛은 ${first}, 속은 ${PROOF_WORD[state === 'ready' ? 'ready' : state === 'over' ? 'over' : 'under']}${inside}해요.`];
  if (CRUST_LINE[d.traits.crust]) lines.push(CRUST_LINE[d.traits.crust]);
  const base = JAR_TASTES[run.taste];
  if (base && base.note) lines.push(base.note);
  const shop = [...run.scents].reverse().find(s => !FIRST.place[s.tag]);
  lines.push(shop ? `끝에 ${shop.from}의 ${SCENTS[shop.tag].n}이 은은하게 남아요.` : '끝맛은 담백해요.');
  return lines.join(' ');
}

// "왜 이렇게 구워졌을까?" — 가장 많이 놓친 것 하나, 다 잡았으면 오늘 날씨 이야기
export function whyOf(run, { p, state }) {
  const lost = [['proof', SCORE.proof - p.proof], ['harmony', SCORE.harmony - p.harmony], ['novelty', SCORE.novelty - p.novelty]].sort((a, b) => b[1] - a[1])[0];
  if (lost[1] > 0) return lost[0] === 'proof' ? WHY[state === 'over' ? 'over' : 'under'] : WHY[lost[0]];
  return WHY[run.dough.hum];
}

export function bake({ run, minutes, recent = [], order = null }) {
  const s = scoreOf({ run, minutes, recent });
  const soft = !!order && s.state === 'ready';   // 주문의 '폭신'을 맞췄어요
  let why = whyOf(run, s);
  if (soft && why === WHY.humid) why = WHY.normal;
  const path = normalizePath(run.path);
  const seed = hashStr([run.day, Math.round(minutes), run.dough.name, run.scents.map(x => x.tag + x.from).join(','), run.path.flat().join(',')].join('|'));
  return {
    day: run.day,
    dough: { name: run.dough.name, temp: run.dough.temp, hum: run.dough.hum, sky: run.dough.sky, crust: run.dough.traits.crust },
    where: run.where,
    minutes: Math.round(minutes),
    scents: run.scents.map(({ tag, from }) => ({ tag, from })),
    score: s.score, parts: s.p, state: s.state, proof: +s.proof.toFixed(2),
    // 너무 부푼 빵은 실패예요: 다른 점수가 높아도 노래하지 않아요
    tier: s.state === 'over' ? OVER_TIER : tierOf(s.score), sings: s.state !== 'over' && s.score >= SING_AT,
    note: noteOf(run, s.state, soft ? '폭신' : undefined), why,
    ...(order ? { order } : {}),
    seed, path
  };
}
