"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronsUpDown,
  CircleHelp,
  CornerDownLeft,
  LayoutGrid,
  Package,
  ScanBarcode,
  Search,
  Send,
  Sparkles,
  Tag,
  Truck,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { CountIn, Pill, spring, useActiveSection } from "@/components/motion-kit";
import { Credit, Faq, LN, SUPPORT, concept, source } from "@/components/kit";

const ease = [0.2, 0.7, 0.2, 1] as const;
const usd = { style: "currency", currency: "USD", minimumFractionDigits: 2 } as const;
const start = () => concept("Larder", "There is no shop to connect. Apply the suggested order or switch to a busy weekend instead.");

/* Load-in: every block arrives blurred and slightly low, one after the other. */
const rise = {
  hidden: { opacity: 0, y: 16, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.65, ease } },
};
const cascade = (delayChildren = 0, staggerChildren = 0.08) => ({
  hidden: {},
  show: { transition: { delayChildren, staggerChildren } },
});

/* The page is laid out like the product: these sections are the sidebar. */
const sections = [
  { id: "top", label: "Overview", icon: LayoutGrid },
  { id: "stock", label: "Stock", icon: Package },
  { id: "orders", label: "Orders", icon: Truck },
  { id: "how", label: "How it works", icon: Sparkles },
  { id: "pricing", label: "Pricing", icon: Tag },
  { id: "faq", label: "FAQ", icon: CircleHelp },
];

type Shelf = "Dairy" | "Bakery" | "Pantry";
type Product = { id: string; name: string; sku: string; shelf: Shelf; onHand: number; perDay: number; pack: number; cost: number; supplier: "greenway" | "baker" | "hollis" };
const products: Product[] = [
  { id: "oat", name: "Oat milk 1 L", sku: "DA-0142", shelf: "Dairy", onHand: 14, perDay: 9, pack: 12, cost: 1.45, supplier: "greenway" },
  { id: "eggs", name: "Free-range eggs, 6", sku: "DA-0077", shelf: "Dairy", onHand: 22, perDay: 8, pack: 12, cost: 2.1, supplier: "greenway" },
  { id: "yogurt", name: "Greek yogurt 500 g", sku: "DA-0191", shelf: "Dairy", onHand: 30, perDay: 6, pack: 12, cost: 0.95, supplier: "greenway" },
  { id: "sourdough", name: "Sourdough loaf", sku: "BK-0003", shelf: "Bakery", onHand: 6, perDay: 11, pack: 6, cost: 2.4, supplier: "baker" },
  { id: "croissant", name: "Butter croissant", sku: "BK-0011", shelf: "Bakery", onHand: 12, perDay: 14, pack: 12, cost: 0.8, supplier: "baker" },
  { id: "beans", name: "Arabica beans 250 g", sku: "PA-0310", shelf: "Pantry", onHand: 9, perDay: 3, pack: 6, cost: 5.2, supplier: "greenway" },
  { id: "oil", name: "Olive oil 500 ml", sku: "PA-0256", shelf: "Pantry", onHand: 18, perDay: 2, pack: 6, cost: 4.6, supplier: "hollis" },
  { id: "passata", name: "Tomato passata", sku: "PA-0418", shelf: "Pantry", onHand: 40, perDay: 3, pack: 12, cost: 1.1, supplier: "hollis" },
];
const shelves: Shelf[] = ["Dairy", "Bakery", "Pantry"];

const weeks = [91.2, 92, 91.4, 93.1, 94.6, 95.2, 96.4, 97, 96.6, 97.8, 98.6, 99.2];
const gaps = [14, 12, 13, 10, 8, 7, 5, 4, 5, 3, 2, 1];
const W = 640;
const H = 200;
const point = (v: number, i: number): [number, number] => [(i / (weeks.length - 1)) * W, H - ((v - 89) / 11) * H];
const smooth = (pts: [number, number][]) =>
  pts.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [px, py] = pts[i - 1];
    const cx = (px + x) / 2;
    return `${d} C${cx},${py} ${cx},${y} ${x},${y}`;
  }, "");

function Mark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="7" fill="currentColor" />
      <path d="M6.5 7.6h11M6.5 12h11M6.5 16.4h11" stroke="var(--side)" strokeWidth="1.9" strokeLinecap="round" />
      <rect x="8.2" y="8.7" width="3.4" height="3.3" rx="1" fill="var(--butter)" />
      <rect x="13" y="13.1" width="3.4" height="3.3" rx="1" fill="var(--leaf-2)" />
    </svg>
  );
}

function Spark({ values, tone }: { values: number[]; tone?: "warn" }) {
  const max = Math.max(...values);
  return (
    <span className="spark" data-tone={tone} aria-hidden="true">
      {values.map((v, i) => (
        <i key={i} style={{ height: `${Math.max(8, (v / max) * 100)}%` }} />
      ))}
    </span>
  );
}

function Chart() {
  const [hover, setHover] = useState(weeks.length - 1);
  const pts = weeks.map(point);
  const line = smooth(pts);
  const [hx, hy] = pts[hover];
  return (
    <div
      className="chart"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setHover(Math.max(0, Math.min(weeks.length - 1, Math.round(((e.clientX - r.left) / r.width) * (weeks.length - 1)))));
      }}
      onPointerLeave={() => setHover(weeks.length - 1)}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="fill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#f2b84b" stopOpacity="0.2" />
            <stop offset="1" stopColor="#2f9e5b" stopOpacity="0.42" />
          </linearGradient>
          <linearGradient id="stroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#e0a52f" />
            <stop offset="1" stopColor="#2f9e5b" />
          </linearGradient>
        </defs>
        <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#fill)" />
        <motion.path
          d={line}
          fill="none"
          stroke="url(#stroke)"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease, delay: 0.9 }}
        />
      </svg>
      <span className="chart-on" style={{ left: `${(3 / (weeks.length - 1)) * 100}%` }} aria-hidden="true">
        <b>Larder on</b>
      </span>
      <span className="chart-guide" style={{ left: `${(hx / W) * 100}%` }} aria-hidden="true" />
      <span className="chart-dot" style={{ left: `${(hx / W) * 100}%`, top: `${(hy / H) * 100}%` }} aria-hidden="true" />
      <p className="chart-tip" style={{ left: `${(hx / W) * 100}%`, top: `${(hy / H) * 100}%` }} data-flip={hover > 8}>
        <span>Week {35 + hover}</span>
        <b>{weeks[hover].toFixed(1)}% in stock</b>
        <span>
          {gaps[hover]} empty {gaps[hover] === 1 ? "shelf" : "shelves"}
        </span>
      </p>
      <p className="chart-axis mono" aria-hidden="true">
        <span>Wk 35</span>
        <span>Wk 38</span>
        <span>Wk 41</span>
        <span>Wk 44</span>
        <span>Wk 46</span>
      </p>
    </div>
  );
}

const steps = [
  { icon: ScanBarcode, title: "Connect the till", text: "Larder reads what you sell from the till you already have. No stock count to type in, no spreadsheet to keep." },
  { icon: CalendarDays, title: "It learns your week", text: "Saturdays, school holidays, the first warm day: within a month it knows how fast each product leaves the shelf." },
  { icon: Send, title: "Orders leave on time", text: "One order per supplier, sent before their cut-off, in the format they already accept. You approve with one tap." },
];
const plans = [
  { name: "Corner", price: 0, note: "one shop, up to 200 products", features: ["Low-stock warnings", "Suggested orders", "One supplier"], featured: false },
  { name: "Market", price: 39, note: "a month, per shop", features: ["Unlimited products and suppliers", "Orders sent for you", "Busy-day forecasts", "Waste report each Monday"], featured: true },
  { name: "Chain", price: 99, note: "a month, up to 5 shops", features: ["Everything in Market", "Stock moved between shops", "One order for all shops"], featured: false },
];
const faq = [
  { q: "Do I have to count my stock first?", a: "Once, roughly. After that Larder follows what the till sells and what each delivery brings in, and asks you to check a shelf only when the numbers look wrong." },
  { q: "Does it send orders without asking?", a: "Only if you tell it to. By default every order waits for your tap, and you can change a quantity or remove a line before it goes." },
  { q: "My suppliers take orders by email and by phone.", a: "In this concept Larder sends the order the way each supplier takes it: an email, a message, or a sheet you can read out on the phone." },
  { q: "What about products that go off?", a: "Short-life products are ordered for fewer days of cover, and Larder tells you what to mark down before it has to be thrown away." },
  { q: "Is Larder a real product?", a: "No. This page is a design concept. The shop, the suppliers, the figures and the prices are invented." },
];
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const saturdays = [42, 38, 44, 51, 58, 96, 61];

export default function Larder() {
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const [shelf, setShelf] = useState<Shelf | "All">("All");
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const { active, select } = useActiveSection(
    sections.map((s) => s.id),
    220,
  );
  const current = active ?? "top";
  const listRef = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => {
    return products.map((p) => {
      const rate = p.perDay * (busy ? 1.5 : 1);
      const short = p.supplier === "greenway" && p.onHand / rate < 4;
      const qty = short ? Math.ceil(Math.max(0, 7 * rate - p.onHand) / p.pack) * p.pack : 0;
      const coming = applied ? qty : 0;
      const cover = (p.onHand + coming) / rate;
      const status = coming ? "Ordered" : p.supplier === "baker" ? "Baked daily" : cover < 4 ? "Low" : "Healthy";
      return { ...p, rate, qty, cover, status };
    });
  }, [busy, applied]);
  const order = rows.filter((r) => r.qty > 0);
  const total = order.reduce((sum, r) => sum + r.qty * r.cost, 0);
  const low = rows.filter((r) => r.status === "Low").length;
  const coverAll = rows.reduce((sum, r) => sum + Math.min(r.cover, 14), 0) / rows.length;
  const visible = rows.filter((r) => shelf === "All" || r.shelf === shelf);

  const apply = () => {
    setApplied(true);
    toast("Order sent to Greenway Wholesale", { description: `${order.length} lines, arriving Thursday at 7:00. It is a demo, nothing was ordered.` });
  };
  const go = (id: string) => {
    select(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const pickShelf = (s: Shelf | "All") => {
    setShelf(s);
    go("stock");
  };

  /* ⌘K: the search field of the sidebar opens a command menu for the whole page. */
  const commands = [
    ...sections.map((s) => ({ label: `Go to ${s.label}`, hint: "Section", run: () => go(s.id) })),
    applied
      ? { label: "Undo the order", hint: "Demo", run: () => setApplied(false) }
      : { label: "Apply the suggested order", hint: "Demo", run: apply },
    { label: busy ? "Back to a normal week" : "Switch to a busy weekend", hint: "Demo", run: () => setBusy((v) => !v) },
    ...shelves.map((s) => ({ label: `Show the ${s} shelf`, hint: "Shelf", run: () => pickShelf(s) })),
    { label: "Start free", hint: "Account", run: start },
  ];
  const found = commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const openPalette = (open: boolean) => {
    setPalette(open);
    setQuery("");
    setCursor(0);
  };
  const runCommand = (i: number) => {
    const command = found[i];
    if (!command) return;
    openPalette(false);
    window.setTimeout(command.run, 80);
  };

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="bars" aria-hidden="true" />
      <div className="shell">
        {/* No header: the navigation is the sidebar of the product. */}
        <motion.aside className="side" initial={{ opacity: 0, x: -18, filter: "blur(8px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} transition={{ duration: 0.7, ease }}>
          <a href="#top" className="brand" onClick={() => select("top")}>
            <Mark /> Larder
          </a>
          <p className="shop">
            <span className="shop-icon" />
            <span>
              <b>Fennel &amp; Rye</b>
              <small>Corner shop · 214 products</small>
            </span>
            <ChevronsUpDown size={15} />
          </p>
          <button type="button" className="find" onClick={() => openPalette(true)}>
            <Search size={16} /> <span>Search</span> <kbd className="mono">⌘K</kbd>
          </button>
          <nav className="side-nav" aria-label="Main">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} aria-current={current === s.id ? "true" : undefined} onClick={() => select(s.id)}>
                {current === s.id && <Pill id="side-pill" className="side-pill" />}
                <s.icon size={17} />
                <span>{s.label}</span>
                {s.id === "stock" && (
                  <b className="mono" data-tone={low ? "warn" : undefined}>
                    {low}
                  </b>
                )}
                {s.id === "orders" && <b className="mono">{applied ? 3 : 2}</b>}
              </a>
            ))}
          </nav>
          <div className="side-group">
            <p>Shelves</p>
            {shelves.map((s) => (
              <button key={s} type="button" aria-pressed={shelf === s} onClick={() => pickShelf(shelf === s ? "All" : s)}>
                <i data-shelf={s} /> <span>{s}</span> <b className="mono">{rows.filter((r) => r.shelf === s).length}</b>
              </button>
            ))}
          </div>
          <div className="side-card">
            <p>
              <b>Free for one shop</b>
              <span>Warnings and suggested orders, for as long as you like.</span>
            </p>
            <Button size="sm" onClick={start}>
              Start free <ArrowRight size={15} />
            </Button>
            <button type="button" className="text-button" onClick={start}>
              Sign in
            </button>
          </div>
        </motion.aside>

        <main id="main" className="main">
          <motion.section className="hero" id="top" variants={cascade(0.2, 0.09)} initial="hidden" animate="show">
            <div className="hero-head">
              <div>
                <motion.p className="crumbs" variants={rise}>
                  Fennel &amp; Rye <i>/</i> <b>Overview</b> <span className="mono">Tue 12 Nov · 16:40</span>
                </motion.p>
                <motion.h1 variants={rise}>
                  The shelf that <em>reorders itself.</em>
                </motion.h1>
              </div>
              <motion.div className="hero-side" variants={rise}>
                <p>Larder learns how every product sells in your shop, warns you before a shelf runs empty and sends the order to your supplier.</p>
                <div className="hero-actions">
                  <Button onClick={start}>
                    Start free <ArrowRight size={16} />
                  </Button>
                  <div className="seg" role="group" aria-label="Week to simulate">
                    {[false, true].map((b) => (
                      <button key={String(b)} type="button" aria-pressed={busy === b} onClick={() => setBusy(b)}>
                        {busy === b && <Pill id="week-pill" />}
                        <span>{b ? "Busy weekend" : "Normal week"}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            <motion.dl className="kpis" variants={rise}>
              <div>
                <dt>Running low</dt>
                <dd data-tone={low ? "warn" : "good"}>
                  <NumberFlow value={low} />
                </dd>
                <p>
                  <b>{applied ? "order sent" : busy ? "busy weekend" : "to order today"}</b>
                </p>
                <Spark values={[9, 8, 9, 7, 7, 6, 5, 6, 4, 4, 3, Math.max(low, 0.4)]} tone={low ? "warn" : undefined} />
              </div>
              <div>
                <dt>Days of cover</dt>
                <dd>
                  <NumberFlow value={coverAll} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />
                </dd>
                <p>
                  <b>target 7</b>
                </p>
                <Spark values={[4, 4.4, 4.2, 5, 5.2, 5.6, 5.5, 6, 6.2, 6.1, 6.6, Math.max(coverAll, 1)]} />
              </div>
              <div>
                <dt>Empty shelves</dt>
                <dd>1</dd>
                <p>
                  <b className="good">−13</b> in 12 weeks
                </p>
                <Spark values={gaps} />
              </div>
              <div>
                <dt>Thrown away</dt>
                <dd>
                  $64
                </dd>
                <p>
                  <b className="good">−38%</b> vs October
                </p>
                <Spark values={[11, 10, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5]} />
              </div>
            </motion.dl>

            <div className="hero-grid">
              <motion.article className="panel panel-chart" variants={rise}>
                <header>
                  <h2>Products in stock</h2>
                  <p>Last 12 weeks</p>
                  <span className="badge">Full week</span>
                </header>
                <p className="chart-big">
                  99.2% <span className="good">+8.0</span> <small>since week 35</small>
                </p>
                <Chart />
              </motion.article>

              <motion.article className="panel panel-order" variants={rise} data-applied={applied}>
                <header>
                  <h2>Suggested order</h2>
                  <span className="badge">{applied ? "Sent" : "Cut-off 18:00"}</span>
                </header>
                <div className="order">
                  <p className="order-to">
                    <b>Greenway Wholesale</b>
                    <span className="mono">Thu 14, 7:00</span>
                  </p>
                  <p className="order-why">{busy ? "A busy weekend is coming: four products will not last until Monday." : "Three products run out before the next delivery."}</p>
                  <ul>
                    <AnimatePresence initial={false}>
                      {order.map((r) => (
                        <motion.li key={r.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring}>
                          <span>{r.name}</span>
                          <b className="mono">
                            +<NumberFlow value={r.qty} />
                          </b>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  <p className="order-total">
                    <span>Total</span>
                    <b>
                      <NumberFlow value={total} format={usd} locales="en-US" />
                    </b>
                  </p>
                  <div className="order-actions">
                    {applied ? (
                      <>
                        <p className="order-done">
                          <Check size={15} strokeWidth={3} /> Sent at 16:40
                        </p>
                        <button type="button" className="text-button" onClick={() => setApplied(false)}>
                          <Undo2 size={14} /> Undo
                        </button>
                      </>
                    ) : (
                      <>
                        <Button onClick={apply}>Send order</Button>
                        <p className="order-effect">
                          Running low <b>{low}</b> <ArrowRight size={13} /> <b className="good">{Math.max(0, low - order.length)}</b>
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </motion.article>
            </div>
          </motion.section>

          <section className="panel block" id="stock">
            <header>
              <h2>Stock</h2>
              <p>
                {visible.length} of 214 products {busy && <b className="warn">· busy weekend</b>}
              </p>
              <div className="seg" role="group" aria-label="Shelf">
                {(["All", ...shelves] as const).map((s) => (
                  <button key={s} type="button" aria-pressed={shelf === s} onClick={() => setShelf(s)}>
                    {shelf === s && <Pill id="shelf-pill" />}
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            </header>
            <div className="table" role="table" aria-label="Stock by product">
              <div className="tr th" role="row">
                <span role="columnheader">Product</span>
                <span role="columnheader">On hand</span>
                <span role="columnheader">Sells a day</span>
                <span role="columnheader">Cover</span>
                <span role="columnheader">Status</span>
              </div>
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((r) => (
                  <motion.div key={r.id} className="tr" role="row" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    <span role="cell" className="td-name">
                      <i data-shelf={r.shelf} />
                      <b>{r.name}</b>
                      <small className="mono">{r.sku}</small>
                    </span>
                    <span role="cell" className="mono">
                      {r.onHand}
                      {r.status === "Ordered" && <em> +{r.qty}</em>}
                    </span>
                    <span role="cell" className="mono">
                      <NumberFlow value={r.rate} format={{ maximumFractionDigits: 1 }} />
                    </span>
                    <span role="cell" className="td-cover">
                      <span className="cover" data-status={r.status}>
                        <i style={{ width: `${Math.min(100, (r.cover / 10) * 100)}%` }} />
                      </span>
                      <b className="mono">
                        <NumberFlow value={r.cover} format={{ maximumFractionDigits: 1 }} /> d
                      </b>
                    </span>
                    <span role="cell">
                      <span className="status" data-status={r.status}>
                        {r.status}
                      </span>
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>

          <section className="panel block" id="orders">
            <header>
              <h2>Orders this week</h2>
              <p>One order per supplier, before their cut-off</p>
            </header>
            <div className="orders">
              <p className="orders-days mono" aria-hidden="true">
                <span />
                {week.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </p>
              <p className="orders-row">
                <span>
                  <b>Baker&apos;s Dozen</b>
                  <small>Every day at 5:30</small>
                </span>
                {week.map((d) => (
                  <i key={d} data-state="sent" />
                ))}
              </p>
              <p className="orders-row">
                <span>
                  <b>Hollis Dry Goods</b>
                  <small>Tuesdays at 10:00</small>
                </span>
                {week.map((d, i) => (
                  <i key={d} data-state={i === 1 ? "sent" : undefined} />
                ))}
              </p>
              <p className="orders-row">
                <span>
                  <b>Greenway Wholesale</b>
                  <small>{applied ? "Sent today, arrives Thursday" : "Waiting for your tap"}</small>
                </span>
                {week.map((d, i) => (
                  <i key={d} data-state={i === 3 ? (applied ? "sent" : "draft") : undefined} />
                ))}
              </p>
            </div>
          </section>

          <section className="block" id="how">
            <div className="head">
              <p className="eyebrow mono">How it works</p>
              <h2>From the till to the delivery van, without a spreadsheet.</h2>
            </div>
            <ol className="steps">
              {steps.map((s, i) => (
                <motion.li key={s.title} className="panel" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8%" }} transition={{ duration: 0.55, ease, delay: i * 0.08 }}>
                  <span className="step-icon">
                    <s.icon size={20} />
                  </span>
                  <span className="step-n mono">0{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </motion.li>
              ))}
            </ol>
            <div className="bento">
              <article className="panel tile-wide">
                <div>
                  <h3>It knows your Saturdays</h3>
                  <p>Each product gets its own week. Larder orders more croissants for Saturday and fewer for Monday, without being told.</p>
                </div>
                <div className="weekbars" aria-hidden="true">
                  {saturdays.map((v, i) => (
                    <span key={week[i]} data-peak={i === 5}>
                      <i style={{ height: `${v}%` }} />
                      <small className="mono">{week[i]}</small>
                    </span>
                  ))}
                </div>
              </article>
              <article className="panel tile-dark">
                <h3>Less in the bin</h3>
                <p>Short-life products are ordered for fewer days, and marked down before they turn.</p>
                <p className="tile-big">
                  <b>
                    <CountIn value={38} suffix="%" />
                  </b>
                  <span>less thrown away in a month</span>
                </p>
              </article>
            </div>
          </section>

          <section className="block" id="pricing">
            <div className="head">
              <p className="eyebrow mono">Pricing</p>
              <h2>Priced per shop. Free for the first one.</h2>
              <p className="lede">Prices are invented for this concept. Nothing is billed.</p>
            </div>
            <div className="plans">
              {plans.map((p) => (
                <article className="panel plan" key={p.name} data-featured={p.featured}>
                  <p className="plan-name">{p.name}</p>
                  <p className="price">
                    ${p.price} <span>{p.note}</span>
                  </p>
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>
                        <Check size={15} strokeWidth={2.6} /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button variant={p.featured ? "default" : "outline"} onClick={start}>
                    {p.price === 0 ? "Start free" : `Choose ${p.name}`}
                  </Button>
                </article>
              ))}
            </div>
          </section>

          <section className="block faq-grid" id="faq">
            <div className="head">
              <p className="eyebrow mono">FAQ</p>
              <h2>Asked at the counter.</h2>
            </div>
            <Faq items={faq} />
          </section>

          <footer className="panel footer">
            <div className="footer-lead">
              <h2>Never write “sorry, we&apos;re out” again.</h2>
              <div>
                <p>Connect the till today. The first suggested order is ready tomorrow morning.</p>
                <Button onClick={start}>
                  Start free <ArrowRight size={16} />
                </Button>
              </div>
            </div>
            <p className="wordmark" aria-hidden="true">
              <span>Larder</span>
            </p>
            <p className="barcode mono" aria-hidden="true">
              <i /> <span>5 012345 678900</span>
            </p>
            <nav className="footer-links" aria-label="Footer">
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} onClick={() => select(s.id)}>
                  {s.label}
                </a>
              ))}
              <a href={source("larder")}>
                Source code <ArrowUpRight size={13} />
              </a>
              <a href={LN}>
                Made by LN <ArrowUpRight size={13} />
              </a>
              <a href={SUPPORT}>
                Support <ArrowUpRight size={13} />
              </a>
            </nav>
            <Credit slug="larder" name="Larder" note="The shop, the suppliers, the figures and the prices are invented." />
          </footer>
        </main>
      </div>

      {/* On a phone the sidebar becomes a tab bar. */}
      <nav className="tabbar" aria-label="Sections">
        {sections.slice(0, 3).concat(sections[4]).map((s) => (
          <a key={s.id} href={`#${s.id}`} aria-current={current === s.id ? "true" : undefined} onClick={() => select(s.id)}>
            <s.icon size={19} />
            <span>{s.label}</span>
          </a>
        ))}
        <button type="button" onClick={() => openPalette(true)}>
          <Search size={19} />
          <span>Search</span>
        </button>
      </nav>

      <Dialog open={palette} onOpenChange={openPalette}>
        <DialogContent className="palette">
          <DialogTitle className="sr-only">Command menu</DialogTitle>
          <DialogDescription className="sr-only">Jump to a section or run a demo action.</DialogDescription>
          <label className="palette-input">
            <Search size={17} />
            <input
              autoFocus
              value={query}
              placeholder="Go to a section, or try the demo"
              aria-label="Search the page"
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setCursor((c) => Math.min(found.length - 1, c + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setCursor((c) => Math.max(0, c - 1));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  runCommand(cursor);
                }
              }}
            />
          </label>
          <div className="palette-list" ref={listRef} role="listbox" aria-label="Commands">
            {found.map((c, i) => (
              <button key={c.label} type="button" role="option" aria-selected={cursor === i} onPointerMove={() => setCursor(i)} onClick={() => runCommand(i)}>
                <span>{c.label}</span>
                <small>{c.hint}</small>
                <CornerDownLeft size={14} />
              </button>
            ))}
            {found.length === 0 && <p>Nothing on the shelf for “{query}”.</p>}
          </div>
        </DialogContent>
      </Dialog>
      <Toaster />
    </MotionConfig>
  );
}
