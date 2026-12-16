/*
 * Shadcn Pages Pro on the free site. The Pro site is open, so `live` is true and the free site shows:
 *   - a "Get Pro" button in the header (a "Sponsor" button takes its place when Pro is hidden);
 *   - the "Need the whole site?" block on the home page, with three covers;
 *   - a Pro strip in the middle of the collection;
 *   - a "Full site in Pro" tag on every free page listed in `fullSites`, and a link on that page's own page;
 *   - a "Shadcn Pages Pro" link in the footer.
 * Set `live: false`, run `node scripts/build-site.mjs`, and all of it disappears.
 * The pages are written by that script: run it after any change to this file.
 */
window.PRO = {
  live: true,
  name: "Shadcn Pages Pro",
  url: "https://shadcnpages.dev",
  // When the launch offer ends on the Pro site, set `launch` to the regular price (129): the strikethrough disappears.
  price: { launch: 99, regular: 129 },
  // Free pages that also exist as a complete site in Pro: free slug → Pro template slug.
  fullSites: { keel: "keel", hum: "hum", kudo: "kudo", mesa: "mesa", folio: "folio", argot: "argot", larder: "larder" },
  // The large cover of the "Need the whole site?" block on the home page; the next two in `showcase` sit under it.
  lead: "halcyon",
  // Pro covers, in this order (960×600 images in showcase/pro/).
  showcase: [
    { slug: "conduit", name: "Conduit", niche: "AI agents for operations" },
    { slug: "halcyon", name: "Halcyon", niche: "Uptime monitoring" },
    { slug: "shoal", name: "Shoal", niche: "Customer success" },
    { slug: "firstday", name: "Firstday", niche: "Job board" },
    { slug: "larder", name: "Larder", niche: "Retail and inventory" },
    { slug: "argot", name: "Argot", niche: "Localization" },
    { slug: "ostler", name: "Ostler", niche: "Business banking" },
    { slug: "plotline", name: "Plotline", niche: "Product analytics" },
    { slug: "bloop", name: "Bloop", niche: "Form builder" },
    { slug: "bastion", name: "Bastion", niche: "Compliance automation" },
    { slug: "ebb", name: "Ebb", niche: "Cash-flow forecasting" },
    { slug: "hearth", name: "Hearth", niche: "Smart heating" },
    { slug: "margin", name: "Margin", niche: "AI meeting notes" },
    { slug: "waypoint", name: "Waypoint", niche: "Fleet telematics" },
    { slug: "fader", name: "Fader", niche: "Podcast studio" },
    { slug: "keel", name: "Keel", niche: "Issue tracker" },
    { slug: "hum", name: "Hum", niche: "Team chat" },
    { slug: "folio", name: "Folio", niche: "Docs and wikis" },
    { slug: "kudo", name: "Kudo", niche: "Creator apps" },
    { slug: "mesa", name: "Mesa", niche: "Restaurant apps" },
  ],
};
