/*
 * Shadcn Pages Free, in the browser. The pages are complete HTML (scripts/build-site.mjs writes them from
 * projects.js); this file only adds what needs a click: theme, menu, copy, the collection filters
 * and the live preview on each landing page.
 */
(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  /* Theme: the system setting by default, the visitor's choice once they have made one. */
  const theme = () =>
    root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const syncTheme = () =>
    $$(".theme-toggle").forEach((b) =>
      b.setAttribute("aria-label", `Switch to ${theme() === "dark" ? "light" : "dark"} theme`),
    );
  $$(".theme-toggle").forEach((b) =>
    b.addEventListener("click", () => {
      root.dataset.theme = theme() === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", root.dataset.theme);
      } catch {}
      syncTheme();
    }),
  );
  syncTheme();

  /* Header: a hairline once the page has moved, and the menu on small screens. */
  const header = $(".site-header");
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      header.classList.toggle("is-scrolled", scrollY > 8);
      queued = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const menuButton = $(".menu-toggle");
  const menu = $("#mobile-menu");
  menuButton?.addEventListener("click", () => {
    const open = menu.hidden;
    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // GitHub stars: the page ships with the count of its last build, and catches up when the API answers.
  const stars = $("[data-stars]");
  if (stars) {
    const show = (n) => {
      if (n > parseInt(stars.textContent.replace(/\D/g, ""), 10)) {
        stars.textContent = `${(Math.floor(n / 10) * 10).toLocaleString("en-US")}+`;
      }
    };
    let known = 0;
    try {
      known = Number(sessionStorage.getItem("stars")) || 0;
    } catch {}
    if (known) show(known);
    else {
      fetch("https://api.github.com/repos/ln-dev7/landing-pages")
        .then((r) => (r.ok ? r.json() : null))
        .then((repo) => {
          if (!repo || !repo.stargazers_count) return;
          show(repo.stargazers_count);
          try {
            sessionStorage.setItem("stars", repo.stargazers_count);
          } catch {}
        })
        .catch(() => {});
    }
  }

  /* An old link to a card on the home page (lp.lndev.me/#kudo) lands on that page's own address. */
  const wanted = decodeURIComponent(location.hash.slice(1));
  const slugs = ($('meta[name="lp-slugs"]')?.content || "").split(",");
  if (wanted && slugs.includes(wanted) && !document.getElementById(wanted)) {
    location.replace(`/landing-pages/${encodeURIComponent(wanted)}`);
    return;
  }

  /* Blocks rise in once. Without this script, or with reduced motion, they are simply there. */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }),
      { threshold: 0.04 },
    );
    root.classList.add("motion-ready");
    $$(".reveal").forEach((el) => observer.observe(el));
  }

  /* Copy buttons copy the commands of the block they sit in. */
  $$("[data-copy]").forEach((button) => {
    const label = button.textContent;
    let timer;
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copy);
      try {
        await navigator.clipboard.writeText(source.dataset.commands || source.textContent.trim());
        button.textContent = "Copied";
      } catch {
        button.textContent = "Select to copy";
      }
      clearTimeout(timer);
      timer = setTimeout(() => (button.textContent = label), 1800);
    });
  });

  /* Collection: style, theme and search filter the cards that are already in the page. */
  const cards = $$(".card[data-style]");
  if ($("#filters") && cards.length) {
    const params = new URLSearchParams(location.search);
    const state = {
      style: params.get("style") || "all",
      theme: params.get("theme") || "any",
      q: params.get("q") || "",
    };
    const search = $("#search");
    const status = $("#status");
    const empty = $("#empty");
    const strip = $(".pro-strip");
    search.value = state.q;
    const apply = () => {
      const needle = state.q.trim().toLowerCase();
      let shown = 0;
      cards.forEach((card) => {
        const match =
          (state.style === "all" || card.dataset.style === state.style) &&
          (state.theme === "any" || card.dataset.theme === state.theme) &&
          (!needle || card.dataset.search.includes(needle));
        card.hidden = !match;
        if (match) shown++;
      });
      $$("[data-filter-style]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.filterStyle === state.style)),
      );
      $$("[data-filter-theme]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.filterTheme === state.theme)),
      );
      status.textContent = `${shown} of ${cards.length} shown`;
      empty.hidden = shown > 0;
      if (strip) {
        // Keep the Pro strip after the sixth page that is shown, so a filter never leaves a lone card above it.
        const visible = cards.filter((card) => !card.hidden);
        strip.hidden = visible.length < 7;
        if (!strip.hidden && visible[5].nextElementSibling !== strip) visible[5].after(strip);
      }
      const next = new URLSearchParams();
      if (state.style !== "all") next.set("style", state.style);
      if (state.theme !== "any") next.set("theme", state.theme);
      if (needle) next.set("q", state.q.trim());
      const query = next.toString();
      history.replaceState(null, "", location.pathname + (query ? `?${query}` : "") + location.hash);
    };
    $$("[data-filter-style]").forEach((b) =>
      b.addEventListener("click", () => {
        state.style = b.dataset.filterStyle;
        apply();
      }),
    );
    $$("[data-filter-theme]").forEach((b) =>
      b.addEventListener("click", () => {
        state.theme = b.dataset.filterTheme;
        apply();
      }),
    );
    search.addEventListener("input", () => {
      state.q = search.value;
      apply();
    });
    $("[data-reset]")?.addEventListener("click", () => {
      Object.assign(state, { style: "all", theme: "any", q: "" });
      search.value = "";
      apply();
      search.focus();
    });
    apply();
  }

  /*
   * One landing page: the cover first, then the real page in a frame when asked.
   * The frame is drawn at a real screen size (1440 or 390 wide) and scaled down to fit,
   * so the page lays out exactly as it does in a browser window of that size.
   */
  const preview = $(".preview");
  if (preview) {
    const stage = $(".preview__stage", preview);
    const cover = $(".shot", stage);
    const run = $(".preview__run", preview);
    const sizes = { desktop: [1440, 900], mobile: [390, 760] };
    let view = "desktop";
    let frame = null;
    const fit = () => {
      if (!frame) return;
      const [width, height] = sizes[view];
      const scale = Math.min(1, stage.clientWidth / width);
      frame.style.width = `${width}px`;
      frame.style.height = `${height}px`;
      frame.style.transform = `scale(${scale})`;
      stage.style.height = `${Math.round(height * scale)}px`;
    };
    const goLive = () => {
      if (frame) return;
      frame = document.createElement("iframe");
      frame.src = preview.dataset.url;
      frame.title = `${preview.dataset.name}, live preview`;
      cover.hidden = true;
      run.hidden = true;
      stage.append(frame);
      preview.dataset.live = "true";
      $(".preview__note").textContent = "This is the real page, running in a frame. Scroll and click inside it.";
      if ("ResizeObserver" in window) new ResizeObserver(fit).observe(preview);
      fit();
    };
    run.addEventListener("click", goLive);
    $$("[data-view]", preview).forEach((b) =>
      b.addEventListener("click", () => {
        view = b.dataset.view;
        $$("[data-view]", preview).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        // A phone-sized view only exists live: there is no still picture of it.
        if (view === "mobile") goLive();
        fit();
      }),
    );
  }
})();
