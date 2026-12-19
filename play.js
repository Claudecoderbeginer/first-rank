// Games against the bots, with a coach during the game and a review afterwards.
(function () {
  'use strict';
  const { Game, NAMES, BOTS, NEAR, sq, sqName, uci } = Chess;
  const { $, save, store, finish, gainXp, stage, tell, later, onScreen } = App;

  // Compares your move with the best one found and puts the difference in words.
  // best: search result before your move. reply: search result after it (for the opponent).
  function judge(before, m, after, best, reply) {
    const now = -reply.score, gap = best.score - now, same = best.move === uci(m);
    // Still completely winning: a slower win is not a blunder.
    const loss = now > 600 ? Math.min(gap, 100) : gap;
    const bestSan = before.san(before.find(best.move));
    const better = same ? '' : ` ${bestSan} was stronger.`;
    if (best.score > NEAR && now < NEAR && !same) return { kind: 'bad', head: 'Missed checkmate', text: `You could have forced checkmate starting with ${bestSan}.` };
    if (now < -NEAR) {
      if (best.score < -NEAR) return { kind: '', head: 'Tough spot', text: 'The bot can force checkmate whatever you play.' };
      return { kind: 'bad', head: 'Danger', text: 'This lets the bot force checkmate.' + better };
    }
    if (same || loss < 40) return { kind: 'good', head: same ? 'Best move' : 'Good move', text: praise(before, m, after) };
    if (loss < 110) return { kind: '', head: 'Playable', text: 'Nothing big is lost.' + better };
    const r = reply.move && after.find(reply.move);
    const threat = r && r.captured ? `The bot can play ${after.san(r)} and take your ${NAMES[Math.abs(r.captured)]}.` : r ? `The bot gets a strong reply with ${after.san(r)}.` : '';
    return { kind: 'bad', head: loss < 250 ? 'Mistake' : 'Blunder', text: threat + better };
  }
  function praise(before, m, after) {
    const t = Math.abs(m.piece), early = before.full <= 10;
    if (m.castle) return 'Your king is safe and your rook joins the game.';
    if (m.promo) return 'A new piece on the board.';
    if (after.inCheck()) return 'Check. The bot has to answer it.';
    if (m.captured) return `You captured a ${NAMES[Math.abs(m.captured)]}.`;
    if (early && t === 1 && [27, 28, 35, 36].includes(m.to)) return 'Takes space in the centre.';
    if (early && (t === 2 || t === 3)) return `Brings a ${NAMES[t]} into the game.`;
    return 'Solid. Nothing important is lost.';
  }

  const THINK = { depth: 12, ms: 500 };
  // Bots you can start a game with when there is no internet: easy, medium, hard.
  const OFFLINE = ['pip', 'otto', 'victor'];
  const open = (id) => navigator.onLine || OFFLINE.includes(id);

  function play() {
    const { host, body } = stage('Play a bot');
    body.innerHTML = `
      <p class="say"></p><div class="msg" role="status"></div>
      <div class="row ctl"><button class="tip">Hint</button><button class="back">Take back</button><button class="resign">New game</button></div>
      <div class="review" hidden></div>
      <div class="moves" tabindex="0" aria-label="Moves so far"></div>
      <div class="setup panel" hidden>
        <fieldset><legend>Opponent</legend><div class="bots">${BOTS.map((b, i) => `<button data-v="${b.id}"><span class="lvl">${i + 1}</span><span><strong>${b.name}</strong><small></small></span></button>`).join('')}</div></fieldset>
        <fieldset><legend>Your side</legend><div class="seg sd"><button data-v="1">White</button><button data-v="-1">Black</button></div></fieldset>
        <label class="check"><input type="checkbox" class="coach"> Coach comments on every move</label>
        <button class="primary start">Start game</button>
        <p class="soft credit">The coach, hints and bots 11 to 14 use <a href="https://github.com/nmrugg/stockfish.js">Stockfish 19</a>, free software under the <a href="stockfish/COPYING.txt">GPL v3 licence</a>.</p>
      </div>`;
    const alive = onScreen();
    const board = new Board(host, { onMove });
    const g0 = save.game || {};
    const pick = { bot: BOTS.some((b) => b.id === g0.bot) ? g0.bot : 'pip', side: g0.side || 1, coach: g0.coach !== false };
    let game = new Game(), over = true, turnId = 0, ready = null, notes = [];
    const bot = () => BOTS.find((b) => b.id === pick.bot);

    const keep = () => { save.game = { bot: pick.bot, side: pick.side, coach: pick.coach, moves: game.ucis, over }; store(); };
    // Runs a background search and ignores the answer if the game has moved on.
    const ask = async (job, extra, fn) => { const mine = turnId, r = await Chess.ask(job, game, extra); if (alive() && mine === turnId) fn(r); };
    function seg() {
      if (over && !open(pick.bot)) pick.bot = 'otto';
      App.main.querySelectorAll('.bots button').forEach((b) => {
        const x = BOTS.find((y) => y.id === b.dataset.v), ok = open(x.id);
        b.setAttribute('aria-pressed', x.id === pick.bot);
        b.disabled = !ok;
        b.querySelector('small').textContent = ok ? x.about + (save.beat[x.id] ? ', beaten' : '') : 'Needs internet';
      });
      App.main.querySelectorAll('.sd button').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.v) === pick.side));
      $('.coach').checked = pick.coach;
    }
    function screenFor(playing) {
      $('.setup').hidden = playing;
      $('.ctl').hidden = !playing;
      $('.review').hidden = true;
      board.flip = pick.side < 0;
    }
    const intro = () => { $('.say').textContent = navigator.onLine ? `${BOTS.length} bots, from a first-day beginner to full-strength Stockfish.` : `You are offline, so you can play ${OFFLINE.length} bots. Connect to the internet for all ${BOTS.length}.`; };
    // The list changes by itself when the connection drops or comes back.
    const net = () => {
      if (!alive()) { window.removeEventListener('online', net); window.removeEventListener('offline', net); return; }
      if (!$('.setup').hidden) { seg(); intro(); }
    };
    window.addEventListener('online', net); window.addEventListener('offline', net);
    function setup() {
      turnId++; over = true; notes = [];
      game = new Game(); game.ucis = [];
      screenFor(false);
      intro();
      tell('', ''); seg(); refresh();
    }
    function begin(moves = []) {
      turnId++; over = false; notes = [];
      game = new Game(); game.ucis = [];
      for (const u of moves) { if (!game.play(u)) break; game.ucis.push(u); }
      screenFor(true);
      tell('', ''); refresh();
      if (ended()) return;
      keep();
      if (game.turn !== pick.side) reply(); else prepare();
    }
    function refresh(hint) {
      const mine = !over && game.turn === pick.side, u = game.ucis[game.ucis.length - 1];
      board.set({ game, movable: mine, last: u ? [sq(u.slice(0, 2)), sq(u.slice(2, 4))] : null, hint: hint || [] });
      $('.tip').disabled = !mine;
      $('.back').disabled = !game.ucis.some((_, i) => (i % 2 === 0) === (pick.side > 0)) || (!over && !mine);
      if (!over) $('.say').textContent = mine ? `Your move. You play ${pick.side > 0 ? 'White' : 'Black'} against ${bot().name}.` : `${bot().name} is thinking…`;
      const list = $('.moves');
      list.innerHTML = game.log.map((s, i) => (i % 2 ? '' : `<span>${i / 2 + 1}.</span>`) + `<b>${s}</b>`).join('');
      list.scrollTop = list.scrollHeight;
    }
    // While you think, the coach already works out the best move.
    function prepare() { ready = !pick.coach ? null : Chess.ask('search', game, { opts: THINK }); }

    function ended() {
      const st = game.status();
      if (st === 'playing') return false;
      turnId++; over = true;
      const won = st === 'checkmate' && game.turn !== pick.side;
      finish(null);
      if (won) { save.beat[pick.bot] = (save.beat[pick.bot] || 0) + 1; gainXp(20 + BOTS.indexOf(bot()) * 15); }
      keep(); refresh();
      const next = BOTS[BOTS.indexOf(bot()) + 1];
      $('.say').textContent = 'Game over.';
      if (st === 'checkmate') tell(won ? 'good' : 'bad', won ? (next ? `Ready for ${next.name}?` : 'That was the strongest bot. Excellent.') : 'Look at your mistakes below, or take back and look for a defence.', won ? `Checkmate, you beat ${bot().name}` : `Checkmate, ${bot().name} wins`);
      else tell('', { stalemate: 'Stalemate: no legal moves, but no check either.', fifty: 'Fifty moves without a capture or pawn move.', repetition: 'The same position came up three times.', material: 'Neither side has enough pieces left to win.' }[st], 'Draw');
      review();
      return true;
    }
    function review() {
      const box = $('.review');
      box.hidden = !notes.length;
      if (!notes.length) return;
      const n = (h) => notes.filter((x) => h.includes(x.head)).length;
      const bad = notes.filter((x) => x.kind === 'bad');
      box.innerHTML = `<h2>Your game</h2><p>${n(['Best move', 'Checkmate'])} best, ${n(['Good move'])} good, ${n(['Playable', 'Tough spot'])} playable, ${bad.length} mistake${bad.length === 1 ? '' : 's'}</p>
        ${bad.length ? `<div class="slips">${bad.map((x) => `<button data-n="${notes.indexOf(x)}">${Math.ceil(x.ply / 2)}${x.ply % 2 ? '.' : '…'} ${x.san} <small>${x.head}</small></button>`).join('')}</div>` : ''}`;
      box.onclick = (e) => {
        const b = e.target.closest('[data-n]');
        if (!b) return;
        const x = notes[Number(b.dataset.n)];
        board.set({ game: new Game(x.fen), movable: false, hint: x.best ? [x.best.slice(0, 2), x.best.slice(2, 4)] : [] });
        tell('bad', x.text + ' The better move is marked on the board.', `${x.san}: ${x.head.toLowerCase()}`);
      };
    }
    function push(m) { game.play(m); game.ucis.push(uci(m)); }

    function onMove(m) {
      const before = new Game(game.fen()), san = game.san(m), pre = ready;
      turnId++;
      push(m);
      const note = { ply: game.ucis.length, san, fen: before.fen() };
      const add = (r, best) => { notes = notes.filter((x) => x.ply < note.ply); notes.push(Object.assign(note, r, { best })); };
      if (game.status() === 'checkmate') add({ kind: 'good', head: 'Checkmate', text: '' });
      refresh();
      if (ended()) return;
      keep(); tell('', '');
      if (!pick.coach) return reply();
      const mine = turnId, after = new Game(game.fen());
      Promise.all([pre || Chess.ask('search', before, { opts: THINK }), Chess.ask('search', game, { opts: { depth: 11, ms: 350 } })]).then(([best, answer]) => {
        if (!alive() || mine !== turnId) return;
        const r = judge(before, m, after, best, answer);
        add(r, best.move);
        tell(r.kind, r.text + (r.kind === 'bad' ? ' You can take the move back.' : ''), r.head);
        reply();
      });
    }
    function reply() {
      const go = (u) => {
        push(game.find(u));
        if (bot().elo !== undefined && Chess.fish === 'failed') tell('', 'Stockfish could not start in this browser, so ' + bot().name + ' is using the app\'s own engine.');
        if (!ended()) { refresh(); keep(); prepare(); }
      };
      const known = bot().book && Openings.bookMove(game);
      const mine = turnId;
      if (known) return later(450, () => { if (mine === turnId) go(known); });
      const began = Date.now();
      ask('choose', { bot: pick.bot }, (r) => later(Math.max(0, 400 - (Date.now() - began)), () => { if (mine === turnId) go(r.move); }));
    }
    $('.tip').onclick = () => {
      tell('', 'Thinking…');
      ask('search', { opts: { depth: 12, ms: 900 } }, (r) => {
        const m = game.find(r.move);
        tell('', `Look at your ${NAMES[Math.abs(m.piece)]} on ${sqName(m.from)}. ${m.captured ? 'It can win something.' : m.castle ? 'Your king wants safety.' : `It would like to go to ${sqName(m.to)}.`}`, 'Hint');
        refresh([sqName(m.from), sqName(m.to)]);
      });
    };
    $('.back').onclick = () => {
      turnId++;
      do { game.takeBack(); game.ucis.pop(); } while (game.turn !== pick.side);
      over = false;
      notes = notes.filter((x) => x.ply <= game.ucis.length);
      $('.review').hidden = true;
      tell('', 'Move taken back. Try something else.');
      refresh(); keep(); prepare();
    };
    $('.resign').onclick = setup;
    $('.start').onclick = () => begin();
    $('.coach').onchange = (e) => { pick.coach = e.target.checked; };
    $('.bots').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { pick.bot = b.dataset.v; seg(); } };
    $('.sd').onclick = (e) => { if (e.target.dataset.v) { pick.side = Number(e.target.dataset.v); seg(); board.flip = pick.side < 0; refresh(); } };

    Chess.startFish(); // load it while the player is choosing
    if (!g0.over && g0.moves && g0.moves.length) begin(g0.moves); else setup();
  }

  App.routes.play = play;
  // Used by the opening trainer: continue from the end of a line.
  App.playFrom = (moves, side) => {
    const g = save.game || {};
    save.game = { bot: g.bot && open(g.bot) ? g.bot : 'otto', side, coach: g.coach !== false, moves: moves.slice(), over: false };
    store();
    location.hash = 'play';
  };
})();
