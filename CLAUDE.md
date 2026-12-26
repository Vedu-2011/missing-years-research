# CLAUDE.md — InnovArt 2027 (Missing Years)

The rules in ~/Hackathons/CLAUDE.md apply here too. This file adds what's specific to this event.
**Read prompts/ia-rules.md first on every job.** Event rules: docs/RULES.md. Plan: docs/PLAN.md.

## The event
- Link: https://innovart2027.devpost.com — "flexible" hackathon, building any time before the deadline is allowed.
- Deadline: Devpost submission **Sat Jan 2 2027, 9:00 AM PT** (12 PM ET). Same deadline for the presentation
  Google Form (posted in the InnovArt Discord; needs a PUBLIC link to the repo or live app).
- Live Zoom presentation **Sun Jan 3 2027** (planned start 10 AM ET = 7 AM PT), 10 min incl. ~3 min Q&A.
- Judging: Impact · Creativity & innovation · Execution · Presentation.
- Originality: new project only, no code copied from other hackathon repos.

## The project — Missing Years
Museums publish who owned each artwork and when. Missing Years reads those ownership histories (AIC, CMA, NGA open
data) and shows which European works have years between 1933 and 1945 with no record of who owned them.
A gap is not proof of wrongdoing — every page says so.
- Architecture + folder ownership: docs/ARCHITECTURE.md. Lanes/ports/stack: docs/SETUP.md. Name check: docs/NAME.md.
- Repo: github.com/Vedu-2011/missing-years (PRIVATE, deploy source). Public copy (clean main only, Dec 22 2026): github.com/Vedu-2011/missing-years-research. Branches: main (only on "merge"), next.
- Vercel: PREVIEW deploys from `next` only. No production deploy without "merge".
