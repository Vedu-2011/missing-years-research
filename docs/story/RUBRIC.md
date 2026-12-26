# RUBRIC.md — InnovArt 2027 live rubric, scored line by line (G3 / RUBRIC FIT rule, row 3.17)

Read Dec 22 2026, about 2:05 PM PT, by job ia1 140. Next re-read: Fri Jan 1 (the day before the freeze).

## Where this copy came from (be honest about it)
- **Devpost (innovart2027.devpost.com) could NOT be read.** curl gets HTTP 403 and the browser gets a Cloudflare "Just a moment" check. I waited and retried once, then stopped. I did not try to get around it. Same wall as ws6 on Dec 19.
- **Read instead: the organizers' own site**, the page the Devpost page links to as "Hackathon Overview": https://innovart-hack.com/2027 (also as plain text at https://innovart-hack.com/2027.md, front-matter date 2026-10-25) and https://innovart-hack.com/call-for-participation. Both returned 200 and were read in full.
- **What this changes vs docs/RULES.md (read on Devpost Dec 17):** the judging criteria are the same four, now with the organizers' full question under each. Prize list now includes **Excellence in Art Advocacy and Curation** (RULES.md did not list it) and **Excellence in Research**. The judges line says **"TBA" + InnovArt Advisory Board** on this page; the Dec 17 Devpost read listed Olutayo Oyewusi and Jerry Xu. I treat the Devpost list as the more specific one and the organizers' page as proof it can still change.
- **Still for Vedhanth (2 minutes, normal browser):** open https://innovart2027.devpost.com/ and https://innovart2027.devpost.com/rules once. Check three things: (1) is there any Devpost-only requirement (a video field, a "Built with" minimum, an eligibility age) that the organizers' page does not mention; (2) the judges list; (3) the Google Form link in the Discord. Paste anything different into this file.

## The live text, and where Missing Years stands
Score: **2** = fits and shown. **1** = fits but the write-up/talk does not yet say so plainly, or the proof is thin. **0** = poor fit. Source for every quoted line: innovart-hack.com/2027 or /call-for-participation.

### A. Is it an InnovArt project? ("confirm its relevance to InnovArt")
| Live line (quoted) | Score | Where Missing Years meets it | Smallest fix |
|---|---|---|---|
| "for anyone who creates, views, analyzes, or performs the arts" | 2 | It is about people who **view and analyze** art: every artwork has a life story and the story has missing pages. | Say "views and analyzes" in the first lines of the write-up and the first minute of the talk (done in DEVPOST.md, Dec 22). |
| Disciplines: "fine arts (visual and plastic arts)" | 2 | Paintings, sculpture, decorative art at 6 museums. | none |
| Topic: "Addressing authenticity, ownership and copyright of art assets" | 2 | Ownership history is exactly this. | Name this topic word for word near the top of the write-up (done) and in the talk's first minute (job below). |
| Topic: "Exhibiting, sharing, disseminating, discovering and curating artwork" | 2 | Explore, Ask the museum, the packet PDFs, the Chrome lens on the museum's own page. | name it in the write-up (done) |
| Topic: "Preserving, revitalizing and restoring artwork and art techniques" | 1 | Preserves the record of an artwork's history, not the object. | no claim needed |
| Topic: "Promoting and expanding art awareness" / "Explaining and narrating artistic expressions" | 1 | The strip + the museum's own sentence narrates a work's life. | no claim needed |
| Solution forms: "websites/services… data analysis, data visualization… machine learning/AI" | 2 | Site + Chrome extension + AI reader + visual strips. | none |
| "Entry is free… all ages and all artistic/technical skills" | 2 | n/a | none |
| Relevance risk, said plainly: it is about **records of art**, not about making art. A judge from music or performance could ask "where is the art?" | 1 | The artworks are on every page (images from CC0 open data at CMA/AIC/NGA). | Lead the talk with a real artwork and say once "this is about viewing and analyzing art" (JUDGES.md change 2). Talk job below. |

### B. The three required steps ("ALL 3 … deadlines are firm. No extensions")
| Live line | Score | State | Fix / who |
|---|---|---|---|
| Work any time until 12pm Jan 2 EST (= 9:00 AM PT) | 2 | Our freeze is 8:00 AM PT Jan 2. | none |
| Submit to Devpost by 12pm Jan 2 EST | 1 | DEVPOST.md + FORM.md drafted, numbers filled from data, 12 gallery cards made. **Not submitted. Video on Devpost is the OLD v2 (2:04, YouTube d-SUCvncfHE); v3 exists as a file but is not uploaded.** | Vedhanth: upload v3, paste the new link into DEVPOST.md + FORM.md, submit. |
| Register the presentation on the Google Form by the same time | 0 → pending | The form link is **only in the InnovArt 2027 Discord channel**; no builder can open it. Abstract (about 150 words) is ready in FORM.filled.md. | Vedhanth: open the form from Discord, paste from FORM.filled.md. Do it before Jan 1; the form is the one thing that can get the talk cancelled. |
| Form field "Publicly accessible link… must provide evidence of your project's actual outcome — not only a description or proposal" | 2 | https://github.com/Vedu-2011/missing-years-research = public (checked 200 logged out, Dec 22) and its README top line links the live app. Live app https://missing-years.vercel.app = 200 on /, /try, /explore, /lens, /data, /method, /questions, /experts, a work page. | Put the **live app** in the form if there is only one box? Either opens. Recommendation: repo link (has code + data + live link in its first lines). Re-test both in a private window on Jan 1. |
| "we will not schedule your presentation if we cannot access or verify your actual work" | 2 | Both links open logged out. | Re-test Jan 1 and Jan 2 morning. |
| Presentation Jan 3, tentative 10am EST (= 7 AM PT), schedule announced early morning Jan 3 | 1 | Talks written (TALK-7min / 6:30 / 5min) + rehearsal notes. | Vedhanth: be on Zoom by 6:45 AM PT; check Discord for the order. |
| "10 minutes in total … including approx. 3 minutes for QAs" | 2 | The 7-minute version (TALK-7min.filled.md, 150 words a minute) leaves 3 for questions. QA.md has 25 hard questions. | Use the 7:00 talk, not the 10-minute one. |

### C. Judging criteria (the four lines, each sub-question answered)
| Criterion + live sub-questions | Score | Evidence a judge can open | Honest weak spot | Fix |
|---|---|---|---|---|
| **Impact.** "How much impact (quality and quantity)… big problem or a small problem? Will it inspire or help many or a few?" | 1 | Big problem (Nazi-era provenance; HEAR Act's 6-year clock needs findable records). Scale: 72,352 works, 6 museums, open data + codebook (/data), questions page, packet PDFs. Action: Ask the museum drafts a real email. Experts gave advice by email (one gave written quote permission). | No museum or family has used it yet. 90% "can't tell" at Cleveland shows most records are too vague. The main finding is "records are vague", which is honest but not a headline that moves people. | Lead Impact with who is helped and the exact next step they take (the email). Show the expert line with Drucker's permitted quote (done in DEVPOST/FEEDBACK; app page job below). Do not claim museums use it. |
| **Creativity and innovation.** "How original… new idea, combine existing ideas in a creative way, or significantly improve an existing solution?" | 2 | "AI reads, code decides": every AI event must quote a sentence found word for word in the museum text or it is dropped. A 13-year strip for every work. Gap-between-owners vs no-owner-all-years split. A lens that works on the museum's own page. | Prior work exists (2023 AIC structured dataset; SCU's ERR chatbot). Credited in Devpost "Credits and prior work". | none; keep the credit paragraph. |
| **Execution.** "How successfully is the idea developed into a functional, demonstrable, or well-supported outcome?" | 2 | Live, no login. Typecheck, 182 tests, build, 106 browser tests incl. accessibility (ia1 130 handoff). 60-work answer key with its weak spots stated. Source-sentence test on every event. Chrome extension. | The answer key is AI + written rules, not a human expert (stated in every file). Princeton and Minneapolis AI labels not on the site yet (stated). `/compare` and `/packet` exist on `next` but production (main) still 404s on them: **do not link them until main is merged.** | Planner: merge `next` to main on Vedhanth's "merge" before Jan 1 so the live app matches the talk; then rerun fill-talk. |
| **Presentation.** "How clearly and effectively did the participant… explain the problem, the importance of the project, the proposed solution, and the project's results?" | 1 | 7-min talk with problem → solution → results slides; 12 designed cards; produced video; Devpost judge's map. | The video on Devpost today is v2, not the improved v3. Voice is the macOS AI voice (DSH rule: ask before using an AI voice). The tagline had no result in it (fixed, Dec 22). Talk is untried live. | Vedhanth: watch v3, decide voice, upload. Rehearse the 7:00 talk 3 times out loud (REHEARSAL.md). |

### D. Awards the page lists (what to aim at)
| Award | Fit | Why |
|---|---|---|
| Excellence in **Art Advocacy and Curation** | 2 | Helps museums and curators see where their own records say least; "Ask the museum", packet, lens. (New on the live page; the old RULES.md did not list it.) Named in DEVPOST "Prizes I am aiming at". |
| Excellence in **Social Impact** | 2 | Families and researchers get a way to ask. |
| Excellence in **Research** | 2 | Open dataset, codebook, 6-museum random samples with ranges, answer key, method paper, open questions. |
| Excellence in Creativity | 1 | Fine, not the strongest pitch. |
| Excellence in Entrepreneurship | 0 | No business plan, and I should not invent one. Not aimed at. |
| Excellence in Team Work | n/a | Solo. |
| Emerging Talent / Key Contributor | 1 | Vedhanth's call; do not claim an age. |
| Grand Prix / 2nd / 3rd / Honorable Mention | 1–2 | Depends on the room. |
| Book chapter ("selected participants will be invited to extend their project summaries") | 2 | docs/chapter/CHAPTER.md + .pdf already exist (4-page paper too). |

## What changed in the write-up because of this read (Dec 22)
1. DEVPOST.md: new first line that names the InnovArt topics word for word (row 3.12).
2. DEVPOST.md: tagline now says a result with a number in 14 words (gate P1).
3. DEVPOST.md: removed the stale "/try goes live with the next production deploy" note (it returns 200 now).
4. DEVPOST.md + docs/FEEDBACK.md + docs/story/FEEDBACK.md: expert advice added (named only with written permission, otherwise by role).
5. SOURCES.md and PLAN.md name nobody who has not given permission.
