# Report Studio (version 3.0): status record

Last update: 2026-12-24. The Studio, the hands-on practice, the practice workspace and the final challenge are built and tested in Chromium. The owner approved a draft pull request on 2026-12-24. **Nothing from this update is merged or published, and no Pages setting was changed.**

**Next step:** the owner looks at the candidate and decides about the release sequence at the end of this page.

## Starting point

| Item | Value |
| --- | --- |
| Branch | `claude/project-thread-opfack` |
| Base commit | `a1f75df`, head of pull request 2. It contains pull request 1 (`f80766e`), the 20-day plan, the walkthrough and the report builder. |
| Default branch on GitHub | `claude/project-thread-rl087i` at `b34bab0`. It has none of the three. Both pull requests are open drafts. |
| Results before any change | 19 of 19 data checks, 151 Node tests, 58 browser tests, 0 failed |

## What was built

| Part of the brief | Where | Evidence |
| --- | --- | --- |
| Version label, release check | About page, `src/version.js`, `scripts/smoke.cjs` | smoke run below |
| Studio: canvas, fields, build, format, filters, pages, undo, drillthrough, interactions | `#/studio/report`, `src/studio/` | tests "mouse", "keyboard only", "phone", "cross filter" |
| One report for the simple builder and the Studio, a custom layout is never lost | `src/report-model.js` | test "two report pages stay independent" |
| First build with the shift question, second build with a new ranking, calculation inspector | `#/studio`, `#/studio/again` | tests "first visual" at three sizes, "second build" |
| 20 hands-on actions: Watch, Follow, Build alone, Explain, Revisit after 1 and 3 days with other data | `#/hands`, `content/studio/hands.js` | tests "hands-on days", "touch", "explain"; 240 checks in `tests/studio.test.mjs` |
| The daily report changes only after the action | `src/views/daily.js` | test "daily session" |
| Practice workspace and dashboard, pinned tile or live page, check before sharing, optional exercise with a real account | `#/service` | test "practice dashboard" |
| Final challenge, 100-point rubric, correct totals required, print page and JSON file | `#/challenge` | tests "final challenge", two different layouts in `tests/studio.test.mjs` |
| Progress of version 2 opens, a full backup returns everything, bad files are refused | `src/store.js`, `src/studio/state.js` | tests "V2 progress", "migration" and "hostile" |

## Results: candidate

Run on 2026-12-24 on Linux with Node.js 22, Python 3.13 and Chromium through Playwright.

| Command | Result |
| --- | --- |
| `python3 scripts/verify_data.py` | 19 of 19 checks passed |
| `node --test tests/*.mjs` | 164 passed, 0 failed, 0 skipped |
| `node tests/e2e.cjs` | 83 passed, 0 failed |
| `node scripts/smoke.cjs` (served under `/powerbi/`) | 12 of 12 checks passed, no request to another address |

## Results: public site

Checked on 2026-12-24, before any release, with `node scripts/smoke.cjs https://zubayer.github.io/powerbi/ --any-version`. The site opens. It serves the first version, `b34bab0`: two files were compared with that commit and are identical. It has no version label, no 10-minute plan, no walkthrough and no browser report, so 6 of the 8 checks fail as expected. No request goes to another address.

After a release, run the command again without `--any-version` and write the result here. Do not copy the candidate result.

## Not checked

- [ ] The public site after a release.
- [ ] Safari and Firefox. Only Chromium was installed, so no WebKit run was made.
- [ ] A real phone, a real tablet and a real screen reader. The tests use emulated sizes of 390, 768 and 1440 px and emulated touch.
- [ ] Power BI Desktop and the Power BI Service. Button names come from Microsoft Learn. Nobody ran the steps.
- [ ] The optional exercise with a real account. The learner ticks these boxes, and they never count in a score.
- [ ] Ten minutes per session. This is a plan. The optional timer stays in the browser and is off at the start.

## Known limits

- The Studio is a simulation. It has seven visual types and the fields of the synthetic plant. It makes no Power BI file.
- The simple builder cannot show a custom Studio layout. It says so and leaves the layout as it is.
- The written parts of the recommendation are checked for length only. The page tells the learner to read them again.
- An older version of the lab does not know the Studio data. Export a backup before going back to an older version.

## Safe release sequence

Each step needs the owner's decision.

1. Look at the candidate: `python3 start.py`, then `#/studio`, `#/hands`, `#/service` and `#/challenge`.
2. Done with the owner's approval: this branch is pushed, with a draft pull request against `claude/project-thread-rl087i`.
3. In the current public version, export your progress under **Progress and backup**.
4. Run the four commands above on the pull request head. Compare the head and base commits again.
5. Merge this pull request alone. It contains pull requests 1 and 2, so close those two afterwards. A merge starts the publishing by GitHub Pages, without a change of settings.
6. Wait for the Pages deployment. Run the smoke check on the public address. The version label must be 3.0.
7. If the smoke check fails, revert the merge commit. Progress in the browser is not deleted by a revert.
