# Ask the museum contact check

Checked December 20, 2026 against `origin/main` at `21840fd`. The work page takes its recipient and source link from `lib/museums.ts`. `components/AskMuseum.tsx` passes the recipient to `lib/ask/draft.ts`, and `components/AskMuseumDraft.tsx` displays the draft. A match means the configured mailbox was visible on a museum page for the corresponding research or collection office. This check used published contact information and tested draft generation locally.

| Museum | Address in code | Address on official page | Match | Official source |
| --- | --- | --- | --- | --- |
| Art Institute of Chicago | `provenance@artic.edu` | `provenance@artic.edu` | Yes | [Contact](https://www.artic.edu/visit/contact), [Provenance Research](https://www.artic.edu/collection/provenance-research) |
| Cleveland Museum of Art | `ProvenanceResearch@clevelandart.org` | `ProvenanceResearch@clevelandart.org` | Yes | [Nazi-Era Provenance](https://www.clevelandart.org/about-collection/nazi-era-provenance), the destination of the URL in code |
| National Gallery of Art | `curatorial-records@nga.gov` | Unverified. The official page identifies Curatorial Records but displays a protected email link in the available reader. | No confirmed match | [Contact Us](https://www.nga.gov/contact-us), [Paintings research, Curatorial records](https://www.nga.gov/research/collecting-areas/paintings) |
| Rijksmuseum | `null` | `provenance@rijksmuseum.nl` | No | [Second World War provenance research, Research practice](https://www.rijksmuseum.nl/en/research/our-research/overarching/second-world-war-provenance-research/research-practice) |
| Princeton University Art Museum | `null` | The named curator's address on the official page (not repeated here) | No | [Nazi Era Provenance Research](https://artmuseum.princeton.edu/art/our-collections/provenance-and-collections-research/nazi-era-provenance-research), which names the Curator of Provenance as the contact |
| Minneapolis Institute of Art | `null` | `europe@artsmia.org` for European Art department inquiries. `collectionsdata@artsmia.org` for corrections or additional information about an object. | No | [Department of European Art](https://new.artsmia.org/art-artists/curatorial-departments/department-of-european-art), [Bavaria collection record](https://collections.artsmia.org/art/1184), [Researching Provenance at Mia](https://new.artsmia.org/art-artists/managing-mias-collection/researching-provenance-at-mia) |

The National Gallery site returned HTTP 403 in a direct headless browser. An independent reference prints the configured address, while the official page visible to the reader confirms the department and conceals the mailbox. The address assertions pin Chicago and Cleveland, the two configured addresses verified directly. [Vermeer provenance reference](https://www.essentialvermeer.com/references/provenance.html)

### Draft length and follow-up fixes

The length check sorts by the original provenance text length among the 11,504 checked live records that actually offer an inquiry. Fully documented, seizure and unchecked records lack an Ask button. All 20 selected works are NGA records. The regression test uses a reserved example recipient so it exercises the cap independently of the museum's contact setting. With the current app recipient, the `mailto:` URL contains the recipient, encoded subject and encoded body with CRLF line breaks. Fourteen of those URLs are emitted, from 989 to 1,783 characters. The other six would be 1,813 to 1,918 characters and therefore offer the copy fallback under the app's 1,800-character cap. No URL in this set reaches 2,000 characters. By encoded length, the largest draft across all eligible records with configured addresses would be 2,114 characters for `nga/62353`, so the cap matters even with a short source record.

1. Set the Rijksmuseum and Princeton contact fields and source links to the published contacts above. Update the existing Rijksmuseum browser expectation in the same change.
2. Confirm the National Gallery's exact address in a regular browser before pinning it. Keep the current address marked unverified in this audit until then.
3. Use Mia's European Art mailbox for European collection research questions if the contact policy allows a departmental address. Mia's provenance guide welcomes information and gives no dedicated provenance mailbox. Its collections data mailbox is explicitly for object record corrections or additions.
4. Use Cleveland's current canonical source URL. If opening a mail app should work on more long drafts, shorten the quoted excerpts to fit the full encoded URL, and keep the complete draft available to copy. Keep the cap on the encoded URL.

### How to test

- Run `npm test -- tests/ask-addresses.test.ts tests/ask-draft.test.ts`.
- In a live-data build, open `/work/nga/41581` and `/work/nga/19` and expand **Ask the museum** on each. The first has an email-app link. The second shows the length notice and copy button. Inspect the link without activating it to verify the draft without sending anything.
