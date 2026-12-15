# Showcase media

The collection previews are real browser captures. Plumb and Redline were captured on November 5, 2026 from production builds of source commit `5b091c3` (Node 24.20.0, Next.js webpack). The collection integration from `25ae3ee` is preserved.

- Covers: `plumb.jpg`, `redline.jpg`, 1920 × 1080 JPEG, using the same rounded browser frame, public URL, shadow and neutral background as previous showcases.
- Local videos: `videos/plumb-showcase-1920x1080.mp4` and `videos/redline-showcase-1920x1080.mp4`, 29 seconds, 1920 × 1080, 30 fps, H.264, no audio. Four seconds at the hero, 24 seconds of continuous scrolling, one second at the footer.
- Preview/download locally through `videos/index.html`. Capture details and checksums are in `videos/manifest.json` and `videos/plumb-redline-verification.json`.

The existing repository ignore rules intentionally keep the videos directory local. Only the presentation images and this provenance note are versioned.

Both production builds and TypeScript compilation passed. Each video has 870 frames, reaches the footer, passes a full decode check, and contains no broken images or browser errors. Collection checks cover desktop/mobile, both new images, all 18 cards, the Editorial filter and the index/gallery toggle.

Kudo, Mesa, Keel, Folio, Hum, Wren, Murmur, Knot, Nightshift and Tally were captured on November 15, 2026 from their local production builds (Node 22, Next.js 16).

- Covers: `kudo.jpg`, `mesa.jpg`, `keel.jpg`, `folio.jpg`, `hum.jpg`, `wren.jpg`, `murmur.jpg`, `knot.jpg`, `nightshift.jpg`, `tally.jpg`, 1920 × 1080 JPEG. Each page is captured at 1600 × 900 after its intro animations, then placed in the same rounded browser frame, public URL, shadow and neutral background as the other showcases.
- Collection checks cover all 28 cards, the three filters (10 immersive, 9 editorial, 9 playful), the featured stack and a 390 px mobile view without horizontal overflow.

Vesper and Tenth were captured on November 25, 2026 from their local production builds (Node 22, Next.js 16).

- Covers: `vesper.jpg`, `tenth.jpg`, 1920 × 1080 JPEG, captured at 1600 × 900 after the intro animations and placed in the same browser frame as the other showcases.
- Collection checks cover all 30 cards, the three filters (11 immersive, 10 editorial, 9 playful), the featured stack and a 390 px mobile view without horizontal overflow.

Argot and Lapse were captured on December 15, 2026 from their local production builds (Node 22, Next.js 16).

- Covers: `argot.jpg`, `lapse.jpg`, 1920 × 1080 JPEG, captured at 1600 × 900 after the intro animations (Argot on the first word of its headline rotation, Lapse after its first test run) and placed in the same browser frame as the other showcases.
- Page checks cover desktop, tablet and a 390 px mobile view without horizontal overflow, every interactive demo, the mobile menu, the 404 page and reduced motion, with no browser errors.

Larder and Tock were captured on December 15, 2026 from their local production builds (Node 22, Next.js 16).

- Covers: `larder.jpg`, `tock.jpg`, 1920 × 1080 JPEG, captured at 1600 × 900 after the intro animations and placed in the same browser frame as the other showcases.
- Page checks cover desktop, tablet and a 390 px mobile view without horizontal overflow, every interactive demo, both header-free navigations (Larder's sidebar, command menu and tab bar; Tock's dial by scroll, click and keyboard), the 404 page and reduced motion, with no browser errors.
- Collection checks cover all 34 cards and the three filters (14 editorial, 9 playful, 11 immersive).

Tock and Lapse were redesigned on December 15, 2026 (more colour, larger type, more motion; Tock's dial scale redrawn) and captured again the same day from their local production builds.

- Covers: `tock.jpg`, `lapse.jpg`, 1920 × 1080 JPEG, captured at 1600 × 900 after the intro animations (Lapse after its first test run) and placed in the same browser frame as the other showcases.
- Page checks cover desktop, tablet and a 390 px mobile view without horizontal overflow, every interactive demo, Tock's dial (scroll, click, keyboard, labels on their marks), Lapse's mobile menu, the 404 page and reduced motion, with no browser errors.
- The collection order changed the same day; checks cover all 34 cards in the new order, the three filters and the featured stack.

Lapse lost its header bar later that day (a floating island with the sections on a line that fills up) and `lapse.jpg` was captured again the same way.

Covers are cached by browsers for a week (`vercel.json`). When a cover is replaced under the same file name, add or raise `?v=` on its `image` in `projects.js`, as done for `tock.jpg?v=2` and `lapse.jpg?v=2`, so returning visitors get the new one.

The collection site was redesigned on December 15, 2026: one neutral frame in Geist around the pages, light and dark, a page for each landing page with a live preview, and all pages written from `projects.js` by `scripts/build-site.mjs`.

- `shots/<slug>.jpg`, 1200 × 675 JPEG: the page alone, cut out of its cover by `scripts/make-shots.py` (the frame of each cover generation is recorded in that script). The site shows these; the covers stay for the README and social previews. A shot's address carries a hash of its content, so a replaced picture is fetched again without a manual `?v=`.
- `../media/og-image.jpg`, the favicon and the app icons were redrawn for the new look (asterisk mark, headline and three shots).
- Site checks cover the home page, the collection (34 cards, three style filters, the theme filter, search, the empty state, links that carry a filter), four landing pages (pager, live preview in a frame at desktop and phone size), the community page and the 404, at 1440, 1024, 768, 390 and 360 px without horizontal overflow, in light and dark, with reduced motion, and every internal link and picture address (828 references) answering.

