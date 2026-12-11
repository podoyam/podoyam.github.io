// ===== 상태(State) =====
const state = {
  nfPlan: null, nfPrice: 0, nfHasAd: false, nfAdSec: 0,
  nfJoined: false, ytStarted: false,
  nfPlayed: false, ytPlayed: false,
  ytAdSec: 0,
  nfLog: [], ytLog: [],
  catCount: {}, currentVideo: null, liked: {}
};
const $ = id => document.getElementById(id);
const won = n => n.toLocaleString('ko-KR') + '원';

// ===== 장면 열기 + 진행 표시 =====
function openScene(n) {
  const s = $('scene' + n);
  s.classList.remove('locked');
  setTimeout(() => s.scrollIntoView({ behavior: 'smooth' }), 50);
}
document.querySelectorAll('.nextBtn').forEach(b => b.onclick = () => openScene(b.dataset.next));
$('startBtn').onclick = () => openScene(1);

window.addEventListener('scroll', () => {
  const mid = window.innerHeight / 2;
  document.querySelectorAll('.intro, .scene:not(.locked)').forEach(s => {
    const r = s.getBoundingClientRect();
    if (r.top < mid && r.bottom > mid) {
      $('progressText').textContent = s.dataset.label;
      const n = parseInt((s.id.match(/\d/) || [0])[0]);
      $('progressFill').style.width = (n / 6 * 100) + '%';
    }
  });
});

// ===== SCENE 01 : 요금제 선택 vs 무료 시작 =====
document.querySelectorAll('.plan').forEach(p => p.onclick = () => {
  document.querySelectorAll('.plan').forEach(x => x.classList.remove('on'));
  p.classList.add('on');
  state.nfPlan = p.dataset.plan;
  state.nfPrice = +p.dataset.price;
  state.nfHasAd = p.dataset.ad === 'yes';
  $('nfJoin').disabled = false;
  $('nfJoin').textContent = won(state.nfPrice) + ' 결제하고 시작하기';
});
$('nfJoin').onclick = () => {
  state.nfJoined = true;
  $('nfPlanBox').classList.add('hidden');
  $('nfHome').classList.remove('hidden');
  $('nfPaidTag').textContent = state.nfPlan + ' · ' + won(state.nfPrice) + ' 결제 완료';
  check1();
};
$('ytStart').onclick = () => {
  state.ytStarted = true;
  $('ytStartBox').classList.add('hidden');
  $('ytHome1').classList.remove('hidden');
  check1();
};
function check1() { if (state.nfJoined && state.ytStarted) $('next1').classList.remove('hidden'); }

// ===== SCENE 02 : 재생 =====
$('nfPlay').onclick = () => {
  $('nfPlay').classList.add('hidden');
  if (state.nfHasAd) {
    // 광고형 요금제를 골랐다면 넷플릭스에도 광고가 나옴
    let t = 5;
    $('nfAd').classList.remove('hidden');
    $('nfCap').textContent = '광고형 요금제를 골라서 넷플릭스에서도 광고가 나옵니다.';
    const timer = setInterval(() => {
      t--; state.nfAdSec++;
      $('nfAdSec').textContent = t;
      $('nfBar').style.width = ((5 - t) / 5 * 100) + '%';
      if (t <= 0) { clearInterval(timer); $('nfAd').classList.add('hidden'); nfStart(); }
    }, 1000);
  } else nfStart();
};
function nfStart() {
  $('nfPlaying').classList.remove('hidden');
  $('nfBar').style.width = '0%';
  setTimeout(() => $('nfBar').style.width = '35%', 50);
  $('nfCap').innerHTML = state.nfHasAd
    ? '광고가 끝나고 본편이 시작됐습니다. <b>돈을 냈지만 더 싼 요금제라 광고가 함께 나왔습니다.</b>'
    : '<b>누르자마자 바로 본편이 시작됩니다.</b> 이미 구독료로 값을 치렀기 때문입니다.';
  $('nfFlow').classList.remove('hidden');
  state.nfPlayed = true; check2();
}

$('ytPlay').onclick = () => {
  $('ytPlay').classList.add('hidden');
  $('adOverlay').classList.remove('hidden');
  const v = $('adVideo'); v.poster = 'images/ad_music.jpg'; v.play().catch(() => {}); // ad.mp4가 없으면 무시하고 이미지 유지
  $('ytCap').textContent = '영상보다 광고가 먼저 나타났습니다.';
  let t = 5, stopped = false;
  const timer = setInterval(() => {
    if (stopped) return;
    t--; state.ytAdSec++;
    $('ytBar').style.width = (state.ytAdSec / 15 * 100) + '%';
    if (t > 0) $('skipTxt').textContent = t;
    else if (t === 0) { $('skipBtn').disabled = false; $('skipTxt').textContent = '광고 건너뛰기 ▶▏'; }
    if (state.ytAdSec >= 15) { clearInterval(timer); ytAfterAd(); }
  }, 1000);
  $('skipBtn').onclick = () => { stopped = true; clearInterval(timer); ytAfterAd(); };
};
function ytAfterAd() {
  if (state.ytPlayed) return;
  state.ytPlayed = true;
  $('adOverlay').classList.add('hidden');
  $('adVideo').pause();
  $('ytPlayer').style.backgroundImage = "url('images/thumb_fashion.jpg')";
  $('adVideo').classList.add('hidden');
  $('ytPlaying').classList.remove('hidden');
  $('ytBar').style.width = '20%';
  $('ytCap').innerHTML = '광고를 <b>' + state.ytAdSec + '초</b> 본 뒤 본영상이 시작됐습니다. 그동안 광고주는 유튜브에 <b>광고비</b>를 냅니다.';
  $('ytFlow').classList.remove('hidden');
  check2();
}
function check2() { if (state.nfPlayed && state.ytPlayed) $('next2').classList.remove('hidden'); }

// ===== SCENE 03 : 기록 쌓기 =====
function renderLog(id, arr) {
  $(id).innerHTML = arr.length ? arr.map(a => '<li>' + a + '</li>').join('') : '<li class="empty">아직 기록이 없습니다</li>';
  $(id).parentElement.scrollTop = 9999;
}
function time() { const d = new Date(); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }

document.querySelectorAll('.poster').forEach(p => p.onclick = () => {
  p.classList.add('on');
  state.nfLog.push('▶ ' + time() + ' 「' + p.dataset.title + '」 시청 · ' + p.dataset.genre);
  state.nfLastGenre = p.dataset.genre;
  renderLog('nfLog', state.nfLog); check3();
});
document.querySelectorAll('.vCard').forEach(v => v.onclick = () => {
  document.querySelectorAll('.vCard').forEach(x => x.classList.remove('on'));
  v.classList.add('on');
  const cat = v.dataset.cat;
  state.currentVideo = v.dataset.title;
  state.catCount[cat] = (state.catCount[cat] || 0) + 1;
  $('searchInput').value = cat;
  $('likeBtn').classList.toggle('on', !!state.liked[v.dataset.title]);
  state.ytLog.push('🔍 ' + time() + ' 검색 "' + cat + '"');
  state.ytLog.push('▶ ' + time() + ' 「' + v.dataset.title + '」 시청 · ' + cat);
  renderLog('ytLog', state.ytLog); check3();
});
$('likeBtn').onclick = () => {
  if (!state.currentVideo) { alert('먼저 영상을 하나 골라 주세요!'); return; }
  if (state.liked[state.currentVideo]) return;
  state.liked[state.currentVideo] = true;
  $('likeBtn').classList.add('on');
  const cat = document.querySelector('.vCard.on').dataset.cat;
  state.catCount[cat] += 1;
  state.ytLog.push('👍 ' + time() + ' 「' + state.currentVideo + '」 좋아요');
  renderLog('ytLog', state.ytLog); check3();
};
function check3() {
  const watched = Object.values(state.catCount).reduce((a, b) => a + b, 0);
  if (watched >= 2 && state.nfLog.length >= 1) { $('next3').classList.remove('hidden'); prepare4(); }
}

// ===== SCENE 04 : 왜 이 광고/추천? =====
const ads = {
  음악: { img: 'ad_music.jpg', title: '사운드온 무선 이어폰', sub: '노이즈 캔슬링 · 가상 브랜드' },
  패션: { img: 'ad_fashion.jpg', title: '오텀 무드 신상 컬렉션', sub: '가을 니트·코트 최대 30% · 가상 브랜드' },
  여행: { img: 'ad_travel.jpg', title: '스카이윙 항공권 특가', sub: '유럽 왕복 · 가상 브랜드' },
  게임: { img: 'ad_game.jpg', title: '블레이즈 게이밍 마우스', sub: 'RGB · 초경량 · 가상 브랜드' }
};
function topCat() {
  let best = '음악', max = 0;
  for (const c in state.catCount) if (state.catCount[c] > max) { max = state.catCount[c]; best = c; }
  return best;
}
function prepare4() {
  const c = topCat(), a = ads[c];
  $('targetImg').src = 'images/' + a.img;
  $('targetTitle').textContent = a.title;
  $('targetSub').textContent = a.sub;
  const recos = { '스릴러': '어둠 속의 추적자', '여행 다큐': '세계의 끝을 걷다', '음악 드라마': '마지막 앙코르' };
  $('nfRecoTitle').textContent = '추천: ' + (recos[state.nfLastGenre] || '회원님 취향 저격 콘텐츠');
  const n = state.catCount[c] || 0;
  $('ytChain').innerHTML =
    '<div class="step">① 활동: "' + c + '" 관련 검색·시청·좋아요 <b>' + n + '회</b></div><div class="arrow">▼</div>' +
    '<div class="step">② 추정: 이 사람은 <b>' + c + '</b>에 관심이 많다</div><div class="arrow">▼</div>' +
    '<div class="step">③ 광고주: "' + c + '에 관심 있는 사람에게 보여 주세요" → 광고비 지불</div><div class="arrow">▼</div>' +
    '<div class="step final">④ 결과: 나에게 「' + a.title + '」 광고 노출</div>';
  $('nfChain').innerHTML =
    '<div class="step">① 활동: 「' + (state.nfLog.length ? state.nfLog[state.nfLog.length - 1].split('「')[1].split('」')[0] : '-') + '」 시청</div><div class="arrow">▼</div>' +
    '<div class="step">② 추정: <b>' + (state.nfLastGenre || '-') + '</b> 장르를 좋아한다</div><div class="arrow">▼</div>' +
    '<div class="step final">③ 결과: 비슷한 작품 <b>추천</b> (광고형이 아니면 광고는 없음)</div>';
}
let why = { nf: false, yt: false };
$('nfWhy').onclick = () => { $('nfChain').classList.toggle('hidden'); why.nf = true; check4(); };
$('ytWhy').onclick = () => { $('ytChain').classList.toggle('hidden'); why.yt = true; check4(); };
function check4() { if (why.nf && why.yt) $('next4').classList.remove('hidden'); }

// ===== SCENE 05 : 요금제 비교 =====
const plans = {
  nf: {
    ad:  { '월 요금': '7,000원', '광고': '있음 (콘텐츠 중간 광고)', '화질·동시접속': '1080p · 2대', '주 수입원': '구독료 + 광고비', '시청 기록': '남음 (추천에 활용)' },
    std: { '월 요금': '13,500원', '광고': '없음', '화질·동시접속': '1080p · 2대', '주 수입원': '구독료', '시청 기록': '남음 (추천에 활용)' },
    pre: { '월 요금': '17,000원', '광고': '없음', '화질·동시접속': '4K · 4대', '주 수입원': '구독료', '시청 기록': '남음 (추천에 활용)' }
  },
  yt: {
    free: { '월 요금': '0원', '광고': '영상 앞·중간에 광고', '부가 기능': '없음', '주 수입원': '광고비', '활동 기록': '남음 (추천 + 맞춤 광고)' },
    lite: { '월 요금': '8,500원', '광고': '대부분 없음 (음악·쇼츠 등은 광고 가능)', '부가 기능': '오프라인 · 백그라운드 재생', '주 수입원': '구독료', '활동 기록': '남음' },
    pre:  { '월 요금': '14,900원', '광고': '없음', '부가 기능': '오프라인 · 백그라운드 · YouTube Music', '주 수입원': '구독료', '활동 기록': '남음' }
  }
};
function renderTable(side, k) {
  const d = plans[side][k];
  $(side + 'Table').innerHTML = Object.keys(d).map(r => '<tr><th>' + r + '</th><td>' + d[r] + '</td></tr>').join('');
  document.querySelectorAll('.tab[data-side="' + side + '"]').forEach(t => t.classList.toggle('on', t.dataset.k === k));
}
renderTable('nf', 'std'); renderTable('yt', 'free');
let tabClicks = { nf: 0, yt: 0 };
document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
  renderTable(t.dataset.side, t.dataset.k);
  tabClicks[t.dataset.side]++;
  if (tabClicks.nf >= 1 && tabClicks.yt >= 1) $('next5').classList.remove('hidden');
});

// ===== SCENE 06 : 영수증 =====
$('receiptBtn').onclick = () => {
  $('rNfPlan').textContent = state.nfPlan || '-';
  $('rNfAd').textContent = state.nfAdSec + '초';
  $('rNfLog').textContent = state.nfLog.length + '건';
  $('rNfPrice').textContent = won(state.nfPrice);
  $('rNfYear').textContent = won(state.nfPrice * 12);
  $('rYtAd').textContent = state.ytAdSec + '초';
  $('rYtLog').textContent = state.ytLog.length + '건';
  $('rYtCat').textContent = Object.keys(state.catCount).length ? topCat() : '-';
  $('receipts').classList.remove('hidden');
  $('receiptBtn').classList.add('hidden');
  setTimeout(() => { $('ending').classList.remove('hidden'); }, 1200);
};
$('restartBtn').onclick = () => { window.scrollTo(0, 0); location.reload(); };

// ===== v3: 지불 미터 =====
state.clicks = 0;
document.addEventListener('click', e => {
  if (e.target.closest('.yt button, .yt .vCard, .yt .tab')) state.clicks++;
});
let prevMeter = '';
function updateMeter() {
  const vals = {
    mMoney: won(state.nfPrice),
    mTime: (state.ytAdSec + state.nfAdSec) + '초',
    mAttn: state.clicks + '회',
    mData: (state.ytLog.length + state.nfLog.length) + '건'
  };
  for (const k in vals) {
    if ($(k).textContent !== vals[k]) {
      $(k).textContent = vals[k];
      $(k).classList.add('bump'); setTimeout(() => $(k).classList.remove('bump'), 250);
    }
  }
}
setInterval(updateMeter, 400);
$('startBtn').addEventListener('click', () => $('meter').classList.remove('hidden'));

// ===== v3: 4가지 지불 카드 뒤집기 =====
const flipped = new Set();
document.querySelectorAll('.payCard').forEach(c => c.onclick = () => {
  c.classList.toggle('flip');
  flipped.add(c.dataset.i);
  if (flipped.size === 4) {
    $('receiptBtn').disabled = false;
    $('receiptBtn').textContent = '나의 이용 내역 확인하기 🧾';
  }
});
$('receiptBtn').textContent = '카드 4장을 모두 뒤집어 주세요';

// ===== v6: 토스트 알림 (무엇이 기록됐는지 바로 알려 줌) =====
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  $('toastBox').appendChild(t); setTimeout(() => t.remove(), 2500);
}
const _renderLog = renderLog;
renderLog = function (id, arr) { _renderLog(id, arr); if (arr.length) toast('📊 기록됨 · ' + arr[arr.length - 1].replace(/^\S+\s\S+\s/, '')); };

// ===== 스크롤하면 나타나는 자료 카드 + 숫자 카운트업 =====
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('show');
  e.target.querySelectorAll('.num').forEach(n => {
    const node = n.firstChild; if (!node || node.nodeType !== 3) return;
    const raw = node.textContent.trim(); const m = raw.match(/^([\d,]+)/); if (!m || n.dataset.done) return;
    n.dataset.done = 1; const target = +m[1].replace(/,/g, ''), rest = raw.slice(m[1].length); let k = 0;
    const iv = setInterval(() => { k++; node.textContent = Math.round(target * k / 30).toLocaleString() + rest; if (k >= 30) clearInterval(iv); }, 30);
  });
  io.unobserve(e.target);
}), { threshold: .2 });
const watchReveal = () => document.querySelectorAll('.scene:not(.locked) .reveal:not(.show)').forEach(r => io.observe(r));
setInterval(watchReveal, 600);

// ===== Scene 2: 본영상 중간 광고 (건너뛸 수 없음) =====
const _ytAfter = ytAfterAd;
ytAfterAd = function () {
  const first = !state.ytPlayed; _ytAfter();
  if (!first) return;
  setTimeout(() => {
    $('midroll').classList.remove('hidden'); let s = 5;
    const iv = setInterval(() => {
      s--; state.ytAdSec++; $('midSec').textContent = s;
      if (s <= 0) { clearInterval(iv); $('midroll').classList.add('hidden'); toast('⏱ 중간 광고 5초가 더해졌습니다'); $('ytCap').innerHTML += '<br>…그리고 영상 중간에 <b>건너뛸 수 없는 광고</b>가 한 번 더 나왔습니다.'; }
    }, 1000);
  }, 3500);
};

// ===== Scene 3: 직접 검색하기 + 자동완성 =====
const sugg = { 음악: ['가을 노래 모음', '공부할 때 듣는 음악', '어쿠스틱 라이브'], 패션: ['가을 코디', '트렌치코트 코디', '데일리룩'], 여행: ['유럽 여행 브이로그', '산토리니', '혼자 여행'], 게임: ['신작 RPG', '게임 공략', '게이밍 마우스 추천'] };
function guessCat(q) { let best = null, max = 0; for (const c in sugg) { let sc = q.includes(c) ? 5 : 0; sugg[c].forEach(x => { if (q === x) sc += 10; x.split(' ').forEach(w => { if (w.length > 1 && q.includes(w)) sc++; }); }); if (sc > max) { max = sc; best = c; } } return best; }
$('searchInput').addEventListener('input', e => {
  const q = e.target.value.trim(); if (!q) { $('suggest').classList.add('hidden'); return; }
  const all = Object.values(sugg).flat().filter(s => s.includes(q) || q.split('').some(ch => s.startsWith(ch))).slice(0, 4);
  $('suggest').innerHTML = (all.length ? all : [q + ' 추천', q + ' 브이로그']).map(s => '<li>🔍 ' + s + '</li>').join('');
  $('suggest').classList.remove('hidden');
});
$('suggest').addEventListener('click', e => { if (e.target.tagName === 'LI') { $('searchInput').value = e.target.textContent.slice(3); $('searchForm').requestSubmit(); } });
$('searchForm').addEventListener('submit', e => {
  e.preventDefault(); const q = $('searchInput').value.trim(); if (!q) return;
  $('suggest').classList.add('hidden');
  const c = guessCat(q) || '음악';
  state.catCount[c] = (state.catCount[c] || 0) + 1;
  state.ytLog.push('🔍 ' + time() + ' 직접 검색 "' + q + '" → ' + c + ' 관심');
  renderLog('ytLog', state.ytLog);
  const card = document.querySelector('.vCard[data-cat="' + c + '"]');
  $('vGrid').prepend(card); card.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], 400);
  check3();
});

// ===== Scene 3: 머문 시간·마우스 이동 측정 =====
let dwellSec = 0, moves = 0, inYt = false, logged = false;
const ytScreen3 = document.querySelector('#scene3 .screen.yt');
ytScreen3.addEventListener('mouseenter', () => inYt = true);
ytScreen3.addEventListener('mouseleave', () => {
  inYt = false;
  if (dwellSec >= 5 && !logged) { logged = true; state.ytLog.push('👁 ' + time() + ' 홈 화면 체류 ' + dwellSec + '초'); renderLog('ytLog', state.ytLog); }
});
ytScreen3.addEventListener('mousemove', e => {
  moves++; $('moveCnt').textContent = moves;
  if (moves % 6 === 0) { const d = document.createElement('div'); d.className = 'dot'; d.style.left = e.clientX - 4 + 'px'; d.style.top = e.clientY - 4 + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1000); }
});
setInterval(() => { if (inYt) { dwellSec++; $('dwellSec').textContent = dwellSec; } }, 1000);

// ===== Scene 4: 맞춤 광고 켜기/끄기 =====
const genericAds = [{ img: 'ad_travel.jpg', t: '스카이윙 항공권 특가', s: '일반 광고 · 가상 브랜드' }, { img: 'ad_game.jpg', t: '블레이즈 게이밍 마우스', s: '일반 광고 · 가상 브랜드' }];
$('persToggle').addEventListener('change', e => {
  if (e.target.checked) {
    $('persState').textContent = '켜짐'; prepare4();
    $('persMsg').innerHTML = '다시 <b>내 활동에 맞춘 광고</b>가 나옵니다.';
  } else {
    const g = genericAds[Math.floor(Math.random() * 2)];
    $('targetImg').src = 'images/' + g.img; $('targetTitle').textContent = g.t; $('targetSub').textContent = g.s;
    $('persState').textContent = '꺼짐';
    $('persMsg').innerHTML = '광고는 <b>사라지지 않았습니다.</b> 내 관심사와 덜 관련된 광고로 바뀌었을 뿐입니다. 무료 이용에서는 끌 수 있는 것이 \'광고\'가 아니라 \'맞춤\'입니다.';
    toast('🔧 맞춤 광고 OFF → 광고는 계속 나옵니다');
  }
});

// ===== Scene 5: 내 광고 시간 계산기 =====
function calc() {
  const h = +$('sHours').value, v = +$('sVideos').value, a = +$('sAdSec').value;
  $('vHours').textContent = h; $('vVideos').textContent = v; $('vAdSec').textContent = a;
  const daySec = h * v * a, yearH = daySec * 365 / 3600;
  $('oDay').textContent = daySec >= 60 ? Math.floor(daySec / 60) + '분 ' + (daySec % 60) + '초' : daySec + '초';
  $('oYear').textContent = yearH.toFixed(1) + '시간';
  $('oPer').textContent = yearH > 0 ? Math.round(178800 / yearH).toLocaleString() + '원' : '-';
  $('oBar').style.width = Math.min(100, yearH / 200 * 100) + '%';
  const days = (yearH / 24).toFixed(1);
  $('oMsg').innerHTML = yearH > 0
    ? '1년에 꼬박 <span class="red">' + days + '일</span>을 광고만 보는 셈입니다. 프리미엄은 이 시간을 <b>1시간당 약 ' + Math.round(178800 / yearH).toLocaleString() + '원</b>에 사는 것과 같습니다.'
    : '광고를 보지 않는다면 시간으로 내는 값은 0입니다.';
}
['sHours', 'sVideos', 'sAdSec'].forEach(id => $(id).addEventListener('input', calc)); calc();
