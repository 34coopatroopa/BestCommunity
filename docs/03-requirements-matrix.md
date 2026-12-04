# Step 3 — Requirements matched to the design (Plan agent)

The prototype report has no requirement IDs, so each requirement below is **proposed** (IDs R01–R26). Screen IDs and WBS IDs are the report's own. Rule used: the report's scope decides what's in; Figma decides the look.

**Real** = works in the browser with demo data. **Mocked** = looks and behaves like the real thing but nothing leaves the browser (no server, database, email, or payment processor).

## Requirement-to-test table

| Req ID (proposed) | Screen | Expected behavior | WBS ID | Real / mocked | Acceptance check |
|---|---|---|---|---|---|
| R01 | All | Header on every screen: logo → S00; Home, Services, Volunteer, Donate, About; Log in → S02 (shows "My Dashboard" when logged in) | 1.2 | Real | Every header link opens the right screen on every page |
| R02 | All | Footer on every screen with Services and Get-involved links | 1.3 | Real | Every footer link opens the right screen |
| R03 | S00 | Home: hero, this week's events, 8 service cards, how it works, volunteer/donate CTAs | 1.1 | Real (static demo content) | All 14 links go to S01, S04, S06–S09, S11, S13, S15, S17 |
| R04 | S01 | Lists 9 services with type and fee pills; filter by All / In-house / Outreach / Free / Get involved | 3.1 | Real | Each filter shows only matching cards; each "View details" opens its screen |
| R05 | S02 | Log in with email and password; link to create account | 2.1 | **Mocked** (any valid email + 8+ char password logs in as demo user; nothing is stored or sent) | Empty/invalid fields show errors; valid login opens S20; header shows logged-in state |
| R06 | S03 | Create account: name, email, phone, password + confirm, intent checkboxes, terms | 2.2 | **Mocked** (stored only in this browser's localStorage) | Mismatched passwords and unchecked terms show errors; success opens S20 with the new name |
| R07 | S04 | Three spaces with capacity and price; Main Hall November 2026 calendar (open / partly open / booked) | 3.2.1 | Real (demo availability) | "Book this space" opens S05 for that space; booked days can't be chosen; callout opens S08 |
| R08 | S05 | Booking form (event type, guests, date, times, contact, notes) with fee, deposit, cancellation summary | 3.2.1.1 | Real form, **mocked** submission | Summary updates with space/date; required fields validated; "Continue to payment" → S18 with this order; "Add equipment & catering" → S08 |
| R09 | S06 | Equipment catalog with quantity pickers, rental dates, pickup or delivery | 3.2.2 | Real (calculation) | +/– changes quantities and the subtotal; delivery adds $40; "Rent equipment" → S18; "Add to event package" → S08 |
| R10 | S07 | Four menu packages with dietary pills; per-guest quote form | 3.2.3 | Real (calculation), **mocked** request | Selecting a menu or changing guests updates the estimate (price × guests + staff); buttons → S18 / S08 |
| R11 | S08 | Combine space, equipment, catering with 5% discount and one payment | 3.2.4 | Real (calculation) | Lines match S05/S06/S07 choices; discount = 5% of parts; 25% deposit shown; "Change" links → S04/S06/S07; continue → S18 |
| R12 | S09 | Six classes with schedule, instructor, seats left, fee; filters | 3.3.1 | Real (demo data) | Filters work; "Register" opens S10 for that class; full class shows "Join waitlist" |
| R13 | S10 | Student details, age/experience, supplies choice, total fee, fee-waiver option | 3.3.1.1 | Real form, **mocked** submission | Total = fee × sessions; free class skips payment → S19; "Request waiver & register" → S19 |
| R14 | S11 | Home care info: services, eligibility & fees, how it works | 3.4.1 | Real (static) | "Request home care" → S12 |
| R15 | S12 | Care request: recipient, address, help types, preferred days/time, eligibility, free-care option | 3.4.1.1 | Real form, **mocked** submission | Required fields + at least one help type + one day validated; submit → S19 with care reference |
| R16 | S13 | Ride types, service area, hours, fares incl. reduced and accessible | 3.5.1 | Real (static) | "Request a ride" → S14 |
| R17 | S14 | Trip form: pickup, destination, date, times, accessible van, weekly repeat; fare | 3.5.1.1 | Real (calculation), **mocked** submission | One way/round trip and reduced fare change the total ($3/$5, $2 per leg reduced); continue → S18 |
| R18 | S15 | Four volunteer roles, commitments, requirements, getting-started steps | 4.1 | Real (static) | "Apply to volunteer" → S16; "Already approved? Log in" → S02 |
| R19 | S16 | Application: contact, roles, days, languages, licence (drivers), skills, background-check consent | 4.1.1 | Real form, **mocked** submission | Consent and at least one role required; submit → S19; dashboard shows "Background check in progress" |
| R20 | S17 | One-time or monthly gift, preset or custom amount, designation, anonymous, donor wall | 4.2 | Real form, **mocked** payment | Button label follows amount ("Donate $50"); "Other" needs a positive number; continue → S18 |
| R21 | S18 | Shared checkout: card / bank / in-person, order summary, fee-waiver request | 5.1 | **Mocked** (no card data is saved or sent; demo banner) | Summary shows the current order; card fields validated for format only; Pay → S19; fee waiver → S19 |
| R22 | S19 | Confirmation with reference number, item, date, status, next steps | 5.2 | Mocked reference number | Reference `BCS-2026-#####` and item match what was submitted; links → S20, S00 |
| R23 | S20 | Dashboard: upcoming bookings/classes/rides/care, payments & donations, volunteer status, tabs | 2.3 | **Mocked** (demo data + items created in this session) | New submissions appear in Upcoming and Payments; tabs filter items; Log out → S00 |
| R24 | S21 | Mission, values, address, hours, phone, map, contact form | 5.3 | Real form, **mocked** sending; map is a placeholder | Required fields validated; send → S19 |
| R25 (proposed) | All | Keyboard access: every link/button/field reachable by Tab with a visible focus ring; skip link | — | Real | Tab through header and a form without a mouse |
| R26 (proposed) | All | Mobile layout under 760 px: stacked columns, menu button, no horizontal scroll | — | Real | 375 px width shows every screen without sideways scrolling |

## Conflicts

- Found during build/testing: Figma S04 marks **Nov 21 as "Booked"**, but S05 and S08 book the Main Hall on Nov 21. Resolution in the prototype: Nov 21 is shown as "Partly open" (held by the pending demo booking) so the S05/S08 frames can be reproduced. Team should confirm. Logged in `js/data.js`.
- Otherwise none between the report and Figma. Screen names, IDs, and "links to" columns match the frame names and layer link annotations (e.g. `btn Continue to payment →S18`).
- S10 report says free classes go "S18, S19"; Figma shows "Continue to payment → S18". Plan: paid class → S18, free class or waiver → S19 (both screens the report lists).

## Missing screens (not in Figma, linked from it)

- "Forgot password?" (S02) — will show an inline "demo: password reset is not available" message.
- Terms and privacy policy (S03) — out of scope; the label stays plain text.
- "View all receipts →" (S20) — will switch to the Payments tab.

## Out of scope (per report: "Server-side screens (staff and admin tools) and stored data are not included")

- Staff/admin tools, real accounts and authentication, a database, real payments, emails/texts, background checks, real maps.

## Blocking questions

1. **Hosting:** see the plan in Step 4 — need the team's choice and who owns the account.
2. **Mocked login/payment:** OK to mock as above (no real accounts, no real payment processor)?
