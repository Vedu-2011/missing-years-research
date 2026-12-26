#!/usr/bin/env node
// Writes _video/VOICE.txt. Every number is read from data/live/stats.json (+ the look-closer list), never typed.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const root = new URL("../../../", import.meta.url).pathname;
const site = JSON.parse(fs.readFileSync(path.join(root, "data/live/stats.json"), "utf8"));
const look = JSON.parse(fs.readFileSync(path.join(os.homedir(), "Hackathons/_data/innovart/reader/out/look_closer.json"), "utf8"));
const n = (x) => x.toLocaleString("en-US");
const by = Object.fromEntries(site.museums.map((m) => [m.slug, m]));
const dec = (s) => Math.round(by[s].sample.decidable_gap.pct);
const total = site.scope.reduce((a, s) => a + s.in_scope, 0);
const lines = `Museums publish who owned each artwork, and when. I wanted to see what those records say about 1933 to 1945, when the Nazi regime took art from families across Europe.
So I built Missing Years. It searches the open data of ${site.scope.length} museums. That is ${n(total)} European works.
|/|
Here is one. A tureen in Cleveland. The museum names no owner for any year from 1933 to 1945. The strip shows all thirteen years with no owner on record. A gap is not proof of wrongdoing. Many gaps are lost paperwork.
|/work/cma/149041|
AI reads each text and has to copy the exact sentence it used. If the sentence is not really there, the event is thrown out. Then plain code, not the AI, draws the timeline and picks the label.
|/method|
So far the AI has read ${n(site.ai_checked_total)} works. Of the works whose text lets me decide, ${dec("aic")} percent at Chicago and ${dec("cma")} percent at Cleveland have a gap. At the National Gallery it is ${dec("nga")} percent. The samples are small, so I give ranges and I do not rank the museums.
|/|
Here is the part you can try. Paste any museum's ownership text, and the page lays the owners on a line. I will use a real text where the museum itself mentions a seizure. This quick reader uses plain rules, no AI, and the page says so. Under the bar is the exact sentence behind every block.
|/try#example|
Only ${look.length} works get a note that says a person should look closer. A name match is never a finding. A person has to check it.
|/work/cma/141485|
You can look up any work. Works the AI has not read say so, and show only an unverified guess.
|/#search|
The data and the paper are open. Every number comes from the data, with its source and date.
|/data|
`;
fs.writeFileSync(new URL("../_video/VOICE.txt", import.meta.url), lines);
console.log("VOICE.txt written", total, site.ai_checked_total, look.length);
