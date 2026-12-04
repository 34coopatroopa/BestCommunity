# Step 5 — Build log

**Agent:** Claude Code (Opus 5.5) in the Claude desktop app · **Project:** Best Community Service (BCS), functional prototype
**Stack:** plain HTML + CSS + vanilla JavaScript, hash routes (`#/services`), no build step, no backend. About 3,150 lines across 13 source files, 3 test files and 2 tools.

## Work packages done

| WP | WBS | Files created or changed | Requirements done | Check run |
|---|---|---|---|---|
| WP1 App shell | 1.2, 1.3 | `index.html`, `css/styles.css`, `js/app.js`, `js/ui.js`, `js/store.js`, `js/data.js`, `assets/icons/*.svg` (21) | R01, R02 | Header/footer links on all 22 screens (e2e B) |
| WP2 Home + Services | 1.1, 3.1 | `js/screens/home.js` | R03, R04 | e2e A, C, H |
| WP3 Account | 2.1–2.3 | `js/screens/account.js` | R05, R06, R23 | e2e C, D, journey 7 |
| WP4 Event services | 3.2.1–3.2.4 | `js/screens/events.js` | R07–R11 | e2e journey 1, totals in F |
| WP5 Checkout + confirmation | 5.1, 5.2 | `js/screens/checkout.js` | R21, R22 | e2e D (card form), F (no card stored) |
| WP6 Classes | 3.3.1, 3.3.1.1 | `js/screens/classes.js` | R12, R13 | journey 2, filter H, $60 total |
| WP7 Home care | 3.4.1, 3.4.1.1 | `js/screens/care.js` | R14, R15 | journey 3 |
| WP8 Rides | 3.5.1, 3.5.1.1 | `js/screens/rides.js` | R16, R17 | journey 4, $4 total |
| WP9 Get involved | 4.1, 4.1.1, 4.2 | `js/screens/involve.js` | R18–R20 | journeys 5, 6 |
| WP10 About | 5.3 | `js/screens/about.js` | R24 | e2e C, D |
| WP11 Accessibility + mobile | all | `css/styles.css`, `js/app.js`, `js/ui.js` | R25, R26 | Keyboard test, 375 px check, e2e G |
| WP12 Test | all | `tests/check_site.py`, `tests/e2e.js`, `tests/figma_links.json`, `tools/serve.py`, `tools/screenshots.py` | — | 8/8 static, 147/147 browser |

## How the code is organised

- `js/data.js` holds every piece of demo content copied from the Figma frames (services, spaces, calendar, menus, classes, fares, the demo user "Maria Lopez"). Values the agent had to add are marked `/* added */`.
- `js/store.js` keeps the session in `localStorage` (`bcs-prototype-v1`): the logged-in demo user, the current order, submissions and payments. It also does the price maths (package discount 5 %, deposit 25 %, catering staff $80 per 50 guests).
- `js/ui.js` has shared building blocks: page header, form fields, chips, summary lines, progress steps, the "Demo:" note, and the form validator with an error summary.
- Each file in `js/screens/` registers its screens with `BCS.route("/path", "Sxx", render)`.

## Mocked (not real) — labelled on screen with a "Demo:" note

Login and registration, all form submissions, payment (card fields are checked for format and then cleared, never stored), emails, confirmation numbers, the map on S21.

## Problems hit during the build and how the agent fixed them

| Problem | Fix |
|---|---|
| Couldn't read the report PDF (no `pdftoppm`) | Wrote a small Python PDF text extractor; output saved in `docs/source/` |
| Figma MCP hit the Starter-plan call limit after 13 screenshots | Used the frame outlines already fetched and the public Figma prototype in the browser for S09, S14–S21; documented in `docs/01-intake.md` |
| Icons could not be exported from Figma | Hand-drew 21 SVG icons in the same line style (24 × 24, 2 px stroke) |
| `python -m http.server` dropped connections and the browser served old JS | `tools/serve.py`: threaded, bigger queue, `Cache-Control: no-store` |
| Figma conflict: S04 shows Nov 21 "Booked" but S05/S08 book Nov 21 | Shown as "Partly open"; logged in `docs/03-requirements-matrix.md` |
| Visual differences found when comparing with Figma (10 items) | Fixed in CSS/JS — see `docs/06-test-report.md` section 4 |

## Open issues

- Icons are close copies, not the exact Figma vectors.
- S09 and S14–S21 were compared with Figma only through the prototype viewer (lower resolution), not exported frames.
- No linter or formatter was run (Node.js isn't installed on this machine).
- No real backend, accounts, payments or emails, by design for a prototype.
