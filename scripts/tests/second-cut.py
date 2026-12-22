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
                        'import {labs} from "/preview.js";'
                        'labs["second-cut"](document.getElementById("lab"));</script>'))
                elif route.request.url == url + "preview.js":
                    route.fulfill(path=ROOT / "studies/labs/preview.js",
                                  content_type="text/javascript")
                else:
                    route.abort()

            page.route("**/*", respond)
            page.goto(url)
            lab = page.locator("#lab")
            lab.locator("button").first.wait_for(timeout=5000)
            initial = lab.inner_text()
            lab.locator("button[data-pick=new]").click()
            self.assertNotEqual(initial, lab.inner_text())
            self.assertEqual(page.locator("a[download]").count(), 0)
            self.assertFalse(errors)
            browser.close()


if __name__ == "__main__":
    unittest.main()
