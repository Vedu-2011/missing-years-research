"""Builds the downloadable dataset in public/data/ from the three data lanes' finished output (read only).
   Usage: python3 scripts/build-dataset.py          (needs ~/Hackathons/_data/innovart; spends $0, never calls the AI)
Events for the AI path are read from the reader's on-disk answer cache. A cache miss is reported, never paid for."""
from __future__ import annotations
import csv, gzip, hashlib, io, json, os, re, shutil, sys
from pathlib import Path

ROOT = Path(os.environ.get("IA_DATA_ROOT", Path.home() / "Hackathons" / "_data" / "innovart"))
OUT = Path(__file__).resolve().parents[1] / "public" / "data"
VERSION = "1.0"
sys.path.insert(0, str(ROOT / "reader"))
from lib import aiextract, ruleparse            # noqa: E402
from lib.preprocess import clean_provenance, strip_html     # noqa: E402
from lib.timeline import year_table, label_work # noqa: E402

def _no_spend(*a, **k):
    raise RuntimeError("cache miss: dataset build never calls the AI")
aiextract.call_claude = _no_spend

def _honest(t):
    """The reader lane wrote "hand-corrected"; a builder (careful AI review), not a person, made those second checks."""
    return t.replace("hand-corrected from", "corrected by second check (careful AI review, not a person) from") if t else t

def cached_events(text: str, variant: str):
    f = aiextract.CACHE / f"{aiextract._key(text, variant, 'sonnet')}.json"
    if not f.exists():
        return None
    try:
        d = json.loads(f.read_text())
    except json.JSONDecodeError:   # half-written file from a live reader run: count it as a miss, never rewrite the reader's cache
        print("BAD CACHE FILE", f.name, file=sys.stderr)
        return None
    return d["events"] if d.get("error") is None or d.get("events") else None

def wj(path: Path, obj) -> None:
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8")

def csv_text(header: list[str], rows: list[list]) -> str:
    b = io.StringIO(newline="")
    w = csv.writer(b, lineterminator="\n"); w.writerow(header); w.writerows(rows)
    return b.getvalue()

def gz(path: Path, text: str) -> None:   # mtime=0 so the same data always gives the same bytes (stable checksums)
    with open(path, "wb") as raw, gzip.GzipFile(fileobj=raw, mode="wb", mtime=0, compresslevel=9) as g:
        g.write(text.encode("utf8"))

def split_status(v: str) -> tuple[str, str]:
    """The timeline code writes "owned:<name>", "gap" or "unclear". The dataset uses status + owner columns."""
    if v.startswith("owned:"): return "owned", v[6:]
    return {"gap": "no_record"}.get(v, v), ""

def ev_rows(wid: str, path: str, events: list[dict]):
    for i, e in enumerate(events, 1):
        f, t = e.get("from") or {}, e.get("to") or {}
        yield [wid, path, i, e.get("owner"), e.get("place") or "", f.get("year") if f.get("year") is not None else "", f.get("qualifier", ""),
               t.get("year") if t.get("year") is not None else "", t.get("qualifier", ""), e.get("method", ""), e.get("source_sentence", "")]

# Same rule as lib/live/seizure.ts (the site) and lib/timeline/label.ts: stems, and text in [square brackets] never counts.
SEIZURE_WORDS = re.compile(r"\b(?:seiz|confiscat|forced|duress|expropriat|aryani|requisition|plunder|loot|stolen|theft|stole)", re.I)

def outside_brackets(t: str) -> str:
    prev = None
    while prev != t:
        prev, t = t, re.sub(r"\[[^\[\]]*\]", " ", t)
    t = re.sub(r"\[[^\]]*$", " ", t)
    t = re.sub(r"^[^\[]*\]", " ", t, count=1)
    return re.sub(r"\s+", " ", t).strip()

def check_seizure(text: str, quote):
    """-> (kind, sentence). kind is "quoted" or "check_wording"."""
    if quote and SEIZURE_WORDS.search(outside_brackets(quote)): return "quoted", quote
    for sent in re.split(r"(?<=[.!?])\s+(?=[A-Z\"“(])", re.sub(r"\s+", " ", text).strip()):
        if SEIZURE_WORDS.search(outside_brackets(sent)): return "quoted", sent
    return "check_wording", quote

def gap_kind(years) -> str:
    return "whole_window" if len(years) >= 13 else "between_owners"

MUSEUM_CODE = {"Rijksmuseum": "RIJKS", "Princeton University Art Museum": "PUAM", "Minneapolis Institute of Art": "MIA"}

def date_shown(a: dict) -> str:
    """Princeton leaves some display dates empty: show start-end years, as the site does."""
    end = a.get("dateEnd")
    return f"{a['dateStart']}\u2013{end}" if end and end != a["dateStart"] else str(a["dateStart"])

def strip_tags(t: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", t)).strip()

MUSEUM_NAMES = ["Art Institute of Chicago", "Cleveland Museum of Art", "National Gallery of Art", "Rijksmuseum",
                "Princeton University Art Museum", "Minneapolis Institute of Art"]   # keep in step with lib/museums.ts (a test checks it)
_THE = [("the " + n) if n != "Rijksmuseum" else "the Rijksmuseum" for n in MUSEUM_NAMES]
CITATION = ("Vedhanth. (2026). Missing Years dataset, version {v} [Data set]. Built from the open data of "
            + ", ".join(_THE[:-1]) + " and " + _THE[-1] + ". Code and data: https://github.com/Vedu-2011/missing-years-research")

def codebook_md(cb: dict, n_all: int, n_checked: int, rstats: dict, dstats: dict) -> str:
    o = [f"# Missing Years dataset, version {VERSION}", "",
         f"Built {rstats['made']} from museum data pulled {dstats['generated']}. {n_all:,} works in scope, {n_checked:,} with a checked label.",
         "", "A gap in a museum's ownership history is not proof of wrongdoing. A label here is a reading of the museum's own words, not a finding about the work.", "",
         "## Files", ""]
    for name, f in cb["files"].items():
        o.append(f"- `{name}`: {f['about']}")
    o += ["", "## Fields", ""]
    for name, f in cb["files"].items():
        o += [f"### {name}", "", f["about"], ""]
        fields = f["fields"] or (cb["files"]["works-all.csv.gz"]["fields"] if name == "works-checked.csv" else [])
        if fields:
            o += ["| Field | Type | Allowed values | Meaning | Made by |", "|---|---|---|---|---|"]
            for x in fields:
                row = [x["name"], x["type"], x["values"] or "any", x["meaning"], x["made_by"]]
                o.append("| " + " | ".join(c.replace("|", "\\|") for c in row) + " |")
            o.append("")
    o += ["## How it was made", "",
          "1. Ownership text: each museum's own open data (provenance field), European works made before 1946 that have a published text.",
          "2. Events: a rule parser and an AI model (Claude) each list who held the work, the dates, how it changed hands and the exact sentence. AI events whose sentence is not found word for word in the museum's text are dropped.",
          "3. Timeline and label: plain code with fixed rules turns the events into a year table for 1933 to 1945 and one of four labels. The AI never labels.",
          "4. A label counts as checked only when the rule path and the AI path agree, or a third AI pass (different prompt) sides with one of them.",
          "5. Full method, error rates and limits: the method paper on the site (/method, /paper.pdf).", "",
          "## License and credit", "",
          "- The museum text, titles and artist names come from CC0 open data: Art Institute of Chicago (https://www.artic.edu/open-access), Cleveland Museum of Art (https://github.com/ClevelandMuseumArt/openaccess), National Gallery of Art (https://github.com/NationalGalleryOfArt/opendata), Rijksmuseum (https://data.rijksmuseum.nl/policy/, CC0), Minneapolis Institute of Art (https://github.com/artsmia/collection, CC0). Princeton University Art Museum (https://github.com/Princeton-University-Art-Museum/puam-api-docs) states no license in its API docs; its records are used as those docs invite for data projects, and its reuse terms are being confirmed with the museum. Please credit the museums. NGA asks for citation, no use of its logo, and no suggestion that it endorses your work. Its data is provided as is.",
          "- The labels, events, timelines and codebook are released under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/): reuse freely, credit the project (see How to cite). ",
          "- Name checks use two public lists: the ERR Project owner list (Claims Conference and USHMM, https://errproject.org/jeudepaume/) and the 1946 OSS Art Looting Investigation Unit red flag names (OSS ALIU 1946 Red Flag Names, via the lootedart.com reprint, here the copy at https://www.openartdata.org/p/red-flag-names-from-art-looting.html, CC BY; NARA holds the original). Being on a list is not proof about a person or a work.",
          "- Prior work: Mariani, F. (2023). Structured Provenance Events Dataset from the Art Institute of Chicago, Zenodo, https://doi.org/10.5281/zenodo.15655528 (CC BY 4.0). Not copied into this dataset.", "",
          "## How to cite", "", CITATION.format(v=VERSION), "",
          "## Checksums", "", "SHA256SUMS.txt lists a SHA-256 for every file; manifest.json has the same plus row counts. The files are rebuilt from the data by `python3 scripts/build-dataset.py` and the same data always gives the same bytes.", ""]
    return "\n".join(o)

def main() -> None:
    artworks = json.loads((ROOT / "data/out/artworks.json").read_text())
    # Same six museums the site shows (scripts/import-live.ts); Getty and the Smithsonian museums wait for a planner decision.
    artworks = [a for a in artworks if a["museum"] in MUSEUM_CODE or a["museum"] in ("AIC", "CMA", "NGA")]
    labels = json.loads((ROOT / "reader/out/labels.json").read_text())
    rstats = json.loads((ROOT / "reader/out/stats.json").read_text())
    dstats = json.loads((ROOT / "data/out/stats.json").read_text())
    OUT.mkdir(parents=True, exist_ok=True)

    W_HEAD = ["work_id", "museum", "object_id", "title", "artist", "date_made", "made_year", "era", "museum_url", "license",
              "label_status", "label", "label_how", "gap_years", "gap_kind", "seizure_word_in_quote", "seizure_check", "quote", "rule_path_label", "ai_path_label",
              "held_whole_window", "name_check_count", "name_check_lists", "look_closer"]
    all_rows, checked_json, ev, tl = [], [], [], []
    miss = 0
    for a in artworks:
        code = MUSEUM_CODE.get(a["museum"], a["museum"])
        a = {**a, "museum": code, "dateDisplay": a.get("dateDisplay") or date_shown(a)}
        if code == "RIJKS":
            a["provenanceText"] = strip_html(a["provenanceText"])   # the reader's own Rijksmuseum cleaner, so its answer cache matches
        if a["id"] in labels:
            L = labels[a["id"]]
        else:     # a museum the reader has not labelled yet: no label, no rule guess
            L = {"label": None, "rule_label": "", "whole_window": False, "era": "before 1500" if a["era"] == "older" else "1500-1945", "made_year": int(a["dateStart"])}
        nm = L.get("name_matches") or []
        status = "ai_checked" if L["label"] else ("rule_only_unverified" if a["id"] in labels else "not_checked")
        gk = gap_kind(L.get("gap_years", [])) if L["label"] == "Has a gap" else ""
        sk, squote = check_seizure(a["provenanceText"], L.get("quote")) if L["label"] == "Mentions seizure or forced sale" else ("", L.get("quote"))
        L = {**L, "quote": squote}
        row = [a["id"], a["museum"], a["museumId"], a["title"], a["artist"], a["dateDisplay"], L["made_year"], L["era"], a["museumUrl"], ("Not stated" if a["museum"] in ("Princeton University Art Museum", "PUAM") else a.get("license", "CC0")),
               status, L["label"] or "", _honest(L.get("how", "")), ";".join(map(str, L.get("gap_years", []))), gk,
               ("" if not L["label"] or L.get("quote") is None else str(bool(SEIZURE_WORDS.search(outside_brackets(L["quote"])))).lower()), sk, L.get("quote") or "",
               L["rule_label"], L.get("ai_label") or "", str(bool(L["whole_window"])).lower(),
               len([m for m in nm if m["type"] != "initial"]) if L["label"] else "",
               "|".join(sorted({m["list"] for m in nm if m["type"] != "initial"})) if L["label"] else "",
               str(bool(L.get("look_closer"))).lower() if L["label"] else ""]
        all_rows.append(row)
        if not L["label"]:
            continue
        text = clean_provenance(a["provenanceText"])
        made = L["made_year"]
        paths = {"rule": ruleparse.parse(text), "ai": cached_events(text, "A")}
        if paths["ai"] is None:
            miss += 1; paths.pop("ai"); print("MISS", a["id"], file=sys.stderr)
        if "third pass" in L.get("how", ""):
            t3 = cached_events(text, "B")
            if t3 is not None: paths["ai_third_pass"] = t3
        obj = {"work_id": a["id"], "museum": a["museum"], "object_id": a["museumId"], "title": a["title"], "artist": a["artist"], "date_made": a["dateDisplay"],
               "made_year": made, "era": L["era"], "museum_url": a["museumUrl"], "label": L["label"], "label_how": _honest(L.get("how")), "gap_years": L.get("gap_years", []),
               "quote": L.get("quote"), "gap_kind": gk, "seizure_check": sk, "seizure_word_in_quote": bool(L.get("quote") and SEIZURE_WORDS.search(outside_brackets(L["quote"]))), "rule_path_label": L["rule_label"], "ai_path_label": L.get("ai_label"),
               "name_checks": [m for m in nm if m["type"] != "initial"], "look_closer": bool(L.get("look_closer")), "paths": {}}
        for p, events in paths.items():
            tab = year_table(events, made)
            lab = label_work(events, made)
            ev.extend(ev_rows(a["id"], p, events))
            tl.extend([a["id"], p, y, *split_status(tab[y])] for y in sorted(tab))
            obj["paths"][p] = {"label": lab["result"], "events": [{"owner": e.get("owner"), "place": e.get("place"), "from": e.get("from"), "to": e.get("to"),
                               "method": e.get("method"), "source_sentence": e.get("source_sentence")} for e in events], "timeline": {str(y): dict(zip(("status", "owner"), split_status(tab[y]))) for y in sorted(tab)}}
        checked_json.append(obj)

    checked_rows = [r for r in all_rows if r[10] == "ai_checked"]
    LABEL_COL = W_HEAD.index("label")
    E_HEAD = ["work_id", "path", "seq", "owner", "place", "from_year", "from_qualifier", "to_year", "to_qualifier", "method", "source_sentence"]
    gz(OUT / "works-all.csv.gz", csv_text(W_HEAD, all_rows))
    (OUT / "works-checked.csv").write_text(csv_text(W_HEAD, checked_rows), encoding="utf8")
    (OUT / "events.csv").write_text(csv_text(E_HEAD, ev), encoding="utf8")
    (OUT / "timeline.csv").write_text(csv_text(["work_id", "path", "year", "status", "owner"], tl), encoding="utf8")
    gz(OUT / "works-checked.json.gz", json.dumps({"version": VERSION, "works": checked_json}, ensure_ascii=False, separators=(",", ":")) + "\n")

    from collections import Counter
    cb_text = Path(__file__).with_name("codebook.json").read_text().replace("{N_ALL}", f"{len(all_rows):,}")
    (OUT / "codebook.json").write_text(cb_text)
    (OUT / "CODEBOOK.md").write_text(codebook_md(json.loads((OUT / "codebook.json").read_text()), len(all_rows), len(checked_rows), rstats, dstats), encoding="utf8")
    manifest = {
        "name": "Missing Years dataset", "version": VERSION, "built": rstats["made"], "museum_data_pulled": dstats["generated"],
        "reader_version": rstats["version"], "works_all": len(all_rows), "works_checked": len(checked_rows),
        "by_museum_all": dict(Counter(r[1] for r in all_rows)), "by_museum_checked": dict(Counter(r[1] for r in checked_rows)),
        "by_label_checked": dict(Counter(r[LABEL_COL] for r in checked_rows)),
        "by_gap_kind_checked": dict(Counter(r[W_HEAD.index("gap_kind")] for r in checked_rows if r[W_HEAD.index("gap_kind")])),
        "by_seizure_check_checked": dict(Counter(r[W_HEAD.index("seizure_check")] for r in checked_rows if r[W_HEAD.index("seizure_check")])), "event_rows": len(ev), "timeline_rows": len(tl),
        "ai_cache_misses": miss, "files": {},
    }
    for f in sorted(OUT.iterdir()):
        if f.name in ("manifest.json", "SHA256SUMS.txt") or f.name.startswith("."): continue
        manifest["files"][f.name] = {"bytes": f.stat().st_size, "sha256": hashlib.sha256(f.read_bytes()).hexdigest()}
    wj(OUT / "manifest.json", manifest)
    (OUT / "SHA256SUMS.txt").write_text("".join(f"{v['sha256']}  {k}\n" for k, v in manifest["files"].items()), encoding="utf8")
    print(json.dumps({k: v for k, v in manifest.items() if k != "files"}, indent=1))

main()
