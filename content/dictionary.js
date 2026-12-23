// Meaning and data type of every column, plus the generated Power Query import code.
import { TABLES, INV_TABLES } from './measures.js';
export const DICT = {
  Date: ['date', 'Day of the run. Every table uses the start day of the shift.'], Year: ['whole', 'Calendar year.'], Quarter: ['text', 'Q1 to Q4.'], MonthNumber: ['whole', '1 to 12. Use it to sort Month.'], Month: ['text', 'Short month name.'], YearMonth: ['whole', 'Year and month, for example 202503. Sorts correctly across years.'], MonthStart: ['date', 'First day of the month.'], WeekdayNumber: ['whole', '1 = Monday to 7 = Sunday.'], Weekday: ['text', 'Short day name.'], IsWeekend: ['text', 'Yes or No.'],
  LineID: ['text', 'Key of the production line.'], LineName: ['text', 'Name for reports.'], Area: ['text', 'Part of the plant.'], ShiftID: ['text', 'Key of the shift: A, B or C.'], ShiftName: ['text', 'Day, Evening or Night.'], StartTime: ['time', 'Start of the shift.'], ProductID: ['text', 'Key of the product.'], ProductName: ['text', 'Name for reports.'], Family: ['text', 'Product group.'], IdealCycleMin: ['decimal', 'Ideal minutes per unit. OEE needs it.'], UnitCost: ['decimal', 'Simulated cost of one unit.'],
  ReasonID: ['text', 'Key of the downtime reason.'], Reason: ['text', 'Why the line stopped.'], Category: ['text', 'Group of reasons.'], RunID: ['text', 'Key of one production run.'], PlannedMinutes: ['whole', 'Scheduled time of the run.'], DowntimeMinutes: ['whole', 'Stopped minutes. Equals the sum of the events of the run.'], RunMinutes: ['whole', 'Planned minus downtime.'], ProducedUnits: ['whole', 'All units, good and defective.'], DefectiveUnits: ['whole', 'Rejected units, counted once.'], GoodUnits: ['whole', 'Produced minus defective.'],
  EventID: ['text', 'Key of one stop.'], DurationMinutes: ['whole', 'Length of the stop.'], DefectID: ['text', 'Key of the defect record.'], DefectType: ['text', 'First recorded fault of the units.'], TargetGoodUnits: ['whole', 'Target for the month and line.'], TargetDefectRate: ['decimal', 'Target rate. 0.02 means 2%.'], UserEmail: ['text', 'Example address for row-level security.'],
  CustomerID: ['text', 'Key of the customer.'], CustomerName: ['text', 'Invented name.'], Region: ['text', 'Sales or warehouse region.'], WarehouseID: ['text', 'Key of the warehouse.'], WarehouseName: ['text', 'Name for reports.'], SnapshotDate: ['date', 'Day of the stock count. Never add several dates.'], OnHandUnits: ['whole', 'Stock on that day.'], SafetyStockUnits: ['whole', 'Minimum stock.'], AvgDailyDemand: ['decimal', 'Average units needed per day.'],
  OrderLineID: ['text', 'Key of the order line.'], OrderID: ['text', 'Order. One order can have several lines.'], OrderDate: ['date', 'Day of the order.'], OrderedUnits: ['whole', 'Units ordered.'], PromisedDate: ['date', 'Delivery date promised to the customer.'], ShipmentID: ['text', 'Key of the shipment. One line can have several.'], ShipDate: ['date', 'Day the goods left.'], DeliveredDate: ['date', 'Day of arrival. Empty means not delivered yet.'], ShippedUnits: ['whole', 'Units in this shipment.'],
};
const MT = { date: 'type date', time: 'type time', whole: 'Int64.Type', decimal: 'type number', text: 'type text' };
/** M code that loads one CSV. "en-US" makes the result independent of the regional settings of the computer. */
export const importM = (file, columns) => `let
    Source = Csv.Document(
        File.Contents( DataFolder & "\\${file.replace('/', '\\')}" ),
        [ Delimiter = ",", Encoding = 65001, QuoteStyle = QuoteStyle.Csv ]
    ),
    #"Promoted Headers" = Table.PromoteHeaders( Source, [ PromoteAllScalars = true ] ),
    #"Changed Type" = Table.TransformColumnTypes(
        #"Promoted Headers",
        {
${columns.map(c => `            { "${c}", ${MT[(DICT[c] || ['text'])[0]]} }`).join(',\n')}
        },
        "en-US"
    )
in
    #"Changed Type"`;
export const PARAM_M = '"C:\\PowerBI-Learning-Lab\\datasets" meta [ IsParameterQuery = true, Type = "Text", IsParameterQueryRequired = true ]';
export const PLANT_QUERIES = Object.entries({ ...TABLES, UserLines: 'core/user_lines.csv' }), INV_QUERIES = Object.entries(INV_TABLES);
