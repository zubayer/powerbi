# 10-minute plan: status record

Last update: 2026-12-24. The 20 sessions, the browser report and the tests are complete. When this record was written, nothing from this update was pushed or published, and no Pages setting was changed.

**Next unfinished task:** the native checks and the browsers under "Open". They need a Windows computer with Power BI Desktop, and Firefox and Safari.

## Starting point

| Item | Value |
| --- | --- |
| Branch | `claude/project-thread-4c5q8o` |
| Base commit | `f80766e`, "Add a step-by-step dashboard lesson, an easier start and a run skill" (head of pull request 1, not merged) |
| Default branch on GitHub | `claude/project-thread-rl087i` at `b34bab0`, without the dashboard lesson |
| System | Linux, Node.js 22, Python 3, Chromium through Playwright |

Results before any change, run on 2026-12-24:

| Command | Result |
| --- | --- |
| `python3 scripts/verify_data.py` | 19 of 19 checks passed |
| `node --test tests/*.mjs` | 123 passed, 0 failed |
| `node tests/e2e.cjs` | 45 passed, 0 failed |

There were no failures at the start.

## Observations of the brief, checked again

| Observation | Result in this checkout |
| --- | --- |
| 36 lessons, 12 checkpoints, four menu choices | Correct. All IDs and the four choices are kept. |
| `STATUS.md` says that no website exists | Outdated. GitHub reports a Pages deployment of `b34bab0` from 2026-12-23. The page itself could not be opened from the build computer, because its network blocks the address. |
| The start page assumes a local file, even on hosting | Correct, and fixed. |
| The DAX playground promises "any measure" | Correct, and fixed. The text gives the real scope, and the list of supported functions is searchable. |

Changed requirement: the brief describes the published version. This work starts from the newer pull request 1, so the walkthrough "Build a dashboard" is kept as well.

## Requirements and evidence

| Requirement | State | Evidence |
| --- | --- | --- |
| Choice between plan and full course, kept for returning learners | Done | `src/views/home.js`, test "returning full-course learner" |
| Resume the exact step, filter and pending answer; Back and reload; `/powerbi/` | Done | tests "resume keeps the step", "wide zoom and /powerbi/ subpath" |
| Example with a repeated RunID on the home page and in session 3 | Done | one shared case, `DUPLICATE_CASE` in `content/daily/days1.js` |
| 20 sessions with unique routes, demonstrations, DAX examples, sources and tasks | Done | `content/daily/`, `tests/daily.test.mjs` calculates every answer and formula |
| Session 2 and session 8 as described in the brief | Done | tests "day 2", "day 8" |
| Excel workbook, matching CSV files and preview | Done | `datasets/daily/`, test "bundled workbook" |
| Step player: Back, Next, Replay, Play and Pause, text version, reduced motion, keyboard | Done | `src/widgets/player.js`, test "player" |
| A wrong answer marks the row, field or denominator | Done | `look` data in the sessions, test "day 8" |
| Hint, shown answer, replay, reload or wrong answer give no independent credit | Done | test "hint, shown answer, replay" |
| Sessions never mark full lessons as passed | Done | tests "saved plan", "20 days from an empty browser" |
| Backup and restore, old backups, damaged data, no storage, cancel | Done | `tests/report.test.mjs`, tests "old backup restores", "no browser storage", "export, cancel, restore" |
| Report: fields, aggregation, charts, slicers, recommendation, JSON, one-page print | Done | `src/views/report.js`, tests "report: place with keyboard", "report prints on one A4 page" |
| Totals checked with a separate count; observed and estimated values apart | Done | `independentValue` and `effect` in `src/report-model.js`, `tests/report.test.mjs` |
| Retry on a failed hosted start, no false alarm on a slow start | Done | test "blocked start on a hosted page" |
| Full 20-day journey without Windows, sign-in or cloud | Done | test "20 days from an empty browser to a finished report" |

## Results after the change

Run on 2026-12-24, each suite complete in one run:

| Command | Result |
| --- | --- |
| `python3 scripts/verify_data.py` | 19 of 19 checks passed |
| `node --test tests/*.mjs` | 151 passed, 0 failed, 0 skipped |
| `node tests/e2e.cjs` | 58 passed, 0 failed |

The browser tests use emulated widths of 390, 768 and 1440 px, light and dark theme, 200% zoom and reduced motion, in Chromium. An emulated width is not a test on a real phone.

## External check, separate from the tests

On 2026-12-24 these pages were read through the Microsoft Learn documentation service: the 20 source pages of the sessions, the 71 DAX function pages of the library, and the three links that `STATUS.md` listed as not opened (`power-query/pivot-columns`, `dax/var-dax`, `create-reports/service-dashboards`). All exist and fit their topic. The offline tests check only the form of links.

## Open

- **Power BI Desktop and the Power BI service:** no step, formula or file was run there. The checklist is in `README.md`.
- **Excel:** the workbook was opened with a Python library, not with Excel.
- **Browsers and devices:** Firefox, Safari, Edge, a real phone, a real tablet and a real screen reader were not tested.
- **Time:** ten minutes per session is a plan. No learner was timed.
- **Online page:** it still shows the first version until the owner merges and publishes newer work.
