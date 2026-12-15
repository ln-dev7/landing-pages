# Lapse

Standalone Next.js concept for a fictional payment recovery tool. Keep the art direction: graphite black page, lime as the single signal for recovered money, coral only for what failed, Mona Sans with tight tracking over Azeret Mono, a centred headline where “lost” is struck through and “recovered” replaces it, and a grid of small plus signs behind the hero, the flow canvas and the footer. The page loads in stages (header, headline words, strike, flow window, first test run) and the footer does the same when it enters the viewport, with a wordmark that fills up in lime. Animate numbers with NumberFlow and micro-interactions with Motion; keep them subtle and respect reduced motion. Everything is invented; never imply a real payment processor, bank or financial advice. Run typecheck and a production build, and verify desktop/mobile layouts plus the load-in, the test run, the retry setting, the text-message switch, step selection, decline reasons, email tone, calculator sliders, pricing, FAQ, mobile menu, footer load-in and reduced motion in the browser.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
