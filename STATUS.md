# Status

Last update: 2026-12-23. The local app is complete. An earlier version is on GitHub. No website was published.

**Next action for the learner:** start the app (see README) and open lesson 1.
**Next action for a developer:** the open points under "Requirements" and "Not tested".

## Requirements

| Requirement | State | Evidence |
| --- | --- | --- |
| Starts from zero, with what, why, how, when and where | Done | 36 lessons in `content/modules/`; `tests/content.test.mjs` checks that every lesson has all its parts |
| Orientation, Power Query, modeling, DAX, visuals, reports, service, security and performance | Done | 12 modules, `solutions/curriculum-map.md` |
| Detailed lesson: how to create a dashboard | Done | 13 stages in `content/dashboard.js`; `tests/dashboard.test.mjs` recalculates every number; test "build a dashboard" |
| Easier start: three choices on the home page, step numbers, explained labels, glossary in the menu | Done | `src/views/home.js`, `src/views/lesson.js` |
| Interactive practice with feedback, hints and fresh versions | Done | `src/`, tests "solve m01" to "solve m12" and "practice cases" |
| Simulated industrial datasets | Done | `datasets/`, 19 of 19 data checks in `scripts/verify_data.py` |
| Three portfolio projects with packs and answer keys | Done | `projects/`, `solutions/`, tests "project reports", "project pack" |
| Interview practice and technical assessment | Done | 17 career questions plus 36 in lessons; test "mock assessment" |
| Progress, spaced review, export and restore | Done | tests "due review", "export, cancel, restore", "damaged and blocked storage" |
| Search, glossary, bookmarks, dark theme | Done | test "search, glossary popup" |
| Phone, tablet and desktop, keyboard, 200% zoom | Done | tests "pages", "lessons", "keyboard", "zoom" |
| Simulation is clearly separate from Power BI | Done | A label on each lab; README; no .pbix file |
| Runs offline and from a subfolder | Done | test "works in a subfolder and makes no outside requests" |
| Check in real Power BI Desktop | **Open** | Needs a Windows PC, see below |
| Publish as a website | **Open** | Needs permission from the owner; steps are in README |

## Test results

Run on 2026-12-23 on Linux with Node.js 22.24, Python 3.13 and Chromium through Playwright.

| Command | Result |
| --- | --- |
| `python3 scripts/verify_data.py` | 19 of 19 checks passed |
| `node --test tests/*.mjs` | 123 passed, 0 failed, 0 skipped |
| `node tests/e2e.cjs` | 45 passed, 0 failed |

The browser tests open all pages and all lesson steps at 1440 px, 768 px and 390 px, in light and dark theme. They check sideways scrolling, headings, names of controls, contrast, console errors, links and downloads. They solve every guided exercise, every independent task and every checkpoint through the page.

## Three kinds of evidence

1. **Reference values, calculated here:** `solutions/reference_values.json`. A Python script calculates them from the CSV files, independent of the app engine. The tests compare the two.
2. **Results checked in Power BI Desktop:** none.
3. **Open manual checks:** the checklist in README, "Verify it in Power BI Desktop".

## Not tested

- Power BI Desktop and the Power BI service. The DAX, the M code, the theme file and all click paths come from Microsoft documentation and were not executed.
- Windows and macOS. `start.bat` was only read, not run. `start.command` ran on Linux.
- Firefox, Safari and Edge, and a real screen reader.
- These source links were not opened one by one: `power-query/pivot-columns`, `dax/var-dax`, `create-reports/service-dashboards`, and the single DAX function pages of the code library. Their addresses follow the pattern of the Microsoft index pages.

Power BI Desktop changes every month, so names of buttons can differ. The sources were checked on 2026-12-23.

## Known limits

- The labs support a part of DAX and Power Query. An unsupported function gives a clear message.
- Progress is stored in one browser. Use the export for a backup.
- On a phone, long category names in a Pareto chart are shortened. "Show as table" gives the full names.
- 30 order lines have a promised date in January 2026, after the end of the calendar table. This is intended, and the inventory project explains it.
