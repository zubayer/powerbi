#!/usr/bin/env python3
"""Independent check of module 13. Uses only the raw CSV files and the Python standard library."""
import csv, json, statistics as st
from collections import defaultdict
from math import sqrt
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
load = lambda f: list(csv.DictReader(open(ROOT / "datasets" / "core" / f, encoding="utf-8-sig")))


def describe(v):
    q = st.quantiles(v, n=100, method="inclusive")
    fence = q[74] + 1.5 * (q[74] - q[24])
    return {"stops": len(v), "average": round(st.fmean(v), 6), "median": st.median(v), "spread": round(st.pstdev(v), 6), "p90": round(q[89], 6), "fence": round(fence, 6), "above": sum(x > fence for x in v)}


def chart(rows, key, base):
    n, d = defaultdict(int), defaultdict(int)
    for r in rows:
        n[key(r)] += int(r["ProducedUnits"]); d[key(r)] += int(r["DefectiveUnits"])
    b = [r for r in rows if base(r)]
    p = sum(int(r["DefectiveUnits"]) for r in b) / sum(int(r["ProducedUnits"]) for r in b)
    out = {}
    for k in sorted(n):
        w = 3 * sqrt(p * (1 - p) / n[k])
        out[k] = [round(d[k] / n[k], 6), round(p + w, 6), round(max(0, p - w), 6)]
    return {"centre": round(p, 6), "points": out, "outside": [k for k, (r, hi, lo) in out.items() if r > hi or r < lo]}


reasons = {r["ReasonID"]: r["Reason"] for r in load("reasons.csv")}
stops = defaultdict(list)
for r in load("downtime.csv"):
    stops[reasons[r["ReasonID"]]].append(int(r["DurationMinutes"]))
everything = [m for v in stops.values() for m in v]
limit = describe(everything)["fence"]
prod = [r for r in load("production.csv") if r["Date"].startswith("2025")]
pick = lambda p: [r for r in prod if r["LineID"] == "L2" and r["ProductID"] == p]
half = lambda r: r["Date"] < "2025-07"
month = lambda r: r["Date"][:7]
print(json.dumps({
    "stops": {"All": describe(everything), **{k: describe(v) for k, v in sorted(stops.items())}},
    "aboveCommonFence": {k: n for k, v in stops.items() if (n := sum(x > limit for x in v))}, "longestStop": max(everything),
    "sealByMonth": chart(pick("P5"), month, half), "capByMonth": chart(pick("P3"), month, half),
    "sealWholeYearLimits": chart(pick("P5"), month, lambda r: True),
    "sealJulyDays": chart([r for r in pick("P5")], lambda r: r["Date"], half)["outside"],
    "plantDaysOutside": len(chart(prod, lambda r: r["Date"], lambda r: True)["outside"]),
}, indent=1))
