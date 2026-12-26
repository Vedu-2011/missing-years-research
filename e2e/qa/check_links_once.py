#!/usr/bin/env python3
"""Check every link the page sweep saw, once. Hosts run side by side, one request a second to any one
host (about six a second to my own site).
Museum record links are the same pattern thousands of times, so only the ones on swept pages are checked.
Usage: python3 e2e/qa/check_links_once.py [BASE]  (run sweep.mjs first). Writes e2e/qa/out/links-once.json"""
import collections, concurrent.futures as cf, glob, json, sys, time, urllib.error, urllib.parse, urllib.request
BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://missing-years.vercel.app").rstrip("/")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36"
seen = {}
for f in sorted(glob.glob("e2e/qa/out/sweep-*.json")):
    for r in json.load(open(f)):
        if r["base"] != BASE: sys.exit(f"{f} is a sweep of {r['base']}, not {BASE}. Run the sweep again.")
        for l in r.get("links", []):
            if l.startswith("http"): seen.setdefault(l.split("#")[0], r["path"])
def fetch(url, method="GET"):
    req = urllib.request.Request(url, method=method, headers={"User-Agent": UA, "Accept": "text/html,*/*"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r: return r.status, r.geturl(), len(r.read(2000))
    except urllib.error.HTTPError as e: return e.code, url, 0
    except Exception as e: return 0, repr(e)[:120], 0
hosts = collections.defaultdict(list)
for u in seen: hosts[urllib.parse.urlparse(u).netloc].append(u)
def run(host):
    out = []; gap = 0.15 if BASE.endswith(host) else 1.0
    for u in hosts[host]:
        t = time.time(); s, final, _ = fetch(u); out.append((u, s, final)); time.sleep(max(0, gap - (time.time() - t)))
    return out
with cf.ThreadPoolExecutor(16) as ex: rows = [x for h in ex.map(run, hosts) for x in h]
json.dump([{"url": u, "status": s, "final": f, "on": seen[u]} for u, s, f in rows], open("e2e/qa/out/links-once.json", "w"), indent=1)
print(f"{len(rows)} links on {len(hosts)} hosts, {sum(s == 200 for _, s, _ in rows)} answered 200")
for u, s, f in rows:
    if s != 200: print("  ", s, u, "on", seen[u], "" if f == u else f)
print("\n".join(f"   {h}: {len(v)}" for h, v in hosts.items()))
# 403 is a bot wall on some museum sites, and the missing work is there on purpose; read those by eye.
sys.exit(1 if any(s not in (200, 403) and not u.endswith("/does-not-exist") for u, s, _ in rows) else 0)
