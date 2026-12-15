# Tock

Standalone Next.js concept for a fictional cron scheduler. Keep the art direction: near-black page, off-white ink and ticks, one vermilion red for the hand, lit ticks and accents, Wix Madefor Display with tight tracking over Commit Mono, a centred headline between the dial above and a ring of clock ticks below, and small tilted job cards around the headline on wide screens. There is no header and there must not be one: the navigation is the dial hanging from the top of the window, whose labels sit on the arc and which turns until the current section is under the red hand; the logo and the call to action float in the corners. Tick marks are the recurring motif (dial, 24-hour strip, quota and plan meters, footer). Animate numbers with NumberFlow and micro-interactions with Motion; keep them subtle and respect reduced motion. Anything that reads the clock renders after hydration so the server and the browser agree. Everything is invented; never imply a real service level or price. Run typecheck and a production build, and verify desktop/tablet/mobile layouts plus the load-in, the dial (scroll, click, keyboard focus), schedule presets, the countdown, the bill slider, the run log and its retry switch, the clock-change control, pricing, FAQ, the footer wordmark and reduced motion in the browser.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
