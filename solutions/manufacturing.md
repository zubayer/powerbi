# Answer key: Manufacturing performance

Open this file after your own attempt.

## Control totals

Calculated from the CSV files by `scripts/verify_data.py` and again by the course engine. These are not Power BI Desktop outputs.

| Check | Reference value |
| --- | --- |
| Good units, all dates | 5,318,287 |
| Good units, 2025 | 2,651,602 |
| Downtime minutes, 2025 | 150,408 |
| Event minutes, 2025 | 150,408 |
| Speed loss minutes, 2025 | 136,474.2 |
| Quality loss minutes, 2025 | 29,063.2 |
| OEE, 2025 | 79.81% |
| OEE of Line 4, 2025 | 77.78% |
| OEE of the night shift, 2025 | 77.92% |
| Mechanical failure on Line 3, 2025 | 23,488 |

## Findings

1. The plant lost 315,945 of 1,564,800 planned minutes in 2025. OEE is 79.8%. Downtime is 48% of the loss, speed 43% and quality 9%.
2. Line 4 has the largest total loss (87,047 minutes) and the lowest OEE (77.8%). Most of it is speed loss: 48,075 minutes. Nobody records a cause for speed loss.
3. Line 3 has the most downtime: 45,257 minutes. Mechanical failures cause 23,488 of them (52%). On the other lines this reason costs 7,856 to 10,790 minutes.
4. Mechanical failure (51,306 minutes) and changeover (51,293 minutes) are equal over the whole plant. The difference appears only by line.
5. Night has an OEE of 77.9%, against 80.7% on days and 80.6% on evenings. Speed is the largest part of the gap.
6. Line 1 has the largest target gap: 22,411 units (−3.6%). Line 3 follows with 14,479 units (−2.6%).

## Sample recommendation

**Recommendation:** Start with mechanical failures on Line 3. It is the largest loss with a known cause, it belongs to one team, and maintenance can act without new equipment.

**Size of the chance (scenario, not a promise):** 25% fewer failure minutes would free 5,872 minutes a year. At the average output of Line 3 (1.555 good units per run minute) this is about 9,100 units, or 63% of its target gap.

**At the same time:** Check the ideal cycle times on Line 4 with a time study. Its speed loss is larger, but the size depends on this standard. If the standard is right, Line 4 becomes the next project.

## Other good answers

A recommendation for changeovers (51,293 minutes on all lines) or for a speed study on Line 4 is also good, if you show the minutes and say what you still need to check.

## Still to verify in Power BI Desktop

- All measures return the control totals above.
- Relationships are detected or created with the right direction.
- Drillthrough, slicers, reset button and edit interactions work as described.


---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
