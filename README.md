# Krypton AI

**Bridging the gap between student capabilities and industry expectations.**

---

## Problem Statement

Engineering students preparing for internships and entry-level technical roles struggle to translate coursework and self-reported resume keywords into verified, role-specific readiness. Most existing career tools treat hardware and software disciplines identically, conflate simple keyword mentions with hands-on proficiency, or hide opaque scores behind generic templates without offering a structured path to close skill gaps.

## Solution Overview

**Krypton AI** is a full-stack Next.js AI-Powered Career Intelligence & Internship Preparation Platform designed specifically for undergraduate and pre-final-year engineering students across both **Hardware Engineering** and **Software Engineering** tracks. It connects server-side resume extraction, evidence-calibrated skill taxonomy, weighted career recommendations, adaptive 60-day learning roadmaps, interactive assessments, evidence-grounded ATS resume optimization, and 6-dimension internship readiness evaluation into one unified platform—with transparent scoring rubrics and deterministic offline fallbacks when AI credentials are absent or rate-limited.

---

## Core Features

1. **Unified Student Dashboard (`/`)**: Profile completion indicator, live `Hardware` / `Software` / `Both` switcher, overall readiness chart, 4-tier skill distribution, recommended pathways, priority skill gaps, 60-day roadmap progress, and milestone checklist.
2. **Student Profile & Preferences (`/profile`)**: Edit academic details, portfolio/GitHub/LinkedIn URLs, engineering projects, skills, and target engineering domains with clearly labeled fictional demonstration defaults (`Aarav Kulkarni`).
3. **Resume Intelligence Engine (`/resume-intelligence`)**: Server-side PDF and DOCX extraction (≤ 4 MB via `unpdf` and `mammoth`), 4-tier proficiency calibration distinguishing demonstrated project proof from self-reported skills, inline edit review before profile sync, and transparent Job Description matching.
4. **Career Intelligence & Skill Gap Analysis (`/career-explorer`, `/career-explorer/[id]`, `/skill-gap-analysis`)**: Searchable catalog of 18 hardware and software occupational profiles, configurable weighted recommendations, side-by-side role comparison, and 4-tier gap diagnostics.
5. **Adaptive 60-Day Learning Roadmap (`/roadmap`)**: Fixed 6-stage, 60-day sequential learning plan (`Days 01–10` through `Days 56–60`) personalized to target skill gaps, daily study budget, free resources, deliverables, and quiz-triggered adaptive revisions.
6. **Learning Studio & Assessments (`/resources`, `/assessments`)**: Searchable library of curated free learning resources across 11 categories, contextual flashcards, multi-format quizzes (`single_choice`, `multiple_select`, `true_false`, `short_answer`), practical exercises, and persistent assessment history.
7. **ATS Evaluation & Resume Optimizer (`/resume-optimizer`)**: Heuristic ATS compatibility scoring (explicitly labeled as an estimate rather than an official employer ATS score), strictly evidence-grounded suggestions with anti-fabrication guardrails, original vs. tailored diffs, saved versions, printable view, and `.docx` export.
8. **Internship Readiness & Interview Prep (`/readiness`)**: 6-category readiness scoring that excludes unassessed modules (`"Not assessed"`) rather than penalizing them as `0%`, configurable weights, hardware- vs. software-specific improvement plans, written interview practice with rubric feedback, snapshot history, and printable report.
9. **Workspace Settings & Diagnostics (`/settings`)**: Study cadence slider (`4–40 hrs/week`), live server health diagnostics (`/api/health`), JSON workspace backup export, Demo Student restore, and Clean Blank Profile reset.

---

## Hardware and Software Career Support

Students can filter and switch across **Hardware Engineering**, **Software Engineering**, or **Both**:

- **Hardware Engineering (10 roles)**: Embedded Systems Engineer, Embedded Hardware Engineer, VLSI Design Engineer, VLSI Verification Engineer, Electronics Design Engineer, PCB Design Engineer, IoT Engineer, Hardware Testing and Validation Engineer, Semiconductor Engineer, Firmware Engineer.
- **Software Engineering (8 roles)**: Software Developer, Full-Stack Developer, AI/ML Engineer, Data Scientist, Data Analyst, Cloud Engineer, Cybersecurity Analyst, DevOps Engineer.

---

## Technology Stack

- **Framework**: Next.js 16.5.1 (App Router, React 19, TypeScript)
- **Styling & UI**: Tailwind CSS v4, custom shadcn/ui-pattern primitives, Lucide React, Recharts
- **AI Integration**: Google Gemini (`@google/genai`, `gemini-2.5-flash`) with server-side `18s` request timeouts and deterministic rubric/parser fallbacks
- **Document Processing**: Server-side PDF (`unpdf`) and DOCX (`mammoth`) text extraction + client/server `.docx` generation (`docx`)
- **Database Boundary**: Browser `localStorage` active client persistence (`StudentContext`) + optional Supabase configuration check (`src/services/db/supabase.ts`)
- **Hosting Target**: Vercel (Next.js App Router + Node.js Serverless API routes)

---

## System Architecture

```text
src/
├── app/
│   ├── api/
│   │   ├── health/route.ts                         # Runtime & integration status (Node.js)
│   │   ├── resume/analyze/route.ts                 # PDF/DOCX extraction (<= 4 MB) + AI/deterministic parse
│   │   ├── resume/match-jd/route.ts                # Weighted resume-to-JD matching
│   │   ├── resume/ats-evaluate/route.ts            # ATS heuristic & grounded suggestions
│   │   ├── roadmap/generate/route.ts               # 60-day schedule generation & Gemini enrichment
│   │   ├── learning/generate/route.ts              # Flashcards, quiz & challenge generation
│   │   ├── learning/evaluate-short-answer/route.ts # Short-answer rubric evaluator
│   │   └── readiness/evaluate-interview/route.ts   # Interview answer rubric evaluator
│   ├── [11 integrated App Router pages]
│   └── globals.css / layout.tsx
├── components/                                     # Modular feature workspaces, shell & UI components
├── context/StudentContext.tsx                      # Reactive client state & localStorage persistence
├── data/                                           # Demo student, 18 career profiles, free learning resources
├── lib/                                            # Pure TS engines (parser, matcher, ATS, roadmap, readiness)
├── services/
│   ├── ai/gemini.ts                                # Server-only Gemini wrapper w/ timeout & sanitization
│   ├── db/supabase.ts                              # Optional Supabase status boundary
│   └── documents/extractText.ts                    # PDF/DOCX server-side extraction & validation
└── types/index.ts                                  # Shared TypeScript interfaces
```

---

## Local Setup Instructions

```bash
# 1. Clone or open the repository directory
cd "Krypton AI"

# 2. Install dependencies
npm install

# 3. Copy the environment variable template
cp .env.example .env.local
```

---

## Environment Variable Setup

See [`.env.example`](./.env.example). **Never commit `.env.local` or real secrets.**

| Variable | Required | Scope | Purpose |
|---|---|---|---|
| `GEMINI_API_KEY` | Optional (Recommended) | **Server-only** | Enables live Gemini AI analysis, enrichment, and rubric feedback. Omitting it runs deterministic fallbacks cleanly. Never prefix with `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Public | Reserved for future remote Supabase database sync & auth. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Public | Reserved public anon key when remote Supabase persistence is enabled. |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | **Server-only** | Reserved server admin key for future Supabase backend integration. |
| `NEXT_PUBLIC_APP_URL` | Optional | Client/Server | Canonical public URL of your deployed site (e.g., `https://your-app.vercel.app`). |

---

## Development Commands

```bash
npm run dev      # Start Next.js development server at http://localhost:3000
npm run lint     # Run ESLint across the codebase
npx tsc --noEmit # Run TypeScript type checks
```

---

## Production Build Instructions

```bash
npm run lint
npx tsc --noEmit
npm run build    # Build optimized production bundle (.next/)
npm run start    # Start production Node.js server
```

---

## Deployment Information

- **Runtime Compatibility**: Built cleanly as a single Next.js App Router deployment targeting **Vercel**. There is no separate Python or FastAPI backend; all API routes declare `export const runtime = "nodejs";` and `export const maxDuration = 30;`, and [next.config.ts](./next.config.ts) marks `unpdf` and `mammoth` as `serverExternalPackages`.
- **File Upload Limit**: Resume uploads are validated on both client and server at **4 MB max** to stay safely below Vercel's 4.5 MB Serverless Function request payload limit.
- **Persistence Scope (Honest Status)**: Student workspace data currently persists locally per browser (`localStorage` via `StudentContext`) with JSON backup export/import-ready snapshots in `/settings`. Remote multi-user PostgreSQL tables and Supabase Authentication/RLS sync are **not** yet implemented; the `src/services/db/supabase.ts` boundary reports configuration readiness only.

## Deployed link
https://krypton-ai-gamma.vercel.app/
