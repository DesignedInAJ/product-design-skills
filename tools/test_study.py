#!/usr/bin/env python3
"""Click through the demo study: every direction x fidelity x device (18 runs).

Checks each path reaches the final screen, a malformed link shows an error,
Back and Start again work, and the page logs no errors. Exits 1 on any problem.

Needs Playwright for Python and a Chromium-based browser:
  pip install playwright && python3 -m playwright install chromium
  python3 tools/test_study.py                       # uses Playwright's Chromium
  CHROME=/usr/bin/google-chrome python3 tools/test_study.py
  python3 tools/test_study.py --shots /tmp/shots    # also saves start and final screens
"""
import argparse
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STUDY = ROOT / "plugins/sketch-to-prototype/skills/sketch-to-prototype/assets/study.html"
GOOD_URL = "https://tickets.example.com/e/riverside-book-club"
VIEWS = {"mobile": (1280, 1000), "desktop": (1600, 1000)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("page", nargs="?", type=Path, default=STUDY)
    ap.add_argument("--shots", type=Path, help="folder for screenshots of each run's start and final screen")
    args = ap.parse_args()
    url = args.page.resolve().as_uri()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    problems, runs = [], 0

    with sync_playwright() as pw:
        exe = os.environ.get("CHROME")
        browser = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
        for view, (w, h) in VIEWS.items():
            ctx = browser.new_context(viewport={"width": w, "height": h})
            for mode in ("narrative", "wireframe", "full"):
                for d in ("source", "conversation", "sample"):
                    where = f"{view}/{mode}/{d}"
                    p = ctx.new_page()
                    errors = []
                    p.on("pageerror", lambda e: errors.append(str(e)))
                    p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
                    p.goto(f"{url}#direction={d}&mode={mode}&view={view}")

                    def screen():
                        return p.locator("main[data-screen]").get_attribute("data-screen")

                    def click(ink):
                        p.locator(f'main [data-ink="{ink}"]').first.click()

                    def expect(want, step):
                        got = screen()
                        if got != want:
                            problems.append(f"{where} {step}: expected {want}, got {got}")

                    expect("source", "start")
                    if args.shots:
                        p.screenshot(path=str(args.shots / f"{view}-{mode}-{d}-start.png"))
                    if d == "source":
                        click("connect"); expect("access", "connect")
                        click("allow"); expect("preview", "allow")
                        click("back"); expect("access", "back")
                        click("back"); click("paste"); expect("link", "paste")
                    elif d == "sample":
                        click("paste"); expect("link", "paste")
                    p.locator('main [data-ink="url"]').fill("riverside")
                    click("preview")
                    if not p.locator("main [role=alert]").count():
                        problems.append(f"{where}: no error shown for a malformed link")
                    p.locator('main [data-ink="url"]').fill(GOOD_URL)
                    click("preview"); expect("preview", "link preview")
                    if args.shots:
                        p.screenshot(path=str(args.shots / f"{view}-{mode}-{d}-final.png"))
                    click("reset"); expect("source", "start again")
                    if errors:
                        problems.append(f"{where}: page errors {errors[:3]}")
                    runs += 1
                    p.close()
            ctx.close()
        browser.close()

    print(f"{runs} runs, {len(problems)} problem(s)")
    for x in problems:
        print(" -", x)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
