// Turns the website into an installable app: offline copy, install button, About screen.
(function () {
  'use strict';
  const { $, main, routes } = App;

  // The public address of the code, needed for the licence. On GitHub Pages it is worked out
  // from the web address. Anywhere else, write it here.
  const SOURCE = '';
  const pages = /^([\w-]+)\.github\.io$/.exec(location.hostname);
  const source = SOURCE || (pages ? `https://github.com/${pages[1]}/${location.pathname.split('/')[1] || location.hostname}` : '');

  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  // While working on the app locally, always use the newest files. Add ?offline to test the saved copy.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || (local && new URLSearchParams(location.search).has('offline')))) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Offline use is not available.', e));
  }

  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let offer = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; App.showInstall(); });
  window.addEventListener('appinstalled', () => { offer = null; App.showInstall(); });

  App.showInstall = () => {
    const box = $('.install');
    if (!box) return;
    box.innerHTML = '';
    if (installed()) return;
    if (offer) {
      box.innerHTML = '<button>Install the app</button><p>Adds an icon. Lessons, openings, puzzles and 3 bots work without internet.</p>';
      box.firstChild.onclick = async () => {
        const o = offer;
        offer = null;
        o.prompt();
        const { outcome } = await o.userChoice;
        // Ask the browser not to clear saved progress when the device runs low on space.
        if (outcome === 'accepted' && navigator.storage && navigator.storage.persist) navigator.storage.persist();
        App.showInstall();
      };
    } else if (apple && location.protocol === 'https:') {
      box.innerHTML = '<p><strong>Get the app:</strong> tap Share, then Add to Home Screen. Lessons, openings, puzzles and 3 bots work without internet.</p>';
    }
  };

  routes.about = () => {
    main.innerHTML = `<div class="text"><h1>About First Rank</h1>
      <p>Lessons, openings, puzzles and bots. Everything runs on your device.</p>
      <h2>Your progress</h2>
      <p>It is saved on this device only, with no account. <a href="privacy.html">Privacy</a></p>
      <h2>Free software</h2>
      <p>This app is free software under the <a href="LICENSE.txt">GNU GPL v3</a>. You may use, share and change it under that licence. It comes with no warranty.</p>
      ${source ? `<p><a href="${source}">Get the source code</a></p>` : ''}
      <h2>Stockfish</h2>
      <p>The coach, hints, opening explorer and bots 11 to 14 use Stockfish 19, made by the Stockfish developers, in the <a href="https://github.com/nmrugg/stockfish.js">Stockfish.js 19.0.2</a> version. It is under the <a href="stockfish/COPYING.txt">GNU GPL v3</a>.</p></div>`;
  };
})();
