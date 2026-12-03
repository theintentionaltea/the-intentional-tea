# The old site blog (kept, never published)

Her call (17 Nov 2026): no blog on the site; long form goes to Substack. Her checklist: "blog hidden everywhere, not deleted".

These are the blog sources as they stood before commit f340b60 (19 Nov 2026), restored here on 3 Dec 2026 so her
content is kept in the repo. `docs/**` is ignored by Eleventy, and `.eleventy.js` also ignores `blog.njk`, `blog.html`,
`posts/**` and `_includes/post.njk` at the root, so none of this can build. On Netlify, /blog, /blog.html and /blog/*
return the site's 404 page (netlify.toml).

To bring a blog back one day: move these files back to the repo root, remove those ignores and the 404 rules, and add
the posts to sitemap.xml and llms.txt.
