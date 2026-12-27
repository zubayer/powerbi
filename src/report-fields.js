// Names that the report, the Studio and the practice data share. This file imports nothing, so every module can use it.
export const FIELDS = { 'Line[LineName]': 'Line', 'Shift[ShiftName]': 'Shift', 'Product[ProductName]': 'Product', 'Calendar[YearMonth]': 'Month', 'Reason[Reason]': 'Stop reason' };
export const SLICERS = ['Line[LineName]', 'Shift[ShiftName]', 'Product[ProductName]'];
export const MEASURE_NAMES = ['Total Units', 'Good Units', 'Defective Units', 'Defect Rate', 'Planned Minutes', 'Downtime Minutes', 'Run Minutes', 'Availability', 'Performance', 'OEE', 'Runs', 'Stops', 'Event Minutes', 'Target Units', 'Variance %', 'Lost Minutes'];
export const COLUMNS = { 'Production[ProducedUnits]': 'Units per run', 'Production[DefectiveUnits]': 'Defects per run', 'Production[DowntimeMinutes]': 'Downtime per run', 'Downtime[DurationMinutes]': 'Minutes per stop' };
export const AGGS = { SUM: 'Sum', AVERAGE: 'Average', MAX: 'Maximum', MIN: 'Minimum', COUNT: 'Count' };
export const CHART_TYPES = { bar: 'Bar chart', column: 'Column chart', line: 'Line chart', table: 'Table', pareto: 'Pareto chart' };
export const UNITS = { 'Total Units': 'units', 'Good Units': 'units', 'Defective Units': 'units', 'Defect Rate': '% of units', 'Planned Minutes': 'minutes', 'Downtime Minutes': 'minutes', 'Run Minutes': 'minutes', Availability: '% of planned minutes', Performance: '% of run minutes', OEE: '% of planned minutes', Runs: 'runs', Stops: 'stop events', 'Event Minutes': 'minutes', 'Target Units': 'good units', 'Variance %': '% of target', 'Lost Minutes': 'minutes' };
