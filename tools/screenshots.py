"""Capture full-size screenshots of every screen with headless Microsoft Edge.

Usage (with the site running on http://localhost:8000):
    python tools/screenshots.py [out_dir] [width] [base_url]
Defaults: docs/screenshots/desktop, 1280, http://127.0.0.1:8000

Each screen is captured at the height of its Figma frame so it can be compared
side by side with docs/figma-screens/Sxx.png.
"""
import glob
import os
import subprocess
import sys
import tempfile
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# screen id -> (route, Figma frame height at 1280 px)
SCREENS = {
    "S00": ("#/", 1951), "S01": ("#/services", 1594), "S02": ("#/login", 934), "S03": ("#/register", 979),
    "S04": ("#/event-spaces", 1510), "S05": ("#/book-space", 1106), "S06": ("#/equipment", 1346),
    "S07": ("#/catering", 1374), "S08": ("#/event-package", 1010), "S09": ("#/classes", 1192),
    "S10": ("#/class-registration?class=painting-for-all", 1144), "S11": ("#/home-care", 1217),
    "S12": ("#/home-care/request", 1415), "S13": ("#/rides", 1212), "S14": ("#/rides/request", 1218),
    "S15": ("#/volunteer", 1263), "S16": ("#/volunteer/apply", 1429), "S17": ("#/donate", 1187),
    "S18": ("#/checkout?demo=1", 1120), "S19": ("#/confirmation?demo=1", 1008), "S20": ("#/dashboard", 981),
    "S21": ("#/about", 1254),
}


def find_edge():
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ] + sorted(glob.glob(r"C:\Program Files (x86)\Microsoft\EdgeCore\*\msedge.exe"), reverse=True)
    for c in candidates:
        if os.path.exists(c):
            return c
    sys.exit("Microsoft Edge not found")


def main():
    # Edge resolves a relative --screenshot path against its own folder, so always pass an absolute one
    out = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "docs", "screenshots", "desktop"))
    width = int(sys.argv[2]) if len(sys.argv) > 2 else 1280
    base = sys.argv[3] if len(sys.argv) > 3 else "http://127.0.0.1:8000"
    os.makedirs(out, exist_ok=True)
    edge = find_edge()
    for sid, (route, height) in SCREENS.items():
        h = height if width >= 1000 else 2400
        path = os.path.join(out, sid + ".png")
        if os.path.exists(path):
            os.remove(path)
        # A fresh profile per screen: a shared one can stay locked by a lingering Edge process and hang the run
        profile = tempfile.mkdtemp(prefix="bcs-edge-")
        try:
            subprocess.run([edge, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
                            "--user-data-dir=" + profile, f"--window-size={width},{h}", "--virtual-time-budget=4000",
                            "--screenshot=" + path, base + "/" + route],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
        except subprocess.TimeoutExpired:
            print(sid, "timed out")
        # Edge hands the work to a child process and returns early; wait for the file
        for _ in range(60):
            if os.path.exists(path) and os.path.getsize(path) > 0:
                break
            time.sleep(0.5)
        time.sleep(0.5)
        print(sid, "ok" if os.path.exists(path) else "FAILED", path)


if __name__ == "__main__":
    main()
