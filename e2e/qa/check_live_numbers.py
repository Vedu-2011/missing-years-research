#!/usr/bin/env python3
"""The main numbers on the live pages against data/live/stats.json (the site's own source), plus a recount from
verified.json and the museum indexes. Part 3 lists other numbers for a person to read; it skips small whole numbers and
years, and does not read work pages. Needs only files in this repo. Exits 1 on a failed check. Usage: python3 e2e/qa/check_live_numbers.py (run sweep.mjs first)"""
import collections, glob, gzip, json, math, re, sys
S = json.load(open("data/live/stats.json")); V = json.load(open("data/live/verified.json")); M = json.load(open("public/data/manifest.json"))
pages = {}; bases = set()
for f in glob.glob("e2e/qa/out/sweep-*.json"):
    for r in json.load(open(f)):
        bases.add(r["base"])
        if r["width"] == 1440: pages[r["path"]] = re.sub(r"\s+", " ", r.get("text", ""))
if len(bases) != 1: sys.exit(f"The sweep files mix sites {bases}. Clear e2e/qa/out/sweep-*.json and run the sweep again.")
bad = []; ok = 0
def want(page, *needles):
    global ok
    for n in needles:
        # not inside a longer number: "6 have a gap" must not match "16 have a gap"
        if re.search(r"(?<!\d)(?<!\d[.,])" + re.escape(n) + r"(?![.,]?\d)", pages[page]): ok += 1
        else: bad.append(f"{page}: does not show '{n}'")
def same(what, a, b):
    global ok
    if a == b: ok += 1
    else: bad.append(f"{what}: {a} != {b}")
def wilson(k, n, z=1.959964):
    p = k / n; m = (p + z*z/(2*n)) / (1 + z*z/n); h = z*math.sqrt(p*(1-p)/n + z*z/(4*n*n)) / (1 + z*z/n)
    return tuple(math.floor(x*1000 + .5)/10 for x in (p, max(0, m-h), min(1, m+h)))
n = lambda x: f"{x:,}"; g = lambda x: f"{x:g}"
# 1. stats.json against a fresh recount
cnt = collections.Counter((w["record"]["artwork"]["museum"], w["label"]["result"]) for w in V)
for m in S["museums"]:
    slug = m["slug"]; idx = json.load(gzip.open(f"data/live/index/{slug}.json.gz"))
    same(f"{slug} works_total vs index rows", m["works_total"], len(idx))
    same(f"{slug} checked_by_ai vs verified.json", m["checked_by_ai"], sum(c for (s, _), c in cnt.items() if s == slug))
    for lab, k in m["verified_counts"].items(): same(f"{slug} {lab} vs verified.json", k, cnt[(slug, lab)])
    same(f"{slug} by date adds up", m["made_1500_1945"] + m["made_before_1500"], m["works_total"])
    same(f"{slug} held + other", m["held_whole_window"] + m["other_1500_1945"], m["made_1500_1945"])
    for key, iv in m["sample"].items():
        if isinstance(iv, dict): same(f"{slug} range {key}", (iv["pct"], iv["lo"], iv["hi"]), wilson(iv["k"], iv["n"]))
same("ai_checked_total vs verified.json", S["ai_checked_total"], len(V))
same("seizure list vs label count", len(S["seizure"]) , sum(c for (_, l), c in cnt.items() if l.startswith("Mentions")) - len(S["seizure_check"]))
total = sum(m["works_total"] for m in S["museums"])
same("manifest works_all", M["works_all"], total); same("manifest works_checked", M["works_checked"], S["ai_checked_total"])
# 2. pages against stats.json
k = sum(m["sample"]["gap"]["k"] for m in S["museums"]); N = sum(m["sample"]["n"] for m in S["museums"])
p, lo, hi = wilson(k, N); vague = round(1000*sum(m["sample"]["cant_tell"]["k"] for m in S["museums"])/N)/10
want("/", f"{g(p)}%", f"of {n(N)} sampled works", f"{g(lo)}–{g(hi)}%", f"{g(vague)}%", f"AI has checked {n(S['ai_checked_total'])} of {n(total)} works", f"{len(S['seizure'])} works have a museum sentence")
want("/data", f"{n(total)} works in scope", f"{n(S['ai_checked_total'])} with a checked label", n(total - S["ai_checked_total"]))
for m in S["museums"]:
    s = m["sample"]; pg = f"/museum/{m['slug']}"
    want("/", f"{g(s['cant_tell']['pct'])}%", f"{g(s['cant_tell']['lo'])}–{g(s['cant_tell']['hi'])}%", f"{s['decidable_gap']['k']} have a gap")
    want(pg, f"{n(m['works_total'])} European works", f"{n(m['made_1500_1945'])} made 1500–1945", f"I checked {s['n']} works", f"from the {n(m['other_1500_1945'])} made", f"({n(m['held_whole_window'])} others", f"{n(m['checked_by_ai'])} of {n(m['works_total'])} works have a label", f"Among the {s['decidable_gap']['n']} works")
    for key in ("documented", "gap_whole", "gap_between", "seizure", "seizure_check", "cant_tell"): want(pg, f"{s[key]['k']} {g(s[key]['pct'])}% ({g(s[key]['lo'])}–{g(s[key]['hi'])}%)")
    for lab, c in m["verified_counts"].items(): want(pg, f"{lab}: {n(c)}")
# 3. anything on a page that no data file has
truth = set()
def leaves(o):
    if isinstance(o, bool): return
    if isinstance(o, (int, float)): truth.update((round(float(o), 1), round(100-float(o), 1)))
    elif isinstance(o, dict): [leaves(x) for x in o.values()]
    elif isinstance(o, list): [leaves(x) for x in o]
leaves(S); leaves(M)
for f in ("works_total","made_1500_1945","made_before_1500","held_whole_window","other_1500_1945","checked_by_ai"): truth.add(float(sum(m[f] for m in S["museums"])))
truth.update((p, lo, hi, vague, float(N), float(k), float(total - S["ai_checked_total"])))
print(f"{ok} checks pass, {len(bad)} fail"); [print("  FAIL", b) for b in bad]
print("placeholder text:", [(pg, m.group()) for pg, t in pages.items() for m in re.finditer(r"NaN|undefined|\[object|\{\{|TODO|Lorem|\bnull\b|SAMPLE DATA", t)])
for pg in ("/", "/explore", "/lens", "/compare", "/packet", "/data", "/questions", "/about", "/experts", "/try", "/method"):
    odd = []
    for x in re.finditer(r"(?<![\w.,#/-])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(%?)(?![\w-])", pages[pg]):
        v = float((x[1] + (x[2] or "")).replace(",", ""))
        if (not x[3] and not x[2] and "," not in x[1] and (1000 <= v <= 2030 or v < 20)) or round(v, 1) in truth: continue
        odd.append(pages[pg][max(0, x.start()-35):x.end()+25])
    print(f"\n{pg}: {len(odd)} numbers not in stats.json"); [print("   ·", o) for o in odd[:45]]
sys.exit(1 if bad else 0)
