# Label audit

**Update, Dec 24, 2026: these fixes are now on the site.** This report was written before that, so it says "354" and "no published label was changed". The fixes took 482 gaps to 354. Then 23 bronzes came off too, because the museum's own note says they were cast around 1940 or 1950. That leaves 331. Script: `scripts/label-audit/apply-fixes.ts`. Some files named below are my working files and are not in this public copy.

<!-- part 2: written by score-rest.ts -->
## All 482 published gaps (parts 1 and 2 together)

Written by `node scripts/label-audit/score-rest.ts`. Seed 20261227. The plan was fixed before any part 2 label: `data/label-audit/rest/PROTOCOL.md`.

**These are AI labels.** No person has checked them. The site's reader, the labellers and the builder who settled the differences are all Claude models. "Right" means "follows the written rules". A gap is not proof of wrongdoing.

**347 of 482 (72%, range 67.8–75.8%) of the published gaps are right.** If every fix below is made, the site goes from 482 gaps to 354: 135 stop being gaps and 7 other works become one. 142 published labels change in all.

**About the ranges.** Every published gap has been read, so the 72% is not a sample and has no sampling error. The range only gives a feel for how far the share could move on other texts like these. It treats works as separate, but many share a text.

**The rule that was settled first.** An owner named without a start date, after a dated owner, is not assumed to come later. The years nobody else covers are unclear (Can't tell), not a gap. It is section 6 of `data/label-audit/RULES-FOR-LABELLERS-2.md`. Part 1's gaps that it touches were read again. Its non-gaps were not: the listed owners in both of their readings give the same label under this rule.

| Group of published gaps | Right |
|---|---|
| All | 347 of 482 (72%, range 67.8–75.8%) |
| The 362 read in part 2 | 256 of 362 (70.7%, range 65.8–75.2%) |
| Part 1's 120, with the settled rule | 91 of 120 (75.8%, range 67.4–82.6%) |
| Part 1's 120, as first scored | 90 of 120 (75%, range 66.6–81.9%) |
| In the 3,550-work sample behind the 4.2% headline | 229 of 241 (95%, range 91.5–97.1%) |
| Outside that sample | 118 of 241 (49%, range 42.7–55.2%) |
| Rubloff glass paperweights, Art Institute | 166 of 166 (100%, range 97.7–100%) |
| Widener sentence, National Gallery | 0 of 60 (0%, range 0–6%) |
| Every other gap | 181 of 256 (70.7%, range 64.9–75.9%) |
| Different texts, each counted once | 233 of 293 (79.5%, range 74.5–83.7%) |
| Museum: aic | 187 of 195 (95.9%, range 92.1–97.9%) |
| Museum: cma | 65 of 88 (73.9%, range 63.8–81.9%) |
| Museum: mia | 9 of 10 (90%, range 59.6–98.2%) |
| Museum: nga | 45 of 114 (39.5%, range 31–48.6%) |
| Museum: puam | 35 of 63 (55.6%, range 43.3–67.2%) |
| Museum: rijks | 6 of 12 (50%, range 25.4–74.6%) |
| Museum: aic, outside the headline sample | 6 of 13 (46.2%, range 23.2–70.9%) |
| Museum: cma, outside the headline sample | 44 of 63 (69.8%, range 57.6–79.8%) |
| Museum: mia, outside the headline sample | 2 of 3 (66.7%, range 20.8–93.9%) |
| Museum: nga, outside the headline sample | 32 of 99 (32.3%, range 23.9–42%) |
| Museum: puam, outside the headline sample | 31 of 57 (54.4%, range 41.6–66.6%) |
| Museum: rijks, outside the headline sample | 3 of 6 (50%, range 18.8–81.2%) |

Gap years: 345 of 347 (99.4%, range 97.9–99.8%) of the right gaps have exactly the site's years. The others: aic-79157 (site 1933–1941, audit 1933–1945); puam-21689 (site 1933–1940, audit 1942–1945).

The headline sample: 12 of its published gaps are wrong (aic-84241, cma-111277, cma-157553, cma-168197, cma-172537, nga-2293, nga-33732, puam-135280, puam-43430, rijks-200111435, rijks-20027687, rijks-20057370). The earlier checks in `docs/gap-key/` and `docs/answer-key/` gave 11 of those 12 the same label as this audit every time they read them.

**What that does to the 4.2%.** The headline counts the published labels in its sample. It is 4.2% (range 3.2–5.2%) now. If those 12 fixes were counted, it would be 3.7% (range 2.8–4.7%). That sum only takes wrong gaps out, so it is too low: the site also misses some gaps. The earlier check that corrected both ways got 5% (range 4–6.3%) (`docs/gap-key/RESULTS-3.md`). This audit did not change the headline.

### Kinds of error

Named by the builder after scoring. They change no label.

| Kind | Works | Different texts | Share of all 482 gaps | In the headline sample |
|---|---|---|---|---|
| owner named without a start date | 112 | 37 | 23.2% (range 19.7–27.2%) | 6 |
| artist not read as the first owner | 7 | 7 | 1.5% (range 0.7–3%) | 1 |
| loan, storage or approval read as a change of owner | 6 | 6 | 1.2% (range 0.6–2.7%) | 2 |
| undated owner after a dated one (the settled rule) | 4 | 4 | 0.8% (range 0.3–2.1%) | 1 |
| handover given as a range of dates | 2 | 2 | 0.4% (range 0.1–1.5%) | 0 |
| text names no owner | 1 | 1 | 0.2% (range 0–1.2%) | 1 |
| start date read as an end date | 1 | 1 | 0.2% (range 0–1.2%) | 0 |
| unknown seller read as unknown owner after the sale | 1 | 1 | 0.2% (range 0–1.2%) | 0 |
| “first recorded” read as the start | 1 | 1 | 0.2% (range 0–1.2%) | 1 |

### How much the close calls matter

| Reading | Right |
|---|---|
| As scored | 347 of 482 (72%, range 67.8–75.8%) |
| Every close call goes the site's way | 354 of 482 (73.4%, range 69.3–77.2%) |
| Every close call goes against the site (mia-137808, nga-3225, nga-3226, nga-3227, nga-3228, nga-3229, nga-3230, nga-3231, nga-3232, nga-3233, nga-3234, nga-3236, puam-21388, puam-21389, puam-24571, puam-33612, puam-59646, puam-59647) | 329 of 482 (68.3%, range 64–72.3%) |
| The settled rule does not cover the museum that has the work now | 347 of 482 (72%, range 67.8–75.8%) |

The last row changes nothing.

### Every published label to change (142)

The same list with one entry per work: `data/label-audit/wrong-labels-all.json`. No published label is changed by this audit. Part 1 listed 4 more that stay as they are: nga-12025 (The settled rule goes against this change. The text dates the 1928 sale, not Rosenwald's purchase, and he is named after it with no date of his own. Read to the letter the years are unclear, which is the label the site has. Its seven copies stay too.); nga-207504 (the new rule gives the label the site already has); puam-135267 (the new rule gives the label the site already has); puam-33564 (kept: a weakness in the rules, not a mistake on the site).

| Works | Which | The site says | The rules give | The museum's words | Why |
|---|---|---|---|---|---|
| 1 | [aic-110651](https://www.artic.edu/artworks/110651) | Has a gap, 1941–1944 | Fully documented | “Sold by the artist to the Art Institute, 1945.” | Made in 1941 and sold by the artist in 1945, so the artist owned it in between. |
| 1 | [aic-125663](https://www.artic.edu/artworks/125663) | Has a gap, 1933 | Can't tell | “Roland Penrose (died 1984), London, acquired directly from the artist, probably summer 1936 to 1984” | The artist had it until Penrose got it, so 1933, the year the site calls empty, is covered. The 1936 date is only probable, so 1935–1937 are unclear. |
| 1 | [aic-186097](https://www.artic.edu/artworks/186097) | Has a gap, 1933–1939 | Fully documented | “By descent to the artist’s wife, Lily Klee (1876–1946), 1940–46” | It came down to the artist's wife in 1940, so the artist is read as the owner before that. **Close call:** A stricter reading, where only owners listed by name count, keeps the gap. |
| 1 | [aic-54708](https://www.artic.edu/artworks/54708) | Has a gap, 1933–1938 | Can't tell | “Jean Goriany, New York, July 1939. Given by Frank Hubachek, Chicago, 1946.” | Hubachek has no start date and comes after an owner dated 1939. Every year but 1939 is unclear. |
| 1 | [aic-61608](https://www.artic.edu/artworks/61608) | Has a gap, 1936–1945 | Fully documented | “given to Will Grohmann (1887–1968), Dresden and Berlin, Dec. 1934–Apr. 1935” | “Dec. 1934–Apr. 1935” is when he was given it, not how long he had it. The next owner starts in 1962, so he is read as the owner until then. |
| 1 | [aic-64309](https://www.artic.edu/artworks/64309) | Has a gap, 1933–1939 | Fully documented | “By descent to the artist's wife, Lily Klee (died 1946), Berne, 1940” | It came down to the artist's wife in 1940, so the artist is read as the owner from 1933. **Close call:** A stricter reading, where only owners listed by name count, keeps the gap. |
| 1 | [aic-84241](https://www.artic.edu/artworks/84241) | Has a gap, 1937–1944 | Fully documented | “Curt Valentin, New York, 1947 /49–1955, acquired directly from the artist” | Valentin got it straight from the artist, so the artist had it until then. |
| 1 | [aic-90119](https://www.artic.edu/artworks/90119) | Has a gap, 1934–1939 | Fully documented | “By descent to the artist’s wife, Lily Klee (1876-1946), Bern, 1940” | It came down to the artist's wife in 1940, so the artist is read as the owner from 1934. **Close call:** A stricter reading, where only owners listed by name count, keeps the gap. |
| 1 | [cma-111277](https://clevelandart.org/art/1929.789.a) | Has a gap, 1933–1945 | Can't tell | “Purchased in Rothenburg, Germany, 1929.” | The text names neither a buyer nor a seller. With no owner named, the rules give Can't tell. **Close call:** If the buyer is taken to be the museum, every year is covered. Either way it is not a gap. |
| 1 | [cma-114726](https://clevelandart.org/art/1934.327) | Has a gap, 1933 | Can't tell | “Mr. and Mrs. Henry Sayles Francis, Cleveland, Ohio; gift, 1934” | The donors have no start date. 1933 is unclear. |
| 1 | [cma-114748](https://clevelandart.org/art/1934.348) | Has a gap, 1933 | Can't tell | “Leonard Colton Hanna, Jr. (18889-1957) Cleveland, Ohio, stamp (Lugt 564) verso, lower left, in green; gift, 1934” | The donor has no start date. 1933 is unclear. |
| 1 | [cma-114749](https://clevelandart.org/art/1934.349) | Has a gap, 1933 | Can't tell | “Leonard Colton Hanna, Jr. (1889-1957), Cleveland, Ohio; gift, 1934” | The donor has no start date. 1933 is unclear. |
| 9 | [cma-116587](https://clevelandart.org/art/1937.180), [cma-116588](https://clevelandart.org/art/1937.181), [cma-116589](https://clevelandart.org/art/1937.182), [cma-116590](https://clevelandart.org/art/1937.183), [cma-116591](https://clevelandart.org/art/1937.184), [cma-116592](https://clevelandart.org/art/1937.185), [cma-116593](https://clevelandart.org/art/1937.186), [cma-116594](https://clevelandart.org/art/1937.187), [cma-116595](https://clevelandart.org/art/1937.188) | Has a gap, 1933–1936 | Can't tell | “1937: Likely purchased by Mrs. Ruth F. Ruggles in Vienna, Austria from "Haus & Garten"” | The seller is named, but not when it got the work. 1933–1936 are unclear. |
| 1 | [cma-120299](https://clevelandart.org/art/1941.151) | Has a gap, 1933–1940 | Can't tell | “Mrs. Gilbert P. Schafer, Cleveland, Ohio; gift, 1941” | The donor has no start date. 1933–1940 are unclear. |
| 2 | [cma-120952](https://clevelandart.org/art/1941.653), [cma-120957](https://clevelandart.org/art/1941.658) | Has a gap, 1933–1940 | Can't tell | “Leonard Colton Hanna, Jr., Cleveland, Ohio; gift, 1941” | The donor has no start date. 1933–1940 are unclear. |
| 1 | [cma-120955](https://clevelandart.org/art/1941.656) | Has a gap, 1942–1945 | Can't tell | “Leonard Colton Hanna, Jr. (1889-1957), Cleveland, Ohio; gift, 1941” | The museum got it in 1941, so 1942–1945, the years the site calls empty, are covered. The donor has no start date, so 1933–1940 are unclear. |
| 1 | [cma-121289](https://clevelandart.org/art/1942.116) | Has a gap, 1933–1941 | Can't tell | “Julia Morgan Marlatt, Cleveland, Ohio; gift, 1942” | The donor has no start date. 1933–1941 are unclear. |
| 1 | [cma-157553](https://clevelandart.org/art/1994.85) | Has a gap, 1933–1945 | Can't tell | “purchased from (Paul McCarron, New York 5/24/94).” | The date is the day of the purchase. When the dealer got it is not said, so every year is unclear. **Close call:** The date stands inside the dealer's brackets. Read as the dealer's own date, it keeps the gap. |
| 1 | [cma-168197](https://clevelandart.org/art/2009.84) | Has a gap, 1933–1945 | Can't tell | “purchased in 2001 from Studio Giorelleria (R. Quattrocolo) by Susan Deutsch” | The seller has no start date. Every year is unclear. |
| 1 | [cma-172537](https://clevelandart.org/art/2015.36) | Has a gap, 1933–1945 | Can't tell | “Francois Gonzalez (ArtPhot), Brussels, Belgium (Purchased from his booth” | The seller has no start date. Every year is unclear. |
| 1 | [cma-81391](https://clevelandart.org/art/2020.109) | Has a gap, 1933–1940 | Fully documented | “1941–at least 1945: Pierre Guéguen [1889-1965] Paris, France, by gift from the artist” | The artist gave it away in 1941, so the artist had it until then. |
| 1 | [cma-96809](https://clevelandart.org/art/1916.52.1) | Has a gap, 1933–1945 | Fully documented | “-1916: The Cleveland Museum of Art, Cleveland, OH” | The museum bought it in 1916 and still has it. The site took 1916 as the end. |
| 1 | [mia-55508](https://collections.artsmia.org/art/55508) | Has a gap, 1937–1945 | Can't tell | “[Richard H. Zinser, Forest Hills, New York, until 1957; sold, for $1, 800, to Mia]” | Zinser has no start date and comes after an owner whose time ended in 1936. 1937–1945 are unclear. |
| 3 | [nga-10008](https://www.nga.gov/artworks/10008), [nga-10046](https://www.nga.gov/artworks/10046), [nga-9972](https://www.nga.gov/artworks/9972) | Has a gap, 1933–1939 | Can't tell | “purchased from Richard Zinser 1940” | The seller has no start date. 1933–1939 are unclear. |
| 1 | [nga-10024](https://www.nga.gov/artworks/10024) | Has a gap, 1933–1939 | Can't tell | “purchased at the Ryan Sale 1940” | The sale names Ryan as the seller, with no start date. 1933–1939 are unclear. |
| 1 | [nga-168819](https://www.nga.gov/artworks/168819) | Has a gap, 1945 | Fully documented | “Bequest 1926 to the Corcoran Gallery of Art; Stored at John Handley High School in Winchester, VA from 1942-1944” | The Corcoran got it in 1926 and still had it in 1945. The school only stored it. |
| 60 | [nga-1835](https://www.nga.gov/artworks/1835), [nga-1857](https://www.nga.gov/artworks/1857), [nga-1859](https://www.nga.gov/artworks/1859), [nga-1860](https://www.nga.gov/artworks/1860), [nga-1861](https://www.nga.gov/artworks/1861), [nga-1862](https://www.nga.gov/artworks/1862), [nga-1863](https://www.nga.gov/artworks/1863), [nga-2156](https://www.nga.gov/artworks/2156), [nga-2282](https://www.nga.gov/artworks/2282), [nga-2284](https://www.nga.gov/artworks/2284), [nga-2285](https://www.nga.gov/artworks/2285), [nga-2286](https://www.nga.gov/artworks/2286), [nga-2287](https://www.nga.gov/artworks/2287), [nga-2288](https://www.nga.gov/artworks/2288), [nga-2289](https://www.nga.gov/artworks/2289), [nga-2290](https://www.nga.gov/artworks/2290), [nga-2291](https://www.nga.gov/artworks/2291), [nga-2292](https://www.nga.gov/artworks/2292), [nga-2293](https://www.nga.gov/artworks/2293), [nga-2294](https://www.nga.gov/artworks/2294), [nga-2295](https://www.nga.gov/artworks/2295), [nga-2296](https://www.nga.gov/artworks/2296), [nga-2297](https://www.nga.gov/artworks/2297), [nga-2298](https://www.nga.gov/artworks/2298), [nga-2299](https://www.nga.gov/artworks/2299), [nga-2300](https://www.nga.gov/artworks/2300), [nga-2301](https://www.nga.gov/artworks/2301), [nga-2302](https://www.nga.gov/artworks/2302), [nga-2303](https://www.nga.gov/artworks/2303), [nga-2304](https://www.nga.gov/artworks/2304), [nga-2305](https://www.nga.gov/artworks/2305), [nga-2306](https://www.nga.gov/artworks/2306), [nga-2307](https://www.nga.gov/artworks/2307), [nga-2308](https://www.nga.gov/artworks/2308), [nga-2309](https://www.nga.gov/artworks/2309), [nga-2310](https://www.nga.gov/artworks/2310), [nga-2311](https://www.nga.gov/artworks/2311), [nga-2312](https://www.nga.gov/artworks/2312), [nga-2313](https://www.nga.gov/artworks/2313), [nga-2314](https://www.nga.gov/artworks/2314), [nga-2315](https://www.nga.gov/artworks/2315), [nga-2316](https://www.nga.gov/artworks/2316), [nga-2317](https://www.nga.gov/artworks/2317), [nga-2318](https://www.nga.gov/artworks/2318), [nga-2319](https://www.nga.gov/artworks/2319), [nga-2320](https://www.nga.gov/artworks/2320), [nga-2321](https://www.nga.gov/artworks/2321), [nga-2322](https://www.nga.gov/artworks/2322), [nga-2323](https://www.nga.gov/artworks/2323), [nga-2324](https://www.nga.gov/artworks/2324), [nga-2325](https://www.nga.gov/artworks/2325), [nga-2326](https://www.nga.gov/artworks/2326), [nga-2327](https://www.nga.gov/artworks/2327), [nga-2328](https://www.nga.gov/artworks/2328), [nga-2329](https://www.nga.gov/artworks/2329), [nga-2330](https://www.nga.gov/artworks/2330), [nga-2331](https://www.nga.gov/artworks/2331), [nga-2332](https://www.nga.gov/artworks/2332), [nga-2334](https://www.nga.gov/artworks/2334), [nga-2580](https://www.nga.gov/artworks/2580) | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. |
| 1 | [nga-33732](https://www.nga.gov/artworks/33732) | Has a gap, 1933–1945 | Can't tell | “purchased by Lessing J. Rosenwald, Philadelphia, from William H. Schab, 4 October 1946” | The seller has no start date. Every year is unclear. |
| 1 | [nga-496](https://www.nga.gov/artworks/496) | Has a gap, 1933–1936 | Fully documented | “purchased 1916 by (Duveen Brothers, Inc., London and New York);[1] on approval to Carl W. Hamilton [1886-1967], New York, by 1920, and returned 1921;[2] sold 1937” | Duveen bought it in 1916 and sold it in 1937. Hamilton only had it on approval and sent it back. |
| 1 | [nga-9893](https://www.nga.gov/artworks/9893) | Has a gap, 1933–1936 | Can't tell | “purchased from Dick Sessler 1937” | The seller has no start date. 1933–1936 are unclear. |
| 1 | [nga-9901](https://www.nga.gov/artworks/9901) | Has a gap, 1933–1937 | Can't tell | “purchased from Arthur H. Harlow & Co., New York, 1938” | The seller has no start date. 1933–1937 are unclear. |
| 7 | [puam-13277](https://artmuseum.princeton.edu/collection/objects/13277), [puam-13278](https://artmuseum.princeton.edu/collection/objects/13278), [puam-13279](https://artmuseum.princeton.edu/collection/objects/13279), [puam-13280](https://artmuseum.princeton.edu/collection/objects/13280), [puam-13287](https://artmuseum.princeton.edu/collection/objects/13287), [puam-13288](https://artmuseum.princeton.edu/collection/objects/13288), [puam-13289](https://artmuseum.princeton.edu/collection/objects/13289) | Can't tell | Has a gap, 1938–1945 | “were sold by Mensing in 1937 (lot no. 213).” | Mensing sold it in 1937 and nobody is named after that. 1938–1945 have no owner on record. **Close call:** The text gives a lot number, so Mensing may be the auctioneer and not an owner. Then the text names no owner and the site's Can't tell is right. |
| 1 | [puam-135280](https://artmuseum.princeton.edu/collection/objects/135280) | Has a gap, 1933–1945 | Can't tell | “purchased by the donors from Chantal Kiener/Jacques Fischer Gallery, Paris, in 1984” | The gallery is named, but not when it got the work. The years before 1984 are unclear, not empty. |
| 1 | [puam-21173](https://artmuseum.princeton.edu/collection/objects/21173) | Has a gap, 1933–1936 | Can't tell | “Purchased from J. Khayat in 1937” | The seller has no start date. 1933–1936 are unclear. |
| 1 | [puam-21274](https://artmuseum.princeton.edu/collection/objects/21274) | Has a gap, 1938–1945 | Can't tell | “from an unknown source in 1938.” | The museum bought it in 1938, so 1938–1945, the years the site calls empty, are covered. The seller is unknown and undated, so 1933–1937 are unclear. |
| 1 | [puam-21294](https://artmuseum.princeton.edu/collection/objects/21294) | Has a gap, 1933–1937 | Can't tell | “Purchased from Ludwig Pollak in 1938” | The seller has no start date. 1933–1937 are unclear. |
| 1 | [puam-21300](https://artmuseum.princeton.edu/collection/objects/21300) | Has a gap, 1933–1937 | Can't tell | “Purchased from J. Khayat in 1938” | The seller has no start date. 1933–1937 are unclear. |
| 1 | [puam-21334](https://artmuseum.princeton.edu/collection/objects/21334) | Has a gap, 1933–1938 | Can't tell | “Purchased from J. Khayat in 1939” | The seller has no start date. 1933–1938 are unclear. |
| 1 | [puam-21343](https://artmuseum.princeton.edu/collection/objects/21343) | Has a gap, 1933–1938 | Can't tell | “Purchased from John Khayat in 1939” | The seller has no start date. 1933–1938 are unclear. |
| 1 | [puam-21407](https://artmuseum.princeton.edu/collection/objects/21407) | Has a gap, 1933–1939 | Can't tell | “Purchased from John Khayat in 1940” | The seller has no start date. 1933–1939 are unclear. |
| 1 | [puam-21614](https://artmuseum.princeton.edu/collection/objects/21614) | Has a gap, 1933–1939 | Can't tell | “Given to the Museum by Frank Jewett Mather Jr. in 1940” | The donor has no start date. 1933–1939 are unclear. |
| 1 | [puam-21653](https://artmuseum.princeton.edu/collection/objects/21653) | Has a gap, 1933–1939 | Can't tell | “Given to the Museum in 1940 by Frank Jewett Mather Jr.” | The donor has no start date. 1933–1939 are unclear. |
| 1 | [puam-21838](https://artmuseum.princeton.edu/collection/objects/21838) | Has a gap, 1933–1940 | Can't tell | “Purchased from Gimbel's in 1941” | The seller has no start date. 1933–1940 are unclear. |
| 1 | [puam-22236](https://artmuseum.princeton.edu/collection/objects/22236) | Has a gap, 1933–1942 | Can't tell | “Given to the Museum in 1943 by H. W. Hewett-Thayer” | The donor has no start date. 1933–1942 are unclear. |
| 2 | [puam-22302](https://artmuseum.princeton.edu/collection/objects/22302), [puam-22303](https://artmuseum.princeton.edu/collection/objects/22303) | Has a gap, 1933–1943 | Can't tell | “Purchased from the Simkhovitch Collection in 1944.” | The collection has no start date. 1933–1943 are unclear. |
| 1 | [puam-22336](https://artmuseum.princeton.edu/collection/objects/22336) | Has a gap, 1933–1942 | Can't tell | “Purchased from Wycombe House, Chichester in 1943.” | The seller has no start date. 1933–1942 are unclear. |
| 1 | [puam-22395](https://artmuseum.princeton.edu/collection/objects/22395) | Has a gap, 1933–1943 | Can't tell | “Purchased from the Simkhovitch Collection in 1944” | The collection has no start date. 1933–1943 are unclear. |
| 1 | [puam-22549](https://artmuseum.princeton.edu/collection/objects/22549) | Has a gap, 1933–1944 | Can't tell | “By bequest from Walter Haring to the Museum in 1945” | The person who left it to the museum has no start date. 1933–1944 are unclear. |
| 1 | [puam-42408](https://artmuseum.princeton.edu/collection/objects/42408) | Has a gap, 1933–1945 | Can't tell | “1991 gift by Edith Merrill Bancroft to Princeton University Art Museum.” | Bancroft has no start date and comes after an owner dated about 1957. Every year is unclear. **Close call:** She shares the name Merrill with the 1957 buyer, so she probably got it later. The text does not say so. |
| 1 | [puam-43430](https://artmuseum.princeton.edu/collection/objects/43430) | Has a gap, 1933–1945 | Can't tell | “Remak Ramsay, Class of 1958; 2004 gift to Princeton University Art Museum.” | Ramsay has no start date and comes after an owner dated 1997. Every year is unclear. |
| 1 | [puam-6079](https://artmuseum.princeton.edu/collection/objects/6079) | Has a gap, 1933–1936 | Can't tell | “Purchased by DFP from La France Inst Gal-Phila 1937” | The seller has no start date. 1933–1936 are unclear. |
| 1 | [puam-7504](https://artmuseum.princeton.edu/collection/objects/7504) | Has a gap, 1933–1934 | Can't tell | “Purchased by Platt from Maey's 1935” | The seller has no start date. 1933 and 1934 are unclear. |
| 5 | [puam-7852](https://artmuseum.princeton.edu/collection/objects/7852), [puam-7861](https://artmuseum.princeton.edu/collection/objects/7861), [puam-7862](https://artmuseum.princeton.edu/collection/objects/7862), [puam-7869](https://artmuseum.princeton.edu/collection/objects/7869), [puam-7870](https://artmuseum.princeton.edu/collection/objects/7870) | Has a gap, 1933–1937 | Can't tell | “1938, Bequest of Dan Fellows Platt to Princeton University Art Museum” | The person who left it to the museum has no start date. 1933–1937 are unclear. |
| 2 | [puam-8458](https://artmuseum.princeton.edu/collection/objects/8458), [puam-8472](https://artmuseum.princeton.edu/collection/objects/8472) | Has a gap, 1933 | Can't tell | “Purchased by Platt from Parsons 1934” | The seller has no start date. 1933 is unclear. |
| 1 | [rijks-200109290](https://www.rijksmuseum.nl/en/collection/SK-A-3302) | Has a gap, 1933–1939 | Fully documented | “purchased from his estate by Dominicus Antonius Josephus Kessler (1855-1939) and Mrs A.C.M.H. Kessler-Hülsmann (1868-1947), Kapelle op den Bosch, near Mechelen, before 1922; on loan to the museum, 1922-1927” | The Kesslers had it before 1922 and Mrs Kessler gave it in 1940. The loan to the museum did not end that. |
| 1 | [rijks-200111435](https://www.rijksmuseum.nl/en/collection/SK-C-1131) | Has a gap, 1933–1945 | Fully documented | “Schenking Maatschappij Felix Meritis, Amsterdam, 1889; bruikleen aan Rijksmuseum, 1889-1924” | The text gives an owner from 1889 (“schenking” is Dutch for gift, “bruikleen” for loan). The loan that ended in 1924 did not change the owner. **Close call:** The text names who gave the work in 1889 but not who received it. Read as naming no later owner, it is not fully documented. |
| 1 | [rijks-200116231](https://www.rijksmuseum.nl/en/collection/BK-16986-A) | Has a gap, 1936–1939 | Can't tell | “from whom acquired by Fritz Mannheimer (1890-1939), Amsterdam and Paris in exchange for (an) unknown object(s), between 1934 and 1936; purchased from his estate” | Mannheimer got it by 1936 and his estate had it until 1940, so 1936–1939, the years the site calls empty, are covered. The exact year he got it is open, so 1935 is unclear. |
| 1 | [rijks-20027687](https://www.rijksmuseum.nl/en/collection/SK-A-4181) | Has a gap, 1933–1942 | Can't tell | “first recorded in the museum in 1970” | The museum could have had it any time before 1970, so 1933–1942 are unclear, not empty. |
| 1 | [rijks-20028516](https://www.rijksmuseum.nl/en/collection/SK-A-3236) | Has a gap, 1933–1934 | Fully documented | “collection François Gérard Waller (1867-1934), Amsterdam; from whom on loan to the museum, 1928-29 (SK-C-1187); by whom bequeathed to the museum, 1935” | Waller lent it in 1928 and it came to the museum by his will in 1935. The loan did not end his ownership. |
| 1 | [rijks-20057370](https://www.rijksmuseum.nl/en/collection/NG-761) | Has a gap, 1933–1945 | Fully documented | “first documented in the museum in 1906-09; on loan to Museum het Prinsenhof, Delft, 1949-65” | The museum had it by 1909. The loan came after 1945 and did not change the owner. |

### Copies the site labels another way

These works have the same text as a gap that is right, but the site does not call them a gap. They are not in the list above, because the plan covers copies with the same label only.

- [nga-3235](https://www.nga.gov/artworks/3235): the site says Can't tell, the same words as nga-3225 give Has a gap, 1933–1939

### What the rules leave open

- **A purchase with no buyer named.** “Purchased on the Cairo market in 1939” names no buyer. Both labellers took the museum to be the buyer. The builder settled cma-111277, which also names no buyer, as Can't tell. Read that way, this text and its three copies are Can't tell too. That would make it 343 of 482 (71.2%, range 67–75%) right, 146 labels to change and 350 gaps left. The labels stay as the two blind readers gave them.
- **Text that is cut off.** mia-137808: The museum's text is cut off in the middle of a word, after 1934. The empty years may only be missing text.
- **Casts made later than the year on the site.** 23 of the gaps counted as right are Daumier busts dated 1835 on the site. The museum's own note says they are casts: one set of twelve sold in 1929–1930, one “apparently in early 1940”, one “by around 1950”. 11 were bought in March 1940 and 12 in 1951. So most or all of their empty years are probably from before the cast existed. They follow the rules, which use the year on the site, but the gap says little about them. Without them 324 of 459 (70.6%, range 66.3–74.6%) are right.
- **Right label, other years.** A gap counts as right when the label is right. Where the audit found other gap years, the works are named above.

### Checks

- Same label from both labellers: 249 of 256 (97.3%, range 94.5–98.7%) of the 256 texts read in part 2. The builder settled 7, each with a reason in `data/label-audit/rest/settled.json`. The builder knew nearly all of these were published gaps, so settling was not blind.
- Same label when a text from part 1 was read again: 79 of 87 (90.8%, range 82.9–95.3%). Of the control works that were not gaps: 23 of 24 (95.8%, range 79.8–99.3%). Different: aic-54708 (Has a gap → Can't tell, the settled rule), nga-207504 (Has a gap → Can't tell, the settled rule), nga-3229 (Can't tell → Has a gap), nga-3232 (Can't tell → Has a gap), nga-3234 (Can't tell → Has a gap), puam-135267 (Has a gap → Can't tell, the settled rule), puam-33564 (Fully documented → Can't tell), puam-42408 (Has a gap → Can't tell, the settled rule).
- Answers whose label follows from the labeller's own years: 512 of 512 (100%, range 99.3–100%). Quotes found word for word in the museum's text: 512 of 512 (100%, range 99.3–100%).
- Works where an earlier key gave another label, at least once: aic-64309 (older keys “Has a gap”, this audit “Fully documented”, close call); puam-43430 (older keys “Has a gap”, then “Can't tell”, this audit “Can't tell”).
<!-- end of part 2 -->

# Part 1: 120 published gaps and 120 published non-gaps

Written by `node scripts/label-audit/score.ts` from the files in `data/label-audit/`. Do not edit by hand. Seed 20261226.

**These are AI labels.** No person has checked them. The site's reader, the labellers and the builder who settled the differences are all Claude models using the same written rules, so they can share mistakes. "Right" means "follows the written rules". A gap means the museum's text names no owner for some years in 1933–1945. A gap is not proof of wrongdoing.

**No published label was changed.** The wrong ones are listed below so I can decide. The full list to change is in the part above.

## The result

| | Result | 95% range |
|---|---|---|
| Precision: published gaps that are right | 90 of 120, 75% | 66.6–81.9% |
| Missed gaps among the other works | 3 of 120, 2.5% | 0.9–7.1% |
| Recall: real gaps the site shows, over all 19,262 labels | 43.5% | 22.6–73.2% |

**Recall is a weak number here.** 120 of 18,780 non-gaps is a small look at a rare thing, so one more or one fewer missed gap moves it a lot. Quote the range, not the single figure. `docs/gap-key/RESULTS-3.md` read 902 works that were not gap calls in the headline sample, found 14 missed gaps, and is the better source for missed gaps there.

These are about all 482 published gaps, not only the works behind the 4.2% headline. 4 of the 35 mismatches are in the headline sample (cma-172537, nga-207504, nga-33732, puam-135280), and 4 of those were already found and counted by the headline's own check in `docs/gap-key/`.

## Precision, split up

| Group of published gaps | Right |
|---|---|
| All | 90 of 120 (75%, range 66.6–81.9%) |
| Rubloff glass paperweights, Art Institute (166 of the 482) | 40 of 40 (100%, range 91.2–100%) |
| Widener sentence, National Gallery (60 of the 482) | 0 of 9 (0%, range 0–29.9%) |
| Every other gap | 50 of 71 (70.4%, range 59–79.8%) |
| Gaps no older check had read | 59 of 82 (72%, range 61.4–80.5%) |
| In the 3,550-work sample behind the 4.2% headline | 60 of 63 (95.2%, range 86.9–98.4%) |
| Outside that sample | 30 of 57 (52.6%, range 39.9–65%) |
| Museum: aic | 50 of 52 (96.2%, range 87–98.9%) |
| Museum: cma | 17 of 22 (77.3%, range 56.6–89.9%) |
| Museum: mia | 2 of 2 (100%, range 34.2–100%) |
| Museum: nga | 11 of 25 (44%, range 26.7–62.9%) |
| Museum: puam | 8 of 17 (47.1%, range 26.2–69%) |
| Museum: rijks | 2 of 2 (100%, range 34.2–100%) |

The paperweights nearly all follow one pattern and the Widener works repeat one sentence, so each group is close to one answer counted many times. The "every other gap" row says most about how the reader does on ordinary texts. A few of those share a text too (63 different texts in 71 works). The ranges are about these 482 published gaps. They do not say how the reader would do on new texts.

Only the first four rows were in the plan. The rest, the split by label below and the close calls were added after seeing the results, so read them as hints. The museum rows are small.

Gap years: 90 of 90 (100%, range 95.9–100%) of the right gaps have exactly the site's years.

## The other works

Any label right: 115 of 120 (95.8%, range 90.6–98.2%).
- Fully documented: 42 of 42 (100%, range 91.6–100%)
- Can't tell: 71 of 76 (93.4%, range 85.5–97.2%)
- Mentions seizure or forced sale: 2 of 2 (100%, range 34.2–100%)

## How much the close calls matter

| Reading | Precision | Missed gaps | Recall |
|---|---|---|---|
| As scored | 90 of 120 (75%, range 66.6–81.9%) | 3 of 120 (2.5%, range 0.9–7.1%) | 43.5% |
| Text close calls go the site's way (aic-90119, nga-12025, nga-3229, nga-3232, nga-3234) | 94 of 120 (78.3%, range 70.1–84.8%) | 3 of 120 (2.5%, range 0.9–7.1%) | 44.6% |
| Undated owners can come in any order | 86 of 120 (71.7%, range 63–79%) | 1 of 120 (0.8%, range 0.1–4.6%) | 68.8% |

**The rule that can be read two ways.** The rules say an owner with no date “could be any year”. They also say the list is in order. When a dated owner comes first and an undated one after it, both labellers mostly used the order, so the years before the first date are a gap. If the undated owner could come before the dated one, 6 of the gaps in this audit become Can't tell: aic-54708, mia-33384, nga-207504, puam-135267, puam-24571, puam-42408. The rule should say which it means. It now does: unclear, not a gap. The numbers with that rule are in the part above.

## Kinds of error

Named by the builder after scoring. They change no label.

| Kind | Published gaps | Published non-gaps | Works |
|---|---|---|---|
| owner named without a start date | 26 | 0 | cma-114748, cma-116590, cma-116593, cma-116595, cma-172537, nga-2292, nga-2300, nga-2303, nga-2314, nga-2315, nga-2317, nga-2318, nga-2326, nga-2327, nga-3229, nga-3232, nga-3234, nga-33732, puam-135280, puam-21173, puam-21334, puam-21407, puam-21653, puam-22302, puam-7504, puam-7852 |
| artist not read as the first owner | 2 | 0 | aic-110651, aic-90119 |
| dated sale, buyer's date not carried over | 0 | 1 | nga-12025 |
| storage read as a change of owner | 1 | 0 | nga-168819 |
| first dated owner is after 1945 | 0 | 1 | nga-207504 |
| text stops before 1945 | 0 | 1 | puam-13287 |
| undated later owner read as an earlier one | 0 | 1 | puam-135267 |
| unknown seller read as unknown owner after the sale | 1 | 0 | puam-21274 |
| long silence covered by the next-owner rule | 0 | 1 | puam-33564 |

## Every published gap the audit does not confirm (30)

| Work | Title | The site says | The rules give | The museum's words | Why | Settled |
|---|---|---|---|---|---|---|
| [aic-110651](https://www.artic.edu/artworks/110651) | The Divers | Has a gap, 1941–1944 | Fully documented | “Sold by the artist to the Art Institute, 1945.” | Made in 1941 and sold by the artist in 1945, so the artist owned it in between. | both agree |
| [aic-90119](https://www.artic.edu/artworks/90119) | Starving Spirits | Has a gap, 1934–1939 | Fully documented | “By descent to the artist’s wife, Lily Klee (1876-1946), Bern, 1940” | It came down to the artist's wife in 1940, so the artist is read as the owner from 1934. **Close call:** A stricter reading, where only owners listed by name count, keeps the gap. | builder |
| [cma-114748](https://clevelandart.org/art/1934.348) | Old Man with a Divided Fur Cap | Has a gap, 1933 | Can't tell | “Leonard Colton Hanna, Jr. (18889-1957) Cleveland, Ohio, stamp (Lugt 564) verso, lower left, in green; gift, 1934” | The donor has no start date. 1933 is unclear. | both agree |
| [cma-116590](https://clevelandart.org/art/1937.183) | Mirakel (Miracle) | Has a gap, 1933–1936 | Can't tell | “1937: Likely purchased by Mrs. Ruth F. Ruggles in Vienna, Austria from "Haus & Garten"” | The seller is named, but not when it got the work. 1933–1936 are unclear. | both agree |
| [cma-116593](https://clevelandart.org/art/1937.186) | Ret Hügel (Ret Hill) | Has a gap, 1933–1936 | Can't tell | “1937: Likely purchased by Mrs. Ruth F. Ruggles in Vienna, Austria from "Haus & Garten"” | The seller is named, but not when it got the work. 1933–1936 are unclear. | both agree |
| [cma-116595](https://clevelandart.org/art/1937.188) | Fatima | Has a gap, 1933–1936 | Can't tell | “1937: Likely purchased by Mrs. Ruth F. Ruggles in Vienna, Austria from "Haus & Garten"” | The seller is named, but not when it got the work. 1933–1936 are unclear. | both agree |
| [cma-172537](https://clevelandart.org/art/2015.36) | Ajinta Cave No. 19 | Has a gap, 1933–1945 | Can't tell | “Francois Gonzalez (ArtPhot), Brussels, Belgium (Purchased from his booth” | The seller has no start date. Every year is unclear. | both agree |
| [nga-168819](https://www.nga.gov/artworks/168819) | Two Women | Has a gap, 1945 | Fully documented | “Bequest 1926 to the Corcoran Gallery of Art; Stored at John Handley High School in Winchester, VA from 1942-1944” | The Corcoran got it in 1926 and still had it in 1945. The school only stored it. | both agree |
| [nga-2292](https://www.nga.gov/artworks/2292) | Costume du Mme. Dugazon Role d'Azemia | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-2300](https://www.nga.gov/artworks/2300) | Costume de Mme. St. Aubin, dans Lucette et Lucase | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-2303](https://www.nga.gov/artworks/2303) | Costume de M. de la Rive, Role de Pigmalion | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-2314](https://www.nga.gov/artworks/2314) | Costume de M. Rousseau, Role d'Hyppolite dans Phedre | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-2315](https://www.nga.gov/artworks/2315) | Adrienne le Couvreur, Role de Cornelie, dans la Mort de Pompee | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-2317](https://www.nga.gov/artworks/2317) | Costume de Mlle. Trial, Role de la Belle Arsene | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-2318](https://www.nga.gov/artworks/2318) | Costume de Mlle. Maillard, Role d'Armide | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-2326](https://www.nga.gov/artworks/2326) | Costume de Mlle. Lestut dans le solitaire de Normandie | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-2327](https://www.nga.gov/artworks/2327) | Drawing of a Lady | Has a gap, 1933–1941 | Can't tell | “Inheritance from the Estate of Peter A. B. Widener by gift through power of appointment of Joseph E. Widener, Elkins Park, 1942.” | The Widener estate is named as the earlier owner, with no start date. 1933–1941 are unclear. | both agree |
| [nga-3229](https://www.nga.gov/artworks/3229) | Antoine Odier | Has a gap, 1933–1939 | Can't tell | “Sold 12 March 1940 through (Charles Sessler, Philadelphia) to Lessing Julius Rosenwald” | The dealer has no start date, and the rules count a dealer in round brackets as an owner. 1933–1939 are unclear. The museum's note says a second set of these casts was made available “apparently in early 1940” and that Rosenwald bought each group “shortly after they were made available”. If this work is from that set (my reading, the note doesn't say), there may have been little to own before 1940. **Close call:** It was only sold “through” the dealer, so a stricter reading keeps the gap. An older key read nga-3234 that way. | both agree |
| [nga-3232](https://www.nga.gov/artworks/3232) | Charles Henry Verhuel, Count of Sevenaar (?) | Has a gap, 1933–1939 | Can't tell | “Sold 12 March 1940 through (Charles Sessler, Philadelphia) to Lessing Julius Rosenwald” | The dealer has no start date, and the rules count a dealer in round brackets as an owner. 1933–1939 are unclear. The museum's note says a second set of these casts was made available “apparently in early 1940” and that Rosenwald bought each group “shortly after they were made available”. If this work is from that set (my reading, the note doesn't say), there may have been little to own before 1940. **Close call:** It was only sold “through” the dealer, so a stricter reading keeps the gap. An older key read nga-3234 that way. | both agree |
| [nga-3234](https://www.nga.gov/artworks/3234) | Claude Bailliot | Has a gap, 1933–1939 | Can't tell | “Sold 12 March 1940 through (Charles Sessler, Philadelphia) to Lessing Julius Rosenwald” | The dealer has no start date, and the rules count a dealer in round brackets as an owner. 1933–1939 are unclear. The museum's note says a second set of these casts was made available “apparently in early 1940” and that Rosenwald bought each group “shortly after they were made available”. If this work is from that set (my reading, the note doesn't say), there may have been little to own before 1940. **Close call:** It was only sold “through” the dealer, so a stricter reading keeps the gap. An older key read nga-3234 that way. | both agree |
| [nga-33732](https://www.nga.gov/artworks/33732) | The Drawbridge | Has a gap, 1933–1945 | Can't tell | “purchased by Lessing J. Rosenwald, Philadelphia, from William H. Schab, 4 October 1946” | The seller has no start date. Every year is unclear. | both agree |
| [puam-135280](https://artmuseum.princeton.edu/collection/objects/135280) | Project for Wall Decoration | Has a gap, 1933–1945 | Can't tell | “purchased by the donors from Chantal Kiener/Jacques Fischer Gallery, Paris, in 1984” | The gallery is named, but not when it got the work. The years before 1984 are unclear, not empty. | both agree |
| [puam-21173](https://artmuseum.princeton.edu/collection/objects/21173) | Herakles | Has a gap, 1933–1936 | Can't tell | “Purchased from J. Khayat in 1937” | The seller has no start date. 1933–1936 are unclear. | both agree |
| [puam-21274](https://artmuseum.princeton.edu/collection/objects/21274) | Helmet | Has a gap, 1938–1945 | Can't tell | “from an unknown source in 1938.” | The museum bought it in 1938, so 1938–1945, the years the site calls empty, are covered. The seller is unknown and undated, so 1933–1937 are unclear. | both agree |
| [puam-21334](https://artmuseum.princeton.edu/collection/objects/21334) | Lamp (Type XXI and XXVI) | Has a gap, 1933–1938 | Can't tell | “Purchased from J. Khayat in 1939” | The seller has no start date. 1933–1938 are unclear. | both agree |
| [puam-21407](https://artmuseum.princeton.edu/collection/objects/21407) | Gaulish terra sigillata cup | Has a gap, 1933–1939 | Can't tell | “Purchased from John Khayat in 1940” | The seller has no start date. 1933–1939 are unclear. | both agree |
| [puam-21653](https://artmuseum.princeton.edu/collection/objects/21653) | Scarab depicting a bird | Has a gap, 1933–1939 | Can't tell | “Given to the Museum in 1940 by Frank Jewett Mather Jr.” | The donor has no start date. 1933–1939 are unclear. | both agree |
| [puam-22302](https://artmuseum.princeton.edu/collection/objects/22302) | Fikellura Amphora | Has a gap, 1933–1943 | Can't tell | “Purchased from the Simkhovitch Collection in 1944.” | The collection has no start date. 1933–1943 are unclear. | both agree |
| [puam-7504](https://artmuseum.princeton.edu/collection/objects/7504) | A butcher | Has a gap, 1933–1934 | Can't tell | “Purchased by Platt from Maey's 1935” | The seller has no start date. 1933 and 1934 are unclear. | both agree |
| [puam-7852](https://artmuseum.princeton.edu/collection/objects/7852) | Woman carrying two pails | Has a gap, 1933–1937 | Can't tell | “1938, Bequest of Dan Fellows Platt to Princeton University Art Museum” | The person who left it to the museum has no start date. 1933–1937 are unclear. | both agree |

## Every other label the audit does not confirm (5)

| Work | Title | The site says | The rules give | The museum's words | Why | Settled |
|---|---|---|---|---|---|---|
| [nga-12025](https://www.nga.gov/artworks/12025) | Artixan (Artisan) | Can't tell | Fully documented | “(sale, C.G. Boerner, Leipzig, May 7-9, 1928, no. 88); purchased by Lessing J. Rosenwald [1891-1979], Jenkintown, PA (Lugt 1760b); gift to NGA, 1943.” | Rosenwald bought it at the 1928 sale and gave it in 1943. Every year is covered. **Close call:** The text gives the 1928 date to the sale, not to Rosenwald. Read to the letter he is undated, and the site's Can't tell is right. | both agree |
| [nga-207504](https://www.nga.gov/artworks/207504) | Poster: Man's Head in Woman's Hair (Plakat: Mannshode i kvinnehår) | Can't tell | Has a gap, 1933–1945 | “Galerie Kornfeld, Bern, 20 June 1985; to the Epstein Family Collection, Washington; gift to NGA, 2021” | The first owner named starts in 1985. No year from 1933 to 1945 has an owner on record. **Close call:** Depends on list order, see “The rule that can be read two ways”. | both agree |
| [puam-13287](https://artmuseum.princeton.edu/collection/objects/13287) | Venus | Can't tell | Has a gap, 1938–1945 | “were sold by Mensing in 1937 (lot no. 213).” | Mensing sold it in 1937 and nobody is named after that. 1938–1945 have no owner on record. | both agree |
| [puam-135267](https://artmuseum.princeton.edu/collection/objects/135267) | Shelter Drawing: Sleeping and Reclining Figures | Can't tell | Has a gap, 1941–1942 | “Possibly Buchholz Gallery, New York, 1943; Daizell Hatfield Galleries, Los Angeles” | The first owner named starts in 1943 and the undated ones come after it in the list. 1941 and 1942 have no owner on record. **Close call:** Depends on list order, see “The rule that can be read two ways”. | builder |
| [puam-33564](https://artmuseum.princeton.edu/collection/objects/33564) | The Four Evangelists | Can't tell | Fully documented | “purchased for Dr. Mackleane; sold by Sotheby’s, London, July 6, 1988, lot 27” | Read to the letter, the 1769 buyer holds it until the 1988 sale. Nobody lives that long, so this is a weakness in the rules, not a mistake on the site. **I would keep the site's label.** | both agree |

## Same words, not drawn

These works have word for word the same text, years and site label as a wrong one above. No labeller read them as separate works, and they are not in any count.

- Same as cma-116590, cma-116593, cma-116595 (Has a gap → Can't tell), 6 more: cma-116587, cma-116588, cma-116589, cma-116591, cma-116592, cma-116594
- Same as nga-12025 (Can't tell → Fully documented), 7 more: nga-12024, nga-12026, nga-12027, nga-12028, nga-12029, nga-12030, nga-12031
- Same as nga-2292, nga-2300, nga-2303, nga-2314, nga-2315, nga-2317, nga-2318, nga-2326, nga-2327 (Has a gap → Can't tell), 50 more: nga-1835, nga-1857, nga-1859, nga-1860, nga-1861, nga-1862, nga-1863, nga-2156, nga-2282, nga-2284, nga-2285, nga-2286, nga-2287, nga-2288, nga-2289, nga-2290, nga-2291, nga-2293, nga-2294, nga-2295, nga-2296, nga-2297, nga-2298, nga-2299, nga-2301, nga-2302, nga-2304, nga-2305, nga-2306, nga-2307, nga-2308, nga-2309, nga-2310, nga-2311, nga-2312, nga-2316, nga-2319, nga-2320, nga-2321, nga-2322, nga-2323, nga-2324, nga-2325, nga-2328, nga-2329, nga-2330, nga-2331, nga-2332, nga-2334, nga-2580
- Same as nga-3229, nga-3232, nga-3234 (Has a gap → Can't tell), 8 more: nga-3225, nga-3226, nga-3227, nga-3228, nga-3230, nga-3231, nga-3233, nga-3236
- Same as puam-13287 (Can't tell → Has a gap), 6 more: puam-13277, puam-13278, puam-13279, puam-13280, puam-13288, puam-13289
- Same as puam-22302 (Has a gap → Can't tell), 1 more: puam-22303
- Same as puam-7852 (Has a gap → Can't tell), 4 more: puam-7861, puam-7862, puam-7869, puam-7870

The site already gives some copies of these same texts another label:

- nga-3229, nga-3232, nga-3234 (Has a gap): nga-3235 is Can't tell
- puam-21653 (Has a gap): puam-21597 is Can't tell, puam-21635 is Can't tell, puam-21652 is Can't tell
- puam-7852 (Has a gap): puam-7877 is Can't tell

## Checks on the audit

- Same label from both labellers: 191 of 193 (99%, range 96.3–99.7%) of the 193 texts read. The builder settled 2 differences without seeing the site's label. Each has a reason in `data/label-audit/settled.json`.
- The two labellers are the same AI model, so their agreement shows the rules are clear, not that the labels are true.
- Precision by one labeller alone: L1 91 of 120 (75.8%, range 67.4–82.6%), L2 90 of 120 (75%, range 66.6–81.9%).
- Answers whose label follows from the labeller's own years: 386 of 386 (100%, range 99–100%).
- Labeller quotes found word for word in the museum's text: 386 of 386 (100%, range 99–100%).
- Already in an older key: 38 of the 120 gaps and 4 of the 120 others. The older label is the same for all but 1: nga-3234, older key “Has a gap”, this audit “Can't tell”. The older labellers were not shown the numbered notes.
- The builder had read an earlier bug report that named some works as wrong, so settling was not fully blind for those. The two labellers had not.

What the museum's own page says about aic/110651 and three other works: `docs/label-audit/MUSEUM-LOOKUPS.md`.

The plan was fixed before any label: `data/label-audit/PROTOCOL.md`. The sheet with every text, both labels and the seed: `data/label-audit/sheet.csv`.
