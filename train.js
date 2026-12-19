// Opening trainer: course list, course page, learn / recall / drill / review, and the explorer.
(function () {
  'use strict';
  const { Game, NAMES, sq, sqName } = Chess;
  const { COURSES, parse } = Openings;
  const { main, $, save, store, finish, gainXp, stage, tell, later, last, dayNumber, esc } = App;

  // ---------- Your own lines ----------
  const OWN = { id: 'own', name: 'My lines', level: 'Yours', about: 'Lines you added yourself.' };
  const course = (id) => {
    if (id !== 'own-w' && id !== 'own-b') return COURSES.find((c) => c.id === id);
    const side = id.slice(-1);
    const c = Object.assign({}, OWN, { id, side, name: side === 'w' ? 'My lines as White' : 'My lines as Black', lines: save.own.filter((o) => o.side === side).map((o) => [o.name, '', o.moves]) });
    return c.lines.length ? c : null;
  };
  const allCourses = () => [...COURSES, course('own-w'), course('own-b')].filter(Boolean);

  // ---------- Spaced repetition ----------
  // Each correct recall pushes the next review further away; a miss brings it back tomorrow.
  const GAPS = [0, 1, 3, 7, 16, 35, 90];
  // Own lines are stored by their moves, so deleting one does not shift the others' progress.
  const keyOf = (line) => (line.id.startsWith('own') ? line.id.split('/')[0] + '/' + line.ucis.join('') : line.id);
  const card = (line) => save.lines[keyOf(line)];
  function grade(line, clean) {
    const c = card(line) || { box: 0, due: 0 };
    // Extra practice before a review is due does not stretch the gap.
    if (!clean) { c.box = 1; c.due = dayNumber() + 1; } else if (dayNumber() >= c.due) { c.box = Math.min(c.box + 1, GAPS.length - 1); c.due = dayNumber() + GAPS[c.box]; }
    save.lines[keyOf(line)] = c;
    store();
    return c.due - dayNumber();
  }
  const isDue = (line) => { const c = card(line); return !!c && c.due <= dayNumber(); };
  function dueLines() {
    const out = [];
    // Reading every course takes a while, so only open the ones with a line that is due.
    const ids = new Set(Object.keys(save.lines).filter((k) => save.lines[k].due <= dayNumber()).map((k) => k.split('/')[0]));
    for (const c of allCourses()) if (ids.has(c.id)) for (const l of parse(c).lines) if (isDue(l)) out.push({ c, l });
    return out;
  }
  const inDays = (n) => (n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`);

  // ---------- Course list ----------
  function openings() {
    const due = dueLines().length;
    const counts = {};
    for (const k of Object.keys(save.lines)) { const id = k.split('/')[0]; counts[id] = (counts[id] || 0) + 1; }
    const known = (c) => (c.id.startsWith('own') ? parse(c).lines.filter((l) => card(l)).length : Math.min(counts[c.id] || 0, c.lines.length));
    const tile = (c) => {
      const { lines } = c, k = known(c);
      return `<a class="course" href="#course/${c.id}"><span class="mini" data-c="${c.id}"></span><span class="grow"><strong>${esc(c.name)}</strong><small>${c.level}, ${lines.length} line${lines.length === 1 ? '' : 's'}</small><span class="about">${esc(c.about)}</span><span class="bar" role="img" aria-label="${k} of ${lines.length} lines learned"><i style="width:${(k / lines.length) * 100}%"></i></span></span></a>`;
    };
    const list = (side, title) => `<section class="group"><h2>${title}</h2><div class="courses">${allCourses().filter((c) => c.side === side).map(tile).join('')}</div></section>`;
    main.innerHTML = `
      <div class="next"><div><h1>Openings</h1><p>${due ? `${due} line${due === 1 ? ' is' : 's are'} ready to review. Short, regular reviews make them stick.` : 'Learn a line, play it from memory, and it comes back for review just before you forget it.'}</p></div>
      ${due ? '<a class="btn primary" href="#review">Review now</a>' : ''}</div>
      <label class="find">Find an opening <input type="search" placeholder="Sicilian, gambit, beginner"></label><p class="none soft" role="status" hidden>No opening matches that.</p>
      ${list('w', 'When you play White')}${list('b', 'When you play Black')}
      <section class="group own"><h2>Add your own line</h2>
        <form class="ownform">
          <label>Name <input name="name" required maxlength="60" placeholder="My Sicilian sideline"></label>
          <label>You play <select name="side"><option value="w">White</option><option value="b">Black</option></select></label>
          <label class="wide">Moves <textarea name="moves" required rows="2" placeholder="1. e4 c5 2. Nf3 d6 3. d4"></textarea></label>
          <button class="primary">Add line</button><p class="msg wide" role="status"></p>
        </form></section>`;
    main.querySelectorAll('.mini').forEach((el) => { const c = course(el.dataset.c), g = new Game(); c.lines[0][2].replace(/\{[^}]*\}/g, ' ').trim().split(/\s+/).slice(0, c.side === 'w' ? 7 : 8).forEach((s) => g.play(g.fromSan(s))); el.innerHTML = miniBoard(g, c.side === 'b'); });
    $('.find input').oninput = (e) => {
      const words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
      let any = false;
      main.querySelectorAll('.group:not(.own)').forEach((g) => {
        let some = false;
        g.querySelectorAll('.course').forEach((a) => { const t = a.textContent.toLowerCase(), ok = words.every((w) => t.includes(w)); a.hidden = !ok; some = some || ok; });
        g.hidden = !some; any = any || some;
      });
      $('.none').hidden = any;
    };
    $('.ownform').onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const moves = f.get('moves').replace(/\{[^}]*\}|\([^)]*\)/g, ' ').replace(/\d+\.+/g, ' ').replace(/\$\d+|1-0|0-1|1\/2-1\/2|\*/g, ' ').trim().split(/\s+/).filter(Boolean);
      const g = new Game();
      for (const [i, s] of moves.entries()) if (!g.play(g.fromSan(s))) return tell('bad', `Move ${Math.floor(i / 2) + 1}, "${s}", is not possible in that position. Check the moves before it too.`);
      if (moves.length < 2) return tell('bad', 'Add at least one move for each side.');
      save.own.push({ name: f.get('name').trim(), side: f.get('side'), moves: g.log.join(' ') });
      store();
      location.hash = 'course/own-' + f.get('side');
    };
  }

  function miniBoard(g, flip) {
    let out = '<svg viewBox="0 0 360 360" aria-hidden="true">';
    for (let n = 0; n < 64; n++) {
      const i = flip ? 63 - n : n, x = (n & 7) * 45, y = (n >> 3) * 45;
      out += `<rect x="${x}" y="${y}" width="45" height="45" class="${((i >> 3) + (i & 7)) & 1 ? 'mdark' : 'mlight'}"/>`;
      if (g.board[i]) out += pieceArt(g.board[i]).replace('<svg ', `<svg x="${x}" y="${y}" width="45" height="45" `);
    }
    return out + '</svg>';
  }

  // ---------- One course ----------
  function coursePage(id) {
    const c = course(id);
    if (!c) return openings();
    const { lines } = parse(c), learned = lines.filter((l) => card(l)), fresh = lines.find((l) => !card(l));
    const best = save.drills[c.id] || 0;
    const row = (l) => {
      const k = card(l);
      return `<li><div class="grow"><strong>${esc(l.name)}</strong><span class="soft">${esc(l.idea)}</span><span class="pgn">${pgn(l.sans)}</span></div>
          <div class="row"><span class="${k ? (isDue(l) ? 'due' : 'ok') : 'soft'}">${k ? (isDue(l) ? 'Review today' : 'Review ' + inDays(k.due - dayNumber())) : 'New'}</span>
          <a class="btn" href="#train/${l.id}/learn">Learn</a><a class="btn" href="#train/${l.id}/recall">From memory</a>${c.id.startsWith('own') ? `<button data-del="${l.n}">Delete</button>` : ''}</div></li>`;
    };
    // Long courses are split by variation, with the one you are working on open.
    const groups = new Map();
    for (const l of lines) { if (!groups.has(l.group)) groups.set(l.group, []); groups.get(l.group).push(l); }
    const split = lines.length > 15 && groups.size > 1, now = fresh ? fresh.group : '';
    const list = split
      ? [...groups].map(([name, ls]) => `<details class="var" ${name === now ? 'open' : ''}><summary><strong>${esc(name)}</strong><span class="soft">${ls.filter((l) => card(l)).length} of ${ls.length} learned</span></summary><ol class="lines">${ls.map(row).join('')}</ol></details>`).join('')
      : `<ol class="lines">${lines.map(row).join('')}</ol>`;
    main.innerHTML = `
      <p class="crumb"><a href="#openings">Openings</a></p>
      <div class="next"><div><h1>${esc(c.name)}</h1><p>${esc(c.about)} You play ${c.side === 'w' ? 'White' : 'Black'}.</p></div></div>
      <div class="row">
        ${fresh ? `<a class="btn primary" href="#train/${fresh.id}/learn">${learned.length ? 'Learn the next line' : 'Learn the first line'}</a>` : ''}
        <a class="btn ${fresh ? '' : 'primary'}" href="#drill/${c.id}">Drill ${learned.length ? 'what you learned' : 'this course'}</a>
        <a class="btn" href="#quiz/${c.id}">Random positions</a>
        <a class="btn" href="#explore/${c.id}">Explore the moves</a>
        <span class="soft">${learned.length} of ${lines.length} learned${best ? `, best drill ${best}` : ''}</span>
      </div>
      ${split ? '<label class="find">Find a line <input type="search" placeholder="A name or moves, like Nf3 Nc6"></label><p class="none soft" role="status" hidden>No line matches that.</p>' : ''}
      ${list}`;
    if (split) $('.find input').oninput = (e) => {
      const want = e.target.value.toLowerCase().replace(/\d+\.+\s*/g, '').replace(/\s+/g, ' ').trim();
      let any = false;
      main.querySelectorAll('.var').forEach((d) => {
        const ls = groups.get(d.querySelector('summary strong').textContent);
        let some = false;
        d.querySelectorAll('li').forEach((li, i) => { const l = ls[i], ok = `${l.group} ${l.name} ${l.idea}`.toLowerCase().replace(/\d+\.+\s*/g, '').includes(want) || l.sans.join(' ').toLowerCase().includes(want); li.hidden = !ok; some = some || ok; });
        d.hidden = !some; d.open = want ? some : ls[0].group === now; any = any || some;
      });
      $('.none').hidden = any;
    };
    main.querySelectorAll('[data-del]').forEach((b) => {
      b.onclick = () => {
        if (b.textContent === 'Delete') { b.textContent = 'Really delete?'; return; }
        const mine = save.own.filter((o) => o.side === c.side);
        save.own.splice(save.own.indexOf(mine[Number(b.dataset.del)]), 1);
        store(); coursePage(id);
      };
    });
  }
  const pgn = (sans) => sans.map((s, i) => (i % 2 ? '' : `${i / 2 + 1}. `) + s).join(' ');

  // ---------- Playing a line ----------
  // mode: 'learn' shows every move, 'recall' does not. done(mistakes) is called at the end.
  function runLine(c, line, mode, board, done, onMiss) {
    const side = c.side === 'w' ? 1 : -1, info = parse(c);
    let game = new Game(), at = 0, missed = 0, here = 0, live = true;
    board.flip = side < 0;
    const lastMove = () => { const u = line.ucis[at - 1]; return u ? [sq(u.slice(0, 2)), sq(u.slice(2, 4))] : null; };

    function ask(text, kind = '', head) {
      const u = line.ucis[at], show = mode === 'learn' || here > 1;
      board.set({ game, movable: true, last: lastMove(), hint: show ? [u.slice(0, 2), u.slice(2, 4)] : here === 1 ? [u.slice(0, 2)] : [] });
      const said = at ? info.notes.get(game.key()) : '';
      if (mode === 'learn' && !text) {
        const m = game.find(u); game.make(m);
        const why = info.notes.get(game.key()) || plain(game, m);
        game.undo();
        tell('', (said ? said + ' ' : '') + why, 'Play ' + line.sans[at]);
      } else tell(kind, text || 'Your move.', head);
    }
    function next() {
      if (!live) return;
      here = 0;
      if (at >= line.ucis.length) return end();
      if (game.turn === side) return ask();
      board.set({ game, movable: false, last: lastMove() });
      later(at ? 380 : 250, () => { if (!live) return; game.play(line.ucis[at]); at++; next(); });
    }
    function end() {
      board.set({ game, movable: false, last: lastMove() });
      done(missed, game);
    }
    board.onMove = (m) => {
      const u = Chess.uci(m);
      if (u === line.ucis[at]) { game.play(m); at++; return next(); }
      const other = info.book.get(game.key());
      if (other && other.has(u)) {
        const name = info.lines[other.get(u)[0]].name;
        return ask(`Also good: that is "${name}". This line plays something else.`, '', game.san(m));
      }
      here++;
      if (here === 1) missed++;
      if (mode !== 'learn' && onMiss && onMiss() === false) { live = false; return; }
      ask(mode === 'learn' ? `Play ${line.sans[at]} here. The squares are marked.` : here === 1 ? 'Not this line. The piece to move is marked.' : `The move is ${line.sans[at]}.`, 'bad', game.san(m));
    };
    next();
    return { stop() { live = false; }, hint() { if (board.s.movable) { here++; if (here === 1) missed++; ask(here === 1 ? `Move the ${NAMES[Math.abs(game.board[sq(line.ucis[at].slice(0, 2))])]} on ${line.ucis[at].slice(0, 2)}.` : `The move is ${line.sans[at]}.`); } } };
  }
  // Used where a line has no written note.
  function plain(after, m) {
    const t = Math.abs(m.piece);
    if (m.castle) return 'King to safety, rook into the game.';
    if (after.inCheck()) return 'Check.';
    if (m.captured) return `Takes the ${NAMES[Math.abs(m.captured)]}.`;
    if (t === 2 || t === 3) return `Brings the ${NAMES[t]} to ${sqName(m.to)}.`;
    if (t === 1) return `Pawn to ${sqName(m.to)}.`;
    return `${NAMES[t][0].toUpperCase() + NAMES[t].slice(1)} to ${sqName(m.to)}.`;
  }

  function train(id, n, mode = 'learn') {
    const c = course(id), line = c && parse(c).lines[Number(n)];
    if (!line) return openings();
    const { host, body } = stage(esc(line.name));
    body.innerHTML = `<p class="soft"><a href="#course/${c.id}">${esc(c.name)}</a>, ${mode === 'learn' ? 'learning' : 'from memory'}</p>
      <p class="say">${esc(line.idea)}</p><div class="msg" role="status"></div><div class="row"><button class="tip" ${mode === 'learn' ? 'hidden' : ''}>Hint</button><button class="again">Start again</button></div>`;
    const board = new Board(host, {});
    const run = runLine(c, line, mode, board, (missed, game) => {
      const row = $('.row');
      const { lines } = parse(c);
      if (mode === 'learn') {
        tell('good', 'Now play it without help so it sticks.', 'Line complete');
        row.innerHTML = `<a class="btn primary" href="#train/${line.id}/recall">Play it from memory</a>`;
      } else {
        const days = grade(line, !missed);
        finish(null); gainXp(missed ? 5 : 15);
        tell(missed ? '' : 'good', `${missed ? `${missed} move${missed === 1 ? '' : 's'} slipped.` : 'No mistakes.'} It comes back ${inDays(days)}.`, missed ? 'Almost there' : 'You know this line');
        const fresh = lines.find((l) => !card(l));
        if (!missed && !fresh) tell('good', 'Now see if you can find the right move in random positions from it.', 'You learned the whole opening');
        row.innerHTML = `${missed ? '<button class="primary again">Try again</button>' : ''}<a class="btn ${missed ? '' : 'primary'}" href="#quiz/${c.id}">Test me on random positions</a>${fresh ? `<a class="btn" href="#train/${fresh.id}/learn">Learn the next line</a>` : ''}<button class="on">Play on against a bot</button><a class="btn" href="#course/${c.id}">All lines</a>`;
        $('.on').onclick = () => App.playFrom(line.ucis, c.side === 'w' ? 1 : -1);
        if (missed) $('.again').onclick = App.reload;
      }
      void game;
    });
    $('.tip').onclick = run.hint;
    $('.again').onclick = App.reload;
  }

  // ---------- Drill: random lines, three mistakes and you are out ----------
  function drill(id) {
    const c = course(id);
    if (!c) return openings();
    const { lines } = parse(c), known = lines.filter((l) => card(l)), pool = known.length ? known : lines;
    const { host, body } = stage('Drill');
    body.innerHTML = `<p class="soft"><a href="#course/${c.id}">${esc(c.name)}</a>, ${known.length ? 'lines you have learned' : 'all lines'}</p><p class="say"></p><div class="msg" role="status"></div><div class="row end" hidden></div>`;
    const board = new Board(host, {});
    let score = 0, lives = 3, bag = [];
    const head = (l) => { $('.say').textContent = `${l.name}. ${score} done, ${lives} ${lives === 1 ? 'life' : 'lives'} left.`; };
    function go() {
      if (!bag.length) bag = pool.slice().sort(() => Math.random() - .5);
      const l = bag.pop();
      head(l);
      runLine(c, l, 'recall', board, (missed) => {
        if (!missed) score++;
        tell(missed ? '' : 'good', missed ? 'On to the next one.' : 'Clean.');
        head(l);
        later(700, go);
      }, () => {
        lives--; head(l);
        if (lives) return true;
        const best = Math.max(score, save.drills[c.id] || 0);
        save.drills[c.id] = best;
        finish(null); gainXp(score * 5);
        board.set({ game: board.s.game, movable: false });
        $('.say').textContent = 'Drill over.';
        tell('', `You finished ${score} line${score === 1 ? '' : 's'} without a mistake. Your best is ${best}.`, `It was "${l.name}"`);
        $('.end').hidden = false;
        $('.end').innerHTML = `<button class="primary re">Drill again</button><a class="btn" href="#train/${l.id}/learn">Study this line</a><a class="btn" href="#course/${c.id}">All lines</a>`;
        $('.re').onclick = App.reload;
        return false;
      });
    }
    go();
  }

  // ---------- Quiz: random positions from what you learned, find a correct reply ----------
  function quiz(id) {
    const c = course(id);
    if (!c) return openings();
    const info = parse(c), side = c.side === 'w' ? 1 : -1, known = info.lines.filter((l) => card(l)), spots = new Map();
    for (const l of known.length ? known : info.lines) {
      const g = new Game();
      l.ucis.forEach((u, i) => { if (g.turn === side && i > 1 && !spots.has(g.key())) spots.set(g.key(), { l, i }); g.play(u); });
    }
    const queue = [...spots.values()];
    for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
    queue.length = Math.min(queue.length, 10);
    if (!queue.length) { location.hash = 'course/' + c.id; return; }
    const { host, body } = stage('Find the right reply');
    body.innerHTML = `<p class="soft"><a href="#course/${c.id}">${esc(c.name)}</a>, ${known.length ? 'positions from lines you learned' : 'positions from the whole opening'}</p><p class="say"></p><div class="msg" role="status"></div><div class="row"><button class="primary on" hidden>Next position</button><button class="tip">Hint</button></div>`;
    const board = new Board(host, { onMove }), alive = App.onScreen(), total = queue.length;
    board.flip = side < 0;
    let n = 0, right = 0, misses = 0, game, line, at, before;
    const head = () => { $('.say').textContent = `Position ${n} of ${total}. You are ${side > 0 ? 'White' : 'Black'}. ${right} right so far.`; };
    function go() {
      const s = queue[n++];
      line = s.l; at = s.i; misses = 0; game = new Game(); before = null;
      for (const u of line.ucis.slice(0, at)) before = game.play(u);
      $('.on').hidden = true; $('.tip').hidden = false;
      head(); wait(`Your opponent just played ${line.sans[at - 1]}.`, '', 'What do you play?');
    }
    const answer = () => line.ucis[at];
    function wait(text, kind, strong) {
      board.set({ game, movable: true, last: before && last(before), hint: misses > 1 ? [answer().slice(0, 2), answer().slice(2, 4)] : misses ? [answer().slice(0, 2)] : [] });
      tell(kind, text, strong);
    }
    function miss(strong) { misses++; wait(misses === 1 ? `Try the ${NAMES[Math.abs(game.board[sq(answer().slice(0, 2))])]} on ${answer().slice(0, 2)}.` : `Play ${line.sans[at]}.`, strong ? 'bad' : '', strong); }
    async function onMove(m) {
      const book = info.book.get(game.key()), u = Chess.uci(m), san = game.san(m), old = game;
      if (book.has(u)) return solved(m, '');
      // Not in the course, but it may still be a good move, so ask the engine.
      const then = new Game(); line.ucis.slice(0, at).forEach((x) => then.play(x)); then.play(u);
      board.set({ game, movable: false, last: before && last(before) });
      $('.tip').hidden = true;
      tell('', 'Checking your move…');
      let fine = then.status() === 'checkmate';
      if (!fine && then.status() === 'playing') {
        const best = await Chess.ask('search', game, { opts: { depth: 12, ms: 500 } }), reply = await Chess.ask('search', then, { opts: { depth: 12, ms: 500 } });
        fine = best.move === u || best.score + reply.score < 30;
      }
      if (!alive() || game !== old) return;
      $('.tip').hidden = false;
      if (fine) return solved(m, `${san} is just as good. This opening plays ${line.sans[at]}.`);
      miss(`${san} is not the right reply`);
    }
    function solved(m, also) {
      game.play(m);
      board.set({ game, movable: false, last: last(m) });
      if (!misses) right++;
      head();
      tell(misses ? '' : 'good', also || info.notes.get(game.key()) || plain(game, m), misses ? 'That is the move' : 'Correct');
      $('.tip').hidden = true; $('.on').hidden = false;
      $('.on').textContent = n < total ? 'Next position' : 'See your result';
      $('.on').focus({ preventScroll: true });
    }
    $('.on').onclick = () => {
      if (n < total) return go();
      finish(null); gainXp(right * 3);
      $('.say').textContent = 'Quiz finished.';
      tell(right === total ? 'good' : '', right === total ? 'You know what to do in every position.' : 'Test yourself again to practise more positions.', `${right} of ${total} right on the first try`);
      $('.row').innerHTML = `<button class="primary re">Test me again</button><a class="btn" href="#course/${c.id}">Back to ${esc(c.name)}</a>`;
      $('.re').onclick = App.reload;
    };
    $('.tip').onclick = () => miss('');
    go();
  }

  // ---------- Review everything that is due ----------
  function review() {
    const queue = dueLines();
    if (!queue.length) { location.hash = 'openings'; return; }
    const total = queue.length, { host, body } = stage('Review');
    body.innerHTML = '<p class="say"></p><div class="msg" role="status"></div><div class="row"><button class="tip">Hint</button></div>';
    const board = new Board(host, {});
    let run, good = 0;
    function go() {
      const item = queue.shift();
      if (!item) {
        $('.say').textContent = 'All caught up.';
        tell('good', `${good} of ${total} without a mistake.`, 'Review finished');
        $('.row').innerHTML = '<a class="btn primary" href="#openings">Back to openings</a>';
        return;
      }
      $('.say').textContent = `${item.c.name}: ${item.l.name}. ${total - queue.length} of ${total}.`;
      run = runLine(item.c, item.l, 'recall', board, (missed) => {
        const days = grade(item.l, !missed);
        if (!missed) good++;
        finish(null); gainXp(missed ? 5 : 15);
        tell(missed ? '' : 'good', `Comes back ${inDays(days)}.`, missed ? 'Nearly' : 'Correct');
        later(1000, go);
      });
    }
    $('.tip').onclick = () => run.hint();
    go();
  }

  // ---------- Explorer: walk through the course move by move ----------
  function explore(id) {
    const c = course(id);
    if (!c) return openings();
    const info = parse(c), { host, body } = stage('Explore');
    body.innerHTML = `<p class="soft"><a href="#course/${c.id}">${esc(c.name)}</a></p><p class="say"></p><div class="msg" role="status"></div><div class="opts"></div><div class="row"><button class="back">Back one move</button><button class="reset">Start position</button><button class="judge">Ask the engine</button></div><p class="pgn"></p>`;
    const board = new Board(host, { onMove });
    let game = new Game(), moves = [], turn = 0;
    board.flip = c.side === 'b';
    function onMove(m) { game.play(m); moves.push(m); show(); }
    function show() {
      turn++;
      const at = info.book.get(game.key()), m = moves[moves.length - 1];
      board.set({ game, movable: true, last: m && last(m) });
      $('.say').textContent = !moves.length ? 'Pick a move below or play any move on the board.' : at ? 'The course continues with:' : 'The course has no more moves here. Ask the engine what it thinks.';
      tell('', info.notes.get(game.key()) || '');
      $('.opts').innerHTML = at ? [...at].map(([u, ns]) => `<button data-u="${u}"><b>${game.san(game.find(u))}</b> <span>${ns.length === 1 ? esc(info.lines[ns[0]].name) : ns.length + ' lines'}</span></button>`).join('') : '';
      $('.pgn').textContent = pgn(game.log);
      $('.back').disabled = $('.reset').disabled = !moves.length;
    }
    $('.opts').onclick = (e) => { const b = e.target.closest('[data-u]'); if (b) onMove(game.find(b.dataset.u)); };
    $('.back').onclick = () => { game.takeBack(); moves.pop(); show(); };
    $('.reset').onclick = () => { game = new Game(); moves = []; show(); };
    $('.judge').onclick = async () => {
      if (game.status() !== 'playing') return tell('', 'The game is over here.');
      const mine = turn; tell('', 'Thinking…');
      const r = await Chess.ask('search', game, { opts: { depth: 12, ms: 1500 } });
      if (mine !== turn || !body.isConnected) return;
      const s = (r.score * game.turn) / 100, who = s > 0 ? 'White' : 'Black', a = Math.abs(s);
      tell('', `${a > 900 ? who + ' can force checkmate.' : a < .5 ? 'About equal.' : `${who} is ${a < 1.2 ? 'slightly better' : a < 2.5 ? 'better' : 'winning'}.`} It would play ${game.san(game.find(r.move))}.`, 'Engine');
    };
    show();
  }

  Object.assign(App.routes, { openings, course: coursePage, train, drill, quiz, review, explore });
  App.dueLines = dueLines;
  App.linesLearned = () => Object.keys(save.lines).length;
})();
