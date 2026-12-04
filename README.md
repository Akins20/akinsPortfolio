# Elijah Ogunbiyi — portfolio

Personal portfolio of Elijah Ogunbiyi, full-stack & AI engineer in Lagos.
Plain HTML and vanilla JavaScript, styled with Tailwind CSS v4. No frontend framework.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:5173 (Tailwind rebuilds as you edit)
```

`PORT=4000 npm run dev` picks another port. If style changes don't show up (some external or network
drives don't report file changes), use `POLL=1 npm run dev`.

## Build

```bash
npm run build        # header/footer into every page, minified CSS, SEO URLs/sitemap, then dist/
```

Commit `assets/css/site.css` after building. It's generated, but committing it means the site works as
plain static files anywhere.

## Where things live

```
index.html                 Home: intro, numbers, featured work, services summary, process, experience
work/index.html            /work: every project, with niche filters
work/*.html                One case study per project
services.html              /services: full service list, ways to work, process, FAQ
about.html                 /about: story, principles, experience, education, tools
contact.html               /contact: details, what happens next, the form
404.html                   Not-found page
functions/api/*.js         Cloudflare Pages Functions: contact form + inbound email (Resend)
api/*.js                   The same two endpoints as Vercel functions (kept so either host works)
_headers                   Cloudflare Pages caching and security headers
src/partials/              Shared header and footer, copied into every page by scripts/partials.mjs
src/css/main.css           All styling: theme colours, fonts, components (edit this)
assets/css/site.css        Built stylesheet (generated, don't edit)
assets/js/config.js        Email, WhatsApp, links, CV path, form endpoint, availability
assets/js/*.js             Theme toggle, clock, contact form, toast, 404 maze
assets/shots/              Real screenshots of live projects (desktop + mobile)
assets/fonts/              IBM Plex Sans (variable) and IBM Plex Mono, latin subset
assets/img/                Portrait, favicons and app icons, share image (og.png)
site.config.json           Your live URL, used for link previews and the sitemap
UX-LAWS.md                 How the Laws of UX and UI principles are applied
```

## Common edits

**Contact details, links, availability.** Change them once in `assets/js/config.js`. Every link marked
`data-link="…"` (header, footer, contact section, WhatsApp buttons) is filled from it. Set `available: false` to hide the
"Available for freelance work" badges.

**Homepage copy.** Edit `index.html` directly. Every section is marked with a comment.

**Header and footer.** Edit `src/partials/header.html` or `footer.html`, never the copies inside the pages.
`npm run dev` and `npm run build` copy them into every page between the `<!-- header -->` /
`<!-- footer -->` markers (or run `npm run build:partials`).

**A project page.** Edit `work/<project>.html`. The text lives inside `<div class="prose-case">`.

**Add a project.**
1. Copy an existing `work/*.html` page and change the text, facts and links.
2. Add a card for it to `work/index.html` (copy an `<li data-tags="…">`; the tags drive the filters), and to
   the featured grid in `index.html` if it should be on the homepage.
3. Add it to the "Case studies" list in `src/partials/footer.html` if it's featured.
4. Update the previous/next links on the neighbouring pages.

**Screenshots.** Put new images in `assets/shots/`: desktop at 1600×1000 (plus a 960-wide WebP) and
mobile at 585×1266, in WebP with a JPEG fallback. Show them with `class="shot"` (a hairline border, no frame).

**Colours and fonts.** The theme tokens are at the top of `src/css/main.css`: IBM Carbon's Gray 100
(dark, the default) and White (light) themes. Blue is for links and focus only, green for "Live", yellow for
"In development". Change a token and both themes update everywhere.

## Hosting (free): Cloudflare Workers

The live site deploys as a Cloudflare **Worker** with static assets (`wrangler.jsonc`, `worker/index.js`).
Workers Builds is connected to this repo: every push to `main` runs `npm run build` then `npx wrangler deploy`;
other branches get preview versions. Static files are served straight from `dist/`; only `/api/*` runs code.
Add `RESEND_API_KEY` and `RESEND_WEBHOOK_SECRET` under **Worker → Settings → Variables and Secrets**.
Test locally with `npm run build && npx wrangler dev`.

### Alternative: Cloudflare Pages

The site is static plus two small functions, so it runs on Cloudflare Pages' free plan (unlimited
bandwidth and requests for static files; 100,000 function requests a day).

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**, pick this repo.
2. Build settings: framework preset **None**, build command `npm run build`, output directory `dist`.
   Cloudflare picks up `functions/` automatically, so `/api/contact` and `/api/inbound` just work.
3. **Settings → Variables and Secrets** (Production): add `RESEND_API_KEY` and `RESEND_WEBHOOK_SECRET` as secrets.
4. **Custom domains → Set up a domain**: add `elijahogunbiyi.com` (and `www`). If the domain's DNS is already
   on Cloudflare this is one click; otherwise move the nameservers to Cloudflare or add the CNAME it shows.
   Keep the existing Resend MX/TXT records when you move DNS.
5. Every push to `main` deploys; other branches get preview URLs on `*.pages.dev`.

Or from the terminal: `npx wrangler pages deploy dist --project-name elijahogunbiyi` after `npm run build`.

## Contact form and email receiving

The contact form posts to `/api/contact`, which sends through Resend from
`contact@elijahogunbiyi.com` to `ogunbiye@gmail.com`. Visitor replies go to the visitor's email address.

The inbound endpoint `/api/inbound` verifies Resend webhook signatures, retrieves received email content,
and forwards it to `ogunbiye@gmail.com`. It also forwards attachments up to a combined 15 MB.

### Required environment variables

Set these in **Cloudflare → Pages → Settings → Variables and Secrets** (or Vercel → Settings → Environment Variables):

- `RESEND_API_KEY`: your Resend API key. Keep it server-side; never add it to frontend files or Git.
- `RESEND_WEBHOOK_SECRET`: the signing secret shown when you create the Resend webhook.

### Resend webhook

After deploying, create a webhook in Resend with this endpoint:

`https://elijahogunbiyi.com/api/inbound`

Subscribe to the `email.received` event and copy its signing secret into your host as `RESEND_WEBHOOK_SECRET`.
The custom domain's MX record must point to the receiving MX value Resend gives you. Resend may need time
to propagate DNS changes. Verify the domain's receiving status in the Resend dashboard.

## Deploy on Vercel instead

1. Push the repo to GitHub and import it in Vercel, or run `vercel` from this folder.
2. Vercel runs `npm run build` and serves the `dist/` folder it produces (set in `vercel.json`, along with
   clean URLs like `/work/freya`, caching and security headers). The root `api/` directory contains Vercel serverless functions.
3. Once you know the live address, put it in `site.config.json` (`"url": "https://your-domain.com"`) and
   redeploy, so link previews on WhatsApp, LinkedIn and X show the share image.
