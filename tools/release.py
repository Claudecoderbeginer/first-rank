"""Run before putting a new version online:  py tools/release.py

Lists the app's files in sw.js and gives them a new version, so installed copies
know there is an update. Changes only sw.js and the ?v= numbers in index.html.
"""
import hashlib
import json
import re
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
index = (APP / "index.html").read_text(encoding="utf-8")
plain = re.sub(r"\?v=\w+", "", index)

files = re.findall(r'(?:src|href)="([\w./-]+\.(?:js|css|png|webmanifest))(?:\?v=\w+)?"', index)
files += [i["src"] for i in json.loads((APP / "manifest.webmanifest").read_text(encoding="utf-8"))["icons"]]
files += ["stockfish/packed.js", "stockfish/COPYING.txt", "LICENSE.txt", "privacy.html"]
files = list(dict.fromkeys(files))

digest = hashlib.sha256(plain.encode())
for f in files:
    digest.update(f.encode() + (APP / f).read_bytes())
sw = (APP / "sw.js").read_text(encoding="utf-8")
digest.update(re.sub(r"(?m)^const (VERSION|FILES) = .*$", "", sw).encode())
version = digest.hexdigest()[:10]

sw = re.sub(r"(?m)^const VERSION = .*$", f"const VERSION = '{version}';", sw)
sw = re.sub(r"(?m)^const FILES = .*$", lambda _: "const FILES = " + json.dumps(["./", "index.html", *files]) + ";", sw)
(APP / "sw.js").write_text(sw, encoding="utf-8", newline="\n")
index = re.sub(r'((?:src|href)="[\w./-]+\.(?:js|css))(?:\?v=\w+)?"', rf'\1?v={version}"', index)
(APP / "index.html").write_text(index, encoding="utf-8", newline="\n")
print(f"Version {version}, {len(files) + 2} files, {sum((APP / f).stat().st_size for f in files) / 1e6:.1f} MB")
