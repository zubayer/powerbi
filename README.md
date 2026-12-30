# Power BI Learning Lab

A free course that teaches Power BI from zero with production, quality and delivery problems. It runs in a browser on a Mac, a phone or a Windows computer. It needs no account and no paid service.

- **10-minute plan:** 20 short sessions, one factory story. You go from an Excel table to a finished one-page report and a simulated publishing decision. You do not need Power BI Desktop.
- **Full course:** 39 lessons, 13 checkpoints, practice tools and three portfolio projects.

## Two ways to open it

- **Online:** https://zubayer.github.io/powerbi/ shows the version that the owner published last. It can be older than this folder. If the home page has no choice "10-minute plan", it is the older version.
- **On your own computer:** follow the steps below. After the download it works without the internet.

Progress belongs to one browser and one address. To move from one to the other, use **Progress and backup**: export a file, then restore it.

## Start on your own computer

You need **Python 3.8 or newer** and a current browser (Chrome, Edge, Firefox or Safari).

1. Unzip the folder, for example to `C:\PowerBI-Learning-Lab` or `~/PowerBI-Learning-Lab`.
2. Start it:

   | System | Double-click | Or in a terminal, inside the folder |
   | --- | --- | --- |
   | Windows | `start.bat` | `py start.py` |
   | macOS | `start.command` | `python3 start.py` |
   | Linux | | `python3 start.py` |

3. Your browser opens **http://localhost:8123**. Select **Start Day 1** for the 10-minute plan, or **Full course** for all lessons. Direct links work too, for example `#/daily/2`.
4. Keep the terminal window open while you learn. Press Ctrl+C to stop.

**Power BI Desktop** is free, but it runs only on Windows. Install it from the Microsoft Store. On a Mac you can do all lessons in the browser and build the reports later on a Windows computer.

### If something does not work

| Problem | Solution |
| --- | --- |
| Python was not found | Install it from [python.org](https://www.python.org/downloads/). On Windows, select **Add python.exe to PATH**. |
| Port 8123 is in use | `py start.py --port 9000`, then open http://localhost:9000 |
| macOS blocks `start.command` | Right-click the file and choose **Open**, or use the terminal command. |
| The page says that it needs the local server | You opened `index.html` with a double-click. Browsers block modules from `file://`. Use the start command. |
| The online page does not load | Select **Try again** on the page. If it still fails, check the connection and your content blocker. |
| My progress is gone | Progress belongs to one browser and one address. Another port or browser is a new, empty record. Restore your export file in **Progress and backup**. |

## What is inside

- **10-minute plan:** each session has six steps: predict, watch, practice, on your own, explain, save. Every day has one DAX example with the arithmetic, a step-by-step screen simulation and a small report change. The time is a plan, not a measured value. A session never marks a lesson of the full course as passed.
- **Browser report:** one manufacturing page that grows with the sessions. You choose values, charts and slicers, check the totals, print one A4 page, and save or reopen the report as a JSON file. It is a browser simulation with synthetic data, not a Power BI file.
- **Practice Arena:** five new questions a day at `#/arena` (read a chart, calculate a number, finish a formula, order steps, find a mistake) with one try and an explanation, and a question bank with 90 exercises at `#/arena/bank`. A missed day does not set the count of practice days back.
- **Picture guide:** nine short chapters at `#/screens` that show the online Power BI Service as labelled drawings, one click for each step. First you look, then you select the right place yourself. A page with all 45 pictures can be printed. The pictures are own drawings, not Microsoft screenshots.
- **Report Studio:** build visuals by hand on a report page: insert, place fields, format, filter, move and resize, with undo. It uses the same report as the simple builder. Start with `#/studio`.
- **Hands-on practice:** one action for each of the 20 days, in five stages: watch, follow, build alone, explain, revisit.
- **Practice workspace:** a simulation of pinning visuals to a dashboard. Nothing is uploaded, and sharing is switched off.
- **Final challenge:** an empty page, a manager's request, and a check with 100 points. It has a print page and a JSON file.
- **Build a dashboard:** 13 stages from an empty file to a finished page. One optional stage pins it to a real Power BI dashboard. Each step says what to click and what you should see. It has a file pack, a preview that grows with your page, help for common problems and a printable list of all steps.
- **Learn:** 39 lessons in 13 modules, with 13 checkpoints. Module 13 covers median, spread, histograms, outliers and control charts; study it any time after module 9. Each lesson has a problem, an explanation, an experiment, a worked example, guided practice, Desktop steps, an independent task and an interview question.
- **Practice:** DAX playground, DAX error clinic, Power Query lab, relationship lab, slicer lab, chart challenge and OEE bench.
- **Projects:** three portfolio projects with data packs, briefs, reference measures, build guides, control totals and answer keys.
- **Review:** short reviews after 1, 3 and 7 days, 56 interview questions, and a mock technical assessment in rotating forms.

### Browser practice is not Power BI

The labs calculate with small engines that were written for this course. They support a part of DAX and Power Query. The library page has a searchable list of the supported functions, and the playground tells a typing error, an unsupported function and a valid blank apart. Each lab has a label that says so. **The author did not run any step, formula or report in Power BI Desktop.** There is no .pbix file in this folder. Use the checklist below to verify the work in Desktop.

## Verify it in Power BI Desktop

Do this once after module 5, and again for each project. Write the date and your Desktop version next to each line.

- [ ] The eight CSV files of the plant model load without errors. Production has 8,763 rows, Downtime 12,520.
- [ ] `datasets/powerbi/import_queries.m.txt` works in the Advanced Editor after you set the parameter `DataFolder`.
- [ ] The relationships of project 1 are one-to-many, with a single filter direction.
- [ ] `datasets/powerbi/plant_measures.dax` runs in DAX query view, and **Update model with changes** adds the measures.
- [ ] Without filters: Good Units 5,318,287, Defect Rate 2.16%, OEE 79.8%, Event Minutes 302,891.
- [ ] With Calendar[Year] = 2025: Good Units 2,651,602, Downtime Minutes 150,408, OEE 79.8%.
- [ ] `inventory_measures.dax`: On Hand 13,433, On Time % 75.6%, Open Late Lines 119.
- [ ] `plant-theme.json` imports with **Design > Import theme** (older versions: **View > Themes**).
- [ ] The walkthrough **Build a dashboard** works click by click, and the page shows 2,712,052 units, 2.23%, 150,408 minutes and 90.4% for 2025.
- [ ] Drillthrough, Clear all slicers, bookmarks and tooltip pages work as described in module 8.
- [ ] Session 1: `datasets/daily/production_starter.xlsx` shows the table and the sheet in the Navigator, and the row count agrees with the session.
- [ ] Row-level security shows 2,704,644 good units for `ana@example.com`.

All control totals are in `solutions/reference_values.json`. If a value differs, check data types, relationships and the date table first.

## Folder structure

```
index.html        the app
src/              app code: views, labs, and the DAX, Power Query and CSV engines
content/daily/    the 20 sessions of the 10-minute plan
content/arena/    the 65 questions of the Practice Arena
content/studio/   the hands-on actions and the Power BI click paths
content/          lessons, practice cases, projects, glossary and measures
styles/ assets/   design and the local font files
datasets/         simulated CSV files, code for Power BI, and manifest.json
projects/         briefs, build guides, memo template and zip packs
solutions/        answer keys and control totals
scripts/          generators and the independent check
tests/            automated tests
STATUS.md         requirements, evidence and open points
V2_STATUS.md      record of the 10-minute plan update
V3_STATUS.md      record of the Report Studio update, open checks and release sequence
V3_1_STATUS.md    record of the Practice Arena update
V3_2_STATUS.md    record of the Picture Guide update
V3_3_STATUS.md    record of module 13, statistics and process control
```

## Change or extend it

The app has no build step. Edit a file and reload the page.

**Add a lesson:** copy a lesson object in `content/modules/`, give it a new `id` and add it to the `lessons` list of the module. Never change the id of an existing lesson, because saved progress uses it. The tests show every part that is missing. They expect three lessons per module, so change that number in `tests/content.test.mjs` as well.

**After a change of data or measures:**

```
python3 scripts/generate_data.py      # all CSV files, always the same result
python3 scripts/verify_data.py        # integrity checks and control totals
node scripts/build_daily.mjs          # preview of the daily Excel workbook
node scripts/build_stats.mjs          # stops and defect rates of module 13
python3 scripts/verify_stats.py       # independent check of module 13
node scripts/build_resources.mjs      # DAX and M files, packs and answer keys
```

**Tests:** Node.js 22.15 or newer.

```
node --test tests/*.mjs               # engines, content, data, projects
node tests/e2e.cjs                    # browser tests, needs the playwright package
node tests/e2e.cjs "day 2"            # only the browser tests with this text in the name
node scripts/smoke.cjs                # short release check of this folder under /powerbi/
node scripts/smoke.cjs https://zubayer.github.io/powerbi/   # the same check on the public site
```

For the browser tests, install Playwright once with `npm install --no-save playwright` and `npx playwright install chromium`. The app itself has no dependencies.

The tests work offline. They check only the form of links to Microsoft Learn. Whether a page still exists and fits the topic is a separate check by a person, with the date in `V2_STATUS.md`.

## Update the online version

The website is GitHub Pages of this repository. It shows the default branch, so new work appears there only after the owner merges it. All links are relative, so the app also works on any other host for static files, without a build command.

A public site also shows the folder `solutions`. The data is simulated, and your learning progress is never part of the site.

## Data and license notes

The company, customers and all data are invented. Microsoft and Power BI are trademarks of Microsoft. This project is independent. The font IBM Plex is included under the SIL Open Font License.
