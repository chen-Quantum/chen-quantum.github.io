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
    def check_plot(self, page, rows):
        """Read the axes and match each series to its legend, independent of draw order."""
        plot = page.locator("#plot").evaluate("""svg => {
            const all = selector => Array.from(svg.querySelectorAll(selector));
            const visible = node => node.checkVisibility({opacityProperty:true, visibilityProperty:true});
            const grid = all("g path").map(p => p.getBBox().y);
            const ticks = all("g text");
            const x = ticks.filter(t => t.getAttribute("text-anchor") === "middle");
            const y = ticks.filter(t => t.getAttribute("text-anchor") === "end");
            const lines = all("path[stroke-width]").filter(p =>
                visible(p) && parseFloat(getComputedStyle(p).strokeWidth) > 0);
            const dots = all("circle").filter(c => visible(c) && c.r.baseVal.value > 0);
            return {
                visible: visible(svg) && svg.clientWidth > 0 && svg.clientHeight > 0,
                x: x.map(t => [t.textContent, t.x.baseVal[0].value]),
                top: Math.min(...grid), bottom: Math.max(...grid),
                limit: Math.max(...y.map(t => parseFloat(t.textContent))) / 100,
                lines: lines.map(p => [getComputedStyle(p).stroke, p.getAttribute("d")]),
                dots: dots.map(c => [getComputedStyle(c).fill, c.cx.baseVal.value, c.cy.baseVal.value]),
                legend: Array.from(document.querySelectorAll("#legend i"), i =>
                    [i.nextSibling.textContent.trim(), getComputedStyle(i).borderTopColor])
            };
        }""")
        self.assertTrue(plot["visible"])
        self.assertEqual(len(plot["lines"]), 4)
        self.assertEqual(len(plot["dots"]), 4)
        colors = dict(plot["legend"])
        self.assertEqual(set(colors), set(COLUMNS))
        self.assertEqual(len(set(colors.values())), 4)
        lines = dict(plot["lines"])
        dots = {color: (x, y) for color, x, y in plot["dots"]}
        self.assertEqual(set(lines), set(colors.values()))
        self.assertEqual(set(dots), set(lines))
        ticks = dict(plot["x"])
        left, right = ticks["0%"], ticks["25%"]
        bottom, top = plot["bottom"], plot["top"]
        self.assertGreater(right, left)
        self.assertGreater(bottom, top)
        self.assertGreater(plot["limit"], 0)
        for label, column in COLUMNS.items():
            color = colors[label]
            # The renderer rounds each M/L vertex to two decimal places.
            points = re.findall(r"[ML]([\d.]+) ([\d.]+)", lines[color])
            self.assertEqual(len(points), 101, label)
            for i, (x, y) in enumerate(points):
                self.assertAlmostEqual(float(x), left + (right - left) * i / 100, delta=0.01)
                self.assertTrue(top - 0.01 <= float(y) <= bottom + 0.01, label)

            def height(key):
                probability = mean(float(row[key]) for row in rows)
                return bottom - (bottom - top) * probability / plot["limit"]

            # At zero flips all strategies reduce to clean sampling. At 5% use the CSV.
            self.assertAlmostEqual(float(points[0][1]), height("clean"), delta=0.01, msg=label)
            expected = height(column)
            self.assertAlmostEqual(float(points[20][1]), expected, delta=0.01, msg=label)
            self.assertAlmostEqual(dots[color][0], ticks["5%"], delta=0.001, msg=label)
            self.assertAlmostEqual(dots[color][1], expected, delta=0.001, msg=label)

    def test_published_results(self):
        with (ROOT / "results.csv").open(newline="", encoding="utf-8") as stream:
            rows = list(csv.DictReader(stream))
        self.assertEqual([int(row["seed"]) for row in rows], list(range(100, 180)))
        # benchmark.py uses the sparse distribution for even seeds.
        groups = {"all": rows, "sparse": rows[::2], "dense": rows[1::2]}
        groups.update({row["seed"]: [row] for row in rows})

        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            page = browser.new_page(viewport={"width": 390, "height": 900})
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
            for width in (390, 1440):
                if width != page.viewport_size["width"]:
                    page.set_viewport_size({"width": width, "height": 900})
                for key, group in groups.items():
                    with self.subTest(width=width, sample=key):
                        if page.input_value("#sample") != key:
                            page.select_option("#sample", key)
                        expected = [f"{label}{mean(float(row[col]) for row in group):.2%}"
                                    for label, col in COLUMNS.items()]
                        self.assertCountEqual(legend(), expected)
                        self.check_plot(page, group)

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
