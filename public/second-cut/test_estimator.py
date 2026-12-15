"""Exact small-system checks. Run python -m unittest test_estimator."""

import unittest
from itertools import combinations

import numpy as np

from estimator import estimators


def expected(values, rates):
    """Apply the binary symmetric channel one bit at a time to a statistic."""
    out = values.copy()
    index = np.arange(out.size)
    for i, rate in enumerate(rates):
        out = (1 - rate) * out + rate * out[index ^ (1 << i)]
    return out


class CheckEstimator(unittest.TestCase):
    n = 12
    edges = [(0, 2, 7), (10, 1, 5), (1, 10, 2), (7, 11, 4), (3, 2, 9)]

    def setUp(self):
        self.balanced = np.array(
            [s.bit_count() == self.n // 2 for s in range(1 << self.n)]
        )
        self.cut = np.array([
            sum(w for i, j, w in self.edges if (s >> i & 1) != (s >> j & 1))
            for s in range(1 << self.n)
        ])

    def test_exact_means_for_every_input(self):
        rates = np.linspace(0.0, 0.22, self.n)
        raw, inverse, projected = estimators(self.n, self.edges, rates)
        np.testing.assert_array_equal(raw, self.cut)
        np.testing.assert_allclose(expected(inverse, rates), self.cut, atol=1e-12)
        corrected = expected(projected, rates)
        np.testing.assert_allclose(
            corrected[self.balanced], self.cut[self.balanced], atol=1e-12
        )
        # An unbalanced source can make the projected statistic biased.
        self.assertGreater(abs(corrected[0] - self.cut[0]), 1)

    def test_constant_cut_is_constant_even_after_readout(self):
        edges = [(i, j, 1) for i, j in combinations(range(self.n), 2)]
        _, inverse, projected = estimators(self.n, edges, 0.12)
        self.assertGreater(np.ptp(inverse), 0)
        np.testing.assert_array_equal(projected, self.n**2 // 4)

    def test_no_universal_variance_reduction(self):
        # On this balanced input the two edges are both uncut. The estimator
        # means still agree but the projection increases readout variance.
        edges = [(0, 1, 1), (2, 3, 1)]
        rates = np.full(4, 0.05)
        s = 0b0011
        raw, inverse, projected = estimators(4, edges, rates)
        self.assertEqual(raw[s], 0)
        for stat in (inverse, projected):
            self.assertAlmostEqual(expected(stat, rates)[s], 0)
        self.assertGreater(expected(projected**2, rates)[s],
                           expected(inverse**2, rates)[s])

    def test_uniform_balanced_variance_formula(self):
        n, rate = self.n, 0.06
        rates = np.full(n, rate)
        raw, inverse, projected = estimators(n, self.edges, rate)
        pairs = list(combinations(range(n), 2))
        incidence = np.array([[float(i in e) for e in pairs] for i in range(n)])
        weights = np.zeros(len(pairs))
        for i, j, w in self.edges:
            weights[pairs.index(tuple(sorted((i, j))))] += w
        lam = np.linalg.solve(incidence @ incidence.T, incidence @ weights)
        residual = weights - incidence.T @ lam
        t = (1 - 2 * rate)**-2 - 1
        for stat, u in [(inverse, weights), (projected, residual)]:
            measured = (expected(stat**2, rates) - raw**2)[self.balanced].mean()
            row_sums = incidence @ u
            predicted = ((2*t*n/(n-1) + t*t) * (u @ u)
                         - t/(n-1) * (row_sums @ row_sums)) / 4
            self.assertAlmostEqual(measured, predicted, places=10)

    def test_zero_noise_and_invalid_calibration(self):
        raw, inverse, projected = estimators(self.n, self.edges, 0)
        np.testing.assert_array_equal(raw, inverse)
        np.testing.assert_allclose(projected[self.balanced],
                                   raw[self.balanced], atol=1e-12)
        for bad in [0.5, -0.01, np.nan, [0.1, 0.2]]:
            with self.assertRaises(ValueError):
                estimators(self.n, self.edges, bad)


if __name__ == "__main__":
    unittest.main()
