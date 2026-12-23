# Data model and KPIs

## Files

| File | Rows | One row is |
| --- | --- | --- |
| core/production.csv | 8763 | One row per date, line, shift and product run. RunID is unique |
| core/downtime.csv | 12520 | One row per downtime event; many events can belong to one run |
| core/targets.csv | 96 | One row per month and line. A target, never a run-level value |
| core/calendar.csv | 731 | One row per calendar day, no gaps, two complete years |
| core/lines.csv | 4 | One row per production line |
| core/shifts.csv | 3 | One row per shift |
| core/products.csv | 6 | One row per product; IdealCycleMin is minutes per unit |
| core/reasons.csv | 8 | One row per downtime reason |

## Model

- **Production** (one row per run) connects to Calendar by Date, Line by LineID, Product by ProductID, Shift by ShiftID. Production: 8,763 runs.
- **Downtime** (one row per stop) connects to Calendar by Date, Line by LineID, Product by ProductID, Shift by ShiftID. Downtime: 12,520 stops. It also connects to Reason by ReasonID.
- Target has one row per line and month. It connects to Line and Calendar only. Show it by line and month, never by shift or product.
- Production and Downtime are both fact tables. Do not connect them directly. They share the dimensions.
- The ideal cycle time lives in Product, because it depends on the product.

## KPI definitions

| KPI | Definition | Unit | Note |
| --- | --- | --- | --- |
| OEE | Ideal minutes of good units ÷ planned minutes | Percent | Valid for a mix of products, because it uses minutes instead of units. |
| Availability | Run minutes ÷ planned minutes | Percent | Loss through stops. |
| Performance | Ideal minutes of all units ÷ run minutes | Percent | Loss through slow running and small stops that nobody recorded. |
| Quality Time Weighted | Ideal minutes of good units ÷ ideal minutes of all units | Percent | Different from good units ÷ all units when cycle times differ. |
| Lost Minutes | Downtime + speed loss + quality loss | Minutes | Makes the three losses comparable. |
| Event Minutes | Sum of stop durations in the event log | Minutes | Must equal Downtime Minutes. |
| Variance % | (Good units − target) ÷ target | Percent | Negative is below target. |

## Columns

**core/production.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| RunID | text | Key of one production run. |
| Date | date | Day of the run. Every table uses the start day of the shift. |
| LineID | text | Key of the production line. |
| ShiftID | text | Key of the shift: A, B or C. |
| ProductID | text | Key of the product. |
| PlannedMinutes | whole | Scheduled time of the run. |
| DowntimeMinutes | whole | Stopped minutes. Equals the sum of the events of the run. |
| RunMinutes | whole | Planned minus downtime. |
| ProducedUnits | whole | All units, good and defective. |
| DefectiveUnits | whole | Rejected units, counted once. |
| GoodUnits | whole | Produced minus defective. |

**core/downtime.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| EventID | text | Key of one stop. |
| RunID | text | Key of one production run. |
| Date | date | Day of the run. Every table uses the start day of the shift. |
| LineID | text | Key of the production line. |
| ShiftID | text | Key of the shift: A, B or C. |
| ProductID | text | Key of the product. |
| ReasonID | text | Key of the downtime reason. |
| DurationMinutes | whole | Length of the stop. |

**core/targets.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| MonthStart | date | First day of the month. |
| LineID | text | Key of the production line. |
| TargetGoodUnits | whole | Target for the month and line. |
| TargetDefectRate | decimal | Target rate. 0.02 means 2%. |

**core/calendar.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| Date | date | Day of the run. Every table uses the start day of the shift. |
| Year | whole | Calendar year. |
| Quarter | text | Q1 to Q4. |
| MonthNumber | whole | 1 to 12. Use it to sort Month. |
| Month | text | Short month name. |
| YearMonth | whole | Year and month, for example 202503. Sorts correctly across years. |
| MonthStart | date | First day of the month. |
| WeekdayNumber | whole | 1 = Monday to 7 = Sunday. |
| Weekday | text | Short day name. |
| IsWeekend | text | Yes or No. |

**core/lines.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| LineID | text | Key of the production line. |
| LineName | text | Name for reports. |
| Area | text | Part of the plant. |

**core/shifts.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| ShiftID | text | Key of the shift: A, B or C. |
| ShiftName | text | Day, Evening or Night. |
| StartTime | time | Start of the shift. |

**core/products.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| ProductID | text | Key of the product. |
| ProductName | text | Name for reports. |
| Family | text | Product group. |
| IdealCycleMin | decimal | Ideal minutes per unit. OEE needs it. |
| UnitCost | decimal | Simulated cost of one unit. |

**core/reasons.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| ReasonID | text | Key of the downtime reason. |
| Reason | text | Why the line stopped. |
| Category | text | Group of reasons. |

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
