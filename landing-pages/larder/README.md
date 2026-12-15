# Larder

A fictional stock tool for independent shops. It learns how every product sells, warns before a shelf runs empty and sends the order to the supplier.

## Run

```sh
pnpm install
pnpm dev --port 3210
```

Next.js · React · Tailwind CSS · fully customized shadcn/ui (Base UI). The sidebar, command menu, week switch, shelf filters, order buttons, FAQ and the tab bar work with the keyboard. Motion respects reduced-motion preferences. Fonts are local.

## No header

The page is laid out like the product it presents. There is no header: the navigation is the sidebar of the dashboard, with the section you are reading highlighted as you scroll, the shelves as filters, and the call to action in the card at the bottom. The search field opens a command menu (⌘K or Ctrl K) that jumps to any section and runs the demo actions. On a phone the sidebar becomes a tab bar at the bottom of the screen.

## Interactive demo

The first panel is a working overview. Send the suggested order and the low-stock count, the table, the order week and the sidebar badges follow; undo it and they come back. Switch to a busy weekend and every product sells half as fast again: a fourth product joins the order and the quantities grow. Move over the chart to read each week, and filter the stock table by shelf from the sidebar, the table or the command menu.

The shop, the suppliers, the figures and the prices are invented. Nothing is saved and nothing leaves the page.

## Credits

Rethink Sans and Chivo Mono: SIL Open Font License, included alongside the font files. Icons: Lucide (ISC). Animated numbers: [NumberFlow](https://number-flow.barvian.me) (MIT). Micro-interactions: [Motion](https://motion.dev) (MIT). Original SVG logo. Code: MIT.

Designed and developed by [LN](https://lndev.me). [Support the project](https://lndev.mychariow.shop/prd_3cu1s0).
