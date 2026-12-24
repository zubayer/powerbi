# Build your first Power BI dashboard

This is the walkthrough of the app section "Build a dashboard". Everything is in one place, so you can print it. Buttons, pictures and previews that the steps mention are in the app.

## 1. See what you will build

About 5 minutes.

You will build one page that a shift manager can read in ten seconds. It answers three questions: **How much did we make? How good was it? Where did we lose time?**

You do not need any experience. Each step tells you what to click and what you should see. Tick a step when it is done. This browser remembers your place.

1. Look at the finished page above. Set **Year** to 2024, then back to 2025. Watch the numbers.
   *You should see:* for 2025, Total Units shows 2,712,052.
2. Select the bar **Line 3 Assembly** in the downtime chart.
   *You should see:* the other visuals now show only Line 3. Select the bar again to go back.
3. Say the three questions in your own words. If a visual answers none of them, it does not belong on the page.

**If it looks different**

- **I only have a Mac or a phone.** Read the walkthrough and use the browser previews. Power BI Desktop needs Windows, so do the building steps later on a Windows computer.

## 2. Install Power BI and get the files

About 15 minutes.

Power BI Desktop is the free Windows program in which you build. The data is four small CSV files. A CSV file is a plain table that any program can read.

1. On Windows, open the **Microsoft Store**, search for **Power BI Desktop** and select **Get** or **Install**.
   *You should see:* an **Open** button when the installation is finished.
2. Download the file pack with the button above.
   *You should see:* `first-dashboard.zip` in your **Downloads** folder.
3. Right-click the zip file and choose **Extract All**. Extract it to `C:\PowerBI-First`.
   *You should see:* a folder `first-dashboard` with four CSV files, a color theme, the measures and this guide.
4. Start Power BI Desktop. Close the welcome window or the sign-in question if one appears. You can build without an account.
   *You should see:* an empty white page, with panes on the right.
5. Choose **File > Save as**. Save the file as `Plant overview` in `C:\PowerBI-First`.
   *You should see:* the name `Plant overview` at the top of the window.

**If it looks different**

- **The Microsoft Store is blocked on my work computer.** Search for "Power BI Desktop" in the Microsoft Download Center and use the installer. Ask your IT team if that is blocked too.
- **Buttons or windows are cut off.** Set the Windows display scaling to 100%. Microsoft recommends a screen of at least 1440 × 900.
- **I do not see the panes on the right.** Open the **View** tab and turn on **Data** and **Visualizations**. In some versions they are small icons at the right edge.

## 3. Load the four files

About 10 minutes.

Power BI does not change your files. It reads them, remembers how, and keeps a copy inside your report. You open the files in Power Query first, because names and types are easier to fix there.

1. On the **Home** tab, select the arrow under **Get data**, then **Text/CSV**.
   *You should see:* a window for choosing a file.
2. Open `production.csv` from your folder.
   *You should see:* a preview that starts with RunID, Date and LineID.
3. Select **Transform Data**, not Load.
   *You should see:* a new window: the Power Query Editor.
4. Stay in this window. Select **New Source > Text/CSV**, open `lines.csv` and select **OK**.
   *You should see:* `lines` in the list on the left.
5. Do the same for `shifts.csv` and for `calendar.csv`.
   *You should see:* four names in the list on the left: production, lines, shifts, calendar.

**If it looks different**

- **I selected Load by mistake.** Nothing is lost. Choose **Home > Transform data** to open the Power Query Editor.
- **Everything is in one column.** In the preview window, set **Delimiter** to **Comma**.

## 4. Check names and types

About 10 minutes.

Many wrong dashboards start here. If a date is stored as text, no chart can put it in order. If a number is stored as text, Power BI cannot add it up. Two minutes now can save an hour later.

1. In the list on the left, double-click each name and rename it: **Production**, **Line**, **Shift**, **Calendar**.
   *You should see:* four new names. The formulas in a later stage use exactly these names.
2. Select **Line** and look at the column headers.
   *You should see:* `LineID`, `LineName` and `Area`. If you see Column1, Column2 and Column3, choose **Home > Use First Row as Headers**.
3. Check the headers of **Shift** in the same way.
   *You should see:* `ShiftID`, `ShiftName` and `StartTime`.
4. Select **Production**. Look at the small icon to the left of **Date**.
   *You should see:* a calendar icon. If it shows **ABC**, select the icon and choose **Date**.
5. Check the icons of PlannedMinutes, DowntimeMinutes, RunMinutes, ProducedUnits, DefectiveUnits and GoodUnits.
   *You should see:* **123** on each one, which means whole number.
6. Select **Calendar** and check **Date** and **Year**.
   *You should see:* a calendar icon for Date and **123** for Year.
7. Select **Home > Close & Apply**.
   *You should see:* the editor closes. Four tables appear in the **Data** pane.
8. Open **Table view** at the left edge and select **Production**.
   *You should see:* at the bottom of the window: 8,763 rows. Line has 4 rows, Shift has 3 and Calendar has 731.
9. Press **Ctrl+S** to save.

**If it looks different**

- **The word Error appears in a column.** The type does not fit. In **Applied Steps** on the right, remove the last **Changed Type** step and choose the type again.
- **The dates are wrong or empty.** Right-click the **Date** header, choose **Change Type > Using Locale**, type **Date** and locale **English (United States)**.
- **I see fewer rows.** You may have a filter step in **Applied Steps**. Remove it.

## 5. Connect the tables

About 10 minutes.

Production knows only the code **L3**. The name **Line 3 Assembly** is in another table. A relationship tells Power BI that both belong together, so a chart can show the name with the units.

The table in the middle holds events. The tables around it describe them. This shape is called a star schema.

1. Select **Model view** at the left edge.
   *You should see:* four boxes, one for each table. Power BI has often drawn some lines already.
2. Drag **LineID** from Production onto **LineID** in Line. Skip this if the line is already there. If a window opens, select **Save**.
   *You should see:* a line between the tables, with **1** at Line and a star at Production.
3. Drag **ShiftID** from Production onto **ShiftID** in Shift.
   *You should see:* a second line, with **1** at Shift.
4. Drag **Date** from Production onto **Date** in Calendar.
   *You should see:* a third line, with **1** at Calendar.
5. Right-click the **Calendar** table and choose **Mark as date table**. Turn it on, choose **Date** and save.
   *You should see:* no error. Power BI now treats this table as your calendar.
6. Open **Manage relationships** in the ribbon.
   *You should see:* exactly three relationships, all active. Delete any other one.

**If it looks different**

- **The line has a star at both ends.** You connected the wrong columns, or a file is loaded twice. Delete the line and connect the ID columns.
- **The line is dotted.** It is inactive, usually because a second path exists. Open **Manage relationships** and delete the extra one.
- **Power BI refuses to mark the date table.** The Date column must have the type Date and no empty or repeated days. Go back to the last stage and check it.

## 6. Write seven measures

About 15 minutes.

A measure is a named calculation. You write it once. Power BI then calculates it again for every bar, card and filter.

Why not drag DefectiveUnits into a chart? Because a line that makes more units also has more defects. You need the **rate**: defects divided by units. `DIVIDE` does this and stays blank when there are no units.

1. Go back to **Report view**. In the Data pane, right-click **Production** and choose **New measure**.
   *You should see:* a formula bar above the page, with `Measure =`.
2. Delete the text, paste this formula and press **Enter**.
   *You should see:* **Total Units** with a calculator icon under Production.

   ```
   Total Units =
       SUM( Production[ProducedUnits] )
   ```

3. Create the second measure in the same way. Always start with a right-click on **Production**.
   *You should see:* **Defective Units** in the list.

   ```
   Defective Units =
       SUM( Production[DefectiveUnits] )
   ```

4. Create the defect rate. It uses the two measures above.
   *You should see:* **Defect Rate** in the list.

   ```
   Defect Rate =
       DIVIDE( [Defective Units], [Total Units] )
   ```

5. Keep **Defect Rate** selected. On the **Measure tools** tab, select **%** and set the decimals to **2**.
   *You should see:* **Percentage** in the Format box.
6. Create the planned minutes.

   ```
   Planned Minutes =
       SUM( Production[PlannedMinutes] )
   ```

7. Create the stopped minutes.

   ```
   Downtime Minutes =
       SUM( Production[DowntimeMinutes] )
   ```

8. Create the minutes in which the line really ran.

   ```
   Run Minutes =
       [Planned Minutes] - [Downtime Minutes]
   ```

9. Create the share of planned time in which the line ran.
   *You should see:* seven measures in the list.

   ```
   Availability =
       DIVIDE( [Run Minutes], [Planned Minutes] )
   ```

10. Format **Availability** as **%** with **1** decimal. For the five other measures, turn on the comma button for thousands and set **0** decimals.
11. Press **Ctrl+S** to save.

**If it looks different**

- **A red line appears under the formula.** Check the table name. It must be **Production**, not production1 or production.csv. Then check that every bracket is closed.
- **The comma is marked as an error.** Your Windows region may use a semicolon between arguments. Write `DIVIDE( [Defective Units]; [Total Units] )`.
- **My measure is in the wrong table.** It still works. To move it, select it and change **Home table** on the Measure tools tab.
- **I created a column by mistake.** A column has no calculator icon. Right-click it, delete it from the model, and choose **New measure** this time.

## 7. Set up the page and the cards

About 15 minutes.

People read a page from the top left. Put the most important numbers there, and the reasons below them. Plan the places first. Then you do not have to move everything later.

1. Double-click **Page 1** at the bottom and call it **Overview**.
2. Choose **Insert > Text box**. Type `Plant overview: output, quality and downtime`. Set the size to 20 and make it bold.
   *You should see:* your heading. Drag it to the top left.
3. Select an empty place on the page, so that nothing is selected.
   *You should see:* no frame around the text box. This matters: a new visual replaces a selected one.
4. In the **Visualizations** pane, select **Card**. Hold the mouse over an icon to read its name.
   *You should see:* an empty card on the page.
5. Drag these measures into **Values**, in this order: **Total Units**, **Defect Rate**, **Downtime Minutes**, **Availability**.
   *You should see:* four cards next to each other in one visual.
6. Drag the edges until the cards fill the page from left to right, below the heading.
7. Keep the cards selected. Open **Format visual > Visual > Callout values > Values** and set **Display units** to **None**.
   *You should see:* the full numbers: 5,435,933, 2.16%, 302,891 and 90.3%.
8. Compare the four numbers with the preview below, then press **Ctrl+S**.
   *You should see:* the same numbers. If one differs, use the help below before you go on.

**If it looks different**

- **I see 5M or 5.44M.** This is only a short form. Set **Display units** to **None**.
- **My defect rate shows 2% or 0.02.** Select the measure. On the **Measure tools** tab, choose **%** and set the decimals to 2.
- **Total Units is different.** Open the **Filters** pane. A filter may be active. Then check that Production has 8,763 rows.
- **My heading disappeared and became a card.** It was still selected. Press **Ctrl+Z**, select empty space, and add the card again.

## 8. Add three charts

About 20 minutes.

Each chart answers one question. A **line** shows change over time. A **bar** compares groups. You do not need other chart types here.

| Question | Chart | Why |
| --- | --- | --- |
| Is quality getting better or worse? | Line, by month | The eye follows a line through time |
| Which line loses the most minutes? | Bar, longest first | Long names stay readable |
| Is one shift worse? | Bar, by shift | Three groups, easy to compare |

1. Select empty space. In **Visualizations**, select **Line chart**.
   *You should see:* an empty chart with boxes for X-axis and Y-axis.
2. Drag **YearMonth** from Calendar to **X-axis** and **Defect Rate** to **Y-axis**.
   *You should see:* a line. It may look strange until the next step.
3. Open **Format visual > Visual > X-axis** and set **Type** to **Categorical**.
   *You should see:* one point for each month. 202401 means January 2024.
4. Select **...** at the corner of the chart, then **Sort axis**. Choose **YearMonth** and **Sort ascending**.
   *You should see:* months in the right order, from 202401 to 202512. The line ends at its highest point.
5. Select empty space, then **Clustered bar chart**. Drag **LineName** from Line to **Y-axis** and **Downtime Minutes** to **X-axis**.
   *You should see:* four bars. Line 3 Assembly has the longest one, with 91,148 minutes.
6. Select **...** on this chart, then **Sort axis > Downtime Minutes** and **Sort descending**.
   *You should see:* the longest bar at the top.
7. Select empty space, then **Clustered bar chart** again. Drag **ShiftName** from Shift to **Y-axis** and **Defect Rate** to **X-axis**.
   *You should see:* three bars. Night has the longest one, with 2.42%.
8. For both bar charts, open **Format visual > Visual** and turn on **Data labels**. If you see 91K, open **Data labels** and set **Display units** to **None**.
   *You should see:* the exact value on each bar.
9. Put the line chart across the full width under the cards. Put the two bar charts next to each other below it. Press **Ctrl+S**.
   *You should see:* a page like the preview below.

**If it looks different**

- **Every bar has the same length.** The relationship is missing. Go back to **Connect the tables**.
- **The line has a large gap between 202412 and 202501.** The X-axis is still **Continuous**. Set **Type** to **Categorical**.
- **The new chart replaced my old one.** The old chart was selected. Press **Ctrl+Z** and select empty space first.
- **I see "Sum of" or "Count of" in the chart.** You used a column. Remove it and drag the measure with the calculator icon.

## 9. Let people filter the page

About 10 minutes.

A slicer is a filter that everybody can see. The manager can choose a year or a line without your help. Two slicers are enough here. Every extra one takes space and attention.

1. Select empty space, then **Slicer** in the Visualizations pane. Drag **Year** from Calendar into **Field**.
   *You should see:* a slider from 2024 to 2025, because Year is a number.
2. Open **Format visual > Visual > Slicer settings > Options** and set **Style** to **Dropdown**.
   *You should see:* a small list with 2024 and 2025.
3. Under **Slicer settings > Selection**, turn on **Single select**.
   *You should see:* only one year can be chosen.
4. Select empty space and add a second **Slicer** with **LineName** from Line. Set its style to **Dropdown** too.
   *You should see:* a list with the four lines.
5. Drag both slicers to the top right, next to the heading. Choose **2025**.
   *You should see:* Total Units 2,712,052, Defect Rate 2.23%, Downtime Minutes 150,408, Availability 90.4%.
6. Choose **Line 2 Machining** in the second slicer.
   *You should see:* Total Units 760,479 and Defect Rate 2.53%.
7. Clear the line slicer with the small eraser icon in its header. Leave the year on **2025**.
   *You should see:* 2,712,052 again.
8. Select one bar in the downtime chart, then select it again.
   *You should see:* the other visuals react. Power BI connects the visuals on a page for you.
9. Press **Ctrl+S**.

**If it looks different**

- **The slicer changes only some visuals.** Select the slicer, choose **Format > Edit interactions**, and select the filter icon on every other visual.
- **The slicer changes nothing.** Use Year from **Calendar** and LineName from **Line**. Then check your three relationships.
- **I cannot see the eraser.** Move the mouse over the slicer. The icon appears in its header.

## 10. Make it easy to read

About 15 minutes.

The page is correct, but "Defect Rate by YearMonth" is the language of the computer. Write titles that a manager understands. Then nobody has to ask you what a chart means.

Why neutral titles and not "Line 3 is the worst"? The slicers can change the result, and then a fixed sentence is wrong. Put the finding into a text box and write **which filter** it belongs to.

1. Select the line chart. Open **Format visual > General > Title** and write `Defect rate by month`.
   *You should see:* the new title above the chart.
2. Change the title of the downtime chart to `Downtime minutes by production line`.
3. Change the title of the shift chart to `Defect rate by shift`.
4. For each chart, open **Format visual > Visual** and turn off **Title** under **X-axis** and **Y-axis**. The chart title already says it.
   *You should see:* more space for the data.
5. On the **Design** tab, select **Import theme** and open `plant-theme.json` from your folder. In older versions the path is **View > Themes > Browse for themes**.
   *You should see:* calmer colors, the same in every chart.
6. Add a text box below the heading: `2025, all lines: the night shift has the highest defect rate (2.46%). Line 3 lost the most time (45,257 minutes).`
   *You should see:* the main message, together with its filter.
7. Select each chart. Under **Format visual > General > Alt text**, describe it in one sentence, for example `Line chart of the defect rate for each month`.
   *You should see:* nothing on the page. Screen readers read this text aloud.
8. Select two visuals with **Ctrl** and use **Format > Align** to line up their edges. Press **Ctrl+S**.
   *You should see:* straight edges and equal gaps.

**If it looks different**

- **The theme did not change one of my visuals.** Settings that you made by hand stay. Select the visual and reset it to default in the Format pane.
- **I cannot find the Design tab.** Menu names change with the monthly updates. Look for **View > Themes**.
- **The page still looks crowded.** Remove borders and extra legends first. Then make the heading smaller, not the numbers.

## 11. Check your numbers

About 10 minutes.

A beautiful page with a wrong number is worse than no page. Before you show it to anybody, compare it with numbers from another place. The reference values here were calculated from the same CSV files by a separate program.

1. In Power BI, set Year to **2025** and clear the line slicer.
2. Type the three numbers from **your** Power BI page into the number check on this screen. If you do not have Power BI yet, use the preview.
   *You should see:* **Correct** three times.
3. Find the highest month in the line chart.
   *You should see:* December 2025 with 2.51%. January 2025 was 2.11%.
4. Do one check by hand: add the four bars of the downtime chart.
   *You should see:* 150,408, the same as the card.

**If it looks different**

- **Total Units is right, but the values of the lines are wrong.** The relationship between Production and Line is wrong. Open **Model view**.
- **My defect rate is 2.16%.** No year is selected. That is the value for both years together.
- **My number is much too large.** A file may be loaded twice, or a relationship connects the wrong columns.

## 12. Publish it and pin a dashboard (optional)

About 15 minutes.

What you have now is a report. In daily talk, many people already call it a dashboard. In Power BI, a dashboard is something else: one page in the web service, made of tiles that you **pin** from reports.

This stage is optional. It needs a free Power BI account with a **work or school** email address. Microsoft does not accept personal addresses such as Gmail for this. Without such an address, a Microsoft 365 trial can create one. Check its conditions first.

1. In Power BI Desktop, select **Home > Publish**. Sign in and save if you are asked.
   *You should see:* a list of workspaces.
2. Choose **My workspace** and **Select**. This space is private to you.
   *You should see:* a success message with a link that opens your report in Power BI.
3. Open the link. Check that Year is still 2025.
   *You should see:* your page in the browser, with 2,712,052.
4. Move the mouse over the cards and select the **pin** icon. Choose **New dashboard**, name it `Plant overview` and select **Pin**.
   *You should see:* a message that the visual was pinned.
5. Pin the three charts to the same dashboard. This time choose **Existing dashboard**.
6. Select **Go to dashboard**. Drag the tiles into order and pull a corner to change the size.
   *You should see:* one page with your tiles. Select a tile and the report opens.

**If it looks different**

- **Power BI does not accept my email address.** Personal addresses do not work. Use a work or school address. Your report in Desktop is complete without this stage.
- **The dashboard has no slicers.** That is normal. A dashboard cannot be filtered with a slicer. To filter, open the report. You can also pin the whole page as a live page: **... > Pin to a dashboard**.
- **A colleague cannot open it.** My workspace is only for you. Sharing usually needs a Pro or Premium Per User license.
- **I changed the report in Desktop, but the web page is old.** Publish again and choose **Replace**. Pin a tile again if you changed its chart type.

## 13. Explain it and go on

About 10 minutes.

In an interview, few people ask which button you clicked. They ask what you found and how you know that it is right. Practice this short talk aloud.

1. **Start with the question.** "The shift manager wanted to see output, quality and lost time on one page."
2. **Say the finding with its filter.** "In 2025 the night shift had a defect rate of 2.46%. The day shift had 2.11%."
3. **Say what it does not prove.** "The rate rose to 2.51% in December. The page shows where and when, but not why."
4. **Explain how you checked it.** "I compared the totals with a separate calculation from the source files."
5. Change one thing without help. For example, add a slicer for the shift, or show Availability by line.

---
Power BI Learning Lab. Simulated data. Not run in Power BI Desktop by the course author.
