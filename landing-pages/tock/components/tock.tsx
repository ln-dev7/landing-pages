"use client";
import { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, MotionConfig, motion, useInView } from "motion/react";
import { ArrowRight, ArrowUpRight, Bell, Check, Globe, RotateCw, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { CountIn, Pill, spring, useActiveSection, usePrefersReducedMotion } from "@/components/motion-kit";
import { Credit, Faq, LN, SUPPORT, concept, source } from "@/components/kit";

const ease = [0.2, 0.7, 0.2, 1] as const;
const start = () => concept("Tock", "There is no account to create. Pick a schedule and move the slider instead.");
const two = (n: number) => String(n).padStart(2, "0");

/* Load-in: every block arrives blurred and slightly low, one after the other. */
const rise = {
  hidden: { opacity: 0, y: 18, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease } },
};
/* Scroll-in: the same rise, played once when the block comes into view. */
function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} transition={{ delay }}>
      {children}
    </motion.div>
  );
}
const tileIn = {
  hidden: { opacity: 0, y: 36, scale: 0.97, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { duration: 0.8, ease } },
};
const word = {
  hidden: { opacity: 0, y: "0.45em", rotate: 4, filter: "blur(14px)" },
  show: { opacity: 1, y: 0, rotate: 0, filter: "blur(0px)", transition: { duration: 0.85, ease } },
};
const cascade = (delayChildren = 0, staggerChildren = 0.08) => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
});

const sections = [
  { id: "top", label: "Overview" },
  { id: "runs", label: "Runs" },
  { id: "reliability", label: "Reliability" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
];

function Mark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M12 12V6.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 12l4.2 2.5" stroke="var(--red)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/* The clock, once the page is in the browser. Null on the server so both renders agree. */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/*
 * No header: the navigation is a dial that hangs from the top of the window.
 * Its labels sit on the arc and the dial turns until the current section is over the red index.
 * The scale is drawn from the same step as the labels: ten marks per section, so every label
 * stands on a long mark at every window width. The marks of the labels belong to their links.
 */
const marks = Array.from({ length: 121 }, (_, n) => n - 40);
function Dial({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  // A label reached with the keyboard may be out of sight: the dial turns to it while it has focus.
  const [focused, setFocused] = useState<number | null>(null);
  const index =
    focused ??
    Math.max(
      0,
      sections.findIndex((s) => s.id === active),
    );
  return (
    <nav className="dial" aria-label="Main" style={{ "--index": index } as React.CSSProperties}>
      <span className="dial-disc" aria-hidden="true" />
      <div className="dial-rot">
        <span className="dial-scale" aria-hidden="true">
          {marks.map((k) => {
            const long = k % 10 === 0;
            if (long && k >= 0 && k < sections.length * 10) return null;
            return <i key={k} style={{ "--k": k } as React.CSSProperties} data-size={long ? "long" : k % 5 === 0 ? "mid" : undefined} />;
          })}
        </span>
        {sections.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            style={{ "--i": i } as React.CSSProperties}
            aria-current={active === s.id ? "true" : undefined}
            onClick={() => onSelect(s.id)}
            onFocus={(e) => e.target.matches(":focus-visible") && setFocused(i)}
            onBlur={() => setFocused(null)}
          >
            {s.label}
          </a>
        ))}
      </div>
      <span className="dial-index" aria-hidden="true" />
    </nav>
  );
}

/* Schedules: 96 ticks, one per quarter of an hour. */
const presets = [
  { id: "quarter", label: "Every 15 minutes", cron: "*/15 * * * *", text: "At minutes 0, 15, 30 and 45 of every hour", monthly: 2880, lit: () => true },
  { id: "hourly", label: "Every hour", cron: "0 * * * *", text: "At the top of every hour", monthly: 720, lit: (i: number) => i % 4 === 0 },
  { id: "twice", label: "Twice a day", cron: "0 8,20 * * *", text: "At 08:00 and 20:00, every day", monthly: 60, lit: (i: number) => i === 32 || i === 80 },
  { id: "weekdays", label: "Weekdays at 9:00", cron: "0 9 * * 1-5", text: "At 09:00, Monday to Friday", monthly: 22, lit: (i: number) => i === 36 },
  { id: "nightly", label: "Every night at 2:30", cron: "30 2 * * *", text: "At 02:30, every day", monthly: 30, lit: (i: number) => i === 10 },
];
const fields = ["minute", "hour", "day", "month", "weekday"];
const jobSteps = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500];
const FREE = 100000;

function nextRun(preset: (typeof presets)[number], now: Date) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  for (let ahead = 0; ahead < 96 * 8; ahead++) {
    const slot = Math.floor(minutes / 15) + 1 + ahead;
    const day = (now.getDay() + Math.floor(slot / 96)) % 7;
    if (preset.id === "weekdays" && (day === 0 || day === 6)) continue;
    if (preset.lit(slot % 96)) return slot * 15 * 60 - (minutes * 60 + now.getSeconds());
  }
  return 0;
}
function countdown(seconds: number) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (d) return `${d} d ${two(h)} h`;
  if (h) return `${h} h ${two(m)} min`;
  return `${two(m)}:${two(s)}`;
}

function Composer({ now }: { now: Date | null }) {
  const [choice, setChoice] = useState(1);
  const [step, setStep] = useState(4);
  const preset = presets[choice];
  const jobs = jobSteps[step];
  const runs = preset.monthly * jobs;
  const billed = Math.max(0, runs - FREE);
  const price = (billed / 10000) * 0.2;
  const nowTick = now ? Math.floor((now.getHours() * 60 + now.getMinutes()) / 15) : -1;
  return (
    <div className="composer">
      <div className="pane">
        <p className="pane-label mono">Schedule</p>
        <div className="presets" role="radiogroup" aria-label="Schedule">
          {presets.map((p, i) => (
            <button key={p.id} type="button" role="radio" aria-checked={choice === i} onClick={() => setChoice(i)}>
              {choice === i && <Pill id="preset-pill" />}
              <span>{p.label}</span>
            </button>
          ))}
        </div>
        <p className="cron mono" aria-live="polite">
          <span className="sr-only">{preset.cron}</span>
          <span className="cron-fields" aria-hidden="true">
            {preset.cron.split(" ").map((f, n) => (
              <motion.span
                key={`${preset.id}-${n}`}
                data-f={n}
                initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.45, ease, delay: n * 0.05 }}
              >
                <b>{f}</b>
                <i>{fields[n]}</i>
              </motion.span>
            ))}
          </span>
          <small>{preset.text}</small>
        </p>
        <div className="day" aria-hidden="true">
          <div className="day-ticks">
            {Array.from({ length: 96 }, (_, i) => (
              <i key={i} style={{ "--i": i } as React.CSSProperties} data-lit={preset.lit(i)} data-now={i === nowTick} data-hour={i % 4 === 0} />
            ))}
          </div>
          <p className="mono">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00</span>
          </p>
        </div>
        <p className="next">
          <Timer size={15} /> Next run in <b className="mono">{now ? countdown(nextRun(preset, now)) : "··:··"}</b>
        </p>
      </div>
      <div className="pane pane-bill">
        <p className="pane-label mono">Your bill</p>
        <label htmlFor="jobs">
          <span>Jobs on this schedule</span>
          <b>
            <NumberFlow value={jobs} locales="en-US" />
          </b>
        </label>
        <input
          id="jobs"
          type="range"
          min={0}
          max={jobSteps.length - 1}
          step={1}
          value={step}
          onChange={(e) => setStep(Number(e.target.value))}
          aria-valuetext={`${jobs} jobs`}
          style={{ "--fill": `${(step / (jobSteps.length - 1)) * 100}%` } as React.CSSProperties}
        />
        <p className="bill">
          <NumberFlow value={price} format={{ style: "currency", currency: "USD", minimumFractionDigits: 2 }} locales="en-US" />
          <span>a month</span>
        </p>
        <div className="quota" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => (
            <i key={i} data-on={i < Math.round((Math.min(runs, FREE) / FREE) * 40)} data-over={billed > 0} />
          ))}
        </div>
        <dl>
          <div>
            <dt>Runs a month</dt>
            <dd className="mono">
              <NumberFlow value={runs} locales="en-US" />
            </dd>
          </div>
          <div>
            <dt>Free every month</dt>
            <dd className="mono">100,000</dd>
          </div>
          <div>
            <dt>Then, per 10,000 runs</dt>
            <dd className="mono">$0.20</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function Hero({ now }: { now: Date | null }) {
  return (
    <section className="hero" id="top">
      <div className="aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="ticks-bg" aria-hidden="true" />
      <div className="arcs-bg" aria-hidden="true" />
      <motion.div className="wrap" variants={cascade(0.2, 0.09)} initial="hidden" animate="show">
        <div className="hero-copy">
          <motion.p className="hero-tag mono" variants={rise}>
            <i /> UTC {now ? `${two(now.getUTCHours())}:${two(now.getUTCMinutes())}:${two(now.getUTCSeconds())}` : "··:··:··"}
          </motion.p>
          <h1 aria-label="Every job, on the tick.">
            <motion.span variants={cascade(0, 0.07)} aria-hidden="true">
              <motion.span variants={word}>Every</motion.span> <motion.span variants={word}>job,</motion.span>
            </motion.span>
            <motion.span variants={cascade(0, 0.07)} aria-hidden="true">
              <motion.span variants={word}>on</motion.span> <motion.span variants={word}>the</motion.span>{" "}
              <motion.em variants={word}>tick.</motion.em>
            </motion.span>
          </h1>
          <motion.p className="hero-sub" variants={rise}>
            Tock runs your scheduled jobs to the second, retries the ones that fail and bills you per run. There is no
            server to keep awake.
          </motion.p>
          <motion.div className="hero-actions" variants={rise}>
            <Button size="lg" onClick={start}>
              Start free <ArrowRight size={17} />
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<a href="#runs" />}>
              Watch it run
            </Button>
          </motion.div>
          <motion.div className="sat sat-a" variants={rise} aria-hidden="true">
            <div>
            <p className="mono">nightly-backup</p>
            <p>
              <b>02:30:00</b> <span>41 s</span> <Check size={13} strokeWidth={3} />
            </p>
            </div>
          </motion.div>
          <motion.div className="sat sat-b" variants={rise} aria-hidden="true">
            <div>
            <p className="mono">stripe-sync</p>
            <p>
              <b>Retry 2 of 3</b> <span>in 8 s</span>
            </p>
            <span className="segs">
              <i data-on="true" />
              <i data-on="true" />
              <i />
            </span>
            </div>
          </motion.div>
          <motion.div className="sat sat-c" variants={rise} aria-hidden="true">
            <div>
            <p className="mono">On time, 30 days</p>
            <p className="sat-big">99.998%</p>
            </div>
          </motion.div>
          <motion.div className="sat sat-d" variants={rise} aria-hidden="true">
            <div>
            <p className="mono">send-digest</p>
            <p>
              <b>Drift</b> <span>+38 ms</span>
            </p>
            </div>
          </motion.div>
        </div>
        <motion.div
          className="stage"
          variants={{
            hidden: { opacity: 0, y: 56, scale: 0.975, filter: "blur(14px)" },
            show: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { duration: 0.95, ease } },
          }}
        >
          <Composer now={now} />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* A run log that keeps filling while the page is open. */
const names = ["send-digest", "expire-sessions", "stripe-sync", "rebuild-search", "warm-cache", "nightly-backup", "rotate-keys"];
const regions = ["fra1", "iad1", "sin1"];
type Run = { id: number; at: string; job: string; ms: number; retried: boolean; region: string };
const tookOf = (id: number) => 80 + ((Math.abs(id) * 137) % 900);
const retriedOf = (id: number) => Math.abs(id) % 6 === 4;
const makeRun = (id: number, at: Date): Run => ({
  id,
  at: `${two(at.getHours())}:${two(at.getMinutes())}:${two(at.getSeconds())}`,
  job: names[(id * 3) % names.length],
  ms: tookOf(id),
  retried: retriedOf(id),
  region: regions[id % regions.length],
});
function Runs() {
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const [runs, setRuns] = useState<Run[]>([]);
  const [only, setOnly] = useState(false);
  const counter = useRef(6);

  useEffect(() => {
    const t = Date.now();
    setRuns(Array.from({ length: 6 }, (_, i) => makeRun(5 - i, new Date(t - i * 7000))));
  }, []);
  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setInterval(() => {
      const next = makeRun(counter.current++, new Date());
      setRuns((list) => [next, ...list].slice(0, 30));
    }, 2300);
    return () => window.clearInterval(id);
  }, [reduce, inView]);

  const shown = runs.filter((r) => !only || r.retried).slice(0, 6);
  return (
    <div className="runs" ref={ref}>
      <header>
        <p className="live mono">
          <i /> Live
        </p>
        <p className="runs-count">
          <b>
            <NumberFlow value={48210 + counter.current} locales="en-US" />
          </b>{" "}
          runs today
        </p>
        <button type="button" className="switch" role="switch" aria-checked={only} onClick={() => setOnly((v) => !v)}>
          <span className="switch-track">
            <motion.i layout transition={spring} />
          </span>
          Only retries
        </button>
      </header>
      <div className="pulse" aria-hidden="true">
        {Array.from({ length: 64 }, (_, n) => counter.current - 64 + n).map((id) => (
          <i key={id} data-retried={retriedOf(id)} style={{ height: `${16 + (tookOf(id) / 980) * 84}%` }} />
        ))}
      </div>
      <div className="log" role="table" aria-label="Latest runs">
        <div className="log-row log-head mono" role="row">
          <span role="columnheader">Ran at</span>
          <span role="columnheader">Job</span>
          <span role="columnheader">Region</span>
          <span role="columnheader">Took</span>
          <span role="columnheader">Result</span>
        </div>
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((r) => (
            <motion.div key={r.id} className="log-row" role="row" layout initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring}>
              <span role="cell" className="mono">
                {r.at}
              </span>
              <span role="cell" className="mono log-job" data-hue={names.indexOf(r.job) % 4}>
                {r.job}
              </span>
              <span role="cell" className="mono">
                {r.region}
              </span>
              <span role="cell" className="mono took">
                <i style={{ width: `${Math.round(r.ms / 9.8)}%` }} />
                {r.ms} ms
              </span>
              <span role="cell">
                <span className="result" data-retried={r.retried}>
                  {r.retried ? "Retried once" : "On time"}
                </span>
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        {shown.length === 0 && <p className="log-empty">No retry in the last runs. That is the usual state of things.</p>}
      </div>
    </div>
  );
}

/* A band of promises that keeps moving between the hero and the log. */
const promises = ["On the tick", "Billed per run", "Retries are free", "No server to keep awake", "To the second", "100,000 runs free"];
function Band() {
  return (
    <div className="band" aria-hidden="true">
      <div className="band-track">
        {[0, 1].map((n) => (
          <p key={n}>
            {promises.map((t) => (
              <span key={t}>
                {t}
                <i />
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}

const shifts = [
  { id: "forward", label: "Clocks go forward", text: "02:30 does not exist that night. Tock runs the job once, at 03:00, and says so in the log.", cells: ["01:30", "03:00", "03:30"], run: 1 },
  { id: "back", label: "Clocks go back", text: "02:30 happens twice that night. Tock runs the job on the first one only.", cells: ["02:30", "02:30", "03:30"], run: 0 },
];
function Dst() {
  const [i, setI] = useState(0);
  const shift = shifts[i];
  return (
    <div className="dst">
      <div className="seg" role="group" aria-label="Clock change">
        {shifts.map((s, n) => (
          <button key={s.id} type="button" aria-pressed={i === n} onClick={() => setI(n)}>
            {i === n && <Pill id="dst-pill" />}
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      <p className="dst-cells mono" aria-hidden="true">
        {shift.cells.map((c, n) => (
          <span key={n} data-run={n === shift.run}>
            {c}
          </span>
        ))}
      </p>
      <p aria-live="polite">{shift.text}</p>
    </div>
  );
}

const plans = [
  { name: "Free", price: "$0", note: "for good", meter: 6, features: ["100,000 runs a month", "Schedules down to the minute", "Three retries per run", "Logs kept for 7 days"], featured: false },
  { name: "Usage", price: "$0.20", note: "per 10,000 runs", meter: 26, features: ["Everything in Free", "Schedules down to the second", "Alerts by email, chat and webhook", "Logs kept for 90 days"], featured: true },
  { name: "Reserved", price: "Custom", note: "from 500 million runs", meter: 40, features: ["A region of your own", "Private networking", "An engineer you can call"], featured: false },
];
const faq = [
  { q: "What exactly is a run?", a: "One call to your endpoint at the scheduled time. A retry of a failed call is not billed: you pay for the run, not for our persistence." },
  { q: "How late can a job be?", a: "In this concept, 99% of runs start within 40 milliseconds of their second. If a run starts more than a second late, it is free." },
  { q: "What happens when my endpoint is down?", a: "Tock retries three times with a growing pause, then stops and tells you. The next scheduled run is not skipped." },
  { q: "Do I need to rewrite my cron jobs?", a: "No. Paste the cron line you already have and point it at a URL. Tock reads standard five-field cron, with an optional sixth field for seconds." },
  { q: "Is Tock a real product?", a: "No. This page is a design concept. The figures and the prices are invented, and the run log is generated in your browser." },
];

/* Footer wordmark: it says Tick, then Tock, once a second. */
function Wordmark({ play }: { play: boolean }) {
  const reduce = usePrefersReducedMotion();
  const [tock, setTock] = useState(true);
  useEffect(() => {
    if (!play || reduce) return;
    const id = window.setInterval(() => setTock((v) => !v), 1000);
    return () => window.clearInterval(id);
  }, [play, reduce]);
  return (
    <p className="wordmark" aria-label="Tock">
      <span aria-hidden="true">T</span>
      <span className="wordmark-vowel" aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={tock ? "o" : "i"}
            initial={{ opacity: 0, y: "-0.25em", filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: "0.25em", filter: "blur(10px)" }}
            transition={{ duration: 0.28, ease }}
          >
            {tock ? "o" : "i"}
          </motion.span>
        </AnimatePresence>
      </span>
      <motion.span layout transition={{ duration: 0.28, ease }} aria-hidden="true">
        ck
      </motion.span>
    </p>
  );
}

function Footer({ onSelect }: { onSelect: (id: string) => void }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  const seen = useInView(ref, { once: true, amount: 0.25 });
  return (
    <footer className="footer" ref={ref}>
      <motion.div className="wrap" variants={cascade(0, 0.1)} initial="hidden" animate={seen ? "show" : "hidden"}>
        <div className="footer-lead">
          <motion.h2 variants={rise}>Stop babysitting a cron server.</motion.h2>
          <motion.div className="footer-cta" variants={rise}>
            <p>Paste the cron line you already have. The first hundred thousand runs of every month are free.</p>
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
        <motion.div className="mega" variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } } }}>
          <Wordmark play={inView} />
        </motion.div>
        <motion.div className="footer-cols" variants={cascade(0.1, 0.09)}>
          <motion.div className="footer-brand" variants={rise}>
            <a href="#top" className="brand" onClick={() => onSelect("top")}>
              <Mark /> Tock
            </a>
            <p>Scheduled jobs that start on their second, billed per run.</p>
          </motion.div>
          <motion.nav aria-label="Product" variants={rise}>
            <p>Product</p>
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} onClick={() => onSelect(s.id)}>
                {s.label}
              </a>
            ))}
          </motion.nav>
          <motion.nav aria-label="Try the demos" variants={rise}>
            <p>Try it</p>
            <a href="#top">Pick a schedule</a>
            <a href="#top">Move the bill</a>
            <a href="#runs">Watch the run log</a>
            <a href="#reliability">Change the clocks</a>
          </motion.nav>
          <motion.nav aria-label="Project" variants={rise}>
            <p>Project</p>
            <a href={source("tock")}>
              Source code <ArrowUpRight size={13} />
            </a>
            <a href={LN}>
              Made by LN <ArrowUpRight size={13} />
            </a>
            <a href={SUPPORT}>
              Support <ArrowUpRight size={13} />
            </a>
          </motion.nav>
        </motion.div>
        <motion.div variants={rise}>
          <Credit slug="tock" name="Tock" note="The figures and the prices are invented, and the run log is generated in your browser." />
        </motion.div>
      </motion.div>
    </footer>
  );
}

export default function Tock() {
  const now = useNow();
  const [plansSeen, setPlansSeen] = useState(false);
  const { active, select } = useActiveSection(
    sections.map((s) => s.id),
    260,
  );
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <motion.div className="chrome" initial={{ opacity: 0, y: -24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, ease }}>
        <Dial active={active ?? "top"} onSelect={select} />
        <a href="#top" className="brand corner-brand" onClick={() => select("top")}>
          <Mark /> <span>Tock</span>
        </a>
      </motion.div>
      <Button size="sm" className="corner-cta" onClick={start}>
        Start free
      </Button>

      <main id="main">
        <Hero now={now} />
        <Band />

        <section className="section" id="runs">
          <div className="wrap">
            <Reveal className="head split">
              <div>
                <p className="eyebrow mono">
                  <b>01</b> Runs
                </p>
                <h2>
                  Every run, with the <em>second</em> it started on.
                </h2>
              </div>
              <p className="lede">The log is the product. Each line says when the job was due, when it ran, how long it took and what came back.</p>
            </Reveal>
            <Reveal delay={0.1}>
              <Runs />
            </Reveal>
          </div>
        </section>

        <section className="section" id="reliability">
          <div className="wrap">
            <Reveal className="head">
              <p className="eyebrow mono">
                <b>02</b> Reliability
              </p>
              <h2>
                The boring parts of cron, <em>done properly.</em>
              </h2>
            </Reveal>
            <motion.div className="bento" variants={cascade(0, 0.1)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
              <motion.article className="tile tile-wide" variants={tileIn}>
                <div className="tile-top">
                  <div>
                    <h3>Late by almost nothing</h3>
                    <p>Runs are queued ahead of time and released on the second, from the region closest to your endpoint.</p>
                  </div>
                  <p className="tile-figure">
                    <b>
                      <CountIn value={6} />
                    </b>
                    <span>ms, median delay</span>
                  </p>
                </div>
                <div className="drift" aria-hidden="true">
                  <p className="drift-line">
                    {Array.from({ length: 37 }, (_, i) => (
                      <i key={i} data-run={i % 9 === 0} />
                    ))}
                    <span className="drift-dot" />
                  </p>
                  <p className="drift-stats mono">
                    <span>
                      p50 <b>6 ms</b>
                    </span>
                    <span>
                      p99 <b>38 ms</b>
                    </span>
                    <span>
                      worst this month <b>212 ms</b>
                    </span>
                  </p>
                </div>
              </motion.article>
              <motion.article className="tile tile-amber" variants={tileIn}>
                <span className="tile-icon">
                  <RotateCw size={18} />
                </span>
                <h3>Retries that back off</h3>
                <p>Three more attempts, each one waiting longer than the last. Retries are never billed.</p>
                <p className="backoff mono" aria-hidden="true">
                  <span style={{ flexGrow: 1 }}>1 s</span>
                  <span style={{ flexGrow: 2 }}>4 s</span>
                  <span style={{ flexGrow: 4 }}>16 s</span>
                </p>
              </motion.article>
              <motion.article className="tile tile-span tile-iris" variants={tileIn}>
                <span className="tile-ghost mono" aria-hidden="true">
                  02:30
                </span>
                <span className="tile-icon">
                  <Globe size={18} />
                </span>
                <h3>Daylight saving, handled</h3>
                <p>Twice a year a clock skips an hour or repeats one. See what happens to a job due at 02:30.</p>
                <Dst />
              </motion.article>
              <motion.article className="tile tile-red" variants={tileIn}>
                <span className="tile-icon">
                  <Bell size={18} />
                </span>
                <h3>Told when it matters</h3>
                <p>One message when a job has used all its retries, where your team already reads them.</p>
                <p className="tile-big">
                  <b>
                    <CountIn value={3} />
                  </b>
                  <span>alerts last month, across 1.4 million runs</span>
                </p>
              </motion.article>
            </motion.div>
          </div>
        </section>

        <section className="section" id="pricing">
          <div className="wrap">
            <Reveal className="head center">
              <p className="eyebrow mono">
                <b>03</b> Pricing
              </p>
              <h2>
                Pay for runs <em>that ran.</em>
              </h2>
              <p className="lede">Prices are invented for this concept. Nothing is billed.</p>
            </Reveal>
            <motion.div
              className="plans"
              data-seen={plansSeen}
              onViewportEnter={() => setPlansSeen(true)}
              variants={cascade(0, 0.12)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.25 }}
            >
              {plans.map((p) => (
                <motion.article className="plan" key={p.name} data-featured={p.featured} data-plan={p.name.toLowerCase()} variants={tileIn}>
                  <p className="plan-name">{p.name}</p>
                  <p className="price">
                    {p.price} <span>{p.note}</span>
                  </p>
                  <Button variant={p.featured ? "default" : "outline"} onClick={start}>
                    {p.name === "Reserved" ? "Talk to an engineer" : "Start free"}
                  </Button>
                  <p className="plan-meter" aria-hidden="true">
                    {Array.from({ length: 40 }, (_, i) => (
                      <i key={i} style={{ "--i": i } as React.CSSProperties} data-on={i < p.meter} />
                    ))}
                  </p>
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>
                        <Check size={15} strokeWidth={2.6} /> {f}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap faq-grid">
            <Reveal className="head">
              <p className="eyebrow mono">
                <b>04</b> FAQ
              </p>
              <h2>
                Before you delete <em>the crontab.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <Faq items={faq} />
            </Reveal>
          </div>
        </section>
      </main>

      <Footer onSelect={select} />
      <Toaster />
    </MotionConfig>
  );
}
