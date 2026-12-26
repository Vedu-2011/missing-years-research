#!/usr/bin/env node
// Counts the SPOKEN words of the timed talk files and prints the time at 150 words a minute.
// Spoken = every line that is not a heading (#), a stage direction (> ...), a rule (---) or blank.
// A line "DEMO: 45s" adds that many seconds for the live click-through (not counted as words).
// Usage: node docs/story/scripts/talk-timing.mjs   (run fill-talk first). Exits 1 if a file is >10 s off its target.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const STORY_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WPM = 150;
const FILES = [["TALK-5min.filled.md", 300], ["TALK-6-30.filled.md", 390], ["TALK-7min.filled.md", 420]];
let bad = false;

for (const [file, target] of FILES) {
  if (!existsSync(join(STORY_DIR, file))) { console.log(`${file}: missing (run fill-talk.mjs)`); bad = true; continue; }
  const text = readFileSync(join(STORY_DIR, file), "utf8");
  let words = 0, demo = 0;
  const perBeat = [];
  let beat = "start", beatWords = 0;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const d = line.match(/^DEMO:\s*(\d+)s/);
    if (d) { demo += Number(d[1]); continue; }
    if (line.startsWith("## ")) { perBeat.push([beat, beatWords]); beat = line.slice(3, 40); beatWords = 0; continue; }
    if (!line || line.startsWith("#") || line.startsWith(">") || line.startsWith("---")) continue;
    const spoken = line.replace(/\*\*\[[^\]]*\]\*\*/g, "").replace(/\*\(.*?\)\*/g, "").replace(/[*_`]/g, "");
    const n = (spoken.match(/[A-Za-z0-9$%'’.,-]+/g) || []).filter((w) => /[A-Za-z0-9]/.test(w)).length;
    words += n; beatWords += n;
  }
  perBeat.push([beat, beatWords]);
  const secs = Math.round((words / WPM) * 60 + demo);
  const m = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const off = secs - target;
  console.log(`${file}: ${words} words + ${demo}s demo = ${m(secs)} (target ${m(target)}, ${off >= 0 ? "+" : ""}${off}s)`);
  if (Math.abs(off) > 10) bad = true;
}
process.exitCode = bad ? 1 : 0;
