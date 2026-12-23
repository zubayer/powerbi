// Reference model and measures. The same text is shown in the lab, shipped as .dax files and recalculated by the tests.
export const TABLES = { Production: 'core/production.csv', Downtime: 'core/downtime.csv', Defects: 'core/defects.csv', Line: 'core/lines.csv', Shift: 'core/shifts.csv', Product: 'core/products.csv', Reason: 'core/reasons.csv', Calendar: 'core/calendar.csv', Target: 'core/targets.csv' };
export const RELS = [
  ...['Production', 'Downtime', 'Defects'].flatMap(f => [['LineID', 'Line[LineID]'], ['ShiftID', 'Shift[ShiftID]'], ['ProductID', 'Product[ProductID]'], ['Date', 'Calendar[Date]']].map(([k, to]) => ({ from: `${f}[${k}]`, to }))),
  { from: 'Downtime[ReasonID]', to: 'Reason[ReasonID]' }, { from: 'Target[LineID]', to: 'Line[LineID]' }, { from: 'Target[MonthStart]', to: 'Calendar[Date]' }];
const M = (name, table, f, note, fmt = '#,0') => ({ name, table, f, note, fmt });
export const MEASURES = [
M('Total Units', 'Production', 'SUM( Production[ProducedUnits] )', 'All units made, good and defective.'),
M('Good Units', 'Production', 'SUM( Production[GoodUnits] )', 'Units that passed inspection.'),
M('Defective Units', 'Production', 'SUM( Production[DefectiveUnits] )', 'Units that failed, counted once per unit.'),
M('Planned Minutes', 'Production', 'SUM( Production[PlannedMinutes] )', 'Time the line was scheduled to run.'),
M('Downtime Minutes', 'Production', 'SUM( Production[DowntimeMinutes] )', 'Stopped minutes recorded on the run.'),
M('Run Minutes', 'Production', '[Planned Minutes] - [Downtime Minutes]', 'Planned time minus stops.'),
M('Ideal Minutes Produced', 'Production', 'SUMX( Production, Production[ProducedUnits] * RELATED( Product[IdealCycleMin] ) )', 'Time all units would need at ideal speed. Works for mixed products.'),
M('Ideal Minutes Good', 'Production', 'SUMX( Production, Production[GoodUnits] * RELATED( Product[IdealCycleMin] ) )', 'Time the good units would need at ideal speed.'),
M('Availability', 'Production', 'DIVIDE( [Run Minutes], [Planned Minutes] )', 'Share of planned time the line ran.', '0.0%'),
M('Performance', 'Production', 'DIVIDE( [Ideal Minutes Produced], [Run Minutes] )', 'Actual speed against ideal speed.', '0.0%'),
M('Quality Time Weighted', 'Production', 'DIVIDE( [Ideal Minutes Good], [Ideal Minutes Produced] )', 'Quality weighted by ideal minutes, so A × P × Q equals OEE for mixed products.', '0.0%'),
M('OEE', 'Production', 'DIVIDE( [Ideal Minutes Good], [Planned Minutes] )', 'Ideal productive minutes divided by planned minutes.', '0.0%'),
M('Defect Rate', 'Production', 'DIVIDE( [Defective Units], [Total Units] )', 'Weighted: total defects over total units.', '0.00%'),
M('Speed Loss Minutes', 'Production', '[Run Minutes] - [Ideal Minutes Produced]', 'Run time not explained by ideal speed.'),
M('Quality Loss Minutes', 'Production', '[Ideal Minutes Produced] - [Ideal Minutes Good]', 'Ideal time spent on units that failed.'),
M('Lost Minutes', 'Production', '[Downtime Minutes] + [Speed Loss Minutes] + [Quality Loss Minutes]', 'All three OEE losses in minutes. Equals planned minutes minus ideal minutes of good units.'),
M('Runs', 'Production', 'COUNTROWS( Production )', 'Number of production runs.'),
M('Event Minutes', 'Downtime', 'SUM( Downtime[DurationMinutes] )', 'Stopped minutes from the event log. Reconciles to Downtime Minutes.'),
M('Stops', 'Downtime', 'COUNTROWS( Downtime )', 'Number of downtime events.'),
M('Reason Share', 'Downtime', 'DIVIDE( [Event Minutes], CALCULATE( [Event Minutes], ALLSELECTED( Reason ) ) )', 'Share of the selected downtime.', '0.0%'),
M('Reason Rank', 'Downtime', 'RANKX( ALLSELECTED( Reason[Reason] ), [Event Minutes], , DESC, DENSE )', 'Position from largest to smallest.', '0'),
M('Cumulative Share', 'Downtime', 'VAR CurrentMinutes = [Event Minutes]\nVAR Running =\n    SUMX(\n        FILTER( ALLSELECTED( Reason[Reason] ), [Event Minutes] >= CurrentMinutes ),\n        [Event Minutes]\n    )\nRETURN\n    DIVIDE( Running, CALCULATE( [Event Minutes], ALLSELECTED( Reason[Reason] ) ) )', 'Running share for a Pareto chart.', '0.0%'),
M('Defects by Type', 'Defects', 'SUM( Defects[DefectiveUnits] )', 'Defective units by first-recorded fault type.'),
M('Target Units', 'Target', 'SUM( Target[TargetGoodUnits] )', 'Monthly target of good units.'),
M('Variance Units', 'Target', '[Good Units] - [Target Units]', 'Actual minus target.', '#,0'),
M('Variance %', 'Target', 'DIVIDE( [Variance Units], [Target Units] )', 'Variance relative to target.', '0.0%'),
M('Good Units PM', 'Production', "CALCULATE( [Good Units], DATEADD( 'Calendar'[Date], -1, MONTH ) )", 'Previous month.'),
M('Good Units PY', 'Production', "CALCULATE( [Good Units], SAMEPERIODLASTYEAR( 'Calendar'[Date] ) )", 'Same period last year.'),
M('Good Units YoY %', 'Production', 'DIVIDE( [Good Units] - [Good Units PY], [Good Units PY] )', 'Growth against last year.', '0.0%'),
M('Good Units YTD', 'Production', "TOTALYTD( [Good Units], 'Calendar'[Date] )", 'Running total from 1 January.'),
M('Defect Rate R3M', 'Production', "CALCULATE(\n    [Defect Rate],\n    DATESINPERIOD( 'Calendar'[Date], MAX( 'Calendar'[Date] ), -3, MONTH )\n)", 'Three-month weighted defect rate.', '0.00%'),
M('Defect Rate PY', 'Production', "CALCULATE( [Defect Rate], SAMEPERIODLASTYEAR( 'Calendar'[Date] ) )", 'Defect rate of the same period last year.', '0.00%'),
M('Reliable Defect Rate', 'Production', 'IF( [Total Units] >= 5000, [Defect Rate] )', 'Defect rate, blank below 5,000 units, because small volumes jump by chance.', '0.00%'),
];
export const INV_TABLES = { Snapshot: 'inventory/inventory_snapshots.csv', OrderLine: 'inventory/order_lines.csv', Shipment: 'inventory/shipments.csv', Customer: 'inventory/customers.csv', Warehouse: 'inventory/warehouses.csv', Product: 'core/products.csv', Calendar: 'core/calendar.csv' };
export const INV_RELS = [{ from: 'Snapshot[SnapshotDate]', to: 'Calendar[Date]' }, { from: 'Snapshot[ProductID]', to: 'Product[ProductID]' }, { from: 'Snapshot[WarehouseID]', to: 'Warehouse[WarehouseID]' }, { from: 'OrderLine[PromisedDate]', to: 'Calendar[Date]' }, { from: 'OrderLine[ProductID]', to: 'Product[ProductID]' }, { from: 'OrderLine[WarehouseID]', to: 'Warehouse[WarehouseID]' }, { from: 'OrderLine[CustomerID]', to: 'Customer[CustomerID]' }, { from: 'Shipment[OrderLineID]', to: 'OrderLine[OrderLineID]' }];
const ASOF = 'DATE( 2025, 12, 31 )';
export const INV_MEASURES = [
M('As Of Date', 'Snapshot', ASOF, 'The fixed date for judging what is open or late.', 'yyyy-mm-dd'),
M('On Hand', 'Snapshot', "CALCULATE( SUM( Snapshot[OnHandUnits] ), LASTDATE( Snapshot[SnapshotDate] ) )", 'Stock at the last snapshot in the selected period. Never adds dates.'),
M('Daily Demand', 'Snapshot', "CALCULATE( SUM( Snapshot[AvgDailyDemand] ), LASTDATE( Snapshot[SnapshotDate] ) )", 'Average units needed per day at the last snapshot.', '#,0.0'),
M('Days of Cover', 'Snapshot', 'DIVIDE( [On Hand], [Daily Demand] )', 'How long stock lasts without new supply.', '0.0'),
M('Items Below Safety', 'Snapshot', "CALCULATE(\n    COUNTROWS( FILTER( Snapshot, Snapshot[OnHandUnits] < Snapshot[SafetyStockUnits] ) ),\n    LASTDATE( Snapshot[SnapshotDate] )\n) + 0", 'Product and warehouse pairs under safety stock at the last snapshot.'),
M('Lowest Days of Cover', 'Snapshot', "CALCULATE(\n    MINX( Snapshot, DIVIDE( Snapshot[OnHandUnits], Snapshot[AvgDailyDemand] ) ),\n    LASTDATE( Snapshot[SnapshotDate] )\n)", 'The shortest cover of any item at the last snapshot. The average hides this item.', '0.0'),
M('Order Lines', 'OrderLine', 'COUNTROWS( OrderLine )', 'All order lines.'),
M('Eligible Lines', 'OrderLine', `CALCULATE( COUNTROWS( OrderLine ), KEEPFILTERS( OrderLine[PromisedDate] <= ${ASOF} ) )`, 'On-time denominator: lines promised on or before the as-of date.'),
M('On Time Lines', 'OrderLine', `COUNTROWS(\n    FILTER(\n        OrderLine,\n        VAR Promise = OrderLine[PromisedDate]\n        VAR Arrived =\n            SUMX(\n                FILTER( RELATEDTABLE( Shipment ), NOT ISBLANK( Shipment[DeliveredDate] ) && Shipment[DeliveredDate] <= Promise ),\n                Shipment[ShippedUnits]\n            )\n        RETURN\n            Promise <= ${ASOF} && Arrived >= OrderLine[OrderedUnits]\n    )\n)`, 'Lines fully delivered by the promised date.'),
M('On Time %', 'OrderLine', 'DIVIDE( [On Time Lines], [Eligible Lines] )', 'On-time in full, by line.', '0.0%'),
M('Late Lines', 'OrderLine', '[Eligible Lines] - [On Time Lines]', 'Eligible lines that missed the promise, including partial and missing shipments.'),
M('Open Late Lines', 'OrderLine', `COUNTROWS(\n    FILTER(\n        OrderLine,\n        VAR Arrived =\n            SUMX(\n                FILTER( RELATEDTABLE( Shipment ), NOT ISBLANK( Shipment[DeliveredDate] ) && Shipment[DeliveredDate] <= ${ASOF} ),\n                Shipment[ShippedUnits]\n            )\n        RETURN\n            OrderLine[PromisedDate] <= ${ASOF} && Arrived < OrderLine[OrderedUnits]\n    )\n)`, 'Lines past the promise that are still not complete on the as-of date.'),
M('Ordered Units', 'OrderLine', 'SUM( OrderLine[OrderedUnits] )', 'Units ordered.'),
M('Delivered Units', 'Shipment', 'CALCULATE( SUM( Shipment[ShippedUnits] ), NOT ISBLANK( Shipment[DeliveredDate] ) )', 'Units that reached the customer.'),
];
// PRODUCT and CALENDAR are DAX function names, so the shipped text always quotes these tables.
export const quoted = f => f.replace(/(?<![\w'])(Product|Calendar)\[/g, "'$1'[");
export const daxText = m => `${m.name} =\n${quoted(m.f).split('\n').map(l => '    ' + l).join('\n')}`;
