"""Compare the Second Cut explorer with the published CPU results.

Install playwright and run python -m playwright install --only-shell chromium
or set CHROMIUM_PATH to a local executable. Run python scripts/tests/second-cut.py.
"""
import csv
import os
from pathlib import Path
import re
from statistics import mean
import unittest

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2] / "public" / "second-cut"
URL = "http://localhost/second-cut/"
COLUMNS = {"Repair": "repair", "Matched clean": "matched", "Clean": "clean", "Keep only": "post"}


def serve(route):
    # Load the local experiment without starting a server or contacting the live site.
    url = route.request.url
    name = url.removeprefix(URL) or "index.html"
    if url.startswith(URL) and name in {"index.html", "style.css", "lab.js", "curves.json", "network.svg"}:
        route.fulfill(path=ROOT / name)
    else:
        route.abort()


class ExplorerTest(unittest.TestCase):
    def test_published_results(self):
        with (ROOT / "results.csv").open(newline="", encoding="utf-8") as stream:
            rows = list(csv.DictReader(stream))
        self.assertEqual([int(row["seed"]) for row in rows], list(range(100, 180)))
        # benchmark.py uses the sparse distribution for even seeds.
        groups = {"all": rows, "sparse": rows[::2], "dense": rows[1::2]}
        groups.update({row["seed"]: [row] for row in rows})

        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            page = browser.new_page()
            page.route("**/*", serve)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(URL)
            page.wait_for_selector("#explorer", timeout=10000)
            options = page.locator("#sample option").evaluate_all("opts => opts.map(o => o.value)")
            self.assertCountEqual(options, groups.keys())

            def settings():
                return [page.input_value("#" + key) for key in ("sample", "rate", "shots")]

            def legend():
                return page.locator("#legend > div").all_text_contents()

            def calls():
                return [float(n) for n in re.findall(r"\d+(?:\.\d+)?", page.inner_text("#bill"))]

            self.assertEqual(settings(), ["all", "5", "32"])
            self.assertEqual(calls(), [98.70, 32, 19.05])
            initial = legend()
            for key, group in groups.items():
                with self.subTest(sample=key):
                    if key != "all":  # Check the initial render before touching the controls.
                        page.select_option("#sample", key)
                    expected = [f"{label}{mean(float(row[col]) for row in group):.2%}"
                                for label, col in COLUMNS.items()]
                    self.assertCountEqual(legend(), expected)

            # With no flips every policy keeps the clean assignment at one call per shot.
            page.select_option("#sample", "106")
            page.select_option("#shots", "8")
            page.fill("#rate", "0")
            self.assertEqual(calls(), [8, 8, 8])
            clean = float(groups["106"][0]["clean"])
            # The CSV gives success in 32 independent shots. Rescale the miss probability.
            success = 1 - (1 - clean) ** (8 / 32)
            self.assertCountEqual(legend(), [f"{label}{success:.2%}" for label in COLUMNS])
            page.click("#default")
            self.assertEqual(settings(), ["all", "5", "32"])
            self.assertEqual(legend(), initial)
            self.assertEqual(errors, [])
            browser.close()


if __name__ == "__main__":
    unittest.main()
