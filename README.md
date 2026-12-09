# lauder.archi

Website of Lauder Architects. It is being moved from Statamic (PHP) to a static Hugo site on Cloudflare Pages, with a Git-backed web CMS for posting new projects.

## Current state (as of 2026-11-22)

| | |
|---|---|
| Software | Statamic (Laravel, flat-file CMS); admin panel at `/cp` |
| DNS | Already on Cloudflare (`watson`/`raquel.ns.cloudflare.com`) |
| Origin server | Unknown. Access details to come from the owner |
| Email | Google Workspace (MX `aspmx.l.google.com`) |
| Email DNS | **No SPF, DKIM or DMARC records**, so mail may land in spam |
| Redirect bug | `http://lauder.archi` → `https://new.lauder.archi/` → `https://lauder.archi/` (stray `new.` hop) |

### Content
- Home (animated logo: `paper-full.min.js`, `home-logo.js`, `lauder.js`)
- Projects list plus about 10 project pages (`/family-house-km`, `/interior-b33a`, `/office-building-in-saliena`, `/pavaru-maja-ligatne`, `/reconstruction-and-interior-design-of-corporate-solution-office`, `/satekles-biznesa-centrs`, `/school-in-sillamae-estonia`, `/workland-verde-co-working-space`, …)
- About, Map
- Social links: Facebook, Instagram, LinkedIn

## Goals
- No PHP and no server
- €0 per month for hosting (Google Workspace for email stays)
- **Keep the design exactly as it is now**
- Keep the existing URLs
- The owner can publish a few posts or projects a year **from the browser**, without touching git

## Stack
- [Hugo](https://gohugo.io) static site generator
- GitHub repo, owned by the owner (an organisation or the owner's account), with maintainers as collaborators
- Cloudflare Workers (static assets, `wrangler.jsonc`), which builds automatically on every push to `main`
- **Git-backed CMS** at `/admin`: [Sveltia CMS](https://github.com/sveltia/sveltia-cms) (preferred) or Pages CMS
  - The admin UI is a static JS page with no server or database
  - The owner logs in with GitHub; a small Cloudflare Worker handles the OAuth login
  - Publishing commits Markdown and images to the repo, then Cloudflare rebuilds the site
  - Optional: put `/admin` behind Cloudflare Access (free) to add an email one-time code

## Plan

### Phase 0: Access
- [ ] Get access to the Statamic server or repo (owner is sending details)
- [ ] Confirm who owns the Cloudflare account; use it for both sites
- [ ] Back up the current site and export the DNS zone

### Phase 1: Capture
- [x] Public site mirrored into `../scrape/lauder.archi/lauder.archi/`: 80 pages (home, about, map, projects list, 2 category pages, 75 projects), CSS, JS, icons
- [x] Images: **web versions only** (owner's decision: full-resolution originals are not needed). 1,143 JPEGs in `../scrape/lauder.archi/web/assets/main/`, all converted to sRGB, about 1920px long edge (1440–1600 for very detailed shots), 200–300 KB each (average 272 KB, a few up to 316 KB), 307 MB total. The 12 PNG renders became JPEG (`png-renamed.txt`). Originals deleted.
- [x] 34 byte-identical duplicate images exist (CMS re-uploads with a `-<timestamp>` suffix). Dedupe while building the Hugo page bundles.
- [ ] Optional, once access arrives: copy Statamic `content/` (structured fields such as category and year) into `_import/` (gitignored)
- **Rule for future uploads (CMS):** cap images at about 1920px and about 300 KB, sRGB

### Phase 2: Rebuild in Hugo
- [x] Port the templates to Hugo, keeping the same HTML, CSS and JS (`layouts/`, `static/`)
- [x] Convert the projects to Hugo content (`content/projects/<slug>/index.md` + `images/`), generated from the scrape by `../scrape/lauder.archi/import_to_hugo.py` (one-off: it overwrites `content/projects/`)
- [x] Keep root-level project URLs (`/family-house-km`): permalinks plus `html_handling: drop-trailing-slash` in `wrangler.jsonc`
- [x] Keep the homepage logo animation JS as-is
- [x] Hugo image processing for thumbnails (800px gallery, 1000×500 cards, map popups); the lightbox shows the ~1920px web original
- [x] Compare with the live site: the visible text of all 80 pages matches
- [ ] **Map:** the Google Maps key only works on lauder.archi. Add the `workers.dev` host (and `localhost` for testing) to the key's allowed websites in Google Cloud Console, or create a new key, and update `googleMapsKey` in `hugo.toml`

### Phase 3: GitHub + Cloudflare Pages
- [ ] Create the GitHub repo and push
- [ ] Create the Cloudflare Worker with Git builds (build `hugo --gc --minify`, deploy `npx wrangler deploy`, pin `HUGO_VERSION`)
- [ ] Review the site at `lauder-archi.<account>.workers.dev`

### Phase 4: CMS
- [ ] Add `static/admin/index.html` + `config.yml` for Sveltia CMS, with collections for projects and posts matching the front matter
- [ ] Deploy the OAuth Worker (`sveltia-cms-auth`) and register a GitHub OAuth app
- [ ] Owner onboarding (about 15 minutes): create a GitHub account, add a passkey or authenticator for two-factor login, accept the repo invite, publish a test post
- [ ] Write a one-page "how to add a project" guide for the owner
- [ ] Optional: Cloudflare Access policy on `/admin*`

### Phase 5: Go live
- [ ] Remove the temporary `X-Robots-Tag: noindex` rule from `static/_headers`
- [ ] Attach `lauder.archi` (and `www`) to the Worker (Settings → Domains & Routes)
- [ ] Remove the `new.lauder.archi` redirect hop and old origin records
- [ ] Turn on "Always Use HTTPS"; choose one canonical host

### Phase 6: Email DNS
- [ ] SPF: `v=spf1 include:_spf.google.com ~all`
- [ ] DKIM: generate in the Google Admin console and add the TXT record
- [ ] DMARC: start with `v=DMARC1; p=none; rua=mailto:…`, tighten later
- [ ] Decommission the old Statamic hosting

## Local development
```sh
hugo server     # http://localhost:1313
hugo --minify   # build into ./public
```
