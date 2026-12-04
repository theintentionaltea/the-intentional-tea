module.exports = function(eleventyConfig) {
  // Static assets
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("style.css");
  // Self-hosted Lora + Instrument Sans (fonts.css, the woff2 files, OFL.txt). Every page links /fonts/fonts.css; no Google Fonts.
  eleventyConfig.addPassthroughCopy("fonts");
  // Cookie consent: loads GA + the Pinterest tag only after Accept (every page includes it)
  eleventyConfig.addPassthroughCopy("consent.js");
  // Shared accessibility helpers: dialogs, marquee pause, new-tab notice
  eleventyConfig.addPassthroughCopy("a11y.js");
  // Conversion events (GA4 + Pinterest), consent-gated: a no-op until the visitor clicks Accept
  eleventyConfig.addPassthroughCopy("events.js");
  eleventyConfig.addPassthroughCopy("fit-quiz.js");
  eleventyConfig.addPassthroughCopy("fit-quiz.css");
  // One nav bar, footer and email sign-up for every page (3 Dec 2026; was preview-chrome.css/js, local only)
  eleventyConfig.addPassthroughCopy("site-chrome.css");
  eleventyConfig.addPassthroughCopy("site-chrome.js");
  // The browser half of the form spam guard (time-trap token); every page with a sign-up or intake form loads it
  eleventyConfig.addPassthroughCopy("form-guard.js");
  // Compiled Tailwind, built by `npm run css` before eleventy runs. Replaces the Play CDN.
  eleventyConfig.addPassthroughCopy("tailwind.css");
  // netlify/ is NOT copied: Netlify bundles functions from the repo. Copying it published the function source (19 Nov audit B6).

  // Static HTML pages — copy flat to _site root, skip template processing
  const staticPages = [
    "index.html",
    "about.html",
    "services.html",
    "shop.html",
    "social.html",
    "freebies.html",
    "404.html",
    "thank-you-newsletter.html",
    "thank-you-booking.html",
    "thank-you-quote.html",
    "thank-you-intake.html",
    "thank-you-astrology.html",
    // Legal pages. These were NOT in this list, so eleventy turned each into its own folder and
    // published them at /privacy/ while every page footer links to /privacy.html. All four legal
    // links 404 on every page, live (checked 2026-09-27). Flat output matches the links.
    "privacy.html",
    "terms.html",
    "refunds.html",
    "disclaimer.html",
    // Accessibility statement (20 Nov 2026), flat like the other legal pages so /accessibility.html resolves
    "accessibility.html",
    "portfolio.html", // hidden portfolio page (noindex, not in nav); public address /portfolio. Since 3 Dec 2026 = portfolio-new.html (tools/port-previews.mjs)
  ];
  staticPages.forEach((page) => {
    eleventyConfig.addPassthroughCopy(page);
    eleventyConfig.ignores.add(page);
  });

  // Per-product shop pages and the Pinterest product feed, copied through as-is like the static pages
  // above. A Pinterest catalog needs a unique product URL on a domain Pinterest can verify, and
  // marketplaces (Etsy, Gumroad) cannot be claimed — so these are the catalog's landing pages.
  // There are no product pages since her 20 Nov call: the feed links each product to its shop card (shop#slug + UTMs)
  // and its image is images/shop/feed/<cover>.jpg (the shop cover as JPEG). Updated 28 Nov 2026.
  eleventyConfig.addPassthroughCopy("shop");
  eleventyConfig.ignores.add("shop/**");
  eleventyConfig.addPassthroughCopy("pinterest-feed.csv");

  // Deliverables pass through as-is. Eleventy was turning each start-here page into its own folder,
  // which broke the relative link to start-here.css (they rendered unstyled), and the five PDFs were
  // not being published at all.
  // Neither of these was ever published — both 404'd on the live site, so search engines had no
  // sitemap and no crawl rules.
  // Google Search Console ownership check — must be served verbatim at the site root
  eleventyConfig.addPassthroughCopy('google08cf9ffb235122eb.html');
  eleventyConfig.ignores.add('google08cf9ffb235122eb.html');

  eleventyConfig.addPassthroughCopy('robots.txt');
  eleventyConfig.addPassthroughCopy('sitemap.xml');
  // llms.txt: plain-text summary for AI assistants (what she sells, who for, prices, main pages)
  eleventyConfig.addPassthroughCopy('llms.txt');

  // the intake pages load these; without them the forms render unstyled and inert
  eleventyConfig.addPassthroughCopy('intake');

  // The Services & Pricing Guide, downloaded from services.html and handed out by ManyChat.
  // Built by BUSINESS-OPERATIONS/guide/build-services-guide.mjs in the HQ folder; do not hand-edit.
  eleventyConfig.addPassthroughCopy('downloads');

  eleventyConfig.addPassthroughCopy('deliverables/*.html');
  eleventyConfig.addPassthroughCopy('deliverables/*.pdf');
  eleventyConfig.addPassthroughCopy('deliverables/start-here.css');
  eleventyConfig.ignores.add('deliverables/**');

  // No blog on the site (her 17 Nov 2026 call: long form is Substack; 3 Dec: /blog must show the 404 page).
  // The old sources are kept, unpublished, in docs/archive/blog. These ignores make sure a blog file put back at the
  // root can never build: no /blog page, no post pages, no feed. netlify.toml answers /blog, /blog.html and /blog/*
  // with the site's 404 page.
  eleventyConfig.ignores.add("blog.html");
  eleventyConfig.ignores.add("blog.njk");
  eleventyConfig.ignores.add("posts/**");
  eleventyConfig.ignores.add("_includes/post.njk");
  eleventyConfig.ignores.add("feed.njk");
  eleventyConfig.ignores.add("feed.xml");

  // Repo docs (deploy checklists, audits) are never published
  eleventyConfig.ignores.add("docs/**");
  // Work-in-progress and preview pages never publish (2 Dec 2026 site-map check): only portfolio.html is the portfolio.
  eleventyConfig.ignores.add("portfolio-spreads.html");
  eleventyConfig.ignores.add("portfolio-next.html");
  eleventyConfig.ignores.add("portfolio-6pm.html");
  // Archive sweep 4 Dec 2026: old portfolio builds (incl. portfolio-new.html) and other leftovers live here, never published.
  eleventyConfig.ignores.add("_archive-2026-12-04/**");
  // portfolio-new.html is the portfolio redesign under review at localhost:8080 (3 Dec 2026). It was NOT ignored, so
  // the build published it at /portfolio-new/. It stays the review copy; tools/port-previews.mjs copies it into portfolio.html (/portfolio).
  eleventyConfig.ignores.add("portfolio-new.html");
  eleventyConfig.ignores.add("preview/**");
  // Whole-site matching previews (3 Dec 2026): local review copies only, never published. tools/port-previews.mjs copies
  // each one over its real page (index, about, services, shop, freebies, social), which is what publishes.
  eleventyConfig.ignores.add("preview-*.html");
  eleventyConfig.ignores.add("content-audit/**");

  // Internal/operational files — never publish
  eleventyConfig.ignores.add(".claude/**");
  eleventyConfig.ignores.add("content-audit/**");
  eleventyConfig.ignores.add("products/**");
  eleventyConfig.ignores.add("node_modules/**");
  // Repo tools and their output (tools/test-functions.mjs and its log) are never published
  eleventyConfig.ignores.add("tools/**");

  // Date filter for post display
  eleventyConfig.addFilter("postDate", (dateStr) => {
    const d = dateStr instanceof Date ? dateStr : new Date(dateStr + "T12:00:00");
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d);
  });

  // Short date for structured data
  eleventyConfig.addFilter("isoDate", (dateStr) => {
    const d = dateStr instanceof Date ? dateStr : new Date(dateStr + "T12:00:00");
    return d.toISOString().slice(0, 10);
  });

  // The email templates are build sources, not pages of this website. Eleventy was publishing all
  // 27 of them, and /emails/02-business-elevation-welcome/ was live and readable by anyone
  // (checked 2026-09-27). Client email copy does not belong on the public site.
  eleventyConfig.ignores.add("emails/**");

  return {
    dir: {
      input: ".",
      output: "_site",
      includes: "_includes",
    },
    htmlTemplateEngine: false,
    markdownTemplateEngine: "njk",
  };
};
