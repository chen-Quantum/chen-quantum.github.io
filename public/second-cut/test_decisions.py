import unittest
import numpy as np
from benchmark import (N, M, WEIGHT, STATES, BITS, LEGAL, graph, estimators,
                       masks, repair, channels, binomial, pooled, greedy)


class DecisionTests(unittest.TestCase):
    def test_repair_oracle(self):
        for seed in (100, 101, 103):
            c = estimators(N,graph(seed),0)[0]
            top = max(c[LEGAL])
            _, ok = masks(c)
            for x in range(1<<N):
                z, calls = repair(x,c)
                self.assertEqual(calls, {0:1, 1:7}.get(abs(x.bit_count()-M),0))
                if z is not None:
                    self.assertEqual(z.bit_count(),M)
                    self.assertLessEqual((z^x).bit_count(),1)
                self.assertEqual(ok[x], z is not None and c[z]==top)

    def test_channels_and_symmetry(self):
        p = np.random.default_rng(11).random(len(STATES))
        p /= p.sum()
        a = channels(p)
        for r in (0,.012,.1,.3,.5,1):
            y = p.copy()
            for bit in BITS:
                y = (1-r)*y + r*y[STATES^bit]
            np.testing.assert_allclose(binomial(r)@a, y, atol=1e-12, rtol=0)
        c = estimators(N,graph(102),0)[0]
        for ok in masks(c):
            np.testing.assert_allclose(a@ok, a[::-1]@ok, atol=1e-11)

    def test_star_and_budget(self):
        c = estimators(N,graph(100),0)[0]
        p = (WEIGHT==M)/len(LEGAL)
        kept, ok = masks(c)
        q = channels(p)@ok
        self.assertAlmostEqual(q[1],7*q[0])  # unique up to complement
        for r in (0,.01,.15,.5):
            y = binomial(r)@channels(p)
            one,seven = y[LEGAL].sum(),y[abs(WEIGHT-M)==1].sum()
            self.assertAlmostEqual(y@ok,one*q[0]+seven*q[1])
        for x in LEGAL:
            vals = [c[repair(int(x^b),c)[0]] for b in BITS]
            self.assertGreaterEqual(min(vals),c[x])

    def test_pooled(self):
        c = estimators(N,graph(104),0)[0]
        w = greedy(c,14)
        self.assertTrue(np.all(np.diff(w)>=-1e-12))
        self.assertAlmostEqual(pooled(1,0,w,2), w[2])
        self.assertAlmostEqual(pooled(0,1,w,2), w[14])
        self.assertAlmostEqual(pooled(.3,.5,w,2), sum(a*b*w[i+j] for i,a in
                              [(0,.2),(1,.3),(7,.5)] for j,b in [(0,.2),(1,.3),(7,.5)]))


if __name__ == '__main__':
    unittest.main()
