# Build guide for Power BI Desktop

1. Create a new file and save it as `manufacturing.pbix`. If you finished module 4, you can save a copy of `plant-model.pbix` instead.
2. **Get data > Text/CSV > Transform data** for the eight files. Name the queries Production, Downtime, Target, Calendar, Line, Shift, Product and Reason. *Expected: Production 8,763 rows, Downtime 12,520, Target 96, Calendar 731, Line 4, Shift 3, Product 6, Reason 8.*
3. Check the data types. Dates are Date, minutes and units are Whole number, IdealCycleMin is Decimal number. *Expected: no errors in column quality.*
4. **Close & Apply**. In Model view create the relationships from the model diagram. *Expected: eleven solid lines, single direction, * at the fact tables.*
5. Right-click Calendar, **Mark as date table**, Date. Sort Month by MonthNumber. Hide the key columns of the fact tables.
6. Create the measures from Total Units to Lost Minutes. Use the list on the tab "KPIs and measures" or DAX query view. *Expected: without filters: Good Units 5,318,287, OEE 79.8%.*
7. Create Event Minutes, Stops, Reason Share and Cumulative Share in the table Downtime. *Expected: Event Minutes 302,891, equal to Downtime Minutes.*
8. Page `Summary`: four **Card** visuals, a slicer for Calendar[Year] and one for Shift[ShiftName]. Select 2025. *Expected: OEE 79.8%, Lost Minutes 315,945, Good Units 2,651,602, Variance −2.0%.*
9. Add a **Stacked bar chart**: Y-axis Line[LineName], X-axis Downtime Minutes, Speed Loss Minutes and Quality Loss Minutes. *Expected: Line 4 has the longest bar, 87,047 minutes in total.*
10. Add a **Line chart** with Calendar[YearMonth] (Categorical) and OEE, and two bar charts of OEE by line and by shift. *Expected: Night 77.9%, Day 80.7%.*
11. Page `Loss analysis`: a **Line and clustered column chart** with Reason[Reason], column Reason Share, line Cumulative Share. Sort by Reason Share, descending. Set both axes from 0 to 1. *Expected: Mechanical failure 34.1%, Changeover 34.1%, together 68.2%.*
12. Add bar charts of Event Minutes by line and by reason. Click Line 3. *Expected: Mechanical failure 23,488 minutes.*
13. Page `Run detail`: a **Table** with the columns of the wireframe. Drag Line[LineName] to **Add drill-through fields here**. *Expected: a Back button appears.*
14. On page 1, right-click Line 3 in the bar chart, **Drill through > Run detail**. Use the Back button with Ctrl + click. *Expected: only runs of Line 3. Downtime Minutes 45,257 for 2025.*
15. **Insert > Buttons > Clear all slicers** and a page navigator. Then test **Format > Edit interactions**: cards must react, slicers must not filter each other. *Expected: one click returns the page to its start.*
16. Import `plant-theme.json` with **Design > Import theme** (older versions: **View > Themes**). Write result titles, units and alt text for each visual.
17. Hidden page `Checks`: a table with the control totals below, plus the date of your check. *Expected: all values match.*

## Wireframe

**Executive summary.** How did the plant perform, and which line loses the most time?

- OEE
- Lost minutes
- Good units
- Variance %
- Lost minutes by line and type (stacked bar)
- OEE by month (line)
- OEE by line (bar)
- OEE by shift (bar)
- Slicers: year, shift. Buttons: clear all slicers, page navigator

**Loss analysis.** What causes the downtime?

- Event minutes
- Stops
- Availability
- Pareto: share and cumulative share by reason
- Downtime by line (bar)
- Downtime by reason (bar, selects)
- Downtime by shift (bar)

**Run detail.** Which runs are behind the number?

- Back button
- Line name as a dynamic title
- Runs
- Downtime minutes
- OEE
- Table: run, date, shift, product, minutes, units, sorted by downtime

## Chart choices

- A **stacked bar** shows both the total loss and its parts. The parts add up, so stacking is correct.
- The **line chart** for OEE does not start at zero. This is allowed for a line, but the axis is written in the subtitle.
- The **Pareto** uses one percentage axis for both the bars and the cumulative line.
- Gauges were left out. They use a lot of space for one number.

## Design rules

- One question per page. The most important number is in the upper left corner.
- Titles give the answer. Units are in the title, the axis or the label.
- Blue is the normal color. Amber marks the one point that matters. Color is never the only sign: add a label, a symbol or a position.
- Text has at least 12 points and strong contrast. Every visual has alt text and a place in the tab order.
- Slicers are in the same place on every page. A button clears all of them.
- Cross-filter test: click each bar once. Cards and charts must change to a number that you can explain, then clear the selection.

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
