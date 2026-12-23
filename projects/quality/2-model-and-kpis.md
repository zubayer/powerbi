# Data model and KPIs

## Files

| File | Rows | One row is |
| --- | --- | --- |
| core/production.csv | 8763 | One row per date, line, shift and product run. RunID is unique |
| core/defects.csv | 36573 | One row per run and primary defect type; each defective unit is counted once |
| core/calendar.csv | 731 | One row per calendar day, no gaps, two complete years |
| core/lines.csv | 4 | One row per production line |
| core/shifts.csv | 3 | One row per shift |
| core/products.csv | 6 | One row per product; IdealCycleMin is minutes per unit |

## Model

- **Production** (one row per run) connects to Calendar by Date, Line by LineID, Product by ProductID, Shift by ShiftID. Production holds units and defective units.
- **Defects** (run and fault type) connects to Calendar by Date, Line by LineID, Product by ProductID, Shift by ShiftID. Defects splits the defective units of a run by fault type.
- The rate comes from Production. The Defects table has no produced units, so it cannot give a rate by itself.
- Defects by Type must equal Defective Units for every selection of line, shift, product and date.
- DefectType is a column of the fact table. A separate dimension is possible, but not necessary here.

## KPI definitions

| KPI | Definition | Unit | Note |
| --- | --- | --- | --- |
| Defect Rate | Defective units ÷ produced units | Percent | Weighted. Never the average of run percentages. |
| Defect Rate R3M | The same rate over three months | Percent | Calms the line, but reacts later. |
| Defect Rate PY | The same period of last year | Percent | Shows whether the level is new. |
| Defects by Type | Defective units by first recorded fault | Units | Reconciles to Defective Units. |
| Reliable Defect Rate | Defect Rate, blank below 5,000 units | Percent | The limit is a convention of this project. Write it on the page. |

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

**core/defects.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| DefectID | text | Key of the defect record. |
| RunID | text | Key of one production run. |
| Date | date | Day of the run. Every table uses the start day of the shift. |
| LineID | text | Key of the production line. |
| ShiftID | text | Key of the shift: A, B or C. |
| ProductID | text | Key of the product. |
| DefectType | text | First recorded fault of the units. |
| DefectiveUnits | whole | Rejected units, counted once. |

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

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
