// The chart questions use real numbers of the simulated plant. Each entry is one query on the full model.
// scripts/build_arena.mjs runs the queries and writes data.js. A test repeats them and compares.
const LINE = 'Line[LineName]', SHIFT = 'Shift[ShiftName]', REASON = 'Reason[Reason]', MONTH = 'Calendar[YearMonth]';
const y2025 = { 'Calendar[Year]': [2025] };
export const QUERIES = {
  lines: { by: LINE, measures: ['Good Units', 'Target Units'], filters: y2025 },
  months: { by: MONTH, measures: ['Good Units', 'Defect Rate'], filters: y2025 },
  shifts: { by: SHIFT, measures: ['Defect Rate', 'Defective Units'], filters: y2025 },
  reasons: { by: REASON, measures: ['Event Minutes', 'Stops'], filters: y2025 },
  lineRates: { by: MONTH, split: LINE, measures: ['Defect Rate'], filters: y2025 },
  late: { model: 'inventory', by: MONTH, measures: ['Late Lines', 'Eligible Lines', 'On Time %'], filters: y2025 },
  partial: { by: MONTH, measures: ['Good Units'], dates: ['2025-07-01', '2025-12-10'] },
};
