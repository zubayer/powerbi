# Curriculum map

Each objective, where it is practiced, where the solution is, how it is assessed and which source it uses. The PL-300 area is for orientation only.

The solution of each exercise is behind **Show answer** in the lesson. The Desktop result is in the step **In Power BI Desktop**.

## 1. Orientation

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m01-l1 Business questions and KPIs | Tell a count from a rate, and build a weighted defect rate as a measure. | calculation, DAX formula | decision, calculation, DAX formula | 3 questions | Model the data: create single aggregation measures | [Create your own measures in Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-tutorial-create-measures)<br>[DIVIDE function](https://learn.microsoft.com/en-us/dax/divide-function-dax)<br>[DIVIDE function versus the divide operator](https://learn.microsoft.com/en-us/dax/best-practices/dax-divide-function-operator) |
| m01-l2 Desktop, Service, reports and dashboards | Know which Power BI part to use for each job, and find your way around Desktop. | matching, decision | matching, decision, ordering | 3 questions | Manage and secure Power BI: create and manage workspaces and assets | [What is Power BI?](https://learn.microsoft.com/en-us/power-bi/fundamentals/power-bi-overview)<br>[Get Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-get-the-desktop)<br>[Reports and dashboards compared](https://learn.microsoft.com/en-us/power-bi/create-reports/service-dashboards) |
| m01-l3 Import CSV and build a first visual | Bring a CSV file into Power BI, check it, and pick a visual that answers the question. | ordering, chart, decision | chart, decision, calculation | 3 questions | Prepare the data: get data from files; Visualize: select an appropriate visual | [Get started with Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-getting-started)<br>[Text/CSV connector](https://learn.microsoft.com/en-us/power-query/connectors/text-csv)<br>[Visualizations overview in Power BI](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualizations-overview) |

Assessment: checkpoint m01-cp, Explain production by shift (chart, calculation, DAX formula, decision).

## 2. Power Query

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m02-l1 Data profiling and types | Read a column profile and set correct data types before you trust a number. | transformation, calculation, decision | calculation, transformation | 3 questions | Prepare the data: evaluate data, including statistics and column properties | [Using the data profiling tools](https://learn.microsoft.com/en-us/power-query/data-profiling-tools)<br>[Data types in Power Query](https://learn.microsoft.com/en-us/power-query/data-types)<br>[Dealing with errors](https://learn.microsoft.com/en-us/power-query/dealing-with-errors) |
| m02-l2 Nulls, errors and duplicate keys | Choose the right repair for empty rows, nulls, errors and duplicates, and account for every row. | transformation, matching, calculation | transformation, calculation, decision | 3 questions | Prepare the data: resolve inconsistencies, unexpected or null values, and data quality issues | [Dealing with errors in Power Query](https://learn.microsoft.com/en-us/power-query/dealing-with-errors)<br>[Keep or remove duplicate rows](https://learn.microsoft.com/en-us/power-query/working-with-duplicates)<br>[Table.Distinct](https://learn.microsoft.com/en-us/powerquery-m/table-distinct) |
| m02-l3 Applied steps and refresh | Build a cleaning recipe that survives next month's file, and repair it when the source changes. | transformation, decision | ordering, decision, transformation | 3 questions | Prepare the data: transform and load data; resolve data import errors | [Using the Applied Steps list](https://learn.microsoft.com/en-us/power-query/applied-steps)<br>[Data refresh in Power BI](https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data)<br>[Best practices when working with Power Query](https://learn.microsoft.com/en-us/power-query/best-practices) |

Assessment: checkpoint m02-cp, Repair a dirty file with a row audit (transformation, calculation, written answer).

## 3. Transformations

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m03-l1 Merge and join behavior | Add columns from another table with the right join, and prove that no row was lost or doubled. | transformation, matching | transformation, calculation, decision | 3 questions | Prepare the data: merge and append queries; identify and create appropriate keys for joins | [Merge queries overview](https://learn.microsoft.com/en-us/power-query/merge-queries-overview)<br>[Left outer join](https://learn.microsoft.com/en-us/power-query/merge-queries-left-outer)<br>[Table.NestedJoin](https://learn.microsoft.com/en-us/powerquery-m/table-nestedjoin) |
| m03-l2 Append and schema alignment | Stack files that describe the same thing, even when their columns differ. | transformation, decision | transformation, calculation, decision | 3 questions | Prepare the data: merge and append queries | [Append queries](https://learn.microsoft.com/en-us/power-query/append-queries)<br>[Combine files overview](https://learn.microsoft.com/en-us/power-query/combine-files-overview)<br>[Table.Combine](https://learn.microsoft.com/en-us/powerquery-m/table-combine) |
| m03-l3 Pivot, unpivot and introductory M | Turn a wide spreadsheet into a table Power BI can filter, and read the M behind it. | transformation, decision | transformation, calculation, decision | 3 questions | Prepare the data: pivot, unpivot and transpose data | [Unpivot columns](https://learn.microsoft.com/en-us/power-query/unpivot-column)<br>[Pivot columns](https://learn.microsoft.com/en-us/power-query/pivot-columns)<br>[M language: let expression](https://learn.microsoft.com/en-us/powerquery-m/m-spec-introduction) |

Assessment: checkpoint m03-cp, Combine monthly extracts (transformation, calculation, decision).

## 4. Modeling

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m04-l1 Grain, facts and dimensions | Say what one row means, and separate events from descriptions. | matching, calculation, decision | decision, calculation | 3 questions | Model the data: design and implement a data model; fact and dimension tables | [Understand star schema and its importance](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema)<br>[Dimensional modeling: fact tables](https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-fact-tables)<br>[Dimensional modeling: dimension tables](https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-dimension-tables) |
| m04-l2 Keys, cardinality and filter direction | Create a correct relationship and explain blank rows and repeated totals. | relationships, decision | relationships, calculation, decision, DAX formula | 3 questions | Model the data: define a relationship's cardinality and cross-filter direction | [Create and manage relationships](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-create-and-manage-relationships)<br>[Model relationships in Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-relationships-understand)<br>[Bi-directional relationship guidance](https://learn.microsoft.com/en-us/power-bi/guidance/relationships-bidirectional-filtering) |
| m04-l3 Star schema and date tables | Build a star with two facts and a proper calendar. | relationships, DAX formula, decision | relationships, DAX formula, decision | 3 questions | Model the data: star schema; create a common date table | [Understand star schema and its importance](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema)<br>[Create date tables in Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/guidance/model-date-tables)<br>[Set and use date tables](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-date-tables)<br>[Auto date/time guidance](https://learn.microsoft.com/en-us/power-bi/guidance/auto-date-time) |

Assessment: checkpoint m04-cp, Repair a double-counting model (calculation, decision, relationships, DAX formula, written answer).

## 5. DAX basics

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m05-l1 Measures versus columns | Decide whether a calculation belongs in a column or in a measure. | calculation, DAX formula, decision | matching, calculation, DAX formula | 3 questions | Model the data: create calculated tables or columns; create measures | [Tutorial: create your own measures](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-tutorial-create-measures)<br>[Create calculated columns](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-calculated-columns)<br>[DAX overview](https://learn.microsoft.com/en-us/dax/dax-overview) |
| m05-l2 SUM, COUNTROWS and DISTINCTCOUNT | Pick the aggregation that matches the word in the question. | matching, DAX formula | DAX formula, calculation, decision | 3 questions | Model the data: create single aggregation measures | [COUNTROWS function](https://learn.microsoft.com/en-us/dax/countrows-function-dax)<br>[DISTINCTCOUNT function](https://learn.microsoft.com/en-us/dax/distinctcount-function-dax)<br>[AVERAGE function](https://learn.microsoft.com/en-us/dax/average-function-dax) |
| m05-l3 DIVIDE, VAR and RETURN | Write ratios that survive a zero, and structure longer formulas with variables. | decision, DAX formula, ordering | DAX formula, decision | 3 questions | Model the data: use basic statistical functions; use variables | [DIVIDE function versus the divide operator](https://learn.microsoft.com/en-us/dax/best-practices/dax-divide-function-operator)<br>[Use variables to improve your DAX formulas](https://learn.microsoft.com/en-us/dax/best-practices/dax-variables)<br>[VAR statement](https://learn.microsoft.com/en-us/dax/var-dax) |

Assessment: checkpoint m05-cp, Compute weighted defect rate (DAX formula, calculation, written answer).

## 6. DAX context

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m06-l1 Row and filter context | Name the filters that act on any number in a report, and find the rows behind it. | row selection, calculation, matching | row selection, calculation, decision | 3 questions | Model the data: use DAX; row context and filter context | [DAX overview: context](https://learn.microsoft.com/en-us/dax/dax-overview)<br>[Filters and highlighting in reports](https://learn.microsoft.com/en-us/power-bi/create-reports/power-bi-reports-filters-and-highlighting)<br>[SUMX function](https://learn.microsoft.com/en-us/dax/sumx-function-dax) |
| m06-l2 CALCULATE and filter removal | Change the filter context on purpose, for shares, fixed comparisons and benchmarks. | DAX formula, decision | DAX formula, calculation, decision | 3 questions | Model the data: use CALCULATE to manipulate filters | [CALCULATE function](https://learn.microsoft.com/en-us/dax/calculate-function-dax)<br>[REMOVEFILTERS function](https://learn.microsoft.com/en-us/dax/removefilters-function-dax)<br>[KEEPFILTERS function](https://learn.microsoft.com/en-us/dax/keepfilters-function-dax)<br>[ALLSELECTED function](https://learn.microsoft.com/en-us/dax/allselected-function-dax) |
| m06-l3 SUMX and context transition | Calculate row by row when a product of sums would be wrong, and average a measure over groups. | DAX formula, decision | DAX formula, calculation, decision | 3 questions | Model the data: use DAX iterators and context transition | [SUMX function](https://learn.microsoft.com/en-us/dax/sumx-function-dax)<br>[AVERAGEX function](https://learn.microsoft.com/en-us/dax/averagex-function-dax)<br>[CALCULATE function: context transition](https://learn.microsoft.com/en-us/dax/calculate-function-dax) |

Assessment: checkpoint m06-cp, Explain changing totals under slicers (calculation, row selection, DAX formula, written answer).

## 7. Time analysis

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m07-l1 Calendar relationships | Connect facts to one calendar and handle a second date column. | DAX formula, calculation, decision | DAX formula, calculation, decision | 3 questions | Model the data: implement role-playing dimensions; create a common date table | [Create date tables in Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/guidance/model-date-tables)<br>[Active vs inactive relationship guidance](https://learn.microsoft.com/en-us/power-bi/guidance/relationships-active-inactive)<br>[USERELATIONSHIP function](https://learn.microsoft.com/en-us/dax/userelationship-function-dax) |
| m07-l2 Prior period and year-over-year | Compare a month with the month before and with the same month last year. | calculation, DAX formula | calculation, DAX formula | 3 questions | Model the data: implement time intelligence measures | [DATEADD function](https://learn.microsoft.com/en-us/dax/dateadd-function-dax)<br>[SAMEPERIODLASTYEAR function](https://learn.microsoft.com/en-us/dax/sameperiodlastyear-function-dax)<br>[Time intelligence functions](https://learn.microsoft.com/en-us/dax/time-intelligence-functions-dax) |
| m07-l3 Rolling averages and incomplete periods | Smooth a noisy series and stop an unfinished month from causing false alarms. | calculation, DAX formula, decision | calculation, decision, DAX formula | 3 questions | Model the data: time intelligence; semi-additive measures | [DATESINPERIOD function](https://learn.microsoft.com/en-us/dax/datesinperiod-function-dax)<br>[AVERAGEX function](https://learn.microsoft.com/en-us/dax/averagex-function-dax)<br>[TOTALYTD function](https://learn.microsoft.com/en-us/dax/totalytd-function-dax) |

Assessment: checkpoint m07-cp, Validate a monthly comparison (decision, calculation, DAX formula, written answer).

## 8. Report design

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m08-l1 Chart selection and accessible formatting | Pick a chart from the question, and make it readable for everyone. | chart, matching, decision | chart, decision | 3 questions | Visualize and analyze the data: select an appropriate visual; design reports for accessibility | [Design Power BI reports for accessibility](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-accessibility-creating-reports)<br>[Visualizations overview in Power BI](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualizations-overview) |
| m08-l2 Slicers, interactions and tooltips | Give readers control without letting them get lost. | row selection, calculation, chart, decision | row selection, calculation, decision | 3 questions | Visualize and analyze the data: configure slicers, interactions and tooltips | [Change how visuals interact in a report](https://learn.microsoft.com/en-us/power-bi/create-reports/service-reports-visual-interactions)<br>[Create report page tooltips](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-tooltips)<br>[Slicers in Power BI](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-slicers) |
| m08-l3 Drillthrough, bookmarks and navigation | Lead readers from the summary to the evidence and back. | row selection, calculation, decision | ordering, decision, matching | 3 questions | Visualize and analyze the data: configure drillthrough, bookmarks and page navigation | [Set up drillthrough in Power BI reports](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-drillthrough)<br>[Create bookmarks in Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-bookmarks)<br>[Create page and bookmark navigators](https://learn.microsoft.com/en-us/power-bi/create-reports/button-navigators) |

Assessment: checkpoint m08-cp, Create an executive summary (chart, calculation, decision, written answer).

## 9. Industrial analytics

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m09-l1 Throughput and downtime | Calculate output per hour with the right time base, and connect stops to lost units. | calculation, DAX formula | calculation, decision, DAX formula | 3 questions | Model the data: create measures; Visualize and analyze: identify patterns and trends | [DIVIDE function](https://learn.microsoft.com/en-us/dax/divide-function-dax)<br>[SUMX function](https://learn.microsoft.com/en-us/dax/sumx-function-dax) |
| m09-l2 Pareto analysis and quality yield | Find the few causes that matter, and measure quality without hiding rework. | calculation, DAX formula | ordering, calculation, decision, DAX formula | 3 questions | Visualize and analyze the data: create combo charts; identify patterns | [RANKX function](https://learn.microsoft.com/en-us/dax/rankx-function-dax)<br>[ALLSELECTED function](https://learn.microsoft.com/en-us/dax/allselected-function-dax)<br>[Combo chart in Power BI](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-combo-chart) |
| m09-l3 Availability, performance, quality and OEE | Calculate OEE for one run and for a mix of products, and explain which loss matters. | calculation, DAX formula, decision | calculation, decision, DAX formula | 3 questions | Model the data: create measures with iterator functions | [SUMX function](https://learn.microsoft.com/en-us/dax/sumx-function-dax)<br>[RELATED function](https://learn.microsoft.com/en-us/dax/related-function-dax) |

Assessment: checkpoint m09-cp, Diagnose a line loss (calculation, DAX formula, decision, written answer).

## 10. Analysis

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m10-l1 Targets and variance | Compare actuals with a monthly target at the right level of detail. | calculation, DAX formula, decision | calculation, decision, DAX formula | 3 questions | Model the data: create measures; Visualize and analyze: KPI visuals and conditional formatting | [DIVIDE function](https://learn.microsoft.com/en-us/dax/divide-function-dax)<br>[KPI visuals](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-kpi)<br>[Conditional table formatting](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-conditional-table-formatting) |
| m10-l2 Ranking and contribution | Rank causes and show how much each one adds to the total. | calculation, DAX formula, decision | DAX formula, calculation, decision | 3 questions | Visualize and analyze the data: use Top N filters; create ranking measures | [RANKX function](https://learn.microsoft.com/en-us/dax/rankx-function-dax)<br>[TOPN function](https://learn.microsoft.com/en-us/dax/topn-function-dax)<br>[ALLSELECTED function](https://learn.microsoft.com/en-us/dax/allselected-function-dax) |
| m10-l3 What-if scenarios and sensitivity | Build a scenario with clear assumptions and test which one matters most. | calculation, DAX formula, decision | calculation, DAX formula, decision | 3 questions | Model the data: create and use what-if parameters | [Create and use parameters to visualize variables](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-what-if)<br>[SELECTEDVALUE function](https://learn.microsoft.com/en-us/dax/selectedvalue-function-dax) |

Assessment: checkpoint m10-cp, Advise a production manager (calculation, DAX formula, decision, written answer).

## 11. Delivery

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m11-l1 Workspaces, sharing and licensing | Choose where a report lives, who can open it and which licence they need. | decision, ordering | row selection, matching, decision | 3 questions | Manage and secure Power BI: create and manage workspaces; assign workspace roles | [Microsoft Fabric licenses](https://learn.microsoft.com/en-us/fabric/enterprise/licenses)<br>[Power BI service features by license type](https://learn.microsoft.com/en-us/power-bi/fundamentals/service-features-license-type)<br>[Roles in workspaces](https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-roles-new-workspaces) |
| m11-l2 Refresh, credentials and gateways | Keep a published report up to date, and explain why a refresh fails. | matching, decision | decision, calculation | 3 questions | Manage and secure Power BI: configure a semantic model scheduled refresh; identify when a gateway is required | [Data refresh in Power BI](https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data)<br>[Configure scheduled refresh](https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-scheduled-refresh)<br>[What is an on-premises data gateway?](https://learn.microsoft.com/en-us/data-integration/gateway/service-gateway-onprem) |
| m11-l3 Row-level security and role testing | Show each person only their rows, and prove that it works. | calculation, DAX formula, decision | row selection, calculation, DAX formula, decision | 3 questions | Manage and secure Power BI: implement row-level security roles; configure group membership | [Row-level security with Power BI](https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security)<br>[Row-level security guidance](https://learn.microsoft.com/en-us/power-bi/guidance/rls-guidance)<br>[USERPRINCIPALNAME function](https://learn.microsoft.com/en-us/dax/userprincipalname-function-dax) |

Assessment: checkpoint m11-cp, Draft a safe distribution plan (calculation, decision, ordering, written answer).

## 12. Professional practice

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m12-l1 Reconciliation and edge cases | Prove that a report matches its source, and test the difficult cases. | row selection, DAX formula, calculation, decision | calculation, decision, DAX formula | 3 questions | Prepare the data: evaluate data; resolve inconsistencies, unexpected values and data quality issues | [DAX query view](https://learn.microsoft.com/en-us/power-bi/transform-model/dax-query-view)<br>[Data profiling tools](https://learn.microsoft.com/en-us/power-query/data-profiling-tools)<br>[Appropriate use of error functions](https://learn.microsoft.com/en-us/dax/best-practices/dax-error-functions) |
| m12-l2 Performance Analyzer and model size | Find the slow part of a page and make the model smaller without changing the numbers. | calculation, decision, DAX formula | decision, matching | 3 questions | Model the data: optimize model performance using Performance Analyzer | [Use Performance Analyzer to examine report element performance](https://learn.microsoft.com/en-us/power-bi/create-reports/performance-analyzer)<br>[Data reduction techniques for Import modeling](https://learn.microsoft.com/en-us/power-bi/guidance/import-modeling-data-reduction)<br>[Auto date/time guidance](https://learn.microsoft.com/en-us/power-bi/guidance/auto-date-time) |
| m12-l3 Documentation and storytelling | Explain a report so that others can use it, check it and act on it. | ordering, matching, decision | decision, ordering, matching, written answer | 3 questions | Visualize and analyze the data: enhance reports for usability and storytelling | [Tips for designing a great Power BI dashboard](https://learn.microsoft.com/en-us/power-bi/create-reports/service-dashboards-design-tips)<br>[DAX comments and query view](https://learn.microsoft.com/en-us/power-bi/transform-model/dax-query-view)<br>[Smart narratives](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-smart-narrative) |

Assessment: checkpoint m12-cp, Defend a portfolio report (row selection, calculation, DAX formula, decision, written answer).

## 13. Statistics and process control

| Lesson | Objective | Guided exercise | Independent task | Reviews | PL-300 area | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| m13-l1 Average, median and spread | Describe a process with a typical value and a spread, and notice when an average hides a problem. | calculation, DAX formula | calculation, decision, DAX formula | 3 questions | Model the data: create measures; Visualize and analyze the data: identify patterns and trends | [MEDIAN function](https://learn.microsoft.com/en-us/dax/median-function-dax)<br>[STDEV.P function](https://learn.microsoft.com/en-us/dax/stdev-p-function-dax)<br>[PERCENTILE.INC function](https://learn.microsoft.com/en-us/dax/percentile-inc-function-dax) |
| m13-l2 Histograms and outliers | Show the shape of the data with a histogram, and find unusual values with a rule instead of a feeling. | calculation, decision, DAX formula | calculation, row selection, decision, DAX formula | 3 questions | Visualize and analyze the data: use grouping and binning; identify outliers | [Use grouping and binning in Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-grouping-and-binning)<br>[PERCENTILE.INC function](https://learn.microsoft.com/en-us/dax/percentile-inc-function-dax)<br>[Tips for creating reports: histograms](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-tips-and-tricks-for-creating-reports) |
| m13-l3 Control chart with limits | Build a control chart in DAX and tell a real change from normal variation. | calculation, decision, DAX formula | calculation, row selection, decision, DAX formula | 3 questions | Model the data: create measures; Visualize and analyze the data: use the Analytics pane; identify patterns and trends | [Use the Analytics pane in Power BI](https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-analytics-pane)<br>[SQRT function](https://learn.microsoft.com/en-us/dax/sqrt-function-dax)<br>[Line charts in Power BI](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-line-chart) |

Assessment: checkpoint m13-cp, Real change or chance? (calculation, row selection, DAX formula, written answer).
