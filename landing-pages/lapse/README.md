# Lapse

A fictional payment recovery tool for subscriptions. It retries each declined card on the morning it is most likely to clear, and writes to the customer only when it has to.

## Run

```sh
pnpm install
pnpm dev --port 3209
```

Next.js · React · Tailwind CSS · fully customized shadcn/ui (Base UI). The flow steps, retry setting, switch, decline reasons, email tone, calculator sliders, FAQ and mobile navigation work with the keyboard. Motion respects reduced-motion preferences. Fonts are local.

## No header bar

There is no header bar. The navigation is an island that floats over the page: the logo, the sections and the call to action in one capsule. The sections sit on a recovery line, a dot per section joined by a line, and the line fills in lime as you read: sections already read keep a lime dot, the current one glows. On smaller screens the island keeps the dots as a progress line and a menu button opens the section names.

## Interactive demo

The page loads in stages: the headline arrives word by word, “lost” is struck through and “recovered” takes its place, then the flow window rises and runs a first test on its own. Recovered payments rise beside the headline on wide screens and pass in a ticker under the flow.

The window holds a working recovery flow: a trigger, a wait, a retry and two branches. Run the test to watch 312 failed payments travel through it, change the retry day or remove the text message and the recovered amount follows, and select any step to read what the customer receives. Each kind of step has its colour, and lit links pour downwards. Further down, pick a decline reason, each with a colour of its own, to see its play on a fourteen-day line, change the tone of the email, and move the calculator sliders. The key figures, the calculator answer and the main plan stand on slabs of lime, and sections rise into place as they scroll into view.

The footer loads in the same way when it scrolls into view: the wordmark fills up from left to right.

The companies, the rates and the prices are invented, and nothing here is financial advice. Nothing is saved and nothing leaves the page.

## Credits

Mona Sans and Azeret Mono: SIL Open Font License, included alongside the font files. Icons: Lucide (ISC). Animated numbers: [NumberFlow](https://number-flow.barvian.me) (MIT). Micro-interactions: [Motion](https://motion.dev) (MIT). Original SVG logo. Code: MIT.

Designed and developed by [LN](https://lndev.me). [Support the project](https://lndev.mychariow.shop/prd_3cu1s0).
