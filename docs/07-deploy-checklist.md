# Step 7 — Deploy checklist

> **Update:** the team approved GitHub Pages and gave the repo URL. Deployed on Dec 3, 2026: see `docs/08-deploy-report.md`.

As written before approval: the site is ready to deploy as static files. **Nothing has been deployed, pushed or signed up for.** Deploying needs the team's approval and a team member's own account.

## What gets deployed

| Item | Value |
|---|---|
| Build command | None (plain HTML, CSS and JavaScript) |
| Output / publish folder | The project root (`index.html` is at the top) |
| Files needed | `index.html`, `css/`, `js/`, `assets/` |
| Files to leave out | `.claude/`, `docs/`, `tests/`, `tools/` (harmless if uploaded, but not needed) |
| Environment variables | None |
| Secrets / API keys | None (checked by `tests/check_site.py` #5) |
| Backend / database | None. Data stays in each visitor's browser (`localStorage`) |
| Routing | Hash routes (`#/services`), so refreshing an inner page works on any static host with no redirect rules |
| External requests | Google Fonts (Inter) only |
| Cost | $0 on any option below |

## Hosting options

| Option | Account needed | Git needed | Steps | Recommendation |
|---|---|---|---|---|
| **Netlify Drop** | Free Netlify account (to keep the site past 1 hour) | No | Open app.netlify.com/drop → drag a folder containing `index.html`, `css`, `js`, `assets` → copy the URL | **Recommended.** Fastest and needs no Git |
| GitHub Pages | GitHub account + a public repo | Yes | Create repo → push files → Settings → Pages → Deploy from branch `main` / root | Good if the team wants the code in a repo for grading |
| Cloudflare Pages | Cloudflare account | Optional | Workers & Pages → Create → Upload assets → drop the folder | Works the same as Netlify Drop |

## Ready-to-upload folder

`deploy/` will be created by the agent on approval (a copy of `index.html`, `css/`, `js/`, `assets/` only), so the team can drag one folder.

## After deploy — checks to run on the live URL

1. Home page loads with styles and icons; no console errors.
2. Open `…/#/event-package` directly and refresh: same screen comes back.
3. Journey 1: S00 → S04 → S05 → S08 → S18 (demo card 4242 4242 4242 4242) → S19 → S20.
4. Mobile width: menu button opens the nav; no sideways scroll.
5. Run `tests/e2e.js` against the live URL from the browser console, if the tests folder was uploaded.

## Rollback

Netlify / Cloudflare: redeploy the previous version from the Deploys list, or delete the site. GitHub Pages: revert the commit or turn Pages off.

## Approval needed from the team

- [ ] OK to deploy?
- [ ] Which host (Netlify Drop recommended)?
- [ ] Who does the sign-up and the upload (the agent won't create accounts or enter passwords)?
