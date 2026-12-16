"use client";
import { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { MotionConfig, motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ChartNoAxesColumn, Moon, MoonStar, Star, Sunset, Unlink, WifiOff, Wind, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { CountIn, Pill, useActiveSection, usePrefersReducedMotion } from "@/components/motion-kit";
import { Credit, Faq, concept } from "@/components/kit";

const ease = [0.2, 0.7, 0.2, 1] as const;
const get = () => concept("Lull", "There is nothing to install. Move the bedtime, try one breath and read last night instead.");

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
};
const cascade = (delayChildren = 0, staggerChildren = 0.08) => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
});
const inView = { once: true, margin: "0px 0px -12% 0px" } as const;

/* The dock at the bottom of the screen is the only navigation. */
const dock: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "tonight", label: "Tonight", icon: Moon },
  { id: "breathe", label: "Breathe", icon: Wind },
  { id: "night", label: "Last night", icon: ChartNoAxesColumn },
  { id: "plans", label: "Plans", icon: Star },
];

const pad = (n: number) => String(n).padStart(2, "0");
const wrap = (m: number) => ((m % 1440) + 1440) % 1440;
const clock = (m: number) => `${pad(Math.floor(wrap(m) / 60))}:${pad(wrap(m) % 60)}`;
const span = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${pad(m % 60)}` : `${m} min`);

/* The half hour before sleep, counted back from the bedtime. */
const steps = [
  { before: 45, title: "Lights down", text: "Lamps on, ceiling off. Your screen turns amber.", tone: "sun" },
  { before: 30, title: "Screens away", text: "Lull locks itself too. One tap left: the alarm.", tone: "coral" },
  { before: 20, title: "Tomorrow, in three lines", text: "Write three things for tomorrow, then close the list.", tone: "mint" },
  { before: 10, title: "Breathe", text: "Four minutes, twenty-two slow rounds.", tone: "lilac" },
  { before: 0, title: "Lights out", text: "Nothing left to do. That is the point.", tone: "ink" },
] as const;

type Stage = "awake" | "dream" | "light" | "deep";
const stageName: Record<Stage, string> = { awake: "Awake", dream: "Dreaming", light: "Light sleep", deep: "Deep sleep" };
const asleepAt = 23 * 60 + 14;
const night: [Stage, number][] = [
  ["light", 30],
  ["deep", 70],
  ["light", 40],
  ["dream", 25],
  ["awake", 6],
  ["light", 60],
  ["deep", 50],
  ["dream", 35],
  ["light", 45],
  ["awake", 4],
  ["dream", 40],
  ["light", 27],
];

const moods = [
  { id: "Foggy", fill: "#cdbdff", eyes: "shut", mouth: "M9.3 15.6c.9-.8 1.8.8 2.7 0s1.8.8 2.7 0", note: "Noted. Tonight the wind-down starts fifteen minutes earlier." },
  { id: "Slow", fill: "#b9c8ff", eyes: "shut", mouth: "M9.5 15.5h5", note: "Noted. Same plan tonight, lights down a little sooner." },
  { id: "Okay", fill: "#8ee3c8", eyes: "open", mouth: "M9.5 15c1.5.8 3.5.8 5 0", note: "Noted. Same plan tonight." },
  { id: "Rested", fill: "#ffc53d", eyes: "open", mouth: "M9 14.4c1.6 1.9 4.4 1.9 6 0", note: "Noted. Whatever you did last night, Lull will line it up again." },
  { id: "Glowing", fill: "#ff9a76", eyes: "glad", mouth: "M8.8 14.2c1.4 2.6 5 2.6 6.4 0Z", note: "Noted. Lull is taking notes on yesterday evening." },
] as const;
const eyes = {
  shut: "M7.6 10.8h2.6M13.8 10.8h2.6",
  open: "M9 10v1.4M15 10v1.4",
  glad: "M7.6 11.2c.8-1 1.8-1 2.6 0M13.8 11.2c.8-1 1.8-1 2.6 0",
};

const quiet: { icon: LucideIcon; tone: string; title: string; text: string }[] = [
  { icon: Unlink, tone: "sun", title: "No streaks", text: "Miss a night and nothing breaks. There is no chain to protect." },
  { icon: MoonStar, tone: "coral", title: "No 3 a.m. numbers", text: "Wake in the night and the screen shows a moon, never a score." },
  { icon: Sunset, tone: "mint", title: "Amber after sunset", text: "The whole app warms and dims as your bedtime gets closer." },
  { icon: WifiOff, tone: "lilac", title: "Lives on the nightstand", text: "Works offline, in aeroplane mode, with the phone face down." },
];

const questions = [
  { q: "Do I need a watch or a ring?", a: "No. Lull reads movement from the phone on your nightstand, and what it picks up stays on the phone." },
  { q: "What if I go to bed late?", a: "Move the bedtime and the whole evening moves with it. Nothing is marked as missed, and nothing is carried over to tomorrow." },
  { q: "Why five and a half breaths a minute?", a: "It is a slow, even pace that many people find calming. If it feels like too much air, breathe smaller, not faster." },
  { q: "Will it wake me up?", a: "Only if you ask. Plus has a gentle alarm that looks for a light moment inside a thirty-minute window." },
  { q: "Is Lull a medical device?", a: "No. It is a bedtime routine. If sleep stays hard for weeks, please see a doctor." },
];

/** The chip at the top: the real time, and how far the wind-down is. Read after hydration. */
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const read = () => {
      const d = new Date();
      setNow(d.getHours() * 60 + d.getMinutes());
    };
    read();
    const timer = window.setInterval(read, 20_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}
function windDown(now: number | null, bed: number) {
  if (now === null) return "21:42 · wind-down in 3 min";
  const start = bed - 45;
  const until = wrap(start - now);
  const since = wrap(now - start);
  if (since < 45) return `${clock(now)} · the wind-down has started`;
  if (since < 45 + 7 * 60) return `${clock(now)} · sleep well`;
  return `${clock(now)} · wind-down ${until <= 180 ? `in ${span(until)}` : `at ${clock(start)}`}`;
}

/* One guided breath: the three cards are its three steps. */
type Phase = "idle" | "in" | "out" | "done";
function Breathe({ signal }: { signal: number }) {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (phase !== "in" && phase !== "out") return;
    const total = phase === "in" ? 5 : 6;
    if (count >= total) {
      const next = window.setTimeout(() => {
        setCount(0);
        setPhase(phase === "in" ? "out" : "done");
      }, 1000);
      return () => window.clearTimeout(next);
    }
    const tick = window.setTimeout(() => setCount((c) => c + 1), count === 0 ? 60 : 1000);
    return () => window.clearTimeout(tick);
  }, [phase, count]);

  const begin = () => {
    setCount(0);
    setPhase("in");
  };
  // The hero button scrolls here and starts the breath.
  useEffect(() => {
    if (signal > 0) begin();
  }, [signal]);

  const running = phase === "in" || phase === "out";
  const blob = (on: boolean, grow: boolean) =>
    running && !reduced ? { scale: on ? (grow ? 1.12 : 0.82) : 0.9, opacity: on ? 1 : 0.45 } : { scale: 1, opacity: 1 };
  return (
    <section className="sky sky-3" id="breathe" aria-labelledby="breathe-title">
      <div className="wrap">
        <motion.div className="head-split" variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
          <motion.div variants={rise}>
            <p className="mono eyebrow">Breathe</p>
            <h2 id="breathe-title">
              Four minutes.
              <br />
              Twenty-two slow breaths.
            </h2>
          </motion.div>
          <motion.p className="lede" variants={rise}>
            About five and a half breaths a minute is a pace many people find calming. Lull counts it for you with a shape, so there is no number to stare at.
          </motion.p>
        </motion.div>

        <div className="breath" data-running={running}>
          <article className="breath-card" data-on={phase === "in"}>
            <motion.div
              className="blob blob-mint"
              data-idle={!running}
              animate={blob(phase === "in", true)}
              transition={{ scale: { duration: phase === "in" ? 5 : 0.6, ease: "easeInOut" }, opacity: { duration: 0.4 } }}
              aria-hidden="true"
            >
              {phase === "in" ? Math.max(1, count) : 5}
            </motion.div>
            <div>
              <h3>In for five</h3>
              <p>The shape grows. Follow it with your belly, through the nose.</p>
            </div>
          </article>
          <article className="breath-card" data-on={phase === "out"}>
            <motion.div
              className="blob blob-coral"
              data-idle={!running}
              animate={blob(phase === "out", false)}
              transition={{ scale: { duration: phase === "out" ? 6 : 0.6, ease: "easeInOut" }, opacity: { duration: 0.4 } }}
              aria-hidden="true"
            >
              {phase === "out" ? Math.max(1, count) : 6}
            </motion.div>
            <div>
              <h3>Out for six</h3>
              <p>It shrinks, a little slower than it grew. The long out-breath does the work.</p>
            </div>
          </article>
          <article className="breath-card" data-on={phase === "done"}>
            <div className="blob blob-sun" aria-hidden="true">
              {phase === "done" ? 21 : 22}
            </div>
            <div>
              <h3>{phase === "done" ? "Twenty-one to go" : "Twenty-two rounds"}</h3>
              <p>{phase === "done" ? "That was one. On the real night, the screen goes dark after the last." : "Then the screen goes dark on its own. No summary, no confetti."}</p>
            </div>
          </article>
        </div>
        <div className="breath-bar">
          <Button size="lg" onClick={begin} disabled={running}>
            {running ? (phase === "in" ? "Breathe in…" : "And out…") : phase === "done" ? "One more breath" : "Try one breath"}
          </Button>
          <p className="mono" aria-live="polite">
            {phase === "in" && "in · through the nose"}
            {phase === "out" && "out · slower than you think"}
            {phase === "done" && "eleven seconds, start to finish"}
            {phase === "idle" && "eleven seconds · no sound needed"}
          </p>
        </div>
      </div>
    </section>
  );
}

function LastNight() {
  const [picked, setPicked] = useState<number | null>(null);
  const [mood, setMood] = useState<(typeof moods)[number]["id"]>("Rested");
  let at = asleepAt;
  const blocks = night.map(([stage, minutes]) => {
    const from = at;
    at += minutes;
    return { stage, minutes, label: `${stageName[stage]}, ${clock(from)} to ${clock(at)}, ${span(minutes)}`, short: `${stageName[stage]} · ${clock(from)} to ${clock(at)} · ${span(minutes)}` };
  });
  return (
    <section className="sky sky-4" id="night" aria-labelledby="night-title">
      <div className="wrap">
        <motion.div variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
          <motion.p className="mono eyebrow" variants={rise}>
            Last night
          </motion.p>
          <motion.h2 id="night-title" variants={rise}>
            The whole night
            <br />
            in one glance.
          </motion.h2>
        </motion.div>

        <motion.div className="panel" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={inView} transition={{ duration: 0.7, ease }}>
          <div className="panel-top">
            <p className="panel-title">Monday night</p>
            <ul className="legend mono">
              {(Object.keys(stageName) as Stage[]).map((stage) => (
                <li key={stage}>
                  <i data-stage={stage} />
                  {stageName[stage].replace(" sleep", "")}
                </li>
              ))}
            </ul>
          </div>
          <div className="hypno" onMouseLeave={() => setPicked(null)}>
            {blocks.map((b, i) => (
              <motion.button
                key={i}
                type="button"
                className="block"
                data-stage={b.stage}
                data-on={picked === i}
                style={{ flexGrow: b.minutes }}
                aria-label={b.label}
                onMouseEnter={() => setPicked(i)}
                onFocus={() => setPicked(i)}
                onClick={() => setPicked(i)}
                initial={{ opacity: 0, scaleX: 0.3 }}
                whileInView={{ opacity: 1, scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, ease, delay: 0.15 + i * 0.05 }}
              />
            ))}
          </div>
          <div className="hours mono" aria-hidden="true">
            <span>23:14</span>
            <span>01:00</span>
            <span>03:00</span>
            <span>05:00</span>
            <span>06:36</span>
          </div>
          <p className="reading mono" aria-live="polite">
            {picked === null ? "Point at a block to read it" : blocks[picked].short}
          </p>
          <div className="tiles">
            <div className="tile tile-ink">
              <p className="tile-number">
                <CountIn value={7} /> h <CountIn value={12} />
              </p>
              <p>asleep</p>
            </div>
            <div className="tile tile-mint">
              <p className="tile-number">
                <CountIn value={14} /> min
              </p>
              <p>to drift off</p>
            </div>
            <div className="tile tile-butter">
              <p className="tile-number">
                <CountIn value={2} />
              </p>
              <p>short wake-ups</p>
            </div>
          </div>
        </motion.div>

        <motion.div className="wake" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={inView} transition={{ duration: 0.7, ease }}>
          <div>
            <h3>How did you wake up?</h3>
            <p aria-live="polite">{moods.find((m) => m.id === mood)?.note}</p>
          </div>
          <div className="faces" role="group" aria-label="How did you wake up">
            {moods.map((m) => (
              <button key={m.id} type="button" className="face" aria-pressed={m.id === mood} onClick={() => setMood(m.id)}>
                <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10.5" fill={m.fill} stroke="none" />
                  <path d={eyes[m.eyes] + m.mouth} />
                </svg>
                {m.id}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Plans() {
  const [yearly, setYearly] = useState(false);
  return (
    <section className="sky sky-6 dark" id="plans" aria-labelledby="plans-title">
      <div className="wrap">
        <motion.div className="head-split" variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
          <motion.div variants={rise}>
            <p className="mono eyebrow">Plans</p>
            <h2 id="plans-title">
              Free to sleep.
              <br />A little more if you like.
            </h2>
          </motion.div>
          <motion.div className="switch" variants={rise} role="group" aria-label="Billing">
            {[false, true].map((value) => (
              <button key={String(value)} type="button" aria-pressed={yearly === value} onClick={() => setYearly(value)}>
                {yearly === value && <Pill id="billing-pill" />}
                <span>{value ? "Yearly" : "Monthly"}</span>
              </button>
            ))}
          </motion.div>
        </motion.div>
        <div className="plans">
          <article className="plan plan-cream">
            <div>
              <p className="plan-name">Lull</p>
              <p className="plan-price">Free</p>
            </div>
            <ul>
              <li>Your wind-down, every night</li>
              <li>The four-minute breath</li>
              <li>Last seven nights at a glance</li>
              <li>No account needed</li>
            </ul>
            <Button size="lg" onClick={get}>
              Get Lull
            </Button>
          </article>
          <article className="plan plan-sun">
            <div>
              <p className="plan-name">Lull Plus</p>
              <p className="plan-price">
                <NumberFlow value={yearly ? 2.5 : 3.99} format={{ style: "currency", currency: "USD" }} locales="en-US" />
                <small>{yearly ? "a month, $29.99 once a year" : "a month"}</small>
              </p>
            </div>
            <ul>
              <li>Every night you have ever logged</li>
              <li>A gentle alarm inside a 30-minute window</li>
              <li>Rain, fan and night-train sounds</li>
              <li>Two bedtimes for one bedroom</li>
            </ul>
            <Button size="lg" onClick={get}>
              Try Plus for 14 nights
            </Button>
          </article>
        </div>
        <p className="small">Lull is a bedtime routine, not a medical device. If sleep stays hard for weeks, please see a doctor.</p>
      </div>
    </section>
  );
}

/*
 * The headline falls asleep. Each letter dozes on the breath (in for five, out for six),
 * the wave running through the words; the period is a moon, and scrolling lets the
 * letters sink and lean on each other a little more.
 */
const lean = [-8, 5, -3, 9, -6, 4, -9, 6, -4, 7, -3];
function SleepyTitle({ sleep }: { sleep: MotionValue<number> }) {
  let n = 0;
  const line = (text: string) =>
    text.split("").map((char) => {
      const i = n++;
      if (char === " ") return <span key={i} className="gap"> </span>;
      return (
        <span key={i} className="z-letter" style={{ ["--i" as string]: i, ["--lean" as string]: `${lean[i % lean.length]}deg` }}>
          {char}
        </span>
      );
    });
  return (
    <motion.h1 id="top-title" className="sleepy" aria-label="Fall asleep on purpose." style={{ ["--sleep" as string]: sleep }} variants={rise}>
      <span className="sleepy-line" aria-hidden="true">
        {line("Fall asleep")}
      </span>
      <span className="sleepy-line" aria-hidden="true">
        {line("on purpose")}
        <span className="moon-dot">
          <svg viewBox="0 0 40 40">
            <path d="M33 25.5A15 15 0 0 1 14.5 7a15 15 0 1 0 18.5 18.5Z" />
          </svg>
          <i className="zz zz-1">z</i>
          <i className="zz zz-2">z</i>
          <i className="zz zz-3">z</i>
        </span>
      </span>
    </motion.h1>
  );
}

export default function Lull() {
  const { active, select } = useActiveSection(
    dock.map((d) => d.id),
    220,
  );
  const [bed, setBed] = useState(22 * 60 + 30);
  const [breath, setBreath] = useState(0);
  const now = useNow();
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const reduced = usePrefersReducedMotion();
  const drift = useTransform(scrollYProgress, [0, 0.8], [0, 1]);
  const still = useTransform(scrollYProgress, () => 0);
  const sleep = reduced ? still : drift;
  // The dock steps aside until the hero's buttons are clear of the spot where it floats.
  const actions = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const check = () => {
      const r = actions.current?.getBoundingClientRect();
      // Until they have scrolled clear of the dock's spot, the dock would cover them or the text above them.
      setAway(!!r && r.bottom > window.innerHeight - 104);
    };
    check();
    // Measure again once the hero has finished arriving.
    const settle = window.setTimeout(check, 1400);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  const move = (by: number) => setBed((m) => Math.min(25 * 60, Math.max(20 * 60, m + by)));
  const shown = wrap(bed);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <main id="main">
        <section className="sky sky-1 hero" id="top" ref={hero} aria-labelledby="top-title">
          <motion.div className="wrap hero-inner" variants={cascade(0.05, 0.1)} initial="hidden" animate="show">
            <motion.div className="hero-top" variants={rise}>
              <a className="wordmark" href="#top" aria-label="Lull, back to the top">
                <Moon size={24} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                Lull
              </a>
              <p className="mono now">{windDown(now, bed)}</p>
            </motion.div>
            <SleepyTitle sleep={sleep} />
            <motion.p className="mono breath-line" variants={rise}>
              <span>the letters breathe with you · </span>in for five, out for six
            </motion.p>
            <motion.p className="lede hero-lede" variants={rise}>
              Lull builds a thirty-minute wind-down around your bedtime: lights down, phone away, four minutes of slow breathing. Then it goes quiet until morning.
            </motion.p>
            <motion.div className="hero-actions" variants={rise} ref={actions}>
              <Button size="lg" nativeButton={false} render={<a href="#tonight" />} onClick={() => select("tonight")}>
                Plan tonight
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="button-soft"
                onClick={() => {
                  select("breathe");
                  document.getElementById("breathe")?.scrollIntoView();
                  window.setTimeout(() => setBreath((n) => n + 1), 900);
                }}
              >
                Try one breath
              </Button>
            </motion.div>
          </motion.div>
        </section>

        <section className="sky sky-2" id="tonight" aria-labelledby="tonight-title">
          <div className="wrap">
            <motion.div variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
              <motion.p className="mono eyebrow" variants={rise}>
                Tonight
              </motion.p>
              <motion.h2 id="tonight-title" variants={rise}>
                Pick a bedtime.
                <br />
                Lull works backwards.
              </motion.h2>
            </motion.div>
            <div className="tonight">
              <motion.div className="tonight-copy" variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
                <motion.p className="lede" variants={rise}>
                  Say when you want to be asleep. Lull lays out the half hour before it and nudges you once, softly, at each step.
                </motion.p>
                <motion.div className="stepper" variants={rise} role="group" aria-label="Bedtime">
                  <button type="button" className="step-btn step-minus" onClick={() => move(-15)} disabled={bed <= 20 * 60} aria-label="Fifteen minutes earlier">
                    &minus;
                  </button>
                  <div className="step-time" aria-live="polite" aria-label={`Asleep by ${clock(bed)}`}>
                    <p className="mono">Asleep by</p>
                    <p className="step-clock">
                      <NumberFlow value={Math.floor(shown / 60)} format={{ minimumIntegerDigits: 2 }} locales="en-US" />
                      :
                      <NumberFlow value={shown % 60} format={{ minimumIntegerDigits: 2 }} locales="en-US" />
                    </p>
                  </div>
                  <button type="button" className="step-btn step-plus" onClick={() => move(15)} disabled={bed >= 25 * 60} aria-label="Fifteen minutes later">
                    +
                  </button>
                </motion.div>
                <motion.p className="small" variants={rise}>
                  Wind-down starts at <b>{clock(bed - 45)}</b>. Tap the buttons, the evening moves with you.
                </motion.p>
              </motion.div>
              <motion.ol className="evening" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={inView} transition={{ duration: 0.7, ease }}>
                {steps.map((s) => (
                  <li key={s.title} data-tone={s.tone}>
                    <span className="mono evening-time">{clock(bed - s.before)}</span>
                    <div>
                      <p className="evening-title">{s.title}</p>
                      <p>{s.text}</p>
                    </div>
                  </li>
                ))}
              </motion.ol>
            </div>
          </div>
        </section>

        <Breathe signal={breath} />
        <LastNight />

        {/* Dusk: the page goes from evening to night here. */}
        <div className="dusk" aria-hidden="true">
          <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">
            <g className="stars">
              <circle cx="90" cy="150" r="2.5" />
              <circle cx="210" cy="96" r="1.8" />
              <circle cx="330" cy="180" r="2.2" />
              <circle cx="470" cy="120" r="1.6" />
              <circle cx="700" cy="170" r="2.4" />
              <circle cx="860" cy="104" r="1.8" />
              <circle cx="1010" cy="160" r="2.6" />
              <circle cx="1130" cy="110" r="1.8" />
            </g>
            <path className="moon" d="M640 130a44 44 0 0 1-54-54 44 44 0 1 0 54 54Z" />
          </svg>
        </div>

        <section className="sky sky-5 dark" id="quiet" aria-labelledby="quiet-title">
          <div className="wrap">
            <motion.div variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
              <motion.p className="mono eyebrow" variants={rise}>
                After dark
              </motion.p>
              <motion.h2 id="quiet-title" variants={rise}>
                Quiet by design.
              </motion.h2>
              <div className="quiet">
                {quiet.map((item) => (
                  <motion.article key={item.title} variants={rise}>
                    <span className="quiet-icon" data-tone={item.tone} aria-hidden="true">
                      <item.icon size={26} strokeWidth={2.2} />
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </motion.article>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        <Plans />

        <section className="sky sky-7 dark" id="faq" aria-labelledby="faq-title">
          <div className="wrap faq">
            <motion.div variants={cascade()} initial="hidden" whileInView="show" viewport={inView}>
              <motion.p className="mono eyebrow" variants={rise}>
                Before bed
              </motion.p>
              <motion.h2 id="faq-title" variants={rise}>
                Last questions,
                <br />
                then lights out.
              </motion.h2>
            </motion.div>
            <Faq items={questions} />
          </div>
        </section>

        <footer className="sky sky-8 dark">
          <div className="wrap">
            <p className="goodnight">Good night.</p>
            <Credit slug="lull" name="Lull" note="The night, the numbers and the plans are invented, and nothing you tap here is saved." />
          </div>
        </footer>
      </main>

       <motion.nav className="dock" aria-label="Sections" data-away={away} inert={away} initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease, delay: 0.7 }}>
        {dock.map((item) => (
          <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? "true" : undefined} onClick={() => select(item.id)}>
            {active === item.id && <Pill id="dock-pill" />}
            <item.icon size={18} strokeWidth={2.2} aria-hidden="true" />
            <span>{item.label}</span>
          </a>
        ))}
        <Button size="sm" onClick={get}>
          Get Lull
        </Button>
      </motion.nav>
      <Toaster />
    </MotionConfig>
  );
}
