# InnovArt (Missing Years) — rules for every builder job (read first)
1. New project only. Do not copy code from other hackathon repos (InnovArt originality rule). Copying the _kit docs is fine.
2. Data: only the museums' official open data/APIs (AIC, CMA, NGA). Respect API rate limits, cache everything, no web scraping.
3. AI only extracts events and quotes the exact source sentence. Code builds timelines and labels. Every AI event must have a
   sentence that is found verbatim in the provenance text, or it is dropped. Vague → "Can't tell".
4. Never say "looted" or "stolen" about a work unless the museum's own text says so; quote it. Gap = "no record of who owned it
   for these years". Every page says a gap is not proof of wrongdoing.
5. Every number on screen is computed from data at build time with source + date. No typed statistics. Cited facts need an opened link.
6. No private people's data beyond what the museum published. "Ask the museum" uses only the museum's published contact.
7. Credit sources + libraries in README; name Claude Code and any Claude API model under "Built with". Credit the 2023 AIC
   structured-provenance dataset as prior work.
8. CLAUDE.md rules: no gray hairline borders, plain human wording, 375px first, "I" not "we", no pkill/killall/pattern kills,
   planner merges tested work to main (Vedhanth standing OK, Dec 17 7:03 PM); builders never merge or deploy production themselves.
9. Paid API: CAP per job header; cache so reruns cost $0; disableAllHooks on nested `claude -p` calls.
10. Handoff in ~/Hackathons/_coord/handoffs/ before the last message, honest PASS / FAIL / NOT RUN.

- Commit messages: no Co-Authored-By or Claude-Session trailers (Vedhanth, Dec 21).
- Follow the temporary Codex rule in ~/Hackathons/CLAUDE.md (line ~175). (Codex is nearly out until Sun Dec 27: one Codex review per project, right before its final merge; a fresh Claude subagent reviewer for every other push.)
