// The small model for the formula questions: nine runs that a learner can add up by hand.
import { T, calendar } from '../kit.js';
const Production = T('Production', 'RunID,Date,LineID,Shift,ProductID,Planned,Down,Units,Defects', [
  ['R1', '2025-01-10', 'L1', 'Day', 'P1', 480, 40, 800, 8], ['R2', '2025-01-10', 'L2', 'Day', 'P2', 480, 60, 500, 20], ['R3', '2025-01-24', 'L1', 'Night', 'P1', 480, 80, 700, 21],
  ['R4', '2025-02-07', 'L3', 'Day', 'P1', 240, 20, 300, 3], ['R5', '2025-02-07', 'L1', 'Day', 'P2', 480, 30, 650, 13], ['R6', '2025-02-21', 'L2', 'Night', 'P2', 480, 90, 400, 24],
  ['R7', '2025-03-07', 'L1', 'Day', 'P1', 480, 20, 900, 9], ['R8', '2025-03-07', 'L3', 'Night', 'P2', 240, 40, 200, 6], ['R9', '2025-03-21', 'L2', 'Day', 'P1', 480, 50, 550, 11]]);
const Line = T('Line', 'LineID,LineName,Area', [['L1', 'Moulding', 'Forming'], ['L2', 'Machining', 'Forming'], ['L3', 'Assembly', 'Finishing']]);
const Product = T('Product', 'ProductID,ProductName,Cycle', [['P1', 'Pump Housing', 0.5], ['P2', 'Valve Body', 0.6]]);
export const MODEL = { tables: { Production, Line, Product, Calendar: calendar(2025, 2025) },
  relationships: [{ from: 'Production[LineID]', to: 'Line[LineID]' }, { from: 'Production[ProductID]', to: 'Product[ProductID]' }, { from: 'Production[Date]', to: 'Calendar[Date]' }],
  measures: { 'Total Units': 'SUM( Production[Units] )', 'Defective Units': 'SUM( Production[Defects] )', 'Defect Rate': 'DIVIDE( [Defective Units], [Total Units] )' }, dateTable: 'Calendar[Date]' };
