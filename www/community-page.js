/*
 * Community pages, drawn from community.js: adding an entry there is all it takes.
 * Theme, menu and the rest are handled by script.js.
 */
(() => {
  "use strict";
  const repo = "https://github.com/ln-dev7/landing-pages/tree/master/community/";
  const ext = 'target="_blank" rel="noopener"';
  const out =
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const initials = (name) =>
    String(name || "?")
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  // Keep only usable entries, newest first, so a half-filled entry never breaks the page.
  const entries = (window.COMMUNITY || [])
    .filter((p) => p && p.slug && p.name && p.author && p.author.name && p.author.github)
    .sort((a, b) => String(b.added || "").localeCompare(String(a.added || "")));
  const avatar = (profile) => `<img src="${profile}.png?size=64" alt="" width="22" height="22" loading="lazy" decoding="async">`;
  // A page the maintainer reworked credits both: the author's concept, then the redesign.
  const byline = (p, profile) =>
    p.redesign && p.redesign.name
      ? `<p class="byline">${avatar(profile)}<span>Original concept by <a href="${profile}" ${ext}><strong>${esc(p.author.name)}</strong></a>, redesign by ${
          p.redesign.url ? `<a href="${esc(p.redesign.url)}" ${ext}><strong>${esc(p.redesign.name)}</strong></a>` : `<strong>${esc(p.redesign.name)}</strong>`
        }</span></p>`
      : `<a class="byline" href="${profile}" ${ext}>${avatar(profile)}<span>by <strong>${esc(p.author.name)}</strong> @${esc(p.author.github)}</span></a>`;
  const list = document.querySelector("#community-projects");
  const empty = document.querySelector("#community-empty");
  if (!entries.length) {
    list.hidden = true;
    empty.hidden = false;
    return;
  }
  list.innerHTML = entries
    .map((p) => {
      const live = p.url || `https://${p.slug}-lndev-community.vercel.app`;
      const source = p.source || repo + p.slug;
      const profile = `https://github.com/${encodeURIComponent(p.author.github)}`;
      const media = p.image
        ? `<img src="/${esc(String(p.image).replace(/^\//, ""))}" alt="${esc(p.name)} home page" width="1600" height="900" loading="lazy" decoding="async">`
        : `<span class="card__placeholder" aria-hidden="true">${esc(initials(p.name))}</span>`;
      return `<article class="card" id="${esc(p.slug)}">
        <a class="card__media" href="${esc(live)}" ${ext} aria-label="${esc(p.name)}, live preview">${media}</a>
        <div class="card__row"><h2 class="card__name"><a href="${esc(live)}" ${ext}>${esc(p.name)}</a></h2><a class="card__go" href="${esc(source)}" ${ext} aria-label="${esc(p.name)}, source code">Code ${out}</a></div>
        ${p.category ? `<p class="card__cat">${esc(p.category)}</p>` : ""}
        ${byline(p, profile)}
      </article>`;
    })
    .join("");
  // A broken avatar falls back to the author's initials.
  list.querySelectorAll(".byline img").forEach((img) =>
    img.addEventListener("error", () => {
      const fallback = document.createElement("i");
      fallback.textContent = initials(img.closest(".byline").querySelector("strong").textContent);
      img.replaceWith(fallback);
    }),
  );
})();
