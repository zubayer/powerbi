# Build guide for Power BI Desktop

1. Load the seven files. DeliveredDate stays empty when it is empty in the file. *Expected: OrderLine 1,514 rows, Shipment 1,557, Snapshot 1,260.*
2. Relate Shipment to OrderLine by OrderLineID. Relate Calendar to OrderLine[PromisedDate] and Snapshot[SnapshotDate]. *Expected: eight active relationships.*
3. Create the stock measures with LASTDATE. Test On Hand by YearMonth and without a filter. *Expected: 13,433 in total, not 1,577,619.*
4. Create the on-time measures. Count lines, not shipments. *Expected: Eligible 1,484, On Time 1,122, On Time % 75.6%.*
5. Repeat the calculation of sales: leave out all lines without a complete delivery. *Expected: 82.2%. The 119 lines that customers still wait for are missing there.*
6. Create Open Late Lines, and a detail page filtered to these lines. *Expected: 119.*
7. Build the pages. In **Edit interactions**, or by page design, make sure that customers do not filter stock.
8. Compare all control totals and write the memo.

## Wireframe

**Delivery service.** How reliable are we, and for whom?

- On time %
- Eligible lines
- Late lines
- Open late lines
- On time % by promised month (line)
- By product (bar)
- Late lines by customer (bar)
- By warehouse (bar)

**Stock position.** Where can we run out first?

- On hand
- Days of cover
- Lowest cover
- Below safety
- Matrix: cover by product and warehouse
- Lowest cover by month (line)
- On hand by product (bar)

**Order lines.** Which order lines are behind the number?

- Lines
- Late
- Open late
- Table of open late lines, oldest promise first

## Chart choices

- The on-time axis goes from 0% to 100%, because the rate has natural limits.
- The matrix of cover shows all 12 items at once. An average card alone would hide the urgent one.
- Stock and orders are on separate pages, because a customer filter has no meaning for stock.

## Design rules

- One question per page. The most important number is in the upper left corner.
- Titles give the answer. Units are in the title, the axis or the label.
- Blue is the normal color. Amber marks the one point that matters. Color is never the only sign: add a label, a symbol or a position.
- Text has at least 12 points and strong contrast. Every visual has alt text and a place in the tab order.
- Slicers are in the same place on every page. A button clears all of them.
- Cross-filter test: click each bar once. Cards and charts must change to a number that you can explain, then clear the selection.

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
