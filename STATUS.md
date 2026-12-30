# Status

Last update: 2026-12-30. The app is complete, with a 20-day plan, a browser report, the Report Studio, the Practice Arena, the Picture Guide and module 13 on process control (version 3.3). The details are in `V2_STATUS.md`, `V3_STATUS.md`, `V3_1_STATUS.md`, `V3_2_STATUS.md` and `V3_3_STATUS.md`.

**Online:** https://zubayer.github.io/powerbi/ shows the default branch, which is an older version than this folder.
**Local:** `python3 start.py` (Windows: `py start.py`), then http://localhost:8123.

**Next action for the learner:** open the app and select **Start Day 1**.
**Next action for a developer:** the open points under "Requirements" and "Not tested".

## Requirements

| Requirement | State | Evidence |
| --- | --- | --- |
| Starts from zero, with what, why, how, when and where | Done | 39 lessons in `content/modules/`; `tests/content.test.mjs` checks that every lesson has all its parts |
| Orientation, Power Query, modeling, DAX, visuals, reports, service, security and performance | Done | 13 modules, `solutions/curriculum-map.md` |
| Detailed lesson: how to create a dashboard | Done | 13 stages in `content/dashboard.js`; `tests/dashboard.test.mjs` recalculates every number; test "build a dashboard" |
| 20 sessions of about ten minutes, without Power BI Desktop | Done | `content/daily/`, `tests/daily.test.mjs`, `tests/e2e-daily.cjs` |
| One-page browser report with checks, print and JSON file | Done | `src/views/report.js`, `tests/report.test.mjs` |
| Report Studio, 20 hands-on actions, practice dashboard, final challenge | Done | `src/studio/`, `tests/studio.test.mjs`, `tests/e2e-studio.cjs`, `V3_STATUS.md` |
| Five questions a day and a question bank | Done | `src/arena.js`, `content/arena/`, `tests/arena.test.mjs`, `tests/e2e-arena.cjs`, `V3_1_STATUS.md` |
| Picture guide to the Power BI Service: 9 chapters, 45 own drawings, practice mode | Done | `content/screens/`, `tests/e2e-screens.cjs`, `V3_2_STATUS.md` |
| Easier start: choice between plan and full course, step numbers, explained labels, glossary in the menu | Done | `src/views/home.js`, `src/views/lesson.js` |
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
| Website | First version is online | GitHub reports a Pages deployment of commit `b34bab0`. Newer work is not online. |

## Test results

Run on 2026-12-30 on Linux with Node.js 22.24, Python 3.13 and Chromium through Playwright.

| Command | Result |
| --- | --- |
| `python3 scripts/verify_data.py` | 19 of 19 checks passed |
| `node --test tests/*.mjs` | 245 passed, 0 failed, 0 skipped |
| `node tests/e2e.cjs` | 95 tests passed, see `V3_3_STATUS.md` for the runs |

The browser tests open all pages and all lesson steps at 1440 px, 768 px and 390 px, in light and dark theme. They check sideways scrolling, headings, names of controls, contrast, console errors, links and downloads. They solve every guided exercise, every independent task and every checkpoint through the page.

## Three kinds of evidence

1. **Reference values, calculated here:** `solutions/reference_values.json`. A Python script calculates them from the CSV files, independent of the app engine. The tests compare the two.
2. **Results checked in Power BI Desktop:** none.
3. **Open manual checks:** the checklist in README, "Verify it in Power BI Desktop".

## Not tested

- Power BI Desktop and the Power BI service. The DAX, the M code, the theme file and all click paths come from Microsoft documentation and were not executed.
- Windows and macOS. `start.bat` was only read, not run. `start.command` ran on Linux.
- Firefox, Safari and Edge, and a real screen reader.
- The new version on the online page. On 2026-12-24 the page opened and still showed the first version.

Power BI Desktop changes every month, so names of buttons can differ. The sources of the sessions and the DAX function pages were checked on 2026-12-24, the other sources on 2026-12-23.

## Known limits

- The labs support a part of DAX and Power Query. An unsupported function gives a clear message.
- Progress is stored in one browser. Use the export for a backup.
- On a phone, long category names in a Pareto chart are shortened. "Show as table" gives the full names.
- 30 order lines have a promised date in January 2026, after the end of the calendar table. This is intended, and the inventory project explains it.
