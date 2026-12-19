"""Makes new puzzles, or new opening lines (open tools/make_openings.html instead).

Run:  py tools/make_puzzles.py     then open http://127.0.0.1:8124/tools/make_puzzles.html
The page plays quick games, keeps positions with exactly one winning move, and this
script saves them to puzzles.js. Only this computer can reach it.
"""
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
OUT = APP / "puzzles.js"
LINES = APP / "opening-lines.js"


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        # Only the generator page itself may save, and only to this one file.
        if self.path not in ("/save", "/save-openings") or self.headers.get("Origin") != "http://127.0.0.1:8124":
            return self.send_error(403)
        rows = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.path == "/save-openings":
            text = ",\n".join(
                json.dumps(k) + ": [\n" + ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in v) + "\n]"
                for k, v in sorted(rows.items())
            )
            # Write a copy first, so a full disk cannot damage the old file.
            part = LINES.with_suffix(".part")
            part.write_text(
                "// Made by tools/make_openings.html with Stockfish. Each row: [name, idea, moves, variation]\n"
                "window.OPENING_LINES = {\n" + text + "\n};\n",
                encoding="utf-8",
            )
            part.replace(LINES)
            self.send_response(204)
            return self.end_headers()
        body = ",\n".join("  " + json.dumps(r, separators=(",", ":")) for r in rows)
        OUT.write_text(
            "// Made by tools/make_puzzles.html. Each row: [position, theme, rating, moves, mate in n (0 = wins material)]\n"
            "window.PUZZLE_ROWS = [\n" + body + "\n];\n",
            encoding="utf-8",
        )
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    print("Open http://127.0.0.1:8124/tools/make_puzzles.html")
    ThreadingHTTPServer(("127.0.0.1", 8124), partial(Handler, directory=str(APP))).serve_forever()
