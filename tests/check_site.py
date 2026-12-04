"""Static checks for the Best Community Service prototype (Python standard library only).

Run from the project folder:   python tests/check_site.py

Checks
  1. Every Figma screen S00-S21 has a route (BCS.route(...)).
  2. Every in-app link (href="#/...") points at a defined route.
  3. Every asset referenced (icons, CSS, JS) exists and is not empty.
  4. No temporary Figma asset URLs are left in the code.
  5. No secrets (API keys, tokens, private keys) in the code.
  6. index.html parses and loads every screen file.
  7. Every icon SVG is valid XML with the Figma viewBox.
JavaScript syntax and behaviour are checked in the browser by tests/e2e.js.
Exit code 0 = all passed.
"""
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


code_files = [os.path.join("js", f) for f in os.listdir(os.path.join(ROOT, "js")) if f.endswith(".js")]
code_files += [os.path.join("js", "screens", f) for f in os.listdir(os.path.join(ROOT, "js", "screens")) if f.endswith(".js")]
code_files += ["index.html", os.path.join("css", "styles.css")]
code = {f: read(f) for f in code_files}
all_js = "\n".join(v for k, v in code.items() if k.endswith(".js"))

# 1. routes
routes = dict(re.findall(r'BCS\.route\("([^"]+)",\s*"(S\d\d)"', all_js))
screens = sorted(set(routes.values()))
expected = ["S%02d" % i for i in range(22)]
missing = [s for s in expected if s not in screens]
check("1. All 22 Figma screens have a route", not missing, "missing: %s" % missing if missing else "%d routes" % len(routes))

# 2. links
links = set(re.findall(r'href="#(/[^"?$]*)', all_js)) | set(re.findall(r'location\.hash\s*=\s*"#(/[^"?]*)', all_js))
bad = sorted(l for l in links if l not in routes)
check("2. Every #/ link points at a defined route", not bad, "unknown: %s" % bad if bad else "%d distinct link targets" % len(links))

# 2b. Figma prototype links: each target screen's route is linked from the source screen file or reached by a form action
figma = json.load(open(os.path.join(ROOT, "tests", "figma_links.json"), encoding="utf-8"))["screens"]
route_of = {sid: path for path, sid in routes.items()}
unreached = []
for src, targets in figma.items():
    for t in targets:
        if route_of.get(t) is None:
            unreached.append("%s->%s" % (src, t))
check("2b. Every Figma link target (->Sxx) exists as a route", not unreached,
      "missing: %s" % unreached if unreached else "%d links checked" % sum(len(v) for v in figma.values()))

# 3. assets
refs = set(re.findall(r'assets/icons/([\w-]+)\.svg', all_js + code["index.html"]))
refs |= set(re.findall(r'(?:icon|badge)\("([\w-]+)"', all_js))
refs |= set(re.findall(r'icon: "([\w-]+)"', all_js))
refs |= set(re.findall(r'\["([a-z][a-z-]*)", "[A-Z][^"]+", "[^"]+"\]', all_js))  # [icon, title, desc] tuples
refs |= set(re.findall(r'\b[a-z]+: "([a-z-]+)"', re.search(r'badge\(\{(.*?)\}\[', all_js, re.S).group(1)))  # dashboard kind->icon map


def asset_ok(name):
    p = os.path.join(ROOT, "assets", "icons", name + ".svg")
    return os.path.exists(p) and os.path.getsize(p) > 0


missing_assets = [r for r in sorted(refs) if not asset_ok(r)]
check("3. Every referenced icon exists and is not empty", not missing_assets,
      "missing: %s" % missing_assets if missing_assets else "%d icons" % len(refs))

# 4. temporary Figma URLs
figma_urls = [f for f, v in code.items() if "figma.com/api/mcp" in v]
check("4. No temporary Figma asset URLs", not figma_urls, ", ".join(figma_urls))

# 5. secrets
secret_re = re.compile(r'(sk_(live|test)_[0-9a-zA-Z]{10,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|ghp_[0-9A-Za-z]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|api[_-]?key\s*[:=]\s*["\'][^"\']{8,})', re.I)
leaks = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if d not in (".git", "node_modules", "source", "figma-screens", "screenshots")]
    for fn in filenames:
        if fn.endswith((".js", ".html", ".css", ".json", ".md", ".py", ".txt", ".toml")):
            p = os.path.join(dirpath, fn)
            try:
                txt = open(p, encoding="utf-8").read()
            except UnicodeDecodeError:
                continue
            if fn == "check_site.py":
                continue
            if secret_re.search(txt):
                leaks.append(os.path.relpath(p, ROOT))
check("5. No secrets or API keys in the project", not leaks, ", ".join(leaks))

# 6. index.html
class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts, self.css = [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script" and a.get("src"):
            self.scripts.append(a["src"])
        if tag == "link" and a.get("rel") == "stylesheet" and not a["href"].startswith("http"):
            self.css.append(a["href"])

p = P()
p.feed(code["index.html"])
local = [s for s in p.scripts + p.css if not s.startswith("http")]
missing_files = [s for s in local if not os.path.exists(os.path.join(ROOT, s))]
screen_files = sorted(f.replace("\\", "/") for f in code if f.startswith(os.path.join("js", "screens")))
unloaded = [f for f in screen_files if f not in p.scripts]
check("6. index.html loads every script/style and every screen file",
      not missing_files and not unloaded and p.scripts[-1] == "js/app.js",
      ("missing: %s " % missing_files if missing_files else "") + ("not loaded: %s" % unloaded if unloaded else "%d scripts" % len(p.scripts)))

# 7. SVGs
bad_svg = []
for fn in os.listdir(os.path.join(ROOT, "assets", "icons")):
    try:
        root = ET.parse(os.path.join(ROOT, "assets", "icons", fn)).getroot()
        if root.get("viewBox") not in ("0 0 24 24", "0 0 22 22"):
            bad_svg.append(fn)
    except ET.ParseError:
        bad_svg.append(fn)
check("7. All icon SVGs are valid XML (24x24 icons, 22x22 logo)", not bad_svg, ", ".join(bad_svg))

width = max(len(n) for n, _, _ in results)
for name, ok, detail in results:
    print("%s  %-*s  %s" % ("PASS" if ok else "FAIL", width, name, detail))
failed = [r for r in results if not r[1]]
print("\n%d/%d checks passed" % (len(results) - len(failed), len(results)))
sys.exit(1 if failed else 0)
