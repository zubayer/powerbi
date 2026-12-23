# Build guide for Power BI Desktop

1. Reuse the plant model or load the six files of the pack. Relate Defects to Line, Shift, Product and Calendar. *Expected: Defects by Type equals Defective Units: 117,646.*
2. Create the measures. Add a test measure AVERAGEX over the runs and compare it with Defect Rate for 2025. *Expected: weighted 2.23%, simple average 2.28%. Delete the test measure after the comparison.*
3. Page `Trend`: rate and three-month rate by Calendar[YearMonth]. Decide on the axis and explain it. *Expected: December 2025: 2.51% and 2.45%.*
4. Page `Where and what`: filter Seal Plate. Put Calendar[YearMonth] on the X-axis and Line[LineName] in the legend. *Expected: two lines. One rises from 2.6% in June to 7.5% in December.*
5. Find the fault type that changed. Compare January to June with July to December. *Expected: one type grows from 30% to 71% of the defective units.*
6. Page `Single runs`: a table for the inspection. Add a drillthrough on product.
7. Check the shift comparison: put Product[ProductName] and Shift[ShiftName] into a matrix with Defect Rate and Total Units. *Expected: night is higher for every product, so the mix does not explain the gap.*
8. Choose a rule for small samples, use it in one visual, and write it on the page.

## Wireframe

**Trend.** Is the rise real, and is it everywhere?

- Defect rate
- Rate last year
- Defective units
- Produced units
- Rate and three-month rate by month (line)
- Rate by product (bar)
- Rate by line (bar)
- Rate by shift (bar)

**Where and what.** Which product, line and fault type are behind the rise?

- Defect rate
- Reliable rate
- Produced units
- Rate by month, one line per production line
- Pareto of fault types
- Defective units by line
- Defective units by fault type

**Single runs.** Which runs should we inspect first?

- Runs
- Defective units
- Defect rate
- Table of runs with units and defective units

## Chart choices

- The rate axis starts at zero, so that a change from 2.1% to 2.5% does not look like a doubling.
- Each rate has the volume next to it, as a card or in the tooltip.
- Two lines in one color family with direct names are easier to read than six products in six colors.

## Design rules

- One question per page. The most important number is in the upper left corner.
- Titles give the answer. Units are in the title, the axis or the label.
- Blue is the normal color. Amber marks the one point that matters. Color is never the only sign: add a label, a symbol or a position.
- Text has at least 12 points and strong contrast. Every visual has alt text and a place in the tab order.
- Slicers are in the same place on every page. A button clears all of them.
- Cross-filter test: click each bar once. Cards and charts must change to a number that you can explain, then clear the selection.

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
