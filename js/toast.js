// 반죽이 산책 · 위에 잠깐 뜨는 알림
let timer;
// ms: 떠 있는 시간. 읽을 글이 길면 늘려요
// 장면이 바뀌면 앞 장면의 알림은 치워요
export function hideToast() { clearTimeout(timer); document.getElementById('toast').classList.remove('show'); }
export function toast(e, title, sub, ms = 2600) {
  const n = document.getElementById('toast');
  document.getElementById('tE').textContent = e;
  document.getElementById('tT').textContent = title;
  document.getElementById('tS').textContent = sub || '';
  n.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => n.classList.remove('show'), ms);
}
