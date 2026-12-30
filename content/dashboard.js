// "Build a dashboard": one detailed walkthrough from an empty file to a pinned dashboard.
// Numbers in the text come from V. tests/dashboard.test.mjs compares V with the course engine and with solutions/reference_values.json.
export const V = {
  rows: { Production: 8763, Line: 4, Shift: 3, Calendar: 731 },
  all: { units: '5,435,933', rate: '2.16%', down: '302,891', avail: '90.3%', l3: '91,148', night: '2.42%' },
  y25: { units: '2,712,052', rate: '2.23%', down: '150,408', avail: '90.4%', l3: '45,257', l2rate: '2.53%', l2units: '760,479', night: '2.46%', day: '2.11%', jan: '2.11%', dec: '2.51%' },
};
export const CARDS = ['Total Units', 'Defect Rate', 'Downtime Minutes', 'Availability'];
export const DASH_MEASURES = ['Total Units', 'Defective Units', 'Defect Rate', 'Planned Minutes', 'Downtime Minutes', 'Run Minutes', 'Availability'];
export const FILES = [['core/production.csv', 'Production', 'One row per production run: units, defects, stopped minutes'], ['core/lines.csv', 'Line', 'The four production lines and their names'], ['core/shifts.csv', 'Shift', 'Day, Evening and Night'], ['core/calendar.csv', 'Calendar', 'One row per day in 2024 and 2025']];
export const PACK = 'projects/packs/first-dashboard.zip';
const L = 'https://learn.microsoft.com/en-us/', src = (t, u) => ({ t, u: L + 'power-bi/' + u });

/* step: { do, see, code (measure name), opt }. where: [map, { area: text }]. fix: [what you see, what to do]. show: what the browser preview draws. */
export const STAGES = [
{ id: 'plan', title: 'See what you will build', min: 5,
  why: `You will build one page that a shift manager can read in ten seconds. It answers three questions: **How much did we make? How good was it? Where did we lose time?**

You do not need any experience. Each step tells you what to click and what you should see. Tick a step when it is done. This browser remembers your place.`,
  steps: [
    { do: 'Look at the finished page above. Set **Year** to 2024, then back to 2025. Watch the numbers.', see: `for 2025, Total Units shows ${V.y25.units}.` },
    { do: 'Select the bar **Line 3 Assembly** in the downtime chart.', see: 'the other visuals now show only Line 3. Select the bar again to go back.' },
    { do: 'Say the three questions in your own words. If a visual answers none of them, it does not belong on the page.' }],
  fix: [['I only have a Mac or a phone.', 'Read the walkthrough and use the browser previews. Power BI Desktop needs Windows, so do the building steps later on a Windows computer.']],
  show: { cards: true, charts: ['trend', 'down', 'shift'], slicers: true, titles: true, head: true, finding: true, year: 2025 },
  sources: [src('Dashboards in the Power BI service', 'create-reports/service-dashboards')] },

{ id: 'prepare', title: 'Install Power BI and get the files', min: 15,
  why: `[[Power BI Desktop]] is the free Windows program in which you build. The data is four small CSV files. A CSV file is a plain table that any program can read.`,
  steps: [
    { do: 'On Windows, open the **Microsoft Store**, search for **Power BI Desktop** and select **Get** or **Install**.', see: 'an **Open** button when the installation is finished.' },
    { do: 'Download the file pack with the button above.', see: '«first-dashboard.zip» in your **Downloads** folder.' },
    { do: 'Right-click the zip file and choose **Extract All**. Extract it to «C:\\PowerBI-First».', see: 'a folder «first-dashboard» with four CSV files, a color theme, the measures and this guide.' },
    { do: 'Start Power BI Desktop. Close the welcome window or the sign-in question if one appears. You can build without an account.', see: 'an empty white page, with panes on the right.' },
    { do: 'Choose **File > Save as**. Save the file as «Plant overview» in «C:\\PowerBI-First».', see: 'the name «Plant overview» at the top of the window.' }],
  where: ['report', { r: 'The ribbon with the tabs File, Home, Insert, Modeling and View.', v: 'Three views: Report, Table and Model.', c: 'The canvas. This is your page.', vi: 'Visualizations pane. You choose a chart here.', da: 'Data pane. Your tables will appear here.' }],
  fix: [['The Microsoft Store is blocked on my work computer.', 'Search for "Power BI Desktop" in the Microsoft Download Center and use the installer. Ask your IT team if that is blocked too.'], ['Buttons or windows are cut off.', 'Set the Windows display scaling to 100%. Microsoft recommends a screen of at least 1440 × 900.'], ['I do not see the panes on the right.', 'Open the **View** tab and turn on **Data** and **Visualizations**. In some versions they are small icons at the right edge.']],
  sources: [src('Get Power BI Desktop', 'fundamentals/desktop-get-the-desktop')] },

{ id: 'load', title: 'Load the four files', min: 10,
  why: `Power BI does not change your files. It reads them, remembers how, and keeps a copy inside your report. You open the files in [[Power Query]] first, because names and types are easier to fix there.`,
  steps: [
    { do: 'On the **Home** tab, select the arrow under **Get data**, then **Text/CSV**.', see: 'a window for choosing a file.' },
    { do: 'Open «production.csv» from your folder.', see: 'a preview that starts with RunID, Date and LineID.' },
    { do: 'Select **Transform Data**, not Load.', see: 'a new window: the Power Query Editor.' },
    { do: 'Stay in this window. Select **New Source > Text/CSV**, open «lines.csv» and select **OK**.', see: '«lines» in the list on the left.' },
    { do: 'Do the same for «shifts.csv» and for «calendar.csv».', see: 'four names in the list on the left: production, lines, shifts, calendar.' }],
  where: ['query', { r: 'New Source is on the Home tab.', q: 'Your four files appear here, one below the other.', g: 'A preview of the selected file.', s: 'Every change you make is listed here. The X removes a step.' }],
  fix: [['I selected Load by mistake.', 'Nothing is lost. Choose **Home > Transform data** to open the Power Query Editor.'], ['Everything is in one column.', 'In the preview window, set **Delimiter** to **Comma**.']],
  sources: [{ t: 'Text/CSV connector', u: L + 'power-query/connectors/text-csv' }] },

{ id: 'clean', title: 'Check names and types', min: 10,
  why: `Many wrong dashboards start here. If a date is stored as text, no chart can put it in order. If a number is stored as text, Power BI cannot add it up. Two minutes now can save an hour later.`,
  steps: [
    { do: 'In the list on the left, double-click each name and rename it: **Production**, **Line**, **Shift**, **Calendar**.', see: 'four new names. The formulas in a later stage use exactly these names.' },
    { do: 'Select **Line** and look at the column headers.', see: '«LineID», «LineName» and «Area». If you see Column1, Column2 and Column3, choose **Home > Use First Row as Headers**.' },
    { do: 'Check the headers of **Shift** in the same way.', see: '«ShiftID», «ShiftName» and «StartTime».' },
    { do: 'Select **Production**. Look at the small icon to the left of **Date**.', see: 'a calendar icon. If it shows **ABC**, select the icon and choose **Date**.' },
    { do: 'Check the icons of PlannedMinutes, DowntimeMinutes, RunMinutes, ProducedUnits, DefectiveUnits and GoodUnits.', see: '**123** on each one, which means whole number.' },
    { do: 'Select **Calendar** and check **Date** and **Year**.', see: 'a calendar icon for Date and **123** for Year.' },
    { do: 'Select **Home > Close & Apply**.', see: 'the editor closes. Four tables appear in the **Data** pane.' },
    { do: 'Open **Table view** at the left edge and select **Production**.', see: 'at the bottom of the window: 8,763 rows. Line has 4 rows, Shift has 3 and Calendar has 731.' },
    { do: 'Press **Ctrl+S** to save.' }],
  where: ['query', { q: 'Double-click a name to change it.', g: 'The icon in each header is the data type.', r: 'Home has Use First Row as Headers and Close & Apply.' }],
  fix: [['The word Error appears in a column.', 'The type does not fit. In **Applied Steps** on the right, remove the last **Changed Type** step and choose the type again.'], ['The dates are wrong or empty.', 'Right-click the **Date** header, choose **Change Type > Using Locale**, type **Date** and locale **English (United States)**.'], ['I see fewer rows.', 'You may have a filter step in **Applied Steps**. Remove it.']],
  sources: [src('Data types in Power BI Desktop', 'connect-data/desktop-data-types')] },

{ id: 'connect', title: 'Connect the tables', min: 10,
  why: `Production knows only the code **L3**. The name **Line 3 Assembly** is in another table. A [[relationship]] tells Power BI that both belong together, so a chart can show the name with the units.

The table in the middle holds events. The tables around it describe them. This shape is called a [[star schema]].`,
  steps: [
    { do: 'Select **Model view** at the left edge.', see: 'four boxes, one for each table. Power BI has often drawn some lines already.' },
    { do: 'Drag **LineID** from Production onto **LineID** in Line. Skip this if the line is already there. If a window opens, select **Save**.', see: 'a line between the tables, with **1** at Line and a star at Production.' },
    { do: 'Drag **ShiftID** from Production onto **ShiftID** in Shift.', see: 'a second line, with **1** at Shift.' },
    { do: 'Drag **Date** from Production onto **Date** in Calendar.', see: 'a third line, with **1** at Calendar.' },
    { do: 'Right-click the **Calendar** table and choose **Mark as date table**. Turn it on, choose **Date** and save.', see: 'no error. Power BI now treats this table as your calendar.' },
    { do: 'Open **Manage relationships** in the ribbon.', see: 'exactly three relationships, all active. Delete any other one.' }],
  where: ['model', { v: 'Model view is the icon with connected boxes.', d: 'Drag a column from one box onto the same column in another box.', r: 'Manage relationships shows the full list.' }],
  fix: [['The line has a star at both ends.', 'You connected the wrong columns, or a file is loaded twice. Delete the line and connect the ID columns.'], ['The line is dotted.', 'It is inactive, usually because a second path exists. Open **Manage relationships** and delete the extra one.'], ['Power BI refuses to mark the date table.', 'The Date column must have the type Date and no empty or repeated days. Go back to the last stage and check it.']],
  sources: [src('Create and manage relationships', 'transform-model/desktop-create-and-manage-relationships'), src('Set and use date tables', 'transform-model/desktop-date-tables')] },

{ id: 'measures', title: 'Write seven measures', min: 15,
  why: `A [[measure]] is a named calculation. You write it once. Power BI then calculates it again for every bar, card and filter.

Why not drag DefectiveUnits into a chart? Because a line that makes more units also has more defects. You need the **rate**: defects divided by units. «DIVIDE» does this and stays blank when there are no units.`,
  steps: [
    { do: 'Go back to **Report view**. In the Data pane, right-click **Production** and choose **New measure**.', see: 'a formula bar above the page, with «Measure =».' },
    { do: 'Delete the text, paste this formula and press **Enter**.', code: 'Total Units', see: '**Total Units** with a calculator icon under Production.' },
    { do: 'Create the second measure in the same way. Always start with a right-click on **Production**.', code: 'Defective Units', see: '**Defective Units** in the list.' },
    { do: 'Create the defect rate. It uses the two measures above.', code: 'Defect Rate', see: '**Defect Rate** in the list.' },
    { do: 'Keep **Defect Rate** selected. On the **Measure tools** tab, select **%** and set the decimals to **2**.', see: '**Percentage** in the Format box.' },
    { do: 'Create the planned minutes.', code: 'Planned Minutes' },
    { do: 'Create the stopped minutes.', code: 'Downtime Minutes' },
    { do: 'Create the minutes in which the line really ran.', code: 'Run Minutes' },
    { do: 'Create the share of planned time in which the line ran.', code: 'Availability', see: 'seven measures in the list.' },
    { do: 'Format **Availability** as **%** with **1** decimal. For the five other measures, turn on the comma button for thousands and set **0** decimals.' },
    { do: 'Press **Ctrl+S** to save.' }],
  where: ['report', { da: 'Right-click Production, then New measure.', f: 'Paste the formula here and press Enter.', r: 'Measure tools appears when a measure is selected. The % and decimals are there.' }],
  fix: [['A red line appears under the formula.', 'Check the table name. It must be **Production**, not production1 or production.csv. Then check that every bracket is closed.'], ['The comma is marked as an error.', 'Your Windows region may use a semicolon between arguments. Write «DIVIDE( [Defective Units]; [Total Units] )».'], ['My measure is in the wrong table.', 'It still works. To move it, select it and change **Home table** on the Measure tools tab.'], ['I created a column by mistake.', 'A column has no calculator icon. Right-click it, delete it from the model, and choose **New measure** this time.']],
  show: { cards: true, note: 'These are the results without any filter. You will see them in Power BI in the next stage.' },
  sources: [src('Tutorial: create your own measures', 'transform-model/desktop-tutorial-create-measures'), { t: 'DIVIDE function', u: L + 'dax/divide-function-dax' }] },

{ id: 'cards', title: 'Set up the page and the cards', min: 15,
  why: `People read a page from the top left. Put the most important numbers there, and the reasons below them. Plan the places first. Then you do not have to move everything later.`,
  steps: [
    { do: 'Double-click **Page 1** at the bottom and call it **Overview**.' },
    { do: 'Choose **Insert > Text box**. Type «Plant overview: output, quality and downtime». Set the size to 20 and make it bold.', see: 'your heading. Drag it to the top left.' },
    { do: 'Select an empty place on the page, so that nothing is selected.', see: 'no frame around the text box. This matters: a new visual replaces a selected one.' },
    { do: 'In the **Visualizations** pane, select **Card**. Hold the mouse over an icon to read its name.', see: 'an empty card on the page.' },
    { do: 'Drag these measures into **Values**, in this order: **Total Units**, **Defect Rate**, **Downtime Minutes**, **Availability**.', see: 'four cards next to each other in one visual.' },
    { do: 'Drag the edges until the cards fill the page from left to right, below the heading.' },
    { do: 'Keep the cards selected. Open **Format visual > Visual > Callout values > Values** and set **Display units** to **None**.', see: `the full numbers: ${V.all.units}, ${V.all.rate}, ${V.all.down} and ${V.all.avail}.` },
    { do: 'Compare the four numbers with the preview below, then press **Ctrl+S**.', see: 'the same numbers. If one differs, use the help below before you go on.' }],
  where: ['report', { r: 'Insert > Text box adds the heading.', c: 'Select empty space before you add a new visual.', vi: 'Select Card. Values is the box below the icons. The paintbrush is Format visual.', da: 'Drag measures from here.', p: 'Double-click the tab to rename the page.' }],
  fix: [['I see 5M or 5.44M.', 'This is only a short form. Set **Display units** to **None**.'], ['My defect rate shows 2% or 0.02.', 'Select the measure. On the **Measure tools** tab, choose **%** and set the decimals to 2.'], ['Total Units is different.', 'Open the **Filters** pane. A filter may be active. Then check that Production has 8,763 rows.'], ['My heading disappeared and became a card.', 'It was still selected. Press **Ctrl+Z**, select empty space, and add the card again.']],
  show: { cards: true, head: true },
  sources: [src('Card visual', 'visuals/power-bi-visualization-card')] },

{ id: 'charts', title: 'Add three charts', min: 20,
  why: `Each chart answers one question. A **line** shows change over time. A **bar** compares groups. You do not need other chart types here.

| Question | Chart | Why |
| --- | --- | --- |
| Is quality getting better or worse? | Line, by month | The eye follows a line through time |
| Which line loses the most minutes? | Bar, longest first | Long names stay readable |
| Is one shift worse? | Bar, by shift | Three groups, easy to compare |`,
  steps: [
    { do: 'Select empty space. In **Visualizations**, select **Line chart**.', see: 'an empty chart with boxes for X-axis and Y-axis.' },
    { do: 'Drag **YearMonth** from Calendar to **X-axis** and **Defect Rate** to **Y-axis**.', see: 'a line. It may look strange until the next step.' },
    { do: 'Open **Format visual > Visual > X-axis** and set **Type** to **Categorical**.', see: 'one point for each month. 202401 means January 2024.' },
    { do: 'Select **...** at the corner of the chart, then **Sort axis**. Choose **YearMonth** and **Sort ascending**.', see: 'months in the right order, from 202401 to 202512. The line ends at its highest point.' },
    { do: 'Select empty space, then **Clustered bar chart**. Drag **LineName** from Line to **Y-axis** and **Downtime Minutes** to **X-axis**.', see: `four bars. Line 3 Assembly has the longest one, with ${V.all.l3} minutes.` },
    { do: 'Select **...** on this chart, then **Sort axis > Downtime Minutes** and **Sort descending**.', see: 'the longest bar at the top.' },
    { do: 'Select empty space, then **Clustered bar chart** again. Drag **ShiftName** from Shift to **Y-axis** and **Defect Rate** to **X-axis**.', see: `three bars. Night has the longest one, with ${V.all.night}.` },
    { do: 'For both bar charts, open **Format visual > Visual** and turn on **Data labels**. If you see 91K, open **Data labels** and set **Display units** to **None**.', see: 'the exact value on each bar.' },
    { do: 'Put the line chart across the full width under the cards. Put the two bar charts next to each other below it. Press **Ctrl+S**.', see: 'a page like the preview below.' }],
  where: ['report', { vi: 'Select the chart type, then drop fields into X-axis and Y-axis.', da: 'YearMonth is in Calendar, LineName in Line, ShiftName in Shift.', c: 'Drag a chart by its top edge. Drag a corner to change its size.' }],
  fix: [['Every bar has the same length.', 'The relationship is missing. Go back to **Connect the tables**.'], ['The line has a large gap between 202412 and 202501.', 'The X-axis is still **Continuous**. Set **Type** to **Categorical**.'], ['The new chart replaced my old one.', 'The old chart was selected. Press **Ctrl+Z** and select empty space first.'], ['I see "Sum of" or "Count of" in the chart.', 'You used a column. Remove it and drag the measure with the calculator icon.']],
  show: { cards: true, head: true, charts: ['trend', 'down', 'shift'] },
  sources: [src('X-axis and Y-axis settings', 'visuals/power-bi-visualization-customize-x-axis-and-y-axis')] },

{ id: 'slicers', title: 'Let people filter the page', min: 10,
  why: `A [[slicer]] is a filter that everybody can see. The manager can choose a year or a line without your help. Two slicers are enough here. Every extra one takes space and attention.`,
  steps: [
    { do: 'Select empty space, then **Slicer** in the Visualizations pane. Drag **Year** from Calendar into **Field**.', see: 'a slider from 2024 to 2025, because Year is a number.' },
    { do: 'Open **Format visual > Visual > Slicer settings > Options** and set **Style** to **Dropdown**.', see: 'a small list with 2024 and 2025.' },
    { do: 'Under **Slicer settings > Selection**, turn on **Single select**.', see: 'only one year can be chosen.' },
    { do: 'Select empty space and add a second **Slicer** with **LineName** from Line. Set its style to **Dropdown** too.', see: 'a list with the four lines.' },
    { do: 'Drag both slicers to the top right, next to the heading. Choose **2025**.', see: `Total Units ${V.y25.units}, Defect Rate ${V.y25.rate}, Downtime Minutes ${V.y25.down}, Availability ${V.y25.avail}.` },
    { do: 'Choose **Line 2 Machining** in the second slicer.', see: `Total Units ${V.y25.l2units} and Defect Rate ${V.y25.l2rate}.` },
    { do: 'Clear the line slicer with the small eraser icon in its header. Leave the year on **2025**.', see: `${V.y25.units} again.` },
    { do: 'Select one bar in the downtime chart, then select it again.', see: 'the other visuals react. Power BI connects the visuals on a page for you.' },
    { do: 'Press **Ctrl+S**.' }],
  where: ['report', { vi: 'Select Slicer, then drop one field into it.', da: 'Year is in Calendar. LineName is in Line.', c: 'Place both slicers at the top right.' }],
  fix: [['The slicer changes only some visuals.', 'Select the slicer, choose **Format > Edit interactions**, and select the filter icon on every other visual.'], ['The slicer changes nothing.', 'Use Year from **Calendar** and LineName from **Line**. Then check your three relationships.'], ['I cannot see the eraser.', 'Move the mouse over the slicer. The icon appears in its header.']],
  show: { cards: true, head: true, charts: ['trend', 'down', 'shift'], slicers: true, year: 2025 },
  sources: [src('Slicer visual', 'visuals/power-bi-visualization-slicer-visual')] },

{ id: 'polish', title: 'Make it easy to read', min: 15,
  why: `The page is correct, but "Defect Rate by YearMonth" is the language of the computer. Write titles that a manager understands. Then nobody has to ask you what a chart means.

Why neutral titles and not "Line 3 is the worst"? The slicers can change the result, and then a fixed sentence is wrong. Put the finding into a text box and write **which filter** it belongs to.`,
  steps: [
    { do: 'Select the line chart. Open **Format visual > General > Title** and write «Defect rate by month».', see: 'the new title above the chart.' },
    { do: 'Change the title of the downtime chart to «Downtime minutes by production line».' },
    { do: 'Change the title of the shift chart to «Defect rate by shift».' },
    { do: 'For each chart, open **Format visual > Visual** and turn off **Title** under **X-axis** and **Y-axis**. The chart title already says it.', see: 'more space for the data.' },
    { do: 'On the **Design** tab, select **Import theme** and open «plant-theme.json» from your folder. In older versions the path is **View > Themes > Browse for themes**.', see: 'calmer colors, the same in every chart.' },
    { do: `Add a text box below the heading: «2025, all lines: the night shift has the highest defect rate (${V.y25.night}). Line 3 lost the most time (${V.y25.l3} minutes).»`, see: 'the main message, together with its filter.' },
    { do: 'Select each chart. Under **Format visual > General > Alt text**, describe it in one sentence, for example «Line chart of the defect rate for each month».', see: 'nothing on the page. Screen readers read this text aloud.' },
    { do: 'Select two visuals with **Ctrl** and use **Format > Align** to line up their edges. Press **Ctrl+S**.', see: 'straight edges and equal gaps.' }],
  where: ['report', { vi: 'The paintbrush opens Format visual. It has two parts: Visual and General.', r: 'Design has Import theme. Format has Align. Format appears when a visual is selected.', c: 'Leave some empty space between the visuals.' }],
  fix: [['The theme did not change one of my visuals.', 'Settings that you made by hand stay. Select the visual and reset it to default in the Format pane.'], ['I cannot find the Design tab.', 'Menu names change with the monthly updates. Look for **View > Themes**.'], ['The page still looks crowded.', 'Remove borders and extra legends first. Then make the heading smaller, not the numbers.']],
  show: { cards: true, head: true, finding: true, charts: ['trend', 'down', 'shift'], slicers: true, titles: true, year: 2025 },
  sources: [src('Report themes', 'create-reports/desktop-report-themes'), src('Accessible reports', 'create-reports/desktop-accessibility-creating-reports')] },

{ id: 'check', title: 'Check your numbers', min: 10,
  why: `A beautiful page with a wrong number is worse than no page. Before you show it to anybody, compare it with numbers from another place. The reference values here were calculated from the same CSV files by a separate program.`,
  steps: [
    { do: 'In Power BI, set Year to **2025** and clear the line slicer.' },
    { do: 'Type the three numbers from **your** Power BI page into the number check on this screen. If you do not have Power BI yet, use the preview.', see: '**Correct** three times.' },
    { do: 'Find the highest month in the line chart.', see: `December 2025 with ${V.y25.dec}. January 2025 was ${V.y25.jan}.` },
    { do: 'Do one check by hand: add the four bars of the downtime chart.', see: `${V.y25.down}, the same as the card.` }],
  fix: [['Total Units is right, but the values of the lines are wrong.', 'The relationship between Production and Line is wrong. Open **Model view**.'], [`My defect rate is ${V.all.rate}.`, 'No year is selected. That is the value for both years together.'], ['My number is much too large.', 'A file may be loaded twice, or a relationship connects the wrong columns.']],
  show: { cards: true, head: true, finding: true, charts: ['trend', 'down', 'shift'], slicers: true, titles: true, year: 2025 },
  sources: [] },

{ id: 'publish', title: 'Publish it and pin a dashboard', min: 15, optional: true,
  why: `What you have now is a [[report]]. In daily talk, many people already call it a dashboard. In Power BI, a [[dashboard]] is something else: one page in the web service, made of tiles that you **pin** from reports.

This stage is optional. It needs a free Power BI account with a **work or school** email address. Microsoft does not accept personal addresses such as Gmail for this. Without such an address, a Microsoft 365 trial can create one. Check its conditions first.`,
  steps: [
    { do: 'In Power BI Desktop, select **Home > Publish**. Sign in and save if you are asked.', see: 'a list of workspaces.' },
    { do: 'Choose **My workspace** and **Select**. This space is private to you.', see: 'a success message with a link that opens your report in Power BI.' },
    { do: 'Open the link. Check that Year is still 2025.', see: `your page in the browser, with ${V.y25.units}.` },
    { do: 'Move the mouse over the cards and select the **pin** icon. Choose **New dashboard**, name it «Plant overview» and select **Pin**.', see: 'a message that the visual was pinned.' },
    { do: 'Pin the three charts to the same dashboard. This time choose **Existing dashboard**.' },
    { do: 'Select **Go to dashboard**. Drag the tiles into order and pull a corner to change the size.', see: 'one page with your tiles. Select a tile and the report opens.' }],
  fix: [['Power BI does not accept my email address.', 'Personal addresses do not work. Use a work or school address. Your report in Desktop is complete without this stage.'], ['The dashboard has no slicers.', 'That is normal. A dashboard cannot be filtered with a slicer. To filter, open the report. You can also pin the whole page as a live page: **... > Pin to a dashboard**.'], ['A colleague cannot open it.', 'My workspace is only for you. Sharing usually needs a Pro or Premium Per User license.'], ['I changed the report in Desktop, but the web page is old.', 'Publish again and choose **Replace**. Pin a tile again if you changed its chart type.']],
  show: { cards: true, charts: ['trend', 'down', 'shift'], titles: true, year: 2025, dashboard: true },
  sources: [src('Publish from Power BI Desktop', 'create-reports/desktop-upload-desktop-files'), src('Create a dashboard', 'create-reports/service-dashboard-create'), src('Sign up for Power BI', 'fundamentals/service-self-service-signup-purchase-for-power-bi')] },

{ id: 'explain', title: 'Explain it and go on', min: 10,
  why: `In an interview, few people ask which button you clicked. They ask what you found and how you know that it is right. Practice this short talk aloud.`,
  steps: [
    { do: '**Start with the question.** "The shift manager wanted to see output, quality and lost time on one page."' },
    { do: `**Say the finding with its filter.** "In 2025 the night shift had a defect rate of ${V.y25.night}. The day shift had ${V.y25.day}."` },
    { do: `**Say what it does not prove.** "The rate rose to ${V.y25.dec} in December. The page shows where and when, but not why."` },
    { do: '**Explain how you checked it.** "I compared the totals with a separate calculation from the source files."' },
    { do: 'Change one thing without help. For example, add a slicer for the shift, or show Availability by line.' }],
  fix: [], sources: [] }];

export const CHECK = { parts: [
  { type: 'number', prompt: 'Year 2025, all lines. What does your card **Total Units** show?', answer: 2712052, tol: 0, traps: [[5435933, 'This is the total of both years. Choose **2025** in the Year slicer.'], [2723881, 'This is 2024. Choose **2025**.'], [2651602, 'These are the good units. Use the measure **Total Units**.']] },
  { type: 'number', prompt: 'Year 2025, all lines. What does your card **Defect Rate** show, in percent?', unit: '%', answer: 2.23, tol: .006, traps: [[2.16, 'This is the rate of both years. Choose **2025** in the Year slicer.'], [2.1, 'This is 2024. Choose **2025**.']] },
  { type: 'number', prompt: 'Year 2025. How many **downtime minutes** does Line 3 Assembly have?', answer: 45257, tol: 0, traps: [[91148, 'This is the value of both years. Choose **2025** in the Year slicer.'], [150408, 'This is the total of all four lines. Read the bar of Line 3 Assembly.']] }],
  hints: ['The Year slicer must show 2025. The line slicer must be clear.', 'Turn on **Data labels** to read the exact value of a bar. If you see 45K, set their **Display units** to **None**.'] };
export const stageKey = (s, i) => `${s.id}-${i}`;
export const required = STAGES.filter(s => !s.optional);
/** Progress from the saved ticks: { steps, total, done: Set of finished stage ids, finished }. */
export function dashProgress(ticks = {}) {
  const done = new Set(STAGES.filter(s => s.steps.every((_, i) => ticks[stageKey(s, i)])).map(s => s.id)), keys = required.flatMap(s => s.steps.map((_, i) => stageKey(s, i)));
  return { steps: keys.filter(k => ticks[k]).length, total: keys.length, done, finished: required.every(s => done.has(s.id)) };
}
