# Missing Years — the 5:00 talk (short version) · 150 words a minute
Pick this one when the schedule has slipped badly. Same numbers as TALK.md (filled by the fill script — read TALK-5min.filled.md, never this file).
It keeps the opener, the idea, how it works, a 30-second demo, the one honest finding, and the close. It drops Princeton's list and the background slide's detail.
Lines starting with ">" are stage directions, not spoken. Slides: skip 4 (why 1933) by saying one line over slide 3; slide 10 (lists) is one short paragraph; slides 5 and 6 can be one breath.
Never name or describe the researcher. Never say "looted" unless reading the museum's words.

## 0:00 — The opener **[Slide 1]**

This is the whole ownership history of a small sculpture in the Cleveland Museum of Art. It's called the *{{casket_title}}*.
Here is everything the museum says about who owned it:

**"{{casket_sentence}}"**

That's it. Nothing before 1941. My tool says: has a gap, {{casket_gap_first}} to {{casket_gap_last}}.

## 0:30 — Look closer **[Slide 2]**

That name, {{casket_name}}, also appears in a public database of the records the Nazis kept in Paris. Same person? I don't know. It's only a name match, and that database lists victims and dealers alike. So the site never says "this was taken". It says: a person should look closer. Of {{ai_checked_total}} works the AI has read, only {{look_n}} get that flag.

This is about viewing and analyzing art, the InnovArt topic called ownership of art. Every artwork has a life story, who owned it and when. Most museum records leave pages out, and this tool shows where. It's for researchers, museums, and families.

## 1:10 — The problem **[Slides 3 and 4]**

A painting by Ingres, also in Cleveland, says: "Seized by the Germans in 1941." Owner by owner, year by year. Most records don't read like that. From 1933 to 1945 the Nazi regime took art from families across Europe, and you can't ask for something you can't find.

Six museums publish these histories as open data. I picked {{works_in_scope}} European works made before 1946. A person has to read every one.

## 1:50 — What I built **[Slides 5 and 6]**

So I built Missing Years. AI reads: Claude pulls out who owned it and when, and must copy the exact sentence. Code decides: no word-for-word sentence, no event, and plain code picks one of four labels. Then a check. A second reader with no AI, only rules, agreed with the first on {{definite_agree}} of {{definite_n}} works, but agreeing isn't accuracy. So on my answer key of {{key_n}} works, {{key_gap_agree}} of {{key_gap_said}} gap calls were right. About 1 in 8 was wrong, so read my gap rates as upper bounds. The key was made by AI and rules, not a human expert. A human check is next.

## 2:45 — Live demo **[Slide 7]**

This is live, built with Claude Code. It reads any museum's ownership text.

> Paste the text, click Read this text, point at the label and the year bar. 

DEMO: 30s

Plain rules only, no AI, and the page says so. Under the bar is the exact sentence behind every block, so you can check me.

## 3:30 — The honest result **[Slides 8 and 9]**

Here's what surprised me. The biggest finding is not gaps: most of these histories are too vague to tell. In random samples, {{aic_cant_tell_pct}} percent of Art Institute works, {{cma_cant_tell_pct}} at Cleveland and {{nga_cant_tell_pct}} at the National Gallery.

Clear gaps are rarer. At the Art Institute, {{aic_gap_pct}} percent, with a range of {{aic_gap_lo}} to {{aic_gap_hi}}. That depends on how much each museum writes down, so it's not a ranking. In {{seizure_total}} works the museum's own text says the Nazis seized or forced the sale, and I quote those words. A gap is not proof of anything.

Cleveland publishes its own list of Nazi-era works. Only {{cma_flag_pct}} percent of those have a gap or seizure line, against {{unflag_pct}} for ordinary works. But listed works are far more often fully documented. That fits "researched", not "gap".

## 4:25 — Close **[Slides 11 and 12]**

For museums, adding years to "by descent" turns a can't-tell into something anyone can check. Next: a human answer key from real provenance researchers, and more museums. The data is free to use.

"Seized by the Germans in 1941." A museum wrote that down, so anyone can follow that painting. For most works, the sentence isn't there yet. Missing Years shows where it's missing. Thank you.
