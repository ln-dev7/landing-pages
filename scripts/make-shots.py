#!/usr/bin/env python3
"""
Cuts the page out of each showcase cover, for the collection site.

The covers in www/showcase/ show a landing page inside a browser frame on a soft backdrop:
that is what the README and social previews use. The site shows the page alone, so this script
crops it out and saves a lighter picture in www/showcase/shots/<slug>.jpg (1200 x 675).

    python3 scripts/make-shots.py            every page
    python3 scripts/make-shots.py tock lapse only these

Run it after adding or replacing a cover, then run `node scripts/build-site.mjs`.
Needs Pillow (`pip install pillow`).
"""
import re
import sys
from pathlib import Path

from PIL import Image

WWW = Path(__file__).resolve().parent.parent / "www"

# Where the page sits inside a cover: left, top, right, bottom.
FRAME_1920 = (160, 112, 1760, 1012)  # covers made since Keel: 1920 x 1080, page at 1600 x 900
FRAME_1600 = (131, 84, 1469, 837)  # the first covers: 1600 x 900
OTHER = {
    "veillee": (129, 90, 1471, 845),
    "tempo": (129, 90, 1471, 845),
    "tessera": (177, 79, 1422, 779),
    "oddpress": (177, 79, 1422, 779),
    "ficelle": (132, 84, 1470, 837),
    "ecrin": (131, 85, 1469, 838),
}

source = (WWW / "projects.js").read_text()
pages = re.findall(r'slug: "([^"]+)"(?:(?!slug: ).)*?image: "([^"?]+)|image: "([^"?]+)"(?:(?!image: ).)*?slug: "([^"]+)"', source, flags=re.S)
covers = {(a or d): (b or c) for a, b, c, d in pages}
wanted = sys.argv[1:] or sorted(covers)
out = WWW / "showcase" / "shots"
out.mkdir(exist_ok=True)
for slug in wanted:
    cover = Image.open(WWW / covers[slug]).convert("RGB")
    if slug in OTHER:
        box = OTHER[slug]
    elif cover.size == (1920, 1080):
        box = FRAME_1920
    elif cover.size == (1600, 900):
        box = FRAME_1600
    else:
        sys.exit(f"{slug}: unknown cover size {cover.size}, add its frame to OTHER")
    cover.crop(box).resize((1200, 675), Image.LANCZOS).save(out / f"{slug}.jpg", quality=82, optimize=True, progressive=True)
    print(f"{slug}: {covers[slug]} {box}")
