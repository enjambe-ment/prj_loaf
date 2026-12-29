// 반죽이 산책 · 부엌 물건 그림 (임시 그림. 색연필 그림이 나오면 여기만 바꿔요)
const L = 'stroke="#6B4A33" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
const svg = (box, body, cls = '') => `<svg class="thing ${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;

export const bagPic = () => svg('0 0 60 60', `<path d="M19 26 Q20 6 30 6 Q40 6 41 26" fill="none" ${L} stroke-width="3"/><path d="M9 22 Q30 26 51 22 L48 54 Q30 58 12 54 Z" fill="#E3BF80" ${L}/><path d="M16 34 Q30 38 44 34" fill="none" ${L} stroke-dasharray="3 3"/>`);
export const bookPic = () => svg('0 0 60 60', `<path d="M12 9 Q30 6 47 9 V52 Q30 49 12 52 Z" fill="#BDD693" ${L}/><path d="M18 8 V51" ${L}/><path d="M25 22 Q33 15 41 22 V31 Q33 34 25 31 Z" fill="#F6E2B8" ${L}/>`);
export const framePic = () => svg('0 0 60 60', `<path d="M8 13 Q30 10 52 13 V49 Q30 52 8 49 Z" fill="#C98F5E" ${L}/><path d="M14 19 H46 V43 H14 Z" fill="#FCF7EB" ${L}/><path d="M22 43 V31 L30 24 L38 31 V43 Z" fill="#F2A56B" ${L}/>`);
export const mapPic = () => svg('0 0 60 60', `<path d="M8 16 L22 11 L38 17 L52 12 V44 L38 49 L22 43 L8 48 Z" fill="#FCF7EB" ${L}/><path d="M22 11 V43 M38 17 V49" fill="none" ${L} stroke-opacity=".5"/><path d="M14 38 Q22 24 30 32 T46 22" fill="none" ${L} stroke="#D97B4A" stroke-dasharray="4 4"/><circle cx="46" cy="22" r="3" fill="#D97B4A"/>`);

// 창밖: 오늘 하늘
export function windowPic(sky) {
  const bg = { clear: '#A9D3E9', cloudy: '#C9D6D8', rain: '#A8BCC6', snow: '#D5E2E8' }[sky] || '#A9D3E9';
  const cloud = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M4 16 Q-2 8 8 7 Q12 -2 21 4 Q32 0 33 10 Q40 16 31 17 Z" fill="#FCF7EB" ${L} stroke-opacity=".5"/>`;
  const drops = [[22, 58], [40, 66], [60, 56], [78, 68], [30, 80], [68, 84]];
  const inside = {
    clear: `<circle cx="74" cy="32" r="11" fill="#FFE08A" ${L} stroke-opacity=".5"/>${cloud(18, 44, .8)}`,
    cloudy: cloud(16, 22) + cloud(50, 40, .9),
    rain: cloud(16, 20) + cloud(48, 28, .9) + `<g ${L} stroke="#5E8CA6">${drops.map(([x, y]) => `<path d="M${x} ${y} l-3 9"/>`).join('')}</g>`,
    snow: cloud(16, 20) + cloud(48, 28, .9) + `<g fill="#FCF7EB">${drops.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`
  }[sky] || '';
  return svg('0 0 100 116', `<path d="M4 6 Q50 2 96 6 V104 Q50 107 4 104 Z" fill="#C98F5E" ${L}/><path d="M12 14 H88 V96 H12 Z" fill="${bg}" ${L}/>${inside}
    <path d="M12 96 V88 L24 78 L36 88 L50 76 L64 88 L76 80 L88 88 V96 Z" fill="#E8CFA6" ${L} stroke-opacity=".5"/><path d="M50 14 V96 M12 54 H88" stroke="#C98F5E" stroke-width="5"/><path d="M0 104 H100 V112 H0 Z" fill="#DDB584" ${L}/>`, 'window');
}
