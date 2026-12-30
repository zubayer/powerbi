# Process Control (version 3.3): status record

Last update: 2026-12-30. New module 13, "Statistics and process control". **Nothing from this update is merged or published, and no Pages setting was changed.**

Base: `cee886e`, version 3.2 (pull request 5).

## What is new

| Part | Where |
| --- | --- |
| Lesson 1: average, median and spread | `#/lesson/m13-l1` |
| Lesson 2: histograms and outliers | `#/lesson/m13-l2` |
| Lesson 3: control chart with limits (p-chart) | `#/lesson/m13-l3` |
| Checkpoint: real change or chance? | `#/checkpoint/m13-cp` |
| Five new questions in the Practice Arena, one of each type (65 in total) | `#/arena/bank` |
| Practice engine: MEDIAN, PERCENTILE.INC, STDEV.P, STDEV.S, STDEVX.P, STDEVX.S | `src/engine/dax.js` |
| Eight glossary terms | `content/glossary.js` |

The module stands last in the list, so existing progress keeps its place. It can be studied any time after module 9.

## How the numbers were checked

`scripts/verify_stats.py` calculates averages, medians, spreads, percentiles, fences and control limits from the raw CSV files with the Python standard library. `tests/stats.test.mjs` compares them with the measures of the lessons in the practice engine, for all eight stop reasons and for twelve months of two products.

## Results

Run on 2026-12-30 on Linux with Node.js 22, Python 3 and Chromium through Playwright.

| Command | Result |
| --- | --- |
| `python3 scripts/verify_data.py` | 19 of 19 checks passed |
| `node --test tests/*.mjs` | 245 passed, 0 failed |
| `node tests/e2e.cjs` | 95 tests. The full run passed 93. The 2 new tests of module 13 failed on an ambiguous selector in the test itself. After the correction of the test, both passed in a separate run. |
| `node scripts/smoke.cjs` | all checks passed, no request to another address |

## Not checked

- [ ] The measures and clicks in Power BI Desktop. The functions follow their description on Microsoft Learn, read on 2026-12-30.
- [ ] STDEV with fewer than two values: this engine shows an error, as Microsoft documents it. Desktop was not tried.
- [ ] Safari, Firefox, a real phone and a real screen reader.
- [ ] The minutes for each lesson are a plan, not a measured value.

## Release

This version contains versions 3.0 to 3.2. Merging into the default branch changes the public website, so this is the owner's step.
