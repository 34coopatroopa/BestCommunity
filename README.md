# Best Community Service — functional prototype

SE 3290 team project (Cooper Hoy, Hrushi Bhatt, Marcus Yeung). A clickable, working web version of the 22 Figma prototype screens (S00–S21) for a local non-profit: event space and equipment rental, catering, classes, home care, rides, volunteering and donations.

> **This is a functional prototype, not a production website.** Login, payments, emails and confirmation numbers are simulated. Use made-up details only; never enter a real card or password.

- **Live site: https://34coopatroopa.github.io/BestCommunity/**
- Figma: https://www.figma.com/design/cJoQRoYeopofRLN0cSLv3C
- Built by an AI agent (Claude Code) following `docs/source/opencode_figma_prototype_guide.md`.

## Run it locally

Needs Python 3 (no other installs).

```
python tools/serve.py 8000
```

Then open http://localhost:8000. Any email and any 8+ character password logs you in as the demo user "Maria Lopez". The footer's **Reset demo data** button clears everything.

## Test it

```
python tests/check_site.py
```
8 static checks (routes, Figma links, icons, no secrets).

Browser test: with the site open, run this in the browser console (F12):
```
(await import('./tests/e2e.js')).run()
```
147 checks: every screen, all 53 Figma links, form validation, the 7 user journeys, totals against Figma, and basic accessibility.

Screenshots of every screen (uses Microsoft Edge, headless):
```
python tools/screenshots.py docs/screenshots/desktop 1280
```

## Project layout

| Path | What it is |
|---|---|
| `index.html` | The single page; loads the CSS and scripts |
| `css/styles.css` | All styles and design tokens (colours, type, spacing from Figma) |
| `js/data.js` | Demo content copied from Figma |
| `js/store.js` | Session state in `localStorage`, price calculations |
| `js/ui.js` | Shared parts: page header, fields, validation, summary lines |
| `js/app.js` | Router, header, footer |
| `js/screens/*.js` | One file per area; each registers its screens (S00–S21) |
| `assets/icons/` | SVG icons |
| `tests/` | Static checks, browser test, expected Figma links |
| `tools/` | Local server and screenshot script |
| `docs/` | Agent output for each guide step (intake → test report → deploy checklist), screenshots, evidence |

## Screens and routes

| ID | Screen | Route |
|---|---|---|
| S00 | Home | `#/` |
| S01 | All services | `#/services` |
| S02 / S03 | Log in / Create account | `#/login`, `#/register` |
| S04 / S05 | Event spaces / Book a space | `#/event-spaces`, `#/book-space` |
| S06 / S07 / S08 | Equipment / Catering / Event package | `#/equipment`, `#/catering`, `#/event-package` |
| S09 / S10 | Classes / Class registration | `#/classes`, `#/class-registration` |
| S11 / S12 | Home care / Request | `#/home-care`, `#/home-care/request` |
| S13 / S14 | Rides / Request a ride | `#/rides`, `#/rides/request` |
| S15 / S16 / S17 | Volunteer / Application / Donate | `#/volunteer`, `#/volunteer/apply`, `#/donate` |
| S18 / S19 | Checkout / Confirmation | `#/checkout`, `#/confirmation` |
| S20 / S21 | My dashboard / About & contact | `#/dashboard`, `#/about` |

## Deploy

Deployed with GitHub Pages from branch `main`, root folder. Pushing to `main` redeploys in about a minute. Static files only: no build step, no environment variables. See `docs/07-deploy-checklist.md` and `docs/08-deploy-report.md`.

## Known limits

See `docs/06-test-report.md` section 6. In short: everything that would need a server is simulated; icons are close copies of the Figma ones; not yet tested with a screen reader or on Safari/Firefox or a real phone.
