# Google Form draft — InnovArt 2027 presentation registration

Due with Devpost: **Sat Jan 2 2027, 9:00 AM PT** (12 PM ET). Form link is in the InnovArt Discord.
Numbers are double-brace placeholders — paste from **FORM.filled.md** after running `node docs/story/scripts/fill-talk.mjs`.

| Field | What to put |
|---|---|
| Presenter name + contact | Vedhanth fills this in himself (not stored in the repo). |
| Country / time zone | United States · Pacific Time (talk is Sun Jan 3; 10 AM ET = 7 AM PT). |
| Project title | Missing Years |
| Abstract | The paragraph below. |
| Public link | https://github.com/Vedu-2011/missing-years-research |
| Demo video | https://youtu.be/d-SUCvncfHE (2:04, unlisted on YouTube) |

**The organizers won't schedule a talk they can't open.** The public code repo (above) opens logged out.
Test the link in a private browser window before sending.

## Abstract (one paragraph, ~150 words)

Museums publish who owned each artwork and when, but these ownership histories are long paragraphs that are hard to
check. Missing Years gathers the published records of {{works_in_scope}} European works at {{museum_count}} museums (Chicago, Cleveland, the National Gallery, the Rijksmuseum, Princeton and Minneapolis), and lays out 1933–1945 year by year. An AI (Claude),
which has read {{ai_checked_total}} of them so far, lists each owner and must quote the museum's exact sentence; plain code, not the AI, builds the timeline and labels
each work: fully documented, has a gap, mentions seizure or forced sale, or can't tell. A second, rule-based reader
checks the AI, and a {{key_n}}-work answer key found {{key_gap_agree}} of {{key_gap_said}} gap calls right. The main finding is honest: most
records are too vague to place in years ({{cma_cant_tell_pct}}% "can't tell" in a random Cleveland sample), and Cleveland's own Nazi-era
flag shows no detectable difference in gaps ({{cma_flag_pct}}% vs {{unflag_pct}}%). A gap is not proof of wrongdoing; it shows where museums could add detail, so
families and researchers have fewer places left to look.
