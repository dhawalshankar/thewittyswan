---
layout: default
title: Projects
permalink: /projects/
---

# projects & engineering

Cloud engineer with hands‑on experience deploying GoLab on [AWS EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) and TheWittySwan Terminal on [Google Compute Engine](https://cloud.google.com/compute/docs/overview). Skilled in [Linux](https://www.kernel.org/doc/html/latest/), [Bash](https://www.gnu.org/software/bash/manual/), [Docker](https://docs.docker.com/), [computer networking](https://en.wikipedia.org/wiki/Computer_network), [virtualization](https://en.wikipedia.org/wiki/Virtualization), and [CI/CD](https://en.wikipedia.org/wiki/CI/CD).

[featured systems](#featured-systems) · [work experience](#work-experience) · [technical skills](#technical-skills) · [achievements](#achievements)

---

<h2 id="featured-systems">featured systems</h2>

### [GoLab - Sandboxed Go Code Execution Playground](https://golab.golangforall.in)

Browser‑to‑container code execution playground for GolangForAll. Isolated compilation and execution in separate [Docker](https://docs.docker.com/) containers with no network, non‑root users, resource limits, and cached builds.

- Launched GoLab for 90+ users in GolangForAll’s 80+ member community: [Next.js](https://nextjs.org/docs) / [Monaco Editor](https://github.com/microsoft/monaco-editor) frontend, [Go](https://go.dev/doc/) runner on [AWS EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html).
- Isolated compilation and execution in separate [Docker containers](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/) with no network, [non‑root users](https://docs.docker.com/engine/security/rootless/), and [resource limits](https://docs.docker.com/engine/containers/resource_constraints/).
- Used [read‑only container filesystems](https://docs.docker.com/reference/cli/docker/container/run/#read-only) and cached compiler builds; mounted the runtime workspace read‑only.
- Created GolangForAll’s [Docusaurus](https://docusaurus.io/docs) platform for 200+ users with Go APIs, [Neon PostgreSQL](https://neon.com/docs/introduction) and [Cloudinary](https://cloudinary.com/documentation).
- **impact:** Created a live, publicly accessible sandboxed Go execution environment engineered for hostile workloads.
- **built with:** [Next.js](https://nextjs.org/docs) · [Monaco](https://github.com/microsoft/monaco-editor) · [Go](https://go.dev/doc/) · [Docker](https://docs.docker.com/) · [AWS EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) · [Docusaurus](https://docusaurus.io/docs) · [PostgreSQL](https://www.postgresql.org/docs/) · [Cloudinary](https://cloudinary.com/documentation)

---

### [TheWittySwan Terminal](https://thewittyswan.space)

Deployed a [Jekyll](https://jekyllrb.com/docs/) / [Decap CMS](https://decapcms.org/docs/) portfolio on [Vercel](https://vercel.com/docs) and a [Go](https://go.dev/doc/) / [xterm.js](https://xtermjs.org/) terminal on a [Google Compute Engine](https://cloud.google.com/compute/docs/overview) VM for 400+ users, using public JSON feeds so the site remains independent of the terminal.

- Automated Google Compute Engine deployments after successful main‑branch CI using [GitHub Actions](https://docs.github.com/actions) and health checks, replacing manual SSH and Bash script execution; configured [Caddy](https://caddyserver.com/docs/) HTTPS and [systemd](https://systemd.io/).
- Applied cybersecurity controls to network tools with an allowlisted dispatcher and private‑address blocking; verified per‑IP rate limiting.
- Automated résumé‑to‑portfolio updates via GitHub Actions, [Groq](https://console.groq.com/docs) and the [Gemini API](https://ai.google.dev/gemini-api/docs) after résumé changes; tested a Vaani AI voice assistant.
- **impact:** Built a self‑hosted terminal with secure networking and automated cloud deployments, serving 400+ users.
- **built with:** [Go](https://go.dev/doc/) · [xterm.js](https://xtermjs.org/) · [Jekyll](https://jekyllrb.com/docs/) · [Python](https://docs.python.org/3/) · [GitHub Actions](https://docs.github.com/actions) · [Google Compute Engine](https://cloud.google.com/compute/docs/overview) · [Caddy](https://caddyserver.com/docs/) · [Vercel](https://vercel.com/docs)

---

### [VartaLang - Language Exchange and LMS](https://vartalang.in)

Language exchange and learning platform featuring real‑time chat, reciprocal multilingual matching across 33 languages, a [learning management system (LMS)](https://en.wikipedia.org/wiki/Learning_management_system) with [Razorpay](https://razorpay.com/docs/) payment processing, and [Sarvam AI](https://docs.sarvam.ai/) Indic translation and [text-to-speech (TTS)](https://en.wikipedia.org/wiki/Speech_synthesis) integrations.

- Engineered VartaLang [microservices](https://en.wikipedia.org/wiki/Microservices) with [Node.js](https://nodejs.org/docs/latest/api/), [Express](https://expressjs.com/), [MongoDB](https://www.mongodb.com/docs/) and [Socket.IO](https://socket.io/docs/v4/) for reciprocal matching and real‑time chat; deployed at api.vartalang.in with GitHub Actions checks. Reached 70+ sign‑ups and 500+ visitors.
- Launched learn.vartalang.in with freemium courses in 33 languages, instructor onboarding, sales reports and live Razorpay; implemented [single sign-on (SSO)](https://en.wikipedia.org/wiki/Single_sign-on) between VartaLang and the LMS, with shared MongoDB user accounts and LMS data in [Neon PostgreSQL](https://neon.com/docs/introduction).
- Integrated [Sarvam Translate](https://docs.sarvam.ai/) and [Bulbul TTS](https://docs.sarvam.ai/) plus [Google Cloud Translation](https://cloud.google.com/translate/docs) APIs for multilingual chat; added read receipts, blocking, reporting and per‑user soft deletion.
- Automated 7‑day job‑listing expiry with [node-cron](https://www.npmjs.com/package/node-cron) and public expiry checks; retained listings for manual paid extensions in the admin panel before MongoDB [TTL indexes](https://www.mongodb.com/docs/manual/core/index-ttl/) cleanup.
- Selected for the Sarvam Startup Program; advanced to RideHack JIIT Round 2 for funding.
- **impact:** Combined language exchange, real‑time messaging, reciprocal matching, and LMS course monetization into a production platform.
- **built with:** [Next.js](https://nextjs.org/docs) · [Node.js](https://nodejs.org/docs/latest/api/) · [Express.js](https://expressjs.com/) · [Socket.IO](https://socket.io/docs/v4/) · [MongoDB](https://www.mongodb.com/docs/) · [PostgreSQL](https://www.postgresql.org/docs/) · [Neon PostgreSQL](https://neon.com/docs/introduction) · [JWT](https://jwt.io/introduction) · [Sarvam AI](https://docs.sarvam.ai/) · [Razorpay](https://razorpay.com/docs/) · [Vercel](https://vercel.com/docs) · [Render](https://render.com/docs) · [GitHub Actions](https://docs.github.com/actions) · [node-cron](https://www.npmjs.com/package/node-cron)

---

<h2 id="work-experience">work experience</h2>

### Founder & Software Engineer — VartaLang
*Feb 2026 – Present · Remote*

- Built real‑time chat and language exchange platform with 70+ sign‑ups and 500+ visitors.
- Launched freemium LMS with 33 languages, Razorpay payments, SSO, and Neon PostgreSQL data store.
- Integrated Sarvam Translate, Google Cloud Translation, Bulbul TTS, and Sarvam voice assistant for multilingual support.
- Automated job expiry with node‑cron and MongoDB TTL; retained listings for manual extensions.
- Selected for Sarvam Startup Program; secured $1,000 Microsoft Azure credits.
- **Tech:** Next.js · Node.js · Express.js · Socket.IO · MongoDB · PostgreSQL · Neon PostgreSQL · JWT · Sarvam AI · Razorpay · Vercel · Render · Node-cron · Azure · GitHub Actions

---

### IT Operations Support Intern — Cape Comorin Children School
*Jun 2026 – Aug 2026 · Kanpur (Hybrid)*

- Delivered a Next.js demo with separately hosted Flask and FastAPI services; used Gemini to extract 100+ handwritten records and RapidFuzz search for about 30‑second lookup.
- Implemented Firebase‑verified auth and RBAC for student and register workflows; designed the admin system for 10+ staff accounts using Turso, Neon PostgreSQL, and Cloudinary.
- Created staff‑reviewed AI notices with Groq’s Llama API and WeasyPrint PDFs; gated frontend merges on GitHub Actions lint, TypeScript checks and production builds.
- **Tech:** Next.js · Flask · FastAPI · Gemini API · Groq (Llama API) · RapidFuzz · Firebase · Turso · Neon PostgreSQL · Cloudinary · WeasyPrint · GitHub Actions · TypeScript

---

### Backend Developer Intern — Codingo Forge
*Apr 2026 – Jun 2026 · Noida (Remote)*

- Dockerized backend services with a 3‑engineer team to resolve environment mismatches; configured Clerk RBAC for employees, users, and super‑admins in place of shared credentials.
- Implemented Node.js/Express.js REST APIs with MongoDB for a startup’s local‑business digital‑storefront workflows.
- **Tech:** Node.js · Express.js · MongoDB · Clerk Auth · RBAC · Docker · REST APIs

---

<h2 id="technical-skills">technical skills</h2>

- **Languages:** [Python](https://docs.python.org/3/) · [Java](https://dev.java/learn/) · [SQL](https://en.wikipedia.org/wiki/SQL) · [JavaScript](https://developer.mozilla.org/docs/Web/JavaScript) · [Go](https://go.dev/doc/)
- **Backend & APIs:** [Node.js](https://nodejs.org/docs/latest/api/) · [Express.js](https://expressjs.com/) · [FastAPI](https://fastapi.tiangolo.com/) · [Flask](https://flask.palletsprojects.com/) · [REST APIs](https://en.wikipedia.org/wiki/REST) · [WebSocket](https://developer.mozilla.org/docs/Web/API/WebSockets_API) · [CRON jobs](https://en.wikipedia.org/wiki/Cron) · [Microservices](https://en.wikipedia.org/wiki/Microservices)
- **Databases:** [MongoDB](https://www.mongodb.com/docs/) · [PostgreSQL](https://www.postgresql.org/docs/) · [Turso](https://docs.turso.tech/) · [Neon PostgreSQL](https://neon.com/docs/introduction)
- **Authentication & Security:** [JWT](https://jwt.io/introduction) · [OAuth 2.0](https://oauth.net/2/) · [Clerk](https://clerk.com/docs) · [Firebase Authentication](https://firebase.google.com/docs/auth) · [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC) · [RBAC](https://en.wikipedia.org/wiki/Role-based_access_control)
- **AI & Integrations:** [Gemini API](https://ai.google.dev/gemini-api/docs) · [Groq API](https://console.groq.com/docs) · [RapidFuzz](https://github.com/rapidfuzz/RapidFuzz) · [Cloudinary](https://cloudinary.com/documentation) · [Sarvam AI](https://docs.sarvam.ai/) · [Bulbul TTS](https://docs.sarvam.ai/)
- **CS Fundamentals:** [Computer Networks](https://en.wikipedia.org/wiki/Computer_network) · [Object-Oriented Programming](https://en.wikipedia.org/wiki/Object-oriented_programming) · [Operating Systems](https://en.wikipedia.org/wiki/Operating_system)
- **DevOps & Cloud:** [Docker](https://docs.docker.com/) · [Git](https://git-scm.com/doc) · [Linux](https://www.kernel.org/doc/html/latest/) · [Caddy](https://caddyserver.com/docs/) · [systemd](https://systemd.io/) · [AWS EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) · [Google Compute Engine](https://cloud.google.com/compute/docs/overview) · [Render](https://render.com/docs) · [Bash](https://www.gnu.org/software/bash/manual/) · [CI/CD](https://en.wikipedia.org/wiki/CI/CD) · [Microsoft Azure](https://learn.microsoft.com/azure/) · [GitHub Actions](https://docs.github.com/actions)

---

<h2 id="achievements">achievements & honors</h2>

- Google BigCode: Ranked in the top 1,500 using Java (2026)
- HirePro HackVega 2.0 (MyCareernet): Round 3 Finalist (2026)
- Adobe Education Summit, Noida: Top 300 of 19,000+ applicants (2026)
- Selected for Sarvam Startup Program; received $1,000 Microsoft Azure credits (2026)
- Advanced to RideHack JIIT Round 2 for funding (2026)
