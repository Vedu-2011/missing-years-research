#!/usr/bin/env python3
"""QA 2 — links. Crawl internal links (BFS from /, depth-limited, sample of /work pages), every external link on
those pages, and the museum URL of every verified work. 1 request/second to any one host.
Usage: python3 e2e/qa/check_links.py BASE_URL [--no-external]"""
import json, re, sys, time, html, urllib.request, urllib.parse, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parents[2]
BASE = sys.argv[1].rstrip("/"); EXT = "--no-external" not in sys.argv
OUT = ROOT / "e2e/qa/out"; OUT.mkdir(exist_ok=True)
last = collections.defaultdict(float)
def get(url, head=False):
    host = urllib.parse.urlparse(url).netloc
    wait = 1.0 - (time.time() - last[host]); (wait > 0) and time.sleep(wait); last[host] = time.time()
    req = urllib.request.Request(url, method="HEAD" if head else "GET", headers={"User-Agent": "MissingYears-QA/1 (link check)"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r: return r.status, (b"" if head else r.read(3_000_000))
    except urllib.error.HTTPError as e: return e.code, b""
    except Exception as e: return 0, str(e).encode()
internal, external = {}, {}
seen, queue = set(), ["/"]
works_seen = 0
while queue:
    p = queue.pop(0)
    if p in seen: continue
    seen.add(p)
    if p.startswith("/work/"):
        if works_seen >= 25: continue
        works_seen += 1
    st, body = get(BASE + p); internal[p] = st
    if st != 200 or p.endswith((".gz", ".csv", ".pdf", ".json", ".md", ".txt")): continue
    for h in re.findall(r'href="([^"#]+)', body.decode("utf-8", "replace")):
        h = html.unescape(h)
        if h.startswith("/") and not h.startswith("//"): queue.append(h.split("?")[0].rstrip("/") or "/")
        elif h.startswith("http") and not h.startswith(BASE): external[h] = p
        elif h.startswith(BASE): queue.append(urllib.parse.urlparse(h).path or "/")
verified = json.load(open(ROOT / "data/live/verified.json"))
museum_urls = {r["record"]["artwork"]["url"]: f'{r["record"]["artwork"]["museum"]}/{r["record"]["artwork"]["object_id"]}' for r in verified if r["record"]["artwork"].get("url")}
res = {"base": BASE, "internal": internal, "external": {}, "verified_museum_links": {}}
if EXT:
    for u, src in external.items():
        if u in museum_urls: continue
        st, _ = get(u, head=True)
        if st in (0, 403, 405, 501): st2, _ = get(u); st = st2 or st
        res["external"][u] = {"status": st, "on": src}
    for u, w in museum_urls.items():
        st, _ = get(u, head=True)
        if st in (0, 403, 405, 501): st2, _ = get(u); st = st2 or st
        res["verified_museum_links"][u] = {"status": st, "work": w}
bad_i = {k: v for k, v in internal.items() if v != 200}
bad_e = {k: v for k, v in res["external"].items() if v["status"] != 200}
bad_v = {k: v for k, v in res["verified_museum_links"].items() if v["status"] != 200}
res["summary"] = {"internal_checked": len(internal), "internal_bad": len(bad_i), "external_checked": len(res["external"]), "external_bad": len(bad_e), "verified_checked": len(res["verified_museum_links"]), "verified_bad": len(bad_v)}
json.dump(res, open(OUT / f"links-{'live' if 'vercel' in BASE else 'local'}.json", "w"), indent=1)
print(BASE, res["summary"]); [print("  BAD internal", k, v) for k, v in bad_i.items()]
[print("  BAD external", k, v) for k, v in bad_e.items()]; [print("  BAD verified", k, v) for k, v in bad_v.items()]
