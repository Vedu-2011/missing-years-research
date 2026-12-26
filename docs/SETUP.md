# SETUP — InnovArt 2027 (Missing Years)
Wins over the "Three lanes" section in ~/Hackathons/CLAUDE.md.

## Lanes (Claude Code only — no Codex)
- ia1 — LEAD. Home folder ~/Hackathons/InnovArt. Site, contracts (lib/schema), shared files (package.json, lockfile,
  app/layout.tsx, tailwind/globals.css, tsconfig). Port **3060**.
- ia2 — museum data. Works only in ~/Hackathons/_data/innovart/data/ (outside the repo). No dev server.
- ia3 — provenance reader + validator. Works only in ~/Hackathons/_data/innovart/reader/. No dev server.
- ia2/ia3 output must match the zod contracts in lib/schema/. The lead copies finished data into data/live/.

## Ports
- ia1: 3060
- ia2: 3061 (not used)
- ia3: 3062 (not used)

## Agent team
- Off.

## Stack
- Next.js (App Router, TypeScript) + Tailwind v4, zod, vitest, Playwright + @axe-core/playwright. No database: data is
  static JSON in data/sample (made up, marked SAMPLE) or data/live (real museum data). Switch with env IA_DATA=sample|live
  (default sample until live data lands).
- Vercel preview from `next` only.

## Plugins / skills / MCPs for this folder
- Turn ON: (none extra)
- Turn OFF: (none)

## Special rules
- prompts/ia-rules.md (originality, open data only, AI quotes exact sentences, never say "looted"/"stolen" unless the
  museum does, gap is not proof, every number computed from data).
- Repo private until Vedhanth says "public".

## Merge gate
typecheck → vitest → next build → Playwright + axe at 375 + 1440 on port 3060 → fresh-subagent review
(no Codex for this event) → MAIN LOCK → merge (only on "merge") → push → check Vercel → release lock.
