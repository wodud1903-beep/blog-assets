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
