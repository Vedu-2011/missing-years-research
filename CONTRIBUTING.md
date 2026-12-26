# Contributing

## Report a wrong label (provenance researchers: this is the most useful thing you can send)
Open a GitHub issue titled `Wrong label: <museum> <accession number>`, or email vmellamputi3@gmail.com. Please include:
1. The museum and the accession number (or the work's page on the site).
2. What the label says now, and what you think it should be.
3. The reason, ideally the museum's own published sentence or a public record. Please do not send anything confidential.

Every correction is checked against the museum's published text. If the label is wrong I fix the reader and rerun, and I list the
change in the dataset's version notes. A label never claims who owned a work; it only describes what a museum published.

## Code
- `npm test`, `npm run typecheck` and `npm run build` must pass.
- Keep the wording plain. Never add wording that says a gap proves looting.
- Use only museum-published names. No personal data.
- Never commit API keys; use environment variables.
