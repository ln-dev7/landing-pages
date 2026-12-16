/*
 * Community landing pages, shown on /community, each with its own page at /community/<slug>.
 * One entry per merged pull request (see CONTRIBUTING.md); newest first by `added`.
 * The pages are written from this list: after a change, run `node scripts/build-site.mjs` and commit the result.
 *
 * Fields (only slug, name, author.name and author.github are required):
 *   slug         folder name in community/<slug>
 *   name         display name
 *   category     one line, what the fictional product is ("Habit tracker for runners")
 *   short        one sentence shown under the name
 *   description  two or three sentences shown under "About the page"
 *   direction    the art direction in a few words
 *   signature    one sentence shown under "What makes it different"
 *   image        screenshot, 1600×900, stored in showcase/community/<slug>.jpg
 *   url          live preview (defaults to https://<slug>-lndev-community.vercel.app)
 *   source       source code (defaults to the community/<slug> folder on GitHub)
 *   type         fonts used
 *   stack        ["Next.js 16", "Tailwind CSS 4", "shadcn/ui", …]
 *   colors       up to four hex colours
 *   author       { name: "Their name", github: "their-github-handle" }
 *   redesign     optional, { name, url }: when the maintainer reworked the page, the card reads
 *                "Original concept by <author>, redesign by <name>"
 *   added        merge date, "YYYY-MM-DD"
 *
 * Example:
 *   {
 *     slug: "example",
 *     name: "Example",
 *     category: "Habit tracker for runners",
 *     short: "Run every day, one streak at a time.",
 *     description: "…",
 *     image: "showcase/community/example.jpg",
 *     type: "Inter Tight, Geist Mono",
 *     stack: ["Next.js 16", "Tailwind CSS 4", "shadcn/ui"],
 *     colors: ["#F4F4F3", "#0B0B0E", "#FFD23F"],
 *     author: { name: "Jane Doe", github: "janedoe" },
 *     added: "2026-12-01",
 *   },
 */
window.COMMUNITY = [
  {
    slug: "inkling",
    name: "Inkling",
    category: "A journal that asks one question a day",
    short: "A journal that asks first.",
    direction: "A notebook page, red margin as the index",
    signature: "A hero page you can actually write on, with a sky picker and a three-line limit, and a Sunday letter that follows one word through the week.",
    description:
      "A notebook page you can write on: pick a sky, answer in three lines, and on Sunday Inkling follows a word through your week. The red margin is the index. Reworked from Miguel Fosso's MindScript.",
    image: "showcase/community/inkling.jpg",
    type: "Young Serif, Hanken Grotesk, Caveat, Courier Prime",
    stack: ["Next.js 16", "Tailwind CSS 4", "shadcn/ui", "Motion"],
    colors: ["#F7F5EE", "#1D2A78", "#D8483D", "#FFE45C"],
    author: { name: "Miguel Fosso", github: "paulino237" },
    redesign: { name: "LN", url: "https://lndev.me" },
    added: "2026-12-16",
  },
  {
    slug: "lull",
    name: "Lull",
    category: "A bedtime wind-down app",
    short: "Fall asleep on purpose.",
    direction: "A page that falls asleep as you scroll",
    signature: "A headline whose letters doze on the breath and a moon for a period, a bedtime that moves the whole evening, and a dock as the only navigation.",
    description:
      "A page that falls asleep as you scroll, from a peach evening to deep night, with a headline whose letters doze on the breath, a bedtime that moves the whole evening and a dock as the only navigation. Reworked from Miguel Fosso's Wellnest.",
    image: "showcase/community/lull.jpg",
    type: "Bagel Fat One, Outfit, DM Mono",
    stack: ["Next.js 16", "Tailwind CSS 4", "shadcn/ui", "Motion"],
    colors: ["#FFEBD4", "#221A5B", "#FFC53D", "#FF9A76"],
    author: { name: "Miguel Fosso", github: "paulino237" },
    redesign: { name: "LN", url: "https://lndev.me" },
    added: "2026-12-16",
  },
];
