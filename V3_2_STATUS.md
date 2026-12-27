# Picture Guide (version 3.2): status record

Last update: 2026-12-26. The owner asked to bring the teaching ideas of the Microsoft tutorial [Get started creating in the Power BI service](https://learn.microsoft.com/en-us/power-bi/fundamentals/service-get-started) into the lab, with interface pictures. It is built and tested in Chromium. **Nothing from this update is merged or published, and no Pages setting was changed.**

Base: `1dbe91e`, version 3.1 (pull request 4).

## The pictures are own drawings

The Microsoft Learn terms of use do not allow copying images from the site without permission. This repository and its website are public. So the guide contains no Microsoft screenshot. All 45 pictures are simplified drawings made for this lab, and each one says so. Each chapter links to the Microsoft page with the real screens.

## Teaching ideas of the Microsoft page

| Idea on the page | In the lab |
| --- | --- |
| A picture for each step, with the place to select marked | 45 drawings with numbers and an explanation of each number, `#/screens/1` to `/9` |
| Show the finished result first | Finished dashboard at the top of `#/screens` |
| One real file from start to end | The practice workbook `production_starter.xlsx`, to download |
| One action, then the expected result | "You should see" at every step |
| Notes for "if you do not see this" | "My screen looks different" at the steps where it matters |
| Learn without an account | "Let me try": select the right place on the drawing. A wrong choice explains what it is, then a hint, then the answer |
| Add data, report views, visual from scratch, pin, arrange tiles, Copilot, clean up | Chapters 2 to 9. Chapter 1 adds the navigation pane |
| A pinned tile keeps its type | Quick check of chapter 6 |
| Check the answer of the AI | Chapter 8: a wrong answer, written on purpose, to compare with the chart |

Different from the page, on purpose:

- **Q&A has only a note.** Microsoft removes it in February 2027.
- **Copilot does not build report pages here.** The guide teaches how to ask and how to check.
- **The date filter and the line chart are not in the pictures.** The practice table has one day only. Filters and line charts are in the lessons and in the Report Studio.
- **No sign-up steps.** The guide needs no account.

Also new: a quick check in each chapter, a close-up for small screens, and one page with all pictures to print (`#/screens/all`).

## Where it is

`content/screens/` (texts and drawings), `src/screens/scene.js` (drawing), `src/views/screens.js` (pages), `styles/screens.css`, `tests/e2e-screens.cjs`. The numbers in the drawings are calculated from `content/daily/workbook.js`.

## Results: candidate

Run on 2026-12-26 on Linux with Node.js, Python 3 and Chromium through Playwright.

| Command | Result |
| --- | --- |
| `python3 scripts/verify_data.py` | 19 of 19 checks passed |
| `node --test tests/*.mjs` | 231 passed, 0 failed, 0 skipped |
| `node tests/e2e.cjs` | 92 passed, 0 failed in the last full run. An earlier run failed 4 tests ("pages") on contrast in the new drawings: the check compared text with the page and not with the shape behind it. It now reads that shape and leaves out text behind an open dialog or menu. No color was changed for this. |
| `node scripts/smoke.cjs` | all checks passed, no request to another address |

## Not checked

- [ ] The real Power BI Service. Names and order of steps come from Microsoft Learn, read on 2026-12-26.
- [ ] Safari, Firefox, a real phone and a real screen reader.
- [ ] The public site. It still shows an older version.
- [ ] How long a chapter takes a learner.

## Release

This version contains versions 3.0 and 3.1. Merging into the default branch changes the public website, so this is the owner's step. After a release: `node scripts/smoke.cjs <public url>`.
