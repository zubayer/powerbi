#!/usr/bin/env python3
"""Recalculate every published reference value from the raw CSV files.

This script shares no code with the JavaScript engine or with the generator.
It also checks the integrity of the data and stops with exit code 1 if a check fails.

Usage:  python scripts/verify_data.py [--out FILE]   (default: solutions/reference_values.json)
"""
import argparse
import csv
import json
import sys
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AS_OF = "2025-12-31"


def read(name):
    with open(ROOT / "datasets" / name, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


prod, down, defects = read("core/production.csv"), read("core/downtime.csv"), read("core/defects.csv")
lines = {r["LineID"]: r["LineName"] for r in read("core/lines.csv")}
shifts = {r["ShiftID"]: r["ShiftName"] for r in read("core/shifts.csv")}
products = {r["ProductID"]: r for r in read("core/products.csv")}
reasons = {r["ReasonID"]: r["Reason"] for r in read("core/reasons.csv")}
targets, calendar = read("core/targets.csv"), read("core/calendar.csv")
snaps, orders, ships = read("inventory/inventory_snapshots.csv"), read("inventory/order_lines.csv"), read("inventory/shipments.csv")
customers = {r["CustomerID"]: r["CustomerName"] for r in read("inventory/customers.csv")}
whs = {r["WarehouseID"]: r["WarehouseName"] for r in read("inventory/warehouses.csv")}
for r in prod:
    for c in ("PlannedMinutes", "DowntimeMinutes", "RunMinutes", "ProducedUnits", "DefectiveUnits", "GoodUnits"):
        r[c] = int(r[c])
    # ideal minutes as an exact integer number of hundredths
    r["ideal"] = round(float(products[r["ProductID"]]["IdealCycleMin"]) * 100)

checks = []


def check(name, ok, detail=""):
    checks.append({"check": name, "ok": bool(ok), **({"detail": detail} if detail else {})})


def kpis(rows):
    s = lambda c: sum(r[c] for r in rows)
    ip, ig = sum(r["ProducedUnits"] * r["ideal"] for r in rows) / 100, sum(r["GoodUnits"] * r["ideal"] for r in rows) / 100
    pl, dn, un, df = s("PlannedMinutes"), s("DowntimeMinutes"), s("ProducedUnits"), s("DefectiveUnits")
    run = pl - dn
    return {"runs": len(rows), "units": un, "goodUnits": s("GoodUnits"), "defectiveUnits": df, "defectRate": round(df / un, 6),
            "plannedMinutes": pl, "downtimeMinutes": dn, "speedLossMinutes": round(run - ip, 1), "qualityLossMinutes": round(ip - ig, 1),
            "availability": round(run / pl, 6), "performance": round(ip / run, 6), "qualityTimeWeighted": round(ig / ip, 6), "oee": round(ig / pl, 6)}


def group(rows, key):
    g = defaultdict(list)
    for r in rows:
        g[key(r)].append(r)
    return dict(sorted(g.items()))


y = lambda n: [r for r in prod if r["Date"].startswith(str(n))]
ym = lambda r: r["Date"][:7]


def reason_table(rows):
    g = group(rows, lambda r: reasons[r["ReasonID"]])
    tot = sum(int(r["DurationMinutes"]) for r in rows)
    out, cum = [], 0
    for name, rs in sorted(g.items(), key=lambda kv: -sum(int(r["DurationMinutes"]) for r in kv[1])):
        m = sum(int(r["DurationMinutes"]) for r in rs)
        cum += m
        out.append({"reason": name, "minutes": m, "stops": len(rs), "share": round(m / tot, 6), "cumulative": round(cum / tot, 6)})
    return out


# ---- integrity -------------------------------------------------------------
for name, rows, key in (("production", prod, "RunID"), ("downtime", down, "EventID"), ("defects", defects, "DefectID"), ("order_lines", orders, "OrderLineID"), ("shipments", ships, "ShipmentID")):
    check(f"{name}: {key} is unique and filled", len({r[key] for r in rows}) == len(rows) and all(r[key] for r in rows))
runs = {r["RunID"]: r for r in prod}
for name, rows in (("production", prod), ("downtime", down), ("defects", defects)):
    check(f"{name}: every line, shift, product and date key has a match", all(r["LineID"] in lines and r["ShiftID"] in shifts and r["ProductID"] in products for r in rows) and {r["Date"] for r in rows} <= {c["Date"] for c in calendar})
check("downtime and defects: every RunID exists in production", all(r["RunID"] in runs for r in down + defects))
check("good + defective = produced on every run", all(r["GoodUnits"] + r["DefectiveUnits"] == r["ProducedUnits"] for r in prod))
check("planned - downtime = run minutes on every run", all(r["PlannedMinutes"] - r["DowntimeMinutes"] == r["RunMinutes"] > 0 for r in prod))
ev, dq = defaultdict(int), defaultdict(int)
for r in down:
    ev[r["RunID"]] += int(r["DurationMinutes"])
for r in defects:
    dq[r["RunID"]] += int(r["DefectiveUnits"])
check("event minutes equal downtime minutes on every run", all(ev[k] == r["DowntimeMinutes"] for k, r in runs.items()))
check("defect records equal defective units on every run", all(dq[k] == r["DefectiveUnits"] for k, r in runs.items()))
dd = [c["Date"] for c in calendar]
check("calendar is continuous from 2024-01-01 to 2025-12-31", dd == [(date(2024, 1, 1) + timedelta(days=i)).isoformat() for i in range(731)])
check("one target per line and month", len({(t["MonthStart"], t["LineID"]) for t in targets}) == len(targets) == 96)
check("performance is at most 100% on every run", all(r["ProducedUnits"] * r["ideal"] / 100 <= r["RunMinutes"] for r in prod))
ol = {o["OrderLineID"]: o for o in orders}
check("every shipment has an order line", all(s["OrderLineID"] in ol for s in ships))
check("orders and snapshots: every customer, product and warehouse key has a match", all(o["CustomerID"] in customers and o["ProductID"] in products and o["WarehouseID"] in whs for o in orders) and all(s["ProductID"] in products and s["WarehouseID"] in whs for s in snaps))

# ---- orders ----------------------------------------------------------------
by_line = defaultdict(list)
for s in ships:
    by_line[s["OrderLineID"]].append(s)


def status(o):
    """Exactly one status per order line, judged on the as-of date."""
    if o["PromisedDate"] > AS_OF:
        return "Not due yet"
    got = [(s["DeliveredDate"], int(s["ShippedUnits"])) for s in by_line[o["OrderLineID"]] if s["DeliveredDate"] and s["DeliveredDate"] <= AS_OF]
    want = int(o["OrderedUnits"])
    if sum(u for d, u in got if d <= o["PromisedDate"]) >= want:
        return "On time in full"
    if sum(u for _, u in got) >= want:
        return "Complete but late"
    if got:
        return "Partly delivered"
    return "Nothing delivered"


for o in orders:
    o["status"] = status(o)


def service(rows):
    el = [o for o in rows if o["status"] != "Not due yet"]
    ok = sum(o["status"] == "On time in full" for o in el)
    return {"orderLines": len(rows), "eligible": len(el), "onTime": ok, "late": len(el) - ok, "onTimeRate": round(ok / len(el), 6) if el else None}


counts = {k: len(v) for k, v in group(orders, lambda o: o["status"]).items()}
last = max(s["SnapshotDate"] for s in snaps)
stock = [{"product": products[s["ProductID"]]["ProductName"], "warehouse": whs[s["WarehouseID"]], "onHand": int(s["OnHandUnits"]), "safety": int(s["SafetyStockUnits"]), "dailyDemand": float(s["AvgDailyDemand"]),
          "daysOfCover": round(int(s["OnHandUnits"]) / float(s["AvgDailyDemand"]), 2)} for s in snaps if s["SnapshotDate"] == last]
stock.sort(key=lambda s: s["daysOfCover"])
check("the last snapshot is the as-of date and has 12 rows", last == AS_OF and len(stock) == 12, last)
delivered_late = [o for o in orders if o["status"] == "Complete but late"]
naive = sum(o["status"] == "On time in full" for o in orders) / sum(o["status"] in ("On time in full", "Complete but late") for o in orders)
hist = group(snaps, lambda s: s["SnapshotDate"])
below = {d: sum(int(s["OnHandUnits"]) < int(s["SafetyStockUnits"]) for s in rs) for d, rs in hist.items()}

# ---- quality ---------------------------------------------------------------
q25, q24 = y(2025), y(2024)
P5L2 = lambda r: r["ProductID"] == "P5" and r["LineID"] == "L2"
dt = lambda rows: {k: sum(int(r["DefectiveUnits"]) for r in v) for k, v in group(rows, lambda r: r["DefectType"]).items()}
base_mix = {p: sum(r["ProducedUnits"] for r in q25 if r["ProductID"] == p) for p in products}


def standardised(rows):
    """Defect rate if this group had made the product mix of the whole plant."""
    t = 0
    for p, w in base_mix.items():
        rs = [r for r in rows if r["ProductID"] == p]
        t += w * sum(r["DefectiveUnits"] for r in rs) / sum(r["ProducedUnits"] for r in rs)
    return round(t / sum(base_mix.values()), 6)


small = sorted(((round(r["DefectiveUnits"] / r["ProducedUnits"], 4), r["RunID"], r["ProducedUnits"]) for r in q25), reverse=True)[:5]
h1, h2 = [r for r in q25 if P5L2(r) and ym(r) <= "2025-06"], [r for r in q25 if P5L2(r) and ym(r) >= "2025-07"]
_e = sum(r["DefectiveUnits"] for r in h2) - sum(r["ProducedUnits"] for r in h2) * sum(r["DefectiveUnits"] for r in h1) / sum(r["ProducedUnits"] for r in h1)
rate = lambda rows: round(sum(r["DefectiveUnits"] for r in rows) / sum(r["ProducedUnits"] for r in rows), 6)
excess = {"rateFirstHalf": rate(h1), "rateSecondHalf": rate(h2), "extraDefectiveUnitsSecondHalf": round(_e), "extraUnitCost": round(_e * float(products["P5"]["UnitCost"]))}
tgt = lambda rows: sum(int(t["TargetGoodUnits"]) for t in rows)
avg = lambda rows: round(sum(r["DefectiveUnits"] / r["ProducedUnits"] for r in rows) / len(rows), 6)

_l3 = kpis([r for r in q25 if r["LineID"] == "L3"])
_min = 0.25 * sum(int(r["DurationMinutes"]) for r in down if r["Date"].startswith("2025") and r["LineID"] == "L3" and r["ReasonID"] == "R2")
scenario = {"about": "Assumption: 25% fewer mechanical failure minutes, and the recovered time runs at the average 2025 output.", "minutes": _min, "goodUnitsPerRunMinute": round(_l3["goodUnits"] / (_l3["plannedMinutes"] - _l3["downtimeMinutes"]), 4), "goodUnits": round(_min * _l3["goodUnits"] / (_l3["plannedMinutes"] - _l3["downtimeMinutes"]))}

out = {
    "about": "Calculated from the raw CSV files by scripts/verify_data.py (Python). Not produced by Power BI Desktop. Compare your own Desktop results with these values.",
    "asOfDate": AS_OF,
    "manufacturing": {
        "allDates": kpis(prod), "2024": kpis(q24), "2025": kpis(q25),
        "byLine2025": {lines[k]: {**kpis(v), "targetUnits": tgt([t for t in targets if t["LineID"] == k and t["MonthStart"].startswith("2025")])} for k, v in group(q25, lambda r: r["LineID"]).items()},
        "byShift2025": {shifts[k]: kpis(v) for k, v in group(q25, lambda r: r["ShiftID"]).items()},
        "byMonth": {k: {"goodUnits": sum(r["GoodUnits"] for r in v), "oee": kpis(v)["oee"], "defectRate": rate(v), "targetUnits": tgt([t for t in targets if t["MonthStart"][:7] == k])} for k, v in group(prod, ym).items()},
        "reasonsAllDates": reason_table(down), "reasons2025": reason_table([r for r in down if r["Date"].startswith("2025")]),
        "reasonsLine3Assembly2025": reason_table([r for r in down if r["Date"].startswith("2025") and r["LineID"] == "L3"]),
        "line3MechanicalByShift2025": {shifts[s]: sum(int(r["DurationMinutes"]) for r in down if r["Date"].startswith("2025") and r["LineID"] == "L3" and r["ReasonID"] == "R2" and r["ShiftID"] == s) for s in shifts},
        "scenarioLine3Mechanical25Percent": scenario,
        "mechanicalByLine2025": {lines[k]: sum(int(r["DurationMinutes"]) for r in down if r["Date"].startswith("2025") and r["LineID"] == k and r["ReasonID"] == "R2") for k in lines},
    },
    "quality": {
        "rate2024": rate(q24), "rate2025": rate(q25), "averageOfRunRates2025Wrong": avg(q25),
        "byMonth2025": {k: rate(v) for k, v in group(q25, ym).items()},
        "byProduct2025": {products[k]["ProductName"]: {"units": sum(r["ProducedUnits"] for r in v), "defectiveUnits": sum(r["DefectiveUnits"] for r in v), "rate": rate(v)} for k, v in group(q25, lambda r: r["ProductID"]).items()},
        "sealPlateByLine2025": {lines[k]: {"units": sum(r["ProducedUnits"] for r in v), "defectiveUnits": sum(r["DefectiveUnits"] for r in v), "rate": rate(v)} for k, v in group([r for r in q25 if r["ProductID"] == "P5"], lambda r: r["LineID"]).items()},
        "sealPlateLine2ByMonth2025": {k: {"units": sum(r["ProducedUnits"] for r in v), "defectiveUnits": sum(r["DefectiveUnits"] for r in v), "rate": rate(v)} for k, v in group([r for r in q25 if P5L2(r)], ym).items()},
        "everythingElseByMonth2025": {k: rate(v) for k, v in group([r for r in q25 if not P5L2(r)], ym).items()},
        "defectTypesSealPlateLine2": {"firstHalf2025": dt([r for r in defects if P5L2(r) and "2025-01" <= ym(r) <= "2025-06"]), "secondHalf2025": dt([r for r in defects if P5L2(r) and ym(r) >= "2025-07"])},
        "defectTypes2025": dt([r for r in defects if r["Date"].startswith("2025")]),
        "byShift2025": {shifts[k]: {"rate": rate(v), "sameProductMix": standardised(v)} for k, v in group(q25, lambda r: r["ShiftID"]).items()},
        "sealPlateLine2Excess": excess, "highestRunRates2025": [{"run": r, "units": u, "rate": x} for x, r, u in small],
    },
    "inventory": {
        "snapshotDate": last, "onHand": sum(s["onHand"] for s in stock), "dailyDemand": sum(s["dailyDemand"] for s in stock), "daysOfCover": round(sum(s["onHand"] for s in stock) / sum(s["dailyDemand"] for s in stock), 4),
        "itemsBelowSafety": sum(s["onHand"] < s["safety"] for s in stock), "lowestCover": stock[:4], "highestCover": stock[-2:], "sumOverAllSnapshotsWrong": sum(int(s["OnHandUnits"]) for s in snaps),
        "snapshotDates": len(hist), "datesWithItemsBelowSafety2025": sum(v > 0 for d, v in below.items() if d.startswith("2025")), "sealPlateCoastalBelowSafetyDates2025": sum(int(s["OnHandUnits"]) < int(s["SafetyStockUnits"]) for s in snaps if s["ProductID"] == "P5" and s["WarehouseID"] == "W2" and s["SnapshotDate"].startswith("2025")),
        "service": service(orders), "statusCounts": counts, "onTimeOnlyDeliveredLinesWrong": round(naive, 6),
        "byWarehouse": {whs[k]: service(v) for k, v in group(orders, lambda o: o["WarehouseID"]).items()}, "byCustomer": {customers[k]: service(v) for k, v in group(orders, lambda o: o["CustomerID"]).items()}, "byProduct": {products[k]["ProductName"]: service(v) for k, v in group(orders, lambda o: o["ProductID"]).items()},
        "byPromisedMonth": {k: service(v) for k, v in group([o for o in orders if o["PromisedDate"] <= AS_OF], lambda o: o["PromisedDate"][:7]).items()},
        "januaryToAugust": service([o for o in orders if o["PromisedDate"] < "2025-09"]), "septemberToDecember": service([o for o in orders if "2025-09" <= o["PromisedDate"] <= AS_OF]),
        "sealPlateCoastal": {"januaryToAugust": service([o for o in orders if o["ProductID"] == "P5" and o["WarehouseID"] == "W2" and o["PromisedDate"] < "2025-09"]), "septemberToDecember": service([o for o in orders if o["ProductID"] == "P5" and o["WarehouseID"] == "W2" and o["PromisedDate"] >= "2025-09"])},
        "openLateLines": counts["Partly delivered"] + counts["Nothing delivered"],
        "orderedUnits": sum(int(o["OrderedUnits"]) for o in orders), "deliveredUnits": sum(int(s["ShippedUnits"]) for s in ships if s["DeliveredDate"]), "shipments": len(ships), "shipmentsWithoutDeliveryDate": sum(not s["DeliveredDate"] for s in ships),
    },
    "checks": checks,
}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "solutions" / "reference_values.json"))
    a = ap.parse_args()
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8", newline="\n")
    bad = [c for c in checks if not c["ok"]]
    print(f"{len(checks) - len(bad)} of {len(checks)} data checks passed. Wrote {a.out}")
    for c in bad:
        print("FAILED:", c["check"], c.get("detail", ""))
    sys.exit(1 if bad else 0)
