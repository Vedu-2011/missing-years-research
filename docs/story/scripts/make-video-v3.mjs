#!/usr/bin/env node
// VIDEO-v3.filled.md -> docs/story/_video/missing-years-v3.mp4 (+ .srt). Needs ffmpeg, macOS `say`, Playwright, network (live scene).
// Per scene: voice (say) -> card frame on a 1920x1080 wall-colour canvas, slow zoom, burned-in caption strip -> concat -> mux.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const STORY = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const V = join(STORY, "_video"), T = join(V, "tmp3"), FR = join(V, "frames");
fs.rmSync(T, { recursive: true, force: true }); fs.mkdirSync(T, { recursive: true });
const VOICE = process.env.VOICE ?? "Samantha", RATE = process.env.RATE ?? "170", SITE = process.env.SITE ?? "https://missing-years.vercel.app";
const GAP = 0.35, TAIL = 0.6, FPS = 25;
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a]);
const dur = (f) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
// parse script
const scenes = []; for (const l of fs.readFileSync(join(STORY, "VIDEO-v3.filled.md"), "utf8").split("\n")) {
  const h = l.match(/^## (\S+) \| (\S+)/); if (h) { scenes.push({ id: h[1], frame: h[2], lines: [] }); continue; }
  if (scenes.length && l.trim()) { const [say, cap] = l.split("¦").map((x) => x.trim()); scenes.at(-1).lines.push({ say, cap: cap ?? say }); }
}
// 1) voice
for (const s of scenes) {
  let t = 0; const parts = [];
  s.lines.forEach((ln, i) => {
    const a = join(T, `${s.id}-${i}.aiff`), w = a.replace(".aiff", ".wav");
    execFileSync("say", ["-v", VOICE, "-r", RATE, "-o", a, ln.say]); ff("-i", a, "-ar", "44100", "-ac", "1", w);
    ln.start = t; ln.len = dur(w); t += ln.len + GAP; parts.push(w);
  });
  const lst = join(T, `${s.id}-list.txt`); const sil = join(T, "gap.wav"); ff("-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(GAP), sil);
  fs.writeFileSync(lst, parts.flatMap((p) => [`file '${p}'`, `file '${sil}'`]).join("\n"));
  s.dur = t + TAIL; ff("-f", "concat", "-safe", "0", "-i", lst, "-af", `apad=whole_dur=${s.dur}`, "-t", String(s.dur), join(T, `${s.id}.wav`));
}
// 2) caption strips (1920x90, opaque wall colour, text centred, wraps to two lines)
const br = await chromium.launch(); const cp = await br.newPage({ viewport: { width: 1920, height: 90 } });
const esc = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
for (const s of scenes) for (const [i, ln] of s.lines.entries()) {
  await cp.setContent(`<body style="margin:0;background:#14110e;color:#f7f3ea;font:600 33px/1.18 'Public Sans',system-ui,sans-serif;height:90px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 150px;box-sizing:border-box">${esc(ln.cap)}</body>`);
  ln.png = join(T, `${s.id}-${i}.png`); await cp.screenshot({ path: ln.png });
}
// 3) action beats: recorded by record-beat.mjs (Ask the museum drafting on the live site; real lens extension on a saved Art Institute page)
const BEAT = join(V, "beat");
for (const f of ["ask.webm", "lens.webm"]) if (!fs.existsSync(join(BEAT, f))) throw new Error("run record-beat.mjs first: missing " + f);
const live = scenes.find((s) => s.frame === "live"); if (live) live.src = join(BEAT, "ask.webm");
const lensS = scenes.find((s) => s.frame === "lens");
if (lensS) {
  lensS.src = join(BEAT, "lens.webm");
  const bp = await br.newPage({ viewport: { width: 1920, height: 990 } });
  await bp.setContent(`<body style="margin:0;background:#14110e;color:#f7f3ea;font-family:'Public Sans',system-ui,sans-serif;height:990px;display:flex;align-items:center;padding-left:170px;box-sizing:border-box"><div style="max-width:820px"><div style="font:700 26px/1 'Public Sans',system-ui;letter-spacing:.14em;color:#d9b45f;margin-bottom:28px">THE LENS · FREE CHROME EXTENSION</div><div style="font:600 64px/1.12 Georgia,serif">The same gap, on the museum's own page.</div><div style="font:400 30px/1.4 'Public Sans',system-ui;margin-top:30px;color:#cfc7b6">Real extension, running on a saved copy of the Art Institute of Chicago page for Sunset (artworks/61608). It reads only the page address.</div></div></body>`);
  lensS.bg = join(T, "lens-bg.png"); await bp.screenshot({ path: lensS.bg });
}
await br.close();
// 4) scene clips
for (const s of scenes) {
  const out = join(T, `${s.id}.mp4`), n = Math.round(s.dur * FPS);
  const inputs = ["-f", "lavfi", "-i", "color=c=0x14110e:s=1920x1080:r=25"];
  let fc, vlabel;
  if (s.frame === "live") {
    inputs.push("-i", s.src);
    fc = `[1:v]trim=start=0.4,setpts=PTS-STARTPTS,scale=1760:990,fps=${FPS},tpad=stop_mode=clone:stop_duration=30[v];[0:v][v]overlay=80:0:shortest=1[base]`;
  } else if (s.frame === "lens") {
    inputs.push("-loop", "1", "-framerate", "25", "-i", s.bg, "-i", s.src);
    fc = `[1:v]format=yuv420p[bg];[2:v]trim=start=2.5,setpts=PTS-STARTPTS,crop=390:630:1372:366,scale=470:-1,fps=${FPS},tpad=stop_mode=clone:stop_duration=30[pn];[bg][pn]overlay=1180:130:shortest=1[base]`;
  } else {
    inputs.push("-loop", "1", "-framerate", "25", "-i", join(FR, `${s.frame}.png`));
    const dir = s.id.slice(1) % 2 ? "min(zoom+0.0005,1.07)" : "if(eq(on,1),1.07,max(zoom-0.0005,1.0))";
    fc = `[1:v]scale=3520:1980,format=yuv420p[c];[0:v]format=yuv420p[bg];[bg]scale=3840:2160[bgb];[bgb][c]overlay=160:0,zoompan=z='${dir}':x='iw/2-(iw/zoom/2)':y='0':d=1:s=1920x1080:fps=${FPS}[base]`;
  }
  const nb = inputs.filter((x) => x === "-i").length; // inputs before the caption strips
  s.lines.forEach((ln) => inputs.push("-i", ln.png));
  let prev = "base"; s.lines.forEach((ln, i) => { const o = `o${i}`; fc += `;[${prev}][${i + nb}:v]overlay=0:990:enable='between(t,${ln.start.toFixed(2)},${(ln.start + ln.len + GAP).toFixed(2)})'[${o}]`; prev = o; });
  const loopIn = s.frame === "live" ? [] : [];
  ff(...inputs, "-i", join(T, `${s.id}.wav`), "-filter_complex", fc, "-map", `[${prev}]`, "-map", `${s.lines.length + nb}:a`, "-frames:v", String(n), "-r", String(FPS), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", "-c:a", "aac", "-b:a", "160k", "-t", String(s.dur), out);
}
// 5) join, fade, loudness
fs.writeFileSync(join(T, "all.txt"), scenes.map((s) => `file '${join(T, s.id + ".mp4")}'`).join("\n"));
const total = scenes.reduce((a, s) => a + s.dur, 0), final = join(V, "missing-years-v3.mp4");
ff("-f", "concat", "-safe", "0", "-i", join(T, "all.txt"), "-vf", `fade=t=in:d=0.4,fade=t=out:st=${(total - 0.8).toFixed(2)}:d=0.8`, "-af", `loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st=${(total - 0.8).toFixed(2)}:d=0.8`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", final);
// srt
const ts = (x) => { const h = Math.floor(x / 3600), m = Math.floor((x % 3600) / 60), r = (x % 60).toFixed(3).replace(".", ","); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${r.padStart(6, "0")}`; };
let off = 0, n = 1, srt = ""; for (const s of scenes) { for (const ln of s.lines) srt += `${n++}\n${ts(off + ln.start)} --> ${ts(off + ln.start + ln.len)}\n${ln.cap}\n\n`; off += s.dur; }
fs.writeFileSync(join(V, "missing-years-v3.srt"), srt);
const marks = []; off = 0; for (const s of scenes) { marks.push(`${s.id} ${s.frame} starts ${off.toFixed(1)}s`); off += s.dur; }
console.log(marks.join("\n")); console.log("final duration", dur(final).toFixed(1), "s");
