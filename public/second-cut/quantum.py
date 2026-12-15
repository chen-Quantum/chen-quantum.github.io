"""Balanced weighted MaxCut with a Dicke start and a ring of XY gates.

The small-instance simulator uses only NumPy. Vertex i is bit i of the
integer basis index (least significant bit first). Probabilities are for
the full register before any readout errors. The state space still grows
exponentially. The compressed sector has binomial(n, n/2) amplitudes.
"""
from functools import lru_cache
from operator import index

import numpy as np


def _ring(n):
    for start in (0, 1):
        for i in range(start, n, 2):
            yield i, (i + 1) % n


@lru_cache(maxsize=6)
def _sector(n):
    # Signs of all possible Pauli-Z strings are determined by parity.
    parity = np.fromiter((x.bit_count() & 1 for x in range(1 << n)),
                         dtype=np.int8)
    states = np.array([x for x in range(1 << n) if x.bit_count() == n // 2])
    row = np.full(1 << n, -1, dtype=int)
    row[states] = np.arange(len(states))
    pairs = []
    for i, j in _ring(n):
        # One pair per 01/10 block. The 00 and 11 blocks are identities.
        a = np.flatnonzero(((states >> i) & 1) & ~((states >> j) & 1))
        b = row[states[a] ^ (1 << i) ^ (1 << j)]
        pairs.append((a, b))
    return states, pairs, 1 - 2 * parity


def _problem(n, edges, angles):
    n = index(n)
    if n < 4 or n % 2:
        raise ValueError("The two-pass ring needs an even n >= 4.")
    edges = [(index(i), index(j), float(w)) for i, j, w in edges]
    if not edges or any(i == j or not (0 <= i < n and 0 <= j < n)
                        or not np.isfinite(w) or w <= 0 for i, j, w in edges):
        raise ValueError("Supply nonempty, positive-weight, loop-free edges.")
    angles = [(float(g), float(b)) for g, b in angles]
    if not np.isfinite(angles).all():
        raise ValueError("Angles must be finite.")
    return n, edges, angles, sum(w for _, _, w in edges) / n


def evolve(n, edges, angles, dephase=0.0, trajectories=128, seed=0):
    """Return P[x], x=0,...,2**n-1, before readout.

    edges contains (i, j, w) triples. Each (gamma, beta) pair in angles
    uses exp(-i gamma C/scale), scale = sum(w)/n and C the cut weight.
    Apply independent Z flips with probability dephase per qubit per
    layer, then exp(-i beta (XX+YY)/2) first on even, then odd bonds
    of the ring, including (n-1, 0). Angles are in radians.

    Zero noise gives the exact pure-state distribution. Otherwise this
    averages trajectory probabilities, not measured bitstrings. Each
    trajectory contributes its entire Born distribution.
    """
    n, edges, angles, scale = _problem(n, edges, angles)
    trajectories = index(trajectories)
    if not 0 <= dephase <= 1 or trajectories < 1:
        raise ValueError("Need dephase in [0,1] and trajectories >= 1.")
    states, pairs, signs = _sector(n)
    cost = sum(w * (((states >> i) ^ (states >> j)) & 1) for i, j, w in edges)
    count = trajectories if dephase else 1
    psi = np.full((len(states), count), 1 / np.sqrt(len(states)), complex)
    rng = np.random.default_rng(seed) if dephase else None
    for gamma, beta in angles:
        psi *= np.exp(-1j * gamma * cost / scale)[:, None]
        if dephase:
            flips = rng.random((count, n)) < dephase
            masks = flips @ (1 << np.arange(n))
            psi *= signs[states[:, None] & masks]
        c, s = np.cos(beta), -1j * np.sin(beta)
        for a, b in pairs:
            left, right = psi[a], psi[b]
            psi[a] = c * left + s * right
            psi[b] = s * left + c * right
    p = np.zeros(1 << n)
    p[states] = np.mean(np.abs(psi) ** 2, axis=1)
    if not np.isclose(p.sum(), 1., atol=1e-11, rtol=0):
        raise ArithmeticError("Trajectory norm drift.")
    return p / p.sum()


def circuit(n, edges, angles):
    """Build the ideal unmeasured circuit with optional Qiskit.

    This is a reference circuit for statevector cross-checks. Generic
    prepare_state can have exponential synthesis cost. Any hardware
    benchmark must account for initial state preparation, routing, native
    gate decompositions, calibration and readout. No job is submitted.
    """
    from qiskit import QuantumCircuit

    n, edges, angles, scale = _problem(n, edges, angles)
    states, _, _ = _sector(n)
    dicke = np.zeros(1 << n, complex)
    dicke[states] = 1 / np.sqrt(len(states))
    qc = QuantumCircuit(n)
    qc.prepare_state(dicke)
    for gamma, beta in angles:
        # C_ij = w (I - Zi Zj)/2. RZZ(theta) = exp(-i theta ZZ/2).
        qc.global_phase -= gamma * n / 2
        for i, j, w in edges:
            qc.rzz(-gamma * w / scale, i, j)
        for i, j in _ring(n):
            # XX and YY commute on a single bond.
            qc.rxx(beta, i, j)
            qc.ryy(beta, i, j)
    return qc
