"use client";
import { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, MotionConfig, motion, useInView } from "motion/react";
import {
  ArrowRight,
  Bookmark,
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudSun,
  ListOrdered,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Pill, useActiveSection, usePrefersReducedMotion } from "@/components/motion-kit";
import { Credit, Faq, MobileMenu, concept } from "@/components/kit";

const ease = [0.2, 0.7, 0.2, 1] as const;
const start = () =>
  concept("Inkling", "There is no notebook to open yet. The page in the hero is real though: pick a sky and write your three lines.");

/* Load-in: every block arrives slightly low and settles, one after the other. */
const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};
const cascade = (delayChildren = 0, staggerChildren = 0.08) => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
});
const inView = { once: true, margin: "0px 0px -12% 0px" } as const;

/* The margin of the notebook is the menu: these are its entries. */
const pages = [
  { id: "today", label: "today" },
  { id: "method", label: "the method" },
  { id: "thread", label: "the thread" },
  { id: "questions", label: "questions" },
  { id: "letters", label: "letters" },
  { id: "price", label: "price" },
  { id: "answers", label: "answers" },
];

type SkyId = "clear" | "bright" | "overcast" | "drizzle" | "storm";
const skies: { id: SkyId; label: string; icon: LucideIcon; paper: string; sample: string }[] = [
  { id: "clear", label: "Clear", icon: Sun, paper: "#fffceb", sample: "Clear and a little windy. I finished the thing I kept avoiding and it was smaller than I thought. Early night." },
  { id: "bright", label: "Bright", icon: CloudSun, paper: "#fffef6", sample: "Sun between meetings. Good coffee with Ade, one hard email still unsent. I will write it before lunch, not after." },
  { id: "overcast", label: "Overcast", icon: Cloud, paper: "#fffefa", sample: "Grey, but not heavy. I slept badly and the walk at lunch helped more than the coffee did. Asking for one quiet hour." },
  { id: "drizzle", label: "Drizzle", icon: CloudDrizzle, paper: "#f6f9fd", sample: "Light rain since morning. Missing home a bit, nothing is wrong exactly. Soup tonight and a call to Mum." },
  { id: "storm", label: "Storm", icon: CloudLightning, paper: "#f0f3fa", sample: "Loud in here today. Too many tabs open in my head. One thing only: send the invoice. The rest can wait." },
];
const skyIcon: Record<SkyId, LucideIcon> = { clear: Sun, bright: CloudSun, overcast: Cloud, drizzle: CloudDrizzle, storm: CloudLightning };

/* A week of pages. Words in [brackets] belong to a thread Inkling can pick up. */
type ThreadId = "walk" | "lunch";
const week: { day: string; sky: SkyId; text: string }[] = [
  { day: "Mon", sky: "clear", text: "Long [walk] before work. Said no to one thing." },
  { day: "Tue", sky: "overcast", text: "Grey. Slept badly, skipped [lunch], snapped at Jo." },
  { day: "Wed", sky: "drizzle", text: "Drizzle all day. Called Mum anyway. Glad I did." },
  { day: "Thu", sky: "clear", text: "[Lunch] [walk] with Ade. The pitch went fine." },
  { day: "Fri", sky: "storm", text: "Stormy. Too much coffee, no [lunch] again." },
  { day: "Sat", sky: "clear", text: "Market, then a slow [walk] home. Light." },
];
const threads: Record<ThreadId, { count: number; note: string; before: string; after: string }> = {
  walk: {
    count: 3,
    note: "three walks, three clear days",
    before: "You wrote the word",
    after: "on Monday, Thursday and Saturday: your three clear days. On the two rough ones you skipped lunch. No advice. Just noticing.",
  },
  lunch: {
    count: 3,
    note: "two skipped, one shared",
    before: "You wrote the word",
    after: "three times this week. Twice it was a lunch you skipped, on your two roughest days. The one you kept came with a walk and a pitch that went fine. No advice. Just noticing.",
  },
};

const shelves = {
  Mornings: [
    ["What would make today feel finished by six?", "Mondays"],
    ["What are you carrying that is not yours to carry?", "any day"],
    ["Who do you want to go easy on today?", "any day"],
    ["What is the smallest version of the big thing?", "Fridays"],
  ],
  "Hard days": [
    ["What happened, in one plain sentence?", "when it rains"],
    ["What did you need that you did not ask for?", "when it rains"],
    ["What would you say to a friend on a day like this?", "storms"],
    ["What can honestly wait until tomorrow?", "storms"],
  ],
  Decisions: [
    ["What are you pretending not to know?", "on request"],
    ["Which choice would you be glad to explain in a year?", "on request"],
    ["What does the careful you want? And the curious one?", "on request"],
    ["If it goes wrong, what do you still keep?", "on request"],
  ],
  Thanks: [
    ["What turned out better than you expected?", "Sundays"],
    ["Who made today lighter, and do they know?", "Sundays"],
    ["Which ordinary thing would you miss most?", "any day"],
    ["What did your body do well today?", "any day"],
  ],
} as const;
type Shelf = keyof typeof shelves;

const letters = [
  { tone: "yellow", quote: "I gave up on every journal by February. Three lines I can do, even on nights.", who: "Odile R., night nurse", page: "page 211" },
  { tone: "paper", quote: "The Sunday letter told me I write about my sister every time it rains. So I called her.", who: "Tomás B., carpenter", page: "page 94" },
  { tone: "blue", quote: "It has never once told me how many days I missed. That is why I came back.", who: "Priya N., teacher", page: "page 302" },
];

const answers = [
  { q: "Can I write more than three lines?", a: "No, and that is on purpose. The limit is what makes a page possible on a bad day. If you need more room, tomorrow has another page." },
  { q: "Who can read my pages?", a: "Only you. Pages are encrypted on your device before they sync, and the Sunday letter is put together on the device too. We could not read them if we wanted to." },
  { q: "What happens if I miss a day?", a: "Nothing. The page stays blank, the notebook does not count it, and the next question arrives as usual." },
  { q: "Where do the questions come from?", a: "People write and edit them, 365 to a notebook. None are generated, and none repeat within a year." },
  { q: "Is Inkling a kind of therapy?", a: "No. It is a notebook. If things feel heavy, please talk to someone you trust or to a professional." },
];

/** Today's date and page number, read after hydration so server and client agree. */
function useToday() {
  const [today, setToday] = useState({ stamp: "Tuesday 15 December · 07:30", page: 349 });
  useEffect(() => {
    const now = new Date();
    const stamp = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(now);
    const page = Math.min(365, Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 864e5));
    setToday({ stamp: `${stamp.replace(",", "")} · 07:30`, page });
  }, []);
  return today;
}

function Wordmark() {
  return (
    <a className="wordmark" href="#today" aria-label="Inkling, back to the first page">
      Inkling<i>.</i>
    </a>
  );
}

/* The hero: a page you can actually write on. Pick a sky, then answer in three lines. */
function Paper({ page }: { page: number }) {
  const reduced = usePrefersReducedMotion();
  const [sky, setSky] = useState<SkyId>("overcast");
  const [text, setText] = useState("");
  const [own, setOwn] = useState(false);
  const [lines, setLines] = useState(3);
  const [kept, setKept] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const current = skies.find((s) => s.id === sky) ?? skies[2];

  const lineHeight = () => parseFloat(getComputedStyle(area.current!).lineHeight) || 44;

  // Until the visitor writes, the page writes its own sample for the chosen sky.
  useEffect(() => {
    const el = area.current;
    if (own || !el) return;
    // On a narrow page the sample loses its last sentences until it fits in three lines.
    let sample = current.sample;
    const sentences = sample.match(/[^.]+\./g) ?? [sample];
    for (let n = sentences.length; n > 0; n--) {
      sample = sentences.slice(0, n).join("").trim();
      el.value = sample;
      if (el.scrollHeight <= lineHeight() * 3 + 4) break;
    }
    el.value = "";
    if (reduced) {
      setText(sample);
      return;
    }
    let i = 0;
    setText("");
    const timer = window.setInterval(() => {
      i += 2;
      setText(sample.slice(0, i));
      if (i >= sample.length) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [current.sample, own, reduced]);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    setLines(text.trim() ? Math.max(1, Math.min(3, Math.round(el.scrollHeight / lineHeight()))) : 0);
  }, [text]);

  return (
    <motion.div className="paper" variants={rise} style={{ ["--paper" as string]: current.paper }}>
      <div className="paper-top mono">
        <span>Today&apos;s question</span>
        <span>p. {page}</span>
      </div>
      <h2 className="paper-q">If your mind had a weather forecast today, what would it say?</h2>
      <div className="skies" role="group" aria-label="Pick a sky">
        {skies.map((s) => (
          <button
            key={s.id}
            type="button"
            className="sky"
            aria-pressed={s.id === sky}
            onClick={() => {
              setSky(s.id);
              setKept(false);
            }}
          >
            <s.icon size={19} strokeWidth={1.8} aria-hidden="true" />
            {s.label}
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="lines">
        Your three lines
      </label>
      <textarea
        id="lines"
        ref={area}
        className="lines"
        rows={3}
        spellCheck={false}
        value={text}
        placeholder="Three lines. Go on."
        onFocus={() => setOwn(true)}
        onChange={(event) => {
          const el = event.currentTarget;
          // The page stops you at line three.
          if (el.scrollHeight > lineHeight() * 3 + 4) {
            el.value = text;
            return;
          }
          setOwn(true);
          setKept(false);
          setText(el.value);
        }}
      />
      <div className="paper-foot">
        <span className="mono" aria-live="polite">
          {lines} of 3 lines · kept on this device
        </span>
        <div className="paper-actions">
          {own && (
            <button
              type="button"
              className="link"
              onClick={() => {
                setOwn(false);
                setKept(false);
              }}
            >
              Show the sample
            </button>
          )}
          <Button
            size="sm"
            className="keep"
            onClick={() => {
              setKept(true);
              concept("Inkling", "Your page stays in this tab only: nothing is saved and nothing leaves the browser.");
            }}
          >
            Keep this page
          </Button>
        </div>
      </div>
      <AnimatePresence>
        {kept && (
          <motion.span
            className="stamp mono"
            initial={{ opacity: 0, scale: 1.5, rotate: -18 }}
            animate={{ opacity: 1, scale: 1, rotate: -9 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", bounce: 0.35, duration: 0.5 }}
            aria-hidden="true"
          >
            kept · p. {page}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* A day's line, with the words of the picked thread run over with a marker. */
function Line({ text, thread, on }: { text: string; thread: ThreadId; on: boolean }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, i) => {
        if (!part.startsWith("[")) return part;
        const word = part.slice(1, -1);
        return (
          <mark key={i} data-on={on && word.toLowerCase() === thread}>
            {word}
          </mark>
        );
      })}
    </>
  );
}

function Thread() {
  const [thread, setThread] = useState<ThreadId>("walk");
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -25% 0px" });
  const letter = threads[thread];
  return (
    <section className="page" id="thread" aria-labelledby="thread-title">
      <motion.div className="page-head" variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
        <motion.h2 id="thread-title" variants={rise}>
          On Sunday, it reads the week back to you.
        </motion.h2>
        <motion.div className="page-side" variants={rise}>
          <p>Pick a word and watch Inkling follow it through the week.</p>
          <div className="chips" role="group" aria-label="Thread to follow">
            {(Object.keys(threads) as ThreadId[]).map((id) => (
              <button key={id} type="button" className="chip" aria-pressed={id === thread} onClick={() => setThread(id)}>
                {id === thread && <Pill id="thread-pill" />}
                <span>
                  {id} <i className="mono">×{threads[id].count}</i>
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <div className="week" ref={ref}>
        {week.map((d, i) => {
          const Icon = skyIcon[d.sky];
          return (
            <motion.article
              key={d.day}
              className="day"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={inView}
              transition={{ duration: 0.5, ease, delay: i * 0.05 }}
            >
              <p className="day-top mono">
                {d.day} <Icon size={17} strokeWidth={1.8} aria-label={d.sky} />
              </p>
              <p className="day-line hand">
                <Line text={d.text} thread={thread} on={seen} />
              </p>
            </motion.article>
          );
        })}
        <motion.article
          className="day day-sun"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={inView}
          transition={{ duration: 0.5, ease, delay: 0.3 }}
        >
          <p className="day-top mono">Sun</p>
          <p className="day-ready">Your letter is ready.</p>
        </motion.article>
      </div>

      <div className="letter">
        <div className="letter-body">
          <p className="mono letter-kicker">The thread · week 50</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={thread}
              className="letter-text"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease }}
            >
              {letter.before} <mark data-on={seen}>{thread}</mark> {letter.after}
            </motion.p>
          </AnimatePresence>
          <p className="hand letter-sign">Inkling</p>
        </div>
        <div className="letter-notes">
          <p>
            <b>It quotes, it never scores.</b>No mood graph, no wellness number. Only your own sentences, set side by side.
          </p>
          <p>
            <b>Written on your device.</b>The letter is put together on your phone. Your pages stay encrypted, and we cannot read them.
          </p>
        </div>
        <p className="margin-note hand" aria-hidden="true">
          {letter.note}
        </p>
      </div>
    </section>
  );
}

function Questions() {
  const [shelf, setShelf] = useState<Shelf>("Mornings");
  const [folded, setFolded] = useState<string[]>([]);
  const toggle = (q: string) => setFolded((list) => (list.includes(q) ? list.filter((x) => x !== q) : [...list, q]));
  return (
    <section className="page" id="questions" aria-labelledby="questions-title">
      <motion.div className="page-head" variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
        <motion.h2 id="questions-title" variants={rise}>
          Questions worth a page.
        </motion.h2>
        <motion.div className="chips" variants={rise} role="group" aria-label="Shelves of questions">
          {(Object.keys(shelves) as Shelf[]).map((name) => (
            <button key={name} type="button" className="chip" aria-pressed={name === shelf} onClick={() => setShelf(name)}>
              {name === shelf && <Pill id="shelf-pill" />}
              <span>{name}</span>
            </button>
          ))}
        </motion.div>
      </motion.div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.ol
          key={shelf}
          className="questions"
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          variants={cascade(0, 0.05)}
        >
          {shelves[shelf].map(([q, when], i) => {
            const on = folded.includes(q);
            return (
              <motion.li key={q} variants={rise} data-folded={on}>
                <span className="mono q-no">No. {String(i + 1).padStart(2, "0")}</span>
                <p className="q-text">{q}</p>
                <span className="mono q-when">{when}</span>
                <button type="button" className="fold" aria-pressed={on} aria-label={`${on ? "Unfold" : "Fold the corner on"}: ${q}`} onClick={() => toggle(q)}>
                  <Bookmark size={18} strokeWidth={1.8} fill={on ? "currentColor" : "none"} aria-hidden="true" />
                </button>
              </motion.li>
            );
          })}
        </motion.ol>
      </AnimatePresence>
      <p className="small" aria-live="polite">
        365 questions in every notebook, written by people, never generated.{" "}
        {folded.length > 0
          ? `${folded.length} ${folded.length === 1 ? "corner" : "corners"} folded: Inkling will ask ${folded.length === 1 ? "that one" : "those"} first.`
          : "Fold the corner of one and it comes first."}
      </p>
    </section>
  );
}

function Price() {
  const [yearly, setYearly] = useState(false);
  return (
    <section className="page" id="price" aria-labelledby="price-title">
      <motion.div className="page-head" variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
        <motion.h2 id="price-title" variants={rise}>
          Two notebooks. One of them is free.
        </motion.h2>
        <motion.div className="chips" variants={rise} role="group" aria-label="Billing">
          {[false, true].map((value) => (
            <button key={String(value)} type="button" className="chip" aria-pressed={yearly === value} onClick={() => setYearly(value)}>
              {yearly === value && <Pill id="billing-pill" />}
              <span>{value ? "By the year" : "By the month"}</span>
            </button>
          ))}
        </motion.div>
      </motion.div>
      <div className="covers">
        <article className="cover">
          <div>
            <p className="mono cover-kind">Paperback</p>
            <p className="cover-price">Free</p>
          </div>
          <ul>
            <li>One notebook of 365 pages</li>
            <li>A question every morning</li>
            <li>Three lines, then it closes</li>
            <li>Export everything as plain text</li>
          </ul>
          <Button variant="outline" onClick={start}>
            Open the paperback
          </Button>
        </article>
        <article className="cover cover-hard">
          <div>
            <p className="mono cover-kind">Hardcover</p>
            <p className="cover-price">
              <NumberFlow value={yearly ? 3 : 4} prefix="$" locales="en-US" />
              <small>{yearly ? "a month, $36 billed once a year" : "a month"}</small>
            </p>
          </div>
          <ul>
            <li>As many notebooks as you fill</li>
            <li>The Sunday thread, every week</li>
            <li>Four shelves of questions to choose from</li>
            <li>Your year printed as a real book, once</li>
          </ul>
          <Button className="button-mark" onClick={start}>
            Start the hardcover
          </Button>
        </article>
      </div>
      <p className="small">
        Private by default: pages are encrypted on your device and we cannot read them. Inkling is a notebook, not therapy. If things feel heavy, please talk to someone you
        trust.
      </p>
    </section>
  );
}

export default function Inkling() {
  const { active, select } = useActiveSection(
    pages.map((p) => p.id),
    180,
  );
  const [menu, setMenu] = useState(false);
  const today = useToday();
  const current = active ?? "today";

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="book">
        <aside className="margin">
          <div className="margin-inner">
            <Wordmark />
            <nav className="index" aria-label="Index">
              {pages.map((p, i) => (
                <a key={p.id} href={`#${p.id}`} aria-current={current === p.id ? "true" : undefined} onClick={() => select(p.id)}>
                  <span className="hand">
                    {p.label}
                    {current === p.id && <motion.i layoutId="pen" className="pen" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} aria-hidden="true" />}
                  </span>
                  <span className="mono">p.{i + 1}</span>
                </a>
              ))}
            </nav>
            <p className="mono margin-count">
              Notebook no. 2
              <br />
              page {today.page} of 365
            </p>
          </div>
        </aside>

        <main id="main" className="pages">
          <section className="page page-first" id="today" aria-labelledby="today-title">
            <motion.div variants={cascade(0.05, 0.09)} initial="hidden" animate="show">
              <motion.div className="topline" variants={rise}>
                <Wordmark />
                <p className="mono stamp-date">{today.stamp}</p>
                <div className="topline-actions">
                  <button type="button" className="link" onClick={start}>
                    Sign in
                  </button>
                  <Button size="sm" onClick={start}>
                    Start writing
                  </Button>
                </div>
              </motion.div>
              <motion.h1 id="today-title" variants={rise}>
                A journal that <span className="hl">asks first.</span>
              </motion.h1>
              <div className="hero">
                <motion.div className="hero-copy" variants={rise}>
                  <p className="lede">
                    One good question every morning. Three lines from you. On Sunday, Inkling reads the week back and shows you the thread running through it.
                  </p>
                  <div className="hero-actions">
                    <Button size="lg" onClick={() => document.getElementById("lines")?.focus()}>
                      Start today&apos;s page
                    </Button>
                    <Button size="lg" variant="outline" nativeButton={false} render={<a href="#thread" />}>
                      Read a sample week
                    </Button>
                  </div>
                  <p className="small">Free for your first notebook. No streaks, no feed, nobody else reading.</p>
                  <p className="hand nudge" aria-hidden="true">
                    go on, pick a sky <ArrowRight size={22} strokeWidth={1.8} />
                  </p>
                </motion.div>
                <Paper page={today.page} />
              </div>
            </motion.div>
          </section>

          <section className="page" id="method" aria-labelledby="method-title">
            <motion.div variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
              <motion.h2 id="method-title" variants={rise}>
                Three lines a day. That is the whole method.
              </motion.h2>
              <div className="cards">
                {[
                  ["07:30 · one question", "It asks. You don’t face a blank page.", "A single question arrives when you wake up. Never a list to work through, and never the same one twice in a year."],
                  ["07:34 · three lines", "The page stops you at line three.", "Short enough for a bad day, long enough to be honest. When the lines are full, the notebook closes itself."],
                  ["Sunday · the thread", "Once a week, it writes back.", "Inkling rereads your seven pages and sends a short letter: what kept coming up, quoted in your own words."],
                ].map(([kicker, title, body]) => (
                  <motion.article key={kicker} className="card" variants={rise}>
                    <p className="mono card-kicker">{kicker}</p>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </motion.article>
                ))}
              </div>
            </motion.div>
          </section>

          <Thread />
          <Questions />

          <section className="page" id="letters" aria-labelledby="letters-title">
            <motion.div variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
              <motion.h2 id="letters-title" variants={rise}>
                From people who had quit every other journal.
              </motion.h2>
              <div className="postcards">
                {letters.map((l) => (
                  <motion.figure key={l.who} className="postcard" data-tone={l.tone} variants={rise}>
                    <blockquote className="hand">{l.quote}</blockquote>
                    <figcaption className="mono">
                      {l.who} · {l.page}
                    </figcaption>
                  </motion.figure>
                ))}
              </div>
            </motion.div>
          </section>

          <Price />

          <section className="page" id="answers" aria-labelledby="answers-title">
            <motion.div variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
              <motion.h2 id="answers-title" variants={rise}>
                Before you turn the page.
              </motion.h2>
              <motion.div className="faq" variants={rise}>
                <Faq items={answers} />
              </motion.div>
            </motion.div>
          </section>

          <footer className="page page-last">
            <p className="hand goodbye">See you tomorrow morning.</p>
            <p className="colophon" aria-hidden="true">
              Inkling<i>.</i>
            </p>
            <Credit slug="inkling" name="Inkling" note="The pages, the people and their letters are invented, and nothing you write here leaves your browser." />
          </footer>
        </main>
      </div>

      <button type="button" className="index-button" onClick={() => setMenu(true)} aria-label="Open the index">
        <ListOrdered size={20} strokeWidth={1.8} aria-hidden="true" />
        Index
      </button>
      <MobileMenu
        open={menu}
        onOpenChange={setMenu}
        name="Inkling"
        tagline="A journal that asks first."
        links={pages.map((p, i) => ({ href: `#${p.id}`, label: `${p.label} · p.${i + 1}` }))}
        cta="Start writing"
        onCta={start}
      />
      <Toaster />
    </MotionConfig>
  );
}
