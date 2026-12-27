#!/usr/bin/env python3
"""Deterministic generator for every CSV in datasets/ and for the Excel starter workbook.

Standard library only. Same seed -> byte-identical files.
All people, plants, products and customers are fictional.

Usage:  python scripts/generate_data.py [--out DIR]
"""
import argparse, calendar, csv, hashlib, io, json, random, zipfile
from datetime import date, timedelta
from pathlib import Path

SEED = 20240101
START, END = date(2024, 1, 1), date(2025, 12, 31)
AS_OF = date(2025, 12, 31)

LINES = [("L1", "Line 1 Moulding", "Forming"), ("L2", "Line 2 Machining", "Forming"),
         ("L3", "Line 3 Assembly", "Finishing"), ("L4", "Line 4 Packaging", "Finishing")]
SHIFTS = [("A", "Day", "06:00"), ("B", "Evening", "14:00"), ("C", "Night", "22:00")]
# ProductID, name, family, ideal cycle (min/unit), unit cost, base defect probability
PRODUCTS = [("P1", "Pump Housing", "Housings", 0.50, 14.20, 0.020),
            ("P2", "Valve Body", "Housings", 0.60, 18.50, 0.024),
            ("P3", "Bearing Cap", "Components", 0.30, 4.10, 0.013),
            ("P4", "Drive Shaft", "Components", 0.80, 26.75, 0.021),
            ("P5", "Seal Plate", "Components", 0.40, 6.30, 0.027),
            ("P6", "Motor Mount", "Housings", 0.50, 11.90, 0.017)]
LINE_PRODUCTS = {"L1": ["P1", "P2", "P6"], "L2": ["P3", "P4", "P5"],
                 "L3": ["P1", "P4", "P6"], "L4": ["P3", "P5", "P2"]}
REASONS = [("R1", "Changeover", "Setup"), ("R2", "Mechanical failure", "Breakdown"),
           ("R3", "Material shortage", "Supply"), ("R4", "Sensor fault", "Breakdown"),
           ("R5", "Quality hold", "Quality"), ("R6", "Minor jam", "Minor stop"),
           ("R7", "Operator unavailable", "Staffing"), ("R8", "Planned clean overrun", "Setup")]
REASON_WEIGHT = {"R1": 20, "R2": 16, "R3": 9, "R4": 9, "R5": 7, "R6": 22, "R7": 7, "R8": 6}
REASON_MIN = {"R1": (14, 34), "R2": (22, 75), "R3": (12, 45), "R4": (8, 28),
              "R5": (10, 40), "R6": (3, 12), "R7": (10, 30), "R8": (6, 18)}
DEFECT_TYPES = ["Dimensional", "Surface scratch", "Porosity", "Missing feature", "Contamination"]
CUSTOMERS = [("C01", "Alder Hydraulics", "North"), ("C02", "Birch Pump Co", "North"),
             ("C03", "Cedar Motion", "South"), ("C04", "Dogwood Farms Equipment", "South"),
             ("C05", "Elm Process Systems", "East"), ("C06", "Fir Marine", "East"),
             ("C07", "Ginkgo Robotics Parts", "West"), ("C08", "Hazel Fluid Control", "West")]
WAREHOUSES = [("W1", "Central DC", "North"), ("W2", "Coastal DC", "East")]


def days(a, b):
    while a <= b:
        yield a
        a += timedelta(days=1)


class Writer:
    def __init__(self, out):
        self.out, self.manifest = Path(out), {}

    def csv(self, rel, header, rows, about, group):
        buf = io.StringIO()
        w = csv.writer(buf, lineterminator="\r\n")
        w.writerow(header)
        w.writerows(rows)
        self.raw(rel, buf.getvalue(), about, group, len(rows), header)

    def raw(self, rel, text, about, group, nrows, header):
        self.blob(rel, text.encode("utf-8"), about, group, nrows, header)

    def blob(self, rel, data, about, group, nrows, header):
        p = self.out / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)
        self.manifest[rel] = {"rows": nrows, "columns": header, "bytes": len(data), "group": group,
                              "sha256": hashlib.sha256(data).hexdigest(), "about": about}


def dims(w):
    cal = []
    for d in days(START, END):
        cal.append([d.isoformat(), d.year, f"Q{(d.month - 1) // 3 + 1}", d.month, calendar.month_abbr[d.month],
                    d.year * 100 + d.month, date(d.year, d.month, 1).isoformat(),
                    d.isoweekday(), calendar.day_abbr[d.weekday()], "Yes" if d.isoweekday() > 5 else "No"])
    w.csv("core/calendar.csv", ["Date", "Year", "Quarter", "MonthNumber", "Month", "YearMonth", "MonthStart",
                                "WeekdayNumber", "Weekday", "IsWeekend"], cal,
          "One row per calendar day, no gaps, two complete years", "core")
    w.csv("core/lines.csv", ["LineID", "LineName", "Area"], LINES, "One row per production line", "core")
    w.csv("core/shifts.csv", ["ShiftID", "ShiftName", "StartTime"], SHIFTS, "One row per shift", "core")
    w.csv("core/products.csv", ["ProductID", "ProductName", "Family", "IdealCycleMin", "UnitCost"],
          [p[:5] for p in PRODUCTS], "One row per product; IdealCycleMin is minutes per unit", "core")
    w.csv("core/reasons.csv", ["ReasonID", "Reason", "Category"], REASONS, "One row per downtime reason", "core")


def production(w):
    rng = random.Random(SEED)
    pinfo = {p[0]: p for p in PRODUCTS}
    runs, events, defects = [], [], []
    run_no = ev_no = df_no = 0
    for d in days(START, END):
        wd = d.isoweekday()
        if wd == 7 or (d.month, d.day) in ((1, 1), (12, 25)):
            continue
        month_index = (d.year - 2024) * 12 + d.month
        for line, _, _ in LINES:
            for shift, _, _ in SHIFTS:
                if wd == 6 and shift != "A":
                    continue
                if rng.random() < 0.02:            # shift not scheduled
                    continue
                prods = rng.sample(LINE_PRODUCTS[line], 2 if rng.random() < 0.35 else 1)
                split = [480] if len(prods) == 1 else rng.choice([[240, 240], [300, 180], [180, 300]])
                for prod, planned in zip(prods, split):
                    run_no += 1
                    rid = f"RUN{run_no:05d}"
                    # --- downtime events for this run ---
                    n_ev = rng.choices([0, 1, 2, 3], [18, 38, 30, 14])[0]
                    weights = dict(REASON_WEIGHT)
                    if line == "L3":
                        weights["R2"] *= 2.6           # planted: L3 breakdowns
                    if line == "L4":
                        weights["R6"] *= 1.7           # planted: L4 minor jams
                    down = 0
                    chosen = []
                    if len(prods) == 2 and prod == prods[1]:
                        chosen.append("R1")            # second run of a shift always has a changeover
                    while len(chosen) < n_ev:
                        chosen.append(rng.choices(list(weights), list(weights.values()))[0])
                    for r in chosen:
                        lo, hi = REASON_MIN[r]
                        m = rng.randint(lo, hi)
                        if line == "L3" and r == "R2" and shift == "C":
                            m = int(m * 1.45)          # planted: longer night-shift repairs
                        if down + m > planned * 0.6:
                            continue
                        down += m
                        ev_no += 1
                        events.append([f"EV{ev_no:05d}", rid, d.isoformat(), line, shift, prod, r, m])
                    run_min = planned - down
                    # --- output ---
                    speed = rng.uniform(0.86, 0.985)
                    if line == "L4":
                        speed -= 0.05
                    if shift == "C":
                        speed -= 0.02
                    units = int(run_min / pinfo[prod][3] * speed)
                    p = pinfo[prod][5]
                    if shift == "C":
                        p *= 1.18
                    if prod == "P5" and line == "L2" and month_index >= 19:
                        p *= 1.0 + 0.28 * (month_index - 18)     # planted: Seal Plate drift from Jul 2025
                    p *= rng.uniform(0.75, 1.25)
                    bad = min(units, sum(1 for _ in range(units) if rng.random() < p))
                    runs.append([rid, d.isoformat(), line, shift, prod, planned, down, run_min, units, bad, units - bad])
                    # --- one primary defect type per defective unit ---
                    wts = [30, 26, 16, 14, 14]
                    if prod == "P5" and line == "L2" and month_index >= 19:
                        wts = [70, 10, 6, 7, 7]
                    tally = {}
                    for t in rng.choices(DEFECT_TYPES, wts, k=bad):
                        tally[t] = tally.get(t, 0) + 1
                    for t in DEFECT_TYPES:
                        if t in tally:
                            df_no += 1
                            defects.append([f"DF{df_no:05d}", rid, d.isoformat(), line, shift, prod, t, tally[t]])
    w.csv("core/production.csv", ["RunID", "Date", "LineID", "ShiftID", "ProductID", "PlannedMinutes", "DowntimeMinutes",
                                  "RunMinutes", "ProducedUnits", "DefectiveUnits", "GoodUnits"], runs,
          "One row per date, line, shift and product run. RunID is unique", "core")
    w.csv("core/downtime.csv", ["EventID", "RunID", "Date", "LineID", "ShiftID", "ProductID", "ReasonID", "DurationMinutes"],
          events, "One row per downtime event; many events can belong to one run", "core")
    w.csv("core/defects.csv", ["DefectID", "RunID", "Date", "LineID", "ShiftID", "ProductID", "DefectType", "DefectiveUnits"],
          defects, "One row per run and primary defect type; each defective unit is counted once", "core")

    # monthly targets at month x line grain
    rng2 = random.Random(SEED + 1)
    actual = {}
    for r in runs:
        k = (r[1][:7], r[2])
        actual[k] = actual.get(k, 0) + r[10]
    rows = []
    for (ym, line) in sorted(actual):
        base = actual[(ym, line)] * rng2.uniform(0.95, 1.09)
        rows.append([ym + "-01", line, int(round(base, -2)), 0.02])
    w.csv("core/targets.csv", ["MonthStart", "LineID", "TargetGoodUnits", "TargetDefectRate"], rows,
          "One row per month and line. A target, never a run-level value", "core")
    w.csv("core/user_lines.csv", ["UserEmail", "LineID"],
          [["ana@example.com", "L1"], ["ana@example.com", "L2"], ["ben@example.com", "L3"],
           ["cho@example.com", "L4"], ["dee@example.com", "L1"], ["dee@example.com", "L2"],
           ["dee@example.com", "L3"], ["dee@example.com", "L4"]],
          "Fictional user to line mapping for row-level security practice", "core")
    return runs


def inventory(w):
    rng = random.Random(SEED + 2)
    w.csv("inventory/customers.csv", ["CustomerID", "CustomerName", "Region"], CUSTOMERS, "One row per customer", "inventory")
    w.csv("inventory/warehouses.csv", ["WarehouseID", "WarehouseName", "Region"], WAREHOUSES, "One row per warehouse", "inventory")
    daily = {(p[0], wh[0]): rng.randint(28, 90) for p in PRODUCTS for wh in WAREHOUSES}
    safety = {k: int(v * rng.uniform(4.0, 7.0)) for k, v in daily.items()}
    on_hand = {k: int(v * rng.uniform(14, 24)) for k, v in daily.items()}
    snaps, d = [], date(2024, 1, 7)
    snap_dates = []
    while d <= END:
        snap_dates.append(d)
        d += timedelta(days=7)
    if snap_dates[-1] != AS_OF:
        snap_dates.append(AS_OF)                      # final as-of snapshot
    for d in snap_dates:
        for k in sorted(daily):
            use = daily[k] * 7 * rng.uniform(0.75, 1.25)
            gap = daily[k] * 18 - on_hand[k]                # replenishment aims at 18 days of cover
            inbound = max(0, daily[k] * 7 * rng.uniform(0.7, 1.3) + 0.35 * gap)
            if k == ("P5", "W2") and d >= date(2025, 9, 1):
                inbound *= 0.55                       # planted: Seal Plate, Coastal DC starved late 2025
            if k == ("P2", "W1") and d >= date(2025, 11, 1):
                inbound *= 0.60                       # planted: Valve Body, Central DC
            level = on_hand[k] - use + inbound
            if level > daily[k] * 26:
                level = daily[k] * 26 * rng.uniform(0.85, 1.0)
            on_hand[k] = max(0, int(level))
            snaps.append([d.isoformat(), k[0], k[1], on_hand[k], safety[k], daily[k]])
    w.csv("inventory/inventory_snapshots.csv",
          ["SnapshotDate", "ProductID", "WarehouseID", "OnHandUnits", "SafetyStockUnits", "AvgDailyDemand"], snaps,
          "One row per snapshot date, product and warehouse. A level, never summed across dates", "inventory")

    lines, ships = [], []
    ln = sh = on = 0
    for d in days(date(2025, 1, 2), date(2025, 12, 30)):
        if d.isoweekday() > 5:
            continue
        for _ in range(rng.choices([2, 3, 4, 5], [20, 35, 30, 15])[0]):
            on += 1
            cust = rng.choice(CUSTOMERS)[0]
            for prod in rng.sample([p[0] for p in PRODUCTS], rng.choices([1, 2, 3], [45, 35, 20])[0]):
                ln += 1
                wh = rng.choice(["W1", "W2"])
                qty = rng.randrange(20, 260, 10)
                promised = d + timedelta(days=rng.choice([5, 7, 7, 10, 14]))
                lid = f"OL{ln:05d}"
                lines.append([lid, f"SO{on:05d}", d.isoformat(), cust, prod, wh, qty, promised.isoformat()])
                risk = 0.10
                if prod == "P5" and wh == "W2" and d >= date(2025, 9, 1):
                    risk = 0.42
                if prod == "P2" and wh == "W1" and d >= date(2025, 11, 1):
                    risk = 0.35
                x = rng.random()
                if x < 0.025 + risk * 0.12:
                    continue                          # nothing shipped yet: a missing shipment
                transit = rng.randint(1, 3)
                late = rng.random() < risk
                deliver = promised + timedelta(days=rng.randint(1, 9) if late else -rng.randint(0, 3))
                deliver = max(deliver, d + timedelta(days=transit))
                parts = [(qty, deliver)]
                y = rng.random()
                if y < 0.10:                          # split into two shipments, second later
                    a = max(10, int(qty * rng.uniform(0.4, 0.8)) // 10 * 10)
                    if a < qty:
                        parts = [(a, deliver), (qty - a, deliver + timedelta(days=rng.randint(1, 8)))]
                elif y < 0.13:                        # short shipped, remainder never sent
                    a = max(10, int(qty * rng.uniform(0.5, 0.9)) // 10 * 10)
                    if a < qty:
                        parts = [(a, deliver)]
                for units, dv in parts:
                    sd = max(d, dv - timedelta(days=transit))
                    if sd > AS_OF:
                        continue
                    sh += 1
                    ships.append([f"SH{sh:05d}", lid, sd.isoformat(), dv.isoformat() if dv <= AS_OF else "", units])
    w.csv("inventory/order_lines.csv", ["OrderLineID", "OrderID", "OrderDate", "CustomerID", "ProductID", "WarehouseID",
                                        "OrderedUnits", "PromisedDate"], lines,
          "One row per order line", "inventory")
    w.csv("inventory/shipments.csv", ["ShipmentID", "OrderLineID", "ShipDate", "DeliveredDate", "ShippedUnits"], ships,
          "One row per shipment. An order line can have zero, one or several; blank DeliveredDate means in transit at the as-of date", "inventory")


def lessons(w):
    w.csv("lessons/shifts.csv", ["Shift", "Units", "Defects"], [["A", 100, 5], ["B", 900, 18]],
          "First lesson: import as Production", "lessons")
    w.csv("lessons/shifts_practice.csv", ["Shift", "Units", "Defects"], [["A", 640, 16], ["B", 250, 10], ["C", 410, 9]],
          "First lesson, independent practice", "lessons")
    w.csv("lessons/shifts_zero.csv", ["Shift", "Units", "Defects"], [["A", 100, 5], ["B", 900, 18], ["C", 0, 0]],
          "First lesson plus a shift that made nothing", "lessons")
    w.csv("lessons/oee_validation.csv",
          ["RunID", "PlannedMinutes", "DowntimeMinutes", "IdealCycleMin", "ProducedUnits", "GoodUnits"],
          [["T1", 480, 60, 0.5, 800, 760]], "One constant-cycle run with a known OEE of 79.1667%", "lessons")


def dirty(w):
    """Small file with documented, intentional faults. See ISSUES.md."""
    hdr = ["RunID", "Date", "Line", "Shift", "Units", "Defects"]
    rng = random.Random(SEED + 3)
    clean = []
    for i in range(1, 41):
        d = date(2025, 3, 3) + timedelta(days=(i - 1) // 6)
        units = rng.randrange(300, 900, 10)
        clean.append([f"D{i:03d}", d.isoformat(), f"L{(i - 1) % 2 + 1}", "ABC"[(i - 1) % 3], units, rng.randint(2, max(3, units // 30))])
    rows = [list(map(str, r)) for r in clean]
    rows[2][2] = " L1"                 # leading space
    rows[8][2] = "l1"                  # lower case
    rows[13][2] = "L2 "                # trailing space
    rows[5][4] = "n/a"                 # text in a number column
    rows[17][4] = "n/a"
    rows[10][5] = ""                   # missing defects
    rows[21][5] = ""
    rows[29][5] = ""
    dup1, dup2 = list(rows[6]), list(rows[24])
    rows.insert(7, dup1)               # exact duplicate of D007
    rows.insert(26, dup2)              # exact duplicate of D025
    rows.append(["", "", "", "", "", ""])
    rows.append(["", "", "", "", "", ""])
    w.csv("dirty/production_dirty.csv", hdr, rows, "44 data rows with documented faults, see ISSUES.md", "dirty")
    # expected clean result: trim+upper line, drop blank rows, drop duplicates, drop the two unusable unit rows
    keep = []
    for r in clean:
        i = int(r[0][1:])
        if i in (6, 18):
            continue
        r = list(r)
        if i in (11, 22, 30):
            r[5] = ""
        keep.append(r)
    w.csv("dirty/production_clean_expected.csv", hdr, keep, "Expected output after the documented repairs", "dirty")
    w.csv("dirty/extract_2025_01.csv", ["RunID", "Date", "Line", "Units", "Defects"],
          [["J1", "2025-01-06", "L1", 520, 11], ["J2", "2025-01-07", "L2", 610, 9], ["J3", "2025-01-08", "L1", 480, 12]],
          "January extract", "dirty")
    w.csv("dirty/extract_2025_02.csv", ["RunID", "Date", "LineID", "Units", "Defects"],
          [["F1", "2025-02-03", "L1", 540, 10], ["F2", "2025-02-04", "L2", 590, 14]],
          "February extract: Line was renamed LineID", "dirty")
    w.csv("dirty/extract_2025_03.csv", ["RunID", "Date", "Line", "Defects", "Units", "Operator"],
          [["M1", "2025-03-03", "L1", 9, 505, "Op 4"], ["M2", "2025-03-04", "L2", 13, 622, "Op 2"],
           ["J3", "2025-01-08", "L1", 12, 480, "Op 4"]],
          "March extract: columns reordered, extra Operator column, January run J3 repeated", "dirty")
    w.csv("dirty/monthly_wide.csv", ["Line", "Jan", "Feb", "Mar", "Apr"],
          [["L1", 1000, 1060, 505, 980], ["L2", 610, 590, 622, 640], ["L3", 720, "", 700, 735]],
          "Spreadsheet-style table to unpivot; L3 has no February value", "dirty")
    issues = """# Documented issues in production_dirty.csv

The file has 44 data rows. Every fault below is intentional.

| Fault | Rows | Repair used for the expected output |
|---|---|---|
| Line has spaces or lower case | D003 (" L1"), D009 ("l1"), D014 ("L2 ") | Trim, then uppercase |
| Units contains the text n/a | D006, D018 | Remove: output unknown, cannot be estimated. Logged as rejected |
| Defects is empty | D011, D022, D030 | Keep the row and keep null. Null means not recorded, not zero |
| Exact duplicate rows | D007, D025 appear twice | Remove duplicates on RunID |
| Fully empty rows | 2 rows at the end | Remove blank rows |

Row audit: 44 read - 2 empty - 2 duplicates - 2 rejected = 38 kept.

The monthly extracts have schema drift: February renames Line to LineID, March reorders
columns, adds Operator and repeats January run J3. Combined: 8 rows read, 1 duplicate, 7 kept.
"""
    p = w.out / "dirty/ISSUES.md"
    p.write_bytes(issues.encode())


def col_letter(i):
    return "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[i]


def workbook(sheets):
    """A small .xlsx written with the standard library only. sheets: (name, title lines, table name or None, header, rows).
    Entries are stored without compression and with a fixed date, so the bytes are the same on every computer."""
    esc = lambda s: str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
    head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    main_ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
    rel_ns = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    pkg = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"'
    files, types, wb_sheets, wb_rels, nt = [], [], [], [], 0

    def cell(r, c, v):
        ref = f"{col_letter(c)}{r}"
        if isinstance(v, date):
            return f'<c r="{ref}" s="1"><v>{(v - date(1899, 12, 30)).days}</v></c>'
        if isinstance(v, (int, float)):
            return f'<c r="{ref}"><v>{v}</v></c>'
        return f'<c r="{ref}" t="inlineStr"><is><t>{esc(v)}</t></is></c>'

    for i, (name, titles, table, header, rows) in enumerate(sheets, 1):
        r, xml = 0, []
        for t in titles:
            r += 1
            if t:
                xml.append(f'<row r="{r}">{cell(r, 0, t)}</row>')
        parts = ""
        if table:
            r += 1
            first = r
            xml.append(f'<row r="{r}">' + "".join(cell(r, c, h) for c, h in enumerate(header)) + "</row>")
            for row in rows:
                r += 1
                xml.append(f'<row r="{r}">' + "".join(cell(r, c, v) for c, v in enumerate(row)) + "</row>")
            nt += 1
            ref = f"A{first}:{col_letter(len(header) - 1)}{r}"
            cols = "".join(f'<tableColumn id="{k}" name="{esc(h)}"/>' for k, h in enumerate(header, 1))
            files.append((f"xl/tables/table{nt}.xml", f'<table {main_ns} id="{nt}" name="{table}" displayName="{table}" ref="{ref}"><autoFilter ref="{ref}"/><tableColumns count="{len(header)}">{cols}</tableColumns><tableStyleInfo name="TableStyleMedium2" showRowStripes="1"/></table>'))
            files.append((f"xl/worksheets/_rels/sheet{i}.xml.rels", f'<Relationships {pkg}><Relationship Id="rId1" Type="{rel_ns}/table" Target="../tables/table{nt}.xml"/></Relationships>'))
            types.append(f'<Override PartName="/xl/tables/table{nt}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>')
            parts = '<tableParts count="1"><tablePart r:id="rId1"/></tableParts>'
        files.append((f"xl/worksheets/sheet{i}.xml", f'<worksheet {main_ns} xmlns:r="{rel_ns}"><sheetData>{"".join(xml)}</sheetData>{parts}</worksheet>'))
        types.append(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>')
        wb_sheets.append(f'<sheet name="{esc(name)}" sheetId="{i}" r:id="rId{i}"/>')
        wb_rels.append(f'<Relationship Id="rId{i}" Type="{rel_ns}/worksheet" Target="worksheets/sheet{i}.xml"/>')
    n = len(sheets) + 1
    wb_rels.append(f'<Relationship Id="rId{n}" Type="{rel_ns}/styles" Target="styles.xml"/>')
    ct = "application/vnd.openxmlformats-officedocument.spreadsheetml"
    files += [
        ("xl/workbook.xml", f'<workbook {main_ns} xmlns:r="{rel_ns}"><sheets>{"".join(wb_sheets)}</sheets></workbook>'),
        ("xl/_rels/workbook.xml.rels", f'<Relationships {pkg}>{"".join(wb_rels)}</Relationships>'),
        ("xl/styles.xml", f'<styleSheet {main_ns}><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/></numFmts><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>'),
        ("_rels/.rels", f'<Relationships {pkg}><Relationship Id="rId1" Type="{rel_ns}/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
    ]
    files.insert(0, ("[Content_Types].xml", f'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="{ct}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="{ct}.styles+xml"/>{"".join(types)}</Types>'))
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_STORED) as z:
        for name, text in files:
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 0
            z.writestr(info, head + text)
    return buf.getvalue()


def daily(w):
    """Starter workbook of the 10-minute plan: two production days of the plant model, as Excel tables and as CSV."""
    header, *rows = list(csv.reader((w.out / "core/production.csv").read_text(encoding="utf-8-sig").splitlines()))
    pick = lambda d: [r for r in rows if r[1] == d]
    conv = lambda r: [date.fromisoformat(v) if c == "Date" else int(v) if c.endswith(("Minutes", "Units")) else v for c, v in zip(header, r)]
    jan, feb = pick("2025-01-06"), pick("2025-02-03")
    w.csv("daily/production_january.csv", header, jan, "Production runs of 6 January 2025. Same rows as the table ProductionJan in the workbook", "daily")
    w.csv("daily/production_february.csv", header, feb, "Production runs of 3 February 2025. Same rows as the table ProductionFeb in the workbook", "daily")
    data = workbook([
        ("Read me", ["Production starter workbook", "Synthetic data for the Power BI Learning Lab. One row is one production run."], None, [], []),
        ("January", ["Production runs, 6 January 2025", ""], "ProductionJan", header, [conv(r) for r in jan]),
        ("February", ["Production runs, 3 February 2025", ""], "ProductionFeb", header, [conv(r) for r in feb])])
    w.blob("daily/production_starter.xlsx", data, "Excel workbook with the tables ProductionJan and ProductionFeb", "daily", len(jan) + len(feb), header)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(Path(__file__).resolve().parent.parent / "datasets"))
    a = ap.parse_args()
    w = Writer(a.out)
    dims(w); runs = production(w); inventory(w); lessons(w); dirty(w); daily(w)
    man = {"generator": "scripts/generate_data.py", "seed": SEED, "asOfDate": AS_OF.isoformat(),
           "calendar": [START.isoformat(), END.isoformat()], "fictional": True, "files": w.manifest}
    (w.out / "manifest.json").write_bytes((json.dumps(man, indent=1) + "\n").encode())
    print(f"{len(w.manifest)} files, {len(runs)} production runs, seed {SEED}")


if __name__ == "__main__":
    main()
