# Missing Years — produced demo video (v3, about 2:10)

Numbers are double-brace placeholders. Run `node docs/story/scripts/fill-talk.mjs`, then `node docs/story/scripts/make-video-v3.mjs`.
Built from VIDEO-v2 with the winner-gate order: the number is on screen at 0:00 (spoken by 0:05), the "Ask the museum" action starts before 0:30.
Voice: macOS "Samantha" AI voice, for review. Vedhanth decides whether to keep it or record his own (DSH rule). Music: none.
Wording rules: "gap" = no record of who owned it for these years. Never looted/stolen. A gap is not proof of wrongdoing.
Format: `## <scene id> | <frame: c01..c12, v-end, or live>`, then one line per spoken sentence (also the burned-in caption; `spoken ¦ caption` when they differ).

## s01 | c01
{{aic_gap_pct}} percent of the Chicago artworks I sampled have no owner on record for 1933 to 1945.
A random sample of {{aic_sample_n}} works from the Art Institute of Chicago.
A gap is not proof of wrongdoing. It is where a record could say more.

## s02 | c03
Here is what one looks like: a covered tureen at the Cleveland Museum of Art.
Thirteen years, and the museum's record names no owner for any of them.

## s03 | live
And you can act on it. Every gap has an Ask the museum button.
It writes a polite email to the museum's own published address, and quotes the museum's own record.
You can read it and change it. The app sends nothing.

## s03b | lens
You do not have to come to my site. A free Chrome extension shows the same gap on the museum's own page.
This is the real extension on a saved Art Institute page. It only reads the page address.

## s04 | c07
Claude, an AI, reads each ownership text, and has to copy the exact sentence it used.
If that sentence is not in the museum's words, the event is thrown out. Then plain code picks the label.

## s05 | c05
I checked it against a {{key_n}}-work answer key. {{key_gap_agree}} of {{key_gap_said}} gap calls matched.
That key is a second AI and written rules, not a human expert.

## s06 | c04
It covers {{museum_count}} museums and {{works_in_scope}} European works.
Most records are too vague to say. {{aic_cant_tell_pct}} percent can't tell at Chicago, and {{cma_cant_tell_pct}} at Cleveland. I show that, instead of guessing.

## s07 | c09
Explore shows every museum and every year in one picture.

## s08 | c08
A provenance researcher warned me that name matches can be wrong.
So a match is never a finding. Only {{look_n}} works get a note asking a person to look closer.

## s09 | c12
The AI has read {{ai_checked_total}} of those works so far.
The answer key is AI, not a human expert, and no expert has checked my labels yet.

## s10 | c11
The data, a codebook and a short method paper are open. If you research provenance, I would like your help.

## s11 | v-end
Missing Years. Try it at missing years dot vercel dot app. ¦ Missing Years. Try it at missing-years.vercel.app
