// Builds docs/chapter/POSTER.html and POSTER.pdf (36 x 24 in, landscape).
// Every number is read from the repo's data files at build time; nothing is typed in.
// Usage (from the repo root): node docs/chapter/tools/poster.cjs
// Needs: playwright (InnovArt node_modules) and qrcode (QR_MOD, default /tmp/ia9qr/node_modules/qrcode).
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../..');
const OUT_DIR = path.resolve(__dirname, '..');
const SITE = 'https://missing-years.vercel.app';
const PLAYWRIGHT = process.env.PLAYWRIGHT_MOD || 'playwright';
const QR_MOD = process.env.QR_MOD || '/tmp/ia9qr/node_modules/qrcode';
const EXAMPLE_ID = 'cma-120924';
const WINDOW = Array.from({ length: 13 }, (_, i) => 1933 + i);

const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const manifest = readJson('public/data/manifest.json');
const stats = readJson('data/live/stats.json');
const meta = readJson('data/live/meta.json');

const NAMES = { aic: 'Art Institute of Chicago', cma: 'Cleveland Museum of Art', nga: 'National Gallery of Art',
  rijks: 'Rijksmuseum', puam: 'Princeton University Art Museum', mia: 'Minneapolis Institute of Art' };
const SHORT = { aic: 'Chicago', cma: 'Cleveland', nga: 'Washington (NGA)', rijks: 'Rijksmuseum', puam: 'Princeton', mia: 'Minneapolis (Mia)' };

const fmt = (n) => Number(n).toLocaleString('en-US');
const pct = (x) => Number(x).toFixed(1);
const range = (o) => `${pct(o.lo)}–${pct(o.hi)}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function parseCsvLine(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur); return out;
}
function rowsFor(file, id) {
  const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
  const head = parseCsvLine(lines[0]);
  return lines.filter((l) => l.startsWith(id + ',')).map((l) => Object.fromEntries(parseCsvLine(l).map((v, i) => [head[i], v])));
}

function parseCsv(text) {
  const rows = []; let row = []; let cur = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
function countNameMatches() {
  const [head, ...rows] = parseCsv(fs.readFileSync(path.join(ROOT, 'public/data/works-checked.csv'), 'utf8'));
  const col = head.indexOf('name_check_count');
  if (rows.filter((r) => r.length > 1).length !== manifest.works_checked) throw new Error('works-checked.csv row count does not match manifest');
  return rows.filter((r) => Number(r[col]) > 0).length;
}

// ---------- numbers ----------
const museums = stats.museums.map((m) => ({ ...m, name: NAMES[m.slug], short: SHORT[m.slug] }));
const samples = museums.map((m) => m.sample);
const sampleTotal = samples.reduce((a, s) => a + s.n, 0);
const minMax = (key) => {
  const v = samples.map((s) => s[key].pct);
  return [Math.min(...v), Math.max(...v)];
};
const [cantMin, cantMax] = minMax('cant_tell');
const [gapMin, gapMax] = minMax('gap');
const gapWholeK = samples.reduce((a, s) => a + s.gap_whole.k, 0);
const gapK = samples.reduce((a, s) => a + s.gap.k, 0);
const seizureQuoted = manifest.by_seizure_check_checked.quoted;
const seizureCheckWording = manifest.by_seizure_check_checked.check_wording;
const meth = stats.method;
const key = stats.validation.answer_key;
const keyGap = key.by_label.find((b) => b.label === 'Has a gap');
const cmaList = stats.cma_flags;
const puam = stats.own_lists.find((l) => l.slug === 'puam').compare;
const agreeOther = stats.museum_agreement;
const prior = stats.prior_work;
const seizureEx = stats.seizure.find((x) => x.museum === 'aic' && x.object_id === '100226');
if (!seizureEx) throw new Error('seizure example missing');

// Writing Casket example: its own timeline rows and source sentence.
const exTimeline = rowsFor('public/data/timeline.csv', EXAMPLE_ID).filter((r) => r.path === 'ai');
const exEvent = rowsFor('public/data/events.csv', EXAMPLE_ID)[0];
const exWork = rowsFor('public/data/works-checked.csv', EXAMPLE_ID)[0];
// Name matches counted from the released file (stats.json validation.names.works_with_match counts differently).
const nameMatchWorks = countNameMatches();
if (exTimeline.length !== WINDOW.length || !exEvent || !exWork) throw new Error('example work rows missing');

// ---------- pieces ----------
const COLORS = { documented: '#3d6b7a', gap: '#9c3a1f', seizure: '#d49a2a', cant_tell: '#ddd2bf' };
const LABELS = { documented: 'Fully documented', gap: 'Has a gap', seizure: 'Mentions seizure or forced sale', cant_tell: "Can't tell" };

function stackedBars() {
  const W = 1500; const rowH = 82; const labelW = 330; const barW = W - labelW - 20;
  const rows = museums.map((m, i) => {
    const s = m.sample; const y = i * rowH + 10; let x = labelW;
    const segs = ['documented', 'gap', 'seizure', 'cant_tell'].map((k) => {
      const w = (s[k].k / s.n) * barW; const r = `<rect x="${x}" y="${y}" width="${Math.max(w, 0)}" height="60" fill="${COLORS[k]}"/>`;
      const lbl = w > 70 ? `<text x="${x + w / 2}" y="${y + 40}" text-anchor="middle" class="seg ${k === 'cant_tell' ? 'dark' : ''}">${pct(s[k].pct)}%</text>` : '';
      x += w; return r + lbl;
    }).join('');
    return `<text x="${labelW - 18}" y="${y + 28}" text-anchor="end" class="mname">${esc(m.short)}</text>
      <text x="${labelW - 18}" y="${y + 54}" text-anchor="end" class="mn">n = ${s.n}</text>${segs}`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${museums.length * rowH + 20}" class="bars" role="img" aria-label="Share of each label in each museum's random sample">${rows}</svg>`;
}

function rangeTable() {
  const body = museums.map((m) => {
    const s = m.sample;
    return `<tr><td>${esc(m.short)}</td><td class="num">${s.n}</td><td class="num"><b>${pct(s.gap.pct)}</b> <span>${range(s.gap)}</span></td>
      <td class="num">${pct(s.gap_between.pct)} <span>${range(s.gap_between)}</span></td>
      <td class="num">${pct(s.cant_tell.pct)} <span>${range(s.cant_tell)}</span></td>
      <td class="num">${pct(s.decidable_gap.pct)} <span>${range(s.decidable_gap)}</span></td></tr>`;
  }).join('');
  return `<table class="ranges"><thead><tr><th>Museum</th><th class="num">n</th><th class="num">Has a gap</th>
    <th class="num">Gap, owner named in other years</th><th class="num">Can't tell</th><th class="num">Gap, among works that could be decided</th></tr></thead>
    <tbody>${body}</tbody></table>`;
}

function yearStrip() {
  const cells = exTimeline.map((r) => {
    const owned = r.status === 'owned';
    return `<div class="yr ${owned ? 'own' : 'none'}"><b>${r.year}</b><span>${owned ? 'owner on record' : 'no record'}</span></div>`;
  }).join('');
  return `<div class="strip">${cells}</div>`;
}

const legend = Object.keys(LABELS).map((k) => `<span class="lg"><i style="background:${COLORS[k]}"></i>${LABELS[k]}</span>`).join('');

// ---------- page ----------
async function build() {
  const QRCode = require(QR_MOD);
  const qrSvg = await QRCode.toString(SITE, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1d1b18', light: '#00000000' } });

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Missing Years — poster</title><style>
@page{size:36in 24in;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{width:36in;height:24in;background:#f6f1e7;color:#1d1b18;font-family:"Iowan Old Style",Georgia,serif;font-size:23pt;line-height:1.28;overflow:hidden}
.page{display:grid;grid-template-rows:auto 1fr auto;height:24in;padding:.6in .8in .45in}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:1in;padding-bottom:.28in}
h1{font-size:100pt;line-height:.95;margin:0;letter-spacing:-1.5pt}
.sub{font-size:38pt;line-height:1.12;margin:.12in 0 0;max-width:22in}
.by{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:21pt;text-align:right;color:#4a443b;line-height:1.5}
.warn{background:#1d1b18;color:#f6f1e7;border-radius:.18in;padding:.22in .35in;font-size:24pt;margin-top:.12in;text-align:left}
main{display:grid;grid-template-columns:10.6in 13.6in 9.3in;gap:.45in;min-height:0}
section{background:#fffdf8;border-radius:.25in;padding:.32in .4in;box-shadow:0 6px 22px rgba(60,45,20,.08);margin-bottom:.3in}
.col{display:flex;flex-direction:column}
.col section:last-child{flex:1;margin-bottom:0}
h2{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:32pt;margin:0 0 .1in;letter-spacing:-.3pt}
h3{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:24pt;margin:.16in 0 .06in}
p{margin:.1in 0}
.big{display:grid;grid-template-columns:1fr 1fr;gap:.15in;margin:.14in 0 0}
.big div{background:#efe7d8;border-radius:.16in;padding:.12in .18in}
.big b{display:block;font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:48pt;line-height:1}
.big span{font-size:18pt;line-height:1.2;display:block;margin-top:.06in}
ul.scope{list-style:none;padding:0;margin:.1in 0;font-size:22pt}
ul.scope li{display:flex;justify-content:space-between;padding:.05in .12in}
ul.scope li:nth-child(odd){background:#f4eee3;border-radius:.08in}
.flow{display:flex;flex-direction:column;gap:.1in;margin-top:.08in}
.step{display:grid;grid-template-columns:.62in 1fr;gap:.18in;align-items:start;background:#f4eee3;border-radius:.16in;padding:.1in .16in}
.step i{font-style:normal;font-family:"Avenir Next","Helvetica Neue",sans-serif;font-weight:700;font-size:30pt;background:#1d1b18;color:#f6f1e7;border-radius:50%;width:.62in;height:.62in;display:flex;align-items:center;justify-content:center}
.step b{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:22pt;display:block}
.step span{font-size:19pt;line-height:1.24;display:block}
.two{display:grid;grid-template-columns:1fr 1fr;gap:.14in;margin-top:.08in}
.two div{background:#fffdf8;border-radius:.1in;padding:.06in .1in;font-size:18pt;line-height:1.25}
.bars{width:100%;margin:.1in 0 0}
.bars .mname{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:27px;font-weight:600;fill:#1d1b18}
.bars .mn{font-size:21px;fill:#5a5246}
.bars .seg{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:24px;font-weight:600;fill:#fff}
.bars .seg.dark{fill:#3b342a}
.legend{display:flex;flex-wrap:wrap;gap:.1in .35in;font-size:20pt;margin:.05in 0 .1in}
.lg i{display:inline-block;width:.32in;height:.32in;border-radius:.06in;vertical-align:-.05in;margin-right:.1in}
.takeaways{display:grid;grid-template-columns:1fr 1fr 1fr;gap:.15in;margin:.1in 0 .05in}
.takeaways div{background:#efe7d8;border-radius:.16in;padding:.12in .18in;font-size:19pt;line-height:1.25}
.takeaways b{display:block;font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:38pt;line-height:1.05;margin-bottom:.05in}
table{border-collapse:collapse;width:100%;font-size:20pt}
th{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:16.5pt;text-align:left;padding:.07in .1in;background:#efe7d8;line-height:1.15;vertical-align:bottom}
td{padding:.03in .1in;vertical-align:top}
tbody tr:nth-child(even) td{background:#f7f2e8}
td.num,th.num{text-align:right}
td.num span{color:#6a6152;font-size:15pt;margin-left:.08in;white-space:nowrap}
td.num{white-space:nowrap}
.note{font-size:17pt;color:#4a443b;line-height:1.3}
.strip{display:grid;grid-template-columns:repeat(13,1fr);gap:.05in;margin:.15in 0 .1in}
.yr{border-radius:.08in;padding:.08in .02in;text-align:center;font-family:"Avenir Next","Helvetica Neue",sans-serif}
.yr b{display:block;font-size:17pt}
.yr span{display:block;font-size:11pt;line-height:1.1}
.yr.none{background:#9c3a1f;color:#fff}
.yr.own{background:#3d6b7a;color:#fff}
blockquote{margin:.06in 0;padding:.08in .16in;background:#f4eee3;border-radius:.12in;font-style:italic;font-size:19pt}
.val td:first-child{width:62%}
ul.limits{padding-left:.32in;margin:.03in 0;font-size:19pt;line-height:1.24}
ul.limits li{margin:.04in 0}
.qr{display:grid;grid-template-columns:2.7in 1fr;gap:.3in;align-items:center;margin-top:.05in}
.qr svg{width:2.7in;height:2.7in;display:block}
.qr p{font-size:18pt;margin:.06in 0}
.url{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-weight:700;font-size:25pt;word-break:break-all}
footer{font-family:"Avenir Next","Helvetica Neue",sans-serif;font-size:12.5pt;color:#5a5246;line-height:1.3;padding-top:.15in}
</style></head><body><div class="page">
<header>
  <div>
    <h1>Missing Years</h1>
    <p class="sub">Which museum artworks have no recorded owner for some year between 1933 and 1945?</p>
  </div>
  <div class="by">Vedhanth · InnovArt 2027<br>Museum data pulled ${esc(stats.pulled_at)} · numbers built ${esc(stats.generated_at)}
    <div class="warn">A gap is not proof of wrongdoing. It means the museum's published text names no owner for those years.</div>
  </div>
</header>
<main>
<div class="col">
  <section>
    <h2>The question</h2>
    <p>Museums publish who owned each artwork and when. For European works, 1933–1945 matters most: the 1998 Washington Principles and US museum guidelines ask museums to find and publish gaps in those years. In the text museums already publish, how often is a year missing an owner, and how often is the text too vague to say?</p>
    <div class="big">
      <div><b>${fmt(manifest.works_all)}</b><span>European works made before 1946 with an ownership text</span></div>
      <div><b>${museums.length}</b><span>museums, official open data only</span></div>
      <div><b>${fmt(manifest.works_checked)}</b><span>works read by two separate readers</span></div>
      <div><b>${fmt(sampleTotal)}</b><span>works in random samples for the rates</span></div>
    </div>
  </section>
  <section>
    <h2>How it works</h2>
    <div class="flow">
      <div class="step"><i>1</i><div><b>Read the museum's own text</b><span>Only the published ownership history. No scraping.</span></div></div>
      <div class="step"><i>2</i><div><b>Two readers pull out owners and dates</b>
        <div class="two"><div>A rule parser using punctuation and keywords</div><div>Claude, which must copy the exact sentence; if it is not found word for word, the event is dropped</div></div></div></div>
      <div class="step"><i>3</i><div><b>Plain code builds a year table</b><span>Each year 1933–1945 becomes owner on record, unclear, or no record.</span></div></div>
      <div class="step"><i>4</i><div><b>Fixed rules give one label</b><span>Seizure mention (quoted from the museum) → Has a gap → Can't tell → Fully documented.</span></div></div>
      <div class="step"><i>5</i><div><b>Both readers must agree</b><span>If not, a third AI reading breaks the tie, or the work becomes Can't tell.</span></div></div>
    </div>
  </section>
  <section>
    <h2>One real example</h2>
    <p><b>${esc(exWork.title)}</b>, ${esc(exWork.artist)}, ${esc(exWork.date_made)} · ${esc(NAMES[exWork.museum.toLowerCase()])}. Label: <b>${esc(exWork.label)}</b> (${esc(exWork.label_how)}).</p>
    ${yearStrip()}
    <blockquote>“${esc(exEvent.source_sentence)}”</blockquote>
    <p class="note" style="margin:0">The museum's text names no owner for ${exWork.gap_years.split(';')[0]}–${exWork.gap_years.split(';').slice(-1)[0]}. That is a question to ask the museum, not an answer.</p>
  </section>
</div>

<div class="col">
  <section>
    <h2>What I found in random samples</h2>
    <p class="note">Works made 1500–1945, leaving out works the museum's text shows with one holder for all of 1933–45. Bars show the share of each label in each sample.</p>
    <div class="legend">${legend}</div>
    ${stackedBars()}
    <div class="takeaways">
      <div><b>${pct(cantMin)}–${pct(cantMax)}%</b>of each sample is Can't tell: the text is too vague to place an owner in every year.</div>
      <div><b>${pct(gapMin)}–${pct(gapMax)}%</b>of each sample has a year with no owner on record.</div>
      <div><b>${gapWholeK} of ${gapK}</b>sampled gaps have no owner on record for any of the 13 years. That usually means the record starts after the war.</div>
    </div>
    <h3>Each rate with its 95% range</h3>
    ${rangeTable()}
    <p class="note">Percent of each sample; the smaller numbers beside it are the 95% range (Wilson). "Could be decided" means Fully documented, Has a gap or seizure mention. Can't tell rates differ a lot by museum, so raw gap rates are not a ranking of museums.</p>
    <h3>When the museum's own text says it</h3>
    <p class="note" style="margin-top:0">${seizureQuoted} checked works quote seizure or forced-sale words from the museum's own text (${seizureCheckWording} more is marked for a wording check). One of them:</p>
    <blockquote>“${esc(seizureEx.quote)}”</blockquote>
    <p class="note">${esc(seizureEx.title)}, ${esc(seizureEx.artist)}, ${esc(seizureEx.date_made)} · ${esc(NAMES[seizureEx.museum])} · ${esc(seizureEx.url)}</p>
  </section>
</div>

<div class="col">
  <section>
    <h2>How far to trust it</h2>
    <table class="val"><tbody>
      <tr><td>Two readers agree, ${meth.heldout_n} held-out works (Chicago, Cleveland, NGA)</td><td class="num"><b>${meth.label_agree}/${meth.heldout_n}</b><span>${pct(meth.label_agree_pct)}%, κ ${meth.kappa}</span></td></tr>
      <tr><td>… only where either reader gave a definite label</td><td class="num"><b>${meth.definite_agree}/${meth.definite_n}</b></td></tr>
      <tr><td>Final label vs an AI + rules answer key (not a human expert)</td><td class="num"><b>${key.agree}/${key.n}</b><span>${pct(key.pct)}%, range ${pct(key.lo)}–${pct(key.hi)}</span></td></tr>
      <tr><td>"Has a gap" labels the key agreed with</td><td class="num"><b>${keyGap.agrees}/${keyGap.said}</b></td></tr>
      ${agreeOther.map((a) => `<tr><td>Two readers agree, ${esc(SHORT[a.slug])} (rules not built on it)</td><td class="num"><b>${a.agree}/${a.n}</b><span>${pct(a.pct)}%, κ ${a.kappa}</span></td></tr>`).join('')}
    </tbody></table>
    <h3>The museums' own lists</h3>
    <p class="note">Of ${fmt(cmaList.listed_in_scope)} works on Cleveland's Nazi-era research list, ${cmaList.gap_or_seizure} (${pct(stats.own_lists.find((l) => l.slug === 'cma').compare.gap_or_seizure.pct)}%, range ${pct(cmaList.gap_or_seizure_lo)}–${pct(cmaList.gap_or_seizure_hi)}) show a gap or seizure mention; ${cmaList.not_flagged_gap_or_seizure} of ${cmaList.not_flagged_n} random unlisted works do. At Princeton, ${puam.gap_or_seizure.k} of ${puam.gap_or_seizure.n} comparable listed works vs ${puam.versus.gap_or_seizure.k} of ${puam.versus.n} unlisted; the difference (${puam.versus.diff_lo} to +${puam.versus.diff_hi} points) includes zero. Listed works have been researched, so their text is fuller or carefully hedged: the lists and this tool measure different things.</p>
  </section>
  <section>
    <h2>Limits</h2>
    <ul class="limits">
      <li>No human expert answer key yet. Checks are AI, code rules and my own review; I am not a provenance expert.</li>
      <li>Published text only. A gap may be filled in the museum's files.</li>
      <li>Most works are Can't tell, and the works that can be decided may differ from the rest.</li>
      <li>Rules were shaped on Chicago, Cleveland and NGA text, so they travel less well to other museums.</li>
      <li>Name matches (${fmt(nameMatchWorks)} checked works name someone on a public list) mean a name is on a list, nothing more.</li>
      <li>The tool never says looted or stolen in its own voice. Seizure labels quote the museum's own sentence.</li>
    </ul>
  </section>
  <section>
    <h2>See it, use the data</h2>
    <div class="qr">${qrSvg}<div>
      <p class="url">${SITE.replace('https://', '')}</p>
      <p>Every work links to the museum's page. The data page has ${fmt(manifest.works_all)} works, ${fmt(manifest.event_rows)} ownership events and ${fmt(manifest.timeline_rows)} year rows, with a codebook and checksums (labels CC BY 4.0).</p>
      <p class="note">I'd love to hear from provenance researchers: what would make this useful to you?</p>
    </div></div>
  </section>
</div>
</main>
<footer>
Sources: open data of the ${museums.map((m) => m.name).join(', ')} (${meta.sources.map((s) => s.url).join(' · ')}), pulled ${esc(stats.pulled_at)}. Numbers: public/data/manifest.json and data/live/stats.json, read by docs/chapter/tools/poster.cjs on ${esc(stats.generated_at)}; example from public/data/timeline.csv and events.csv. 95% ranges are Wilson intervals.
Prior work: Mariani (2023), Structured Provenance Events Dataset from the Art Institute of Chicago, ${esc(prior.source)}: ${fmt(prior.records)} AIC records turned into events, no gap labels. References: Washington Conference Principles on Nazi-Confiscated Art (1998); AAM Guidelines Concerning the Unlawful Appropriation of Objects During the Nazi Era (1999, amended 2001).
Built with Claude Code (Anthropic) and Claude (Sonnet) as the AI reader. Name lists: ERR Project owner list; 1946 OSS ALIU Red Flag Names.
</footer>
</div></body></html>`;

  const htmlPath = path.join(OUT_DIR, 'POSTER.html');
  fs.writeFileSync(htmlPath, html);
  const { chromium } = require(PLAYWRIGHT);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 3456, height: 2304 } });
  await page.goto('file://' + htmlPath);
  const overflow = await page.evaluate(() => {
    const issues = [];
    document.querySelectorAll('section, .page, main').forEach((el) => {
      if (el.scrollHeight > el.clientHeight + 2) issues.push(`${el.tagName}.${el.className} ${el.scrollHeight}>${el.clientHeight}`);
    });
    const b = document.querySelector('footer').getBoundingClientRect().bottom;
    if (b > 24 * 96) issues.push(`footer bottom ${Math.round(b)} > ${24 * 96}`);
    return issues;
  });
  await page.pdf({ path: path.join(OUT_DIR, 'POSTER.pdf'), width: '36in', height: '24in', printBackground: true, preferCSSPageSize: true });
  await page.screenshot({ path: path.join(OUT_DIR, 'POSTER-preview.png') });
  await browser.close();
  console.log(overflow.length ? 'OVERFLOW: ' + overflow.join(' | ') : 'layout ok: nothing overflows');
}

build().catch((e) => { console.error(e); process.exit(1); });
