#!/usr/bin/env node
/*
 * Writes the collection site (www/) from its data files. The site has no build step on Vercel:
 * the pages below are plain HTML, committed, and this script is how they are produced.
 *
 *   node scripts/build-site.mjs          write the pages
 *   node scripts/build-site.mjs --check  fail if a page on disk is not what the data says
 *
 * Sources of truth, all in www/ (pictures: showcase/<slug> is the cover, showcase/shots/<slug>.jpg the page alone):
 *   projects.js   the landing pages, in collection order, and the four shown on the home page
 *   pro.js        Shadcn Pages Pro: on or off, price, covers, free pages that have a full site
 *   community.js  community pages, newest first (pictures: showcase/community/<slug>.jpg)
 *
 * Written here: index.html, collection.html, community.html, 404.html, landing-pages/<slug>.html, community/<slug>.html,
 * sitemap.xml and site.webmanifest. Run it after any change to the data files or to this script.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { createHash } from "node:crypto";

const www = join(dirname(fileURLToPath(import.meta.url)), "..", "www");
const check = process.argv.includes("--check");
const ASSETS = 24; // raise to make browsers fetch styles.css and script.js again

const load = (file) => {
  const window = {};
  vm.runInNewContext(readFileSync(join(www, file), "utf8"), { window });
  return window;
};
const { PROJECTS: projects, FEATURED: featuredSlugs = [] } = load("projects.js");
const pro = (() => {
  const p = load("pro.js").PRO;
  return p && p.live ? p : null;
})();

const SITE = "https://free.shadcnpages.dev";
const REPO = "https://github.com/ln-dev7/landing-pages";
const TREE = `${REPO}/tree/master/landing-pages/`;

// GitHub stars shown above the headline. `count` is the figure on the day of the last build (the page refreshes it
// from the GitHub API when it can); `faces` are the GitHub user ids of five people who starred the repository, whose
// avatars are loaded from GitHub so they follow any change their owner makes.
const STARS = { count: 391, faces: [1428407, 17967465, 103899892, 103237662, 329699502] };
const starsLabel = (n) => `${(Math.floor(n / 10) * 10).toLocaleString("en-US")}+`;
const SPONSOR = "https://lndev.mychariow.shop/prd_3cu1s0";
const GUIDE = `${REPO}/blob/master/CONTRIBUTING.md`;
const KEYWORDS =
  "shadcn pages, shadcnpages, shadcn templates, shadcn/ui templates, shadcn landing page, shadcn landing page template, free shadcn templates, next.js landing page templates, tailwind css landing page, open source landing pages, react landing page templates";

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pad = (n) => String(n).padStart(2, "0");
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const ext = 'target="_blank" rel="noopener"';

/* A page is light or dark by its own background, the first colour of its palette. */
const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, n >> 8, n].map((v) => {
    v = (v & 255) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/* Search results show about 60 characters of a title and 160 of a description: take the longest version that fits. */
const fit = (max, ...versions) => versions.find((v) => v.length <= max) || versions[versions.length - 1];
/* Width and height of a JPEG or PNG, for og:image:width and og:image:height. */
const size = (file) => {
  const b = readFileSync(file);
  if (b[0] === 0x89 && b[1] === 0x50) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length - 9; ) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
};
for (const p of projects) {
  p.theme = luminance(p.colors[0]) < 0.2 ? "dark" : "light";
  p.live = p.url || `https://${p.slug}-lndev.vercel.app`;
  p.source = p.source || TREE + p.slug;
  p.page = `/landing-pages/${p.slug}`;
  p.cover = `/${p.image}`;
  // The page alone, cut out of the cover by scripts/make-shots.py. Its address changes with its content,
  // so a replaced picture is fetched again although showcase/ is cached for a week.
  const shotFile = join(www, "showcase", "shots", `${p.slug}.jpg`);
  if (!existsSync(shotFile)) {
    console.error(`Missing www/showcase/shots/${p.slug}.jpg. Run: python3 scripts/make-shots.py ${p.slug}`);
    process.exit(1);
  }
  p.shot = `/showcase/shots/${p.slug}.jpg?v=${createHash("sha1").update(readFileSync(shotFile)).digest("hex").slice(0, 8)}`;
  p.proUrl = pro && pro.fullSites[p.slug] ? `${pro.url}/templates/${pro.fullSites[p.slug]}` : null;
}
/* Community pages: made by others (or reworked by LN from someone's pull request), one page each on the site. */
const COMMUNITY_TREE = `${REPO}/tree/master/community/`;
const community = (load("community.js").COMMUNITY || [])
  .filter((p) => p && p.slug && p.name && p.author && p.author.name && p.author.github)
  .sort((a, b) => String(b.added || "").localeCompare(String(a.added || "")));
for (const p of community) {
  p.theme = p.colors && p.colors[0] ? (luminance(p.colors[0]) < 0.2 ? "dark" : "light") : "light";
  p.live = p.url || `https://${p.slug}-lndev-community.vercel.app`;
  p.source = p.source || COMMUNITY_TREE + p.slug;
  p.page = `/community/${p.slug}`;
  p.profile = `https://github.com/${encodeURIComponent(p.author.github)}`;
  p.stack = p.stack || [];
  // Community screenshots are the page alone already: the same file is the cover and the shot.
  const file = join(www, p.image || `showcase/community/${p.slug}.jpg`);
  if (!existsSync(file)) {
    console.error(`Missing ${file.slice(www.length + 1)}: add a 1600×900 screenshot of ${p.name}.`);
    process.exit(1);
  }
  p.cover = `/${file.slice(www.length + 1)}`;
  p.shot = `${p.cover}?v=${createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 8)}`;
}
const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));
const featured = featuredSlugs.map((s) => bySlug[s]).filter(Boolean);
const total = projects.length;
const countOf = (key, value) => projects.filter((p) => p[key] === value).length;
const styles = ["editorial", "playful", "immersive"].filter((s) => countOf("group", s));

/* Icons: inline, drawn with the text colour. */
const svg = (d, extra = "") =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;
const icon = {
  out: svg('<path d="M7 17 17 7M8 7h9v9"/>'),
  right: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  left: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>'),
  theme: svg('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/>'),
  menu: svg('<path d="M4 9h16M4 15h16"/>'),
  play: svg('<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>'),
};
const mark = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/></svg>`;

const shot = (p, attrs = 'loading="lazy" decoding="async"') =>
  `<span class="shot"><img src="${esc(p.shot)}" alt="${esc(p.name)} home page, ${esc(lower(p.category))}" width="1200" height="675" ${attrs}></span>`;

const head = ({ title, description, path, image = "/media/og-image.jpg", imageAlt, jsonLd, robots = "index,follow,max-image-preview:large", extra = "" }) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="keywords" content="${esc(KEYWORDS)}" />
    <meta name="author" content="LN" />
    <meta name="application-name" content="Shadcn Pages Free" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${SITE}${path}" />
    <meta name="theme-color" content="#fafaf8" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#0d0d0c" media="(prefers-color-scheme: dark)" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Shadcn Pages" />
    <meta property="og:url" content="${SITE}${path}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${SITE}${image.split("?")[0]}" />
${(() => {
      const dims = existsSync(join(www, image.split("?")[0])) ? size(join(www, image.split("?")[0])) : null;
      return dims ? `    <meta property="og:image:width" content="${dims[0]}" />\n    <meta property="og:image:height" content="${dims[1]}" />\n` : "";
    })()}    <meta property="og:image:alt" content=""${esc(imageAlt || "Shadcn Pages Free, the open-source shadcn/ui landing page collection by LN")}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${SITE}${image.split("?")[0]}" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" href="/media/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/media/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
    <link rel="preload" href="/media/fonts/Geist[wght].woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/styles.css?v=${ASSETS}" />
    <script>
      try {
        var t = localStorage.getItem("theme");
        if (t === "dark" || t === "light") document.documentElement.dataset.theme = t;
      } catch (e) {}
    </script>${extra}${jsonLd ? `\n    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
  </head>`;

const header = (current) => {
  const link = (href, label, key, more = "") =>
    `<a href="${href}"${key && current === key ? ' aria-current="page"' : ""}${more}>${label}</a>`;
  const links = [
    link("/collection", `Collection <span class="count">${total}</span>`, "collection"),
    link("/community", "Community", "community"),
    link(REPO, `GitHub ${icon.out}`, "", ` ${ext}`),
  ];
  const cta = pro
    ? `<a class="button button--primary" href="${esc(pro.url)}" ${ext}><span><span class="wide-only">Get </span>Pro</span> ${icon.out}</a>`
    : `<a class="button button--primary" href="${SPONSOR}" ${ext}>Sponsor</a>`;
  return `
    <a class="skip" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="wrap site-header__in">
        <a class="brand" href="/" aria-label="Shadcn Pages Free, home">${mark} Shadcn Pages <span class="brand__free">Free</span></a>
        <nav class="site-nav" aria-label="Main">${links.join("")}</nav>
        <div class="site-header__end">
          <button class="icon-button theme-toggle" type="button" aria-label="Switch theme">${icon.theme}</button>
          ${cta}
          <button class="icon-button menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu">${icon.menu}</button>
        </div>
      </div>
      <nav class="wrap mobile-menu" id="mobile-menu" aria-label="Menu" hidden>
        ${links.join("\n        ")}
        <a href="${SPONSOR}" ${ext}>Sponsor the project ${icon.out}</a>
        <button class="button theme-toggle" type="button" style="margin-top: 16px">${icon.theme} Switch theme</button>
      </nav>
    </header>`;
};

const footer = () => `
    <footer class="wrap site-footer">
      <p><strong>${mark} Shadcn Pages Free</strong> <span>an open-source project by <a href="https://lndev.me" ${ext}>LN</a></span></p>
      <nav aria-label="Footer">
        <a href="/collection">Collection</a>
        <a href="/community">Community</a>
        <a href="${REPO}" ${ext}>Source code ${icon.out}</a>
        <a href="${SPONSOR}" ${ext}>Sponsor ${icon.out}</a>${pro ? `\n        <a href="${esc(pro.url)}" ${ext}>${esc(pro.name)} ${icon.out}</a>` : ""}
        <span>MIT · © <span data-year>2026</span></span>
      </nav>
    </footer>`;

const scripts = (more = "") => `
    <script src="/analytics.js" defer></script>${more}
    <script src="/script.js?v=${ASSETS}" defer></script>
  </body>
</html>
`;

const tags = (p, { style = true } = {}) =>
  `<p class="tags"><span class="tag">${cap(p.theme)}</span>${style ? `<span class="tag">${cap(p.group)}</span>` : ""}${p.proUrl ? `<a class="tag tag--pro" href="${esc(p.proUrl)}" ${ext}>Full site in Pro</a>` : ""}</p>`;

const card = (p, heading = "h2") => `
          <article class="card reveal" id="${esc(p.slug)}" data-style="${esc(p.group)}" data-theme="${p.theme}" data-search="${esc([p.name, p.category, p.direction, p.short, p.type, p.group, p.theme, p.stack.join(" ")].join(" ").toLowerCase())}">
            <a class="card__media" href="${p.page}" aria-label="${esc(p.name)}, ${esc(lower(p.category))}">${shot(p)}</a>
            <div class="card__row"><${heading} class="card__name"><a href="${p.page}">${esc(p.name)}</a></${heading}><a class="card__go" href="${esc(p.live)}" ${ext} aria-label="${esc(p.name)}, live preview">Preview ${icon.out}</a></div>
            <p class="card__cat">${esc(p.category)}</p>
            ${tags(p)}
          </article>`;

const terminal = (p, { small = false, id = "commands", label = "Terminal", folder = "landing-pages" } = {}) => {
  const commands = `git clone ${REPO}.git\ncd landing-pages/${folder}/${p.slug}\npnpm install\npnpm dev`;
  return `<div class="terminal${small ? " terminal--small" : ""}">
            <div class="terminal__bar"><span>${label}</span><button type="button" data-copy="${id}">Copy</button></div>
            <pre id="${id}" data-commands="${esc(commands)}">${small ? "" : "<i># Get the collection</i>\n"}git clone ${REPO}.git\n${small ? "" : "\n<i># Pick a page and run it</i>\n"}cd landing-pages/${folder}/<b>${esc(p.slug)}</b>\npnpm install\npnpm dev</pre>
          </div>`;
};

const itemList = () => ({
  "@type": "ItemList",
  numberOfItems: total,
  itemListElement: projects.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "CreativeWork",
      name: p.name,
      url: SITE + p.page,
      description: p.description,
      image: SITE + p.cover.split("?")[0],
      license: "https://opensource.org/licenses/MIT",
    },
  })),
});

/* ---------- Home ---------- */
const home = () => {
  const description = `Shadcn Pages Free: ${total} open-source shadcn/ui landing pages that don't look like shadcn. Next.js, Tailwind CSS, a live preview and the full source code for each.`;
  const firstDark = projects.find((p) => p.theme === "dark" && p !== projects[0]);
  const covers = [projects[2], projects[0], firstDark || projects[1]].filter(Boolean);
  const lead = projects[0];
  const proBlock = () => {
    const big = pro.showcase.find((t) => t.slug === pro.lead) || pro.showcase[0];
    const wall = [big, ...pro.showcase.filter((t) => t !== big).slice(0, 2)];
    return `
      <section class="pro section reveal" aria-labelledby="pro-title">
        <div class="pro__in">
          <div class="pro__copy">
            <p class="pro__badge">${esc(pro.name)}</p>
            <h2 id="pro-title">Need the whole site?</h2>
            <p>Complete multi-page templates built the same way: pricing, blog, docs, sign-in and legal pages, all designed together.</p>
            <ul>
              <li>${icon.check} Every page, light and dark</li>
              <li>${icon.check} An AI kit to make it yours</li>
              <li>${icon.check} New templates included</li>
            </ul>
            <p class="pro__cta"><a class="button button--accent button--lg" href="${esc(pro.url)}" ${ext}>Explore Shadcn Pages ${icon.out}</a><span>From $${pro.price.launch}${pro.price.regular > pro.price.launch ? ` <s>$${pro.price.regular}</s>` : ""} · one payment, lifetime updates</span></p>
          </div>
          <div class="pro__wall">
            ${wall.map((t) => `<a href="${esc(pro.url)}/templates/${esc(t.slug)}" ${ext}><img src="/showcase/pro/${esc(t.slug)}.webp" alt="${esc(t.name)}, ${esc(lower(t.niche))}" width="960" height="600" loading="lazy" decoding="async"></a>`).join("\n            ")}
          </div>
        </div>
      </section>`;
  };
  return (
    head({
      title: "Free shadcn/ui landing page templates | Shadcn Pages Free",
      description,
      path: "/",
      extra: `\n    <meta name="lp-slugs" content="${projects.map((p) => p.slug).join(",")}" />\n    <link rel="preload" as="image" href="${esc(covers[1].shot)}" />`,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": `${SITE}/#website`,
            name: "Shadcn Pages Free",
            alternateName: ["Shadcn Pages", "shadcnpages", "Landing Pages by LN"],
            url: `${SITE}/`,
            description,
            keywords: KEYWORDS,
            isPartOf: { "@type": "WebSite", name: "Shadcn Pages", url: "https://shadcnpages.dev/" },
            author: { "@type": "Person", name: "LN", url: "https://lndev.me" },
          },
          {
            "@type": "CollectionPage",
            "@id": `${SITE}/#collection`,
            name: "Shadcn Pages Free — open-source shadcn/ui landing page templates",
            url: `${SITE}/`,
            mainEntity: itemList(),
          },
        ],
      },
    }) +
    `
  <body>${header("home")}
    <main id="main">
      <section class="wrap hero" aria-labelledby="hero-title">
        <a class="hero__proof" href="${REPO}/stargazers" ${ext}>
          <span class="hero__faces" aria-hidden="true">${STARS.faces.map((id) => `<img src="https://avatars.githubusercontent.com/u/${id}?s=80&v=4" alt="" width="36" height="36" decoding="async" referrerpolicy="no-referrer" />`).join("")}</span>
          <span>Starred by <b data-stars>${starsLabel(STARS.count)}</b> developers on GitHub</span>
        </a>
        <h1 id="hero-title">Shadcn landing pages <em>that don't look like shadcn.</em></h1>
        <p class="hero__lede">Free Next.js pages, each with its own art direction and an AGENTS.md, so you or your coding agent can make it yours.</p>
        <div class="hero__actions">
          <a class="button button--primary button--lg" href="/collection">Browse the collection ${icon.right}</a>
          <a class="button button--lg" href="${REPO}" ${ext}>Star on GitHub</a>
        </div>
        <p class="hero__facts">Next.js 16 · React 19 · Tailwind CSS 4 · shadcn/ui · MIT license</p>
        <div class="hero__covers">
          ${covers.map((p, i) => `<a href="${p.page}" aria-label="${esc(p.name)}, ${esc(lower(p.category))}">${shot(p, i === 1 ? 'fetchpriority="high" decoding="async"' : 'decoding="async"')}</a>`).join("\n          ")}
        </div>
        <nav class="styles-nav" aria-label="Browse by style">
          <span class="kicker">Browse by style</span>
          ${styles.map((s) => `<a class="chip" href="/collection?style=${s}">${cap(s)} <span class="count">${pad(countOf("group", s))}</span></a>`).join("\n          ")}
          <a class="chip" href="/collection?theme=light">Light</a>
          <a class="chip chip--dark" href="/collection?theme=dark">Dark</a>
        </nav>
      </section>

      <section class="wrap section" aria-labelledby="selection-title">
        <div class="section-head reveal">
          <div>
            <p class="kicker">A selection</p>
            <h2 id="selection-title">${["Zero", "One", "Two", "Three", "Four", "Five", "Six"][featured.length] || featured.length} to start with.</h2>
          </div>
          <a class="link-line" href="/collection">See all ${total} landing pages ${icon.right}</a>
        </div>
        <div class="grid grid--featured">${featured
          .map(
            (p) => `
          <article class="card reveal">
            <a class="card__media" href="${p.page}" aria-label="${esc(p.name)}, ${esc(lower(p.category))}">${shot(p)}</a>
            <div class="card__row"><h3 class="card__name"><a href="${p.page}">${esc(p.name)}</a></h3><p class="card__cat">${esc(p.category)}</p></div>
            <div class="card__actions">
              <a class="button button--primary" href="${esc(p.live)}" ${ext}>Live preview ${icon.out}</a>
              <a class="button" href="${p.page}">Get the code</a>
              ${tags(p, { style: false })}
            </div>
          </article>`,
          )
          .join("")}
        </div>
      </section>

      <section class="wrap section steps" aria-labelledby="steps-title">
        <div class="reveal">
          <p class="kicker">How it works</p>
          <h2 id="steps-title">Yours in three steps.</h2>
          <ol>
            <li><span>01</span><div><h3>Pick a page</h3><p>Open the live preview and try the demos.</p></div></li>
            <li><span>02</span><div><h3>Run it</h3><p>Each page is a standalone Next.js project.</p></div></li>
            <li><span>03</span><div><h3>Make it yours</h3><p>Change the copy, the colours, the components. Its AGENTS.md briefs your coding agent.</p></div></li>
          </ol>
        </div>
        ${terminal(lead).replace('class="terminal"', 'class="terminal reveal"')}
      </section>
${pro ? proBlock() : ""}
      <section class="wrap duo" aria-label="Take part">
        <div class="reveal">
          <h2>Built your own?</h2>
          <p>Add it to Community. One page per pull request, original design, MIT code.</p>
          <a class="button" href="/community">Contribute a page ${icon.right}</a>
        </div>
        <div class="reveal">
          <h2>Like where this is going?</h2>
          <p>The collection is an ongoing experiment. Help the next page happen.</p>
          <a class="button" href="${SPONSOR}" ${ext}>Sponsor the project ${icon.out}</a>
        </div>
      </section>
    </main>${footer()}${scripts()}`
  );
};

/* ---------- Collection ---------- */
const collection = () => {
  const description = `${total} free, open-source shadcn/ui landing page templates built with Next.js and Tailwind CSS. Filter by style or theme, open a live preview, take the code.`;
  const cards = projects.map((p) => card(p));
  if (pro)
    cards.splice(
      Math.min(6, cards.length),
      0,
      `
          <a class="pro-strip reveal" href="${esc(pro.url)}" ${ext}>
            <span><span class="pro__badge">Pro</span> Need the whole site? Multi-page templates, built the same way.</span>
            <span>Explore Shadcn Pages ${icon.out}</span>
          </a>`,
    );
  return (
    head({
      title: `Browse ${total} free shadcn/ui landing pages — Shadcn Pages`,
      description,
      path: "/collection",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "The collection — Shadcn Pages Free",
        url: `${SITE}/collection`,
        description,
        isPartOf: { "@id": `${SITE}/#website` },
        mainEntity: itemList(),
      },
    }) +
    `
  <body>${header("collection")}
    <main id="main" class="wrap">
      <div class="page-head">
        <div>
          <h1>The collection</h1>
          <p>${total} landing pages, free and open source. Preview one, then take the code.</p>
        </div>
        <label class="search">
          ${icon.search}
          <span class="sr-only">Search the collection</span>
          <input id="search" type="search" placeholder="Search: tracker, dark, serif…" autocomplete="off" />
        </label>
      </div>
      <div class="filters" id="filters">
        <div class="chips" role="group" aria-label="Style">
          <button class="chip" type="button" data-filter-style="all" aria-pressed="true">All <span class="count">${total}</span></button>
          ${styles.map((s) => `<button class="chip" type="button" data-filter-style="${s}" aria-pressed="false">${cap(s)} <span class="count">${pad(countOf("group", s))}</span></button>`).join("\n          ")}
        </div>
        <div>
          <div class="segmented" role="group" aria-label="Theme">
            <button type="button" data-filter-theme="any" aria-pressed="true">Any</button>
            <button type="button" data-filter-theme="light" aria-pressed="false">Light</button>
            <button type="button" data-filter-theme="dark" aria-pressed="false">Dark</button>
          </div>
          <p class="status" id="status" role="status">${total} of ${total} shown</p>
        </div>
      </div>
      <div class="grid" id="projects">${cards.join("")}
      </div>
      <div class="empty" id="empty" hidden>
        <h2>Nothing matches.</h2>
        <p>Try another word, or clear the filters.</p>
        <button class="button" type="button" data-reset>Clear the filters</button>
      </div>
    </main>${footer()}${scripts()}`
  );
};

/* ---------- One landing page ---------- */
const detail = (p, i) => {
  const previous = projects[i - 1];
  const next = projects[i + 1];
  const more = [...projects.filter((q) => q !== p && q.group === p.group), ...projects.filter((q) => q !== p && q.group !== p.group)];
  // Start after this page in the collection, so neighbours differ from one page to the next.
  const same = projects.filter((q) => q.group === p.group);
  const at = same.indexOf(p);
  const related = [...same.slice(at + 1), ...same.slice(0, at), ...more].filter((q, n, all) => q !== p && all.indexOf(q) === n).slice(0, 3);
  const title = fit(60, `${p.name} — free shadcn/ui landing page template | Shadcn Pages`, `${p.name} — shadcn/ui landing page template | Shadcn Pages`, `${p.name} — free shadcn/ui landing page template`);
  const description = fit(
    160,
    `${p.name}: ${lower(p.category)}. ${p.short} A free, open-source Next.js and shadcn/ui landing page with a live preview and the code.`,
    `${p.name}: ${lower(p.category)}. ${p.short} Free Next.js and shadcn/ui landing page, live preview and code.`,
    `${p.name}: ${lower(p.category)}. A free, open-source Next.js and shadcn/ui landing page with a live preview and the code.`,
  );
  const host = new URL(p.live).host;
  return (
    head({
      title,
      description,
      path: p.page,
      image: p.cover,
      imageAlt: `${p.name} home page, ${lower(p.category)}`,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "SoftwareSourceCode",
            name: `${p.name}, a shadcn/ui landing page`,
            description: p.description,
            url: SITE + p.page,
            image: SITE + p.cover.split("?")[0],
            codeRepository: p.source,
            programmingLanguage: "TypeScript",
            runtimePlatform: "Next.js",
            license: "https://opensource.org/licenses/MIT",
            isAccessibleForFree: true,
            author: { "@type": "Person", name: "LN", url: "https://lndev.me" },
            isPartOf: { "@id": `${SITE}/#website` },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Shadcn Pages Free", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Collection", item: `${SITE}/collection` },
              { "@type": "ListItem", position: 3, name: p.name, item: SITE + p.page },
            ],
          },
        ],
      },
    }) +
    `
  <body>${header("")}
    <main id="main" class="wrap">
      <div class="crumbs">
        <nav aria-label="Breadcrumb"><a href="/collection#${esc(p.slug)}">${icon.left} Collection</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
        <p class="crumbs__pager">${previous ? `<a href="${previous.page}">${icon.left} ${esc(previous.name)}</a>` : ""}${next ? `<a href="${next.page}">${esc(next.name)} ${icon.right}</a>` : ""}</p>
      </div>
      <div class="detail">
        <div class="detail__main">
          <div class="preview" data-url="${esc(p.live)}" data-name="${esc(p.name)}">
            <div class="preview__bar">
              <span><i></i>${esc(host)}</span>
              <div class="segmented" role="group" aria-label="Preview size">
                <button type="button" data-view="desktop" aria-pressed="true">Desktop</button>
                <button type="button" data-view="mobile" aria-pressed="false">Mobile</button>
              </div>
            </div>
            <div class="preview__stage">
              ${shot(p, 'fetchpriority="high" decoding="async"')}
              <button class="button button--primary preview__run" type="button">${icon.play} Run the live preview here</button>
            </div>
          </div>
          <p class="preview__note">A still of the page. Run it here, or open it in a new tab.</p>
          <h2>What makes it different</h2>
          <p>${esc(p.signature.replace(/\.$/, ""))}.</p>
          <h2>About the page</h2>
          <p>${esc(p.description)}</p>
        </div>
        <div class="detail__side">
          <div class="detail__intro">
          ${tags(p).replace('<p class="tags">', '<p class="tags"><span class="tag">Landing page</span>')}
          <h1>${esc(p.name)}</h1>
          <p class="detail__cat">${esc(p.category)}</p>
          <p class="detail__short">${esc(p.short)}</p>
          <div class="detail__actions">
            <a class="button button--primary button--block" href="${esc(p.live)}" ${ext}>Open the live preview ${icon.out}</a>
            <a class="button button--block" href="${esc(p.source)}" ${ext}>Source on GitHub ${icon.out}</a>
          </div>
          </div>
          <div class="detail__more">
          ${terminal(p, { small: true, label: "Run it locally" })}
          <dl class="specs">
            <div><dt>Art direction</dt><dd>${esc(p.direction)}</dd></div>
            <div><dt>Typefaces</dt><dd>${esc(p.type)}</dd></div>
            <div><dt>Palette</dt><dd class="swatches">${p.colors.map((c) => `<span role="img" aria-label="${esc(c)}" title="${esc(c)}" style="background: ${esc(c)}"></span>`).join("")}</dd></div>
            <div><dt>Stack</dt><dd>${esc(p.stack.join(" · "))}</dd></div>
            <div><dt>License</dt><dd>MIT, free for commercial use</dd></div>
          </dl>${p.proUrl ? `\n          <a class="detail__pro" href="${esc(p.proUrl)}" ${ext}><span>The full site, every page, is in Pro.</span><span>See it ${icon.out}</span></a>` : ""}
          </div>
        </div>
      </div>
      <section class="section" aria-labelledby="more-title">
        <div class="section-head">
          <h2 id="more-title">More like this</h2>
          <a class="link-line" href="/collection">See all ${total} landing pages ${icon.right}</a>
        </div>
        <div class="grid">${related.map((q) => card(q, "h3").replace(` id="${esc(q.slug)}"`, "")).join("")}
        </div>
      </section>
    </main>${footer()}${scripts()}`
  );
};

/* ---------- Community and 404 ---------- */
/* Who made it: the author, or the author's concept and the maintainer's redesign. */
const byline = (p, { tag = "p" } = {}) => {
  const face = `<img src="${p.profile}.png?size=64" alt="" width="22" height="22" loading="lazy" decoding="async">`;
  const author = `<a href="${p.profile}" ${ext}><strong>${esc(p.author.name)}</strong></a>`;
  const text =
    p.redesign && p.redesign.name
      ? `Original concept by ${author}, redesign by ${p.redesign.url ? `<a href="${esc(p.redesign.url)}" ${ext}><strong>${esc(p.redesign.name)}</strong></a>` : `<strong>${esc(p.redesign.name)}</strong>`}`
      : `by ${author} @${esc(p.author.github)}`;
  return `<${tag} class="byline">${face}<span>${text}</span></${tag}>`;
};
const communityCard = (p, heading = "h2") => `
          <article class="card reveal" id="${esc(p.slug)}">
            <a class="card__media" href="${p.page}" aria-label="${esc(p.name)}, ${esc(lower(p.category || "community page"))}">${shot(p)}</a>
            <div class="card__row"><${heading} class="card__name"><a href="${p.page}">${esc(p.name)}</a></${heading}><a class="card__go" href="${esc(p.live)}" ${ext} aria-label="${esc(p.name)}, live preview">Preview ${icon.out}</a></div>
            ${p.category ? `<p class="card__cat">${esc(p.category)}</p>` : ""}
            ${byline(p)}
          </article>`;

const communityPage = () =>
  head({
    title: "Community shadcn/ui landing pages — Shadcn Pages Free",
    description: "Community landing pages for Shadcn Pages Free: open-source shadcn/ui landing pages made by other designers and developers, one pull request each.",
    path: "/community",
  }) +
  `
  <body>${header("community")}
    <main id="main" class="wrap">
      <div class="page-head">
        <div>
          <h1>Made by others.</h1>
          <p>Landing pages from designers and developers who built their own and shared the code.</p>
        </div>
      </div>
      <div class="rule">
        <p>One page per pull request. Original design, fictional brand, MIT code.</p>
        <a class="button button--primary" href="${GUIDE}" ${ext}>Contribute a page ${icon.out}</a>
      </div>${
        community.length
          ? `
      <div class="grid">${community.map((p) => communityCard(p)).join("")}
      </div>`
          : `
      <div class="empty">
        <h2>Yours could be the first.</h2>
        <p>Build an original landing page with Next.js and shadcn/ui, read the guide and open a pull request.</p>
        <a class="button" href="${GUIDE}" ${ext}>Read the guide ${icon.out}</a>
      </div>`
      }
    </main>${footer()}${scripts()}`;

/* ---------- One community page ---------- */
const communityDetail = (p, i) => {
  const previous = community[i - 1];
  const next = community[i + 1];
  const others = [...community.slice(i + 1), ...community.slice(0, i)].slice(0, 3);
  const credit = p.redesign && p.redesign.name ? `Original concept by ${p.author.name}, redesign by ${p.redesign.name}` : `By ${p.author.name}`;
  const host = new URL(p.live).host;
  return (
    head({
      title: fit(60, `${p.name} — community shadcn/ui landing page | Shadcn Pages`, `${p.name} — community shadcn/ui landing page`),
      description: fit(
        160,
        `${p.name}${p.category ? `: ${lower(p.category)}` : ""}. ${p.short ? p.short + " " : ""}Free shadcn/ui landing page from the community. ${credit}.`,
        `${p.name}${p.category ? `: ${lower(p.category)}` : ""}. Free shadcn/ui landing page from the community. ${credit}.`,
        `${p.name}${p.category ? `: ${lower(p.category)}` : ""}. A free shadcn/ui landing page from the Shadcn Pages community.`,
      ),
      path: p.page,
      image: p.cover,
      imageAlt: `${p.name} home page${p.category ? `, ${lower(p.category)}` : ""}`,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "SoftwareSourceCode",
            name: `${p.name}, a shadcn/ui landing page`,
            description: p.description || p.short || p.name,
            url: SITE + p.page,
            image: SITE + p.cover,
            codeRepository: p.source,
            programmingLanguage: "TypeScript",
            runtimePlatform: "Next.js",
            license: "https://opensource.org/licenses/MIT",
            isAccessibleForFree: true,
            author: [
              { "@type": "Person", name: p.author.name, url: p.profile },
              ...(p.redesign && p.redesign.name ? [{ "@type": "Person", name: p.redesign.name, ...(p.redesign.url ? { url: p.redesign.url } : {}) }] : []),
            ],
            isPartOf: { "@id": `${SITE}/#website` },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Shadcn Pages Free", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Community", item: `${SITE}/community` },
              { "@type": "ListItem", position: 3, name: p.name, item: SITE + p.page },
            ],
          },
        ],
      },
    }) +
    `
  <body>${header("community")}
    <main id="main" class="wrap">
      <div class="crumbs">
        <nav aria-label="Breadcrumb"><a href="/community#${esc(p.slug)}">${icon.left} Community</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
        <p class="crumbs__pager">${previous ? `<a href="${previous.page}">${icon.left} ${esc(previous.name)}</a>` : ""}${next ? `<a href="${next.page}">${esc(next.name)} ${icon.right}</a>` : ""}</p>
      </div>
      <div class="detail">
        <div class="detail__main">
          <div class="preview" data-url="${esc(p.live)}" data-name="${esc(p.name)}">
            <div class="preview__bar">
              <span><i></i>${esc(host)}</span>
              <div class="segmented" role="group" aria-label="Preview size">
                <button type="button" data-view="desktop" aria-pressed="true">Desktop</button>
                <button type="button" data-view="mobile" aria-pressed="false">Mobile</button>
              </div>
            </div>
            <div class="preview__stage">
              ${shot(p, 'fetchpriority="high" decoding="async"')}
              <button class="button button--primary preview__run" type="button">${icon.play} Run the live preview here</button>
            </div>
          </div>
          <p class="preview__note">A still of the page. Run it here, or open it in a new tab.</p>${
            p.signature
              ? `
          <h2>What makes it different</h2>
          <p>${esc(p.signature.replace(/\.$/, ""))}.</p>`
              : ""
          }${
            p.description
              ? `
          <h2>About the page</h2>
          <p>${esc(p.description)}</p>`
              : ""
          }
        </div>
        <div class="detail__side">
          <div class="detail__intro">
          <p class="tags"><span class="tag">Community</span><span class="tag">${cap(p.theme)}</span></p>
          <h1>${esc(p.name)}</h1>
          ${p.category ? `<p class="detail__cat">${esc(p.category)}</p>` : ""}
          ${p.short ? `<p class="detail__short">${esc(p.short)}</p>` : ""}
          ${byline(p)}
          <div class="detail__actions">
            <a class="button button--primary button--block" href="${esc(p.live)}" ${ext}>Open the live preview ${icon.out}</a>
            <a class="button button--block" href="${esc(p.source)}" ${ext}>Source on GitHub ${icon.out}</a>
          </div>
          </div>
          <div class="detail__more">
          ${terminal(p, { small: true, label: "Run it locally", folder: "community" })}
          <dl class="specs">${p.direction ? `
            <div><dt>Art direction</dt><dd>${esc(p.direction)}</dd></div>` : ""}${p.type ? `
            <div><dt>Typefaces</dt><dd>${esc(p.type)}</dd></div>` : ""}${
            p.colors && p.colors.length
              ? `
            <div><dt>Palette</dt><dd class="swatches">${p.colors.map((c) => `<span role="img" aria-label="${esc(c)}" title="${esc(c)}" style="background: ${esc(c)}"></span>`).join("")}</dd></div>`
              : ""
          }${p.stack.length ? `
            <div><dt>Stack</dt><dd>${esc(p.stack.join(" · "))}</dd></div>` : ""}
            <div><dt>License</dt><dd>MIT, free for commercial use</dd></div>
          </dl>
          </div>
        </div>
      </div>${
        others.length
          ? `
      <section class="section" aria-labelledby="more-title">
        <div class="section-head">
          <h2 id="more-title">More from the community</h2>
          <a class="link-line" href="/collection">Browse the ${total} landing pages ${icon.right}</a>
        </div>
        <div class="grid">${others.map((q) => communityCard(q, "h3").replace(` id="${esc(q.slug)}"`, "")).join("")}
        </div>
      </section>`
          : ""
      }
    </main>${footer()}${scripts()}`
  );
};

const notFound = () =>
  head({ title: "Page not found — Shadcn Pages Free", description: "This page is not part of Shadcn Pages Free.", path: "/404", robots: "noindex" }) +
  `
  <body>${header("")}
    <main id="main" class="wrap notfound">
      <p class="kicker">Error 404</p>
      <h1>This page isn't here.</h1>
      <a class="button button--primary button--lg" href="/collection">Back to the collection ${icon.right}</a>
    </main>${footer()}${scripts()}`;

/* ---------- Write ---------- */
const out = new Map([
  ["index.html", home()],
  ["collection.html", collection()],
  ["community.html", communityPage()],
  ["404.html", notFound()],
  ...projects.map((p, i) => [`landing-pages/${p.slug}.html`, detail(p, i)]),
  ...community.map((p, i) => [`community/${p.slug}.html`, communityDetail(p, i)]),
]);

// A page keeps its date in the sitemap until its HTML changes.
const today = new Date().toISOString().slice(0, 10);
const oldMap = existsSync(join(www, "sitemap.xml")) ? readFileSync(join(www, "sitemap.xml"), "utf8") : "";
const oldDate = (loc) => (oldMap.match(new RegExp(`<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc>\\s*<lastmod>([^<]+)</lastmod>`)) || [])[1];
const same = (file) => existsSync(join(www, file)) && readFileSync(join(www, file), "utf8") === out.get(file);
const dated = (file, loc) => (same(file) && oldDate(loc)) || today;
const urls = [
  { loc: `${SITE}/`, file: "index.html", images: projects.map((p) => p.cover) },
  { loc: `${SITE}/collection`, file: "collection.html", images: [] },
  { loc: `${SITE}/community`, file: "community.html", images: [] },
  ...projects.map((p) => ({ loc: SITE + p.page, file: `landing-pages/${p.slug}.html`, images: [p.cover] })),
  ...community.map((p) => ({ loc: SITE + p.page, file: `community/${p.slug}.html`, images: [p.cover] })),
];
out.set(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${dated(u.file, u.loc)}</lastmod>${u.images.map((src) => `\n    <image:image><image:loc>${SITE}${esc(src)}</image:loc></image:image>`).join("")}
  </url>`,
  )
  .join("\n")}
</urlset>
`,
);
out.set(
  "site.webmanifest",
  JSON.stringify(
    {
      name: "Shadcn Pages Free",
      short_name: "Shadcn Pages",
      description: `Shadcn Pages Free: ${total} open-source shadcn/ui landing pages that don't look like shadcn. Built with Next.js, Tailwind CSS and fully customized shadcn/ui.`,
      start_url: "/",
      display: "standalone",
      background_color: "#fafaf8",
      theme_color: "#fafaf8",
      icons: [
        { src: "/media/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/media/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    null,
    2,
  ) + "\n",
);

// A page whose landing page left projects.js (or community.js) must not stay online.
const pagesDir = join(www, "landing-pages");
const communityDir = join(www, "community");
const staleIn = (dir, name) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".html") && !out.has(`${name}/${f}`)).map((f) => `${name}/${f}`) : []);
const stale = [...staleIn(pagesDir, "landing-pages"), ...staleIn(communityDir, "community")];

if (check) {
  const wrong = [...out.keys()].filter((file) => !same(file)).concat(stale.map((f) => `${f} (no longer in its data file)`));
  if (wrong.length) {
    console.error(`These pages are out of date. Run "node scripts/build-site.mjs" and commit the result:\n  ${wrong.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`Site pages are up to date: ${out.size} files, ${total} landing pages, ${community.length} community pages.`);
} else {
  mkdirSync(pagesDir, { recursive: true });
  mkdirSync(communityDir, { recursive: true });
  let written = 0;
  for (const [file, text] of out) {
    if (same(file)) continue;
    writeFileSync(join(www, file), text);
    written++;
  }
  for (const f of stale) rmSync(join(www, f));
  console.log(`Wrote ${written} of ${out.size} files (${total} landing pages${pro ? ", Pro shown" : ", Pro hidden"})${stale.length ? `, removed ${stale.length}` : ""}.`);
}
