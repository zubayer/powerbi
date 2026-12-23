# Answer key: Quality improvement

Open this file after your own attempt.

## Control totals

Calculated from the CSV files by `scripts/verify_data.py` and again by the course engine. These are not Power BI Desktop outputs.

| Check | Reference value |
| --- | --- |
| Defective units, all dates | 117,646 |
| Defects by type, all dates | 117,646 |
| Defect rate, 2024 | 2.10% |
| Defect rate, 2025 | 2.23% |
| Defect rate, December 2025 | 2.51% |
| Seal Plate, 2025 | 3.49% |
| Seal Plate on Line 2, 2025 | 4.14% |
| Seal Plate on Line 4, 2025 | 2.86% |
| Seal Plate on Line 2, December 2025 | 7.45% |
| Night shift, 2025 | 2.46% |

## Findings

1. The weighted defect rate rose from 2.10% in 2024 to 2.23% in 2025. December 2025 is 2.51%.
2. One combination explains the rise: Seal Plate on Line 2. Its rate was 2.9% from January to June and 7.5% in December. The same product on Line 4 stayed at 2.9%.
3. Without this combination, the monthly rate of the plant stays between 1.9% and 2.2%.
4. Dimensional faults grew from 30% to 71% of the defective units of this combination. Other fault types did not grow.
5. From July to December this gave about 3,392 extra defective units. At 6.30 per unit this is about 21,400 in unit cost, without sorting, rework or late orders.
6. Night has 2.46%, against 2.11% on days. With the same product mix it would be 2.48%, so the mix does not explain the gap. The gap is not new and needs a separate study.

## Sample recommendation

**Recommendation:** Do not stop three lines. Check the Seal Plate process on Line 2 now: tool condition, offsets and the measuring device. Inspect the dimension at the start of each run until the rate is back below 3%.

**What we know:** the product, the line, the start (July 2025) and the fault type.

**What we assume:** a gradual rise of one dimensional fault fits tool wear. The data does not contain tool changes, so maintenance must confirm it.

**Test:** Change or adjust the tool, then compare the next 10,000 units with the 2.9% level from before July.

## Other good answers

Moving Seal Plate to Line 4 for a time is also a reasonable answer. Then check the capacity of Line 4, which already has the lowest OEE.

## Still to verify in Power BI Desktop

- All measures return the control totals above.
- Relationships are detected or created with the right direction.
- Drillthrough, slicers, reset button and edit interactions work as described.


---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
