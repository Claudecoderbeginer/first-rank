// Chess rules. No dependencies. The computer opponent lives in ai.js.
// Squares are 0..63 with a8 = 0 and h1 = 63. White pieces are positive, black negative.
// Written as a named function so ai.js can also run it in a background worker.
function chessRules(root) {
  'use strict';

  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const LETTERS = ' pnbrqk';
  const NAMES = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const ORTHO = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const ALL = DIAG.concat(ORTHO);
  const JUMPS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

  const sq = (name) => (8 - Number(name[1])) * 8 + (name.charCodeAt(0) - 97);
  const sqName = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 3));

  // Pre-computed steps: for each square, a list of target squares / rays.
  const single = (dirs) => Array.from({ length: 64 }, (_, i) =>
    dirs.map(([dr, dc]) => [(i >> 3) + dr, (i & 7) + dc])
      .filter(([r, c]) => r >= 0 && r < 8 && c >= 0 && c < 8)
      .map(([r, c]) => r * 8 + c));
  const rays = (dirs) => Array.from({ length: 64 }, (_, i) =>
    dirs.map(([dr, dc]) => {
      const out = [];
      for (let r = (i >> 3) + dr, c = (i & 7) + dc; r >= 0 && r < 8 && c >= 0 && c < 8; r += dr, c += dc) out.push(r * 8 + c);
      return out;
    }).filter((ray) => ray.length));
  const KNIGHT = single(JUMPS), KING = single(ALL);
  const RAY_D = rays(DIAG), RAY_O = rays(ORTHO), RAY_A = rays(ALL);

  // Castling rights bits: K=1 Q=2 k=4 q=8. Moving from/to these squares removes rights.
  const RIGHTS = new Array(64).fill(15);
  RIGHTS[60] = 12; RIGHTS[63] = 14; RIGHTS[56] = 13;
  RIGHTS[4] = 3; RIGHTS[7] = 11; RIGHTS[0] = 7;

  // Random numbers that give every position a fingerprint (used by the search).
  let seed = 20240607;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
  const Z1 = Int32Array.from({ length: 13 * 64 + 16 + 65 + 1 }, rnd), Z2 = Int32Array.from(Z1, rnd);
  const ZC = 13 * 64, ZE = ZC + 16 + 1, ZT = ZE + 64;

  class Game {
    constructor(fen) { this.load(fen || START); }

    load(fen) {
      const [rows, turn, castle, ep, half, full] = fen.split(/\s+/);
      this.board = [];
      for (const ch of rows.replace(/\//g, '')) {
        if (ch >= '1' && ch <= '8') for (let i = 0; i < Number(ch); i++) this.board.push(0);
        else this.board.push(LETTERS.indexOf(ch.toLowerCase()) * (ch === ch.toLowerCase() ? -1 : 1));
      }
      this.turn = turn === 'b' ? -1 : 1;
      this.castle = 0;
      for (const ch of castle || '-') this.castle |= { K: 1, Q: 2, k: 4, q: 8 }[ch] || 0;
      this.ep = ep && ep !== '-' ? sq(ep) : -1;
      this.half = Number(half) || 0;
      this.full = Number(full) || 1;
      this.stack = [];
      this.keys = [this.key()];
      this.log = [];
      this.h1 = this.h2 = 0;
      for (let i = 0; i < 64; i++) if (this.board[i]) this.flipHash((this.board[i] + 6) * 64 + i);
      this.flipHash(ZC + this.castle);
      this.flipHash(ZE + this.ep);
      if (this.turn < 0) this.flipHash(ZT);
    }

    flipHash(i) { this.h1 ^= Z1[i]; this.h2 ^= Z2[i]; }

    // Pass the turn (only the search uses this).
    makeNull() {
      this.stack.push([null, this.castle, this.ep, this.half, this.h1, this.h2]);
      this.flipHash(ZE + this.ep); this.ep = -1; this.flipHash(ZE - 1);
      this.flipHash(ZT); this.turn = -this.turn;
    }
    undoNull() {
      const s = this.stack.pop();
      this.ep = s[2]; this.half = s[3]; this.h1 = s[4]; this.h2 = s[5]; this.turn = -this.turn;
    }

    fen() {
      let out = '';
      for (let r = 0; r < 8; r++) {
        let gap = 0;
        for (let c = 0; c < 8; c++) {
          const p = this.board[r * 8 + c];
          if (!p) { gap++; continue; }
          if (gap) { out += gap; gap = 0; }
          const l = LETTERS[Math.abs(p)];
          out += p > 0 ? l.toUpperCase() : l;
        }
        if (gap) out += gap;
        if (r < 7) out += '/';
      }
      const cs = ['K', 'Q', 'k', 'q'].filter((_, i) => this.castle & (1 << i)).join('') || '-';
      return [out, this.turn > 0 ? 'w' : 'b', cs, this.ep < 0 ? '-' : sqName(this.ep), this.half, this.full].join(' ');
    }

    key() { return this.fen().split(' ').slice(0, 4).join(' '); }

    attacked(s, by) {
      const b = this.board;
      for (const t of KNIGHT[s]) if (b[t] === by * N) return true;
      for (const t of KING[s]) if (b[t] === by * K) return true;
      const r = (s >> 3) + by, c = s & 7; // a pawn of `by` attacks from one row behind
      if (r >= 0 && r < 8) {
        if (c > 0 && b[r * 8 + c - 1] === by * P) return true;
        if (c < 7 && b[r * 8 + c + 1] === by * P) return true;
      }
      for (const ray of RAY_D[s]) for (const t of ray) {
        if (b[t]) { if (b[t] === by * B || b[t] === by * Q) return true; break; }
      }
      for (const ray of RAY_O[s]) for (const t of ray) {
        if (b[t]) { if (b[t] === by * R || b[t] === by * Q) return true; break; }
      }
      return false;
    }

    // Lesson boards may have no king at all; then there is simply no check.
    inCheck(side = this.turn) {
      const k = this.board.indexOf(side * K);
      return k >= 0 && this.attacked(k, -side);
    }

    pseudo(capturesOnly) {
      const b = this.board, us = this.turn, out = [];
      const add = (from, to, extra) => {
        const m = { from, to, piece: b[from], captured: b[to], promo: 0, double: false, enPassant: false, castle: '', rank: 0 };
        if (extra) Object.assign(m, extra);
        out.push(m);
      };
      for (let s = 0; s < 64; s++) {
        const p = b[s] * us;
        if (p <= 0) continue;
        if (p === P) {
          const dir = -8 * us, row = s >> 3, col = s & 7;
          const last = us > 0 ? 1 : 6, home = us > 0 ? 6 : 1;
          const push = (to, extra) => {
            if (row === last) for (const pr of [Q, R, B, N]) add(s, to, { promo: pr });
            else add(s, to, extra);
          };
          if (row === 0 || row === 7) continue;
          if (!b[s + dir] && (!capturesOnly || row === last)) {
            push(s + dir);
            if (row === home && !b[s + 2 * dir] && !capturesOnly) add(s, s + 2 * dir, { double: true });
          }
          for (const dc of [-1, 1]) {
            if (col + dc < 0 || col + dc > 7) continue;
            const to = s + dir + dc;
            if (b[to] * us < 0) push(to);
            else if (to === this.ep && !b[to] && b[to - dir] === -us * P) add(s, to, { enPassant: true, captured: -us * P });
          }
        } else if (p === N || p === K) {
          for (const t of (p === N ? KNIGHT : KING)[s]) {
            if (b[t] * us < 0 || (!b[t] && !capturesOnly)) add(s, t);
          }
          if (p === K && !capturesOnly) {
            const home = us > 0 ? 60 : 4, short = us > 0 ? 1 : 4, long = us > 0 ? 2 : 8;
            if (s === home && this.castle & (short | long) && !this.attacked(s, -us)) {
              if (this.castle & short && b[s + 3] === us * R && !b[s + 1] && !b[s + 2] && !this.attacked(s + 1, -us)) add(s, s + 2, { castle: 'K' });
              if (this.castle & long && b[s - 4] === us * R && !b[s - 1] && !b[s - 2] && !b[s - 3] && !this.attacked(s - 1, -us)) add(s, s - 2, { castle: 'Q' });
            }
          }
        } else {
          for (const ray of (p === B ? RAY_D : p === R ? RAY_O : RAY_A)[s]) for (const t of ray) {
            if (!b[t]) { if (!capturesOnly) add(s, t); continue; }
            if (b[t] * us < 0) add(s, t);
            break;
          }
        }
      }
      return out;
    }

    moves(from) {
      const us = this.turn;
      return this.pseudo(false).filter((m) => {
        if (from !== undefined && m.from !== from) return false;
        this.make(m);
        const ok = !this.inCheck(us);
        this.undo();
        return ok;
      });
    }

    // Raw make/undo used by the search. play() is the one that records history.
    make(m) {
      const b = this.board, us = this.turn;
      this.stack.push([m, this.castle, this.ep, this.half, this.h1, this.h2]);
      this.flipHash((m.piece + 6) * 64 + m.from);
      if (m.captured && !m.enPassant) this.flipHash((m.captured + 6) * 64 + m.to);
      this.flipHash(((m.promo ? us * m.promo : m.piece) + 6) * 64 + m.to);
      if (m.enPassant) this.flipHash((6 - us) * 64 + m.to + 8 * us);
      if (m.castle) { const a = m.castle === 'K' ? m.to + 1 : m.to - 2, z = m.castle === 'K' ? m.to - 1 : m.to + 1; this.flipHash((us * R + 6) * 64 + a); this.flipHash((us * R + 6) * 64 + z); }
      this.flipHash(ZC + this.castle); this.flipHash(ZE + this.ep);
      b[m.from] = 0;
      b[m.to] = m.promo ? us * m.promo : m.piece;
      if (m.enPassant) b[m.to + 8 * us] = 0;
      if (m.castle === 'K') { b[m.to + 1] = 0; b[m.to - 1] = us * R; }
      if (m.castle === 'Q') { b[m.to - 2] = 0; b[m.to + 1] = us * R; }
      this.castle &= RIGHTS[m.from] & RIGHTS[m.to];
      this.ep = m.double ? (m.from + m.to) >> 1 : -1;
      this.half = m.captured || Math.abs(m.piece) === P ? 0 : this.half + 1;
      if (us < 0) this.full++;
      this.turn = -us;
      this.flipHash(ZC + this.castle); this.flipHash(ZE + this.ep); this.flipHash(ZT);
    }

    undo() {
      const [m, castle, ep, half, h1, h2] = this.stack.pop();
      const b = this.board, us = -this.turn;
      this.turn = us;
      if (us < 0) this.full--;
      this.castle = castle; this.ep = ep; this.half = half; this.h1 = h1; this.h2 = h2;
      b[m.from] = m.piece;
      b[m.to] = m.enPassant ? 0 : m.captured;
      if (m.enPassant) b[m.to + 8 * us] = -us * P;
      if (m.castle === 'K') { b[m.to + 1] = us * R; b[m.to - 1] = 0; }
      if (m.castle === 'Q') { b[m.to - 2] = us * R; b[m.to + 1] = 0; }
    }

    find(uci) {
      const promo = uci[4] ? LETTERS.indexOf(uci[4]) : 0;
      return this.moves(sq(uci.slice(0, 2))).find((m) => m.to === sq(uci.slice(2, 4)) && (!promo || m.promo === promo)) || null;
    }

    // Reads a written move such as "Nf3", "exd5", "O-O" or "e8=Q".
    fromSan(text) {
      const s = text.replace(/[+#!?]/g, '').replace(/0/g, 'O');
      if (s === 'O-O' || s === 'O-O-O') return this.moves().find((m) => m.castle === (s === 'O-O' ? 'K' : 'Q')) || null;
      const x = /^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=([NBRQ]))?$/.exec(s);
      if (!x) return null;
      const type = x[1] ? LETTERS.indexOf(x[1].toLowerCase()) : P, to = sq(x[4]);
      const found = this.moves().filter((m) => m.to === to && Math.abs(m.piece) === type
        && (!x[2] || sqName(m.from)[0] === x[2]) && (!x[3] || sqName(m.from)[1] === x[3])
        && (m.promo ? LETTERS[m.promo] === (x[5] || 'Q').toLowerCase() : !x[5]));
      return found.length === 1 ? found[0] : null;
    }

    play(m) {
      if (typeof m === 'string') m = this.find(m);
      if (!m) return null;
      const san = this.san(m);
      this.make(m);
      this.keys.push(this.key());
      this.log.push(san);
      return m;
    }

    takeBack() {
      if (!this.log.length) return false;
      this.undo(); this.keys.pop(); this.log.pop();
      return true;
    }

    san(m) {
      const type = Math.abs(m.piece), to = sqName(m.to);
      let s;
      if (m.castle) s = m.castle === 'K' ? 'O-O' : 'O-O-O';
      else if (type === P) {
        s = (m.captured ? sqName(m.from)[0] + 'x' : '') + to + (m.promo ? '=' + LETTERS[m.promo].toUpperCase() : '');
      } else {
        const rivals = this.moves().filter((o) => o.piece === m.piece && o.to === m.to && o.from !== m.from);
        let extra = '';
        if (rivals.length) {
          const f = sqName(m.from);
          if (!rivals.some((o) => (o.from & 7) === (m.from & 7))) extra = f[0];
          else if (!rivals.some((o) => (o.from >> 3) === (m.from >> 3))) extra = f[1];
          else extra = f;
        }
        s = LETTERS[type].toUpperCase() + extra + (m.captured ? 'x' : '') + to;
      }
      this.make(m);
      if (this.inCheck()) s += this.moves().length ? '+' : '#';
      this.undo();
      return s;
    }

    status() {
      if (!this.moves().length) return this.inCheck() ? 'checkmate' : 'stalemate';
      if (this.half >= 100) return 'fifty';
      const now = this.keys[this.keys.length - 1];
      if (this.keys.filter((k) => k === now).length >= 3) return 'repetition';
      const left = this.board.filter((p) => p && Math.abs(p) !== K).map(Math.abs);
      if (!left.length || (left.length === 1 && (left[0] === N || left[0] === B))) return 'material';
      return 'playing';
    }
  }

  const uci = (m) => sqName(m.from) + sqName(m.to) + (m.promo ? LETTERS[m.promo] : '');

  function perft(g, depth) {
    if (!depth) return 1;
    let total = 0;
    for (const m of g.moves()) { g.make(m); total += perft(g, depth - 1); g.undo(); }
    return total;
  }

  root.Chess = { Game, START, NAMES, LETTERS, KNIGHT, KING, RAY_D, RAY_O, sq, sqName, uci, perft };
}
chessRules(window);