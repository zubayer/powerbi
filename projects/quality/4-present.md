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
| 0 to 15 s | The question | "The defect rate of a plant rose to 2.5%, and a supervisor wanted to stop three lines." |
| 15 to 35 s | The approach | "I used weighted rates, because runs have different sizes. I compared each product across lines and showed the volume next to each rate." |
| 35 to 65 s | The finding | "One product on one line explains the whole rise: from 2.9% to 7.5% in six months. The same product on another line is stable. The growing fault type is dimensional." |
| 65 to 80 s | The decision | "So I recommended a check of one process, and a test over 10,000 units." |
| 80 to 90 s | The limit | "Tool wear is my assumption, not a result. And the data is simulated." |

## Screenshots

- [ ] The trend page with the title as an answer
- [ ] Seal Plate with one line per production line
- [ ] The Pareto of fault types
- [ ] The rule for small samples, visible on the page
- [ ] The reconciliation of Defects and Production

## Resume bullets

Replace the numbers with your own.

- Analyzed 5.4 million simulated units in Power BI and traced a rising defect rate to one product and line.
- Used weighted rates, rolling three-month rates and a minimum-volume rule to separate a signal from small-sample noise.
- Wrote a decision memo that separates facts, assumptions and the next test.

The data is simulated. Say so in the report, in your resume and in the interview.

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
