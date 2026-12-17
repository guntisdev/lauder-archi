# lauder.archi

Website of Lauder Architects. It is being moved from Statamic (PHP) to a static Hugo site on Cloudflare Workers, with a Git-backed web CMS (Sveltia) for posting new projects.

## Current live site (as of 2026-12-17)

| | |
|---|---|
| Software | Statamic Pro (Laravel, flat-file CMS); admin panel at `/cp` |
| Domain registrar | 101domain GRS Limited. **Expires 2027-02-27.** The owner has the login |
| DNS | In a Cloudflare account we cannot access (`watson`/`raquel.ns.cloudflare.com`). DNSSEC is off |
| Origin server | Unknown, hidden behind Cloudflare. No hosting access; the people who set it up do not respond |
| Email | Google Workspace (MX `aspmx.l.google.com`) |
| Email DNS | **No SPF, DKIM or DMARC records**, so mail may land in spam |
| Redirect bug | `http://lauder.archi` → `https://new.lauder.archi/` → `https://lauder.archi/` (stray `new.` hop) |

### Content
- Home (animated logo: `paper-full.min.js`, `home-logo.js`, `lauder.js`)
- Projects list plus 74 project pages (`/family-house-km`, `/interior-b33a`, `/office-building-in-saliena`, `/pavaru-maja-ligatne`, `/reconstruction-and-interior-design-of-corporate-solution-office`, `/satekles-biznesa-centrs`, `/school-in-sillamae-estonia`, `/workland-verde-co-working-space`, …)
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
- **Git-backed CMS** at `/admin`: [Sveltia CMS](https://github.com/sveltia/sveltia-cms) (decided 2026-12-17)
  - The admin UI is a static page that runs in the owner's browser; no server or database
  - The owner logs in with GitHub; a small separate Cloudflare Worker handles only the login
  - Publishing commits the text and photos straight to `main`, then Cloudflare rebuilds the site
  - Photos are shrunk in the browser before upload

### CMS decisions
- **Why not stay on Statamic:** it needs a PHP server, and its licence is proprietary (Pro is paid per site)
- **Why not a local app or TUI:** installers, updates and sync problems; a browser needs none of that
- **Why not Pages CMS:** no photo resizing found in its docs
- **Security:** GitHub checks write access on every save. Two-factor login on the owner's GitHub account is enough; no Cloudflare Access
- **Accepted loss:** no live preview of the real page. The owner checks the site after publishing; git history can undo mistakes

## Plan

### Phase 0: Access and ownership
The people who set up the old hosting and Cloudflare account do not respond, so we replace both instead of recovering them.
- [x] ~~Get access to the Statamic admin panel~~
- [x] ~~Set up our own Cloudflare account~~
- [x] ~~Confirm the owner can log in to the registrar (101domain)~~
- [ ] **Most urgent:** owner checks in 101domain that auto-renew is on (expires 2027-02-27), with their own email and a valid card
- [ ] Invite the owner to the Cloudflare account as Super Administrator, so access never depends on one person
- [ ] Confirm the owner has super admin access to Google Workspace (needed for DKIM)
- [ ] Owner changes the Statamic admin password that was shared with us

Dropped: server backup and DNS export, which need access we don't have. The scrape is our backup, and the DNS records are copied by hand (Phase 5).

### Phase 1: Capture
- [x] ~~Public site mirrored into `../scrape/lauder.archi/lauder.archi/`: 80 pages (home, about, map, projects list, 2 category pages, 75 projects), CSS, JS, icons~~
- [x] ~~Images: **web versions only** (owner's decision: full-resolution originals are not needed). 1,143 JPEGs in `../scrape/lauder.archi/web/assets/main/`, all converted to sRGB, about 1920px long edge (1440–1600 for very detailed shots), 200–300 KB each (average 272 KB, a few up to 316 KB), 307 MB total. The 12 PNG renders became JPEG (`png-renamed.txt`). Originals deleted.~~
- [x] ~~34 byte-identical duplicate images exist (CMS re-uploads with a `-<timestamp>` suffix). Dedupe while building the Hugo page bundles.~~
- [ ] Optional, once access arrives: copy Statamic `content/` (structured fields such as category and year) into `_import/` (gitignored)
- **Rule for future uploads (CMS):** cap images at about 1920px and about 300 KB, sRGB

### Phase 2: Rebuild in Hugo
- [x] ~~Port the templates to Hugo, keeping the same HTML, CSS and JS (`layouts/`, `static/`)~~
- [x] ~~Convert the projects to Hugo content (`content/projects/<slug>/index.md` + `images/`), generated from the scrape by `../scrape/lauder.archi/import_to_hugo.py` (one-off, do not run again: it writes the old format and overwrites `content/projects/`)~~
- [x] ~~Keep root-level project URLs (`/family-house-km`): permalinks plus `html_handling: drop-trailing-slash` in `wrangler.jsonc`~~
- [x] ~~Keep the homepage logo animation JS as-is~~
- [x] ~~Hugo image processing for thumbnails (800px gallery, 1000×500 cards, map popups); the lightbox shows the 1920px web original~~
- [x] ~~Compare with the live site: the visible text of all 80 pages matches~~
- [ ] **Map:** the Google Maps key only works on lauder.archi. Add the `workers.dev` host (and `localhost` for testing) to the key's allowed websites in Google Cloud Console, or create a new key, and update `googleMapsKey` in `hugo.toml`

### Phase 3: GitHub + Cloudflare Workers
- [x] ~~Create the GitHub repo and push~~
- [x] ~~Create the Cloudflare Worker with Git builds (build `hugo --gc --minify`, deploy `npx wrangler deploy`)~~
- [ ] Check that `HUGO_VERSION` is pinned in the Worker's build settings
- [ ] Review the site at `lauder-archi.<account>.workers.dev`

### Phase 4: CMS (Sveltia)

**4a. Choose**
- [x] ~~Compare CMS options and choose Sveltia~~
- [x] ~~Review the old Statamic forms (read-only) and map them to Sveltia fields~~
- [x] ~~Confirm in the Sveltia docs: per-project `images/` folders, multi-upload, drag-to-reorder photos, drag-to-reorder projects into `weight`~~

**4b. Admin panel** (built and tested locally on 2026-12-17)
- [x] ~~Add `static/admin/`: `index.html`, `config.yml` and Sveltia 5.7.6 hosted in the repo instead of a CDN~~
- [x] ~~Project form: title, draft switch, location, category, hero image, data rows (label + value), optional client review, coordinates, gallery, description; the slug is made from the title and can be edited~~
- [x] ~~Resize uploads to at most 1920px, as WebP at quality 85 (about 190 KB on average, up to about 330 KB in a test with our photos)~~
- [x] ~~Test with an automated Chrome on a copy of the repo: new project with 10 photos, client review, draft, reordering, then build the site from the result~~
- [x] ~~Check that saving an existing project changes only what was edited~~
- [ ] **Review by hand** and compare with the old Statamic panel (see "Try the admin panel" below)
- [ ] **Decision point:** if photos or reordering feel bad in real use, reconsider the CMS before going further

**4c. Simplify the content so the owner types less**
- [x] ~~Store `images` as a plain list of files (was `src` + `color`)~~
- [x] ~~Let Hugo calculate the colours. Calculated card colours differ visibly from the old ones, so existing projects keep their original card colours until their hero image is changed~~
- [x] ~~Use the first three gallery photos in the map popup instead of a separate `map.images` list~~
- [x] ~~Convert the 74 existing projects and the About text from HTML to Markdown; the visible text of all 81 built pages is unchanged~~
- [x] ~~New projects appear at the top of the list (`static/admin/admin.js`)~~

**4d. Other forms**
- [x] ~~Home: choose and order the featured projects~~
- [x] ~~About: text, team members, honours and competitions~~
- [x] ~~Site settings: description, sharing image, company, email, phone and social links, moved from `hugo.toml` to `data/settings.yaml`~~

**4e. Put it online**
- [ ] Deploy the login Worker (`sveltia-cms-auth`), limited to our own domains, and register it with GitHub
- [ ] Set its address as `base_url` in `static/admin/config.yml`
- [ ] Publish and then delete a test project on the `workers.dev` site

**4f. Hand over to the owner**
- [ ] Create a GitHub account with a passkey, and store the recovery codes safely
- [ ] Give the owner write access to this repo only, not admin
- [ ] Write a one-page "how to add a project" guide
- [ ] Owner publishes a first project while we watch

### Phase 5: Go live and move DNS
This does not have to wait for the CMS (Phase 4). The old server's address is unknown, so once the nameservers change the old site cannot be served any more: the new site must be ready first.

**Before the switch**
- [ ] Review the whole site on `workers.dev`, including the map (the new Google Maps key must allow `lauder.archi`)
- [ ] Remove the temporary `X-Robots-Tag: noindex` rule from `static/_headers`
- [ ] Add `lauder.archi` to our Cloudflare account and check the imported records
- [ ] Keep the five Google MX records exactly as they are now:
  - `1 aspmx.l.google.com`
  - `5 alt1.aspmx.l.google.com`, `5 alt2.aspmx.l.google.com`
  - `10 alt3.aspmx.l.google.com`, `10 alt4.aspmx.l.google.com`
- [ ] Delete imported `A`/`AAAA` records for `@`, `www` and `new`: they point to the old Cloudflare setup, not to a real server
- [ ] Ask the owner about any other subdomains or services in use; only common names could be checked from outside

**The switch**
- [ ] At 101domain, replace the nameservers with the two from our Cloudflare account
- [ ] When the domain is active, attach `lauder.archi` and `www` to the Worker straight away (expect a short gap)
- [ ] Turn on "Always Use HTTPS" and redirect `www` to `lauder.archi`; `new.lauder.archi` is not recreated
- [ ] Send test emails to and from a `@lauder.archi` address
- [ ] Owner checks whether they still pay for the old hosting, and cancels it

### Phase 6: Email DNS (after the switch)
- [ ] List everything that sends email as `@lauder.archi` (Gmail, invoicing, newsletters)
- [ ] SPF: `v=spf1 include:_spf.google.com ~all`, plus any other senders
- [ ] DKIM: generate the key in the Google Admin console, add the `google._domainkey` TXT record, then click "Start authentication"
- [ ] DMARC, at least 48 hours later: start with `v=DMARC1; p=none; rua=mailto:…`, tighten later

## Local development
```sh
hugo server     # http://localhost:1313
hugo --minify   # build into ./public
```

### Try the admin panel
Works in Chrome, Edge or Brave (not Safari or Firefox). No login is needed.
1. Run `hugo server`
2. Open http://localhost:1313/admin/
3. Click "Work with Local Repository" and choose this folder (`lauder.archi`)

Changes are saved straight to the files here. Review them with `git diff`; nothing is committed or pushed.

### Updating the CMS
Sveltia is kept at a fixed version, so it never changes by itself. Once or twice a year, get a newer one with `npm pack @sveltia/cms`, replace `static/admin/sveltia/` with `sveltia-cms.js` and `chunks/` from its `dist` folder (without the `.map` files), update `VERSION`, and try the panel locally. Sveltia still loads its fonts, translations and a few small libraries from public CDNs.
