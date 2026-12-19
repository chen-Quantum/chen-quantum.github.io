"""Regression tests for the public CPU example, tables and graph-level outcomes."""
import csv
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import numpy as np
import benchmark

ROOT = Path(__file__).resolve().parent


class FullRunTests(unittest.TestCase):
    """Use frozen instances for fast CLI tests. CI also recomputes every instance."""
    def setUp(self):
        self.root = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        self.enterContext(patch.object(benchmark, 'ROOT', self.root))
        self.enterContext(redirect_stdout(StringIO()))
        self.enterContext(redirect_stderr(StringIO()))
        self.enterContext(patch.object(benchmark, 'report'))
        self.csv = self.root / 'results.csv'
        self.json = self.root / 'curves.json'
        for target in (self.csv, self.json):
            shutil.copyfile(ROOT / target.name, target)
        with self.csv.open(newline='') as stream:
            self.rows = [{k: int(v) if k in ('seed', 'edges', 'optimum', 'optima') else float(v)
                          for k, v in row.items()} for row in csv.DictReader(stream)]
        self.curves = json.loads(self.json.read_text())['curves']
        self.simulate = self.enterContext(patch.object(
            benchmark, 'instance', side_effect=lambda seed: (self.rows[seed-100], self.curves[seed-100])))

    def test_full_run_keeps_references(self):
        self.csv.write_text('local csv')
        self.json.write_text('local json')
        benchmark.main([])
        self.assertEqual(self.csv.read_text(), 'local csv')
        self.assertEqual(self.json.read_text(), 'local json')
        for path in (self.csv, self.json):
            self.assertEqual((self.root / 'run' / path.name).read_text(), (ROOT / path.name).read_text())

    def test_reject_unsafe_destinations_before_starting(self):
        out = self.root / 'other'
        out.mkdir()
        (out / 'curves.json').hardlink_to(self.csv)
        for path in (self.root, out):
            with self.assertRaises(SystemExit) as error:
                benchmark.main(['--out', str(path)])
            self.assertEqual(error.exception.code, 2)
        self.simulate.assert_not_called()
        self.assertFalse((out / 'results.csv').exists())

    def test_check_catches_offsetting_errors_without_writing(self):
        benchmark.main(['--check'])
        self.rows[0]['post'] += .001
        self.rows[1]['post'] -= .001
        with self.assertRaisesRegex(ValueError, 'results.csv seed 100 post'):
            benchmark.main(['--check'])
        self.assertFalse((self.root / 'run').exists())
        for path in (self.csv, self.json):
            self.assertEqual(path.read_bytes(), (ROOT / path.name).read_bytes())

    def test_check_catches_one_changed_coefficient(self):
        self.curves[0]['q'][6] += .0001
        with self.assertRaisesRegex(ValueError, r'curves.json seed 100 q\[6\]'):
            benchmark.main(['--check'])

    def test_check_rejects_nonfinite_values_and_missing_points(self):
        self.rows[1]['matched'] = float('nan')
        with self.assertRaisesRegex(ValueError, 'seed 101 matched'):
            benchmark.main(['--check'])
        self.curves[0]['post'].pop()
        with self.assertRaisesRegex(ValueError, 'seven post'):
            benchmark.main(['--check'])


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

    def test_paired_direction_on_every_graph(self):
        with (ROOT / 'results.csv').open(newline='') as stream:
            rows = list(csv.DictReader(stream))
        self.assertEqual(len(rows), 80)
        for row in rows:
            with self.subTest(seed=row['seed']):
                self.assertLess(float(row['repair']), float(row['matched']))


if __name__ == '__main__':
    unittest.main()
