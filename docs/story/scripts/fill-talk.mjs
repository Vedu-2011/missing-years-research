#!/usr/bin/env node
// Fills {{placeholders}} in story files from the computed stats (see ../talk-keys.json).
// Usage: node docs/story/scripts/fill-talk.mjs            (fills every default pair below)
//        node docs/story/scripts/fill-talk.mjs IN OUT     (one file)
// Env:   IA_READER_DIR  folder holding out/stats.json + results/agreement.json
//                       (default ~/Hackathons/_data/innovart/reader)
// Exits 1 if a placeholder has no key, a key's path is missing in the data, or a value is not a number.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const STORY_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const READER_DIR = process.env.IA_READER_DIR || join(homedir(), "Hackathons/_data/innovart/reader");
const DEFAULT_PAIRS = [
  ["TALK.md", "TALK.filled.md"],
  ["TALK-7min.md", "TALK-7min.filled.md"],
  ["TALK-6-30.md", "TALK-6-30.filled.md"],
  ["TALK-5min.md", "TALK-5min.filled.md"],
  ["slides.src.html", "slides.html"],
  ["QA.md", "QA.filled.md"],
  ["DEVPOST.md", "DEVPOST.filled.md"],
  ["FORM.md", "FORM.filled.md"],
  ["BRIEF.src.md", "BRIEF.md"],
  ["REHEARSAL.src.md", "REHEARSAL.md"],
  ["VIDEO-v2.md", "VIDEO-v2.filled.md"],
  ["cards.src.html", "cards.html"],
  ["VIDEO-v3.md", "VIDEO-v3.filled.md"],
];
const PLACEHOLDER = /\{\{\s*([a-z0-9_]+)\s*\}\}/g;
// @@asset:file.ext@@ -> data: URI of docs/story/assets/file.ext (so slides.html is one self-contained file)
const ASSET = /@@asset:([A-Za-z0-9._-]+)@@/g;
const MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", woff2: "font/woff2", svg: "image/svg+xml" };

function fail(msg) {
  console.error(`fill-talk: ${msg}`);
  process.exit(1);
}

function dig(obj, path, label) {
  let cur = obj;
  for (const step of path) {
    if (Array.isArray(cur)) {
      // array steps: integer index (negative counts from the end) or "id=<work id>"
      const found = typeof step === "string" && step.startsWith("id=") ? cur.find((x) => x && x.id === step.slice(3)) : cur.at(step);
      if (found === undefined) fail(`missing data for "${label}": no item ${JSON.stringify(step)} in the list`);
      cur = found;
      continue;
    }
    if (cur === null || typeof cur !== "object" || !(step in cur)) {
      fail(`missing data for "${label}": path ${JSON.stringify(path)} stops at ${JSON.stringify(step)}`);
    }
    cur = cur[step];
  }
  return cur;
}

function format(value, fmt, label) {
  if (fmt === "raw") return String(value);
  if (typeof value !== "number" || Number.isNaN(value)) fail(`"${label}" is not a number: ${JSON.stringify(value)}`);
  if (fmt === "int") return Math.round(value).toLocaleString("en-US");
  if (fmt === "pct1") return value.toFixed(1);
  if (fmt === "pct0") return Math.abs(value) > 0 && Math.abs(value) < 1 ? value.toFixed(1) : String(Math.round(value));
  fail(`unknown fmt "${fmt}" for "${label}"`);
}

function loadValues() {
  const spec = JSON.parse(readFileSync(join(STORY_DIR, "talk-keys.json"), "utf8"));
  const files = {};
  for (const [name, rel] of Object.entries(spec.files)) {
    const p = rel.startsWith("@repo/") ? join(STORY_DIR, "../..", rel.slice(6)) : join(READER_DIR, rel);
    if (!existsSync(p)) fail(`data file not found: ${p} (set IA_READER_DIR?)`);
    files[name] = JSON.parse(readFileSync(p, "utf8"));
  }
  const values = {};
  for (const [label, k] of Object.entries(spec.keys)) {
    const data = files[k.file] ?? fail(`"${label}" names unknown file "${k.file}"`);
    const op = k.op || "get";
    let v;
    if (op === "get") v = dig(data, k.path, label);
    else if (op === "len") v = dig(data, k.path, label).length;
    else if (op === "sum") v = k.paths.reduce((s, p) => s + dig(data, p, label), 0);
    else if (op === "ratio") { const [a, b] = k.paths.map((q) => dig(data, q, label)); v = (100 * a) / b; }
    else if (op === "wilson_lo" || op === "wilson_hi") {
      const [x, n] = k.paths.map((q) => dig(data, q, label));
      const z = 1.959964, ph = x / n, den = 1 + (z * z) / n;
      const mid = (ph + (z * z) / (2 * n)) / den, half = (z * Math.sqrt((ph * (1 - ph)) / n + (z * z) / (4 * n * n))) / den;
      v = 100 * (op === "wilson_lo" ? mid - half : mid + half);
    }
    else if (op === "sumlen") v = k.paths.reduce((s, p) => s + dig(data, p, label).length, 0);
    else fail(`unknown op "${op}" for "${label}"`);
    values[label] = format(v, k.fmt || "raw", label);
  }
  return values;
}

function fillFile(inPath, outPath, values) {
  const text = readFileSync(inPath, "utf8");
  const missing = new Set();
  const out = text.replace(PLACEHOLDER, (_, key) => {
    if (!(key in values)) { missing.add(key); return `{{${key}}}`; }
    return values[key];
  });
  const withAssets = out.replace(ASSET, (_, name) => {
    const p = join(STORY_DIR, "assets", name);
    if (!existsSync(p)) fail(`${inPath}: asset not found: ${p}`);
    const mime = MIME[name.split(".").pop().toLowerCase()] ?? fail(`unknown asset type: ${name}`);
    return `data:${mime};base64,${readFileSync(p).toString("base64")}`;
  });
  if (missing.size) fail(`${inPath}: no key in talk-keys.json for: ${[...missing].join(", ")}`);
  const used = new Set([...text.matchAll(PLACEHOLDER)].map((m) => m[1]));
  writeFileSync(outPath, withAssets);
  console.log(`filled ${used.size} placeholders: ${inPath} -> ${outPath}`);
}

// NUMBERS.md: every number used in TALK / DEVPOST / FORM / QA / VIDEO, with the data file + key it came from.
function writeNumbers(values) {
  const spec = JSON.parse(readFileSync(join(STORY_DIR, "talk-keys.json"), "utf8"));
  const SHOWN = ["TALK.md", "TALK-7min.md", "TALK-6-30.md", "TALK-5min.md", "DEVPOST.md", "FORM.md", "QA.md", "VIDEO-v2.md", "VIDEO-v3.md", "cards.src.html"];
  const usedIn = {};
  for (const f of SHOWN) {
    const p = join(STORY_DIR, f);
    if (!existsSync(p)) continue;
    for (const m of readFileSync(p, "utf8").matchAll(PLACEHOLDER)) (usedIn[m[1]] ??= new Set()).add(f.replace(".md", ""));
  }
  const cell = (x) => String(x).replace(/\|/g, "/").replace(/\s+/g, " ").slice(0, 90);
  const rows = Object.keys(usedIn).sort().map((k) => {
    const s = spec.keys[k];
    const where = s.paths ? s.paths.map((q) => q.join(".")).join(" , ") : (s.path ?? ["(list length)"]).join(".");
    return `| ${k} | ${cell(values[k])} | ${spec.files[s.file]} | ${s.op || "get"} ${cell(where)} | ${[...usedIn[k]].join(", ")} |`;
  });
  const out = [
    "# NUMBERS — where every number in the story files comes from",
    "",
    `Made by \`node docs/story/scripts/fill-talk.mjs --numbers\` on ${new Date().toISOString().slice(0, 10)}. Do not edit by hand: rerun the script.`,
    `Data folder: ${READER_DIR} (files below are relative to it; "@repo/" files are in this repo). Stats made: ${values.stats_made}.`,
    "Nothing is typed into the story files: each double-brace placeholder is read from the file and key shown here.",
    "",
    "| Placeholder | Value now | Data file | Operation + key path | Used in |",
    "|---|---|---|---|---|",
    ...rows,
    "",
  ].join("\n");
  writeFileSync(join(STORY_DIR, "NUMBERS.md"), out);
  console.log(`NUMBERS.md: ${rows.length} numbers`);
}

const values = loadValues();
const args = process.argv.slice(2);
if (args[0] === "--numbers") {
  writeNumbers(values);
} else if (args.length === 2) {
  fillFile(resolve(args[0]), resolve(args[1]), values);
} else if (args.length === 0) {
  let done = 0;
  for (const [i, o] of DEFAULT_PAIRS) {
    const inPath = join(STORY_DIR, i);
    if (!existsSync(inPath)) continue;
    fillFile(inPath, join(STORY_DIR, o), values);
    done++;
  }
  if (!done) fail("no input files found");
} else {
  fail("usage: fill-talk.mjs [IN OUT]");
}
