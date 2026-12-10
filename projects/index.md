---
layout: default
title: Projects
permalink: /projects/
---

# projects & engineering

Cloud engineer with hands‑on experience deploying GoLab on AWS EC2 and TheWittySwan Terminal on GCP Compute Engine. Skilled in Linux, Bash, Docker, networking, virtualization basics, and CI/CD deployments.

[featured systems](#featured-systems) · [work experience](#work-experience) · [technical skills](#technical-skills) · [achievements](#achievements)

---

<h2 id="featured-systems">featured systems</h2>

### [GoLab - Sandboxed Go Code Execution Playground](https://golab.golangforall.in)

Browser‑to‑container code execution playground for GolangForAll. Isolated compilation and execution in separate Docker containers with no network, non‑root users, resource limits, and cached builds.

- Launched GoLab for 90+ users in GolangForAll’s 80+ member community: Next.js/Monaco frontend, Go runner on AWS EC2.
- Isolated compilation and execution in separate Docker containers with no network, non‑root users and resource limits.
- Used read‑only container root filesystems and cached compiler builds; mounted the runtime workspace read‑only.
- Created GolangForAll’s Docusaurus platform for 200+ users with Go APIs, Neon PostgreSQL and Cloudinary.
- **impact:** Created a live, publicly accessible sandboxed Go execution environment engineered for hostile workloads.
- **built with:** Next.js · Monaco · Go · Docker · AWS EC2 · Docusaurus · PostgreSQL · Cloudinary

---

### [TheWittySwan Terminal](https://thewittyswan.space)

Deployed a Jekyll/Decap CMS portfolio on Vercel and a Go/xterm.js terminal on a GCP VM for 400+ users, using public JSON feeds so the site remains independent of the terminal.

- Automated GCP VM deployments after successful main‑branch CI using GitHub Actions and health checks, replacing manual SSH and Bash script execution; configured Caddy HTTPS and systemd.
- Applied cybersecurity controls to network tools with an allowlisted dispatcher and private‑address blocking; verified per‑IP rate limiting.
- Automated résumé‑to‑portfolio updates via GitHub Actions, Groq/Gemini after résumé changes; tested a Vaani AI voice assistant.
- **impact:** Built a self‑hosted terminal with secure networking and automated cloud deployments, serving 400+ users.
- **built with:** Go · xterm.js · Jekyll · Python · GitHub Actions · GCP Compute Engine · Caddy · Vercel

---

### [VartaLang - Language Exchange and LMS](https://vartalang.in)

Language exchange and learning platform featuring real‑time chat, reciprocal multilingual matching across 33 languages, LMS with Razorpay payment processing, and Sarvam AI Indic translation & TTS integrations.

- Engineered VartaLang microservices with Node.js/Express, MongoDB and Socket.IO for reciprocal matching and real‑time chat; deployed at api.vartalang.in with GitHub Actions checks. Reached 70+ sign‑ups and 500+ visitors.
- Launched learn.vartalang.in with freemium courses in 33 languages, instructor onboarding, sales reports and live Razorpay; implemented SSO between VartaLang and the LMS, with shared MongoDB user accounts and LMS data in Neon PostgreSQL.
- Integrated Sarvam Translate and Bulbul TTS plus Google Cloud translation APIs for multilingual chat; added read receipts, blocking, reporting and per‑user soft deletion.
- Automated 7‑day job‑listing expiry with node‑cron and public expiry checks; retained listings for manual paid extensions in the admin panel before MongoDB TTL cleanup.
- Selected for the Sarvam Startup Program; advanced to RideHack JIIT Round 2 for funding.
- **impact:** Combined language exchange, real‑time messaging, reciprocal matching, and LMS course monetization into a production platform.
- **built with:** Next.js · Node.js · Express.js · Socket.IO · MongoDB · PostgreSQL · Neon PostgreSQL · JWT · Sarvam AI · Razorpay · Vercel · Render · GitHub Actions · Node-cron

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

- **Languages:** Python · Java · SQL · JavaScript · Go
- **Backend & APIs:** Node.js · Express.js · FastAPI · Flask · REST APIs · WebSocket · CRON Jobs · Microservices
- **Databases:** MongoDB · PostgreSQL · Turso · Neon PostgreSQL
- **Authentication & Security:** JWT · OAuth 2.0 · Clerk · Firebase · HMAC-SHA256 · RBAC
- **AI & Integrations:** Gemini API · Groq Llama API · RapidFuzz · Cloudinary · Sarvam AI · Bulbul TTS
- **CS Fundamentals:** Computer Networks · Object Oriented Programming · Operating Systems
- **DevOps & Cloud:** Docker · Git · Linux · Caddy · systemd · AWS EC2 · GCP Compute Engine · Render · Bash Scripting · CI/CD · Azure · GitHub Actions

---

<h2 id="achievements">achievements & honors</h2>

- Google BigCode: Ranked in the top 1,500 using Java (2026)
- HirePro HackVega 2.0 (MyCareernet): Round 3 Finalist (2026)
- Adobe Education Summit, Noida: Top 300 of 19,000+ applicants (2026)
- Selected for Sarvam Startup Program; received $1,000 Microsoft Azure credits (2026)
- Advanced to RideHack JIIT Round 2 for funding (2026)
