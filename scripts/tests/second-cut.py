"""Check the public scheduling puzzle on a narrow mobile screen."""
from pathlib import Path
import os
import unittest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2] / "public"


class PreviewTest(unittest.TestCase):
    def test_roster(self):
        url = "http://localhost/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            page = browser.new_page(viewport={"width": 360, "height": 820})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))

            def respond(route):
                if route.request.url == url:
                    route.fulfill(content_type="text/html", body=(
                        '<meta name="viewport" content="width=device-width, initial-scale=1">'
                        '<div id="lab"></div><script type="module">'
                        'import {labs} from "/second-cut.js";'
                        'labs["second-cut"](document.getElementById("lab"));</script>'))
                elif route.request.url == url + "second-cut.js":
                    route.fulfill(path=ROOT / "studies/labs/second-cut.js",
                                  content_type="text/javascript")
                else:
                    route.abort()

            page.route("**/*", respond)
            page.goto(url)
            lab = page.locator("#lab")
            lab.locator("button").first.wait_for(timeout=5000)

            def shifts():
                self.assertCountEqual(lab.locator(".pv-job").all_text_contents(), "ABCDEF")
                return [set(tile.locator(".pv-job").all_text_contents())
                        for tile in lab.locator(".pv-tile").all()]

            initial = lab.inner_text()
            scans = set()
            for round_id in range(4):
                scan = shifts()
                self.assertEqual(sorted(map(len, scan)), [2, 4])
                scans.add(frozenset(scan[0]))
                larger = max(scan, key=len)
                buttons = lab.locator("[role=group] button")
                self.assertCountEqual(buttons.evaluate_all("bs => bs.map(b => b.dataset.pick)"),
                                      larger)
                recovered = 0
                original = None
                for job in sorted(larger):
                    with self.subTest(roster=round_id, job=job):
                        lab.locator(f"button[data-pick='{job}']").click()
                        # Each choice starts from the scan, even after a previous move.
                        moved = shifts()
                        self.assertEqual(moved, [team ^ {job} for team in scan])
                        self.assertEqual(lab.locator(".pv-move").all_text_contents(), [job])
                        self.assertEqual(lab.locator("[aria-pressed=true]").all_text_contents(),
                                         ["Job " + job])
                        originals = lab.locator(".pv-tile > span:last-child").all_text_contents()
                        teams = [set(label.split(" · ")[1].split()) for label in originals]
                        if original is None:
                            original = teams
                        self.assertEqual(teams, original)
                        correct = moved == teams
                        recovered += correct
                        note = lab.get_by_role("status").inner_text()
                        self.assertIn("returned job" if correct else "scanner misread", note)
                self.assertEqual(recovered, 1)
                lab.locator("button[data-pick=reset]").click()
                self.assertEqual(shifts(), scan)
                self.assertEqual(lab.locator(".pv-move").count(), 0)
                lab.locator("button[data-pick=new]").click()
            self.assertEqual(len(scans), 4)
            self.assertEqual(lab.inner_text(), initial)
            self.assertEqual(page.locator("a[download]").count(), 0)
            self.assertFalse(errors)
            browser.close()


if __name__ == "__main__":
    unittest.main()
