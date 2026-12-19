// The clickable / draggable board and the piece drawings.
(function () {
  'use strict';
  const { sqName, NAMES, LETTERS } = Chess;

  const BASE = '<rect x="11" y="35" width="23" height="5" rx="2"/>';
  const ART = {
    1: '<path d="M16 35c0-7 4-8 4.500-15h4c.5 7 4.500 8 4.500 15z"/><circle cx="22.500" cy="14.500" r="6"/>' + BASE,
    2: '<path d="M14 35c0-8 7-9 7.500-15-3 1-5 4.500-8 4.500-2.500 0-4.500-2-3.500-4.500 2-4.500 4-9 9-12l.8-4 4.200 3.800c9 2.200 11 11.200 10 27.200z"/><circle class="ln" cx="18.500" cy="14" r=".8"/>' + BASE,
    3: '<path d="M22.500 10c6 4 8.500 8 8.500 13 0 4-2.500 6-3.500 12h-10c-1-6-3.500-8-3.500-12 0-5 2.500-9 8.500-13z"/><circle cx="22.500" cy="8" r="2.800"/><path class="ln" d="M22.500 16v8M18.500 20h8"/>' + BASE,
    4: '<path d="M12 9h5v3.500h3V9h5v3.500h3V9h5v8l-3.500 3.500V31l3 4h-20l3-4V20.500L12 17z"/><path class="ln" d="M15.500 20.500h14"/>' + BASE,
    5: '<path d="M8.500 14l5 21h18l5-21-7.500 10-1.500-14-5 13-5-13L16 24z"/><circle cx="8.500" cy="12.500" r="2.400"/><circle cx="17.500" cy="8.500" r="2.400"/><circle cx="27.500" cy="8.500" r="2.400"/><circle cx="36.500" cy="12.500" r="2.400"/>' + BASE,
    6: '<path d="M22.500 3.500v9M18.800 7h7.400"/><path d="M22.500 12.500c3 0 4 2.500 4 5 4-3 10.500-1.500 10.500 4.500 0 5-4.500 7.500-5 13H13c-.5-5.500-5-8-5-13 0-6 6.500-7.500 10.500-4.500 0-2.500 1-5 4-5z"/><path class="ln" d="M22.500 17.500V30"/>' + BASE,
  };
  const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path fill="#f0b12d" stroke="#7a5200" stroke-width="1.200" stroke-linejoin="round" d="M12 2l3 6.600 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z"/></svg>';

  function piece(p) {
    return `<svg class="pc ${p > 0 ? 'w' : 'b'}" viewBox="0 0 45 45" aria-hidden="true">${ART[Math.abs(p)]}</svg>`;
  }

  function askPromotion(side) {
    const dlg = document.getElementById('promo'), row = dlg.querySelector('.promo-row');
    return new Promise((resolve) => {
      row.innerHTML = '';
      for (const t of [5, 4, 3, 2]) {
        const b = document.createElement('button');
        b.innerHTML = piece(side * t);
        b.setAttribute('aria-label', NAMES[t]);
        b.onclick = () => { resolve(LETTERS[t]); dlg.close(LETTERS[t]); };
        row.append(b);
      }
      dlg.returnValue = '';
      dlg.onclose = () => resolve(dlg.returnValue); // empty when dismissed with Escape
      dlg.showModal();
    });
  }

  class Board {
    // onMove(move) is called with a legal move picked by the player.
    constructor(host, { onMove }) {
      this.onMove = onMove;
      this.el = document.createElement('div');
      this.el.className = 'board';
      this.el.setAttribute('role', 'group');
      this.el.setAttribute('aria-label', 'Chess board');
      host.append(this.el);
      this.sel = -1;
      this.flip = false;
      this.s = { game: new Chess.Game(), movable: false };
      this.cells = Array.from({ length: 64 }, () => {
        const b = document.createElement('button');
        this.el.append(b);
        return b;
      });
      this.el.addEventListener('pointerdown', (e) => this.down(e));
      this.el.addEventListener('pointermove', (e) => this.move(e));
      this.el.addEventListener('pointerup', (e) => this.up(e));
      this.el.addEventListener('pointercancel', () => { this.held = null; this.draw(); });
      // Keyboard presses arrive as clicks with detail 0; the mouse is handled above.
      this.el.addEventListener('click', (e) => { if (e.detail === 0) this.pick(this.at(e.target)); });
    }

    at(node) { const c = node && node.closest && node.closest('.sq'); return c && this.el.contains(c) ? Number(c.dataset.i) : -1; }

    // state: {game, movable, last:[from,to], marks, stars, hint}
    set(state) { Object.assign(this.s, { last: null, marks: [], stars: [], hint: [] }, state); this.sel = -1; this.held = null; this.draw(); }

    draw() {
      const { game, last, marks = [], stars = [], hint = [], movable } = this.s;
      const targets = this.sel >= 0 ? game.moves(this.sel).map((m) => m.to) : [];
      const king = game.inCheck() ? game.board.indexOf(game.turn * 6) : -1;
      this.cells.forEach((cell, n) => {
        const i = this.flip ? 63 - n : n, name = sqName(i), p = game.board[i];
        const row = n >> 3, col = n & 7;
        const cls = ['sq'];
        if (((i >> 3) + (i & 7)) & 1) cls.push('dark');
        if (last && last.includes(i)) cls.push('last');
        if (marks.includes(name)) cls.push('mark');
        if (hint.includes(name)) cls.push('hint');
        if (i === king) cls.push('check');
        if (i === this.sel) cls.push('sel');
        if (targets.includes(i)) cls.push('to', ...(p ? ['full'] : []));
        if (movable && p * game.turn > 0) cls.push('can');
        cell.className = cls.join(' ');
        cell.dataset.i = i;
        const star = stars.includes(name);
        cell.setAttribute('aria-label', name + (p ? `, ${p > 0 ? 'white' : 'black'} ${NAMES[Math.abs(p)]}` : '') + (star ? ', star' : '') + (targets.includes(i) ? ', possible move' : ''));
        cell.innerHTML = (col === 0 ? `<span class="co r">${name[1]}</span>` : '') + (row === 7 ? `<span class="co f">${name[0]}</span>` : '') + (star ? STAR : '') + (p ? piece(p) : '');
      });
    }

    async pick(i) {
      const { game, movable } = this.s;
      if (!movable || i < 0) return;
      if (this.sel >= 0 && i !== this.sel) {
        const found = game.moves(this.sel).filter((m) => m.to === i);
        if (found.length) {
          let m = found[0];
          if (found.length > 1) {
            const letter = await askPromotion(game.turn);
            m = found.find((x) => LETTERS[x.promo] === letter);
          }
          this.sel = -1;
          if (m) this.onMove(m); else this.draw();
          return;
        }
      }
      this.sel = game.board[i] * game.turn > 0 ? i : -1;
      this.draw();
    }

    down(e) {
      if (e.button || !this.s.movable) return;
      const i = this.at(e.target);
      if (i < 0) return;
      this.pick(i);
      if (this.sel === i) this.held = { i, x: e.clientX, y: e.clientY };
    }
    move(e) {
      if (!this.held) return;
      const dx = e.clientX - this.held.x, dy = e.clientY - this.held.y;
      if (!this.held.moving && Math.hypot(dx, dy) < 6) return;
      this.held.moving = true;
      const cell = this.cells.find((c) => Number(c.dataset.i) === this.held.i);
      cell.classList.add('drag');
      const art = cell.querySelector('.pc');
      if (art) art.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`;
    }
    up(e) {
      const held = this.held;
      this.held = null;
      if (!held || !held.moving) return;
      const to = this.at(document.elementFromPoint(e.clientX, e.clientY));
      if (to >= 0 && to !== held.i) this.pick(to); else this.draw();
    }
  }

  window.Board = Board;
  window.pieceArt = piece;
})();
