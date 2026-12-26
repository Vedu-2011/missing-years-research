# Opener options: start the write-up with one real work and the people in its record

Rules followed (PERSON-RULES.md): every name below is printed by the museum itself in its own provenance text. No one is invented.
I never use "looted" or "stolen". I use the museum's own word, quoted. The number slot is the same placeholder as the rest of the
write-up (`{{aic_gap_pct}}`, filled by `fill-talk.mjs`). Links checked Dec 20 2026.

## 1. RECOMMENDED: Alphonse Kann and the Ingres painting (Cleveland Museum of Art)
- **Opener (2 sentences):** "In 1941 a painting by Ingres that belonged to the Paris collector Alphonse Kann was, in the Cleveland Museum of Art's own words, 'Seized by the Germans in 1941.' Not every record says this much: {{aic_gap_pct}}% of the Chicago artworks I sampled have no owner on record at all for 1933–1945."
- **Record:** https://clevelandart.org/art/1966.13 (opens, HTTP 200). Same text via the museum's open API: https://openaccess-api.clevelandart.org/api/artworks/?accession_number=1966.13
- **Museum's own lines:** "Alphonse Kann, Paris. Seized by the Germans in 1941. Recovered after WWII. Sold by Kann's heirs." and "Purchased by the cma on 3 January 1966."
- Work: *Antiochus and Stratonice*, Ingres, c. 1838, acc. 1966.13. Already source S8 in SOURCES.md and the talk opener.

## 2. Baron Alphonse von Rothschild and the Hals portrait (Cleveland Museum of Art)
- **Opener:** "Cleveland's own record for a Frans Hals portrait names its owner, Baron Alphonse von Rothschild of Vienna, 'until confiscated by the Nazis in March 1938.' It then names every step back to the museum. I looked for the records that don't, and {{aic_gap_pct}}% of the Chicago works I sampled have a hole for 1933–1945."
- **Record:** https://clevelandart.org/art/1948.137 (opens, HTTP 200).
- **Museum's own lines:** "Probably 1911-1938: Baron Alphonse von Rothschild (1878-1942), until confiscated by the Nazis in March 1938." · "1945-1947: In possession of the Allies. Restituted to Alphose von Rothschild's widow, Baroness Clarice de Rothschild." (the museum prints "Alphose" in that line; I copy it as printed) · "1948-: The Cleveland Museum of Art".
- Work: *Portrait of a Woman, probably Aeltje Dircksdr. Pater*, Frans Hals, 1638. Good because the record is complete: it shows what a full chain looks like next to a gap.

## 3. Oskar Bondy and *The Visitation* (Princeton University Art Museum)
- **Opener:** "Oskar Bondy of Vienna owned a Renaissance panel from 1917 to 1938. Princeton's record says it was 'seized by the Nazis, 1938' and later 'returned to Mrs. Oskar Bondy.' Most records are not this complete: {{aic_gap_pct}}% of the Chicago works I sampled have no owner on record for 1933–1945."
- **Record:** https://artmuseum.princeton.edu/collection/objects/24637 — **returns HTTP 403 to a script; I could not confirm it opens.** The text is from the museum's open-data feed in our dataset (object 24637, *The Visitation*, Wolf Huber / Hans Dürer, c. 1520). Vedhanth: open it in a browser before using. Princeton's licence is "not stated", so I quote only the short lines.
- Why third: the link is unchecked, and Princeton is a smaller museum than the other two.

Not used: NGA Matisse *Pianist and Checker Players* (NGA page also 403 to scripts; its Rosenberg note is a footnote written by NGA, longer to quote). Rothschild/ERR works at AIC (Saint-Aubin drawing, record 200 OK) are a fine backup but the seizure line is buried mid-record.

## Why not a living person
No news story or court record naming a person tied to these exact works was needed: the museum's own record names the owner. That keeps to the rule "the person must already be public in the source". [VEDHANTH: 1–2 sentences, why you built this] stays in the write-up and wins over any line here.
