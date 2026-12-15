"""Cut estimates for independent symmetric readout noise.

These are observable estimators, not a way to sample corrected strings.
The projection assumes a perfectly balanced state *before* readout. It
cannot reverse errors during gates or undo leakage from that sector.

Why this projection?
    Let B be the unsigned incidence matrix of the complete graph and c the
    vector of edge disagreements. On every balanced input, Bc = (n/2) 1.
    We can therefore replace w by u = w - B.T @ lam and add (n/2) sum(lam).
    Choosing Bu = 0 minimizes ||u|| over these equivalent representations,
    since the residual is perpendicular to the range of B.T.

Variance check:
    Write the measured spin divided by its attenuation as z_i + e_i,
    with true spin z_i and independent centered errors of variance
    t_i = (1 - 2r_i)**(-2) - 1. Linear terms in e_i and quadratic terms
    e_i e_j are pairwise uncorrelated conditional on z. Hence

    4 Var(estimate | z) = sum_i t_i (sum_{j != i} u_ij z_j)**2
                          + sum_{i < j} t_i t_j u_ij**2.

    For uniform balanced inputs and common t, E[z_j z_k] = -1/(n-1)
    for j != k. The average right side becomes
    (2tn/(n-1) + t**2) ||u||**2 - t ||Bu||**2 / (n-1).
    Adding any B.T @ delta to the projected u adds its own nonnegative
    variance without a cross term. This optimality need not hold under a
    different input distribution or nonuniform noise.
"""

import numpy as np


def estimators(n, edges, rates):
    """Return raw, inverse, projected inverse arrays of length 2**n.

    Each index is an observed string as an integer, bit i = vertex i.
    Edges are (i, j, weight), with parallel edges summed. Each rate is the
    conditional probability of either bit flip at one vertex. A scalar
    rate is shared by all vertices. Only small instances fit in memory.
    """
    if not isinstance(n, (int, np.integer)) or n < 4 or n % 2:
        raise ValueError("n must be even and at least four")
    n = int(n)
    rates = np.broadcast_to(np.asarray(rates, dtype=float), (n,))
    if not np.all((rates >= 0) & (rates < 0.5)):
        raise ValueError("each readout rate must belong to [0, 0.5)")
    attenuation = 1 - 2 * rates

    weights = np.zeros((n, n))
    for i, j, w in edges:
        if not (0 <= i < n and 0 <= j < n and i != j and np.isfinite(w)):
            raise ValueError("expected distinct in-range endpoints and finite weight")
        weights[i, j] += w
        weights[j, i] += w

    # BB.T = (n - 2) I + 11.T, so solve BB.T lam = B w in closed form.
    degree = weights.sum(axis=1)
    offset = degree.sum() / (2 * (n - 1))  # sum(lam)
    lam = (degree - offset) / (n - 2)
    strings = np.arange(1 << n)
    raw = np.zeros(strings.size)
    inverse = np.zeros_like(raw)
    projected = np.full_like(raw, (n // 2) * offset)

    # Include nonedges: their projected coefficients need not vanish.
    for i in range(n):
        for j in range(i + 1, n):
            different = ((strings >> i) ^ (strings >> j)) & 1
            spin_product = 1 - 2 * different
            corrected = (1 - spin_product / (attenuation[i] * attenuation[j])) / 2
            raw += weights[i, j] * different
            inverse += weights[i, j] * corrected
            projected += (weights[i, j] - lam[i] - lam[j]) * corrected
    return raw, inverse, projected
