# Argot

A fictional localization agent. It reads every new string in the screen it belongs to, translates it into forty languages and sends the result back as a pull request.

## Run

```sh
pnpm install
pnpm dev --port 3208
```

Next.js · React · Tailwind CSS · fully customized shadcn/ui (Base UI). The string list, tone control, language and plural controls, pricing toggle, FAQ and mobile navigation work with the keyboard. Motion respects reduced-motion preferences. Fonts are local.

## Interactive demo

The page loads in stages: the header, the headline word by word, the letter grid behind it, then the product window, whose translations are typed in one language after the other. The last word of the headline keeps changing language.

In the window, pick a string to see it in French, German, Spanish and Japanese, with the length each one must fit. Switch between formal and casual and only the languages that make the difference are rewritten. Add Portuguese and Korean, and open the pull request. Further down, switch Argot off to watch a German label overflow its button, and change a number to see English, French and Russian plurals follow their own rules.

The footer loads in the same way when it scrolls into view: the wordmark runs through other scripts before it settles.

The teams, the figures and the prices are invented. The demo runs on a handful of prepared strings and nothing leaves the page.

## Credits

Host Grotesk and Sometype Mono: SIL Open Font License, included alongside the font files. Letters outside Latin use the visitor's system fonts. Icons: Lucide (ISC). Animated numbers: [NumberFlow](https://number-flow.barvian.me) (MIT). Micro-interactions: [Motion](https://motion.dev) (MIT). Original SVG logo. Code: MIT.

Designed and developed by [LN](https://lndev.me). [Support the project](https://lndev.mychariow.shop/prd_3cu1s0).
