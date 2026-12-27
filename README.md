# CopyLens AI — AI-Powered Marketing Micro-SaaS & Lead-Magnet Studio

**CopyLens AI** is a production-grade, 100% client-side **Landing Page & Ad-Copy Conversion Grader**, **Campaign UTM Builder**, and **Lead-Capture Webhook Simulator** engineered with Next.js 15 (Static Export), React 19, strict TypeScript, and Tailwind CSS.

Designed as an interactive MarTech micro-SaaS & top-of-funnel lead magnet, CopyLens AI demonstrates how growth engineering teams combine conversion copywriting heuristics, real-time streaming UX, GA4 campaign standardization, and CRM webhook automation—without requiring a backend server.

---

## Core Product Capabilities

### 1. Landing Page & Ad-Copy Conversion Grader
- **1-Click Realistic Presets**: Benchmark instantly across 3 real-world scenarios (*SaaS Hero*, *Meta Paid Ad*, *E-Commerce Product*) or paste custom copy.
- **Live Token-by-Token Streaming Audit**: Streams executive diagnostic commentary with an animated cursor and a **0–100 Conversion Score** radial gauge.
- **Real Flesch-Kincaid Readability Math**: Computes syllable counts, Flesch Reading Ease, Flesch-Kincaid Grade Level, word count, and average word length in pure TypeScript.
- **5-Axis Conversion Breakdown**: Scores *Clarity & Specificity*, *Benefit-Focus*, *CTA Strength*, *Readability*, and *Urgency & Momentum* with specific rationale and actionable fixes.
- **3 Rewritten High-Converting Variants + Word-Level Diff**: Generates *Benefit-Led*, *Curiosity/Hook*, and *Social-Proof* rewrites with toggleable LCS word-level diff highlights, 1-click Copy, and "Test in Editor" iteration.
- **Optional Client-Side BYOK (OpenAI / Gemini)**: Runs deterministically offline out of the box, with an optional Settings modal to supply a browser-local OpenAI or Gemini API key for live LLM critiques.

### 2. Campaign UTM Link Builder & QR/Shortlink Studio
- Standardized GA4 UTM builder (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`) with automatic lowercase `snake_case` normalization and validation warnings.
- 1-click presets (*Meta Paid Social*, *Google Search CPC*, *Weekly Newsletter*).
- Branded shortlink preview (`clns.ai/...`), offline deterministic SVG QR code generator, 1-click copy, and `localStorage`-persisted Saved UTM Library.

### 3. Demo Auth, Workspace Switcher & Side-by-Side Audit History
- Switch between pre-built demo workspaces (*Acme Growth Lab*, *Northstar Performance*, *LaunchCraft Studio*) or create a custom workspace persisted in `localStorage`.
- Save, reload, delete, or compare any two past copy audits side-by-side.

### 4. Lead-Capture Webhook Simulator (HubSpot / Zapier)
- Clicking **"Email Me Full Report"** opens a validated lead-capture modal.
- Submitting renders a realistic **HTTP 200 OK** HubSpot Forms v3 or Zapier Catch Hook JSON payload directly in the UI with 1-click JSON copy so technical and marketing reviewers can inspect the full CRM integration contract.

---

## Tech Stack & Architecture

- **Framework**: Next.js 15 (App Router, `output: 'export'` static build)
- **UI**: React 19, Tailwind CSS v3, Lucide Icons
- **Language**: TypeScript (`strict: true`, zero `any`)
- **Testing**: Vitest, React Testing Library, `jsdom`, `@testing-library/jest-dom`
- **CI/CD**: GitHub Actions workflow (`.github/workflows/deploy.yml`) deploying `./out` to GitHub Pages with `NEXT_PUBLIC_BASE_PATH`

---

## Local Development & Verification

```bash
# Install dependencies
npm install

# Run unit & component tests
npm test

# Start local dev server
npm run dev

# Build static export for GitHub Pages (outputs to ./out)
npm run build
```

## GitHub Pages Deployment

The included `.github/workflows/deploy.yml` workflow automatically:
1. Installs dependencies via `npm ci`
2. Executes `npm test` (Vitest)
3. Builds the static bundle with `NEXT_PUBLIC_BASE_PATH="/${{ github.event.repository.name }}"`
4. Publishes `./out` to GitHub Pages.
