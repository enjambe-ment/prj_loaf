// 반죽이 산책 · 들어오는 곳
// 폰이면 /m/ (모바일 화면), 그 밖(PC·태블릿)은 /pc/ 로 보내요.
//   /?v=m  또는 /?v=pc  : 직접 고르기 (이 브라우저가 기억해요)
//   /?v=auto            : 기억한 선택을 지우고 다시 자동으로
// 두 화면은 같은 주소라서 모은 재료와 기록을 같이 써요. 주소 뒤의 #, ?dev=1 같은 값은 그대로 넘겨요.
(function () {
  var KEY = 'banjuk-view', q = new URLSearchParams(location.search), v = q.get('v');
  try {
    if (v === 'auto') { localStorage.removeItem(KEY); v = null; }
    else if (v === 'm' || v === 'pc') localStorage.setItem(KEY, v);
    else v = localStorage.getItem(KEY);
  } catch (e) {}
  if (v !== 'm' && v !== 'pc') {
    var ua = navigator.userAgent, uad = navigator.userAgentData;
    var phoneUA = !/iPad|Tablet/i.test(ua) && ((uad && uad.mobile) || /iPhone|iPod|Windows Phone|Mobi/i.test(ua));
    // 기기 이름으로 모를 때: 손가락으로 쓰는 작은 화면이면 폰으로 봐요 (태블릿은 PC 화면)
    var smallTouch = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
    v = phoneUA || smallTouch ? 'm' : 'pc';
  }
  q.delete('v');
  var rest = q.toString();
  location.replace((v === 'pc' ? 'pc/' : 'm/') + (rest ? '?' + rest : '') + location.hash);
})();
