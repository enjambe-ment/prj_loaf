// 반죽이 산책 · 빵이 노래하는 소리
// 갓 구운 빵이 식으면서 껍질이 타닥타닥 갈라지는 소리를 Web Audio로 만들어요 (음원 파일 없음).
// 사용자가 방금 누르거나 걸은 직후에만 불러요 (브라우저는 그때만 소리를 허락해요).
let ctx = null;
export function playSinging(seconds = 3.2) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const t0 = ctx.currentTime + 0.05;
    for (let i = 0; i < 46; i++) {
      // 처음엔 자주, 갈수록 드문드문
      const at = t0 + seconds * Math.pow(Math.random(), 1.6);
      const src = ctx.createBufferSource(); src.buffer = noise;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800 + Math.random() * 4200; bp.Q.value = 1.5 + Math.random() * 4;
      const g = ctx.createGain(); g.gain.value = 0.05 + Math.random() * 0.22;
      src.connect(bp).connect(g).connect(ctx.destination);
      src.start(at); src.playbackRate.value = 0.6 + Math.random() * 1.2;
    }
  } catch {}   // 소리를 못 내도 빵은 그대로예요
}
