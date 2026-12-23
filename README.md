# Power BI Learning Lab

A free course that teaches Power BI from zero with production, quality and delivery problems. It runs on your own computer. It needs no account, no internet connection after the download and no paid service.

## Start in five minutes

You need **Python 3.8 or newer** and a current browser (Chrome, Edge, Firefox or Safari).

1. Unzip the folder, for example to `C:\PowerBI-Learning-Lab` or `~/PowerBI-Learning-Lab`.
2. Start it:

   | System | Double-click | Or in a terminal, inside the folder |
   | --- | --- | --- |
   | Windows | `start.bat` | `py start.py` |
   | macOS | `start.command` | `python3 start.py` |
   | Linux | | `python3 start.py` |

3. Your browser opens **http://localhost:8123**. Select **Build a dashboard** for the click-by-click walkthrough, or **Start the first lesson** to learn each idea first.
4. Keep the terminal window open while you learn. Press Ctrl+C to stop.

**Power BI Desktop** is free, but it runs only on Windows. Install it from the Microsoft Store. On a Mac you can do all lessons in the browser and build the reports later on a Windows computer.

### If something does not work

| Problem | Solution |
| --- | --- |
| Python was not found | Install it from [python.org](https://www.python.org/downloads/). On Windows, select **Add python.exe to PATH**. |
| Port 8123 is in use | `py start.py --port 9000`, then open http://localhost:9000 |
| macOS blocks `start.command` | Right-click the file and choose **Open**, or use the terminal command. |
| The page stays empty | Do not open `index.html` with a double-click. Browsers block modules from `file://`. Use the start command. |
| My progress is gone | Progress belongs to one browser and one address. Another port or browser is a new, empty record. Restore your export file in **Progress and backup**. |

## What is inside

- **Build a dashboard:** 13 stages from an empty file to a finished page. One optional stage pins it to a real Power BI dashboard. Each step says what to click and what you should see. It has a file pack, a preview that grows with your page, help for common problems and a printable list of all steps.
- **Learn:** 36 lessons in 12 modules, with 12 checkpoints. Each lesson has a problem, an explanation, an experiment, a worked example, guided practice, Desktop steps, an independent task and an interview question.
- **Practice:** DAX playground, DAX error clinic, Power Query lab, relationship lab, slicer lab, chart challenge and OEE bench.
- **Projects:** three portfolio projects with data packs, briefs, reference measures, build guides, control totals and answer keys.
- **Review:** short reviews after 1, 3 and 7 days, 53 interview questions, and a mock technical assessment in rotating forms.

### Browser practice is not Power BI

The labs calculate with small engines that were written for this course. They support a part of DAX and Power Query. Each lab has a label that says so. **The author did not run any step, formula or report in Power BI Desktop.** There is no .pbix file in this folder. Use the checklist below to verify the work in Desktop.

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
- [ ] Row-level security shows 2,704,644 good units for `ana@example.com`.

All control totals are in `solutions/reference_values.json`. If a value differs, check data types, relationships and the date table first.

## Folder structure

```
index.html        the app
src/              app code: views, labs, and the DAX, Power Query and CSV engines
content/          lessons, practice cases, projects, glossary and measures
styles/ assets/   design and the local font files
datasets/         simulated CSV files, code for Power BI, and manifest.json
projects/         briefs, build guides, memo template and zip packs
solutions/        answer keys and control totals
scripts/          generators and the independent check
tests/            automated tests
STATUS.md         requirements, evidence and open points
```

## Change or extend it

The app has no build step. Edit a file and reload the page.

**Add a lesson:** copy a lesson object in `content/modules/`, give it a new `id` and add it to the `lessons` list of the module. Never change the id of an existing lesson, because saved progress uses it. The tests show every part that is missing. They expect three lessons per module, so change that number in `tests/content.test.mjs` as well.

**After a change of data or measures:**

```
python3 scripts/generate_data.py      # all CSV files, always the same result
python3 scripts/verify_data.py        # integrity checks and control totals
node scripts/build_resources.mjs      # DAX and M files, packs and answer keys
```

**Tests:** Node.js 22.15 or newer.

```
node --test tests/*.mjs               # engines, content, data, projects
node tests/e2e.cjs                    # browser tests, needs the playwright package
```

For the browser tests, install Playwright once with `npm install --no-save playwright` and `npx playwright install chromium`. The app itself has no dependencies.

## Put it online later

No website was published. When you want one, any host for static files works, because all links are relative.

**GitHub Pages (free for public repositories):**

1. Push this folder to a repository, on the branch `main`.
2. Open **Settings > Pages**. Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Wait for the address that GitHub shows, and open it.

Before you publish: a public site also shows the folder `solutions`. The data is simulated, and your learning progress is never part of the site. For other hosts, upload the folder without a build command.

## Data and license notes

The company, customers and all data are invented. Microsoft and Power BI are trademarks of Microsoft. This project is independent. The font IBM Plex is included under the SIL Open Font License.
