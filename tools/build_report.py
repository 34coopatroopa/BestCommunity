"""Build the Canvas report (docs/report/BCS-Agent-Report.html) from the step docs, test evidence and screenshots.
Then print it to PDF with headless Edge:  python tools/build_report.py
"""
import glob
import html
import os
import re
import subprocess
import tempfile
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "docs", "report")
HTML_OUT = os.path.join(OUT_DIR, "BCS-Agent-Report.html")
PDF_OUT = os.path.join(OUT_DIR, "BCS-Agent-Report.pdf")
LIVE = "https://34coopatroopa.github.io/BestCommunity/"
REPO = "https://github.com/34coopatroopa/BestCommunity"


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


# ---------- tiny Markdown -> HTML (headings, tables, lists, code, quotes, inline) ----------
def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)\*(?!\w)", r"<i>\1</i>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', s)
    s = re.sub(r"(?<![\"'>=])(https?://[^\s<)]+)", r'<a href="\1">\1</a>', s)
    return s


def md(text, shift=1):
    lines = text.replace("\r\n", "\n").split("\n")
    out, i = [], 0
    while i < len(lines):
        ln = lines[i]
        if ln.startswith("```"):
            j = i + 1
            buf = []
            while j < len(lines) and not lines[j].startswith("```"):
                buf.append(lines[j]); j += 1
            out.append("<pre>" + html.escape("\n".join(buf)) + "</pre>")
            i = j + 1; continue
        m = re.match(r"^(#{1,6})\s+(.*)", ln)
        if m:
            lvl = min(6, len(m.group(1)) + shift)
            out.append(f"<h{lvl}>{inline(m.group(2))}</h{lvl}>"); i += 1; continue
        if ln.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append(lines[i]); i += 1
            cells = [[c.strip() for c in r.strip().strip("|").split("|")] for r in rows]
            body = [r for r in cells[1:] if not all(re.fullmatch(r":?-{2,}:?", c) for c in r)]
            t = "<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in cells[0]) + "</tr></thead><tbody>"
            t += "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body)
            out.append(t + "</tbody></table>"); continue
        if re.match(r"^\s*([-*]|\d+\.)\s+", ln):
            ordered = bool(re.match(r"^\s*\d+\.", ln))
            items = []
            while i < len(lines) and (re.match(r"^\s*([-*]|\d+\.)\s+", lines[i]) or (lines[i].startswith("  ") and lines[i].strip())):
                if re.match(r"^\s*([-*]|\d+\.)\s+", lines[i]):
                    items.append(re.sub(r"^\s*([-*]|\d+\.)\s+", "", lines[i]))
                else:
                    items[-1] += " " + lines[i].strip()
                i += 1
            tag = "ol" if ordered else "ul"
            items = [re.sub(r"^\[ \]\s*", "☐ ", re.sub(r"^\[x\]\s*", "☑ ", it)) for it in items]
            out.append(f"<{tag}>" + "".join(f"<li>{inline(it)}</li>" for it in items) + f"</{tag}>"); continue
        if ln.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].startswith(">"):
                buf.append(lines[i].lstrip("> ")); i += 1
            out.append("<blockquote>" + inline(" ".join(buf)) + "</blockquote>"); continue
        if not ln.strip():
            i += 1; continue
        buf = [ln]; i += 1
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|\||```|>|\s*([-*]|\d+\.)\s)", lines[i]):
            buf.append(lines[i]); i += 1
        out.append("<p>" + inline(" ".join(buf)) + "</p>")
    return "\n".join(out)


def img(rel, caption, cls=""):
    return f'<figure class="{cls}"><img src="../../{rel.replace(os.sep, "/")}" alt=""><figcaption>{caption}</figcaption></figure>'


def pair(left, lcap, right, rcap):
    return f'<div class="pair">{img(left, lcap)}{img(right, rcap)}</div>'


def doc_section(num, title, rel, intro, extra=""):
    body = read(rel)
    body = re.sub(r"^# .*\n", "", body, count=1)  # drop the file's own H1
    return f"""<section class="step"><h2><span class="stepno">Step {num}</span> {title}</h2>
      <p class="intro">{intro}</p>
      <div class="agent-output"><div class="label">Agent output · <code>{rel.replace(os.sep, '/')}</code></div>{md(body, shift=1)}</div>
      {extra}</section>"""


def pre_file(rel, title):
    return f'<div class="agent-output"><div class="label">{title} · <code>{rel}</code></div><pre>{html.escape(read(rel))}</pre></div>'


SCREENS = [("S00", "Home"), ("S01", "All services"), ("S02", "Log in"), ("S03", "Create account"), ("S04", "Event spaces"),
           ("S05", "Book a space"), ("S06", "Equipment"), ("S07", "Catering"), ("S08", "Event package"), ("S09", "Classes"),
           ("S10", "Class registration"), ("S11", "Home care"), ("S12", "Home care request"), ("S13", "Rides"),
           ("S14", "Ride request"), ("S15", "Volunteer"), ("S16", "Volunteer application"), ("S17", "Donate"),
           ("S18", "Checkout"), ("S19", "Confirmation"), ("S20", "My dashboard"), ("S21", "About & contact")]


def gallery(folder, cls):
    return '<div class="gallery ' + cls + '">' + "".join(
        img(f"docs/screenshots/{folder}/{sid}.png", f"{sid} {name}") for sid, name in SCREENS) + "</div>"


def build():
    figma_pairs = "".join(
        pair(f"docs/figma-screens/{s}.png", f"Figma {s} {n}", f"docs/screenshots/desktop/{s}.png", f"Built app {s} {n}")
        for s, n in [("S00", "Home"), ("S04", "Event spaces"), ("S08", "Event package"), ("S12", "Home care request")])

    css = """
    @page { size: Letter; margin: 0.6in 0.6in 0.7in; }
    body { font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #1F2933; font-size: 10.5pt; line-height: 1.45; }
    h1 { color: #09393D; font-size: 26pt; margin: 0 0 6px; }
    h2 { color: #09393D; font-size: 17pt; border-bottom: 3px solid #E27A30; padding-bottom: 4px; margin-top: 0; }
    h3 { color: #0F5257; font-size: 13pt; margin: 16px 0 6px; } h4 { font-size: 11pt; margin: 12px 0 4px; }
    .stepno { background: #E27A30; color: #fff; border-radius: 6px; padding: 1px 8px; font-size: 11pt; vertical-align: middle; margin-right: 6px; }
    section { page-break-before: always; } section.cover { page-break-before: auto; }
    table { border-collapse: collapse; width: 100%; margin: 8px 0 12px; font-size: 9pt; page-break-inside: auto; }
    tr { page-break-inside: avoid; }
    th { background: #E2EFED; color: #09393D; text-align: left; } th, td { border: 1px solid #DEDBD4; padding: 4px 6px; vertical-align: top; }
    code { background: #F1EFEA; padding: 0 3px; border-radius: 3px; font-size: 8.5pt; }
    pre { background: #F8F6F1; border: 1px solid #DEDBD4; padding: 8px; font-size: 8pt; white-space: pre-wrap; word-break: break-word; }
    blockquote { border-left: 4px solid #E27A30; background: #FDECDF; margin: 8px 0; padding: 6px 10px; }
    a { color: #0F5257; }
    .intro { background: #E2EFED; border-radius: 8px; padding: 8px 12px; }
    .agent-output { border: 1px solid #DEDBD4; border-radius: 8px; padding: 6px 14px 10px; margin: 10px 0; }
    .agent-output .label { font-size: 8.5pt; color: #5D6972; text-transform: uppercase; letter-spacing: .04em; margin: 4px 0; }
    figure { margin: 8px 0; page-break-inside: avoid; text-align: center; }
    figure img { max-width: 100%; border: 1px solid #DEDBD4; }
    figcaption { font-size: 8.5pt; color: #5D6972; margin-top: 3px; }
    .pair { display: flex; gap: 12px; page-break-inside: avoid; } .pair figure { flex: 1; } .pair img { max-height: 520px; object-fit: contain; object-position: top; }
    .gallery { display: grid; gap: 8px; } .gallery.desk { grid-template-columns: repeat(3, 1fr); } .gallery.mob { grid-template-columns: repeat(6, 1fr); }
    .gallery img { height: 230px; width: 100%; object-fit: cover; object-position: top; } .gallery.mob img { height: 260px; }
    .row3 { display: flex; gap: 12px; } .row3 figure { flex: 1; } .row3 img { max-height: 380px; }
    .kpis { display: flex; gap: 10px; margin: 12px 0; } .kpi { flex: 1; background: #09393D; color: #fff; border-radius: 10px; padding: 10px; text-align: center; }
    .kpi b { display: block; font-size: 18pt; color: #FDECDF; } .kpi span { font-size: 8.5pt; }
    .cover-meta td:first-child { width: 28%; font-weight: 600; }
    """

    q = f"""
    <section><h2>Class discussion questions</h2>
    <h3>1. Is backend connectivity, design or code needed?</h3>
    <p><b>Not for this prototype.</b> The 22 Figma screens only need to look and behave like the real site, so the agent built a
    static front end (HTML, CSS, JavaScript) and <b>mocked</b> every part that would need a server: login and registration, payments,
    emails, confirmation numbers and saved bookings. Each mocked spot is labelled on screen with a "Demo:" note. Data is kept only in the
    visitor's own browser (<code>localStorage</code>), so a booking made on S08 still shows on the S20 dashboard. This followed the guide's rule
    to use fake data and mock services unless the team approves real ones. A production version <i>would</i> need a backend: a database for bookings,
    real accounts with secure passwords, a payment processor, an email service and staff tools. That design is listed as future work in
    <code>docs/03-requirements-matrix.md</code> (out of scope).</p>
    <h3>2. Should the code be run and tested? Manually or by an AI agent?</h3>
    <p><b>Yes, and both.</b> The agent ran the code and tested it itself, and caught real bugs a read-through wouldn't:</p>
    <ul>
      <li><b>Automated, run by the agent:</b> 8 static checks (<code>tests/check_site.py</code>) and a 147-check browser test (<code>tests/e2e.js</code>) covering all screens,
      all 53 Figma links, every form's validation, the 7 user journeys and price totals against Figma. 147/147 pass locally and on the live site.</li>
      <li><b>Visual, by the agent:</b> screenshots of each built screen compared with the Figma frames; 10 differences found and fixed.</li>
      <li><b>Manual, by the agent in its browser:</b> keyboard-only use, the skip link (a bug was found and fixed), mobile at 375 px, refresh on inner pages.</li>
      <li><b>Still for people to do:</b> a screen-reader pass, Safari/Firefox, real phones, and judging whether the flows <i>feel</i> right. An agent can show that a link goes to the right place,
      but people should decide whether the design works for real users.</li>
    </ul></section>"""

    how = f"""
    <section><h2>How the agent was used</h2>
    <table>
      <tr><th>Item</th><th>What we used</th></tr>
      <tr><td>Agent</td><td>Claude Code (model Claude Opus 5.5) in the Claude desktop app. The assignment allowed any agent. OpenCode wasn't installed on our machine, so we ran the guide's prompts in Claude Code, which has the same plan-then-build workflow and the same Figma MCP server.</td></tr>
      <tr><td>Instructions</td><td>The course guide <code>opencode_figma_prototype_guide.md</code>, Steps 1–9, each in the Role / Context / Task / Requirements / Constraints / Output format pattern. The agent saved each step's output as a file in <code>docs/</code>; those files are reproduced in this report.</td></tr>
      <tr><td>Inputs</td><td>Our prototype report PDF (26 pages) and the Figma file with 22 frames (S00–S21).</td></tr>
      <tr><td>Agent tools</td><td>Figma MCP (design outlines, design code and screenshots), file read/write, PowerShell/Bash, Python, headless Microsoft Edge for screenshots, and a built-in browser for clicking through the site.</td></tr>
      <tr><td>Approval gates</td><td>The agent stopped before deploying and waited for us. We chose GitHub Pages and created the repo; the agent pushed the code (sign-in went through Git Credential Manager, so the agent never saw a password); we switched Pages on.</td></tr>
      <tr><td>Safety rules kept</td><td>Fake demo data only; no real accounts, payments or outside services; Figma and our report were not changed; only checks that were actually run are reported; the result is called a functional prototype.</td></tr>
    </table>
    <h3>Steps at a glance</h3>
    <table>
      <tr><th>Step</th><th>Guide task</th><th>Agent output</th></tr>
      <tr><td>1</td><td>Intake</td><td><code>docs/01-intake.md</code></td></tr>
      <tr><td>2</td><td>Read the Figma design</td><td><code>docs/02-design-map.md</code>, Figma screenshots</td></tr>
      <tr><td>3</td><td>Match requirements to screens</td><td><code>docs/03-requirements-matrix.md</code> (R01–R26)</td></tr>
      <tr><td>4</td><td>Plan the build</td><td><code>docs/04-build-plan.md</code> (WP1–WP13)</td></tr>
      <tr><td>5</td><td>Build</td><td>Source code + <code>docs/05-build-log.md</code></td></tr>
      <tr><td>6</td><td>Test</td><td><code>docs/06-test-report.md</code>, <code>docs/test-evidence/</code></td></tr>
      <tr><td>7</td><td>Prepare deploy (wait for approval)</td><td><code>docs/07-deploy-checklist.md</code></td></tr>
      <tr><td>8</td><td>Deploy</td><td><code>docs/08-deploy-report.md</code>, live site</td></tr>
      <tr><td>9</td><td>README and handoff</td><td><code>README.md</code>, handoff notes in this report</td></tr>
    </table></section>"""

    build_extra = f"""
      <h3>Screenshots from the build: Figma vs. built app (1280 px)</h3>
      {figma_pairs}
      <h3>All 22 built screens (desktop, local build)</h3>{gallery('desktop', 'desk')}
      <h3>All 22 built screens (mobile, 375 px)</h3>{gallery('mobile', 'mob')}"""

    test_extra = f"""
      <h3>Testing screenshots and raw output</h3>
      <div class="row3">
        {img('docs/report/assets/before-fix-S05-mobile.jpg', 'Before a fix: on S05 the logo text wrapped and there was an extra "Space" dropdown that isn\'t in Figma. Both were found in the visual check and fixed.')}
        {img('docs/screenshots/mobile/S05.png', 'After: S05 on mobile with the logo on one line and the dropdown removed.')}
        {img('docs/report/assets/agent-skip-link-test.jpg', 'The agent testing the keyboard skip link in its browser. Pressing Enter opened "Page not found"; the bug was fixed and retested.')}
      </div>
      {pre_file('docs/test-evidence/check_site-output.txt', 'Static checks output')}
      {pre_file('docs/test-evidence/e2e-results.txt', 'Browser test results')}"""

    deploy_extra = f"""
      <h3>Deployment screenshots (live site)</h3>
      <div class="row3">
        {img('docs/screenshots/live/S00.png', 'Live home page at ' + LIVE)}
        {img('docs/report/assets/live-confirmation.jpg', 'Journey 1 finished on the live site: confirmation BCS-2026-25409')}
        {img('docs/report/assets/live-mobile-menu.jpg', 'Live site at 375 px with the mobile menu open')}
      </div>
      <h3>All 22 screens captured from the live URL</h3>{gallery('live', 'desk')}"""

    readme = read("README.md")
    handoff = """
      <h3>Handoff note</h3>
      <ul>
        <li><b>Done:</b> all 22 screens built and linked as in Figma; 7 journeys work; deployed at the live URL; tests and screenshots in the repo.</li>
        <li><b>Decisions for the team:</b> confirm the Nov 21 calendar fix (Figma marks it booked but S05/S08 book it); confirm hand-drawn icons are close enough.</li>
        <li><b>Not done / next:</b> screen-reader and real-phone testing; Safari/Firefox; a linter run; a real backend (accounts, bookings database, payments, email) if this goes beyond a prototype.</li>
        <li><b>To change the site:</b> edit the files, run <code>python tests/check_site.py</code> and the browser test, then push to <code>main</code>. GitHub Pages redeploys in about a minute.</li>
      </ul>"""

    body = f"""
    <section class="cover">
      <p style="color:#E27A30;font-weight:700;margin:0">SE 3290 · Team assignment</p>
      <h1>From Figma prototype to working website</h1>
      <p style="font-size:13pt;color:#5D6972;margin-top:0">Best Community Service — AI agent build, test and deployment report</p>
      <table class="cover-meta">
        <tr><td>Team</td><td>Cooper Hoy, Hrushi Bhatt, Marcus Yeung</td></tr>
        <tr><td>Agent</td><td>Claude Code (Claude Opus 5.5)</td></tr>
        <tr><td>Live site</td><td><a href="{LIVE}">{LIVE}</a></td></tr>
        <tr><td>Repository</td><td><a href="{REPO}">{REPO}</a></td></tr>
        <tr><td>Figma</td><td><a href="https://www.figma.com/design/cJoQRoYeopofRLN0cSLv3C">figma.com/design/cJoQRoYeopofRLN0cSLv3C</a></td></tr>
        <tr><td>Date</td><td>December 3, 2026</td></tr>
        <tr><td>Status</td><td>Functional prototype (not production): login, payments and emails are simulated</td></tr>
      </table>
      <div class="kpis">
        <div class="kpi"><b>22 / 22</b><span>Figma screens built</span></div>
        <div class="kpi"><b>53 / 53</b><span>prototype links working</span></div>
        <div class="kpi"><b>147 / 147</b><span>browser checks pass (local and live)</span></div>
        <div class="kpi"><b>7 / 7</b><span>user journeys pass</span></div>
      </div>
      <h3>Summary</h3>
      <p>We gave an AI agent our Figma prototype and our prototype report and had it follow the course guide's nine steps. It read the design,
      matched every screen to a requirement, planned the work, and built the site in plain HTML, CSS and JavaScript with no backend (fake demo data,
      mocked login and payment). It then tested its own work: 8 static checks, a 147-check browser test, side-by-side comparison with Figma, and
      keyboard and mobile checks. That found and fixed 11 problems: 10 visual differences and a broken skip link. It stopped for our approval before
      deploying; once we created the GitHub repo, it pushed the code, we turned on GitHub Pages, and it re-ran the full test on the live site (147/147 pass).</p>
      <figure>{'<img src="../screenshots/live/S00.png" alt="" style="max-height:330px;object-fit:cover;object-position:top;width:100%">'}<figcaption>The deployed home page (S00)</figcaption></figure>
    </section>
    {q}
    {how}
    {doc_section(1, "Intake", "docs/01-intake.md", "The agent read the guide, our report and the Figma file, and listed what was read, what was missing and what was unclear before doing anything else.")}
    {doc_section(2, "Read the Figma design", "docs/02-design-map.md", "The agent mapped every frame, shared component, design token, journey and gap in the Figma file. Nothing in Figma was changed.")}
    {doc_section(3, "Match requirements to screens", "docs/03-requirements-matrix.md", "Each screen was turned into a testable requirement with a WBS ID and marked real or mocked.")}
    {doc_section(4, "Plan the build", "docs/04-build-plan.md", "Work packages, milestones, stack choice, hosting options and the definition of done.")}
    {doc_section(5, "Build", "docs/05-build-log.md", "The agent built the site package by package and logged the files, requirements done and problems fixed.", build_extra)}
    {doc_section(6, "Test", "docs/06-test-report.md", "The agent ran automated, visual and manual checks; every listed check was actually run.", test_extra)}
    {doc_section(7, "Prepare to deploy (wait for approval)", "docs/07-deploy-checklist.md", "The agent prepared the deploy and stopped. We chose GitHub Pages and gave it the repo.")}
    {doc_section(8, "Deploy", "docs/08-deploy-report.md", "After approval: push, GitHub Pages, and the full test re-run on the live URL.", deploy_extra)}
    <section class="step"><h2><span class="stepno">Step 9</span> README and handoff</h2>
      <p class="intro">The agent wrote the README for the repo and a handoff note for the team.</p>
      <div class="agent-output"><div class="label">Agent output · <code>README.md</code></div>{md(re.sub(r"^# .*\n", "", readme, count=1))}</div>
      {handoff}</section>"""

    doc = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>BCS — AI agent prototype report</title>
    <style>{css}</style></head><body>{body}</body></html>"""
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(HTML_OUT, "w", encoding="utf-8") as f:
        f.write(doc)
    print("wrote", HTML_OUT)


def to_pdf():
    edge = (sorted(glob.glob(r"C:\Program Files (x86)\Microsoft\EdgeCore\*\msedge.exe")) or
            [r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"])[-1]
    if os.path.exists(PDF_OUT):
        os.remove(PDF_OUT)
    subprocess.run([edge, "--headless=new", "--disable-gpu", "--no-first-run", "--no-pdf-header-footer",
                    "--user-data-dir=" + tempfile.mkdtemp(prefix="bcs-pdf-"), "--virtual-time-budget=8000",
                    "--print-to-pdf=" + PDF_OUT, "file:///" + HTML_OUT.replace(os.sep, "/")],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    for _ in range(120):
        if os.path.exists(PDF_OUT) and os.path.getsize(PDF_OUT) > 0:
            time.sleep(2)
            break
        time.sleep(0.5)
    print("wrote", PDF_OUT, os.path.getsize(PDF_OUT) if os.path.exists(PDF_OUT) else "FAILED")


if __name__ == "__main__":
    build()
    to_pdf()
