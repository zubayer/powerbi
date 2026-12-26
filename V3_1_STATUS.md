# Practice Arena (version 3.1): status record

Last update: 2026-12-26. The owner chose "Daily Five and question bank" as the first part of the Practice Arena plan. It is built and tested in Chromium. The owner approved a draft pull request on 2026-12-26. **Nothing from this update is merged or published, and no Pages setting was changed.**

Base: `16f465b`, version 3.0 (pull request 3).

## What was built

| Part | Where | Evidence |
| --- | --- | --- |
| Five questions a day, one of each type, one try, explanation and lesson link | `#/arena`, `src/arena.js`, `src/views/arena.js` | `tests/e2e-arena.cjs`: "daily five", desktop and phone |
| 60 original questions, 12 of each type | `content/arena/` | `tests/arena.test.mjs`: one test per question |
| Question bank: 60 questions and 25 practice cases, with filters for topic, type, level and status | `#/arena/bank` | test "question bank" |
| Count of practice days. A missed day does not set it back. | `src/arena.js` | test "a gap keeps the count" |
| Older progress and backup files open, damaged data is dropped | `src/store.js` | test "old backups open" |

The tests work out number and formula answers again and compare claims about charts and wrong formulas with the data. The order of steps and the texts of the explanations were checked by reading. The chart numbers come from the simulated plant (`scripts/build_arena.mjs`).

After 12 days all 60 questions were shown once. Then missed questions come first, and after that the ones not seen for the longest time.

An empty field, an unreadable number or a formula with an error does not use up the one try. An opened answer in the bank does not count as solved.

## Results: candidate

Run on 2026-12-26 on Linux with Node.js, Python 3 and Chromium through Playwright.

| Command | Result |
| --- | --- |
| `python3 scripts/verify_data.py` | 19 of 19 checks passed |
| `node --test tests/*.mjs` | 231 passed, 0 failed, 0 skipped |
| `node tests/e2e.cjs` | 82 of 86 passed in the full run. The other 4 stopped at the title "NaN on the report" of an existing practice case, which the new list shows. The text check now allows that title, and the 4 tests passed when run again. |
| `node scripts/smoke.cjs` | all checks passed, no request to another address |

## Not checked

- [ ] Safari, Firefox, a real phone and a real screen reader.
- [ ] Power BI Desktop. The formulas ran only in the practice engine of the lab.
- [ ] The public site. It still shows the version before this update.
- [ ] How long five questions take a learner.

## Release

This version contains version 3.0. Merging into the default branch changes the public website, so this is the owner's step. After a release: `node scripts/smoke.cjs <public url>`.
