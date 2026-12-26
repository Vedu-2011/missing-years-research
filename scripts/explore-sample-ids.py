"""Prints the Art Institute, Cleveland and National Gallery random-sample work ids as JSON, rebuilt with the reader's own recipe
(run_r2.py / r3_analyses.py: seed 20261217, works not museum-held 1933-45, made 1500-1945, sorted then shuffled).
Read only. Needed because some Cleveland sample works were first read in the flags step, so the run log files them under r2-flags.
    python3 -I scripts/explore-sample-ids.py <reader folder>"""
import json, random, sys
from pathlib import Path

reader = Path(sys.argv[1])
SEED = 20261217
N = {"AIC": 450, "CMA": 300, "NGA": 300}
rule = json.loads((reader / "out" / "rule_labels.json").read_text())
out = {}
for m, n in N.items():
    recs = json.loads((reader.parent / "data" / "out" / f"{m.lower()}.json").read_text())
    made = {r["id"]: r.get("dateEnd") for r in recs if r["id"] in rule}
    pool = sorted(i for i, y in made.items() if rule[i]["museum"] == m and not rule[i]["whole_window"] and y is not None and 1500 <= int(y) <= 1945)
    random.Random(SEED + 2 + ord(m[0])).shuffle(pool)
    out[m.lower()] = pool[:n]
print(json.dumps(out))
