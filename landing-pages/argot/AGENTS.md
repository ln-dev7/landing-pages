# Argot

Standalone Next.js concept for a fictional localization agent. Keep the art direction: warm white page, ink for text and buttons, one colour per language (chips, dots, the pastel spectrum behind the product window and in the footer), Host Grotesk with tight tracking over Sometype Mono, a left-aligned two-line headline whose last word changes language, and a grid of letters from many scripts behind the hero. The page loads in stages (header, headline words, letter grid, product window, typed translations) and the footer does the same when it enters the viewport, with a wordmark that runs through other scripts before it settles. Animate numbers with NumberFlow and micro-interactions with Motion; keep them subtle and respect reduced motion. Translations are written by hand: check any new one with a native reference before adding it. Everything is invented; never imply a real account, repository or sync. Run typecheck and a production build, and verify desktop/mobile layouts plus the load-in, string selection, tone control, adding languages, the pull request button, the button-fit demo, the plural stepper, the language marquee, pricing toggle, FAQ, mobile menu, footer load-in and reduced motion in the browser.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
