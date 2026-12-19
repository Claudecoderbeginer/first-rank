# First Rank: learn chess

Lessons, an opening trainer, rated puzzles, and 14 bots with a coach. Plain HTML, CSS and JavaScript: no install, no build step, no accounts.

**Open it:** double-click `index.html`, or put the folder online and install it as an app (below).

## What is in it

- **Lessons:** step-by-step lessons from "how the rook moves" to tactics, strategy and endgames.
- **Openings:** 54 openings, 2,883 lines, grouped by variation with a search box. Learn a line with explanations, play it from memory, test yourself on random positions, drill at random, and review lines on a schedule (1, 3, 7, 16, 35, 90 days). You can add your own lines by pasting moves.
- **Puzzles:** rated puzzles that follow your level, practice by theme, a list of the ones you missed, and Puzzle Rush.
- **Bots:** 14 bots. Levels 1 to 10 use the app's own engine, 11 to 14 use Stockfish 19. The coach comments on each move and the game ends with a review of your mistakes.

Progress is saved in the browser you use, on that device only.

## Files

| File | What it holds |
| --- | --- |
| `content.js` | Lessons and the first hand-made puzzles |
| `openings.js`, `courses.js` | Hand-written opening lines, and the starting moves of the generated ones |
| `opening-lines.js` | Opening lines made with Stockfish (do not edit by hand) |
| `puzzles.js` | Generated puzzles (do not edit by hand) |
| `engine.js`, `ai.js` | Chess rules; the computer opponent and the bots' settings |
| `fish.js`, `stockfish/` | Connects Stockfish; the official files and their licence |
| `app.js`, `train.js`, `puzzle.js`, `play.js`, `board.js` | The screens and the board |
| `tests.html` | Open it after any change: it checks every lesson, line and puzzle |

**Make more puzzles:** run `py tools/make_puzzles.py`, open the address it prints, leave it running, then press "Save now". Each run replaces `puzzles.js`.

**Remake the opening lines:** with the same script running, open `tools/make_openings.html` (about 12 minutes), then `tools/repair_openings.html`, then `tools/check_openings.html`. Add `?fresh` to the first address to start over.

## The installable app

The same files are both the website and the app. Online, over https, people can install it on phones and computers. It keeps a copy on the device, so it opens without internet. Offline, games can be started with 3 bots (`OFFLINE` in `play.js`).

**Before putting any change online**, run `py tools/release.py`. Without it, installed copies never see the change.

| File | What it holds |
| --- | --- |
| `manifest.webmanifest`, `icons/` | The app's name, colours and icons |
| `sw.js` | Offline copy. Its version and file list come from `tools/release.py` |
| `install.js` | Install button and the About screen. Set `SOURCE` there if the site is not on GitHub Pages |
| `privacy.html` | Privacy page, which app stores ask for |
| `LICENSE.txt` | GNU GPL v3, the licence of this app |

## Stockfish and its licence

The coach, hints, opening explorer and bots 11 to 14 use Stockfish.js 19.0.2 (the small, single-threaded build) from https://github.com/nmrugg/stockfish.js. The files are unmodified; `stockfish/packed.js` holds the same two files in a form that also works by double-click. If it cannot start, the app uses its own engine.

Stockfish is under the GNU GPL v3 (`stockfish/COPYING.txt`). Using it yourself is free. If you share, publish or sell the app, you must follow the GPL: keep the licence and credit, and give people access to the source code. Whether that covers your whole app depends on how it is combined and shared, so get advice before selling it as closed source.

## Good to know

- Puzzle ratings and bot levels are this app's own scale. They are not chess.com or FIDE ratings.
- The lines are main lines and common sidelines, not every possible variation.

## Putting it online, following the video's stack

| Tool from the video | Needed? |
| --- | --- |
| GitHub + Vercel | Next step. Upload this folder to GitHub, then import it in Vercel with no build command. |
| Cloudflare domain | Optional, when you want your own address |
| PostHog | Once real people use it, to see where they stop |
| Supabase + Clerk | When you want progress to follow people across devices |
| Stripe | When there is something to sell |
| OpenAI / Anthropic API | Optional, for longer explanations. Needs a small server so the key stays secret. |
| Resend, Pinecone | Not needed today |

Check each service's current prices and limits before signing up.
