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
| 0 to 15 s | The question | "Sales reported 82% on-time delivery, customer service did not believe it, and the warehouse saw 16 days of stock." |
| 15 to 35 s | The approach | "I wrote the definition first. Then I kept stock snapshots and order lines as separate facts, because stock must never be added over time." |
| 35 to 65 s | The finding | "With missing and partial deliveries, on-time is 75.6%. One item in one warehouse has only 4.5 days of stock, and it also has the lowest service." |
| 65 to 80 s | The decision | "I recommended to reserve the next production for this item, and to call the customers of 119 open lines." |
| 80 to 90 s | The limit | "The link between stock and late orders is in time only. The data is simulated." |

## Screenshots

- [ ] The service page with the written definition visible
- [ ] The matrix of cover with the item below safety stock marked
- [ ] Model view with three fact tables
- [ ] The list of open late lines
- [ ] The comparison of the two on-time definitions

## Resume bullets

Replace the numbers with your own.

- Designed a Power BI model with separate facts for stock snapshots, order lines and shipments (simulated data, 1,514 order lines).
- Defined on-time-in-full with a documented denominator, and explained a difference of 6.6 points to a previous figure.
- Found the item with the lowest days of cover, and prioritized 119 open late order lines in a decision memo.

The data is simulated. Say so in the report, in your resume and in the interview.

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
