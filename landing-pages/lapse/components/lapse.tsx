"use client";
import { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, MotionConfig, motion, useInView } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, CreditCard, Mail, MessageSquare, Pause, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { CountIn, Pill, spring, usePrefersReducedMotion } from "@/components/motion-kit";
import { Credit, Faq, LN, MobileMenu, SUPPORT, concept, source } from "@/components/kit";
import LapseFlow from "@/components/lapse-flow";

const links = [
  { href: "#why", label: "Why payments fail" },
  { href: "#features", label: "Features" },
  { href: "#calculator", label: "Calculator" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];
const sectionIds = links.map((l) => l.href.slice(1));
/* Which section is being read: the last one whose top has passed the upper third of the window (-1 above the first). */
function useReached(ids: string[]) {
  const [reached, setReached] = useState(-1);
  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.35;
      let current = -1;
      ids.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      setReached(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids]);
  return reached;
}
const stateOf = (i: number, reached: number) => (i < reached ? "done" : i === reached ? "now" : undefined);
const start = () => concept("Lapse", "There is no account to create. Change the retry day in the flow and run the test instead.");
const ease = [0.2, 0.7, 0.2, 1] as const;
const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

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
const cascade = (delayChildren = 0, staggerChildren = 0.08) => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
});

function Mark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="18.6" cy="5.4" r="2.4" fill="var(--lime)" />
    </svg>
  );
}

/* Payments that came back, rising beside the headline and passing in the ticker under the flow. */
const risers = [
  { who: "Dana R.", how: "first retry", amount: "+$59", side: "left", x: "2%", y: 396, delay: 0, hue: "lime" },
  { who: "Okoro Studio", how: "new card", amount: "+$129", side: "left", x: "5%", y: 396, delay: -3, hue: "violet" },
  { who: "M. Lindqvist", how: "text", amount: "+$59", side: "left", x: "0%", y: 396, delay: -6, hue: "teal" },
  { who: "Brightwell Co.", how: "first retry", amount: "+$249", side: "right", x: "3%", y: 396, delay: -1.5, hue: "lime" },
  { who: "T. Nakamura", how: "second retry", amount: "+$19", side: "right", x: "0%", y: 396, delay: -4.5, hue: "lime" },
  { who: "Atelier Nord", how: "new card", amount: "+$89", side: "right", x: "6%", y: 396, delay: -7.5, hue: "violet" },
];
const recovered = [
  ...risers,
  { who: "J. Ferreira", how: "first retry", amount: "+$39", hue: "lime" },
  { who: "Calder & Finch", how: "email", amount: "+$149", hue: "teal" },
  { who: "Sana K.", how: "new card", amount: "+$12", hue: "violet" },
  { who: "Halvorsen AS", how: "first retry", amount: "+$499", hue: "lime" },
];
function Ticker() {
  return (
    <div className="ticker mono" aria-hidden="true">
      <div className="ticker-track">
        {[0, 1].map((n) => (
          <p key={n}>
            {recovered.map((r) => (
              <span key={r.who} data-kind={r.hue === "violet" ? "card" : r.hue === "teal" ? "text" : "retry"}>
                <b>{r.amount}</b> {r.who} · {r.how}
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  const reduce = usePrefersReducedMotion();
  return (
    <section className="hero" id="top">
      <div className="aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="plus" aria-hidden="true" />
      <motion.div className="wrap" variants={cascade(0.15, 0.09)} initial="hidden" animate="show">
        <div className="hero-copy">
          <motion.p className="hero-tag mono" variants={rise}>
            <i /> Payment recovery for subscriptions
          </motion.p>
          <h1>
            <motion.span className="h1-line" variants={cascade(0, 0.07)}>
              {["Every", "failed", "payment,"].map((w) => (
                <motion.span key={w} variants={rise}>
                  {w}{" "}
                </motion.span>
              ))}
            </motion.span>
            <span className="h1-line">
              <motion.span className="lost" variants={rise}>
                lost
                <motion.i
                  aria-hidden="true"
                  variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { delay: 1.05, duration: 0.45, ease } } }}
                />
              </motion.span>{" "}
              <motion.span
                className="won"
                variants={{
                  hidden: { opacity: 0, y: 18, filter: "blur(12px)" },
                  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { delay: 1.4, duration: 0.7, ease } },
                }}
              >
                recovered.
              </motion.span>
            </span>
          </h1>
          <motion.p className="hero-sub" variants={rise}>
            Lapse retries each declined card on the morning it is most likely to clear, and writes to the customer only
            when it has to.
          </motion.p>
          <motion.div className="hero-actions" variants={rise}>
            <Button size="lg" onClick={start}>
              Start recovering <ArrowRight size={17} />
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<a href="#flow" />}>
              Test the flow
            </Button>
          </motion.div>
          <motion.div className="rise" variants={rise} aria-hidden="true">
            {risers.map((r) => (
              <span
                key={r.who}
                data-side={r.side}
                style={{ "--x": r.x, "--y": `${r.y}px`, "--delay": `${r.delay}s`, "--hue": `var(--${r.hue})` } as React.CSSProperties}
              >
                <b>{r.amount}</b> {r.who} · {r.how}
              </span>
            ))}
          </motion.div>
        </div>
        <motion.div
          className="stage"
          id="flow"
          variants={{
            hidden: { opacity: 0, y: 56, scale: 0.975, filter: "blur(14px)" },
            show: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { delay: 0.75, duration: 0.95, ease } },
          }}
        >
          <LapseFlow boot={reduce ? 0 : 2300} />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* Each decline reason gets its own play, shown on a fourteen-day line. */
type Step = { day: number; kind: "retry" | "email" | "text" | "card" | "pause" };
const reasons: { id: string; hue: string; label: string; share: number; play: string; text: string; marks: Step[] }[] = [
  {
    id: "funds",
    hue: "var(--coral)",
    label: "Not enough funds",
    share: 44,
    play: "Retry on payday",
    text: "The card is fine, the balance is not. Lapse learns when each customer is usually paid and tries again that morning, twice at most.",
    marks: [
      { day: 3, kind: "retry" },
      { day: 10, kind: "retry" },
    ],
  },
  {
    id: "expired",
    hue: "var(--amber)",
    label: "Card expired",
    share: 21,
    play: "Fetch the new card",
    text: "Banks reissue cards long before the old one stops working. Lapse asks the card network for the replacement and charges it, without a single message.",
    marks: [{ day: 1, kind: "card" }],
  },
  {
    id: "bank",
    hue: "var(--violet)",
    label: "Declined by the bank",
    share: 18,
    play: "Try a calmer hour",
    text: "Some banks decline more at night and on weekends. Lapse moves the retry to the hours when your approvals are highest, then writes once.",
    marks: [
      { day: 1, kind: "retry" },
      { day: 4, kind: "retry" },
      { day: 6, kind: "email" },
    ],
  },
  {
    id: "limit",
    hue: "var(--teal)",
    label: "Card limit reached",
    share: 11,
    play: "Wait for the new cycle",
    text: "A maxed-out card resets with the statement. Lapse offers to use another card, then retries after the cycle turns.",
    marks: [
      { day: 2, kind: "email" },
      { day: 9, kind: "retry" },
    ],
  },
  {
    id: "blocked",
    hue: "var(--pink)",
    label: "Card lost or blocked",
    share: 6,
    play: "Skip the retries",
    text: "Retrying a blocked card only hurts your standing with the bank. Lapse goes straight to asking for a new one, and pauses the plan if nobody answers.",
    marks: [
      { day: 0, kind: "email" },
      { day: 2, kind: "text" },
      { day: 14, kind: "pause" },
    ],
  },
];
const markLabel = { retry: "Retry", email: "Email", text: "Text", card: "New card", pause: "Pause" };
const markIcon = {
  retry: <RefreshCw size={13} />,
  email: <Mail size={13} />,
  text: <MessageSquare size={13} />,
  card: <CreditCard size={13} />,
  pause: <Pause size={13} />,
};

function Reasons() {
  const [active, setActive] = useState(0);
  const reason = reasons[active];
  return (
    <div className="reasons">
      <div className="reason-list" role="group" aria-label="Decline reasons">
        {reasons.map((r, i) => (
          <button key={r.id} type="button" aria-pressed={active === i} onClick={() => setActive(i)} style={{ "--hue": r.hue } as React.CSSProperties}>
            {active === i && <Pill id="reason-pill" className="reason-pill" />}
            <span>{r.label}</span>
            <span className="reason-bar" aria-hidden="true">
              <i style={{ width: `${(r.share / 44) * 100}%` }} />
            </span>
            <b>{r.share}%</b>
          </button>
        ))}
      </div>
      <div className="reason-card" aria-live="polite" style={{ "--hue": reason.hue } as React.CSSProperties}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={reason.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
            <p className="eyebrow mono">The play</p>
            <h3>{reason.play}</h3>
            <p>{reason.text}</p>
            <div className="days" aria-hidden="true">
              {Array.from({ length: 15 }, (_, day) => {
                const mark = reason.marks.find((m) => m.day === day);
                return (
                  <span key={day} data-mark={mark?.kind} data-first={day === 0}>
                    {mark && (
                      <motion.b initial={{ opacity: 0, y: 8, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...spring, delay: 0.15 + day * 0.03 }}>
                        {markIcon[mark.kind]} {markLabel[mark.kind]}
                      </motion.b>
                    )}
                    <i />
                    <small className="mono">{day === 0 ? "Fails" : day % 7 === 0 ? `Day ${day}` : ""}</small>
                  </span>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* Approval rates by weekday and hour: the best cell is where the retry goes. */
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dayWeight = [0.62, 0.58, 0.6, 0.7, 1, 0.42, 0.34];
const hourWeight = [0.16, 0.14, 0.2, 0.5, 1, 0.82, 0.66, 0.58, 0.52, 0.44, 0.34, 0.22];
function Heatmap() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <div className="heat" ref={ref} data-in={inView} aria-hidden="true">
      {days.map((d, row) => (
        <div key={d} className="heat-row">
          <span className="mono">{d}</span>
          {hourWeight.map((h, col) => (
            <i
              key={col}
              data-best={row === 4 && col === 4}
              style={{ "--v": (dayWeight[row] * h).toFixed(2), "--d": `${(row + col) * 28}ms` } as React.CSSProperties}
            />
          ))}
        </div>
      ))}
      <p className="heat-note mono">
        <b /> Friday, 9:00 · 71% approved
      </p>
    </div>
  );
}

const voices = [
  { id: "plain", label: "Plain", subject: "Your card didn't go through", body: "We tried to renew Kettle Pro and your card was declined. Update it here and your plan carries on." },
  { id: "warm", label: "Warm", subject: "A small hiccup with your card", body: "No rush, and nothing is lost. When you have a minute, update your card and we'll pick up where we left off." },
  { id: "brief", label: "Brief", subject: "Card declined", body: "Update your card to keep Kettle Pro." },
];
function Voice() {
  const [i, setI] = useState(0);
  const voice = voices[i];
  return (
    <div className="voice">
      <div className="seg" role="group" aria-label="Tone of the email">
        {voices.map((v, n) => (
          <button key={v.id} type="button" aria-pressed={i === n} onClick={() => setI(n)}>
            {i === n && <Pill id="voice-pill" />}
            <span>{v.label}</span>
          </button>
        ))}
      </div>
      <div className="mail" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={voice.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            <p className="mono">From Kettle</p>
            <p className="mail-subject">{voice.subject}</p>
            <p>{voice.body}</p>
            <span className="mail-button">Update card</span>
          </motion.div>
        </AnimatePresence>
      </div>
      <ul className="mail-log mono" aria-hidden="true">
        <li>
          <span>Fri 09:02</span> Sent
        </li>
        <li>
          <span>Fri 09:14</span> Opened
        </li>
        <li data-done="true">
          <span>Fri 09:15</span> Card updated
        </li>
      </ul>
    </div>
  );
}

function Calculator() {
  const [mrr, setMrr] = useState(120000);
  const [share, setShare] = useState(7);
  const lost = Math.round((mrr * share * 12) / 100);
  const back = Math.round(lost * 0.71);
  return (
    <div className="calc">
      <div className="calc-form">
        <label htmlFor="mrr">
          <span>Monthly recurring revenue</span>
          <b>
            <NumberFlow value={mrr} format={usd} locales="en-US" />
          </b>
        </label>
        <input
          id="mrr"
          type="range"
          min={10000}
          max={500000}
          step={5000}
          value={mrr}
          onChange={(e) => setMrr(Number(e.target.value))}
          style={{ "--fill": `${((mrr - 10000) / 490000) * 100}%` } as React.CSSProperties}
        />
        <label htmlFor="share">
          <span>Renewals that fail</span>
          <b>
            <NumberFlow value={share} suffix="%" format={{ maximumFractionDigits: 1 }} />
          </b>
        </label>
        <input
          id="share"
          type="range"
          min={2}
          max={12}
          step={0.5}
          value={share}
          onChange={(e) => setShare(Number(e.target.value))}
          style={{ "--fill": `${((share - 2) / 10) * 100}%` } as React.CSSProperties}
        />
        <p className="fine">An illustration with invented rates. Your numbers will differ.</p>
      </div>
      <div className="calc-result">
        <p>Back in your account over twelve months</p>
        <p className="calc-big">
          <NumberFlow value={back} format={usd} locales="en-US" />
        </p>
        <div className="calc-bar" aria-hidden="true">
          <i />
        </div>
        <dl>
          <div>
            <dt>Failing without retries</dt>
            <dd>
              <NumberFlow value={lost} format={usd} locales="en-US" />
            </dd>
          </div>
          <div>
            <dt>Still lost with Lapse</dt>
            <dd>
              <NumberFlow value={lost - back} format={usd} locales="en-US" />
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

const plans = [
  {
    name: "Recover",
    price: "5%",
    note: "of what Lapse brings back",
    features: ["Nothing recovered, nothing owed", "Smart retries and card updater", "Emails and texts in your voice", "As many flows as you need"],
    featured: true,
  },
  {
    name: "Flat",
    price: "$499",
    note: "a month",
    features: ["For teams recovering over $10,000 a month", "Everything in Recover", "Your own rules per decline code", "A person who knows your account"],
    featured: false,
  },
];
const faq = [
  {
    q: "Will customers be charged twice?",
    a: "No. A retry is the same charge, tried again. Once it goes through, the flow stops and every later step is skipped.",
  },
  {
    q: "How many times does Lapse retry a card?",
    a: "Twice at most in this concept. Banks notice merchants who hammer a declined card, and it lowers your approval rate for everyone else.",
  },
  {
    q: "What does the customer see?",
    a: "In most cases, nothing: the retry clears and the ordinary receipt arrives. Only when the retry fails do they get one email, and one text if you turn that on.",
  },
  {
    q: "What happens when nothing works?",
    a: "The plan is paused, not cancelled. Access stays on for 14 days, and updating the card brings everything back as it was.",
  },
  {
    q: "Is Lapse a real product?",
    a: "No. This page is a design concept. The companies, the rates and the prices are invented, and nothing here is financial advice.",
  },
];

function Footer() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  return (
    <footer className="footer" ref={ref}>
      <motion.div className="wrap" variants={cascade(0, 0.1)} initial="hidden" animate={inView ? "show" : "hidden"}>
        <div className="footer-lead">
          <motion.h2 variants={rise}>Keep the customers who meant to stay.</motion.h2>
          <motion.div className="footer-cta" variants={rise}>
            <p>Connect your billing once. From the next failed renewal on, Lapse takes it from there.</p>
            <div className="hero-actions">
              <Button onClick={start}>
                Start recovering <ArrowRight size={16} />
              </Button>
              <Button variant="outline" nativeButton={false} render={<a href="#pricing" />}>
                See pricing
              </Button>
            </div>
          </motion.div>
        </div>
        <motion.div
          className="mega"
          data-on={inView}
          variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } } }}
        >
          <p className="mega-meter mono">
            <NumberFlow value={inView ? 100 : 0} suffix="%" /> recovered
          </p>
          <p className="wordmark" aria-label="Lapse">
            <span className="wordmark-ghost" aria-hidden="true">
              Lapse
            </span>
            <span className="wordmark-fill" aria-hidden="true">
              Lapse
            </span>
          </p>
        </motion.div>
        <motion.div className="footer-cols" variants={cascade(0.1, 0.09)}>
          <motion.div className="footer-brand" variants={rise}>
            <a href="#top" className="brand">
              <Mark /> Lapse
            </a>
            <p>Payment recovery that retries first and writes second.</p>
            <p className="status">
              <i /> Retries running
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
            <a href="#flow">Run the test</a>
            <a href="#flow">Change the retry day</a>
            <a href="#why">Pick a decline reason</a>
            <a href="#features">Change the email tone</a>
          </motion.nav>
          <motion.nav aria-label="Project" variants={rise}>
            <p>Project</p>
            <a href={source("lapse")}>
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
          <Credit slug="lapse" name="Lapse" note="The companies, the rates and the prices are invented, and nothing here is financial advice." />
        </motion.div>
      </motion.div>
    </footer>
  );
}

export default function Lapse() {
  const [menu, setMenu] = useState(false);
  const reached = useReached(sectionIds);
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      {/* No header bar: an island floats over the page, and the sections sit on a recovery line that fills up as you read. */}
      <motion.header className="island" initial={{ opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <a href="#top" className="brand">
          <Mark /> Lapse
        </a>
        <nav className="trail" aria-label="Main">
          {links.map((l, i) => (
            <a key={l.href} href={l.href} data-state={stateOf(i, reached)} aria-current={i === reached ? "true" : undefined}>
              <i aria-hidden="true" />
              {l.label}
            </a>
          ))}
        </nav>
        <span className="trail-mini" aria-hidden="true">
          {links.map((l, i) => (
            <i key={l.href} data-state={stateOf(i, reached)} />
          ))}
        </span>
        <div className="nav-right">
          <button type="button" className="text-button nav-extra" onClick={start}>
            Sign in
          </button>
          <Button size="sm" className="nav-extra" onClick={start}>
            Start recovering
          </Button>
          <button type="button" className="menu-button" aria-label="Open menu" onClick={() => setMenu(true)}>
            <span />
          </button>
        </div>
      </motion.header>
      <MobileMenu
        open={menu}
        onOpenChange={setMenu}
        name="Lapse"
        tagline="Every failed payment, recovered."
        links={links}
        cta="Start recovering"
        onCta={start}
      />

      <main id="main">
        <Hero />
        <Ticker />

        <section className="band">
          <Reveal className="wrap">
            <dl className="stats">
              <div>
                <dt>
                  <CountIn value={4.2} prefix="$" suffix="M" format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />
                </dt>
                <dd>brought back for subscription teams last year</dd>
              </div>
              <div>
                <dt>
                  <CountIn value={71} suffix="%" />
                </dt>
                <dd>of failed renewals recovered within fourteen days</dd>
              </div>
              <div>
                <dt>
                  <CountIn value={2} /> in 3
                </dt>
                <dd>customers saved before a single email is sent</dd>
              </div>
            </dl>
          </Reveal>
        </section>

        <section className="section" id="why">
          <div className="wrap">
            <Reveal className="head split">
              <div>
                <p className="eyebrow mono">
                  <b>01</b> Why payments fail
                </p>
                <h2>
                  A decline is a reason, <em>not a verdict.</em>
                </h2>
              </div>
              <p className="lede">Most billing tools answer every decline the same way: three blind retries and a stern email. Lapse reads the code and picks the play.</p>
            </Reveal>
            <Reveal delay={0.1}>
              <Reasons />
            </Reveal>
          </div>
        </section>

        <section className="section" id="features">
          <div className="wrap">
            <Reveal className="head">
              <p className="eyebrow mono">
                <b>02</b> Features
              </p>
              <h2>
                Quiet when it works. <em>Polite when it does not.</em>
              </h2>
            </Reveal>
            <motion.div className="bento" variants={cascade(0, 0.1)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.12 }}>
              <motion.article className="tile tile-wide" variants={tileIn}>
                <div>
                  <h3>Retries land when the money does</h3>
                  <p>Lapse keeps a map of when your approvals are highest, per bank and per customer, and aims every retry at the brightest cell.</p>
                </div>
                <Heatmap />
              </motion.article>
              <motion.article className="tile tile-tall" variants={tileIn}>
                <h3>Emails in your voice</h3>
                <p>One message, one button, no login. Choose how it sounds.</p>
                <Voice />
              </motion.article>
              <motion.article className="tile" variants={tileIn}>
                <h3>New card, same customer</h3>
                <p>When a bank reissues a card, Lapse picks up the new number from the network.</p>
                <div className="cards" aria-hidden="true">
                  <p>
                    <span className="mono">•••• 4410</span>
                    <small className="mono">08/26</small>
                  </p>
                  <ArrowRight size={16} />
                  <p data-new="true">
                    <span className="mono">•••• 9021</span>
                    <small className="mono">08/30</small>
                  </p>
                </div>
              </motion.article>
              <motion.article className="tile tile-coral" variants={tileIn}>
                <h3>A pause, not a goodbye</h3>
                <p>When nothing works, the plan sleeps. One tap wakes it up with everything in place.</p>
                <p className="grace" aria-hidden="true">
                  <b>
                    <CountIn value={14} />
                  </b>
                  <span>days of access before a plan is paused</span>
                </p>
              </motion.article>
              <motion.article className="tile tile-lime" variants={tileIn}>
                <div>
                  <h3>Every dollar, accounted for</h3>
                  <p>Each recovered payment is listed with the step that brought it back, so finance can check the fee to the cent.</p>
                </div>
                <ul className="ledger mono" aria-hidden="true">
                  <li>
                    <span>Dana R. · first retry</span> <b>+$59</b>
                  </li>
                  <li>
                    <span>Okoro Studio · new card</span> <b>+$129</b>
                  </li>
                  <li>
                    <span>M. Lindqvist · text</span> <b>+$59</b>
                  </li>
                </ul>
              </motion.article>
            </motion.div>
          </div>
        </section>

        <section className="section" id="calculator">
          <div className="wrap">
            <Reveal className="head">
              <p className="eyebrow mono">
                <b>03</b> Calculator
              </p>
              <h2>
                What failed renewals <em>cost you</em> in a year.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <Calculator />
            </Reveal>
          </div>
        </section>

        <section className="section" id="pricing">
          <div className="wrap pricing">
            <Reveal className="head">
              <p className="eyebrow mono">
                <b>04</b> Pricing
              </p>
              <h2>
                Paid when <em>you are.</em>
              </h2>
              <p className="lede">Prices are invented for this concept. Nothing is billed.</p>
            </Reveal>
            <motion.div className="plans" variants={cascade(0, 0.12)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }}>
              {plans.map((p) => (
                <motion.article className="plan" key={p.name} data-featured={p.featured} variants={tileIn}>
                  <p className="plan-name">{p.name}</p>
                  <p className="price">
                    {p.price} <span>{p.note}</span>
                  </p>
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>
                        <Check size={15} strokeWidth={2.6} /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button variant={p.featured ? "default" : "outline"} onClick={start}>
                    {p.featured ? "Start recovering" : "Talk to us"}
                  </Button>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap faq-grid">
            <Reveal className="head">
              <p className="eyebrow mono">
                <b>05</b> FAQ
              </p>
              <h2>
                Before you connect <em>your billing.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <Faq items={faq} />
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
      <Toaster />
    </MotionConfig>
  );
}
