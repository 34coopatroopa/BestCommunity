# Step 8 — Deploy report

**Live URL:** https://34coopatroopa.github.io/BestCommunity/
**Repository:** https://github.com/34coopatroopa/BestCommunity
**Host:** GitHub Pages, deployed from branch `main`, folder `/ (root)`. Free; no build step, no environment variables.
**Date:** Dec 3, 2026. Status: **functional prototype**, not production.

## Who did what

| Step | Done by |
|---|---|
| Deploy checklist (`docs/07-deploy-checklist.md`) | Agent |
| Choose host (GitHub Pages) and create the empty repo | Team (Cooper) |
| `git init`, `.gitignore` (leaves out `.claude/`), `.nojekyll`, first commit, `git push -u origin main` | Agent, after the team gave the repo URL. Sign-in handled by Git Credential Manager; the agent never saw a password or token |
| Settings → Pages → Deploy from branch `main` / root | Team (the agent's browser wasn't signed in to GitHub) |
| Live checks below | Agent |

Push output:
```
To https://github.com/34coopatroopa/BestCommunity.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

## Checks run on the live URL

| # | Check | Result |
|---|---|---|
| 1 | Home page loads with styles, fonts and icons | PASS |
| 2 | All 26 files load, none return 404 (from the browser's resource list) | PASS |
| 3 | Full browser test `tests/e2e.js` run against the live site | **147 / 147 PASS** |
| 4 | Direct link to `#/event-package`, then refresh | PASS: same screen, totals $4,382.25 / $1,095.56 |
| 5 | Journey 1 end: S08 → S18 (pay in person, demo email) → S19 | PASS: reference BCS-2026-25409, "Reserved · pay in person" |
| 6 | Mobile 375 px: no sideways scroll, menu button opens nav (`aria-expanded=true`) | PASS |
| 7 | No JavaScript errors from the site | PASS |
| 8 | Screenshots of every screen from the live URL | `docs/screenshots/live/` (1280 px), `docs/screenshots/live-mobile/` (375 px) |

The agent chose "pay in person" for the live checkout on purpose: it doesn't type card-style numbers into public websites, even fake ones. The card path was tested locally (e2e group D and the journey tests, which also confirm card numbers are never stored).

## Rollback

Settings → Pages → set Source to "None" to take the site down, or `git revert` the bad commit and push; Pages redeploys in about a minute.
