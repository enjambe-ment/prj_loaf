// 반죽이 산책 · 발효종 항아리: 그림과 부엌 선반
import { S, esc } from '../store.js';
import { JAR_TASTES } from '../data/jars.js';
import { RETURN } from '../data/run-rules.js';
import { jarName, mainTaste } from '../core/jar.js';
import { currentJar } from '../jar.js';
import { todayBread } from '../walk.js';

// 클수록 가득 차요. 속에서 발효종이 내다봐요
export function jarPic(jar) {
  const full = Math.min(1, ((jar.mass || 1) - 1) / (RETURN.massMax - 1)), y = +(34 - 18 * full).toFixed(1);
  return `<svg class="jar-pic" viewBox="0 0 48 58" aria-hidden="true">
    <rect x="9" y="0" width="30" height="8" rx="3" fill="#C98F5E" stroke="#6B4A33"/><rect x="4" y="9" width="40" height="48" rx="8" fill="#FFFDF6" stroke="#6B4A33" stroke-width="1.4"/>
    <path d="M7 ${y} Q24 ${y - 8} 41 ${y} V49 Q41 54 36 54 H12 Q7 54 7 49 Z" fill="${JAR_TASTES[mainTaste(jar)].color}"/>
    <g fill="#4A3527"><circle cx="18" cy="${y + 7}" r="2"/><circle cx="30" cy="${y + 7}" r="2"/></g>
    <circle cx="13" cy="${y + 12}" r="2.4" fill="#F4A3A3" opacity=".75"/><circle cx="35" cy="${y + 12}" r="2.4" fill="#F4A3A3" opacity=".75"/>
    <g fill="#fff" fill-opacity=".6"><circle cx="12" cy="50" r="2.2"/><circle cx="36" cy="46" r="2.8"/><circle cx="25" cy="52" r="1.6"/></g></svg>`;
}

// 부엌 선반. 나서기 전에 하나를 골라요. 걷는 중에는 오늘 쓴 항아리만 표시하고 못 바꿔요
export function jarsShelf() {
  const cur = S.run ? S.run.jarId : currentJar().id;
  const title = S.run ? '오늘의 발효종' : todayBread() ? '내일 쓸 발효종' : '오늘 쓸 발효종';
  const list = S.jars.map(j => `<button class="k-jar" data-act="jar" data-jar="${esc(j.id)}" aria-pressed="${j.id === cur}"${S.run ? ' disabled' : ''}>
    ${jarPic(j)}<b>${esc(jarName(j))}</b><small>${JAR_TASTES[mainTaste(j)].n} · ${j.mass.toFixed(1)}</small></button>`).join('');
  const none = S.jars.length === 1 ? '<p class="k-empty">빵집에 들르면<br>그 집 발효종을<br>받아 와요</p>' : '';
  return `<div class="k-jars"><h3>${title}</h3><div class="jars-shelf" role="group" aria-label="${title}">${list}${none}</div></div>`;
}
