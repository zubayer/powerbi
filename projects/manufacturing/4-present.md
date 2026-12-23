# Present the project

## Rubric

| Area | Needs work | Good | Strong |
| --- | --- | --- | --- |
| Data | Row counts and totals were not checked. | Totals match the reference values. | A checks page shows the totals, the date of the check and the source files. |
| Model | One flat table, or relationships between fact tables. | Facts and dimensions are separate, with one-to-many relationships. | Names, hidden keys, a marked date table and descriptions are complete. |
| Measures | Percentages are averaged or typed by hand. | Rates are calculated from totals with DIVIDE. | Each KPI has a written definition, and you can explain one difficult formula. |
| Report | Many visuals without an order. | Each page answers one question. Titles, units and alt text are present. | A new reader finds the main result in ten seconds and can go to the details. |
| Decision | The report ends with charts. | One recommendation with a number and an owner. | Limits, assumptions and the next check are stated openly. |

## Interview walkthrough, 90 seconds

This is an example with the reference results. Use your own words and numbers.

| Time | Part | Example |
| --- | --- | --- |
| 0 to 15 s | The question | "A plant manager could pay for one improvement project. I wanted to know where the plant loses the most time." |
| 15 to 35 s | The approach | "I modelled runs and stop events as separate fact tables. OEE uses ideal minutes, because the products have different cycle times. The downtime in both tables matches to the minute." |
| 35 to 65 s | The finding | "OEE is 79.8%. Line 4 loses the most time, but without a recorded cause. The largest known cause is mechanical failure on Line 3, 23,488 minutes in a year." |
| 65 to 80 s | The decision | "I recommend a maintenance project on Line 3, and a time study on Line 4. A 25% reduction is worth about 9,100 units. That is a scenario." |
| 80 to 90 s | The limit | "The data is simulated. What I can show is the model, the checks and the reasoning." |

## Screenshots

- [ ] Page 1 with 2025 selected
- [ ] Page 2 with Line 3 selected, so that the cross-filter is visible
- [ ] Page 3 after a drillthrough, with the Back button
- [ ] Model view with clear relationship lines
- [ ] The formula bar with the OEE measure
- [ ] The checks page with the control totals

## Resume bullets

Replace the numbers with your own.

- Built a three-page Power BI report on a simulated four-line plant (8,763 runs, 12,520 stops) with a star schema and [number] DAX measures.
- Calculated OEE for mixed products from ideal minutes, and reconciled downtime between two sources to the minute.
- Identified the largest recorded downtime cause and wrote a one-page recommendation with a scenario of [your number] units.

The data is simulated. Say so in the report, in your resume and in the interview.

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
