# Larder

Standalone Next.js concept for a fictional stock tool for independent shops. Keep the art direction: a mint-to-butter-to-peach page with a barcode fading in at the top and bottom, a translucent shell with a double edge, white panels, deep green ink, leaf green for healthy stock, tomato only for what runs low, butter for highlights, Rethink Sans over Chivo Mono. There is no header and there must not be one: the page is laid out like the product, the sidebar is the navigation (scroll spy, shelf filters, call to action in its bottom card), the search field opens the command menu, and on a phone the sidebar becomes a bottom tab bar. The headline sits in the title bar of the overview panel. Animate numbers with NumberFlow and micro-interactions with Motion; keep them subtle and respect reduced motion. Everything is invented; never imply a real shop, supplier or till integration. Run typecheck and a production build, and verify desktop/tablet/mobile layouts plus the load-in, the sidebar scroll spy, the command menu (⌘K, arrows, Enter), sending and undoing the order, the busy weekend switch, chart hover, shelf filters, pricing, FAQ, the tab bar and reduced motion in the browser.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
