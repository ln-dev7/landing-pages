"use client";
import { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, GitPullRequest, Lock, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { CountIn, Pill, spring, usePrefersReducedMotion } from "@/components/motion-kit";
import { Credit, Faq, LN, MobileMenu, SUPPORT, concept, source } from "@/components/kit";
import ArgotApp, { tokens } from "@/components/argot-app";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#languages", label: "Languages" },
  { href: "#pricing", label: "Pricing" },
];
const start = () => concept("Argot", "There is nothing to sign up for. Change the tone or add a language in the demo instead.");
const ease = [0.2, 0.7, 0.2, 1] as const;

/* Load-in: every block arrives blurred and slightly low, one after the other. */
const rise = {
  hidden: { opacity: 0, y: 18, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease } },
};
const cascade = (delayChildren = 0, staggerChildren = 0.08) => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
});

function Mark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="7" fill="currentColor" />
      <circle cx="8.6" cy="7.6" r="1.7" fill="var(--bg)" />
      <circle cx="15.4" cy="7.6" r="1.7" fill="var(--bg)" />
      <path d="M7.6 11.8v1.8a4.4 4.4 0 0 0 8.8 0v-1.8" fill="none" stroke="var(--bg)" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

/* Hero background: a grid of letters from many scripts that keeps rewriting itself. */
const GLYPHS = Array.from("AあñßЖ한ΩéüçøåžłğöşæœαβλδдяюбカナひらÄÉÎÕŪČŘŹİŐфэйвやゆよ글말언어ΣΦΨ文字語言");
const COLS = 30;
const ROWS = 9;
function Glyphs() {
  const reduce = useReducedMotion();
  const [cells, setCells] = useState(() =>
    Array.from({ length: COLS * ROWS }, (_, i) => (i * 7 + Math.floor(i / COLS) * 13) % GLYPHS.length),
  );
  const [hot, setHot] = useState<number[]>([]);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      const picks = Array.from({ length: 6 }, () => [Math.floor(Math.random() * COLS * ROWS), Math.floor(Math.random() * GLYPHS.length)]);
      setCells((prev) => {
        const next = prev.slice();
        picks.forEach(([cell, glyph]) => (next[cell] = glyph));
        return next;
      });
      setHot(picks.map(([cell]) => cell));
    }, 1200);
    return () => window.clearInterval(id);
  }, [reduce]);

  return (
    <div className="glyphs" aria-hidden="true">
      {cells.map((glyph, i) => (
        <span key={i} data-hot={hot.includes(i)} style={{ "--d": `${((i % COLS) + Math.floor(i / COLS) * 1.8) * 26}ms` } as React.CSSProperties}>
          {GLYPHS[glyph]}
        </span>
      ))}
    </div>
  );
}

const rotation = [
  { word: "日本語", code: "ja" },
  { word: "Deutsch", code: "de" },
  { word: "Español", code: "es" },
  { word: "한국어", code: "ko" },
  { word: "Français", code: "fr" },
  { word: "Português", code: "pt" },
];
function Rotating() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % rotation.length), 2400);
    return () => window.clearInterval(id);
  }, [reduce]);
  const item = rotation[i];
  return (
    <motion.span
      layout
      transition={spring}
      className="rot"
      style={{ "--c": `var(--${item.code})`, borderRadius: "0.22em" } as React.CSSProperties}
    >
      <span className="sr-only">every language</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={item.word}
          layout="position"
          aria-hidden="true"
          lang={item.code}
          initial={{ opacity: 0, y: "0.4em", filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: "-0.4em", filter: "blur(8px)" }}
          transition={{ duration: 0.45, ease }}
        >
          {item.word}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="hero" id="top">
      <Glyphs />
      <motion.div className="wrap" variants={cascade(0.15, 0.09)} initial="hidden" animate="show">
        <div className="hero-top">
          <h1>
            <motion.span className="h1-line" variants={cascade(0, 0.07)}>
              {["Write", "it", "once."].map((w) => (
                <motion.span key={w} variants={rise}>
                  {w}{" "}
                </motion.span>
              ))}
            </motion.span>
            <motion.span className="h1-line" variants={cascade(0, 0.07)}>
              {["Ship", "it", "in"].map((w) => (
                <motion.span key={w} variants={rise}>
                  {w}{" "}
                </motion.span>
              ))}
              <motion.span variants={rise}>
                <Rotating />
              </motion.span>
            </motion.span>
          </h1>
          <div className="hero-side">
            <motion.p className="hero-sub" variants={rise}>
              Argot is an agent that reads every new string in its screen, translates it into forty languages and sends
              the result back as a pull request.
            </motion.p>
            <motion.div className="hero-actions" variants={rise}>
              <Button size="lg" onClick={start}>
                Start free <ArrowRight size={17} />
              </Button>
              <Button size="lg" variant="outline" nativeButton={false} render={<a href="#how" />}>
                See how it works
              </Button>
            </motion.div>
          </div>
        </div>
        <motion.div
          className="stage"
          variants={{
            hidden: { opacity: 0, y: 56, scale: 0.975, filter: "blur(14px)" },
            show: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { duration: 0.95, ease } },
          }}
        >
          <ArgotApp boot={reduce ? 0 : 1750} />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* A button that has to hold its label in every language. */
const fits = [
  { code: "de", name: "Deutsch", naive: "Weiter zur Zahlungsabwicklung", fit: "Weiter zur Zahlung", limit: 20 },
  { code: "fr", name: "Français", naive: "Continuer vers le paiement", fit: "Passer au paiement", limit: 20 },
  { code: "es", name: "Español", naive: "Continuar con el proceso de pago", fit: "Ir al pago", limit: 20 },
  { code: "ja", name: "日本語", naive: "お支払い手続きに進んでください", fit: "お支払いへ進む", limit: 10 },
];
function FitDemo() {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(true);
  const item = fits[i];
  const label = on ? item.fit : item.naive;
  const length = Array.from(label).length;
  return (
    <div className="fitdemo">
      <div className="fit-controls">
        <div className="seg" role="group" aria-label="Language of the button">
          {fits.map((f, n) => (
            <button key={f.code} type="button" aria-pressed={i === n} onClick={() => setI(n)}>
              {i === n && <Pill id="fit-pill" />}
              <span className="mono">{f.code}</span>
            </button>
          ))}
        </div>
        <button type="button" className="switch" role="switch" aria-checked={on} onClick={() => setOn((v) => !v)}>
          <span className="switch-track">
            <motion.i layout transition={spring} />
          </span>
          Argot
        </button>
      </div>
      <div className="fit-screen" data-ok={on}>
        <p className="fit-total">
          <span>Total</span>
          <b>$48.00</b>
        </p>
        <p className="fit-button" lang={item.code}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </p>
        <p className="fit-status mono" aria-live="polite">
          {length}/{item.limit} characters · {on ? "fits" : "clipped"}
        </p>
      </div>
    </div>
  );
}

/* Plural forms follow the number, in each language's own rules. */
const plural = {
  en: (n: number) => `You have ${n} new ${n === 1 ? "message" : "messages"}`,
  fr: (n: number) => `Vous avez ${n} ${n < 2 ? "nouveau message" : "nouveaux messages"}`,
  ru: (n: number) => {
    const d = n % 10;
    const h = n % 100;
    if (d === 1 && h !== 11) return `У вас ${n} новое сообщение`;
    if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return `У вас ${n} новых сообщения`;
    return `У вас ${n} новых сообщений`;
  },
};
function Plurals() {
  const [n, setN] = useState(3);
  return (
    <div className="plurals">
      <div className="stepper" role="group" aria-label="Number of messages">
        <button type="button" aria-label="One less" onClick={() => setN((v) => Math.max(1, v - 1))} disabled={n <= 1}>
          <Minus size={15} />
        </button>
        <b className="mono">
          <NumberFlow value={n} />
        </b>
        <button type="button" aria-label="One more" onClick={() => setN((v) => Math.min(25, v + 1))} disabled={n >= 25}>
          <Plus size={15} />
        </button>
      </div>
      <ul aria-live="polite">
        {(["en", "fr", "ru"] as const).map((code) => (
          <li key={code} lang={code}>
            <span className="code mono" style={{ "--c": `var(--${code})` } as React.CSSProperties}>
              {code}
            </span>
            {plural[code](n)}
          </li>
        ))}
      </ul>
    </div>
  );
}

const steps = [
  {
    title: "Merge as usual",
    text: "Your team writes English and merges. Argot notices the new and changed keys in the diff, and nothing else.",
  },
  {
    title: "Argot reads the screen",
    text: "It looks at where each string lives: a button, a banner, an error. Then it translates with your glossary and your tone.",
  },
  {
    title: "A pull request comes back",
    text: "One commit per language, with length checks and variables verified. You review it like any other change.",
  },
];

const glossary = [
  ["Workspace", "Espace de travail"],
  ["Trial", "Essai"],
  ["Streak", "Série"],
  ["Kettle Pro", "Kettle Pro"],
];

const native = [
  ["Français", "French", "fr"],
  ["Deutsch", "German", "de"],
  ["日本語", "Japanese", "ja"],
  ["Español", "Spanish", "es"],
  ["한국어", "Korean", "ko"],
  ["Português", "Portuguese", "pt"],
  ["Italiano", "Italian", "it"],
  ["Nederlands", "Dutch", "nl"],
  ["Polski", "Polish", "pl"],
  ["Türkçe", "Turkish", "tr"],
  ["Svenska", "Swedish", "sv"],
  ["Ελληνικά", "Greek", "el"],
  ["Українська", "Ukrainian", "uk"],
  ["中文", "Chinese", "zh"],
  ["العربية", "Arabic", "ar"],
  ["עברית", "Hebrew", "he"],
  ["हिन्दी", "Hindi", "hi"],
  ["ไทย", "Thai", "th"],
  ["Tiếng Việt", "Vietnamese", "vi"],
  ["Bahasa Indonesia", "Indonesian", "id"],
  ["Čeština", "Czech", "cs"],
  ["Suomi", "Finnish", "fi"],
  ["Norsk", "Norwegian", "no"],
  ["Română", "Romanian", "ro"],
];
const hues = ["fr", "de", "es", "ja", "pt", "ko"];

function Marquee({ items, reverse }: { items: string[][]; reverse?: boolean }) {
  return (
    <div className="marquee" data-reverse={reverse}>
      {[0, 1].map((copy) => (
        <ul key={copy} aria-hidden={copy === 1}>
          {items.map(([name, english, code], i) => (
            <li key={code} lang={code} dir="auto" title={english} style={{ "--c": `var(--${hues[i % hues.length]})` } as React.CSSProperties}>
              <i /> {name}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

const stats = [
  { value: 40, suffix: "", label: "languages, right-to-left included" },
  { value: 6, suffix: " min", label: "from merge to translated pull request" },
  { value: 98, suffix: "%", label: "of strings accepted without an edit" },
];
const teams = ["Kettle", "Pinecrest", "Odd Lot", "Tidewater", "Fennel", "Marrow"];

const plans = [
  {
    name: "Starter",
    monthly: 0,
    yearly: 0,
    note: "For a side project that wants a second language.",
    features: ["2 languages", "500 strings", "Pull requests on one repository"],
  },
  {
    name: "Team",
    monthly: 59,
    yearly: 49,
    note: "For a product that ships every week.",
    features: ["12 languages", "10,000 strings", "Glossary and tone of voice", "Screen context for every string", "Reviewer seats included"],
    featured: true,
  },
  {
    name: "Scale",
    monthly: 229,
    yearly: 189,
    note: "For every market at once.",
    features: ["All 40 languages", "Unlimited strings", "Right-to-left checks", "Review rules per market"],
  },
];

const faq = [
  {
    q: "Is this machine translation with a new name?",
    a: "Argot translates each string with what a translator would ask for: the screen it sits on, the kind of element, the length it must fit, your glossary and your tone. That context is what makes the difference between a correct sentence and the right one.",
  },
  {
    q: "What happens to variables like {name}?",
    a: "They are locked. Argot moves them where the language needs them and checks that every one of them is still there before it opens the pull request.",
  },
  {
    q: "Can a person review before anything ships?",
    a: "Yes. Nothing is merged for you. The pull request waits for your review, and you can ask Argot to send only the strings it was less sure about to a reviewer.",
  },
  {
    q: "Which file formats does it read?",
    a: "In this concept: JSON, YAML, .strings, .xcstrings, Android XML, .po and ARB. It writes back in the same format, with your key order untouched.",
  },
  {
    q: "Is Argot a real product?",
    a: "No. This page is a design concept. The teams, the figures and the prices are invented, and the demo runs on a handful of prepared strings.",
  },
];

/* Footer wordmark: every letter runs through other scripts before it settles. */
const SCRAMBLE = [
  ["あ", "Α", "아", "Ä", "A"],
  ["г", "ρ", "ř", "я", "r"],
  ["γ", "ğ", "ギ", "ģ", "g"],
  ["お", "ø", "ο", "ö", "o"],
  ["て", "τ", "ť", "т", "t"],
];
function Wordmark({ play }: { play: boolean }) {
  const reduce = usePrefersReducedMotion();
  const [tick, setTick] = useState(0);
  const last = 6 + (SCRAMBLE.length - 1) * 4;
  useEffect(() => {
    if (!play || reduce) return;
    const id = window.setInterval(() => setTick((t) => (t >= last ? t : t + 1)), 85);
    return () => window.clearInterval(id);
  }, [play, reduce, last]);
  return (
    <p className="wordmark" aria-label="Argot">
      <Mark />
      {SCRAMBLE.map((set, i) => {
        const settled = reduce || tick >= 6 + i * 4;
        return (
          <span key={i} aria-hidden="true" data-settled={settled}>
            {settled ? set[set.length - 1] : set[(tick + i) % (set.length - 1)]}
          </span>
        );
      })}
    </p>
  );
}

function Footer() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  return (
    <footer className="footer" ref={ref}>
      <motion.div className="wrap" variants={cascade(0, 0.1)} initial="hidden" animate={inView ? "show" : "hidden"}>
        <div className="footer-lead">
          <motion.h2 variants={rise}>
            Your next release,
            <br />
            already translated.
          </motion.h2>
          <motion.div className="footer-cta" variants={rise}>
            <p>Connect a repository once. Argot keeps every language level with English from then on.</p>
            <div className="hero-actions">
              <Button onClick={start}>
                Start free <ArrowRight size={16} />
              </Button>
              <Button variant="outline" nativeButton={false} render={<a href="#pricing" />}>
                See pricing
              </Button>
            </div>
          </motion.div>
        </div>
        <motion.div
          className="mega"
          variants={{
            hidden: { opacity: 0, y: 40 },
            show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
          }}
        >
          <Wordmark play={inView} />
        </motion.div>
        <motion.div className="footer-cols" variants={cascade(0.1, 0.09)}>
          <motion.div className="footer-brand" variants={rise}>
            <a href="#top" className="brand">
              <Mark /> Argot
            </a>
            <p>The localization agent that keeps every language level with English.</p>
            <p className="status">
              <i /> 40 languages in sync
            </p>
          </motion.div>
          <motion.nav aria-label="Product" variants={rise}>
            <p>Product</p>
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </motion.nav>
          <motion.nav aria-label="Try the demos" variants={rise}>
            <p>Try it</p>
            <a href="#top">Change the tone</a>
            <a href="#top">Add a language</a>
            <a href="#features">Fit a button</a>
            <a href="#features">Count plurals</a>
          </motion.nav>
          <motion.nav aria-label="Project" variants={rise}>
            <p>Project</p>
            <a href={source("argot")}>
              Source code <ArrowUpRight size={13} />
            </a>
            <a href={LN}>
              Made by LN <ArrowUpRight size={13} />
            </a>
            <a href={SUPPORT}>
              Support <ArrowUpRight size={13} />
            </a>
            <a href="#faq">FAQ</a>
          </motion.nav>
        </motion.div>
        <motion.div variants={rise}>
          <Credit slug="argot" name="Argot" note="The teams, the figures and the prices are invented." />
        </motion.div>
      </motion.div>
    </footer>
  );
}

export default function Argot() {
  const [menu, setMenu] = useState(false);
  const [yearly, setYearly] = useState(true);
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <motion.header
        className="header"
        initial={{ opacity: 0, y: -14, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.6, ease }}
      >
        <div className="wrap header-in">
          <a href="#top" className="brand">
            <Mark /> Argot
          </a>
          <nav className="nav-links" aria-label="Main">
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="nav-right">
            <button type="button" className="text-button nav-extra" onClick={start}>
              Sign in
            </button>
            <Button size="sm" className="nav-extra" onClick={start}>
              Start free
            </Button>
            <button type="button" className="menu-button" aria-label="Open menu" onClick={() => setMenu(true)}>
              <span />
            </button>
          </div>
        </div>
      </motion.header>
      <MobileMenu
        open={menu}
        onOpenChange={setMenu}
        name="Argot"
        tagline="Write it once. Ship it in every language."
        links={links}
        cta="Start free"
        onCta={start}
      />

      <main id="main">
        <Hero />

        <section className="band">
          <div className="wrap">
            <div className="teams">
              <p>Shipping in more languages this quarter</p>
              <ul>
                {teams.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <dl className="stats">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt>
                    <CountIn value={s.value} suffix={s.suffix} />
                  </dt>
                  <dd>{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section" id="how">
          <div className="wrap">
            <div className="head">
              <p className="eyebrow mono">How it works</p>
              <h2>Translation becomes one more check on the pull request.</h2>
            </div>
            <ol className="steps">
              <motion.li initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.6, ease }}>
                <div className="step-art">
                  <div className="diff mono" aria-hidden="true">
                    <p className="diff-file">locales/en.json</p>
                    <p data-add="true">+ &quot;settings.save&quot;: &quot;Save your changes&quot;,</p>
                    <p data-add="true">+ &quot;cart.empty&quot;: &quot;Your cart is empty&quot;,</p>
                    <p>&nbsp; &quot;auth.forgot&quot;: &quot;Forgot your password?&quot;</p>
                  </div>
                </div>
                <span className="step-n mono">01</span>
                <h3>{steps[0].title}</h3>
                <p>{steps[0].text}</p>
              </motion.li>
              <motion.li initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.6, ease, delay: 0.1 }}>
                <div className="step-art">
                  <div className="context" aria-hidden="true">
                    <p className="context-title">Settings</p>
                    <span className="context-line" />
                    <span className="context-line" data-short="true" />
                    <p className="context-button">Save your changes</p>
                    <ul className="mono">
                      <li>Button</li>
                      <li>32 chars</li>
                      <li>Formal</li>
                    </ul>
                  </div>
                </div>
                <span className="step-n mono">02</span>
                <h3>{steps[1].title}</h3>
                <p>{steps[1].text}</p>
              </motion.li>
              <motion.li initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.6, ease, delay: 0.2 }}>
                <div className="step-art">
                  <div className="pr" aria-hidden="true">
                    <p className="pr-title">
                      <GitPullRequest size={15} /> Translate release 4.2 <span className="mono">#482</span>
                    </p>
                    <ul className="mono">
                      {["fr", "de", "ja"].map((code) => (
                        <li key={code}>
                          locales/{code}.json <span>+128</span>
                        </li>
                      ))}
                    </ul>
                    <p className="pr-checks">
                      <Check size={14} strokeWidth={3} /> Lengths, variables and glossary checked
                    </p>
                  </div>
                </div>
                <span className="step-n mono">03</span>
                <h3>{steps[2].title}</h3>
                <p>{steps[2].text}</p>
              </motion.li>
            </ol>
          </div>
        </section>

        <section className="section" id="features">
          <div className="wrap">
            <div className="head split">
              <div>
                <p className="eyebrow mono">Features</p>
                <h2>The details a translator would ask about.</h2>
              </div>
              <p className="lede">A sentence can be correct and still be wrong for the screen. Argot checks the things that break a release in another language.</p>
            </div>
            <div className="bento">
              <article className="tile tile-wide">
                <div>
                  <h3>It fits the button</h3>
                  <p>German runs a third longer than English. Argot knows the space each label has, and rewrites until it fits. Switch it off to see the difference.</p>
                </div>
                <FitDemo />
              </article>
              <article className="tile">
                <h3>A glossary that holds</h3>
                <p>Product names and chosen terms are locked, in every string and every release.</p>
                <ul className="glossary" aria-hidden="true">
                  {glossary.map(([en, fr]) => (
                    <li key={en}>
                      <Lock size={12} /> <span>{en}</span> <span>{fr}</span>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="tile">
                <h3>Plurals by the rules</h3>
                <p>One, few, many: each language counts in its own way. Change the number.</p>
                <Plurals />
              </article>
              <article className="tile">
                <h3>Variables stay whole</h3>
                <p>Placeholders move to where the grammar wants them and are never translated.</p>
                <ul className="vars" aria-hidden="true">
                  <li lang="en">{tokens("Welcome back, {name}")}</li>
                  <li lang="ja">{tokens("おかえりなさい、{name}さん")}</li>
                  <li lang="ko">{tokens("{name} 님, 다시 오신 것을 환영합니다")}</li>
                </ul>
              </article>
              <article className="tile tile-ink">
                <h3>People where it matters</h3>
                <p>Argot flags the strings it is less sure about, so reviewers read three lines and not the whole file.</p>
                <p className="review" aria-hidden="true">
                  <b>
                    <CountIn value={3} />
                  </b>
                  <span>of 128 strings sent to a reviewer</span>
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section langs" id="languages">
          <div className="wrap">
            <div className="head center">
              <p className="eyebrow mono">Languages</p>
              <h2>Forty languages. One merge.</h2>
              <p className="lede">Add a market by adding a line to a config file. Argot back-fills every existing string and keeps up from there.</p>
            </div>
          </div>
          <Marquee items={native.slice(0, 12)} />
          <Marquee items={native.slice(12)} reverse />
        </section>

        <section className="section" id="pricing">
          <div className="wrap">
            <div className="head split">
              <div>
                <p className="eyebrow mono">Pricing</p>
                <h2>Priced per product, not per word.</h2>
              </div>
              <div className="billing">
                <div className="seg" role="group" aria-label="Billing period">
                  {[true, false].map((y) => (
                    <button key={String(y)} type="button" aria-pressed={yearly === y} onClick={() => setYearly(y)}>
                      {yearly === y && <Pill id="billing-pill" />}
                      <span>{y ? "Yearly" : "Monthly"}</span>
                    </button>
                  ))}
                </div>
                <p className="fine">Prices are invented for this concept. Nothing is billed.</p>
              </div>
            </div>
            <div className="plans">
              {plans.map((p) => (
                <article className="plan" key={p.name} data-featured={p.featured ?? false}>
                  <p className="plan-name">{p.name}</p>
                  <p className="price">
                    <NumberFlow value={yearly ? p.yearly : p.monthly} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} locales="en-US" />
                    <span>a month</span>
                  </p>
                  <p className="plan-note">{p.note}</p>
                  <Button variant={p.featured ? "default" : "outline"} onClick={start}>
                    {p.monthly === 0 ? "Start free" : `Choose ${p.name}`}
                  </Button>
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>
                        <Check size={15} strokeWidth={2.6} /> {f}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap faq-grid">
            <div className="head">
              <p className="eyebrow mono">FAQ</p>
              <h2>Questions before the first merge.</h2>
            </div>
            <Faq items={faq} />
          </div>
        </section>
      </main>

      <Footer />
      <Toaster />
    </MotionConfig>
  );
}
