# jordankrueger.com — Personal Site

## Stack
- **Astro 7.1.4** static site generator with MDX for blog posts (upgraded from 5.18 on 2026-07-27 — cleared all 40 open Dependabot alerts; see the "Astro 7 punctuation gotcha" note under Blog Posts below)
- **Cloudflare Pages** — auto-deploys on push to `main`. Node version pinned via `.nvmrc` (`22`) — Astro 7 requires Node >=22.12 and the CF Pages project has no `NODE_VERSION` env var set, so the build depends on the `.nvmrc` file
- **GitHub:** `jordankrueger/jordankrueger-site` (use `jordankrueger` account)

## Dev Server
```bash
npm run dev
# Access at http://jordans-mac-mini:4321
```

## Key Directories
- `src/pages/` — All routes (Astro file-based routing)
- `src/layouts/` — BaseLayout (HTML shell), BlogPost (post wrapper)
- `src/components/` — Reusable UI components
- `src/content/posts/` — MDX blog posts (content collection)
- `src/content/tools/` — YAML files for the `/tools` portal content collection (one file per category)
- `src/styles/` — global.css (design tokens and base styles)
- `public/fonts/` — Self-hosted woff2 fonts (Bricolage Grotesque variable); `@font-face` rules live in `public/fonts.css` (also used by the Starter Pack share page, so keep it)
- `scripts/check-contrast.mjs` — WCAG contrast check on the `:root` color tokens; run `node scripts/check-contrast.mjs` after any token change (exit 1 = a pair fails)
- Any PR touching `Header.astro` runs `NODE_PATH=~/.claude/skills/playwright-skill/node_modules node scripts/check-header.mjs <preview-url>` against the Cloudflare Pages preview before merge and the live site after deploy.
- `public/images/` — All site images with descriptive names
- `carrd-export/` — Original Carrd site for content reference

## Design System
Solarpunk (redesign, 2026-10-25). Spec: `docs/superpowers/specs/2026-10-25-solarpunk-redesign-design.md`.
- **Colors:** all tokens in `:root` of `src/styles/global.css`; no literal colors anywhere else. Cream page `--color-bg: #fbf7ec`, ink `--color-text-logo: #21342a`, body `--color-text: #4c5d51`, leaf accent `--color-accent: #2f6b3f`, sun `#f1b544` (decoration only; use `--color-sun-text` for text)
- **Fonts:** Bricolage Grotesque (headings and body, weights 400-700)
- **Shape:** cards 14px radius with 1px border; buttons and tags pill-shaped
- **Breakpoints:** 900px (tablet), 640px (mobile)

## Pages
- **Slash pages:** `/now`, `/predictions`, `/follow`, `/colophon`, `/slashes`; `/now` and `/predictions` read `src/content/daemon.json` (edit there). `public/_redirects` maps both slash forms of `/contact` to `/#contact`, `/sitemap` to `/sitemap-index.xml`, and `/feed`, `/feeds`, `/subscribe` to `/follow` (301). Self-check after build: `node scripts/check-slash-pages.mjs`. New top-level pages use the slashpages.net name when one fits (launch checklist row D25).
- `/` — Homepage: hero, what I do, Starting Stake, featured posts, newsletter, contact
- `/blog` — Blog listing
- `/projects` — Projects hub (redesign round 2, 2026-10-25): four columns (Movement work, StarBase 118, Personal tools, Built with AI), each with a drawing, an intro line, three featured entries and a link. Area pages: `/projects/movement`, `/projects/starbase-118`, `/projects/personal` (shared `ProjectsArea.astro`; entries with an image get a full `ProjectCard` panel, the rest a two-column card grid).
- **Project data lives in one place:** `src/content/projects.json` (the `projects` content collection; zod schema in `src/content.config.ts`, so `astro build` rejects a missing or mistyped field). Fields: `areas` (empty = shown only on /ai), `builtWithAI`/`aiGroup`, `featuredIn`/`short` (hub picks; order set by `FEATURED_ORDER` in `src/lib/project-areas.ts`), Projects-page fields (`body` HTML, `image`, `imageAlt`, `href`, `linkLabel`, `secondaryLinks`) and AI-page fields (`aiDescription`, `tags`, `status`, `statusType`). Add or edit a project there, not in the pages.
- `/ai` — "I'm not a developer. I built all of this anyway." Hero, stats, story and stories live in `ai.astro`; the builds come from the `projects` collection (`builtWithAI`), shown as grouped `<details>` rows (`AiProjectRow.astro`).
- `/synthwave` — "Best of Synthwave": Jordan's favorite synthwave tracks with Apple Music, artist and Spotify links. Data in `src/data/synthwave.json`, rebuilt from the Apple Music library export with `uv run python scripts/build-synthwave.py` (Spotify links are search links; exact ones would need a Spotify developer app). Linked from the About page's interest buttons (Synthwave, Star Trek, Technology & AI).
- `/tools` — Progressives Projects Portal. Curated catalog of free/open tools for advocacy orgs. Data lives in the `tools` Astro content collection (`src/content/tools/*.yaml`). One YAML file per category; each file contains `category:` metadata and an `entries:` array. Adding a tool = editing the relevant YAML + push. Zod schema lives in `src/content.config.ts`. Uses `ToolCard` and `ToolCategory` components.
- `/building` — Building in Public series (posts tagged `claude-code`). No `building.astro` page exists — `public/_redirects` 301s `/building` → `/blog?tag=claude-code` instead (verified live 2026-07-27, returns 200 after redirect). Not a broken route, just an unconventional implementation — worth knowing before assuming a missing page needs building.
- `/about` — About page
- `/2076` — "America just turned 250. What will it look like at 300?" Jordan's 50-year plan page (`src/pages/2076.astro`); with the postcard maker (below). The "Join in" section has three cards: postcard, Follow along (newsletter), and the AI Progress Tracker scorecard (added 2026-11-21, PR #123). Own share image `public/images/share-2076.jpg` (PR #146, 2026-12-13; source cards in `../jordankrueger-site-work/share-card-concepts/2076/`, re-render with `NODE_PATH=~/.claude/skills/playwright-skill/node_modules node render.cjs`). Any page can set its own link-preview image via BaseLayout's `ogImage` prop (default `/images/share-2026.jpg`)
- `/daemon` — live snapshot of Jordan for people and AI agents (modeled on daemon.danielmiessler.com, 2026-11-26). All content lives in `src/content/daemon.json` (the `daemon` collection, one entry `jordan`, zod schema in `src/content.config.ts`); `/daemon.json` serves the same data plus `latestPost`, and `/feed.json` is a JSON Feed 1.1 of visible posts. To update: edit the JSON, bump `asOf` (the "as of" date on Now and Requesting), open a PR. Jordan approves every line; only public facts, no client names. Linked from About ("What I do"). Self-check: `node scripts/check-daemon.mjs` after `npm run build`, or `node scripts/check-daemon.mjs <base-url>` against a preview or live.
- **Header** (reordered 2026-11-15): About, Projects (a click-to-open menu: 2076 first, then All projects, Movement work, StarBase 118, Personal tools, Built with AI, Tools for progressives), Blog, CampaignHelp (with an external arrow), plus the Subscribe pill. Menu and its checks: `Header.astro`, `scripts/check-header.mjs`.
- **Tip jar** (2026-11-28; /support 2026-12-11): `SupportLinks.astro` links to `/support`, which `public/_redirects` 302s to https://ko-fi.com/jordankrueger (Venmo is accepted on Ko-fi), so Drift counts tip clicks from Cloudflare zone analytics. Keep every Ko-fi link pointed at `/support`. `supportTarget()` in `src/lib/support.mjs` fails the build if that `_redirects` line is missing, not a 302, or not an https Ko-fi profile; self-check `node scripts/check-support-links.mjs`. No third-party script. Shown at the end of every blog post (`BlogPost.astro`) and on About; privacy page has a Tips line. A post can set `cta` frontmatter (heading, text, links) to show its own buttons in that box instead of Ko-fi (album post, 2026-12-11). Research: `~/ClaudeCode/personal/build-standards/research/tip-jar/`.
- **Error reporting** (2026-12-11): `src/lib/error-reporting.js`, started from `BaseLayout.astro`, sends browser errors to the personal GlitchTip (errors.memoryalpha.net, project jordankrueger.com). The Sentry SDK (`@sentry/browser`, errors only, no tracing/replay/breadcrumbs, no user data, URL without query) loads only after the first error. DSN comes from the Pages production env var `PUBLIC_GLITCHTIP_DSN` (no DSN = no reporting, e.g. previews). CSP `connect-src` allows errors.memoryalpha.net. Self-check: `node scripts/check-error-reporting.mjs`.
- **Homepage** (simplified 2026-12-10, branch `homepage-simplify`): hero ("Helping progressives put AI to work", Work with me + newsletter link), What I do (`#work`: CampaignHelp + talks, Beth Shipp quote, approved by her), Starting Stake card, three featured posts (`FEATURED` in `index.astro`, picked by traffic), Mission Control signup (`#subscribe`), contact form (`#contact`, kept because privacy/terms/accessibility link to it). The book band, About panel and Grounded AI card were removed; the book lives on Personal tools.
- **Favicon:** the sun-and-leaf mark, generated by `scripts/build-favicons.py` into `public/`.

## Blog Posts
**Drafts** live in `drafts/` at project root during review. When ready to publish, move to `src/content/posts/`, flip `draft: false`, and push.

Posts are MDX files in `src/content/posts/` with frontmatter:
```yaml
title: "Post Title"
description: "Short description"
pubDate: 2026-01-15
tags: ["tag1", "tag2"]
coverImage: "/images/gallery/cover.jpg"
draft: false
```

### Scheduled posts
Give a finished post (`draft: false`) a future `pubDate`, merge it to `main`, and it goes live on its own at that time.
- **Time zone:** a `pubDate` with no zone is New York time (a time in the spring-forward gap rolls forward): `pubDate: 2026-12-01` = midnight ET, `pubDate: 2026-12-01 09:00` = 9am ET. A `Z` or offset (`2026-12-01T14:00:00Z`) is taken as written. Logic: `src/lib/schedule.mjs` (it reads the raw frontmatter text, because the YAML parser would turn a zone-less time into UTC). Self-check: `node scripts/check-schedule.mjs`.
- **Production** leaves a future post out of everything: its page, home and blog lists, tag filters, the /2076 series, prev/next links, `rss.xml` (so Mission Control too), `feed.json`, the /daemon latest post and the sitemap. All eight post queries use `isVisible` from that file; any new `getCollection('posts')` must too.
- **Dev** (`npm run dev`) shows scheduled posts with a "Scheduled for <date> ET" badge on the post and its card.
- **List what's coming:** `npm run scheduled` (prints each URL; flags future posts still marked `draft: true`).
- **The rebuild:** `.github/workflows/scheduled-publish.yml` runs hourly at :07. If a post came due in the last 3 days and its page still 404s on jordankrueger.com, it POSTs the Cloudflare Pages deploy hook in repo secret `CF_PAGES_DEPLOY_HOOK`; otherwise it does nothing (no Cloudflare build), so a missed run heals on the next one. A post appears within about an hour of its time, plus build time. Any HTTP answer other than 200/404 fails the run (red in Actions). Post URLs follow Astro's ids (`github-slugger` per path segment, or a `slug:` field). "Run workflow" in the Actions tab forces a rebuild. GitHub can delay cron runs, and disables scheduled workflows in a public repo after 60 days with no commits.
- **Known limit:** a cover image in `public/images/` is public as soon as it merges (only its post is held back). Use a non-obvious filename if that matters.
- **Undo:** revert the PR that added it, then delete the deploy hook (Pages > Settings > Builds) and the `CF_PAGES_DEPLOY_HOOK` secret.

Tag `claude-code` to include in the Building in Public series at `/building` (see caveat above — it's a redirect, not a real page).

Tag `2076` to add a post to the 2076 series: the "Read the series" block on `/2076` lists every published (non-draft) post with that tag automatically, oldest first (title, description, date). With none tagged it shows "The first post is on its way. Subscribe to get it."

**/2076 postcard maker** (`src/components/PostcardMaker.astro`, drawing code `src/scripts/postcard-draw.js`, ported as-is from Jordan's reference): form + live 1200x800 canvas, Save image and Copy text. Pictures are Higgsfield illustrations self-hosted at `public/images/postcards/{garden,river,night}.webp` (same origin, so the canvas stays exportable), cover-cropped into the panel and stamp; the procedural scenes in `postcard-draw.js` draw until an image loads. Handwriting font is self-hosted Caveat (`public/fonts/caveat-latin.woff2`, OFL, rule in `public/fonts.css`). Plus **Send it to Jordan** (launched 2026-11-14).
- **Backend:** `functions/api/postcards.js` (the site's only Pages Function). POST JSON; server-side Turnstile with action `postcard` (same widget/site key as the contact form; hostname must be jordankrueger.com, www, or `*.jordankrueger-site.pages.dev`), honeypot `website`, limits name 40 / from 32 / each prompt 140, scene garden|river|night, at least one prompt. Validation self-check: `node scripts/check-postcards-fn.mjs`.
- **Storage:** D1 `jordankrueger-postcards` (id `d4b4b92e-c0ef-46bb-a328-b1f51f5ef2fd`, personal CF account), table `postcards` (id, created_at, name, from_place, where_text, tuesday, built, scene, status default `pending`). No IPs stored. Nothing is displayed publicly.
- **Email on each postcard** (2026-11-14): after the D1 insert, `context.waitUntil` sends a plain-text email through Resend to jordan@jordankrueger.com from `contact@jordankrueger.com` (same Resend account and verified domain as the contact form). Subject `New postcard from 2076: <name or Someone>, <from>`; the body holds every field, the picture, the time and the read command. A failed email is only logged (Pages Functions logs), never returned to the visitor. Check sends with `curl -s -H "Authorization: Bearer $RESEND_API_KEY" "https://api.resend.com/emails?limit=10"`.
- **Bindings live on the Pages project, not in the repo** (no wrangler config): `POSTCARDS_DB` and secrets `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` (a copy of the main `RESEND_API_KEY`) on both preview and production, set via the Pages API. A secret change only takes effect on the next deploy. The Turnstile widget's allowed domains include `jordankrueger-site.pages.dev` so preview deploys can be tested.
- **Read postcards** (bare `wrangler` OAuth is expired; use the personal token):
  `CLOUDFLARE_ACCOUNT_ID=f00242a6a1d94ee54ad9a5792e722252 CLOUDFLARE_API_TOKEN="$PERSONAL_CLOUDFLARE_API_TOKEN" npx wrangler d1 execute jordankrueger-postcards --remote --command "SELECT * FROM postcards ORDER BY created_at DESC"`
- **Testing:** headless Playwright never gets a Turnstile token; test a real submit in a real browser (Claude in Chrome), then delete the test row.

**Astro 7 punctuation gotcha:** Astro 7's Markdown renderer (Sätteri) maps a literal `--` in prose to an **en dash (–)**, not the em dash (—) that remark/rehype (Astro 5) produced via smartypants. If a draft uses `--` for an em dash, it will render wrong after the fact — write literal em dashes (`—`) directly in MDX instead of relying on `--` auto-conversion. (Caught 2026-07-27 during the Astro 5→7 upgrade: silently changed 16 asides across `fediverse-ai-problem.mdx` and `you-need-to-learn-ai.mdx`.)

## Writing standard (set 2026-10-04)
Blog posts are short and simple: roughly 500-800 words, one idea, short sentences, point first. On 2026-10-04 the private-links post (PR #63) and 12 "I built X with Claude Code" posts (PR #64) were cut from 589-1,818 words to 489-831. Not shortened (built differently): ai-bodyguard, the-open-web-is-back-in-reach, fediverse-ai-problem, you-need-to-learn-ai, ai-research-hallucination, awesome-actionkit, progressive-email-suppression, password-security, ai-notetakers.
- Check a post with `uv run python ~/.claude/skills/humanizer/ste_check.py <file>` (flags sentences over 25 words, paragraphs over 6 sentences).
- Always cut from the live file in `src/content/posts/`, never from the voice-edits draft copy (a stale draft reintroduced weaker code and was blocked by the OpenAI Logic Review).
- `npm run build` fails inside a `.claude/worktrees/` worktree (Astro cannot find its tsconfig); build from a copy outside the repo.
- When grepping a live page for a marker, avoid apostrophes: Astro renders them as curly quotes.

## Project Cards (`src/components/ProjectCard.astro`)

Takes a `secondaryLinks` array prop (not a single `secondaryLink` string) — each item is `{ href, label }`. Renders as multiple action buttons per card with `flex-wrap` on `.project-card-actions`. Used e.g. on the StarBase 118 card to show both the TrekStories ebook link and the Medium piece.

Optional `linkLabel` prop sets the main button text (default "Learn More"), e.g. "Email Hasher" on the small-tools card. (Freehold's "Try the alpha app" is a `secondaryLinks` entry, not `linkLabel`.)

## External Services
- **Newsletter signup:** POST to `https://progressives-signup.restless-salad-a31e.workers.dev`
  - Worker source: `side-hustle/progressives-for-ai/progressives-for-ai/worker.js` (personal CF account — use `PERSONAL_CLOUDFLARE_API_TOKEN`)
  - Signups go to **Listmonk Mission Control list (id 4)** on CH VPS (newsletter.campaign.help)
  - **End-of-post box (`BlogPost.astro`):** posts tagged `ai` show the Progressives for AI box (`NewsletterSignup` with `list="progressives-for-ai"`, list 3, no Turnstile); every other post keeps Mission Control. One signup box per page. `hideNewsletter` still hides it (PR #114, 2026-11-18).
  - AK Template form also posts here with `bonus=ak-template` → triggers Resend transactional welcome email to new subscriber
  - **Cloudflare Turnstile is required for `list=mission-control` only.** Every Mission Control form must render the Jordan widget with `data-action="newsletter"`; current forms are `NewsletterSignup.astro` and the AK Template form in `pages/tools.astro`. The public site key lives in the components; `TURNSTILE_SECRET_KEY` is a secret on the shared Worker. Do not make Turnstile global on that Worker unless every Progressives for AI caller is updated too.
  - **Adding a new signup form (here or on any other site): see `claude-management/reference/signup-forms.md` for the canonical pattern (worker architecture, lookup+attach for existing subscribers, client-side response handling, anti-patterns).**
- **Contact form:** POST to `https://jordankrueger-contact-form.restless-salad-a31e.workers.dev` (sends email via Resend to jordan@jordankrueger.com). Worker source in `workers/contact-form/`. Cloudflare Turnstile uses `data-action="contact"`; `TURNSTILE_SECRET_KEY` is a Worker secret. Deploy with `CLOUDFLARE_API_TOKEN="$PERSONAL_CLOUDFLARE_API_TOKEN" npx wrangler deploy` from that directory.
- **Turnstile CSP:** `public/_headers` must allow `https://challenges.cloudflare.com` in both `script-src` and `frame-src`; otherwise the HTML looks correct but no challenge/token renders.
- **Analytics:** Google Analytics `G-QJQ0PD6XHD`

## Mission Control Newsletter

> **⚠️ Brand home under reconsideration (2026-04-29):** Jordan is thinking about relocating Mission Control to live under the **Grounded AI** brand instead of jordankrueger.com. Implications to think through before executing: from-address change (`jordan@groundedai.help`), template rebrand, signup-form destinations on jordankrueger.com (do they still flow here, or get a different newsletter?), notification to existing 5 subscribers about the brand change, and N8N auto-draft workflow source filter. **No action yet** — just flagging.

- **Platform:** Listmonk on CH VPS (newsletter.campaign.help). List id 4, name "Mission Control".
- **Template:** id 6 ("Mission Control") — source at `email-templates/mission-control-template.html`. Content and footer cells are white (#FFFFFF) inside the frame since 2026-11-18 (was #EDEDED; script WRAP table matches, PR #117).
- **Campaigns:** `email-templates/` (untracked) — issue 001 as `mission-control-001-body.html`; from 002 on, one folder per issue (`mission-control-NNN/` with `content.json`, `body.html`, `preview.html`)
- **From address:** `Jordan Krueger <jordan@jordankrueger.com>` — must set per-campaign (Listmonk default is PfAI's address)
- **List 4 on 2026-11-18:** issue 3 went to 17 recipients (open-source blog post traffic roughly doubled the list from 9). He then received 4 copies himself, so his duplicate addresses (subscribers 3 jordan@campaign.help, 35 jordan@pandemicsoul.com, 104 anthropic@pandemicsoul.com) were removed from list 4 (records kept) and subscriber 4 jordan@jordankrueger.com was confirmed. List 4 now has 14 members (13 others + Jordan once). Backup: `claude-management/backups/jordankrueger-site/list4-members-20261118.json`. The script's TEST_TO still works, since Listmonk tests need no list membership.
- **Subscriber count:** 17 recipients as of 2026-11-18 (16 confirmed + 1 unconfirmed; was 9 on 2026-10-15, the jump came from the 2026-11-17 open-source blog post hitting HN; list is single opt-in, so unconfirmed still receive). Listmonk's list-level `subscriber_count` reads 18 and is wrong; count by enumerating `/api/subscribers?list_id=4`.
- **Sent issues:** #1 2026-04-21; #2 2026-10-15 (campaign 42, 9/9 sent); #3 2026-11-18 (campaign 50, 17/17 sent) is the current gather cursor.
- **Sending gate:** NEVER send to the real list without Jordan's explicit go-ahead. Test sends to Jordan's own addresses only (default jordan@campaign.help; on 2026-10-15 he asked for jordan@jordankrueger.com, overridden one-off); again on 2026-11-18). On 2026-11-18 Jordan explicitly told Claude to send #3 after approving the proof; absent that, he sends from Listmonk.
- **Humanizer gate:** Run MC body HTML through humanizer + writing-voice skills before any real send.
- **Reminder workflow:** Weekly (Fri 7:30am ET) on N8N CH, workflow id `7xsz8xvMCQKyiIeR`. When ≥2 new posts have piled up since the last MC send, it creates a Notion task "Mission Control NNN is ready … run /mission-control" (skips if one is already open, or if an unsent MC campaign exists). It no longer builds the draft. Full docs in `personal/automation-strategy/CLAUDE.md` → Mission Control Auto-Draft.
- **Building an issue:** `/mission-control` (`~/.claude/commands/mission-control.md`) — new posts + a "What I'm working on" section from items Jordan approves (pulled from in-flight Notion Projects + session logs, with MFC/client/SB118-internal/personal items filtered out), voice + humanizer passes, then `scripts/mission-control.py` renders a preview, creates the Listmonk draft, and sends a test to jordan@campaign.help. Jordan sends from Listmonk.
- **Guard:** `unsent()` in `scripts/mission-control.py` counts only campaigns named "Mission Control N"; the permanent "DO NOT DELETE - unsubscribe link for AK Template email" draft on list 4 used to trip it (PR #116).
- **Gotcha:** Listmonk's `GET /api/campaigns` ignores `?list_id=` and returns every list's campaigns. Filter by `lists[].id` in code. This silently stalled MC from April to October 2026, because the cursor kept landing on the weekly PfAI send. Cloudflare also 403s Python's default user agent on `/rss.xml`.
- **See also:** `side-hustle/progressives-for-ai/CLAUDE.md` for full Listmonk SSH access patterns and SMTP config.

## Unlisted Share Pages

`public/share/<slug>/index.html` — drop any static HTML file here and it's instantly live as an unlisted page with no search indexing.

- **URL pattern:** `https://jordankrueger.com/share/<slug>/`
- **Security:** random unguessable slug + noindex + no-referrer. Not auth-protected — suitable for non-sensitive content you want to share privately.
- **Auto-covered headers** (from `public/_headers` rule on `/share/*`):
  - `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`
  - `Referrer-Policy: no-referrer`
- **robots.txt:** `Disallow: /share/` already in place
- **Sitemap:** Astro sitemap won't include files from `public/` — only `src/pages/`
- **To add a new share:** drop `public/share/<new-slug>/index.html` and push. No config changes needed.

## Deployment
Push to `main` branch → Cloudflare Pages auto-deploys.
Build command: `npm run build`
Output directory: `dist`

> **Branch protection on main:** Despite being a solo repo, `main` requires 2 status checks (OpenAI Logic Review + Anthropic Security Review) + Cloudflare Pages preview. Do NOT push directly to `main` — use a feature branch + PR + `gh pr merge --squash`. The standard "commit straight to main" git-workflow rule does not apply here.

## Retired / Redirected Pages
- `/building` — Deleted (May 2026). `public/_redirects` sends `/building` → `/blog?tag=claude-code` (301). The blog's tag-filter JS auto-clicks the filter. Update internal links to `/blog?tag=claude-code` instead of `/building`.
- `coaching.jordankrueger.com` — Retiring (May 2026). Carrd unpublish + DNS record deletion pending.

## Recent posts
- **"Generating an album with AI is the most fun I've had in years"** (`/blog/ai-album-most-fun/`) - pubDate 2026-12-11 09:00 ET, PR #139 (6521443), CI green. About Great Southern Brood's "The Girl in the Creek" (Claude + Suno + DistroKid); CTA links to Apple Music, Spotify and greatsouthernbrood.com. Cover via Higgsfield `nano_banana_pro` (180K). Research notes and ChatGPT review in the main tree's `drafts/ai-album-most-fun-*`. Jordan kept "mastering to perfection", the undescribed "nouveau classical" and the bold line over the review. Rollback: revert 6521443.
- **"Every website I built in 2026"** (`/blog/every-website-2026/`) - SCHEDULED, pubDate 2026-11-30 09:00 ET (goes live via the hourly scheduled-publish workflow), PR #129 (43f3219), CI green; cover, 22 screenshots (`public/images/gallery/sites-2026/`) verified 200, post 404 until Monday (correct), not in rss.xml. Modeled on Miessler's "sites we launched" post. Cover via Higgsfield `nano_banana_pro`. Research notes, ChatGPT review (12 of 15 findings fixed; title vs Dec 2025 dates, cost claim and no concrete AI example left for Jordan) and one UNVERIFIED line ("I read it and realized I'd never counted mine") in the main tree's `drafts/sites-2026/`. Check it landed Monday. Rollback: revert 43f3219.
- **"Run an accessibility check on your own site before someone else does"** (`/blog/accessibility-check-your-own-site/`) — published 2026-11-26, PR #125 (e12537c), live-verified (200, text, cover, listed on /blog). Cover via Higgsfield `nano_banana_pro`, regenerated once because the first had AI-rendered text. Research notes and ChatGPT review (10 findings fixed) in the main tree's `drafts/`. Not yet done: an accessibility scan of the post itself. Rollback: revert e12537c.
- **"The open internet is just getting started"** (`/blog/open-internet-just-getting-started/`) — published 2026-11-20, PR #121 (c66ab3a), CI green, live-verified (post, cover, rss.xml). Response to Ethan Sholly's Self-Host Weekly 11/20. Cover via Higgsfield `nano_banana_pro` (235K). Research notes in `drafts/open-internet-research-notes.md` and ChatGPT review in `drafts/open-internet-chatgpt-review.md` (drafts/ is gitignored, main tree only). Rollback: revert c66ab3a. Draft PR #85 still open with a past pubDate (Nov 6); merging as-is publishes it immediately, back-dated.
- **"I had 6,896 songs I'd never played, so I let rules decide what to do with them"** (`/blog/never-played-songs/`) — published 2026-11-02, PR #82 (6f8a1d5), CI green, live-verified. Cover via Higgsfield `nano_banana_pro` (246K). Research notes in `drafts/never-played-songs-research-notes.md` (drafts/ is gitignored, main tree only). Apple Sync Library delete page (support.apple.com/en-us/102344) cited by the ChatGPT review but not fetched by Claude; marked PARTIAL.
- **"Where are we actually going?"** (`/blog/where-are-we-actually-going/`) — published 2026-10-30, PR #78 (ea9c8eb), CI green, live-verified. Cover via Higgsfield `nano_banana_pro` (gpt-image-1 is retired). About 1,300 words, over the 800 cap; Jordan published anyway.
- **"Can our own AI bodyguard stop AI dangers?"** (`/blog/ai-bodyguard/`) — published 2026-09-15, PR #57 (post) + #58 (Sources section), both squashed and merged, CI green, live-verified. Cover image via Higgsfield `nano_banana_pro`.

**Gotcha:** a fresh worktree has no `node_modules`; run `npm ci` there before `npm run build`. Worktrees live inside the main tree (`.claude/worktrees/`), and the build also reads the main tree's `tsconfig.json`, so **the main tree needs its own `npm ci` too**. Without it, a worktree build fails with "Tsconfig not found astro/tsconfigs/strict" even after `npm ci` in the worktree (fixed 2026-11-06 by installing in the main tree).

## Old branch — `turnstile-forms` (superseded)
`turnstile-forms` (commit `b491d16`) is still on origin but superseded: Turnstile shipped on `main` separately and is live on the contact and newsletter forms. Never merge it; delete it once Jordan OKs (unmerged commits, so ask first).

## Redesign — launched 2026-11-05
Solarpunk redesign shipped in PR #86 (squash d3e1e9e); rollback = revert that commit via PR. Spec and plan stay in `docs/superpowers/`.
- **Headshots:** `headshot-hero.jpg` (Jordan_0547, warm curtain) and `headshot-about.jpg` (Jordan_0545, gray backdrop), 800px squares; originals in `~/ClaudeCode/dropbox/`.
- **About page** redesigned 2026-11-15 (branch `brand-refresh-home-about`): "I'm an optimist with a plan." header with a 2076 button, What I do, What I'm Known For + StatsStack, podcast, timeline. The left-accelerationist manifesto was removed; its ideas live in the draft post `src/content/posts/why-im-hopeful-about-ai.mdx` (`draft: true`).
- **Own Your Corner series** published at launch (parts 1–3, pubDate 2026-11-05 at 17:00/17:01/17:02Z so they sort in order). Part 2 renders `NewsletterSignup` inline with `bonus="starter-pack"` and sets `hideNewsletter: true`; the Starter Pack page is `public/share/starter-pack-17c6c919faea/`. Research notes in the main tree's `drafts/own-your-corner/`.
- **The age of SaaS is over** (`age-of-saas-is-over`, 2026-11-06, PR #91): follow-up to Own Your Corner; first public use of the Townwright name; renamed Ourstead in the post 2026-11-26 after a trademark conflict (TOWNWRIGHTS). Research notes in the main tree's `drafts/age-of-saas-research-notes.md`. Local worktree build failed until the main tree got `npm ci` (see Gotcha above).
- **Newsletter form script** lives in `src/scripts/newsletter-form.ts`, imported by both `NewsletterSignup.astro` and `BlogPost.astro`. Gotcha: a component rendered inside MDX does not get its `<script>` bundled, so any form used in a post depends on the layout import.
- **RSS** renders each post to HTML with the Astro container API (`rss.xml.js`, MDX renderer from `@astrojs/mdx/container-renderer`); `post.body` was raw MDX.
- **Motion** (Jordan picked concepts A+B from `../motion-concepts/index.html`): hero load sequence, `CircuitDivider` and /projects drawings reveal on scroll (CSS scroll-driven, complete when unsupported or already on screen), toned-down `.fade-up` hidden only under `html.js`, /ai count-up with real numbers in sr-only text, blog reading progress bar. All motion sits in `@media screen and (prefers-reduced-motion: no-preference)`. Gotcha: `vector-effect: non-scaling-stroke` breaks `pathLength` dash drawing, so the hero wire and divider use a `clip-path` wipe (`@keyframes wipe` in global.css).
- **Scroll animation build check:** Vite 8's Lightning CSS minifier merges animation-timeline into the animation shorthand, which Chromium rejects; use animation longhands only, keep hidden starting states in keyframes `from`, and run `NODE_PATH=$HOME/.claude/skills/playwright-skill/node_modules node scripts/check-scroll-animations.mjs <preview-url>` after building.
- **Images:** keep covers at max 1600px, progressive JPEG around q78 (Pillow, keep the result only if smaller). Shrunk 2026-11-05 from 12.5MB to 4.7MB.
- **Shared style hooks** (2026-11-05 cleanup): `.legal-prose` for privacy/terms/accessibility, `--fs-page-title` for page h1s. (`.area-back` and `.sw-back` stay local: a global `.back-link` would collide with the blog layout's own `.back-link`.)
- **Not done (low priority):** Turnstile `api.js` loads on every page, not only pages with forms; `/projects/{movement,personal,starbase-118}` are three near-identical files that could be one `[area].astro`.
- **Book band:** homepage below the practices, plus the featured top entry on Personal tools (moved from Movement 2026-11-15); the hard-coded $12.99 price and Amazon/book-site URLs live in `src/pages/index.astro` + `src/content/projects.json`.

## Recent work 2026-11-06
PRs #94-#100: favicon, homepage book band, Projects menu + CampaignHelp arrow, Projects button alignment, scroll-animation fix (Lightning CSS merged `animation-timeline` into the shorthand; use longhands; `scripts/check-scroll-animations.mjs` on the preview and live), simplify pass. Spec/plan: `docs/superpowers/specs|plans/2026-11-06-book-band-header-favicon*`.
