// Shared pieces (saved progress, navigation) plus the Home, Learn and Lesson screens.
// Other screens: train.js (openings), puzzle.js (puzzles), play.js (bots).
(function () {
  'use strict';
  const { Game, sq, sqName } = Chess;
  const { LESSONS } = Content;
  const main = document.getElementById('main');
  const $ = (s) => main.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // ---------- Saved progress ----------
  const KEY = 'first-rank-v1';
  const save = Object.assign({ lessons: [], puzzles: [], days: [], game: null, xp: 0, lines: {}, drills: {}, own: [], rating: 700, rated: 0, missed: [], rush: {}, beat: {} }, (() => {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
  })());
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode: progress lasts for this visit */ } };
  const dayId = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const dayNumber = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  // Marks today as a practice day and, if given, adds an id to a finished list.
  function finish(list, id) {
    const fresh = list && !save[list].includes(id);
    if (fresh) save[list].push(id);
    if (!save.days.includes(dayId())) save.days.push(dayId());
    store();
    return fresh;
  }
  function gainXp(n) { save.xp += n; store(); }
  function streak() {
    let n = 0, back = save.days.includes(dayId()) ? 0 : 1;
    while (save.days.includes(dayId(back))) { n++; back++; }
    return n;
  }

  // Every screen gets a token, so a delayed reply never lands on a screen you already left.
  let screen = 0;
  const later = (ms, fn) => { const mine = screen; return setTimeout(() => { if (mine === screen) fn(); }, ms); };
  const onScreen = () => { const mine = screen; return () => mine === screen; };

  function stage(title) {
    main.innerHTML = `<div class="stage"><div class="host"></div><section class="panel"><h1>${title}</h1><div class="body panel"></div></section></div>`;
    return { host: $('.host'), body: $('.body') };
  }
  function tell(kind, text, strong) {
    const el = $('.msg');
    el.className = el.className.replace(/ ?\b(good|bad)\b/g, '') + (kind ? ' ' + kind : '');
    el.textContent = '';
    if (strong) { const b = document.createElement('strong'); b.textContent = strong; el.append(b); }
    el.append(text);
  }
  const last = (m) => [m.from, m.to];
  const routes = {};

  // ---------- Home: one big button per part of the app ----------
  function home() {
    const days = streak(), due = App.dueLines().length, beaten = Object.keys(save.beat).length, learned = App.linesLearned();
    const card = (href, piece, title, text, now) => `<a class="big" href="${href}"><span class="pic">${pieceArt(piece)}</span><span><strong>${title}</strong><span>${text}</span><small>${now}</small></span></a>`;
    main.innerHTML = `
      <h1>What do you want to do?</h1>
      ${due ? `<p class="nudge">${due} opening line${due === 1 ? '' : 's'} to review today. <a href="#review">Review now</a></p>` : ''}
      <div class="bigs">
        ${card('#openings', 2, 'Openings', 'Learn the best moves, then test yourself on random positions.', `${Openings.COURSES.length} openings, ${learned} line${learned === 1 ? '' : 's'} learned`)}
        ${card('#puzzles', 5, 'Puzzles', 'Find the winning move. They get harder as you improve.', `Your rating: ${Math.round(save.rating)}`)}
        ${card('#play', 4, 'Bots', 'Play a full game, with a coach to help you.', `${beaten} of ${Chess.BOTS.length} beaten`)}
        ${card('#learn', 1, 'Lessons', 'Start here if you are new to chess.', `${save.lessons.length} of ${LESSONS.length} done`)}
      </div>
      <p class="stats plain"><span><b>${days}</b> day${days === 1 ? '' : 's'} in a row</span><span><b>${save.xp}</b> XP</span></p>
      <div class="install"></div>
      <p class="soft foot"><a href="#about">About this app</a></p>`;
    App.showInstall();
  }

  // ---------- Learn ----------
  function learn() {
    const next = LESSONS.find((l) => !save.lessons.includes(l.id));
    const days = streak(), due = App.dueLines().length, started = save.lessons.length > 0;
    const groups = [...new Set(LESSONS.map((l) => l.group))];
    main.innerHTML = `
      <div class="next">
        <div><h1>${next ? (started ? 'Next up: ' + next.title : 'Learn chess one move at a time') : 'You finished every lesson'}</h1>
        <p>${next ? (started ? 'Pick up where you left off.' : 'Short lessons you play on a real board. No experience needed.') : 'Keep going with openings, puzzles and stronger bots.'}</p></div>
        <a class="btn primary" href="${next ? '#lesson/' + next.id : '#openings'}">${next ? (started ? 'Continue' : 'Start the first lesson') : 'Go to openings'}</a>
      </div>
      <p class="stats"><span><b>${save.lessons.length}</b> of ${LESSONS.length} lessons</span><span><b>${App.linesLearned()}</b> opening lines</span><span>Puzzle rating <b>${Math.round(save.rating)}</b></span><span><b>${days}</b> day${days === 1 ? '' : 's'} in a row</span><span><b>${save.xp}</b> XP</span></p>
      ${due ? `<p class="nudge">${due} opening line${due === 1 ? '' : 's'} to review today. <a href="#review">Review now</a></p>` : ''}
      ${groups.map((g) => `<section class="group"><h2>${g}</h2><div class="tiles">${LESSONS.filter((l) => l.group === g).map((l) => {
        const done = save.lessons.includes(l.id);
        return `<a class="tile ${done ? 'done' : ''}" href="#lesson/${l.id}"><span class="pic">${pieceArt(' PNBRQK'.indexOf(l.icon))}</span><span><strong>${l.title}</strong><small>${done ? 'Done' : l.steps.length + (l.steps.length === 1 ? ' step' : ' steps')}</small></span></a>`;
      }).join('')}</div></section>`).join('')}`;
  }

  // ---------- Lesson ----------
  function lesson(id) {
    const l = LESSONS.find((x) => x.id === id);
    if (!l) return learn();
    const { host, body } = stage(l.title);
    body.innerHTML = `<div class="steps" aria-hidden="true">${l.steps.map(() => '<i></i>').join('')}</div><p class="say"></p><p class="msg" role="status"></p><div class="row"><button class="primary go">Continue</button><button class="again">Start step again</button></div>`;
    const board = new Board(host, { onMove });
    let n = 0, game, at, stars, misses;

    const step = () => l.steps[n];
    function show() {
      const s = step();
      game = new Game(s.fen); at = 0; misses = 0; stars = (s.stars || []).slice();
      main.querySelectorAll('.steps i').forEach((el, i) => el.classList.toggle('on', i <= n));
      $('.say').textContent = s.text;
      tell('', s.type === 'line' ? s.prompts[0] : '');
      $('.go').hidden = s.type !== 'info';
      $('.go').textContent = n === l.steps.length - 1 ? 'Finish lesson' : 'Continue';
      $('.again').hidden = true;
      board.set({ game, movable: s.type !== 'info', marks: s.marks || [], stars });
    }
    function solved(text, m) {
      board.set({ game, movable: false, last: m && last(m) });
      tell('good', text);
      $('.go').hidden = false; $('.again').hidden = false;
      $('.go').focus({ preventScroll: true });
    }
    function wrong(text, answer) {
      misses++;
      tell('bad', text);
      // After two misses, show which piece to use.
      board.set({ game, movable: true, hint: misses > 1 && answer ? [answer.slice(0, 2)] : [] });
    }
    function onMove(m) {
      const s = step();
      if (s.type === 'stars') {
        game.make(m); game.turn = 1;
        stars = stars.filter((x) => x !== sqName(m.to));
        if (!stars.length) return solved('All stars collected.', m);
        board.set({ game, movable: true, stars, last: last(m) });
        $('.again').hidden = false;
        return;
      }
      if (s.type === 'line') {
        if (Chess.uci(m) !== s.moves[at]) return wrong('Legal, but not the move we want here. ' + s.prompts[at / 2], s.moves[at]);
        game.play(m); at++; misses = 0;
        if (at >= s.moves.length) return solved(s.ok, m);
        board.set({ game, movable: false, last: last(m) });
        tell('', '');
        return later(500, () => {
          const r = game.play(s.moves[at++]);
          board.set({ game, movable: true, last: last(r) });
          tell('', s.prompts[at / 2]);
        });
      }
      const san = game.san(m);
      const ok = Array.isArray(s.goal) ? s.goal.includes(Chess.uci(m)) : s.goal === 'mate' ? san.endsWith('#') : /[+#]$/.test(san);
      if (!ok) {
        const answer = Array.isArray(s.goal) ? s.goal[0] : Chess.uci(game.moves().find((x) => (s.goal === 'mate' ? /#$/ : /[+#]$/).test(game.san(x))));
        return wrong(s.no, answer);
      }
      game.play(m);
      solved(s.ok, m);
    }
    $('.again').onclick = () => { screen++; show(); };
    $('.go').onclick = () => {
      if (n < l.steps.length - 1) { n++; return show(); }
      if (finish('lessons', l.id)) gainXp(20);
      const next = LESSONS.slice(LESSONS.indexOf(l) + 1).find((x) => !save.lessons.includes(x.id)) || LESSONS.find((x) => !save.lessons.includes(x.id));
      $('.say').textContent = 'Lesson complete.';
      tell('good', next ? `Next is "${next.title}".` : 'That was the last one. Pick an opening to learn next.');
      $('.row').innerHTML = `<a class="btn primary" href="${next ? '#lesson/' + next.id : '#openings'}">${next ? 'Next lesson' : 'Go to openings'}</a><a class="btn" href="#learn">All lessons</a>`;
    };
    show();
  }

  // ---------- Navigation ----------
  Object.assign(routes, { home, learn, lesson });
  const TABS = { home: 'home', about: 'home', quiz: 'openings', openings: 'openings', course: 'openings', train: 'openings', drill: 'openings', review: 'openings', explore: 'openings', puzzles: 'puzzles', play: 'play' };
  function route(first) {
    screen++;
    const [name, ...args] = (location.hash.slice(1) || 'home').split('/');
    const known = Object.prototype.hasOwnProperty.call(routes, name) ? name : 'home';
    routes[known](...args);
    const tab = TABS[known] || 'learn';
    document.querySelectorAll('nav a').forEach((a) => { if (a.hash === '#' + tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (first !== true) { main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }
  window.addEventListener('hashchange', route);

  window.App = { main, $, esc, save, store, finish, gainXp, stage, tell, later, onScreen, last, dayNumber, routes, reload: () => route(), start: () => route(true), nextScreen: () => { screen++; }, sq };
})();
