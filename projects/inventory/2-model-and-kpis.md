# Data model and KPIs

## Files

| File | Rows | One row is |
| --- | --- | --- |
| inventory/inventory_snapshots.csv | 1260 | One row per snapshot date, product and warehouse. A level, never summed across dates |
| inventory/order_lines.csv | 1514 | One row per order line |
| inventory/shipments.csv | 1557 | One row per shipment. An order line can have zero, one or several; blank DeliveredDate means in transit at the as-of date |
| inventory/customers.csv | 8 | One row per customer |
| inventory/warehouses.csv | 2 | One row per warehouse |
| core/products.csv | 6 | One row per product; IdealCycleMin is minutes per unit |
| core/calendar.csv | 731 | One row per calendar day, no gaps, two complete years |

## Model

- **OrderLine** (one row per order line) connects to Calendar by PromisedDate, Customer by CustomerID, Product by ProductID, Warehouse by WarehouseID. OrderLine: 1,514 rows. Shipment is connected to OrderLine, one line to many shipments.
- **Snapshot** (date, product, warehouse) connects to Calendar by SnapshotDate, Product by ProductID, Warehouse by WarehouseID. Snapshot: 1,260 rows, 105 dates with 12 items each. It has no customer.
- Snapshot and OrderLine have different grains. Do not merge them.
- Calendar connects to PromisedDate. A second, inactive relationship to OrderDate is possible.
- A slicer on Customer must not change the stock. Check this in your report.
- 30 order lines are promised for January 2026. Calendar ends on 31 December 2025, so they appear under (Blank). They are not due yet and do not change the on-time rate.

## KPI definitions

| KPI | Definition | Unit | Note |
| --- | --- | --- | --- |
| On Hand | Stock at the last snapshot in the selected period | Units | Semi-additive: it adds up over products and warehouses, not over dates. |
| Days of Cover | On hand ÷ average daily demand | Days | The average hides single items. |
| Lowest Days of Cover | The smallest cover of one product in one warehouse | Days | Shows the urgent item. |
| Items Below Safety | Product and warehouse pairs below safety stock | Count | On the last snapshot. |
| On Time % | Lines delivered in full by the promised date ÷ all lines promised up to the as-of date | Percent | Missing and partial deliveries are late. Lines promised later are not counted yet. |
| Open Late Lines | Late lines that are still not complete | Count | The work list for customer service. |

## Columns

**inventory/inventory_snapshots.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| SnapshotDate | date | Day of the stock count. Never add several dates. |
| ProductID | text | Key of the product. |
| WarehouseID | text | Key of the warehouse. |
| OnHandUnits | whole | Stock on that day. |
| SafetyStockUnits | whole | Minimum stock. |
| AvgDailyDemand | decimal | Average units needed per day. |

**inventory/order_lines.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| OrderLineID | text | Key of the order line. |
| OrderID | text | Order. One order can have several lines. |
| OrderDate | date | Day of the order. |
| CustomerID | text | Key of the customer. |
| ProductID | text | Key of the product. |
| WarehouseID | text | Key of the warehouse. |
| OrderedUnits | whole | Units ordered. |
| PromisedDate | date | Delivery date promised to the customer. |

**inventory/shipments.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| ShipmentID | text | Key of the shipment. One line can have several. |
| OrderLineID | text | Key of the order line. |
| ShipDate | date | Day the goods left. |
| DeliveredDate | date | Day of arrival. Empty means not delivered yet. |
| ShippedUnits | whole | Units in this shipment. |

**inventory/customers.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| CustomerID | text | Key of the customer. |
| CustomerName | text | Invented name. |
| Region | text | Sales or warehouse region. |

**inventory/warehouses.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| WarehouseID | text | Key of the warehouse. |
| WarehouseName | text | Name for reports. |
| Region | text | Sales or warehouse region. |

**core/products.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| ProductID | text | Key of the product. |
| ProductName | text | Name for reports. |
| Family | text | Product group. |
| IdealCycleMin | decimal | Ideal minutes per unit. OEE needs it. |
| UnitCost | decimal | Simulated cost of one unit. |

**core/calendar.csv**

| Column | Type | Meaning |
| --- | --- | --- |
| Date | date | Day of the run. Every table uses the start day of the shift. |
| Year | whole | Calendar year. |
| Quarter | text | Q1 to Q4. |
| MonthNumber | whole | 1 to 12. Use it to sort Month. |
| Month | text | Short month name. |
| YearMonth | whole | Year and month, for example 202503. Sorts correctly across years. |
| MonthStart | date | First day of the month. |
| WeekdayNumber | whole | 1 = Monday to 7 = Sunday. |
| Weekday | text | Short day name. |
| IsWeekend | text | Yes or No. |

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
