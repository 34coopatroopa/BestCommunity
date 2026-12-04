# Step 2 — Figma design map (Plan agent)

Source: Figma file `cJoQRoYeopofRLN0cSLv3C`, page `0:1 Prototype`. Read with `get_metadata` (whole page), `get_design_context` (S00 + shared Header/Footer), `get_screenshot` (13 frames), and the public clickable prototype (remaining frames).

## Screens

| ID | Screen | Figma node | Frame size | Main sections | Shared parts |
|---|---|---|---|---|---|
| S00 | Home | 3:2 | 1280×1951 | Hero + "Happening this week", Our services (8 cards), How it works, Get involved band | Header, Footer |
| S01 | Services | 4:32 | 1280×1594 | Page header, filter pills, 9 service cards, fee-waiver note | Header, Footer |
| S02 | Log In | 4:225 | 1280×934 | Login card (email, password, remember me, forgot password) | Header, Footer |
| S03 | Create Account | 4:283 | 1280×979 | Register card (6 fields, intent checkboxes, terms) | Header, Footer |
| S04 | Event Spaces | 5:122 | 1280×1510 | 3 space cards, Nov 2026 availability calendar, package callout | Header, Footer |
| S05 | Book a Space | 5:341 | 1280×1106 | Event details form + summary sidebar | Header, Footer |
| S06 | Equipment Rental | 5:465 | 1280×1346 | 6 items with quantity steppers + "Your rental" sidebar | Header, Footer |
| S07 | Catering | 5:651 | 1280×1374 | 4 menu cards (one selected), quote form + estimate | Header, Footer |
| S08 | Event Package Builder | 6:242 | 1280×1010 | 4-step progress, 3 package parts, package total sidebar | Header, Footer |
| S09 | Classes | 6:372 | 1280×1192 | Filter pills, 6 class cards (seats left / waitlist) | Header, Footer |
| S10 | Class Registration | 6:579 | 1280×1144 | Student form, supplies radios, summary + fee-waiver box | Header, Footer |
| S11 | Home Care | 6:691 | 1280×1217 | 3 care types, eligibility & fees, how it works, privacy note + CTA | Header, Footer |
| S12 | Home Care Request | 7:362 | 1280×1415 | Care request form (radios, checkboxes, day chips) + "What happens next" | Header, Footer |
| S13 | Shuttle & Rides | 7:506 | 1280×1212 | 3 ride types, service area & hours, fares, CTA | Header, Footer |
| S14 | Ride Request | 7:625 | 1280×1218 | Trip form + fare summary | Header, Footer |
| S15 | Volunteer Opportunities | 7:763 | 1280×1263 | 3 stats, 4 role cards, how to get started + CTAs | Header, Footer |
| S16 | Volunteer Application | 8:482 | 1280×1429 | 4-step progress, application form, "What we ask" | Header, Footer |
| S17 | Donate | 8:638 | 1280×1187 | Gift form (frequency toggle, amount chips), impact + in-kind boxes | Header, Footer |
| S18 | Checkout & Payment | 8:755 | 1280×1120 | 3-step progress, payment method + card form, order summary + fee waiver | Header, Footer |
| S19 | Confirmation | 9:572 | 1280×1008 | Confirmation card with reference number and next steps | Header, Footer |
| S20 | My Dashboard | 9:636 | 1280×981 | Greeting, tabs, upcoming items, payments, volunteer status | Header, Footer |
| S21 | About & Contact | 9:774 | 1280×1254 | 3 values, visit/call box with map placeholder, contact form | Header, Footer |

## Shared components

| Component | Source | Notes |
|---|---|---|
| Header | Symbol `2:2` | Logo (heart mark) → S00; nav Home, Services, Volunteer, Donate, About; "Log in" button → S02 |
| Footer | Symbol `2:18` | Org name, tagline, address/phone/email; Services links; Get involved links |
| Page header | Repeated frame | Breadcrumb, H1 (40 px), lead paragraph, mint background |
| Card | Repeated frame | White, 1 px `#DEDBD4` border, 12 px radius, 24–28 px padding |
| Buttons | Repeated | Primary (teal fill), secondary (teal outline), accent (orange fill), light (white fill on teal) |
| Pill | Repeated | 999 px radius; teal-on-mint (type), orange-on-peach (fee), filter pills |
| Form field | Repeated | Label 14 px medium, 44 px input, 8 px radius, `▾` on selects |
| Summary line | Repeated | Label left (grey), value right; divider; bold total row |
| Progress steps | S08, S16, S18 | Numbered/checked dots joined by lines |
| Icon badge | Repeated | 48 px mint circle with 24 px teal line icon |

## Design tokens (taken from design code; Figma has no variables)

| Token | Value | Used for |
|---|---|---|
| teal-900 | `#09393D` | Headings, footer background |
| teal-700 | `#0F5257` | Primary buttons, logo mark, Get-involved band |
| mint-100 | `#E2EFED` | Hero/page-header background, icon badges, "Open" days |
| orange-500 | `#E27A30` | Accent button, "Learn more", step numbers, "Service" wordmark |
| peach-100 | `#FDECDF` | Date badges, fee pills, callouts, "Partly open" days |
| ink | `#1F2933` | Body headings, nav |
| slate | `#5D6972` | Secondary text |
| line | `#DEDBD4` | Borders, dividers |
| page | `#F8F6F1` | Page background |
| footer text | `#C7DBD9` / `#D1E5E3` | Footer links, band copy |
| Font | Inter 400/500/600/700 | 46 px hero, 40 px H1, 30 px H2, 18–19 px card titles, 15 px buttons, 14 px small |
| Layout | 1280 px frame, 120 px side padding (1040 px content), 24 px gutters, 56–72 px section padding | |

## Assets

| Asset | Status |
|---|---|
| Icons building, box, utensils, layers, palette, heart, bus, users, logo heart (SVG) | Downloaded from Figma |
| Icons calendar, cart, check, clock, cross, gift, home, lock, mail, map, party, phone | Not downloaded (Figma MCP plan limit). Same line-icon style (24 px, 2 px stroke) — will be drawn to match |
| Photos | None. Figma uses "image placeholder" boxes (mint with icon) — built the same way |
| Map | Placeholder box labelled "Map" — built the same way |

## User journeys (from the report, section 3)

1. **Book an event package:** S00 → S04 → S05 → S08 → S18 → S19 → S20
2. **Register for a class:** S00 → S09 → S10 → S18 → S19
3. **Request home care:** S01 → S11 → S12 → S19
4. **Request a ride:** S01 → S13 → S14 → S18 → S19
5. **Volunteer:** S00 → S15 → S16 → S19
6. **Donate:** S00 → S17 → S18 → S19
7. **Create an account and view the dashboard:** S02 → S03 → S20

## Interactions: shown in Figma vs. guessed

| Interaction | Shown in Figma? |
|---|---|
| All navigation links/buttons named "→Sxx" in layer names | **Shown** (prototype links) |
| Header and footer links on every screen | **Shown** |
| Filter pills on S01, S09 | Guessed: Figma shows the pills but no filtered state. Will filter cards. |
| Calendar month arrows on S04 | Guessed: only November 2026 is drawn. Arrows will show "only November available in demo". |
| Quantity steppers on S06, live subtotal | Guessed: drawn as static values. Will update totals live. |
| Menu "Select" on S07, live estimate | Guessed (one "Selected" state is drawn). |
| Amount chips + frequency toggle on S17, button label "Donate $50" | Guessed (one selected state drawn). |
| Day chips on S12, S16 | Guessed (selected/unselected styles drawn). |
| Dashboard tabs on S20 | Guessed: only "Overview" is drawn. Other tabs will filter the same items. |
| Payment method radios on S18 | Guessed: only the card form is drawn. |
| Form validation and error messages | **Not in Figma** — guessed |
| Loading states | **Not in Figma** — none needed (no network calls) |
| Empty states (e.g. empty dashboard, no filter matches) | **Not in Figma** — guessed |

## Gaps

- No mobile or tablet layouts. Responsive layout will be designed by the agent (stack columns under 900 px, menu button under 760 px).
- No error, empty, or loading states.
- No "Forgot password?" screen (link shown on S02, no target frame).
- No terms/privacy page (S03 checkbox).
- "View all receipts →" on S20 has no target frame.
- No Figma variables/styles — tokens were read from the generated code.
- Calendar shows only one space (Main Hall) and one month.
