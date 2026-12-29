// 반죽이 산책 · 시작
// <body data-layout="mobile|pc">에 따라 안내 문구만 조금 달라지고, 게임 코드는 두 화면이 같이 써요.
import { S } from './store.js';
import './demo-map.js';
import { setMode, resumeReal } from './real-map.js';
import './shop-scene.js';
import './kitchen.js';
import { renderStreet } from './street.js';
import { showScene } from './scene.js';
import { showView } from './pages.js';
import './keyboard.js';
import { showUnseen } from './ui/bread.js';

const wantReal = S.mode === 'real';
setMode('demo');                 // 먼저 데모 지도로 그려두고
showView('walk');
renderStreet();
showScene(S.run ? 'street' : 'kitchen');   // 걷던 중이면 골목에서 이어요
if (wantReal) resumeReal();      // 지난번에 실제 위치 모드였으면, 권한이 이미 있을 때만 다시 켜요
showUnseen();                    // 아직 못 본 빵이 있으면 (창을 닫았거나, 오래된 판을 열면서 구웠으면) 보여 줘요
