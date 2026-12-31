/* 앱처럼 설치하기 / install as an app. 설치 단추와 인터넷 없이 열기 */
(function () {
  'use strict';
  /* 파일로 열면 설치할 수 없음 */
  if (!/^https?:$/.test(location.protocol)) return;
  if ('serviceWorker' in navigator) {
    const start = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* 저장하지 못해도 사이트는 그대로 씀 */ });
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
  }

  const button = document.getElementById('install'), help = document.getElementById('howto');
  const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  /* 아이폰과 아이패드는 설치 창을 띄울 수 없어 방법을 알려 줌 (아이패드는 맥으로 표시되기도 함) */
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const T = (ko, en) => (document.documentElement.lang !== 'en' ? ko : en);
  let ask = null;

  function paint() {
    button.hidden = installed() || !(ask || apple);
    button.innerHTML = window.MS.art.ic('install') + ' ' + T('앱 설치', 'Install');
    if (!apple) return;
    help.innerHTML = '<h3>' + T('홈 화면에 앱으로 넣기', 'Add to your Home Screen') + '</h3><ol>' +
      [T('Safari에서 이 사이트를 열고 <b>공유</b> 단추(네모에서 위로 나온 화살표)를 눌러요. 안 보이면 <b>⋯</b> 단추를 먼저 눌러요.', 'Open this site in Safari and tap <b>Share</b> (a square with an arrow pointing up). If you don’t see it, tap <b>⋯</b> first.'),
        T('목록을 내려 <b>홈 화면에 추가</b>를 눌러요.', 'Scroll down and tap <b>Add to Home Screen</b>.'),
        T('오른쪽 위 <b>추가</b>를 누르면 끝!', 'Tap <b>Add</b> at the top right. Done!')].map(s => '<li>' + s + '</li>').join('') + '</ol><p class="say2">' +
      T('아이폰과 아이패드에서는 앱의 학습 기록이 Safari와 따로 저장돼요. 지금까지의 기록은 Safari에 남고, 앱은 새 기록으로 시작해요.', 'On iPhone and iPad, the app keeps its own study records. Your records so far stay in Safari, and the app starts fresh.') +
      '</p><form method="dialog"><button class="primary">' + T('알겠어요', 'Got it') + '</button></form>';
  }

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; paint(); });
  window.addEventListener('appinstalled', () => { ask = null; paint(); });
  button.onclick = async () => {
    if (!ask) { help.showModal(); return; }
    const e = ask; ask = null; /* 설치 창은 한 번만 띄울 수 있음 */
    e.prompt(); await e.userChoice; paint();
  };
  help.onclick = e => { if (e.target === help) help.close(); };
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  paint();
})();
