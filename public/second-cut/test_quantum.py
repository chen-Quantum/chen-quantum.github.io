"""Run with python -m unittest test_quantum from this directory."""
from functools import reduce
from importlib.util import find_spec
import unittest

import numpy as np

from quantum import circuit, evolve


EDGES = [(0, 2, 3), (2, 3, 2), (0, 3, 5), (0, 1, 1)]
ANGLES = [(.39, .55), (.62, -.21)]


def dense_reference(noise, count, seed):
    """Independent full 4-qubit Pauli matrices, no sector compression."""
    x = np.array([[0, 1], [1, 0]])
    y = np.array([[0, -1j], [1j, 0]])
    z = np.diag([1, -1])
    eye = np.eye(16)

    def pauli(p, *vertices):
        return reduce(np.kron, [p if i in vertices else np.eye(2)
                                for i in (3, 2, 1, 0)])

    def rotation(theta, matrix):
        return np.cos(theta / 2) * eye - 1j * np.sin(theta / 2) * matrix

    psi = np.zeros((16, count), complex)
    psi[[3, 5, 6, 9, 10, 12]] = 1 / np.sqrt(6)
    rng = np.random.default_rng(seed)
    for gamma, beta in ANGLES:
        for i, j, w in EDGES:
            theta = -gamma * w / (11 / 4)
            psi = np.exp(1j * theta / 2) * rotation(theta, pauli(z, i, j)) @ psi
        for t, i in zip(*np.nonzero(rng.random((count, 4)) < noise)):
            psi[:, t] = pauli(z, i) @ psi[:, t]
        for i, j in [(0, 1), (2, 3), (1, 2), (3, 0)]:
            psi = rotation(beta, pauli(x, i, j)) @ psi
            psi = rotation(beta, pauli(y, i, j)) @ psi
    return np.mean(np.abs(psi) ** 2, axis=1)


class QuantumTests(unittest.TestCase):
    def test_dense(self):
        for noise in [0., .17, .5, 1.]:
            expected = dense_reference(noise, 9, 51)
            p = evolve(4, EDGES, ANGLES, noise, 9, 51)
            np.testing.assert_allclose(p, expected, atol=1e-14, rtol=0)

    def test_sector_and_complement(self):
        edges = EDGES + [(3, 9, 9), (6, 8, 2)]
        p = evolve(10, edges, ANGLES, .08, 23, 6)
        self.assertEqual(p.shape, (1024,))
        self.assertEqual(np.count_nonzero(p), 252)
        self.assertTrue(all(int(s).bit_count() == 5 for s in np.flatnonzero(p)))
        self.assertAlmostEqual(p.sum(), 1.)
        np.testing.assert_allclose(p, p[::-1], atol=1e-15)
        np.testing.assert_array_equal(p, evolve(10, edges, ANGLES, .08, 23, 6))

    def test_dicke_start(self):
        p = evolve(4, EDGES, [])
        np.testing.assert_array_equal(np.flatnonzero(p), [3, 5, 6, 9, 10, 12])
        np.testing.assert_allclose(p[p > 0], 1 / 6)

    def test_full_flip_is_global_phase(self):
        np.testing.assert_allclose(evolve(6, EDGES, ANGLES, 1, 4),
                                   evolve(6, EDGES, ANGLES), atol=1e-15)

    def test_scale_invariance(self):
        scaled = [(i, j, 7 * w) for i, j, w in EDGES]
        np.testing.assert_allclose(evolve(4, EDGES, ANGLES),
                                   evolve(4, scaled, ANGLES), atol=1e-15)

    def test_invalid_inputs(self):
        for args in [(5, EDGES, ANGLES), (4, [], ANGLES),
                     (4, [(0, 4, 2)], ANGLES), (4, EDGES, ANGLES, -.001),
                     (4, EDGES, ANGLES, .1, 0)]:
            with self.assertRaises(ValueError):
                evolve(*args)

    @unittest.skipUnless(find_spec("qiskit"), "optional Qiskit dependency")
    def test_qiskit(self):
        from qiskit.quantum_info import Statevector
        p = Statevector.from_instruction(circuit(4, EDGES, ANGLES)).probabilities()
        np.testing.assert_allclose(p, evolve(4, EDGES, ANGLES), atol=1e-12)


if __name__ == "__main__":
    unittest.main()
