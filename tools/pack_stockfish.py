"""Packs the two official Stockfish files, unchanged, into stockfish/packed.js.

Browsers will not load a .wasm file next to a page opened by double-click, but they
will load a script. Run this again after replacing the files in stockfish/.
"""
import base64
from pathlib import Path

DIR = Path(__file__).resolve().parent.parent / "stockfish"
NAME = "stockfish-19-lite-single"


def b64(suffix):
    return base64.b64encode((DIR / (NAME + suffix)).read_bytes()).decode("ascii")


(DIR / "packed.js").write_text(
    "/* Stockfish.js 19.0.2, (c) 2026 Chess.com, LLC, based on Stockfish by the Stockfish developers.\n"
    " * License: GPLv3, see COPYING.txt. Source: https://github.com/nmrugg/stockfish.js/tree/v19.0.2\n"
    " * Unmodified release files, base64-encoded by tools/pack_stockfish.py. */\n"
    f'window.STOCKFISH_FILES = {{ js: "{b64(".js")}", wasm: "{b64(".wasm")}" }};\n',
    encoding="ascii",
)
print("packed.js written:", (DIR / "packed.js").stat().st_size, "bytes")
