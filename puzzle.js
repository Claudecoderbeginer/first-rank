// Puzzles: rated, by theme, missed ones, and Rush against the clock.
(function () {
  'use strict';
  const { Game, NAMES, sqName, keepsMate, matesIn } = Chess;
  const { main, $, save, store, finish, gainXp, stage, tell, later, last, esc } = App;

  // The hand-made puzzles have their own hints; generated ones use the text for their theme.
  const FIRST = { 'm1-back': [450], 'm1-ladder': [400], 'm1-fool': [500], 'm1-smother': [550], 'm1-arab': [600], 'm1-anast': [700], 'm1-promo': [480], 't-fork': [650, 'Fork'], 't-queen': [750, 'Fork'], 't-skewer': [620, 'Skewer'], 't-pin': [800, 'Pin'], 't-disc': [850, 'Discovered attack'], 't-pawn': [700, 'Fork'], 'm2-back': [900], 'm2-black': [950], 'm2-king': [1100], 'm2-smother': [1250] };
  const THEMES = {
    'Mate in 1': ['One move ends the game. Look at every check.', 'Checkmate in one. Checking every check first is a habit worth keeping.'],
    'Mate in 2': ['Find a move that leaves the king almost nothing. It may be a sacrifice.', 'Forcing moves leave no time to escape.'],
    Fork: ['Can one piece attack two targets?', 'A fork: one move, two targets, and only one can be saved.'],
    Pin: ['Look for two enemy pieces on one line, with the bigger one behind.', 'A pin: the front piece cannot move without losing the one behind it.'],
    Skewer: ['Look for two enemy pieces on one line, with the bigger one in front.', 'A skewer: the big piece steps away and the one behind falls.'],
    'Discovered attack': ['Moving one piece can open a line for another.', 'A discovered attack: two threats appear at once.'],
    Sacrifice: ['The best move gives something away first.', 'The sacrifice is paid back with interest.'],
    'Hanging piece': ['Something is not protected.', 'Loose pieces get taken. Scan for them every move, yours too.'],
    Promotion: ['A pawn is close to the far side.', 'A new queen changes everything.'],
    'Win material': ['Look at checks first, then captures, then threats.', 'Calculating forcing moves wins material.'],
  };
  const ALL = [
    ...Content.PUZZLES.map((p) => ({ id: p.id, fen: p.fen, theme: FIRST[p.id][1] || p.theme, rating: FIRST[p.id][0], mate: p.mate || 0, line: p.line, hint: p.hint, why: p.why })),
    ...(window.PUZZLE_ROWS || []).map(([fen, theme, rating, moves, mate]) => ({ id: fen.split(' ').slice(0, 2).join(' '), fen, theme, rating, mate, line: moves.split(' '), hint: THEMES[theme][0], why: THEMES[theme][1] })),
  ].sort((a, b) => a.rating - b.rating);
  const byId = new Map(ALL.map((p) => [p.id, p]));
  const slug = (t) => t.toLowerCase().replace(/ /g, '-');
  const solved = () => new Set(save.puzzles);

  // ---------- Solving one puzzle ----------
  // events: right(), wrong() -> false to stop, solved()
  function solve(board, p, events) {
    const game = new Game(p.fen);
    let at = 0, left = p.mate, hints = 0, over = false;
    board.flip = game.turn < 0;
    const works = (m) => {
      if (!p.mate) return Chess.uci(m) === p.line[at];
      game.make(m); const ok = keepsMate(game, left - 1); game.undo(); return ok;
    };
    const answer = () => (p.mate ? game.moves().find(works) : game.find(p.line[at]));
    board.onMove = (m) => {
      if (over) return;
      if (!works(m)) {
        if (events.wrong(m) === false) { over = true; board.set({ game, movable: false }); return; }
        return board.set({ game, movable: true });
      }
      step(m);
    };
    function step(m) {
      game.play(m); at++; left--;
      if (p.mate ? !game.moves().length : at >= p.line.length) {
        over = true;
        board.set({ game, movable: false, last: last(m) });
        return events.solved();
      }
      board.set({ game, movable: false, last: last(m) });
      events.right();
      later(450, () => {
        // For mates, pick the defence that holds out longest.
        const r = p.mate ? game.moves().find((x) => { game.make(x); const quick = left > 1 && matesIn(game, left - 1); game.undo(); return !quick; }) || game.moves()[0] : game.find(p.line[at]);
        game.play(r); at++; hints = 0;
        board.set({ game, movable: true, last: last(r) });
        if (events.resume) events.resume();
      });
    }
    board.set({ game, movable: true });
    return {
      side: game.turn,
      hint() {
        if (over || !board.s.movable) return null;
        const m = answer(); hints++;
        board.set({ game, movable: true, hint: hints === 1 ? [] : hints === 2 ? [sqName(m.from)] : [sqName(m.from), sqName(m.to)] });
        return hints === 1 ? p.hint : hints === 2 ? `Use the ${NAMES[Math.abs(m.piece)]} on ${sqName(m.from)}.` : `Play ${game.san(m)}.`;
      },
      // Plays the whole solution out on the board.
      show(done) {
        over = true;
        (function go() {
          const m = game.turn === new Game(p.fen).turn ? answer() : p.mate ? game.moves()[0] : game.find(p.line[at]);
          if (!m) return done();
          const mine = game.turn === new Game(p.fen).turn;
          game.play(m); at++; if (mine) left--;
          board.set({ game, movable: false, last: last(m) });
          if (game.moves().length && (p.mate || at < p.line.length)) later(800, go); else done();
        })();
      },
    };
  }

  // ---------- Hub ----------
  function hub() {
    const done = solved(), missed = save.missed.filter((id) => byId.has(id)).length;
    const count = (t) => ALL.filter((p) => p.theme === t);
    main.innerHTML = `
      <div class="next"><div><h1>Puzzles</h1><p>Your rating is <b>${Math.round(save.rating)}</b>. Puzzles get harder as you improve.</p></div><a class="btn primary" href="#puzzles/rated">Solve puzzles</a></div>
      <section class="group"><h2>Puzzle Rush</h2><p class="soft gap">Solve as many as you can. They start easy and get harder. Three mistakes end the run.</p>
        <div class="row">${[['3', '3 minutes'], ['5', '5 minutes'], ['0', 'No clock']].map(([k, t]) => `<a class="btn" href="#puzzles/rush/${k}">${t}${save.rush[k] ? `, best ${save.rush[k]}` : ''}</a>`).join('')}</div></section>
      <section class="group"><h2>Practise one idea</h2><div class="tiles">
        ${missed ? `<a class="tile" href="#puzzles/theme/missed"><span><strong>Puzzles you missed</strong><small>${missed} to try again</small></span></a>` : ''}
        ${Object.keys(THEMES).filter((t) => count(t).length).map((t) => { const l = count(t), k = l.filter((p) => done.has(p.id)).length; return `<a class="tile ${k === l.length ? 'done' : ''}" href="#puzzles/theme/${slug(t)}"><span><strong>${t}</strong><small>${k} of ${l.length} solved</small></span></a>`; }).join('')}
      </div></section>`;
  }

  // ---------- Rated and themed ----------
  let previous = null;
  function pick(theme) {
    const done = solved();
    let pool = theme === 'missed' ? save.missed.map((id) => byId.get(id)).filter(Boolean) : theme ? ALL.filter((p) => slug(p.theme) === theme) : ALL;
    if (theme !== 'missed') { const fresh = pool.filter((p) => !done.has(p.id)); if (fresh.length) pool = fresh; }
    if (pool.length > 1) pool = pool.filter((p) => p.id !== previous);
    if (!pool.length) return null;
    if (theme) return theme === 'missed' ? pool[0] : pool[Math.floor(Math.random() * Math.min(4, pool.length))]; // easiest first
    const near = pool.slice().sort((a, b) => Math.abs(a.rating - save.rating) - Math.abs(b.rating - save.rating)).slice(0, 8);
    return near[Math.floor(Math.random() * near.length)];
  }
  function practise(theme) {
    const p = pick(theme);
    if (!p) { location.hash = 'puzzles'; return; }
    previous = p.id;
    const rated = !theme;
    const { host, body } = stage(rated ? 'Find the best move' : theme === 'missed' ? 'Try again' : p.theme);
    body.innerHTML = `<p class="say"></p><p class="msg" role="status"></p>
      <div class="row"><button class="primary nextp" hidden>Next puzzle</button><button class="tip">Hint</button><button class="showme">Show the answer</button><a class="btn" href="#puzzles">All puzzles</a></div><p class="soft rate"></p>`;
    const board = new Board(host, {});
    let first = true; // only the first try counts for the rating
    function score(win) {
      if (!first) return;
      first = false;
      if (rated) {
        const k = save.rated < 15 ? 48 : 24, expect = 1 / (1 + 10 ** ((p.rating - save.rating) / 400)), before = Math.round(save.rating);
        save.rating = Math.max(100, save.rating + k * ((win ? 1 : 0) - expect));
        save.rated++;
        const now = Math.round(save.rating);
        $('.rate').textContent = `Your rating: ${now} (${now >= before ? '+' : ''}${now - before}). This puzzle: about ${p.rating}.`;
      }
      if (!win && !save.missed.includes(p.id)) save.missed.push(p.id);
      if (win) save.missed = save.missed.filter((x) => x !== p.id);
      store();
    }
    function wrapUp() { $('.nextp').hidden = false; $('.tip').hidden = $('.showme').hidden = true; $('.nextp').focus({ preventScroll: true }); }
    const run = solve(board, p, {
      right: () => tell('good', 'Right. Keep going.'),
      resume: () => tell('', 'Your move again.'),
      wrong: (m) => { score(false); tell('bad', p.mate ? 'The king gets away. Try again.' : 'There is something better. Try again.', ''); void m; },
      solved: () => {
        const clean = first;
        score(true);
        if (finish('puzzles', p.id)) gainXp(clean ? 10 : 4);
        tell('good', p.why, clean ? `Solved: ${p.theme.toLowerCase()}` : 'Solved in the end');
        wrapUp();
      },
    });
    $('.say').textContent = `You play ${run.side > 0 ? 'White' : 'Black'}.${!rated && p.mate ? ` Checkmate in ${p.mate}.` : ''}`;
    $('.tip').onclick = () => { const t = run.hint(); if (t) { score(false); tell('', t); } };
    $('.showme').onclick = () => {
      if (!board.s.movable) return;
      score(false);
      $('.tip').hidden = $('.showme').hidden = true;
      tell('', 'Watch the solution.');
      run.show(() => { tell('', p.why, p.theme); wrapUp(); });
    };
    $('.nextp').onclick = App.reload;
  }

  // ---------- Rush ----------
  function rush(minutes) {
    const mins = ['3', '5', '0'].includes(minutes) ? Number(minutes) : 3, key = String(mins);
    const { host, body } = stage('Puzzle Rush');
    body.innerHTML = '<p class="score"><b class="num">0</b><span class="clock"></span></p><p class="say"></p><div class="pips" role="img" aria-label="Mistakes"></div><p class="msg" role="status"></p><div class="row end" hidden></div>';
    const board = new Board(host, {}), used = new Set(), started = Date.now();
    let score = 0, strikes = 0, over = false;
    function paint() {
      $('.num').textContent = score;
      $('.pips').innerHTML = [0, 1, 2].map((i) => `<i class="${i < strikes ? 'x' : ''}"></i>`).join('');
      $('.pips').setAttribute('aria-label', `${strikes} of 3 mistakes`);
    }
    function tick() {
      if (over) return;
      if (mins) {
        const s = Math.max(0, mins * 60 - Math.floor((Date.now() - started) / 1000));
        $('.clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        if (!s) return end('Time is up');
      }
      later(250, tick);
    }
    function end(why) {
      if (over) return;
      over = true;
      board.set({ game: board.s.game, movable: false });
      const best = Math.max(score, save.rush[key] || 0), record = score > (save.rush[key] || 0);
      save.rush[key] = best;
      finish(null); gainXp(score * 3);
      $('.say').textContent = why + '.';
      tell(record ? 'good' : '', record ? 'A new best.' : `Your best is ${best}.`, `${score} solved`);
      $('.end').hidden = false;
      $('.end').innerHTML = '<button class="primary re">Play again</button><a class="btn" href="#puzzles">All puzzles</a>';
      $('.re').onclick = App.reload;
    }
    function next() {
      if (over) return;
      // Climb about 45 points per solved puzzle.
      const want = 420 + score * 45;
      const pool = ALL.filter((p) => !used.has(p.id)).sort((a, b) => Math.abs(a.rating - want) - Math.abs(b.rating - want)).slice(0, 10);
      if (!pool.length) return end('You solved everything');
      const p = pool[Math.floor(Math.random() * pool.length)];
      used.add(p.id);
      const run = solve(board, p, {
        right() {},
        solved() { if (over) return; score++; finish('puzzles', p.id); paint(); tell('good', 'Correct.'); later(250, next); },
        wrong() {
          strikes++; paint();
          if (!save.missed.includes(p.id)) save.missed.push(p.id);
          store();
          tell('bad', 'Saved under "Puzzles you missed".', 'Wrong');
          if (strikes >= 3) later(400, () => end('Three mistakes')); else later(600, next);
          return false;
        },
      });
      $('.say').textContent = `You play ${run.side > 0 ? 'White' : 'Black'}. Find the best move.`;
    }
    paint(); tick(); next();
  }

  App.routes.puzzles = (mode, arg) => (mode === 'rated' ? practise() : mode === 'theme' ? practise(arg) : mode === 'rush' ? rush(arg) : hub());
  App.puzzles = ALL;
  void esc;
})();
