// 반죽이 산책 · 가게 데이터: 업종, 재료, 레시피, 등급, 화면 색과 도형 (화면·저장과 상관없는 값과 계산만 있어요)
// ═════════ 게임 데이터 ═════════
// 가게 하나 = 이 배열의 한 줄. 새 업종은 여기에 한 줄 더하면 지도·가방·레시피·사장님 탭이 모두 생겨요.
// items의 min = 그 재료가 나오기 시작하는 방문 횟수, w = 나오는 빈도, talkOnly = 사장님께 말 걸어야만 받음
const NOTE = (c) => ({ k:'note', n:'사장님 쪽지', e:'✉️', min:3, w:0, rar:'사장님 선물', c, talkOnly:true });
export const SHOPS = [
  { id:'bakery', n:'흰 지붕 빵집', kind:'빵집', x:136, y:196, roof:'#FFFFFF', wall:'#F4E3CC', door:'#B5743A', mark:'#E2584B',
    station:'오븐', verb:'굽기', secret:'bakery-demo',
    items:[
      { k:'flour',   n:'밀가루',      e:'🌾', min:1,  w:5, c:'#F6EEDD' },
      { k:'sugar',   n:'설탕',        e:'🧂', min:1,  w:3, c:'#F2ECFA' },
      { k:'butter',  n:'버터',        e:'🧈', min:3,  w:3, c:'#FFE27A' },
      { k:'milk',    n:'우유',        e:'🥛', min:3,  w:2, c:'#DCEEFF' },
      { k:'jam',     n:'딸기잼',      e:'🍓', min:5,  w:2, c:'#FF9AA8' },
      NOTE('#BBA8F2') ],
    premium:[
      { k:'isigny',  n:'이즈니 버터',  e:'🧈', c:'#FFF0A8' },
      { k:'starter', n:'구운 호두',    e:'🌰', c:'#D2AE84' },   // 전에는 '천연 발효종'이었어요. 발효종은 이제 빵집에서 늘 받아서(jar.js) 재료에서 뺐어요. k는 예전 기록을 위해 그대로
      { k:'wheat',   n:'유기농 통밀',  e:'🌾', c:'#C9A46B' },
      { k:'berry',   n:'제철 생딸기',  e:'🍓', c:'#FF6F7F' } ],
    recipes:[
      { k:'jamtoast',  n:'딸기잼 식빵',          e:'🍞', needs:{ flour:2, butter:1, jam:1 } },
      { k:'croissant', n:'버터 크루아상',        e:'🥐', needs:{ flour:2, butter:2, milk:1 } },
      { k:'secret',    n:'사장님 비밀 레시피 빵', e:'🎁', needs:{ flour:2, jam:1, note:1 } },
      { k:'isignycro', n:'이즈니 버터 크루아상', e:'✨', needs:{ flour:2, isigny:1, milk:1 } },
      { k:'campagne',  n:'호두 깜빠뉴',          e:'🥖', needs:{ flour:3, starter:1 } },
      { k:'wheatloaf', n:'통밀 식빵',            e:'🍞', needs:{ wheat:1, milk:1, sugar:1 } },
      { k:'berrycake', n:'생딸기 생크림빵',      e:'🍰', needs:{ flour:1, milk:1, berry:1 } } ] },

  { id:'kimbap', n:'모퉁이 김밥', kind:'김밥집', x:136, y:392, roof:'#7BB66A', wall:'#F6F0E2', door:'#5E8A50', mark:'#2F5E2A',
    station:'도마', verb:'말기', secret:'kimbap-demo',
    items:[
      { k:'rice',    n:'밥',          e:'🍚', min:1,  w:5, c:'#FFFFFF' },
      { k:'gim',     n:'김',          e:'🟩', min:1,  w:4, c:'#4E6B4A' },
      { k:'egg',     n:'계란 지단',   e:'🥚', min:3,  w:3, c:'#FFE58A' },
      { k:'carrot',  n:'당근',        e:'🥕', min:3,  w:3, c:'#FFB37A' },
      { k:'pepper',  n:'땡초',        e:'🌶️', min:5,  w:2, c:'#FF7A6B' },
      NOTE('#BBA8F2') ],
    premium:[
      { k:'danmuji', n:'직접 담근 단무지', e:'🟡', c:'#FFD84A' },
      { k:'sesame',  n:'방앗간 참기름',    e:'🫗', c:'#E0A84A' },
      { k:'gopchang', n:'곱창김',          e:'🌊', c:'#2F4A3A' },
      { k:'burdock', n:'조린 우엉',        e:'🪵', c:'#8A5A3B' } ],
    recipes:[
      { k:'basic',  n:'기본 김밥',           e:'🍙', needs:{ rice:2, gim:1, egg:1, carrot:1 } },
      { k:'spicy',  n:'땡초 김밥',           e:'🔥', needs:{ rice:2, gim:1, pepper:1 } },
      { k:'secret', n:'사장님 비밀 김밥',    e:'🎁', needs:{ rice:2, pepper:1, note:1 } },
      { k:'house',  n:'단무지 듬뿍 김밥',    e:'✨', needs:{ rice:2, gim:1, danmuji:1 } },
      { k:'mini',   n:'참기름 꼬마김밥',     e:'🫗', needs:{ rice:2, gim:1, sesame:1 } },
      { k:'gopgim', n:'곱창김 계란김밥',     e:'🌊', needs:{ rice:2, gopchang:1, egg:1 } },
      { k:'ueong',  n:'우엉 김밥',           e:'🪵', needs:{ rice:2, gim:1, burdock:1 } } ] },

  { id:'ramen', n:'골목 라멘', kind:'일본 라멘집', x:265, y:62, roof:'#C8453A', wall:'#F2E2CF', door:'#3A2A22', mark:'#FFFFFF',
    station:'냄비', verb:'끓이기', secret:'ramen-demo',
    items:[
      { k:'noodle', n:'생면',          e:'🍝', min:1,  w:5, c:'#F7E3A6' },
      { k:'scallion', n:'대파',        e:'🥬', min:1,  w:4, c:'#9ED67E' },
      { k:'chashu', n:'차슈',          e:'🥩', min:3,  w:3, c:'#D98C7A' },
      { k:'ajitama', n:'반숙 계란',    e:'🥚', min:3,  w:3, c:'#FFD27A' },
      { k:'tonkotsu', n:'진한 돈코츠 육수', e:'🍲', min:5, w:2, c:'#F3E6D2' },
      NOTE('#BBA8F2') ],
    premium:[
      { k:'tare',   n:'비법 타레',     e:'🏺', c:'#8A5A3B' },
      { k:'handmade', n:'자가제면 생면', e:'🍜', c:'#F2D27A' },
      { k:'yuzu',   n:'유자 껍질',     e:'🍋', c:'#FFE14D' },
      { k:'menma',  n:'직접 삶은 멘마', e:'🎋', c:'#C9A46B' } ],
    recipes:[
      { k:'shoyu',    n:'쇼유 라멘',          e:'🍜', needs:{ noodle:1, scallion:1, chashu:1 } },
      { k:'tonkotsu', n:'돈코츠 라멘',        e:'🍥', needs:{ noodle:1, tonkotsu:1, ajitama:1 } },
      { k:'secret',   n:'사장님 비밀 라멘',   e:'🎁', needs:{ noodle:1, tonkotsu:1, note:1 } },
      { k:'house',    n:'비법 타레 라멘',     e:'🏮', needs:{ noodle:1, tare:1, chashu:1 } },
      { k:'tsukemen', n:'자가제면 츠케멘',    e:'🥢', needs:{ handmade:1, tonkotsu:1 } },
      { k:'shio',     n:'유자 시오 라멘',     e:'🍋', needs:{ noodle:1, yuzu:1, scallion:1 } },
      { k:'menmaR',   n:'멘마 듬뿍 라멘',     e:'🎋', needs:{ noodle:1, menma:1, chashu:1 } } ] },

  { id:'cafe', n:'창가 카페', kind:'카페', x:265, y:392, roof:'#8A5A3B', wall:'#F5EBDD', door:'#5A3A28', mark:'#F2C14E',
    station:'머신', verb:'내리기', secret:'cafe-demo',
    items:[
      { k:'bean',   n:'원두',          e:'🫘', min:1,  w:5, c:'#9A6A48' },
      { k:'water',  n:'물',            e:'💧', min:1,  w:4, c:'#CFE8FF' },
      { k:'milk',   n:'우유',          e:'🥛', min:3,  w:3, c:'#FFFFFF' },
      { k:'syrup',  n:'시럽',          e:'🍯', min:3,  w:2, c:'#F2C14E' },
      NOTE('#BBA8F2') ],
    premium:[
      { k:'single',  n:'싱글 오리진 원두', e:'🌟', c:'#6B4426' },
      { k:'vanilla', n:'수제 바닐라빈',    e:'🌱', c:'#E9DCA8' },
      { k:'roasted', n:'오늘 볶은 원두',   e:'🔥', c:'#4A2E1C' },
      { k:'raw',     n:'비정제 원당',      e:'🟤', c:'#B07A45' } ],
    recipes:[
      { k:'americano', n:'아메리카노',       e:'☕', needs:{ bean:1, water:1 } },
      { k:'cafelatte', n:'카페 라떼',        e:'🥛', needs:{ bean:1, milk:1 } },
      { k:'secret',    n:'사장님 비밀 메뉴', e:'🎁', needs:{ bean:1, syrup:1, note:1 } },
      { k:'drip',      n:'오늘의 핸드드립',  e:'🌟', needs:{ single:1, water:1 } },
      { k:'latte',     n:'바닐라빈 라떼',    e:'🍨', needs:{ bean:1, milk:1, vanilla:1 } },
      { k:'espresso',  n:'갓 볶은 에스프레소', e:'🔥', needs:{ roasted:1, water:1 } },
      { k:'brownlatte', n:'원당 라떼',       e:'🟤', needs:{ bean:1, milk:1, raw:1 } } ] }
];
export const TIERS = [[0,'첫 만남'],[3,'아는 사이'],[5,'단골'],[10,'찐단골']];
export const RARITY = v => v >= 10 ? '찐단골 전용' : v >= 5 ? '단골 전용' : v >= 3 ? '보통' : '흔한';
export const shopById = Object.fromEntries(SHOPS.map(s => [s.id, s]));
export const itemOf = (shop, k) => shop.items.find(i => i.k === k);

// ═════════ 가게 등급과 가게별 재료 ═════════
// 카카오 카테고리 끝에 브랜드가 붙으면 프랜차이즈예요. 예: "음식점 > 간식 > 제과,베이커리 > 파리바게뜨"
// - local(동네 가게): 업종 공통 재료 + 그 가게만의 특별 재료 2가지 (가게마다 다르게 골라져요)
// - branch(○○점이지만 브랜드 표시 없음, 작은 체인): 특별 재료 1가지
// - franchise(프랜차이즈): 업종 공통 재료만. 어느 지점이나 같아요
// 카카오가 브랜드를 안 붙여도 알려진 프랜차이즈 (이름이 이걸로 시작하거나 포함하면)
export const KNOWN_FRANCHISE = ['파리바게뜨','뚜레쥬르','던킨','크리스피크림','스타벅스','투썸플레이스','이디야','메가MGC커피','메가커피','컴포즈커피','빽다방','할리스','폴바셋','커피빈','엔제리너스','파스쿠찌','더벤티','매머드','감성커피','공차','김밥천국','김가네','고봉민김밥','바르다김선생','얌샘김밥','김밥나라','미소야','아비꼬'];
// 호텔·백화점·쇼핑몰 안의 매장은 동네 가게로 치지 않아요
export const VENUE_RE = /호텔|백화점|아울렛|면세점|쇼핑몰|타임스퀘어|스타필드|공항|더현대|롯데월드몰|IFC몰|코엑스몰/;
export const GENERIC_LEAF = ['카페','커피전문점','제과,베이커리','분식','김밥','일본식라면','라면','라멘','테마카페','디저트카페','도넛','일식','간식'];
export function gradeOf(name, cat) {
  const parts = (cat || '').split('>').map(x => x.trim()).filter(Boolean), leaf = parts[parts.length - 1] || '';
  const norm = x => x.replace(/\s/g, '').toLowerCase();
  if (parts.length >= 3 && !GENERIC_LEAF.includes(leaf) && norm(name).startsWith(norm(leaf))) return 'franchise';
  if (KNOWN_FRANCHISE.some(b => norm(name).includes(norm(b)))) return 'franchise';
  if (VENUE_RE.test(name) || VENUE_RE.test(cat || '')) return 'branch';
  if (/\S\s+\S*점$/.test(name)) return 'branch';
  return 'local';
}
export const GRADE = {
  local:     { e:'🏡', n:'동네 가게',  picks:2 },
  branch:    { e:'🏬', n:'체인·입점 매장', picks:1 },
  franchise: { e:'🏢', n:'프랜차이즈', picks:0 }
};
export function hashStr(t) {
  let h = 2166136261; for (const ch of t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;   // 비슷한 id도 골고루 섞이게
  return h >>> 0;
}

// 업종 틀 + 등급 + 가게 id → 그 가게에서 나오는 재료와 만들 수 있는 레시피
export function stockFor(tpl, grade, id) {
  const picks = GRADE[grade].picks;
  const order = tpl.premium.map((p, i) => i).sort((a, b) => hashStr(id + '#' + a) - hashStr(id + '#' + b));
  const mins = picks === 2 ? [6, 10] : [10];
  const special = order.slice(0, picks).map((idx, j) => ({ ...tpl.premium[idx], min: mins[j], w: j === 0 && picks === 2 ? 2 : 1, special: true }));
  const items = [...tpl.baseItems.filter(i => !i.talkOnly), ...special, ...tpl.baseItems.filter(i => i.talkOnly)];
  const recipes = tpl.allRecipes.filter(r => Object.keys(r.needs).every(k => items.some(i => i.k === k)));
  return { items, recipes, grade, special: special.map(i => i.n) };
}

// ═════════ 화면 색과 도형 ═════════
// 업종마다 단색 블록 하나 + 큰 도형 하나. 프랜차이즈는 회색 블록 위에 업종 도형만 색으로 남겨요(어디나 똑같은 곳).
export const TILE = { bakery:'#F2A56B', kimbap:'#BDD693', ramen:'#E3BF80', cafe:'#A1CFE8' };
export const GRAY = '#DDD3C1', GONE_TILE = '#D0C5B2';
export const tileOf = shop => shop.grade === 'franchise' ? GRAY : TILE[shop.kindId] || GRAY;
// 블록 뒤에 까는 도형 (viewBox 0 0 100 100)
export function shapeSvg(kind, color) {
  const f = `fill="${color}"`;
  const body = {
    bakery: `<circle cx="58" cy="60" r="40" ${f}/>`,
    kimbap: `<circle cx="58" cy="60" r="40" ${f}/><circle cx="58" cy="60" r="22" fill="#fff" fill-opacity=".55"/><circle cx="58" cy="60" r="9" ${f}/>`,
    ramen:  `<path d="M14 48 H100 A43 43 0 0 1 14 48 Z" ${f}/><rect x="40" y="6" width="7" height="46" transform="rotate(18 43 29)" ${f}/><rect x="56" y="6" width="7" height="46" transform="rotate(18 59 29)" ${f}/>`,
    cafe:   `<polygon points="58,14 100,56 58,98 16,56" ${f}/>`,
    gone:   `<rect x="44" y="-6" width="18" height="120" transform="rotate(45 53 54)" ${f}/><rect x="44" y="-6" width="18" height="120" transform="rotate(-45 53 54)" ${f}/>`
  }[kind] || '';
  return `<svg class="shape" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
}
export const shapeColor = shop => shop.grade === 'franchise' ? TILE[shop.kindId] : 'rgba(255,255,255,.42)';

// 데모 가게는 자기 자신이 업종 틀이에요(동네 가게로 쳐요). 실제 카카오 가게는 kindId로 이 틀을 빌려 써요.
SHOPS.forEach(s => {
  s.kindId = s.id; s.baseItems = s.items; s.allRecipes = s.recipes;
  Object.assign(s, stockFor(s, 'local', s.id));
});
