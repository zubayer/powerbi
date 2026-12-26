---
name: run-powerbi
description: Run, start, build, test, drive and screenshot the Power BI Learning Lab web app. Use to launch the lab, check a lesson, the "Build a dashboard" walkthrough or a report preview in a real browser, take a screenshot, or run its tests.
---

# Run the Power BI Learning Lab

A static web app (plain ES modules, no build step) behind a small Python server. Drive it with
`.claude/skills/run-powerbi/driver.cjs`: it starts the server on a free port, opens headless Chromium, runs the
commands from stdin and stops everything. All paths are relative to the repository root.

Needs `python3`, Node.js 22.15+ and the `playwright` package with Chromium. All were already installed here. There is nothing to install for the app.

## Run (agent path)

```bash
node .claude/skills/run-powerbi/driver.cjs <<'EOF'
nav build
click Start with stage 1
cards
bar Line 3 Assembly
cards
tick 1
ss stage1
nav build/11
fill 1 5,435,933
check 1
fill 1 2,712,052
check 1
width 390
ss phone
EOF
```

Expected: the cards show `Total Units: 2,712,052`, then `550,585` after the bar. The first check says that this is the total of both years, the second says Correct.
Screenshots go to `/tmp/powerbi-shots/` (change it with `OUT=dir`). **Open them and look.** The exit code is 1 after a failed command or any console error.

| Command | What it does |
| --- | --- |
| `nav <route>` | open `#/<route>`; empty is the home page |
| `click <text>` | first link, button or summary that contains the text |
| `bar <label>` | select a chart bar |
| `tick <n>` | step n of a dashboard stage |
| `fill <n> <value>`, `check <n>` | answer part n of a task, press Check, print the feedback |
| `select <label>=<value>` | choose in a list, for example `select Year=2024` |
| `cards`, `text [css]`, `state`, `eval <js>` | print KPI cards, text, saved progress, or a result |
| `width <px>`, `theme`, `reload`, `ss [name]` | phone width, dark theme, reload, full-page screenshot |

Routes: `daily`, `daily/1` to `daily/20`, `daily/2/3` (day, step 1 to 6), `report`, `report/print`, `studio` (first build), `studio/again`, `studio/report`, `hands`, `hands/8/2` (day, stage 1 to 5), `service`, `service/report`, `service/dash/1`, `challenge` with `/report`, `/dashboard`, `/answer`, `/check`, `/print`, `arena` (today's five), `arena/bank`, `arena/bank/num-rate` (question id), `screens`, `screens/4` (picture guide, chapter 1 to 9), `screens/4/try`, `screens/all`, `learn`, `build`, `build/1` to `build/13`, `build/all`, `lesson/m01-l1/3` (module, lesson, step 1 to 8), `checkpoint/m01-cp`, `practice/dax`, `projects/manufacturing/report`, `glossary`, `library`, `review`, `progress`. The full list is `PAGES` in `tests/e2e-more.cjs`.

## Calculate without the browser

Most content changes are about numbers. Ask the course engine directly:

```bash
node --input-type=module -e "
import { plant, visual } from './tests/plant-node.mjs';
const r = visual(plant(), { by: ['Line[LineName]'], measures: ['Total Units', 'Defect Rate'], filters: { 'Calendar[Year]': [2025] }, total: true });
console.log(r.rows.map(x => [...x.keys, ...x.values]), r.total);"
```

## Rebuild derived files

Run this after a change in `content/dashboard.js`, `content/measures.js` or `content/projects.js`. A test compares the packs byte for byte.

```bash
node scripts/build_daily.mjs       # after a change of datasets/daily
node scripts/build_resources.mjs
```

## Test

```bash
node --test --test-reporter=dot tests/*.mjs
node tests/e2e.cjs "build a dashboard"
node tests/e2e.cjs
```

The second line runs only the browser tests whose name contains the text. The full browser run takes about 100 seconds. `node scripts/smoke.cjs [url]` is a short release check: without a URL it serves this folder under `/powerbi/`.

## Run (human path)

`python3 start.py` opens http://localhost:8123 and stays in the foreground until Ctrl+C. Use `--no-browser` and `--port 9000` when needed.

## Gotchas

- **Studio tests:** `document.querySelector('.studio').studio` is the open editor. Marked controls have the class `hot`, and `tests/studio-drive.cjs` follows them. After a hash change, wait for text of the new page before you read the saved state.
- **The browser is not Power BI.** The labs use a small engine. Never report a result from here as a Power BI Desktop result.
- **Use a `.cjs` file for Playwright.** The global package is found by `require`, not by `import`.
- **`el.append(null)` prints the word "null".** The helper `h()` skips null, the DOM method does not. This put a visible "null" on the page of the walkthrough. Use `''` in `el.append(...)`.
- **`getByLabel('Year')` can match two controls**, because the text of a step checkbox is also its label. Add `{ exact: true }`.
- **Changing only the hash does not reload the page.** Progress is read from localStorage at load, so call `reload` after you edit it.
- **A new file in a pack changes the count** in `tests/data.test.mjs`, "regenerate byte for byte".
- **Glossary links are checked.** `[[term]]` must exist in `content/glossary.js`, otherwise the text appears without a link and the test fails.

## Troubleshooting

- **`browserType.launch: Executable doesn't exist at ~/.cache/ms-playwright/...`**: the shell lost `PLAYWRIGHT_BROWSERS_PATH`, for example after `env -i`. In this container run `export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`. Do not download another browser.
