// Backup demo video: VOICE.txt -> macOS `say` per block -> Playwright recording timed to each block -> ffmpeg mux + .srt
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const dir = new URL("../_video/", import.meta.url).pathname, tmp = path.join(dir, "tmp");
fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const VOICE = process.env.VOICE ?? "Samantha", RATE = process.env.RATE ?? "165", BASE = "http://localhost:3061";
const lines = fs.readFileSync(path.join(dir, "VOICE.txt"), "utf8").split("\n").filter(Boolean);
const blocks = []; let text = [];
for (const l of lines) { if (l.startsWith("|")) { blocks.push({ text: text.join(" "), page: l.slice(1, -1) }); text = []; } else text.push(l); }
const dur = (f) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
blocks.forEach((b, i) => {
  const f = path.join(tmp, `b${i}.aiff`); execFileSync("say", ["-v", VOICE, "-r", RATE, "-o", f, b.text]);
  const w = f.replace(".aiff", ".wav"); execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", f, "-ar", "44100", "-ac", "1", w]);
  b.wav = w; b.sec = dur(w) + 0.6; // 0.6 s breath after each block
});
// silence-padded audio so each block lasts exactly b.sec
const list = []; blocks.forEach((b, i) => {
  const p = path.join(tmp, `p${i}.wav`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", b.wav, "-af", `apad=whole_dur=${b.sec}`, "-t", String(b.sec), p]); list.push(`file '${p}'`);
});
fs.writeFileSync(path.join(tmp, "list.txt"), list.join("\n"));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(tmp, "list.txt"), path.join(dir, "voice.wav")]);
// record the screen
const br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: tmp, size: { width: 1280, height: 720 } } });
const p = await ctx.newPage(); const hide = () => p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
const t0 = Date.now(); const elapsed = () => (Date.now() - t0) / 1000; let at = 0;
for (const [i, b] of blocks.entries()) {
  const start = at; at += b.sec;
  const [pg, hash] = b.page.split("#");
  if (!p.url().endsWith(pg) || i === 0) await p.goto(BASE + pg, { waitUntil: "networkidle" });
  await hide();
  if (hash === "search") {
    const box = p.locator("input[type=search]").first(); await box.fill("tureen"); await p.waitForTimeout(1200);
    await box.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 100));
  } else if (hash === "example") {
    await p.getByRole("button", { name: "The museum mentions a seizure" }).click(); await p.waitForTimeout(1500);
    await p.locator("#result").evaluate((e) => e.scrollIntoView({ block: "start" })).catch(() => {});
  } else {
    // slow scroll down the page over the block, so the viewer sees more than the top
    const h = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const room = Math.max(0, at - elapsed() - 1.5), steps = Math.floor(room * 4);
    for (let s = 1; s <= steps; s++) { await p.evaluate(([y]) => window.scrollTo(0, y), [Math.min(h, 500) * s / steps]); await p.waitForTimeout(250); }
  }
  const wait = at - elapsed(); if (wait > 0) await p.waitForTimeout(wait * 1000);
}
const vf = await p.video().path(); await ctx.close(); await br.close();
// captions (.srt)
const ts = (s) => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = (s % 60).toFixed(3).replace(".", ","); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${x.padStart(6, "0")}`; };
let c = 0, srt = ""; blocks.forEach((b, i) => { srt += `${i + 1}\n${ts(c)} --> ${ts(c + b.sec - 0.3)}\n${b.text}\n\n`; c += b.sec; });
fs.writeFileSync(path.join(dir, "missing-years-demo.srt"), srt);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", vf, "-i", path.join(dir, "voice.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-c:a", "aac", "-shortest", path.join(dir, "missing-years-demo.mp4")]);
console.log("blocks", blocks.length, "audio sec", at.toFixed(1), "final", dur(path.join(dir, "missing-years-demo.mp4")).toFixed(1));
