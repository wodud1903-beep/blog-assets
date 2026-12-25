/* 유튜브 채널 이름이 'AI 백과'에서 '요즘백과'로 바뀌었다(2026-12-25). 테마에 박혀 있는 옛 이름을 화면에서 바꿔 보여 준다.
   다음에 테마를 고칠 때 site/ai-theme.json(이미 새 이름)으로 바꾸면 이 덩어리는 지워도 된다. */
(function () {
  var b = document.querySelectorAll('.t5 b');
  for (var i = 0; i < b.length; i++) if (b[i].textContent === '유튜브 AI 백과') b[i].textContent = '유튜브 요즘백과';
})();
/* 퇴근 전 AI 메뉴에 나중에 생긴 주제 '여행·축제'를 붙인다. 그 주제의 글이 하나라도 올라온 뒤에만 보인다(빈 메뉴를 만들지 않는다).
   ai.js 는 테마에 버전이 고정돼 있어 테마를 고치지 않고 여기에 둔다. 2jy.kr 에는 .gt-nav 가 없어 아무 일도 하지 않는다. */
(function () {
  var nav = document.querySelector('.gt-nav'), NAME = '여행·축제', KEY = 'gt-late-trip', have = null;
  if (!nav || !window.fetch) return;
  function add() {
    var a = document.createElement('a'), next = nav.lastElementChild, all = nav.querySelectorAll('a');
    for (var i = 0; i < all.length; i++) { if (all[i].textContent === NAME) return; if (all[i].textContent === '행사·신제품') next = all[i].nextElementSibling; }
    a.href = '/search/label/' + encodeURIComponent(NAME);
    a.textContent = NAME;
    if (decodeURIComponent(location.pathname) === '/search/label/' + NAME) { a.className = 'on'; a.setAttribute('aria-current', 'page'); }
    nav.insertBefore(a, next);
  }
  try { have = localStorage.getItem(KEY); } catch (e) {}
  if (have) return add();
  fetch('/feeds/posts/summary/-/' + encodeURIComponent(NAME) + '?alt=json&max-results=1').then(function (r) { return r.json(); }).then(function (d) {
    if (+d.feed.openSearch$totalResults.$t > 0) { try { localStorage.setItem(KEY, '1'); } catch (e) {} add(); }
  }).catch(function () {});
})();
/* 방문 집계(구글 애널리틱스). 퇴근 전 AI 와 슬기로운 은퇴생활이 같이 쓴다.
   - 페이지가 다 뜬 뒤에 불러와서 화면을 늦추지 않는다. 이름·메일 같은 정보는 보내지 않고, 광고용 신호는 끈다.
   - 화면을 확인하는 브라우저는 세지 않는다: 주소 끝에 #noga 를 붙여 한 번 열면 그 브라우저는 계속 빠진다(#ga 로 되돌림). */
(function () {
  var ID = 'G-Z90DLZST3Z';
  try {
    if (location.hash === '#noga') localStorage.setItem('noga', '1');
    if (location.hash === '#ga') localStorage.removeItem('noga');
    if (localStorage.getItem('noga')) return;
  } catch (e) {}
  if (navigator.webdriver || window.__counted) return;
  window.__counted = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  function load() {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
})();
