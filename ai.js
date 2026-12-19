// The computer opponent: search, evaluation, bots, and a background worker to run them in.
function chessAi(root) {
  'use strict';
  const { Game, uci, RAY_O } = root.Chess;
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const VALUE = [0, 100, 320, 330, 500, 900, 0];
  const MATE = 100000, NEAR = MATE - 1000;

  // ---------- Evaluation ----------
  // Square bonuses from White's point of view.
  const centre = (i) => 3.5 - Math.max(Math.abs((i >> 3) - 3.5), Math.abs((i & 7) - 3.5));
  const table = (fn) => Array.from({ length: 64 }, (_, i) => Math.round(fn(7 - (i >> 3), i & 7, centre(i))));
  const PST = [
    null,
    table((rank, file, c) => (rank - 1) * 6 + (file > 1 && file < 6 ? c * 9 : 0) + (rank === 1 && (file === 3 || file === 4) ? -14 : 0)),
    table((rank, file, c) => c * 14 - 24 - (rank === 0 ? 12 : 0)),
    table((rank, file, c) => c * 8 - 8 - (rank === 0 ? 12 : 0)),
    table((rank, file) => (rank === 6 ? 18 : 0) + (file === 3 || file === 4 ? 6 : 0)),
    table((rank, file, c) => c * 3 - (rank === 0 ? 2 : 0)),
    table((rank, file) => (rank === 0 ? (file === 6 || file === 2 || file === 1 ? 32 : file === 3 || file === 5 ? -6 : 8) : -22 * rank)),
  ];
  const KING_END = table((rank, file, c) => c * 16 - 24);
  const PASSED = [0, 5, 10, 22, 42, 75, 125, 0];
  const wFile = new Int8Array(10), bFile = new Int8Array(10), wBack = new Int8Array(10), bBack = new Int8Array(10);

  function evaluate(g) {
    const b = g.board;
    let score = 0, heavy = 0, wb = 0, bb = 0, wk = -1, bk = -1, wm = 0, bm = 0;
    wFile.fill(0); bFile.fill(0); wBack.fill(7); bBack.fill(0);
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p) continue;
      const t = p > 0 ? p : -p, f = (i & 7) + 1, row = i >> 3;
      if (t === P) {
        // Remember the most advanced-back pawn per file, for passed pawns.
        if (p > 0) { wFile[f]++; if (row > wBack[f] || wFile[f] === 1) wBack[f] = row; } else { bFile[f]++; if (row < bBack[f] || bFile[f] === 1) bBack[f] = row; }
      } else if (t < K) heavy += VALUE[t];
      if (p === K) wk = i; else if (p === -K) bk = i;
      else if (p > 0) wm += VALUE[t]; else bm += VALUE[t];
      if (p === B) wb++; else if (p === -B) bb++;
    }
    const end = heavy < 2600;
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p) continue;
      const f = (i & 7) + 1, row = i >> 3;
      if (p > 0) {
        score += VALUE[p] + (p === K && end ? KING_END[i] : PST[p][i]);
        if (p === P) {
          if (wFile[f] > 1) score -= 8;
          if (!wFile[f - 1] && !wFile[f + 1]) score -= 10;
          if ((!bFile[f] || bBack[f] >= row) && (!bFile[f - 1] || bBack[f - 1] >= row) && (!bFile[f + 1] || bBack[f + 1] >= row)) score += PASSED[7 - row];
        } else if (p === R && !wFile[f]) score += bFile[f] ? 10 : 20;
      } else {
        const j = i ^ 56, t = -p;
        score -= VALUE[t] + (t === K && end ? KING_END[j] : PST[t][j]);
        if (t === P) {
          if (bFile[f] > 1) score += 8;
          if (!bFile[f - 1] && !bFile[f + 1]) score += 10;
          if ((!wFile[f] || wBack[f] <= row) && (!wFile[f - 1] || wBack[f - 1] <= row) && (!wFile[f + 1] || wBack[f + 1] <= row)) score -= PASSED[row];
        } else if (t === R && !bFile[f]) score -= wFile[f] ? 10 : 20;
      }
    }
    if (wb > 1) score += 30;
    if (bb > 1) score -= 30;
    if (!end) score += shelter(b, wk, 1) - shelter(b, bk, -1);
    // Winning with a bare enemy king: drive it to the edge and bring your own king closer.
    if (wk >= 0 && bk >= 0 && (!bm || !wm) && wm !== bm) {
      const lose = wm > bm ? bk : wk, gap = Math.abs((wk >> 3) - (bk >> 3)) + Math.abs((wk & 7) - (bk & 7));
      score += (wm > bm ? 1 : -1) * (Math.round((3.5 - centre(lose)) * 24) + (14 - gap) * 6);
    }
    return score * g.turn;
  }
  function shelter(b, k, side) {
    if (k < 0) return 0;
    const f = k & 7, row = (k >> 3) - side;
    if (row < 0 || row > 7) return 0;
    let s = 0;
    for (let c = Math.max(0, f - 1); c <= Math.min(7, f + 1); c++) if (b[row * 8 + c] === side * P) s += 11;
    return s;
  }

  // ---------- Search ----------
  const SIZE = 1 << 18, MASK = SIZE - 1;
  const ttKey = new Int32Array(SIZE), ttScore = new Int32Array(SIZE), ttMove = new Int32Array(SIZE), ttInfo = new Int8Array(SIZE), ttFlag = new Int8Array(SIZE);
  const history = new Int32Array(13 * 64), killers = new Int32Array(128), path = [];
  const pack = (m) => m.from | (m.to << 6) | (m.promo << 12);
  const TIMEOUT = {};
  let deadline = 0, nodes = 0;

  function order(moves, best, ply) {
    for (const m of moves) {
      const id = pack(m);
      m.rank = id === best ? 1e9
        : m.captured ? 1e7 + VALUE[Math.abs(m.captured)] * 10 - VALUE[Math.abs(m.piece)]
        : m.promo ? 9e6 + VALUE[m.promo]
        : id === killers[ply * 2] || id === killers[ply * 2 + 1] ? 8e6
        : history[(m.piece + 6) * 64 + m.to];
    }
    return moves.sort((a, b) => b.rank - a.rank);
  }

  function quiet(g, alpha, beta, left) {
    nodes++;
    const stand = evaluate(g);
    if (stand >= beta || !left) return stand;
    let best = stand;
    if (stand > alpha) alpha = stand;
    const us = g.turn;
    for (const m of order(g.pseudo(true), 0, 60)) {
      if (stand + VALUE[Math.abs(m.captured)] + (m.promo ? 800 : 0) + 200 < alpha) continue; // cannot catch up
      g.make(m);
      if (g.inCheck(us)) { g.undo(); continue; }
      const s = -quiet(g, -beta, -alpha, left - 1);
      g.undo();
      if (s > best) best = s;
      if (s >= beta) return s;
      if (s > alpha) alpha = s;
    }
    return best;
  }

  // On timeout this throws and the caller drops the (private) game copy, so no clean-up is needed.
  function negamax(g, depth, alpha, beta, ply, mayPass) {
    if ((++nodes & 255) === 0 && Date.now() > deadline) throw TIMEOUT;
    if (g.half >= 100) return 0;
    for (let i = path.length - 2; i >= 0 && i >= path.length - g.half - 1; i -= 2) if (path[i] === g.h1) return 0;
    const us = g.turn, check = g.inCheck();
    if (check) depth++;
    if (depth <= 0 || ply > 50) return quiet(g, alpha, beta, 8);

    const slot = g.h1 & MASK, hit = ttKey[slot] === g.h2 && ttFlag[slot];
    if (hit && ttInfo[slot] >= depth) {
      const s = ttScore[slot];
      if (hit === 1 || (hit === 2 && s >= beta) || (hit === 3 && s <= alpha)) return s;
    }
    if (mayPass && !check && depth >= 3 && Math.abs(beta) < NEAR && g.board.some((p) => p * us > 1 && p * us < 6) && evaluate(g) >= beta) {
      g.makeNull(); path.push(g.h1);
      const s = -negamax(g, depth - 3, -beta, -beta + 1, ply + 1, false);
      path.pop(); g.undoNull();
      if (s >= beta && s < NEAR) return s;
    }

    const first = alpha;
    let best = -Infinity, bestId = 0, count = 0;
    for (const m of order(g.pseudo(false), hit ? ttMove[slot] : 0, ply)) {
      g.make(m);
      if (g.inCheck(us)) { g.undo(); continue; }
      path.push(g.h1);
      count++;
      let s;
      if (count === 1) s = -negamax(g, depth - 1, -beta, -alpha, ply + 1, true);
      else {
        const less = count > 4 && depth >= 3 && !check && !m.captured && !m.promo ? (count > 12 ? 2 : 1) : 0;
        s = -negamax(g, depth - 1 - less, -alpha - 1, -alpha, ply + 1, true);
        if (s > alpha && (less || s < beta)) s = -negamax(g, depth - 1, -beta, -alpha, ply + 1, true);
      }
      path.pop(); g.undo();
      if (s > best) { best = s; bestId = pack(m); }
      if (s > alpha) alpha = s;
      if (alpha >= beta) {
        if (!m.captured) {
          if (killers[ply * 2] !== bestId) { killers[ply * 2 + 1] = killers[ply * 2]; killers[ply * 2] = bestId; }
          history[(m.piece + 6) * 64 + m.to] += depth * depth;
        }
        break;
      }
    }
    if (!count) return check ? ply - MATE : 0;
    if (Math.abs(best) < NEAR) { // mate scores depend on distance, so they are not stored
      ttKey[slot] = g.h2; ttScore[slot] = best; ttMove[slot] = bestId; ttInfo[slot] = Math.min(depth, 100);
      ttFlag[slot] = best >= beta ? 2 : best > first ? 1 : 3;
    }
    return best;
  }

  // Returns {move, score, depth, scored:[{move, score}]}; score is for the side to move.
  // With `all`, every root move gets an exact score (slower).
  function search(game, { depth = 3, ms = 800, all = false } = {}) {
    const g = new Game(game.fen());
    const seen = game.keys || [];
    let list = order(g.moves(), 0, 0).map((move) => ({ move, score: 0 })), reached = 0;
    if (!list.length) return { move: null, score: g.inCheck() ? -MATE : 0, depth: 0, scored: [] };
    deadline = Date.now() + ms; nodes = 0;
    history.fill(0); killers.fill(0); ttFlag.fill(0);
    const repeats = new Set(list.filter(({ move }) => { g.make(move); const k = g.key(); g.undo(); return seen.filter((x) => x === k).length >= 2; }).map((x) => x.move));
    for (let d = 1; d <= depth; d++) {
      const round = [];
      let alpha = -Infinity;
      try {
        for (const { move } of list) {
          path.length = 0; path.push(g.h1);
          g.make(move); path.push(g.h1);
          const s = repeats.has(move) ? 0 : -negamax(g, d - 1, -Infinity, all ? Infinity : -alpha, 1, true);
          g.undo();
          round.push({ move, score: s });
          if (s > alpha) alpha = s;
        }
      } catch (e) {
        if (e !== TIMEOUT) throw e;
        // The best move is always searched first, so a partial round is still useful.
        if (round.length && !all) { const top = round.reduce((a, x) => (x.score > a.score ? x : a)); list = [top, ...list.filter((x) => x.move !== top.move)]; }
        break;
      }
      list = round.sort((a, b) => b.score - a.score);
      reached = d;
      if (Math.abs(list[0].score) > NEAR) break;
    }
    return { move: list[0].move, score: list[0].score, depth: reached, scored: list };
  }

  // ---------- Bots ----------
  // slip: chance of a completely random move. noise: how badly it misjudges positions.
  const BOTS = [
    { id: 'pip', name: 'Pip', about: 'Just learned the rules', depth: 1, ms: 300, slip: .55, noise: 260 },
    { id: 'juno', name: 'Juno', about: 'Grabs pieces, forgets its own', depth: 1, ms: 300, slip: .32, noise: 180 },
    { id: 'milo', name: 'Milo', about: 'Plays for fun, slips often', depth: 1, ms: 300, slip: .17, noise: 120 },
    { id: 'tess', name: 'Tess', about: 'Sees simple threats', depth: 2, ms: 500, slip: .09, noise: 90 },
    { id: 'otto', name: 'Otto', about: 'Steady, now and then careless', depth: 2, ms: 600, slip: .03, noise: 60 },
    { id: 'nadia', name: 'Nadia', about: 'Knows her openings', depth: 3, ms: 900, slip: 0, noise: 45, book: true },
    { id: 'ravi', name: 'Ravi', about: 'Spots most tactics', depth: 4, ms: 1200, slip: 0, noise: 20, book: true },
    { id: 'greta', name: 'Greta', about: 'Punishes loose pieces', depth: 5, ms: 900, slip: 0, noise: 0, book: true },
    { id: 'victor', name: 'Victor', about: 'Thinks several moves ahead', depth: 7, ms: 1600, slip: 0, noise: 0, book: true },
    { id: 'magna', name: 'Magna', about: "The best of this app's own engine", depth: 30, ms: 3500, slip: 0, noise: 0, book: true },
    // These are Stockfish. elo limits its strength (0 = no limit); think is its time per move in ms.
    { id: 'atlas', name: 'Atlas', about: 'Stockfish, held back a lot', elo: 2250, think: 800, depth: 30, ms: 3500, slip: 0, noise: 0, book: true },
    { id: 'vera', name: 'Vera', about: 'Stockfish, held back', elo: 2500, think: 900, depth: 30, ms: 3500, slip: 0, noise: 0, book: true },
    { id: 'orion', name: 'Orion', about: 'Stockfish, held back a little', elo: 2800, think: 1000, depth: 30, ms: 3500, slip: 0, noise: 0, book: true },
    { id: 'stockfish', name: 'Stockfish', about: 'Full strength. Good luck', elo: 0, think: 1200, depth: 30, ms: 3500, slip: 0, noise: 0, book: true },
  ];
  const gauss = () => Math.random() + Math.random() + Math.random() + Math.random() - 2;
  function choose(game, id) {
    const bot = BOTS.find((x) => x.id === id) || BOTS[0];
    const legal = game.moves();
    if (Math.random() < bot.slip) return legal[Math.floor(Math.random() * legal.length)];
    const { move, scored } = search(game, { depth: bot.depth, ms: bot.ms, all: bot.noise > 0 });
    if (!bot.noise) return move;
    return scored.map((x) => ({ move: x.move, score: x.score + gauss() * bot.noise * 1.7 })).sort((a, b) => b.score - a.score)[0].move;
  }

  // ---------- Exact mate solver (puzzles) ----------
  // Can the side to move force mate within n of its own moves?
  function matesIn(g, n) {
    for (const m of g.moves()) {
      g.make(m);
      const ok = keepsMate(g, n - 1);
      g.undo();
      if (ok) return true;
    }
    return false;
  }
  // Defender to move: is it already mate, or is every defence met by mate within n?
  function keepsMate(g, n) {
    if (n <= 0 && !g.inCheck()) return false;
    const replies = g.moves();
    if (!replies.length) return g.inCheck();
    if (n <= 0) return false;
    return replies.every((r) => {
      g.make(r);
      const ok = matesIn(g, n);
      g.undo();
      return ok;
    });
  }

  Object.assign(root.Chess, { VALUE, MATE, NEAR, BOTS, evaluate, search, choose, matesIn, keepsMate });

  // Inside a worker: answer requests from the page.
  if (root.importScripts && !root.manual) {
    root.onmessage = ({ data }) => {
      const g = new Game(data.fen);
      if (data.keys) g.keys = data.keys;
      if (data.job === 'choose') root.postMessage({ id: data.id, move: uci(choose(g, data.bot)) });
      else {
        const r = search(g, data.opts);
        root.postMessage({ id: data.id, score: r.score, move: r.move && uci(r.move), depth: r.depth });
      }
    };
  }
}
chessAi(window);

// Page side: Chess.ask() runs a job in the background and resolves to {move, score}.
(function () {
  'use strict';
  let worker = null, next = 1;
  const waiting = new Map();
  Chess.workerSource = `(${chessRules})(self);(${chessAi})(self);`;
  const direct = (d) => {
    const g = new Chess.Game(d.fen);
    if (d.keys) g.keys = d.keys;
    if (d.job === 'choose') return { move: Chess.uci(Chess.choose(g, d.bot)) };
    const r = Chess.search(g, d.opts);
    return { score: r.score, move: r.move && Chess.uci(r.move), depth: r.depth };
  };
  // If the browser refuses workers, the same code simply runs on the page.
  const giveUp = () => { worker = null; for (const { data, resolve } of waiting.values()) resolve(direct(data)); waiting.clear(); };
  try {
    worker = new Worker(URL.createObjectURL(new Blob([Chess.workerSource], { type: 'text/javascript' })));
    worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); if (w) w.resolve(data); };
    worker.onerror = giveUp;
  } catch { worker = null; }

  Chess.ask = (job, game, extra) => {
    const data = Object.assign({ id: next++, job, fen: game.fen(), keys: game.keys.slice() }, extra);
    if (!worker) return new Promise((r) => setTimeout(() => r(direct(data)), 20));
    return new Promise((resolve) => { waiting.set(data.id, { data, resolve }); worker.postMessage(data); });
  };
})();
