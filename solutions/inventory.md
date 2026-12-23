# Answer key: Inventory and delivery

Open this file after your own attempt.

## Control totals

Calculated from the CSV files by `scripts/verify_data.py` and again by the course engine. These are not Power BI Desktop outputs.

| Check | Reference value |
| --- | --- |
| Order lines | 1,514 |
| Eligible lines | 1,484 |
| On-time lines | 1,122 |
| On-time rate | 75.6% |
| Late lines | 362 |
| Open late lines | 119 |
| Ordered units | 202,040 |
| Delivered units | 187,270 |
| On hand at 31 December 2025 | 13,433 |
| Days of cover | 16.2 |
| Items below safety stock | 1 |
| On-time rate of Seal Plate | 68.7% |

## Findings

1. On-time in full is 75.6%: 1,122 of 1,484 eligible lines. The 82% of sales leaves out 119 lines that were never completed.
2. Of 362 late lines, 243 arrived complete but late, 41 are partial, and 78 have no delivery.
3. On-time delivery fell from 78.1% (January to August) to 71.4% (September to December).
4. Total stock covers 16.2 days, but Seal Plate at Coastal DC covers 4.5 days: 254 units on hand, safety stock 331. It has been below safety stock at every count since 19 October, and at the end of November it covered less than one day.
5. Seal Plate has the lowest service of all products: 68.7%. At Coastal DC it fell from 72.7% to 55.2% after August.
6. The two warehouses are equal: 75.6% and 75.7%. The problem is an item, not a location.
7. Project 2 found a rising defect rate for Seal Plate from July. Fewer good units can explain the falling stock. This link is an assumption.

## Sample recommendation

**Recommendation for this week:** Reserve the next Seal Plate production for Coastal DC. Its stock lasts until about 4 January at the average demand. Check whether Central DC can transfer units without falling below its own safety stock.

**For customers:** Customer service calls about the 119 open late lines, oldest promise first, with a new date.

**For the KPI:** Use one definition from now on: lines delivered in full by the promised date ÷ all lines promised up to today. The number will fall from 82% to 76%. Explain this before the first report, so that nobody reads it as a sudden problem.

**Longer term:** Solve the Seal Plate defects on Line 2 (project 2). A higher safety stock alone would only hide the cause.

## Other good answers

Another as-of rule or a definition by units instead of lines is acceptable, if you write it down and can explain the new number.

## Still to verify in Power BI Desktop

- All measures return the control totals above.
- Relationships are detected or created with the right direction.
- Drillthrough, slicers, reset button and edit interactions work as described.


---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
