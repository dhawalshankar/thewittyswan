# thewittyswan

The witty swan carries knowledge forward — a personal site combining
network security writing, literature, and a bit of playful engineering.
Live at [thewittyswan.space](https://thewittyswan.space).

[![CI](https://github.com/DhawalShankar/thewittyswan/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DhawalShankar/thewittyswan/actions/workflows/ci.yml)

Built by **Dhawal**.

## What this repository demonstrates

This is a deliberately low-complexity publishing platform with a clear
content pipeline: write Markdown, manage it through Decap CMS, generate a
static site with Jekyll, and deploy immutable output through Vercel. The
portfolio is complemented by the independent Go terminal repository, which
consumes this site's public `posts.json` and `portfolio.json` feeds.

## Why this stack

I'm a backend person at heart. Databases, APIs, servers — that's where
my head naturally goes. Frontend work, especially the modern
React/Next.js/Tailwind kind, has never been where I want to spend my
time — not because I dislike design, but because designing *in code*
feels heavy to me. I actually enjoy design a lot, just visually — Canva,
Figma, moving things around and seeing them change instantly. Writing
`className="flex items-center justify-between px-4"` to get the same
result has never felt like the same activity to me.

So this site is built the way it is on purpose: Jekyll, plain
Markdown, one CSS file, no build tooling to fight with, no component
tree to maintain. I write in Markdown the way I'd write a note, and the
design work — once done — stays done. No repeated frontend decisions
per post, no framework churn to keep up with. Boring, on purpose, and
genuinely comfortable to maintain for someone who'd rather be thinking
about the backend of things.

## Stack

- **Jekyll** — static site generator, Markdown-based, no server or
  database at runtime
- **Decap CMS** — browser-based admin panel at `/admin`, writes directly
  to this GitHub repo
- **Cloudinary** — image hosting for blog post images
- **Vercel** — hosting, auto-deploys on push to `main`
- **daresaydigital/decap-cms-oauth** — separate small Vercel project
  handling GitHub OAuth for the admin panel

This is one of two repos. The other, `thewittyswan-terminal`, is a
Go-based interactive terminal at `/terminal`, self-hosted separately on a
GCP e2-micro VM. The two are independent — this site works standalone even if
the terminal is down.

## Content architecture

```text
Author
  │
  ├── Markdown posts/pages ──► GitHub repository
  │                              │
  │                              ├── Jekyll build
  │                              ├── posts.json
  │                              └── portfolio.json
  │
  └── Decap CMS / GitHub OAuth
             │
             └── Cloudinary media uploads

Vercel
  └── Jekyll site at thewittyswan.space

GCP e2-micro VM
  └── Caddy → Go terminal at thewittyswan.space/terminal
```

The generated JSON feeds are an explicit integration boundary rather than a
shared database. This keeps the portfolio deployable as a static site while
allowing the terminal to provide a dynamic reading and profile experience.

## Local setup

```powershell
git clone https://github.com/DhawalShankar/thewittyswan.git
cd thewittyswan
bundle install
bundle exec jekyll serve
```

Visit `http://127.0.0.1:4000`.

## Checks

Build the static site and run the resume-sync tests before submitting changes:

```powershell
bundle exec jekyll build
python -m unittest discover -s tests -v
```

## Vaani voice navigation

The site connects to a Vaani WebRTC voice session through the Vercel function
at `/api/vaani/session`. Add `VAANI_API_KEY` and `VAANI_AGENT_ID` as Vercel
environment variables (and to `.env` when using `vercel dev`). The API key is
used only by the server function and is never sent to the browser. The agent
should support LiveKit transcription events so spoken navigation responses
such as “Opening projects now” can trigger the matching site link.

The assistant's one-message form sends through EmailJS. Add these Vercel
environment variables: `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, and
`EMAILJS_PUBLIC_KEY`. The config function exposes these public EmailJS values
to the widget; do not put an EmailJS private key or SMTP password in the site.
Set the template recipient to `dhawalmannu@gmail.com`, From Name to `{{name}}`,
and the body to `{{message}}`.

For the admin panel locally, also run (in a separate terminal):
```powershell
npx decap-server
```
Then visit `http://127.0.0.1:4000/admin/` — this uses Decap's local
backend mode, no OAuth needed for local testing.

## Structure

- `_posts/netsec/`, `_posts/literature/` — blog posts, edited via `/admin`
  or directly as Markdown
- `home/`, `about/` (→ `/now/`), `projects/`, `glossary/`, `recommends/`
  — structural pages, editable via `/admin`
- `index.md` — the landing fork ("I'm a developer" / "I'm a homo sapien"),
  intentionally **not** editable via the CMS
- `posts.json` — auto-generated feed of all posts, consumed by the
  terminal repo for its `ls`/`cat`/`grep` commands
- `assets/css/main.scss` — all site styling, single file
- `admin/config.yml` — Decap CMS configuration

## Resume sync

The monthly GitHub Action downloads the resume PDF, extracts its text, and
uses Groq to update `portfolio.json` and `projects/index.md`, falling back to
Gemini if Groq fails. Add repository Actions secrets named `GROQ_API_KEY` and
`GEMINI_API_KEY`; locally, the script can read either key from an ignored
`.env` file. At least one key is required. Install its Python dependencies
with `python -m pip install -r requirements.txt`.

## Deployment

Pushing to `main` auto-deploys the Jekyll site via Vercel. The repository's
`vercel.json` installs Ruby dependencies with `bundle install`, builds the
site with `bundle exec jekyll build`, and publishes `_site`. It also redirects
`/github`, `/linkedin`, `/leetcode`, `/codeforces`, and `/brief` (with or
without a trailing slash) to the corresponding profiles, and `/resume` to the
hosted resume PDF. The GCP VM is managed separately through the completed
SSH/bash deployment workflow, with Caddy handling HTTPS and path routing for
the terminal.

### Scheduled posts

Posts in the Netsec and Literature Decap collections use their existing
`date` field for publication time. Enter the time in Asia/Kolkata (UTC+05:30);
the CMS datetime picker follows the browser's timezone, so set the browser to
Asia/Kolkata when scheduling. The post must be approved and merged to `main`
before its scheduled time. Decap's editorial workflow keeps drafts on their
own branches, while Jekyll excludes future-dated posts and posts explicitly
marked `draft: true` or `published: false`.

The Scheduled Publishing GitHub Action checks every 15 minutes. When a
published post becomes due, it calls a Vercel deployment hook to rebuild
`main`; Jekyll's normal build continues to hide future-dated posts in the
meantime. To enable it, create a Vercel Deployment Hook for the production
project and `main` branch, then save its URL as the repository Actions secret
`VERCEL_DEPLOY_HOOK` (Settings → Secrets and variables → Actions). The
workflow can also be run manually in dry-run mode to list posts that are due.

The `/admin/` workflow uses Decap CMS with GitHub-backed content updates.
`admin/config.yml` defines the editable collections, media library, OAuth
backend, and local development mode. The terminal service does not access the
GitHub repository directly; it reads only the public generated feeds.

## Repository map

| Path | Responsibility |
|---|---|
| `_posts/` | Network-security and literature content |
| `home/`, `about/`, `projects/`, `glossary/`, `recommends/` | Structured site pages |
| `admin/config.yml` | Decap CMS collections and media configuration |
| `posts.json` | Public feed consumed by the terminal |
| `portfolio.json` | Structured profile, projects, skills, and resume metadata |
| `scripts/sync_resume.py` | Automated sync script extracting Drive resume PDF text and updating the portfolio via Groq with Gemini fallback |
| `.github/workflows/` | Pull-request CI and monthly automated resume sync |
| `assets/css/main.scss` | Site-wide styling |

## Project policies

This repository is public for portfolio review, but it is not open source and
does not grant a public reuse license. See [LICENSE](LICENSE) for the rights
notice. Issues and pull requests are welcome; review the [contribution
guide](CONTRIBUTING.md) before proposing code changes. Also see the
[Code of Conduct](CODE_OF_CONDUCT.md), [Security Policy](SECURITY.md),
[Support](SUPPORT.md), and [Governance](GOVERNANCE.md).

## Security and operations

- GitHub OAuth is handled by the dedicated Decap OAuth service.
- Cloudinary stores uploaded editorial media; credentials are not part of the
  static site output.
- The site has no runtime database or public server-side application process.
- The terminal is deployed separately, so a terminal outage does not take down
  the portfolio and blog.

## License

Personal project; all rights reserved. See [LICENSE](LICENSE).
