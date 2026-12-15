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

![A laptop and workspace for writing and building software](https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80)

*Illustrative workspace photo via [Unsplash](https://unsplash.com/license).*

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

![Library shelves representing the reading side of the site](https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80)

*Illustrative library photo via [Unsplash](https://unsplash.com/license).*

```mermaid
flowchart LR
    Author --> Decap["Decap CMS at /admin"]
    Decap -->|Markdown commit to main| GitHub["GitHub repository"]
    Decap -->|OAuth login| OAuth["Decap OAuth service"]
    Decap -->|Upload post images| Cloudinary

    GitHub -->|Push to main| Jekyll["Jekyll build"]
    Clock["GitHub Actions schedule"] -->|Every 15 minutes| Scheduler["Scheduled Publishing Action"]
    GitHub -->|Read post dates| Scheduler
    Scheduler -->|Newly due post| Hook["Vercel Deployment Hook"]
    Hook --> Jekyll

    Jekyll -->|Static site| Vercel["Vercel production site"]
    Jekyll --> Feeds["posts.json and portfolio.json"]
    Feeds -->|Public HTTP feeds| Terminal["Go terminal"]
    Terminal --> VM["Separate GCP VM"]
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

Scheduled publishing reuses the existing `date` field in both the Netsec and
Literature Decap collections. No separate queue, database, or scheduling
service is involved.

#### What happens when a post is scheduled

```mermaid
flowchart TD
    Save["Save post in Decap"] --> Commit["Commit Markdown to main"]
    Commit --> Build["Vercel runs Jekyll build"]
    Build --> DateCheck{"Is the post date in the future?"}
    DateCheck -->|Yes| Hidden["Post is omitted from _site"]
    DateCheck -->|No| Included["Post is included in the site"]

    Main["Posts committed to main"] --> DueCheck{"Newly due post found?"}
    Timer["GitHub Action runs every 15 minutes"] --> DueCheck
    DueCheck -->|No| Wait["Wait for the next scheduled check"]
    DueCheck -->|Yes| Hook["Call Vercel Deployment Hook"]
    Hook --> Rebuild["Vercel rebuilds main"]
    Rebuild --> Included
```

Decap saves directly to `main`; it does not open a review pull request. Each
save triggers the normal Vercel deployment. Jekyll's `future: false` setting
keeps future-dated posts out of the generated site, including its feeds and
post listings. When the scheduled time passes, the GitHub Action asks Vercel
to run another normal production build, which includes the now-due post.
The action does not change the Markdown file or create a commit.

#### Choosing the publication time

1. In `/admin/`, open the Netsec or Literature collection and create or edit a
   post.
2. Set **Publish Date** to the intended date and time in Asia/Kolkata
   (UTC+05:30). Decap's datetime picker uses the browser's local timezone, so
   set the browser to Asia/Kolkata when scheduling.
3. Save the post. Decap commits it to `main`; Vercel's build keeps it hidden
   while its date is in the future.
4. If you are unsure which timezone the browser used, inspect the committed
   post's `date` in GitHub and confirm the `+05:30` offset. A current or past
   date is publishable on the next build.

The post must be saved to `main` before its scheduled time so the scheduled
workflow can find it. The site uses the existing category/title permalink
pattern, so scheduling a post does not require changing its URL.

#### Drafts versus scheduled posts

The current Decap setup saves directly to `main` and does not have a separate
unpublished draft or review step. Treat a future **Publish Date** as the
unpublished state for a post you are preparing: Jekyll will not include it
until that date is due. A post saved with a current or past date can appear in
the next Vercel deployment.

Jekyll also excludes posts marked `draft: true` or `published: false` in
front matter, but these flags are not editable fields in the current Decap
post forms. Do not rely on them as a CMS draft workflow. If a post needs to
remain unpublished, give it a future date.

#### Enabling and operating the scheduled workflow

The GitHub Action checks every 15 minutes and compares post dates with the
previous successful scheduled check. GitHub may start scheduled runs late, so
publication can happen after the selected time. The post stays hidden until
the deployment completes; no action is needed while waiting for the next run.

To connect GitHub Actions to the existing Vercel project:

1. In Vercel, create a **Deployment Hook** for the production project and the
   `main` branch.
2. In GitHub, open **Settings → Secrets and variables → Actions** and add a
   repository secret named `VERCEL_DEPLOY_HOOK` containing the hook URL.
3. Keep the hook URL in the secret; do not commit it to this repository.

Actions are already used for CI and resume sync. This feature adds a separate
workflow, `.github/workflows/scheduled-publishing.yml`; it does not change the
resume-sync workflow or require a new service.

To inspect the workflow manually, open **Actions → Scheduled Publishing →
Run workflow**. The `dry_run` input defaults to `true`, which only lists due
posts. Set it to `false` only when you want that manual run to request a Vercel
deployment. Normal scheduled runs request a deployment automatically when a
new post becomes due.

#### Troubleshooting

- **A future post is visible:** confirm its front-matter date is in the future,
  includes the `+05:30` offset, and the latest Vercel deployment completed.
- **A due post is still hidden:** check the Scheduled Publishing run, confirm
  `VERCEL_DEPLOY_HOOK` exists, and check Vercel for a deployment triggered by
  the hook.
- **The scheduled workflow fails:** review its log in GitHub Actions. A missing
  or invalid deployment-hook secret is reported by the workflow.
- **Test the visibility rule locally:** run
  `python -m unittest discover -s tests -v`. The scheduled-publishing tests
  include a Jekyll build that checks future posts and explicitly flagged
  drafts are absent from generated output.

The `/admin/` panel is backed by GitHub through Decap's GitHub backend.
`admin/config.yml` defines the post collections, editable pages, media library,
OAuth backend, and local development mode. The terminal service does not
access this repository directly; it reads only the public generated feeds.

## Repository map

| Path | Responsibility |
|---|---|
| `_posts/` | Network-security and literature content |
| `home/`, `about/`, `projects/`, `glossary/`, `recommends/` | Structured site pages |
| `admin/config.yml` | Decap CMS collections and media configuration |
| `posts.json` | Public feed consumed by the terminal |
| `portfolio.json` | Structured profile, projects, skills, and resume metadata |
| `scripts/sync_resume.py` | Automated sync script extracting Drive resume PDF text and updating the portfolio via Groq with Gemini fallback |
| `.github/workflows/` | CI, scheduled post publishing, and monthly resume sync |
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
