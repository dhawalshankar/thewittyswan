# thewittyswan

A personal website for network security, literature, and writing. Built with
Jekyll, managed through Decap CMS, and deployed to
[thewittyswan.space](https://thewittyswan.space).

[![CI](https://github.com/DhawalShankar/thewittyswan/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DhawalShankar/thewittyswan/actions/workflows/ci.yml)

## How the site works

The site is static at runtime: Jekyll turns Markdown and templates into files,
and Vercel serves those files. There is no application database to operate.

| Component | Responsibility |
| --- | --- |
| Decap CMS | Browser-based editor at `/admin/`; saves content to this GitHub repository |
| GitHub | Stores posts, pages, site code, and Actions workflows |
| Jekyll | Builds the static HTML, feeds, sitemap, and other site files |
| Vercel | Builds and deploys the site when `main` changes |
| Cloudinary | Stores images uploaded through the CMS |
| GitHub Actions | Runs CI, monthly resume sync, and scheduled post publishing |

```mermaid
flowchart LR
    Editor --> Decap["Decap CMS"]
    Decap -->|"Save content to main"| GitHub["GitHub repository"]
    Decap -->|"Upload images"| Cloudinary
    Decap -. "GitHub sign-in via configured OAuth endpoint" .-> OAuth["OAuth service"]

    GitHub -->|"Push to main"| Vercel["Vercel"]
    Vercel -->|"Build command"| Jekyll["Jekyll build"]
    Jekyll --> Site["Static website"]
    Jekyll --> Feeds["posts.json and portfolio.json"]
    Feeds -->|"Public feeds"| Terminal["Separate terminal project"]

    Clock["GitHub schedule"] -->|"Every 15 minutes"| Action["Scheduled Publishing Action"]
    GitHub -->|"Read post dates"| Action
    Action -->|"Due post found"| Hook["Vercel Deployment Hook"]
    Hook --> Vercel
```

The Decap CMS is the editor. Its GitHub backend uses the configured OAuth
endpoint for sign-in; that endpoint handles authentication, not content
management or site generation. Posts themselves are committed to this
repository.

The separate Go terminal project consumes the site's public JSON feeds. It is
deployed separately; the website does not depend on the terminal being online.

## Website screenshots

Captured from the live site with Playwright.

| Landing | Home |
| --- | --- |
| ![Landing page](.github/readme-images/readme-landing.png) | ![Home page](.github/readme-images/readme-home.png) |

| Netsec | Literature |
| --- | --- |
| ![Netsec posts](.github/readme-images/readme-netsec.png) | ![Literature posts](.github/readme-images/readme-literature.png) |

The landing page is a two-sided entry point: the developer side uses the
animated `assets/img/giphy.gif` at low opacity, while the human side uses
`assets/img/hans.png` at low opacity. The same human portrait is used subtly
along the right edge of the human-site pages; `assets/css/main.scss` keeps
these backgrounds responsive and de-emphasized on small screens.

The site also provides a persisted dark theme. It follows the visitor's
system preference on the first visit, and can be changed from the theme
button in the header or on the landing page.

## Content

- `_posts/netsec/` and `_posts/literature/` contain blog posts. Both
  collections are editable in Decap and use the post's existing `date` field
  as its publication time.
- `home/`, `about/`, `projects/`, `glossary/`, and `recommends/` contain site
  pages. Most are editable in Decap.
- `index.md` is the landing page and is intentionally not editable through
  Decap.
- `posts.json` and `portfolio.json` are generated public feeds. The terminal
  project reads them over HTTP.

The permalink format is `/:categories/:title/`. Scheduling a post does not
change its URL.

### Post language and typography

Posts default to `lang: en`. Set `lang: hi` for Hindi, or `lang: auto` to have
the Jekyll build detect Devanagari script in the post title and body. Automatic
detection currently maps Devanagari to Hindi; set the language explicitly when
using a language that shares that script. The resolved language is emitted on
the document, article, and article content so CSS `:lang()` rules can select
script-appropriate typography. English keeps Fraunces; Hindi uses Noto Serif
Devanagari with system fallbacks. Add script recognition to
`_plugins/post_language.rb` when needed, and add language-specific font tokens
and `:lang()` design settings in `assets/css/main.scss` when extending the
system.

## Scheduled publishing

Scheduled posts use Jekyll's normal future-date behavior and a GitHub Action
that requests a fresh Vercel build after the date becomes due. No database or
separate scheduling service is used.

```mermaid
flowchart TD
    Save["Save post in Decap"] --> Main["Commit to main"]
    Main --> Build["Vercel builds with Jekyll"]
    Build --> Check{"Is the post date in the future?"}
    Check -->|"Yes"| Hidden["Not included in the deployed site"]
    Check -->|"No"| Visible["Included in the deployed site"]

    Timer["GitHub Action checks every 15 minutes"] --> Due{"Newly due post found?"}
    Main -->|"Workflow checks committed posts"| Due
    Due -->|"No"| Wait["Wait for the next check"]
    Due -->|"Yes"| Hook["Call Vercel Deployment Hook"]
    Hook --> Rebuild["Vercel rebuilds main"]
    Rebuild --> Visible
```

### Schedule a post

1. In `/admin/`, create or edit a post in **Netsec** or **Literature**.
2. Set **Publish Date** to the intended date and time in Asia/Kolkata
   (UTC+05:30). Decap's datetime picker follows the browser's local timezone;
   use a browser set to Asia/Kolkata when entering the time.
3. Save. Decap commits directly to `main`, and Vercel starts its usual build.
   Jekyll leaves the post out of that build while its date is in the future.
4. If you want to double-check the time, open the saved Markdown file in
   GitHub and confirm its `date` has the `+05:30` offset.

Save the post to `main` before its scheduled time. The GitHub Action can only
find posts already present on that branch. When due, the action requests
another Vercel build; GitHub's scheduled runs may be delayed, so the post may
appear a little after the selected time.

### Draft behavior

The current CMS saves directly to `main`; it does not provide a separate
unpublished draft or review step. A post saved with a current or past date can
appear on the next deployment. To keep a post hidden while preparing it,
assign it a future publication date.

Jekyll also excludes posts with `draft: true` or `published: false` in their
front matter, but these are not fields in the Decap post forms. Do not treat
them as a CMS draft feature.

### Required Vercel and GitHub configuration

The scheduled workflow needs a Vercel Deployment Hook:

1. In the Vercel website project, create a Deployment Hook for the production
   environment and the `main` branch.
2. In GitHub, open **Settings → Secrets and variables → Actions** and add a
   repository secret named `VERCEL_DEPLOY_HOOK` with the hook URL.
3. Keep the URL in the secret; do not commit it to the repository.

Actions are already enabled for CI and resume sync. Scheduled publishing is a
separate workflow at `.github/workflows/scheduled-publishing.yml`; it does not
change the resume workflow.

To test it manually, open **Actions → Scheduled Publishing → Run workflow**.
The `dry_run` input defaults to `true` and reports due posts without deploying.
Set it to `false` only when you want the manual run to request a Vercel
deployment. Normal scheduled runs request a deployment when they find a newly
due post.

## Local development

Install Ruby and Bundler, then run:

```powershell
git clone https://github.com/DhawalShankar/thewittyswan.git
cd thewittyswan
bundle install
bundle exec jekyll serve
```

Open `http://127.0.0.1:4000`. Jekyll rebuilds the site as local files change.

To use the Decap panel locally, run this in another terminal:

```powershell
npx decap-server
```

Then open `http://127.0.0.1:4000/admin/`. The local backend avoids GitHub
OAuth while developing.

## Checks

Build the site and run the test suite:

```powershell
bundle exec jekyll build
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
```

The tests cover resume synchronization and scheduled-post selection. The
scheduled-publishing tests also build the site with temporary future-post and
draft fixtures to verify that neither is emitted. CI runs the Jekyll build and
Python tests on pushes to `main` and pull requests.

## Other integrations

### Voice assistant and messages

The site includes a Vaani voice widget for two-way conversation with an
on-screen transcript. It can also show a short form for visitors to send
Dhawal a message. It is a conversation feature, not a site-navigation control.

Configure these Vercel environment variables for the voice conversation:

- `AGENT_KEY` and `AGENT_ID` (or `VAANI_API_KEY` and `VAANI_AGENT_ID`)

Configure these variables for the message form:

- `EMAILJS_SERVICE_ID`
- `EMAILJS_TEMPLATE_ID`
- `EMAILJS_PUBLIC_KEY`

The browser receives only the EmailJS public configuration. Do not place an
EmailJS private key or SMTP password in the site.

### Resume synchronization

The monthly `Monthly Portfolio Sync` workflow extracts text from the hosted
resume PDF and updates `portfolio.json` and `projects/index.md`. It uses Groq
and falls back to Gemini. Add `GROQ_API_KEY` and/or `GEMINI_API_KEY` as GitHub
Actions secrets; at least one is required. For local runs, the script can read
keys from an ignored `.env` file. Install Python dependencies with
`python -m pip install -r requirements.txt`.

## Deployment

Vercel deploys the site when `main` changes. Its configuration in
`vercel.json` runs `bundle install`, builds with `bundle exec jekyll build`,
and publishes `_site`. The Vercel config also defines redirects for profile,
brief, and resume URLs.

The separate terminal service runs on a GCP VM and is not part of this site's
build or deployment. This repository's static feeds are its integration
boundary.

## Repository map

| Path | Purpose |
| --- | --- |
| `_posts/netsec/`, `_posts/literature/` | Blog posts |
| `_layouts/`, `_includes/`, `_sass/` | Jekyll layouts, shared markup, and styles |
| `_plugins/post_language.rb` | Resolves post language and optional script-based detection |
| `admin/config.yml` | Decap collections, GitHub backend, and media settings |
| `assets/css/main.scss` | Shared responsive styles, including the landing-page split backdrops |
| `assets/img/hans.png`, `assets/img/giphy.gif` | Low-opacity human and developer landing-page artwork |
| `assets/js/` | Site interactions, theme toggle, and assistant widget |
| `api/vaani/` | Vercel functions for voice sessions and EmailJS configuration |
| `scripts/scheduled_publishing.py` | Finds newly due posts |
| `scripts/sync_resume.py` | Monthly resume and portfolio sync |
| `.github/workflows/` | CI, scheduled publishing, and resume sync |
| `vercel.json` | Vercel build settings and redirects |

## Security and project policies

- Do not commit credentials, OAuth secrets, API keys, or the Vercel deployment
  hook URL.
- The site has no runtime database. Vaani and EmailJS credentials are kept in
  Vercel environment variables; scheduled publishing uses a GitHub Actions
  secret.
- This repository is public for portfolio review but is not open source. See
  [LICENSE](LICENSE) for reuse terms.
- See [CONTRIBUTING.md](CONTRIBUTING.md),
  [SECURITY.md](SECURITY.md), and [SUPPORT.md](SUPPORT.md) for project
  policies.
