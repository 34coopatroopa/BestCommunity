# Step 1 — Intake (Plan agent)

**Agent:** Claude Code (Claude Opus 5.5) in the Claude desktop app, following the course guide `docs/source/opencode_figma_prototype_guide.md`.
OpenCode was not installed on the team machine (no `opencode`, no Node.js), so the guide's prompts were run with Claude Code, which has the same plan-then-build workflow and the same Figma MCP server.
**Date:** December 3, 2026

## Inputs given to the agent

| Input | Value |
|---|---|
| Documents | `docs/source/annotated-Best_Community_Service_Prototype_Report.pdf` (26 pages; text extracted to `prototype_report_extracted_text.txt`) |
| Figma file | https://www.figma.com/design/cJoQRoYeopofRLN0cSLv3C |
| Clickable prototype | https://www.figma.com/proto/cJoQRoYeopofRLN0cSLv3C/Best-Community-Service-%E2%80%93-Prototype?node-id=3-2&starting-point-node-id=3%3A2 |
| Key frames | 22 frames, S00 Home … S21 About & Contact, on page `0:1 Prototype` |
| Team | Cooper Hoy, Hrushi Bhatt, Marcus Yeung |
| Hosting | Not chosen yet; the agent recommends one in Step 4 |

## Read

- The course guide (all 9 steps).
- The prototype report: title page, contribution matrix, prototype links, 7 main user flows, screen hierarchy (WBS 1–5), one-line description and "links to" for every screen S00–S21.
- Figma MCP: connected as the team's Starter-plan account. Tools available: `get_metadata`, `get_design_context`, `get_screenshot`, `get_variable_defs`, `download_assets`.
- Figma structure: 1 page, 2 shared components (Header `2:2`, Footer `2:18`), 22 screen frames, 899 text layers.

## Missing or unreadable

- No separate scope statement, acceptance criteria, user stories, milestones, or deadline. The report's screen descriptions and user flows are used as the requirements.
- The PDF could not be opened by the normal reader (no `pdftoppm`). The agent wrote a small Python text extractor instead; all 26 pages were read. Page images (the report's screenshots) were not read from the PDF; screenshots were taken from Figma instead.
- No Figma variables or styles are defined (`get_variable_defs` returned `{}`); colours and type were taken from the design code.
- No empty, error, or loading states and no mobile layouts exist in Figma (all frames are 1280 px desktop).
- **Figma MCP Starter-plan limit:** the call limit was reached after 15 calls. Full design code was fetched for S00 (Home + Header + Footer); screenshots were fetched for 13 frames (S00–S08, S10–S13). The other screens (S09, S14–S21) were read from the full layer tree (`get_metadata`, which includes every text string and layer name) and viewed in the public clickable prototype in a browser.

## Unclear

- Hosting platform and account (decided in Step 4/7).
- How "Log in" should behave in a prototype with no backend (proposed: mocked, any demo email works).
- Whether payment should look real (proposed: mocked, with a "demo only — don't enter real card numbers" banner).
