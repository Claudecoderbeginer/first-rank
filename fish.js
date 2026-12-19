// Runs Stockfish in the background and answers Chess.ask() with it.
// Used for the coach, hints, the opening explorer and the top bots. If it cannot
// start, everything falls back to the app's own engine in ai.js.
(function () {
  'use strict';
  const { NEAR, MATE, BOTS } = Chess;
  const own = Chess.ask;
  let worker = null, onLine = null, starting = null, queue = Promise.resolve(), strength = null;
  Chess.fish = 'off'; // off, loading, ready, failed

  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('cannot load ' + src)); document.head.append(s); });
  // Sends commands and resolves with the first line that starts with `until`.
  const talk = (commands, until, each) => new Promise((resolve) => {
    onLine = (line) => { if (each) each(line); if (line.startsWith(until)) { onLine = null; resolve(line); } };
    commands.forEach((c) => worker.postMessage(c));
  });
  const within = (ms, p) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('Stockfish took too long')), ms); })]).finally(() => clearTimeout(t)); };

  function fail(e) {
    if (worker) worker.terminate();
    worker = null; Chess.fish = 'failed';
    console.warn('Stockfish is not available, using the built-in engine.', e);
  }
  function start() {
    if (starting) return starting;
    Chess.fish = 'loading';
    return (starting = (async () => {
      try {
        await script('stockfish/packed.js');
        const f = window.STOCKFISH_FILES;
        // Pages opened from disk may not fetch anything inside a worker, so the engine's
        // data travels with it and its one download request is answered from memory.
        const shim = `{const d=Uint8Array.from(atob("${f.wasm}"),(c)=>c.charCodeAt(0));self.fetch=async()=>new Response(d,{headers:{"Content-Type":"application/wasm"}});}\n`;
        const js = URL.createObjectURL(new Blob([shim, bytes(f.js)], { type: 'text/javascript' }));
        window.STOCKFISH_FILES = null;
        worker = new Worker(js);
        const broken = new Promise((_, no) => { worker.onerror = (e) => no(new Error(e.message || 'worker error')); });
        worker.onmessage = ({ data }) => { if (onLine && typeof data === 'string') onLine(data); };
        await within(20000, Promise.race([talk(['uci'], 'uciok'), broken]));
        await within(10000, talk(['setoption name Hash value 32', 'isready'], 'readyok'));
        Chess.fish = 'ready';
      } catch (e) { fail(e); }
    })());
  }

  // elo 0 means full strength.
  async function go(position, ms, elo) {
    const setup = [];
    if (strength !== elo) {
      setup.push(`setoption name UCI_LimitStrength value ${elo > 0}`);
      if (elo) setup.push(`setoption name UCI_Elo value ${elo}`);
      strength = elo;
    }
    let score = 0, depth = 0;
    const line = await within(ms + 8000, talk([...setup, position, `go movetime ${ms}`], 'bestmove', (l) => {
      const m = / depth (\d+) .*score (cp|mate) (-?\d+)/.exec(l);
      if (!m || /(lower|upper)bound/.test(l)) return;
      const n = Number(m[3]);
      depth = Number(m[1]);
      score = m[2] === 'cp' ? Math.max(-NEAR + 1, Math.min(NEAR - 1, n)) : n > 0 ? MATE - n * 2 : -MATE - n * 2;
    }));
    return { move: line.split(' ')[1], score, depth, engine: 'stockfish' };
  }

  Chess.ask = (job, game, extra) => {
    const bot = job === 'choose' && BOTS.find((b) => b.id === extra.bot);
    if (bot && bot.elo === undefined) return own(job, game, extra);
    // With the full move list Stockfish can also see repetitions.
    const position = game.ucis && game.ucis.length === game.log.length ? `position startpos moves ${game.ucis.join(' ')}` : `position fen ${game.fen()}`;
    const snapshot = new Chess.Game(game.fen());
    snapshot.keys = game.keys.slice();
    const run = async () => {
      await start();
      if (worker) {
        try { return await go(position, bot ? bot.think : extra.opts.ms, bot ? bot.elo : 0); } catch (e) { fail(e); }
      }
      return own(job, snapshot, extra);
    };
    // One search at a time.
    const result = queue.then(run);
    queue = result.catch(() => {});
    return result;
  };
  Chess.startFish = start;
})();
