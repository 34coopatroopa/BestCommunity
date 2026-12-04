# Step 6 — Test report

**Tested by:** the AI agent (Claude Code), with automated scripts plus hands-on checks in its built-in browser. The team should repeat the manual checks in section 5 before submitting.
**Build tested:** local, `python tools/serve.py 8000` → http://localhost:8000. **Date:** Dec 3, 2026.
Only checks that were actually run are listed. Nothing here means the site is production-ready; it is a **functional prototype**.

## 1. Summary

| Check | How | Result | Evidence |
|---|---|---|---|
| Static site checks | `python tests/check_site.py` | **8 / 8 PASS** | `docs/test-evidence/check_site-output.txt` |
| Browser end-to-end test | `tests/e2e.js` in the browser | **147 / 147 PASS** | `docs/test-evidence/e2e-results.txt` |
| Visual comparison with Figma | Side-by-side screenshots at 1280 px | 10 differences found, **all fixed** | `docs/figma-screens/` vs `docs/screenshots/desktop/` |
| Keyboard only | Tab / Enter through header, skip link and S02 login | 1 bug found and fixed, then PASS | Section 5 |
| Mobile 375 px | Browser at 375 × 812, all screens | PASS (no sideways scroll; menu button works) | `docs/screenshots/mobile/` |
| Linter / formatter | — | **Not run** (Node.js not installed) | — |
| Real backend, payments, email | — | **Not tested** (mocked by design) | — |

## 2. Static checks (`tests/check_site.py`)

| # | Check | Result |
|---|---|---|
| 1 | All 22 Figma screens have a route | PASS (23 routes incl. 404) |
| 2 | Every `#/` link points at a defined route | PASS (20 targets) |
| 2b | Every Figma link target (→Sxx) exists | PASS (53 links) |
| 3 | Every icon file exists and isn't empty | PASS (19 used) |
| 4 | No temporary Figma asset URLs | PASS |
| 5 | No secrets or API keys in the project | PASS |
| 6 | `index.html` loads every script and style | PASS (13 scripts) |
| 7 | All icon SVGs are valid XML | PASS |

## 3. Browser end-to-end test (`tests/e2e.js`) mapped to requirements

| Group | Checks | Requirement IDs | Result |
|---|---|---|---|
| A. Every screen renders its Figma heading | 22 | R03–R24 | 22 PASS |
| B. Header and footer on every screen | 22 | R01, R02 | 22 PASS |
| C. All 53 Figma prototype links (link click or form action) | 53 | R01–R24 | 53 PASS |
| D. Empty submit shows errors on every form | 10 | R05, R06, R08, R13, R15, R17, R19, R20, R21, R24 | 10 PASS |
| E. The 7 user journeys from the report | 7 | all | 7 PASS |
| F. Data carries through; totals match Figma | 8 | R08–R11, R13, R17, R21–R23 | 8 PASS |
| G. Accessibility: labelled fields, named buttons, one h1 | 22 | R25 | 22 PASS |
| H. Filters | 2 | R04, R12 | 2 PASS |
| Z. No JavaScript console errors | 1 | all | PASS |

Journeys tested:

| # | Journey | Path | Result |
|---|---|---|---|
| 1 | Book an event package | S00 → S04 → S05 → S08 → S18 → S19 → S20 | PASS |
| 2 | Register for a class | S00 → S09 → S10 → S18 → S19 | PASS |
| 3 | Request home care | S01 → S11 → S12 → S19 | PASS |
| 4 | Request a ride | S01 → S13 → S14 → S18 → S19 | PASS |
| 5 | Volunteer | S00 → S15 → S16 → S19 | PASS |
| 6 | Donate | S00 → S17 → S18 → S19 | PASS |
| 7 | Create account → dashboard | S02 → S03 → S20 | PASS |

Totals checked against Figma: package $4,382.25 with $1,095.56 deposit; class $60.00; ride $4.00; equipment $315.00; catering $3,540.00. All PASS. The test also confirms no card number is ever written to `localStorage`.

## 4. Visual comparison with Figma — differences found and fixed

| # | Screen | Difference | Fix |
|---|---|---|---|
| 1 | All | Header "Log in" button text was teal, not white | Button colour rule in `.main-nav a.btn` |
| 2 | S01 | "No services match" message showed under the full list | `[hidden]` now always hides (`display:none !important`) |
| 3 | S01 | Card layout: icon and title in one row, then pills, then text | Card markup reordered |
| 4 | S01 | Filter pills and callout colours | White pills with teal text; orange numbers |
| 5 | S04 | Calendar day numbers were underlined | `text-decoration:none` |
| 6 | S04/S05/S08 | Nov 21 "Booked" on S04 but booked again on S05/S08 | Shown as "Partly open"; logged as a design conflict |
| 7 | S05 | Extra "Space" dropdown not in Figma | Removed (space comes from S04) |
| 8 | S06 | Status colour, icon and price size | Matched Figma (16 px price, box icon) |
| 9 | S12 | "Who needs care?" heading size, number colour, chip radius | Heading style, orange numbers, 8 px radius |
| 10 | Mobile | Logo text wrapped onto two lines | `white-space: nowrap` |

After the fixes, all screens were recaptured (`docs/screenshots/desktop/S00–S21.png`) and the full e2e run was repeated: 147 / 147 PASS.

## 5. Manual checks (done by the agent in the browser)

| Check | Steps | Result |
|---|---|---|
| Keyboard order on S02 | Tab from the top | Email → password → remember me → Forgot password → Log in → Create an account → footer. Orange focus ring visible on each. PASS |
| Keyboard login | Type email, Tab, type password, Enter | Lands on S20 "Hi, Maria"; focus moves to the h1; header shows "My Dashboard". PASS |
| Skip link | Tab once on S08, press Enter | **Bug found:** the link used `href="#main"`, which the hash router read as a route and showed "Page not found". **Fixed** in `js/app.js` (the link now moves focus to `<main>` without changing the URL). Retested: stays on S08, focus on `<main>`, next Tab goes into the page. PASS |
| Mobile 375 px | Every screen | Columns stack; no horizontal scroll; menu button opens and closes the nav and updates `aria-expanded`. PASS |
| Refresh on an inner page | Reload `#/event-package` | Same screen; totals $4,382.25 / $1,095.56 before and after. PASS |
| Reset demo data | On S08 click Remove Equipment (total drops to $4,083.00), then footer "Reset demo data" | Total back to $4,382.25; "Demo data reset." message shown. PASS |

## 6. Known gaps and risks

- **Not real:** login, accounts, payments, emails and confirmation numbers are all mocked and say so on screen.
- **Icons** are hand-drawn copies of the Figma icons, because Figma's API limit was reached.
- **S09, S14–S21** were compared with Figma through the prototype viewer only (lower resolution).
- **No linter** was run (no Node.js on this machine).
- **Not tested:** screen readers (NVDA/VoiceOver), Safari and Firefox, real phones, colour contrast with a tool. The team should do at least one screen-reader pass and one real-phone pass.
- Data is stored only in the visitor's own browser (`localStorage`); clearing the browser clears it.
