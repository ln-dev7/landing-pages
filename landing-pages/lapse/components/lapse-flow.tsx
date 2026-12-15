"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Hourglass, LoaderCircle, Mail, MessageSquare, Pause, Play, Receipt, Split, Zap } from "lucide-react";
import { Pill, spring, usePrefersReducedMotion } from "@/components/motion-kit";

type Retry = "payday" | "three" | "seven";
type NodeId = "trigger" | "wait" | "retry" | "receipt" | "email" | "sms" | "pause";

const retries: { id: Retry; label: string; wait: string; hint: string; charged: number }[] = [
  { id: "payday", label: "On payday", wait: "Friday at 9:00", hint: "When this customer's balance usually recovers", charged: 197 },
  { id: "three", label: "After 3 days", wait: "3 days later", hint: "At the hour of the first attempt", charged: 152 },
  { id: "seven", label: "After 7 days", wait: "7 days later", hint: "At the hour of the first attempt", charged: 131 },
];
const FAILED = 312;
const AVERAGE = 59;
const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

const details: Record<NodeId, { title: string; text: string; preview?: { from: string; lines: string[] } }> = {
  trigger: {
    title: "Payment failed",
    text: "Fires the moment a renewal is declined. Lapse reads the decline code first: an empty balance and a stolen card do not get the same treatment.",
  },
  wait: {
    title: "Wait for the right morning",
    text: "Nothing is sent yet. Most declines are a matter of timing, so the flow holds until the card is likely to clear.",
  },
  retry: {
    title: "Retry the card",
    text: "One quiet attempt. If it goes through, the customer gets a receipt and never learns there was a problem.",
  },
  receipt: {
    title: "Send the receipt",
    text: "The ordinary receipt, at the ordinary time. No apology, no warning, nothing to do.",
    preview: { from: "Receipt", lines: ["Your Kettle Pro renewal went through.", "$59.00 · Visa ending 4410"] },
  },
  email: {
    title: "Ask for a new card",
    text: "Sent only when the retry fails. One link, already signed in, straight to the card form.",
    preview: {
      from: "Email",
      lines: ["Your card didn't go through", "It happens. Update it in one click and your plan carries on as if nothing happened."],
    },
  },
  sms: {
    title: "Text before pausing",
    text: "A short message two days later, for the people who do not open email. It is the last nudge.",
    preview: { from: "Text message", lines: ["Hi Dana, your Kettle renewal is still waiting on a card. Fix it here: kettle.example/pay"] },
  },
  pause: {
    title: "Pause, never cancel",
    text: "Access stays on for 14 days, then the plan sleeps. One tap brings everything back, with nothing lost.",
  },
};

function Link({ on, label, count, tone }: { on: boolean; label?: string; count?: number; tone?: "yes" | "no" }) {
  return (
    <div className="link" data-on={on} data-tone={tone} aria-hidden="true">
      <i />
      {label && (
        <span className="link-label mono">
          {label} <NumberFlow value={count ?? 0} />
        </span>
      )}
    </div>
  );
}

export default function LapseFlow({ boot }: { boot: number }) {
  const reduce = usePrefersReducedMotion();
  const [retry, setRetry] = useState<Retry>("payday");
  const [sms, setSms] = useState(true);
  const [selected, setSelected] = useState<NodeId>("email");
  const [stage, setStage] = useState(-1);
  const [running, setRunning] = useState(false);
  const [ran, setRan] = useState(false);
  const timer = useRef(0);
  const end = useRef(5);

  const mode = retries.find((r) => r.id === retry)!;
  const last = sms ? 5 : 4;
  const declined = FAILED - mode.charged;
  const updated = Math.round(declined * (sms ? 0.54 : 0.41));
  const paused = declined - updated;
  const recovered = mode.charged + updated;
  end.current = last;

  // Each step lights up at its stage; idle, the whole flow is lit.
  const at: Record<NodeId, number> = { trigger: 0, wait: 1, retry: 2, receipt: 3, email: 3, sms: 4, pause: last };
  const shown = running ? stage : ran || reduce ? last : -1;
  const on = (id: NodeId) => shown >= at[id];

  const run = useCallback(() => {
    window.clearInterval(timer.current);
    setRunning(true);
    setStage(-1);
    let s = -1;
    timer.current = window.setInterval(() => {
      s += 1;
      setStage(s);
      if (s > end.current) {
        window.clearInterval(timer.current);
        setRunning(false);
        setRan(true);
      }
    }, 560);
  }, []);

  useEffect(() => {
    if (reduce) return;
    const id = window.setTimeout(run, boot);
    return () => {
      window.clearTimeout(id);
      window.clearInterval(timer.current);
    };
  }, [boot, reduce, run]);

  const firstRetry = on("receipt") ? mode.charged : 0;
  const newCard = shown >= last ? updated : 0;
  const lost = shown >= last ? paused : 0;
  const total = firstRetry + newCard;

  const node = (id: NodeId, icon: React.ReactNode, kind: string, title: string, text: string, badge?: React.ReactNode) => (
    <motion.button
      layout
      type="button"
      className="node"
      data-kind={id}
      data-on={on(id)}
      aria-pressed={selected === id}
      onClick={() => setSelected(id)}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={spring}
    >
      <span className="node-head">
        {icon}
        <span>{kind}</span>
        {badge}
      </span>
      <span className="node-body">
        <b>{title}</b>
        <span>{text}</span>
      </span>
    </motion.button>
  );

  const detail = details[selected];

  return (
    <div className="win" role="region" aria-label="Lapse demo, a recovery flow you can test">
      <div className="win-bar">
        <p className="crumbs">
          <span>Flows</span> <i>/</i> <b>Failed payment recovery</b>
        </p>
        <p className="run-status mono" data-running={running} aria-live="polite">
          <i /> {running ? "Running on 312 payments" : ran || reduce ? "Test passed" : "Ready"}
        </p>
        <button type="button" className="run" onClick={run} disabled={running}>
          {running ? <LoaderCircle size={15} className="spin" /> : <Play size={14} />}
          <span>{running ? "Running" : "Run test"}</span>
        </button>
      </div>

      <div className="win-body">
        <aside className="settings">
          <div>
            <p className="panel-label">Retry the card</p>
            <div className="radio" role="radiogroup" aria-label="When to retry the card">
              {retries.map((r) => (
                <button key={r.id} type="button" role="radio" aria-checked={retry === r.id} onClick={() => setRetry(r.id)}>
                  {retry === r.id && <Pill id="retry-pill" />}
                  <span className="radio-dot" />
                  <span>{r.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="panel-label">Before pausing</p>
            <button type="button" className="switch" role="switch" aria-checked={sms} onClick={() => setSms((v) => !v)}>
              <span className="switch-track">
                <motion.i layout transition={spring} />
              </span>
              Send a text message
            </button>
          </div>
          <p className="settings-hint">Change a setting and the figures follow. Select a step to see what the customer gets.</p>
        </aside>

        <div className="canvas">
          <div className="flow">
            {node(
              "trigger",
              <Zap size={14} />,
              "Trigger",
              "Payment failed",
              "Card declined on renewal",
              <span className="node-badge mono">
                <NumberFlow value={on("trigger") ? FAILED : 0} /> this month
              </span>,
            )}
            <Link on={on("wait")} />
            {node("wait", <Hourglass size={14} />, "Wait until", mode.wait, mode.hint)}
            <Link on={on("retry")} />
            {node("retry", <Split size={14} />, "Retry and branch", "Charge the card again", "No message is sent first")}
            <div className="fork" data-on={on("receipt")}>
              <div className="branch">
                <Link on={on("receipt")} label="Charged" count={firstRetry} tone="yes" />
                {node("receipt", <Receipt size={14} />, "Email", "Send the receipt", "As if nothing happened")}
              </div>
              <div className="branch">
                <Link on={on("email")} label="Declined" count={on("email") ? declined : 0} tone="no" />
                {node("email", <Mail size={14} />, "Email", "Ask for a new card", "One click, already signed in")}
                <AnimatePresence initial={false} mode="popLayout">
                  {sms && (
                    <motion.div key="sms" className="branch-step" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Link on={on("sms")} />
                      {node("sms", <MessageSquare size={14} />, "Text message", "Last nudge, two days later", "Short and polite")}
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.div className="branch-step" layout transition={spring}>
                  <Link on={on("pause")} />
                  {node("pause", <Pause size={14} />, "Subscription", "Pause, never cancel", "Access kept for 14 days")}
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        <aside className="inspect">
          <div className="panel">
            <p className="panel-label">
              Recovered <span className="mono">sample data</span>
            </p>
            <p className="panel-big">
              <NumberFlow value={total * AVERAGE} format={usd} locales="en-US" />
            </p>
            <div className="split-bar" aria-hidden="true">
              <i data-part="first" style={{ flexGrow: firstRetry }} />
              <i data-part="card" style={{ flexGrow: newCard }} />
              <i data-part="lost" style={{ flexGrow: shown >= last ? lost : FAILED }} />
            </div>
            <ul className="legend">
              <li data-part="first">
                First retry <b className="mono">{firstRetry}</b>
              </li>
              <li data-part="card">
                New card <b className="mono">{newCard}</b>
              </li>
              <li data-part="lost">
                Paused <b className="mono">{lost}</b>
              </li>
            </ul>
            <p className="rate">
              <span>Recovery rate</span>
              <b className="mono">
                <NumberFlow value={shown >= last ? Math.round((recovered / FAILED) * 100) : Math.round((total / FAILED) * 100)} suffix="%" />
              </b>
            </p>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected}
              className="panel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <p className="panel-label">Selected step</p>
              <p className="panel-title">{detail.title}</p>
              <p className="panel-text">{detail.text}</p>
              {detail.preview && (
                <div className="preview">
                  <p className="mono">{detail.preview.from}</p>
                  {detail.preview.lines.map((line, i) => (
                    <p key={line} data-lead={i === 0}>
                      {line}
                    </p>
                  ))}
                </div>
              )}
              {selected === "pause" && (
                <p className="preview-ok">
                  <Check size={14} strokeWidth={3} /> Nothing is deleted
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}
