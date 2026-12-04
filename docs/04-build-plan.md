# Step 4 — Build and test plan (Plan agent)

No milestones or deadline were provided, so the milestones below (M1–M5) are **proposed**.

## Work packages

| Package | WBS ID | Milestone | Deliverable | Acceptance check |
|---|---|---|---|---|
| WP1 App shell | 1.2, 1.3 | M1 Setup | `index.html`, `css/styles.css`, `js/app.js` (router, header, footer, page header), icons | Empty app runs at `http://localhost:8000`; header/footer links route; refresh keeps the page |
| WP2 Home + Services | 1.1, 3.1 | M2 Core | S00, S01 with filters | R03, R04 |
| WP3 Account | 2.1, 2.2, 2.3 | M2 Core | S02, S03, S20 (mock login, localStorage session) | R05, R06, R23 |
| WP4 Event services | 3.2.1–3.2.4 | M2 Core | S04–S08, shared "order" state | R07–R11 |
| WP5 Checkout + confirmation | 5.1, 5.2 | M2 Core | S18, S19 | R21, R22; journey 1 works end to end |
| WP6 Classes | 3.3.1, 3.3.1.1 | M3 All screens | S09, S10 | R12, R13; journey 2 |
| WP7 Home care | 3.4.1, 3.4.1.1 | M3 All screens | S11, S12 | R14, R15; journey 3 |
| WP8 Rides | 3.5.1, 3.5.1.1 | M3 All screens | S13, S14 | R16, R17; journey 4 |
| WP9 Get involved | 4.1, 4.1.1, 4.2 | M3 All screens | S15, S16, S17 | R18–R20; journeys 5, 6 |
| WP10 About | 5.3 | M3 All screens | S21 | R24 |
| WP11 Accessibility + mobile | all | M3 All screens | Focus styles, skip link, labels, aria-live errors, responsive CSS, mobile menu | R25, R26 |
| WP12 Test | all | M4 Test | `tests/check_site.py`, browser test, `docs/06-test-report.md` | Automated checks pass; 7 journeys pass in browser; screenshots compared with Figma |
| WP13 Deploy + handoff | all | M5 Deploy | Live URL, `README.md`, handoff note | Live site loads; refresh on inner page works; journey 1 works live |

## Stack

**Plain HTML + CSS + vanilla JavaScript, no framework, no build step.**
Reason: Node.js is not installed and the course needs a prototype, not a product. With no dependencies there's nothing to install, the folder *is* the deployable site, and it zips cleanly for Canvas.

- Single page app with **hash routes** (`#/services`, `#/book-space?space=main-hall`, …). Hash routes mean refreshing any inner page works on every static host with no server rewrite rules.
- Each screen is a render function in `js/screens/*.js` that builds HTML from demo data in `js/data.js`.
- Shared state (logged-in demo user, current order, submissions) in `localStorage` via `js/store.js`. Clearing the browser resets the demo.
- Fonts: Inter from Google Fonts with a system-font fallback.

Setup commands (Python 3.12 is already installed):

```powershell
cd C:\Users\34coo\OneDrive\Desktop\329
python tools/serve.py 8000
# (python -m http.server also works, but tools/serve.py adds no-cache headers
#  and a larger connection queue; the plain server dropped connections during testing)
```

Then open http://localhost:8000.

Tests (standard library only, nothing to install):

```powershell
python tests/check_site.py
```

`check_site.py` checks: every `#/route` link points at a defined route, every screen S00–S21 has a route, every asset file referenced exists, no temporary Figma URLs remain, no secrets/API keys in the code, and HTML/JS files parse. Linting: there is no linter without installing Node; the script covers the basics and this is listed as a known gap.

## Hosting options

| Platform | Account | Cost | Needs GitHub? | How it deploys | Notes |
|---|---|---|---|---|---|
| **Netlify Drop (recommended)** | Free Netlify account (team member signs up) | $0 | No | Drag the project folder onto app.netlify.com/drop | Gives `something.netlify.app`; redeploy = drag again; rollback = pick an older deploy in Netlify |
| GitHub Pages | Free GitHub account + public repo | $0 | Yes | `git push`, then turn on Pages | Good if the team wants the repo on GitHub anyway; `gh` CLI not installed |
| Cloudflare Pages | Free Cloudflare account | $0 | No (direct upload) | Upload folder in dashboard | Same as Netlify; slightly more setup |

The agent can't drag files into a website or create accounts, so a team member signs in and drops the folder. The agent then opens and checks the live URL.

## Accessibility, mobile, states

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per screen, real `<label>`s for every input, skip-to-content link, visible focus ring, `aria-current` on the active nav item, focus moves to the new page heading on route change.
- Errors: inline message under each invalid field + summary with `role="alert"`.
- Empty states: dashboard with no items, filters with no matches, checkout with no order ("Nothing to pay for yet").
- Mobile: columns stack below 900 px; header collapses to a menu button below 760 px; tested at 375 px.
- Every mocked feature is labelled with a small "Demo" note (login, payment, sending).

## Definition of done

1. All 22 screens (S00–S21) exist as routes and visually match their Figma frame at 1280 px (same layout, text, colours, icons).
2. Every link annotated `→Sxx` in Figma goes to that screen; header/footer links work everywhere.
3. All 7 user journeys from the report complete in a browser, and their data carries through (order → checkout → confirmation → dashboard).
4. Forms validate required fields and show errors; no console errors.
5. Works with keyboard only and at 375 px wide.
6. `python tests/check_site.py` passes.
7. Mocked features labelled; no real personal data, card data, or secrets in the code.
8. Deployed to the approved host, live URL checked, README and handoff note written.
