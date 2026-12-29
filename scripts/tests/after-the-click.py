"""Check the interactive study against the pinned detector sweep without network access."""
import csv
import os
from pathlib import Path
import unittest

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2] / "public"
URL = "http://localhost/"


def respond(route):
    if route.request.url == URL:
        route.fulfill(content_type="text/html", body="""
            <div id="lab"></div>
            <script type="module">
              import {labs, cuts} from "/after-the-click.js";
              labs["after-the-click"](document.getElementById("lab"));
              window.studyRows = cuts;
            </script>""")
    elif route.request.url == URL + "after-the-click.js":
        # Expose full precision only in this test. The page rounds percentages.
        source = (ROOT / "studies/labs/after-the-click.js").read_text(encoding="utf-8")
        route.fulfill(content_type="text/javascript", body=source + "\nexport {cuts};")
    else:
        route.abort()


class DetectorStudy(unittest.TestCase):
    def test_sweep(self):
        with (ROOT / "after-the-click/default_sweep.csv").open(newline="") as stream:
            rows = [[float(row[k]) for k in ("kappa_tau", "physical_z", "steane_failure")]
                    for row in csv.DictReader(stream)]
        self.assertEqual(len(rows), 201)
        spin = min(rows, key=lambda row: row[1])
        flagged = min(rows, key=lambda row: row[2])

        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            page = browser.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.route("**/*", respond)
            page.goto(URL)
            actual = page.evaluate("window.studyRows")
            self.assertEqual(len(actual), len(rows))
            for expected, displayed in zip(rows, actual, strict=True):
                with self.subTest(cut=expected[0]):
                    self.assertEqual(displayed, expected)

            slider = page.get_by_role("slider")

            def check(row):
                cut = f"{row[0]:.1f}"
                self.assertEqual(page.locator("output").inner_text(), cut)
                self.assertEqual(slider.get_attribute("aria-valuetext"), cut)
                self.assertEqual(page.locator(".pe-values strong").all_text_contents(),
                                 [f"{row[1]:.3%}", f"{row[2]:.3%}"])

            check(flagged)
            slider.press("Home")
            check(rows[0])
            slider.press("End")
            check(rows[-1])
            page.get_by_role("button", name="Spin minimum").click()
            check(spin)
            page.get_by_role("button", name="Labels hidden").click()
            # Hiding labels changes the logical risk but preserves the physical setting.
            check([spin[0], spin[1], 0.02546])
            page.get_by_role("button", name="Flagged minimum").click()
            check([flagged[0], flagged[1], 0.02885])
            page.get_by_role("button", name="Labels visible").click()
            check(flagged)
            self.assertFalse(errors)
            browser.close()


if __name__ == "__main__":
    unittest.main()
