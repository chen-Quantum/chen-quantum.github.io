"""Regression tests for the public CPU example, tables and packaged data."""
import csv
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile

import numpy as np

ROOT = Path(__file__).resolve().parent


class ReproductionTests(unittest.TestCase):
    def test_quick_without_stored_results(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            for source in ('benchmark.py', 'estimator.py', 'quantum.py'):
                shutil.copyfile(ROOT / source, path / source)
            output = subprocess.check_output(
                [sys.executable, 'benchmark.py', '--quick'], cwd=path, text=True)
            self.assertIn('Graph 106 | selected start 839 scores 74', output)
            self.assertIn('Measured 837 -> repaired 1861 scores 82 in 7 calls', output)
            self.assertIn('98.6985 expected calls per policy', output)
            self.assertIn('Repair 0.7215983 | matched clean 0.7384269', output)
            self.assertFalse((path / 'results.csv').exists())
            self.assertFalse((path / 'curves.json').exists())

    def test_published_statistics(self):
        with (ROOT / 'results.csv').open(newline='') as stream:
            rows = list(csv.DictReader(stream))
        expected = list(range(100, 180))
        self.assertEqual([int(row['seed']) for row in rows], expected)
        curves = json.loads((ROOT / 'curves.json').read_text())['curves']
        self.assertEqual([row['id'] for row in curves], expected)
        means = {key: np.mean([float(row[key]) for row in rows]) for key in rows[0]}
        for key, value in [('repair', .6195532), ('matched', .6328901),
                           ('pooled', .6296709), ('z_repair', .5508668),
                           ('z_matched', .5631704)]:
            self.assertAlmostEqual(means[key], value, delta=1e-6)
        for key, value in [('raw', .0387773), ('inverse', .0238493), ('gauge', .0220605)]:
            self.assertAlmostEqual(np.sqrt(means['mse_' + key]), value, delta=1e-6)

    def test_summary_rejects_unsorted_seeds(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            for source in ('benchmark.py', 'estimator.py', 'quantum.py'):
                shutil.copyfile(ROOT / source, path / source)
            lines = (ROOT / 'results.csv').read_text().splitlines(keepends=True)
            lines[1], lines[2] = lines[2], lines[1]
            (path / 'results.csv').write_text(''.join(lines))
            result = subprocess.run([sys.executable, 'benchmark.py', '--summary'],
                                    cwd=path, capture_output=True, text=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('ordered from 100 to 179', result.stderr)

    def test_summary_paired_intervals(self):
        output = subprocess.check_output([sys.executable, 'benchmark.py', '--summary'],
                                         cwd=ROOT, text=True)
        for key, target in [('repair-matched', [-.0133369, -.0141328, -.0125055]),
                            ('repair-pooled', [-.0101177, -.0496608, .0284556])]:
            line, = [line for line in output.splitlines() if line.startswith(key)]
            values = np.fromstring(line.split('[')[-1].strip(']'), sep=' ')
            np.testing.assert_allclose(values, target, atol=1e-6, rtol=0)

    def test_source_archive_if_present(self):
        # A downloaded ZIP is self-contained and does not include a nested ZIP.
        archive = ROOT / 'Second_Cut_Code.zip'
        if not archive.exists():
            return
        with zipfile.ZipFile(archive) as files:
            sources = [*ROOT.glob('*.py'), ROOT / 'README.md', ROOT / 'requirements.txt']
            for source in sources:
                self.assertEqual(files.read(source.name).decode('utf-8').splitlines(),
                                 source.read_text(encoding='utf-8').splitlines(), source.name)


if __name__ == '__main__':
    unittest.main()
