# PERF — Lighthouse 13.9 on the production build (`next build` + `next start`, port 3060), Dec 18 2026
Scores: performance / accessibility / best practices / SEO. Sample-data build. Mobile = Lighthouse's default phone profile.

| Page | Before (mobile) | Before (desktop) | After (mobile) | After (desktop) |
|---|---|---|---|---|
| / | 100/100/100/100 | 100/100/100/100 | 99/100/100/100 | 100/100/100/100 |
| /try | 85/100/100/100 | 100/100/100/100 | 99/100/100/100 | 100/100/100/100 |
| /work/aic/S-101 | 84/100/100/100 | 100/100/100/100 | 94/100/100/100 | 100/100/100/100 |
| /data | 100/100/100/100 | 100/100/100/100 | 84–100/100/100/100 | 100/100/100/100 |
| /method | 99/100/100/100 | 100/100/100/100 | 100/100/100/100 | 100/100/100/100 |

## Honest reading
- Accessibility, best practices and SEO were already 100 everywhere. I changed no markup to get there.
- Mobile performance moves between runs with no code change. The machine's load average was 50–150 (other builder lanes), and
  Lighthouse slows the CPU 4x on top. Same page, same build: /work/aic/S-101 scored 100 and 72; /data scored 100, 84 and 88.
  The only thing that moves is Total Blocking Time (0 ms to 1,900 ms). LCP is 0.8 s and layout shift is 0 on every run.
- So "perf >= 90" holds when the machine is quiet and is NOT proven under load. Re-run on a quiet machine before the live demo.
- What I did change for speed: nothing needed. The pages ship the same small framework chunks as the home page.

## Step 2 / 4 additions that Lighthouse checks
Canonical URL on every page (base address from NEXT_PUBLIC_SITE_URL, else Vercel's production address, else localhost),
robots.txt, sitemap.xml (pages, museums, every built work), share images per page type (home, work, museum, try; the rest use the
home one), favicon + Apple icon. Keyboard: after "Read this text" focus moves to the result; reduced-motion users get no smooth scroll.
