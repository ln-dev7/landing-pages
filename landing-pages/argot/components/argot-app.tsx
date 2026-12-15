"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookMarked, Check, GitPullRequest, Languages, LoaderCircle, Plus, ScanText, Users } from "lucide-react";
import { toast } from "sonner";
import { Pill, spring } from "@/components/motion-kit";

export type Lang = { code: string; name: string; native: string };
export const langs: Lang[] = [
  { code: "fr", name: "French", native: "Français" },
  { code: "de", name: "German", native: "Deutsch" },
  { code: "es", name: "Spanish", native: "Español" },
  { code: "ja", name: "Japanese", native: "日本語" },
  { code: "pt", name: "Portuguese (Brazil)", native: "Português" },
  { code: "ko", name: "Korean", native: "한국어" },
];

type Tone = "formal" | "casual";
/** One translation, or a formal and a casual one when the language makes the difference. */
type Entry = string | [formal: string, casual: string];
type Str = {
  key: string;
  en: string;
  kind: string;
  screen: string;
  max: number;
  note?: string;
  t: Record<string, Entry>;
};

const strings: Str[] = [
  {
    key: "settings.save",
    en: "Save your changes",
    kind: "Button",
    screen: "Settings",
    max: 32,
    t: {
      fr: ["Enregistrez vos modifications", "Enregistre tes modifications"],
      de: ["Speichern Sie Ihre Änderungen", "Speichere deine Änderungen"],
      es: ["Guarde sus cambios", "Guarda tus cambios"],
      ja: ["変更を保存してください", "変更を保存しよう"],
      pt: "Salve suas alterações",
      ko: ["변경 사항을 저장하세요", "변경 사항을 저장해요"],
    },
  },
  {
    key: "home.welcome",
    en: "Welcome back, {name}",
    kind: "Heading",
    screen: "Home",
    max: 40,
    note: "{name} keeps its place in every word order.",
    t: {
      fr: "Bon retour, {name}",
      de: "Willkommen zurück, {name}",
      es: "Hola de nuevo, {name}",
      ja: ["おかえりなさい、{name}さん", "おかえり、{name}"],
      pt: "Que bom ver você de novo, {name}",
      ko: ["{name} 님, 다시 오신 것을 환영합니다", "{name} 님, 다시 만나서 반가워요"],
    },
  },
  {
    key: "cart.empty",
    en: "Your cart is empty",
    kind: "Empty state",
    screen: "Cart",
    max: 36,
    t: {
      fr: ["Votre panier est vide", "Ton panier est vide"],
      de: ["Ihr Warenkorb ist leer", "Dein Warenkorb ist leer"],
      es: ["Su carrito está vacío", "Tu carrito está vacío"],
      ja: ["カートは空です", "カートは空だよ"],
      pt: "Seu carrinho está vazio",
      ko: ["장바구니가 비어 있습니다", "장바구니가 비어 있어요"],
    },
  },
  {
    key: "billing.trial",
    en: "Your trial ends in {days} days",
    kind: "Banner",
    screen: "Billing",
    max: 48,
    note: "Glossary: “trial” is always “essai”, “Testphase” and “prueba”.",
    t: {
      fr: ["Votre essai se termine dans {days} jours", "Ton essai se termine dans {days} jours"],
      de: ["Ihre Testphase endet in {days} Tagen", "Deine Testphase endet in {days} Tagen"],
      es: ["Su prueba termina en {days} días", "Tu prueba termina en {days} días"],
      ja: ["トライアルはあと{days}日で終了します", "トライアルはあと{days}日で終わるよ"],
      pt: "Seu teste termina em {days} dias",
      ko: ["체험판이 {days}일 후에 종료됩니다", "체험판이 {days}일 후에 끝나요"],
    },
  },
  {
    key: "auth.forgot",
    en: "Forgot your password?",
    kind: "Link",
    screen: "Sign in",
    max: 32,
    t: {
      fr: "Mot de passe oublié ?",
      de: "Passwort vergessen?",
      es: ["¿Olvidó su contraseña?", "¿Olvidaste tu contraseña?"],
      ja: ["パスワードをお忘れですか？", "パスワードを忘れた？"],
      pt: "Esqueceu sua senha?",
      ko: ["비밀번호를 잊으셨나요?", "비밀번호를 잊었나요?"],
    },
  },
];
const TOTAL = 128;
const tones: Tone[] = ["formal", "casual"];
const pick = (entry: Entry, tone: Tone) => (typeof entry === "string" ? entry : entry[tone === "formal" ? 0 : 1]);

/** Variables such as {name} are shown as tokens, the way a translator sees them. */
export function tokens(text: string) {
  return text.split(/(\{[a-z]+\})/g).map((part, i) =>
    /^\{[a-z]+\}$/.test(part) ? (
      <span className="var" key={i}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** Types a translation in, one character at a time, once its turn comes. */
function Typed({ text, delay, onDone }: { text: string; delay: number; onDone: () => void }) {
  const reduce = useReducedMotion();
  const chars = useMemo(() => Array.from(text), [text]);
  const [n, setN] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (reduce) {
      setN(chars.length);
      done.current();
      return;
    }
    let i = 0;
    let tick = 0;
    const start = window.setTimeout(() => {
      tick = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= chars.length) {
          window.clearInterval(tick);
          done.current();
        }
      }, 20);
    }, delay);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(tick);
    };
  }, [chars, delay, reduce]);

  if (n === 0) return <span className="skeleton" aria-hidden="true" />;
  return (
    <span className="typed" aria-label={text}>
      <span aria-hidden="true">{tokens(chars.slice(0, n).join(""))}</span>
      {n < chars.length && <i className="caret" aria-hidden="true" />}
    </span>
  );
}

function Row({ lang, text, max, delay, live }: { lang: Lang; text: string; max: number; delay: number; live: boolean }) {
  const [done, setDone] = useState(false);
  const length = Array.from(text).length;
  return (
    <motion.li
      className="row"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={spring}
      style={{ "--c": `var(--${lang.code})` } as React.CSSProperties}
    >
      <span className="code mono" title={lang.name}>
        {lang.code}
      </span>
      <span className="row-text" lang={lang.code === "pt" ? "pt-BR" : lang.code}>
        {live ? <Typed text={text} delay={delay} onDone={() => setDone(true)} /> : <span className="skeleton" aria-hidden="true" />}
      </span>
      <span className="fit mono" data-done={done}>
        <span className="fit-bar" aria-hidden="true">
          <i style={{ width: done ? `${Math.min(100, (length / max) * 100)}%` : 0 }} />
        </span>
        <span className="fit-count">
          {done ? length : "··"}/{max}
        </span>
        <Check size={13} strokeWidth={3} aria-hidden="true" />
      </span>
    </motion.li>
  );
}

export default function ArgotApp({ boot }: { boot: number }) {
  const [live, setLive] = useState(false);
  const [selected, setSelected] = useState(0);
  const [tone, setTone] = useState<Tone>("formal");
  const [count, setCount] = useState(4);
  const [progress, setProgress] = useState<Record<string, number>>({ fr: 100, de: 100, es: 96, ja: 92, pt: 0, ko: 0 });
  const [pr, setPr] = useState<"idle" | "opening" | "open">("idle");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const id = window.setTimeout(() => setLive(true), boot);
    const pending = timers.current;
    return () => {
      window.clearTimeout(id);
      pending.forEach((t) => window.clearTimeout(t));
    };
  }, [boot]);

  const visible = langs.slice(0, count);
  const next = langs[count];
  const string = strings[selected];
  const translated = visible.reduce((sum, l) => sum + Math.round((TOTAL * progress[l.code]) / 100), 0);
  const share = Math.round((translated / (TOTAL * visible.length)) * 100);

  const addLanguage = () => {
    if (!next) return;
    setCount((c) => c + 1);
    [38, 74, 100].forEach((value, i) => {
      timers.current.push(window.setTimeout(() => setProgress((p) => ({ ...p, [next.code]: value })), 350 + i * 750));
    });
  };
  const openPr = () => {
    if (pr !== "idle") return;
    setPr("opening");
    timers.current.push(
      window.setTimeout(() => {
        setPr("open");
        toast("Pull request #482 is open", {
          description: `${visible.length} locale files changed, every check passed. It is a demo, nothing was pushed.`,
        });
      }, 1100),
    );
  };

  return (
    <div className="win" role="region" aria-label="Argot demo, a release being translated" data-live={live}>
      <aside className="side" aria-hidden="true">
        <p className="workspace">
          <span className="workspace-icon" />
          <span>
            <b>Kettle</b>
            <small>iOS · Android · Web</small>
          </span>
        </p>
        <ul className="side-nav">
          <li data-current="true">
            <ScanText size={16} /> Strings <span className="mono">{TOTAL}</span>
          </li>
          <li>
            <BookMarked size={16} /> Glossary <span className="mono">34</span>
          </li>
          <li>
            <GitPullRequest size={16} /> Releases <span className="mono">12</span>
          </li>
          <li>
            <Users size={16} /> Reviewers <span className="mono">5</span>
          </li>
        </ul>
        <div>
          <p className="side-label">Languages</p>
          <ul className="side-langs">
            <AnimatePresence initial={false}>
              {visible.map((l) => (
                <motion.li
                  key={l.code}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={spring}
                  style={{ "--c": `var(--${l.code})` } as React.CSSProperties}
                >
                  <i className="dot" />
                  <span>{l.native}</span>
                  <span className="mono">
                    <NumberFlow value={live ? progress[l.code] : 0} suffix="%" />
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </aside>

      <div className="strings">
        <p className="strings-head">
          <span>Release 4.2</span>
          <span className="mono">{TOTAL} strings</span>
        </p>
        <div className="strings-list" role="group" aria-label="Strings in this release">
          {strings.map((s, i) => (
            <button key={s.key} type="button" className="string" aria-pressed={selected === i} onClick={() => setSelected(i)}>
              {selected === i && <Pill id="string-pill" className="string-pill" />}
              <span className="mono">{s.key}</span>
              <b>{tokens(s.en)}</b>
            </button>
          ))}
        </div>
        <p className="strings-more mono">+ {TOTAL - strings.length} more in this release</p>
      </div>

      <div className="detail">
        <div className="detail-bar">
          <p className="agent" data-on={live}>
            <i /> Agent {live ? "running" : "starting"}
          </p>
          <div className="tone" role="group" aria-label="Tone of voice">
            {tones.map((t) => (
              <button key={t} type="button" aria-pressed={tone === t} onClick={() => setTone(t)}>
                {tone === t && <Pill id="tone-pill" />}
                <span>{t === "formal" ? "Formal" : "Casual"}</span>
              </button>
            ))}
          </div>
          <button type="button" className="pr-button" data-state={pr} onClick={openPr} disabled={pr === "opening"}>
            {pr === "opening" ? <LoaderCircle size={15} className="spin" /> : pr === "open" ? <Check size={15} strokeWidth={2.6} /> : <GitPullRequest size={15} />}
            <span>{pr === "open" ? "PR #482 open" : pr === "opening" ? "Opening" : "Open pull request"}</span>
          </button>
        </div>

        <div className="source">
          <p className="source-key mono">{string.key}</p>
          <p className="source-text">{tokens(string.en)}</p>
          <p className="source-tags">
            <span>{string.kind}</span>
            <span>{string.screen} screen</span>
            <span>Up to {string.max} characters</span>
          </p>
        </div>

        <ul className="rows" aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((l, i) => {
              const text = pick(string.t[l.code], tone);
              return <Row key={`${string.key}-${l.code}-${text}`} lang={l} text={text} max={string.max} delay={i * 170} live={live} />;
            })}
          </AnimatePresence>
        </ul>

        {next ? (
          <button type="button" className="add-lang" onClick={addLanguage}>
            <Plus size={15} /> Add {next.name}
          </button>
        ) : (
          <p className="add-lang" data-done="true">
            <Languages size={15} /> Six languages in this demo, forty in Argot
          </p>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {string.note && (
            <motion.p
              key={string.key}
              className="note"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <BookMarked size={14} /> <span>{tokens(string.note)}</span>
            </motion.p>
          )}
        </AnimatePresence>

        <div className="detail-foot">
          <p>
            <b className="mono">
              <NumberFlow value={live ? translated : 0} />
            </b>{" "}
            of <span className="mono">{TOTAL * visible.length}</span> translated
          </p>
          <span className="meter" aria-hidden="true">
            <motion.i animate={{ width: `${live ? share : 0}%` }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }} />
          </span>
          <p className="mono">
            <NumberFlow value={live ? share : 0} suffix="%" />
          </p>
        </div>
      </div>
    </div>
  );
}
