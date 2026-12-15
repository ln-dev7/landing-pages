# Tock

A fictional scheduler for developers. It runs cron jobs to the second, retries the ones that fail and bills per run.

## Run

```sh
pnpm install
pnpm dev --port 3211
```

Next.js · React · Tailwind CSS · fully customized shadcn/ui (Base UI). The dial, schedule presets, bill slider, retry switch, clock-change control and FAQ work with the keyboard. Motion respects reduced-motion preferences. Fonts are local.

## No header

There is no header. The navigation is a dial that hangs from the top of the window: the section labels sit on its arc, and the dial turns as you scroll until the current section stands over the red index on the rim. The scale is drawn from the same step as the labels, ten marks per section, so every label stands on a long mark at every window width; that mark brightens on hover and turns red for the current section. Click a label to go there; with the keyboard, the dial turns to the label that has focus. The logo and the call to action float in the corners, and on a phone the call to action moves to the bottom of the screen.

## Interactive demo

Pick a schedule and its runs light up in a wave on a 24-hour strip, with the cron line written one colour per field, its plain-English reading and a live countdown to the next run. Move the slider to change how many jobs share that schedule and the monthly bill follows, with the free quota shown tick by tick. Further down, a run log keeps filling while it is on screen, under a pulse that draws one bar per run, and can be narrowed to retries; a control shows what happens to a 02:30 job on the two nights a year the clocks change.

The page is dark but not grey: light the colour of the palette drifts behind the headline, job cards float around it, a red band of promises scrolls under the hero, and each section, tile and plan has its own colour. Sections rise into place as they scroll into view.

The footer loads in when it scrolls into view, and its wordmark says Tick, then Tock, once a second.

The figures and the prices are invented, and the run log is generated in the browser. Nothing is saved and nothing leaves the page.

## Credits

Wix Madefor Display and Commit Mono: SIL Open Font License, included alongside the font files. Icons: Lucide (ISC). Animated numbers: [NumberFlow](https://number-flow.barvian.me) (MIT). Micro-interactions: [Motion](https://motion.dev) (MIT). Original SVG logo. Code: MIT.

Designed and developed by [LN](https://lndev.me). [Support the project](https://lndev.mychariow.shop/prd_3cu1s0).
