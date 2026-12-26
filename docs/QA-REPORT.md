# QA REPORT — Missing Years (ia7, Dec 18 2026)
Live site: https://missing-years.vercel.app · Branch ia7-qa · Scripts: e2e/qa/ (check_numbers.py, check_links.py, matrix.spec.ts). QA lane changed no app code.
Local (localhost) runs were NOT possible: machine load ~60–550 made `next build`/museum pages time out. Everything below is the LIVE site.

## 1. Number consistency (single source: _data/innovart/reader/out/stats.json + public/data/manifest.json)
| Check | Result |
|---|---|
| 40 of 43 targeted checks (home total, /data totals, each museum's works-in-scope, random-sample n + population, every label count + %, gap rows add up, per-museum sums) | PASS |
| manifest.works_checked (3,476) = stats.ai_checked_total (7,186) | **FAIL** |
| /data "3,476 with a checked label" = stats.ai_checked_total | **FAIL** (same cause) |
| per-museum AI-checked sum (3,476) = stats.ai_checked_total | **FAIL** (same cause) |
The three FAILs are one finding: stats.json says 7,186, everything else (manifest, /data, six museum rows) says 3,476. The site is consistent with itself; the stats.json field is the odd one out (maybe counts the 4,060 targeted-run works). Planner to decide. Reported on BOARD.
Free-number scan (every number on 9 pages, paper.pdf, 4 story docs): ~200 numbers not found directly in stats/manifest. Triaged by hand: nearly all are catalogue ids and dates (1482/1485, 1941.63, R 4112), method-table columns (35,856 / 25,151 / 82,085 = raw record counts per museum, not in stats.json), per-museum "others held" (2,636, 3,507 = in-scope minus made-1500–1945), and the byte sizes on /data. Not individually traced to a source (listed in e2e/qa/out/numbers-live.json, not committed): **93.3 %** (home, rijks, puam, mia: the National Gallery comparison), **54,708 / 63,006 / 68,876** (home, /data), **4.3 / 4.5 / 6.6 / 7.5 %** (CMA list comparison in story docs and /museum/cma). These do not appear in stats.json — please confirm their source. Result: PARTIAL (not proven, not disproven).

## 2. Links (live, 1 request/second per host)
Live site crawl (BFS from /, every internal link, 25 sample /work pages): **49 internal pages, 0 bad (all HTTP 200). PASS.**
External links on those pages: 26 checked, 15 OK, 11 not OK: 7 errproject.org (ERR Project owner pages) + 1 errproject.org/jeudepaume/ = status 0 (no connection / timeout from this machine — **unconfirmed, re-test from a browser**); nga.gov/contact-us 403 and artmuseum.princeton.edu 403 (bot walls); new.artsmia.org 429 (rate-limit).
All 3,476 museum links on verified works (data/live/verified.json), per museum:
| Museum | HTTP 200 | Not 200 |
|---|---|---|
| Cleveland (858) | 858 | 0 — PASS |
| Mia (309) | 309 | 0 — PASS |
| AIC (558) | 550 | 8 redirect (302) — PASS (redirect, not broken) |
| Rijks (300) | 0 | 300 × 404 — **checker artifact, not a dead link**: my crawler's user-agent gets 404; the same URL with a browser user-agent redirects to a working object page (spot-checked SK-A-3843 → 200). Re-check with a browser UA. |
| NGA (498) | 0 | 373 × 403, 125 × 404 — **unconfirmed**: nga.gov blocks automated requests (spot-check /artworks/4697 = 403 even with a browser UA). |
| Princeton (953) | 0 | 441 × 403, 512 × 404 — **unconfirmed**: same bot wall; the 404s may be real dead ids or the block (a spot-check of 10487 gave 403). |
So: 1,717 of 3,476 confirmed good, 0 confirmed dead, 1,759 **could not be confirmed** by a script (Rijks, NGA, Princeton). Not proven "all verified links work" — do a hand click-through of ~10 each for NGA and Princeton before the Zoom. Raw: e2e/qa/out/links-live.json (not committed; folder is gitignored).
Local-site link check: NOT RUN (machine overloaded).

## 3. Browsers (live): chromium + webkit + firefox × 375 / 768 / 1280 / 1440
Total 240 cases: **168 passed, 6 failed, 66 skipped** (skips = the /try text tests only run at 375 and 1440, on purpose).
| Check | Result |
|---|---|
| 9 pages (/, /method, /data, /questions, /about, /try, /museum/aic, /puam, /mia): HTTP 200, one h1, no console errors, no sideways scroll, "A gap is not proof of wrongdoing" visible, all 12 browser/width combos | PASS |
| /try example buttons each give a result | PASS |
| /try texts: empty, whitespace, plain, seizure wording, 5,001 characters (counter reads "of 5,000"), Cyrillic, Chinese/Japanese + Arabic, HTML/script injection (no script ran, nothing printed raw), full-width/emoji/ligatures | PASS (3 browsers × 2 widths) |
| /try text: 300-character unbroken run "xxxx…" plus year list ("noise") | **FAIL ×6**: page scrolls sideways by ~2,300 px. Real bug: echoed text needs word-breaking. On BOARD under "InnovArt QA". |
Not tested: 768/1280 widths for the /try texts; touch/mobile device emulation; screen readers.

## Rerun on origin/next 5df9cd7 (local, port 3061, IA_DATA=live) — 2026-12-19
| Check | Result |
|---|---|
| vitest (10 files) | 96/96 PASS |
| Numbers: 43 targeted checks (home, /data, six museum pages, manifest, stats) | 43/43 PASS (earlier 3 FAILs on checked-work count are fixed) |
| Free-number scan | still lists some untraced numbers (mostly museum-page catalogue ids/dates); not individually triaged this run |
| Links, local site, internal only | 53 pages, 0 bad PASS. External + museum links NOT RUN (job was local only) |
| Browser matrix 3 engines x 4 widths | 174 passed, 66 skipped (by design), 0 failed (the /try 300-char "noise" FAIL is fixed) |
| e2e/site.spec + live.spec (phone-375, desktop-1440) | 66/66 PASS |
Note: a build without IA_DATA=live serves SAMPLE data and fails the numbers checks; always build with IA_DATA=live.

## Live rerun — 2026-12-23 (ia7, branch ia7-qa2, https://missing-years.vercel.app, logged out)
Scripts (each about a minute): `e2e/qa/sweep.mjs`, `flows.mjs`, `check_links_once.py`, `check_live_numbers.py`.

### Findings
| # | Size | Page and how to see it | Cause / fix file | State |
|---|---|---|---|---|
| 1 | **Blocker** (small fix) | Home: "Look up a work" always says "Search is not working right now". `/api/search?q=rembrandt` answers 404. | The server read `IA_DATA` on each request and did not have it, so it used sample mode. `next.config.ts` | Fixed on ia7-qa2, needs a deploy |
| 2 | **Blocker** (same cause) | Work pages that are not built ahead: 18 of 18 random ones gave 404, all six museums (and 6 of 6 more in the sweep). 54,313 of 72,352 works are in this group. Example: `/work/aic/249072` | same | Fixed on ia7-qa2, needs a deploy |
| 3 | **Blocker** (same cause) | `/packet`: all 18 work packet links gave 404. The six museum packets work. | same | Fixed on ia7-qa2, needs a deploy |
| 4 | S (same cause) | `/work/aic/does-not-exist` showed "SAMPLE DATA. Every work… is made up", and one axe issue (`region`, moderate) from that banner. | same | Fixed on ia7-qa2, needs a deploy |
| 5 | M | Museum pages are very long: `/museum/nga` is 12.5 MB of HTML (0.6 MB sent) and 67,242 elements; aic 25,789; cma 16,804; puam 12,646. Slow-phone test: text at 1.2 s, fully loaded at 6.7 s (nga) and 4.1 s (aic). | `components/live/LiveMuseum.tsx`: show the first 50 or so of each list, then link to search | Open |
| 6 | S | Home: "1 more **were** marked by the AI but **have** no such sentence; **they are** listed". Should be singular when the count is 1. | `components/live/LiveHome.tsx` (redesign fence) | Open, for ui11 |
| 7 | S | Menu links are under 24 px tall at 375, and the menu takes three rows. | nav (redesign fence) | Open, for ui11 |
| 8 | S | `/explore` at 1440 moves a little while loading (layout shift 0.091; under the usual 0.1 limit). | `app/explore/page.tsx` | Open |

### What was checked
| Check | Result |
|---|---|
| 57 pages at 375 and 1440: status, one h1, console, sideways scroll, cut-off text, broken images | PASS except findings 1, 2 and 4 |
| axe, all levels, same 114 views (closed lists on the four biggest museum pages were cut to 3 rows first) | 0 issues except finding 4 |
| 229 number checks against `data/live/stats.json` and recounts from the data files | PASS. Other numbers were read by eye, not each proven |
| 218 links, once each | 18 packet links broken (finding 3), plus the 6 unchecked works (finding 2). `nga.gov/contact-us` and `artmuseum.princeton.edu` answer 403 to scripts: open them by hand once. Everything else works, including the 5 errproject.org links (the script reports a certificate error for them on this Mac; curl opens them) |
| Try, Explore, Compare, Ask the museum (all six museums, up to the email link, nothing sent), keyboard on 8 pages, both widths | PASS |
| Search, both widths | FAIL on live, PASS on the fixed build |

### Fixed build (local, port 3061, server started WITHOUT `IA_DATA`, as on live)
The old build gave the same 404s this way. With the fix: the full sweep (57 pages, both widths) has 0 problems, search PASS, 24/24 packet links, 300/300 random works, live e2e 106/106, vitest 185/185, typecheck PASS, lint 0 errors in app code (9 old ones in docs/chapter/tools), build PASS. Sample mode (no `IA_DATA`, dev server) still works: site e2e 66/66.
Not tested: the fix on Vercel itself. After the deploy, open `/api/search?q=rembrandt`, `/work/aic/249072` and `/packet/work/cma/149041`; all three must load.
