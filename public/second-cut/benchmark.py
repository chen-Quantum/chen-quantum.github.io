"""Second Cut • deterministic simulation, no cloud calls.
Try graph 106: python benchmark.py --quick | All 80: python benchmark.py
"""
import argparse
import csv
import json
from itertools import combinations
from math import comb, isfinite
from pathlib import Path

import numpy as np

from estimator import estimators
from quantum import evolve

N, M = 12, 6
STATES = np.arange(1 << N)
WEIGHT = np.array([x.bit_count() for x in range(1 << N)])
LEGAL = STATES[WEIGHT == M]
BITS = 1 << np.arange(N)
FLIP = STATES[:, None] ^ BITS
SHELL = np.array([comb(N, k) for k in range(N + 1)])
BUDGET, RATE = 32, .05
N_TEST = 80
ROOT = Path(__file__).resolve().parent
# Four parameter values transferred from 16 independent training instances.
ANGLES = [(0.513543, 0.351563), (0.974869, 0.228246)]


def graph(seed):
    """Two equally represented graph densities. No instance selection."""
    rng = np.random.default_rng(seed)
    density = .30 if seed % 2 == 0 else .65
    return [(i, j, int(rng.integers(1, 10))) for i, j in combinations(range(N), 2)
            if rng.random() < density]


def fit():
    """Optimize mean ideal expected cut divided by total weight, on training graphs."""
    from scipy.optimize import minimize
    training = []
    for seed in range(16):
        e = graph(seed)
        c = estimators(N, e, 0)[0] / sum(w for i, j, w in e)
        training.append((e, c))

    def loss(x):
        return -np.mean([evolve(N, e, x.reshape(2, 2)) @ c for e, c in training])

    results = [minimize(loss, x, method='L-BFGS-B',
                        bounds=[(0, 4), (0, 1.55)] * 2)
               for x in ([.7, .4, 1.25, .21], [1.7, .3, 2.4, .35], [.4, .22, .75, .15])]
    best = min(results, key=lambda result: result.fun)
    print(best.message, -best.fun, best.x.round(6).reshape(2, 2).tolist())


def repair(x, cost):
    """A single decision. Never consults the optimum. Returns (choice, calls)."""
    delta = x.bit_count() - M
    if delta == 0:
        return x, 1
    if abs(delta) != 1:
        return None, 0
    options = [x ^ (1 << i) for i in range(N) if ((x >> i) & 1) == (delta > 0)]
    return max(options, key=cost.__getitem__), len(options)


def channels(p):
    """Row k = distribution after exactly k distinct uniform flips.

    Hypercube distance matrices satisfy A1 Ak = (k+1) A(k+1) + (n-k+1) A(k-1).
    Average the shells only at the end, to evaluate any noise rate.
    """
    rows = [p, p[FLIP].sum(axis=1)]
    for k in range(1, N):
        rows.append((rows[-1][FLIP].sum(axis=1) - (N-k+1)*rows[-2]) / (k+1))
    a = np.array(rows) / SHELL[:, None]
    assert a.min() > -1e-10 and np.allclose(a.sum(axis=1), 1)
    return np.maximum(a, 0)


def binomial(r):
    k = np.arange(N+1)
    return SHELL * r**k * (1-r)**(N-k)


def hit(q, shots=BUDGET):
    return 1 - (1 - np.clip(q, 0., 1.))**shots


def masks(c):
    optimum = c[LEGAL].max()
    keep = (WEIGHT == M) & (c == optimum)
    # Used to evaluate success, never to choose the repair.
    rescued = keep[FLIP].any(axis=1)
    return keep, keep | rescued


def greedy(c, steps=7):
    """Classical hill climb, uniform start, one proposal per further call.

    Propagate the distribution exactly over all random choices. Retain only
    strict improvements. Charge each proposed neighbor, including repeats.
    """
    y = LEGAL[:, None] ^ np.array([(1<<i) | (1<<j) for i,j in combinations(range(N),2)])
    y = y[WEIGHT[y] == M].reshape(len(LEGAL), M*M)
    dest = np.where(c[y] > c[LEGAL, None], y, LEGAL[:, None])
    p = np.ones(len(LEGAL)) / len(LEGAL)
    won = c[LEGAL] == c[LEGAL].max()
    # hit[k] is the probability of being optimal after k calls. Optima absorb.
    success = [0., p[won].sum()]
    for _ in range(1,steps):
        p = np.bincount(dest.ravel(), np.repeat(p / (M*M), M*M), minlength=1<<N)[LEGAL]
        success.append(p[won].sum())
    return np.array(success)


def pooled(one, seven, walk, shots=BUDGET):
    """Pool ALL per-shot calls into one continuous classical walk."""
    budget = np.array([1.])
    for _ in range(shots):
        budget = np.convolve(budget, [1-one-seven, one, 0, 0, 0, 0, 0, seven])
    return float(budget @ walk[:len(budget)])


def metrics(p, c, walk, r=RATE):
    kept, repaired = masks(c)
    a = channels(p)
    mass = binomial(r)
    y = mass @ a
    q = a @ repaired
    one, seven = y[WEIGHT == M].sum(), y[abs(WEIGHT-M) == 1].sum()
    u = kept[LEGAL].mean()
    outcomes = dict(post=y @ kept, repair=y @ repaired, clean=q[0],
                    matched=one*q[0] + seven*q[1], uniform=one*u + seven*hit(u,7),
                    walk=one*u + seven*walk[7], star=q[1])
    assert abs(outcomes["matched"] - outcomes["repair"]) <= mass[2:].sum() + 1e-10
    results = {k: float(hit(v)) for k, v in outcomes.items()}
    results["pooled"] = pooled(one, seven, walk)
    return results, y, q, a @ kept


def squared_error(f, target, y, top, shots=BUDGET):
    # Exact mean-squared error for an average of independent shots.
    mu = y @ f
    return ((mu-target)**2 + (y @ ((f-mu)**2))/shots) / top**2


def instance(seed):
    e = graph(seed)
    c, inv, proj = estimators(N, e, RATE)
    top = c[LEGAL].max()
    p = evolve(N, e, ANGLES)
    walk = greedy(c, BUDGET*7)
    values, y, q, post = metrics(p, c, walk)
    target = p @ c
    assert max(abs(y @ inv - target), abs(y @ proj - target)) < 1e-8
    for name, f in zip(('raw', 'inverse', 'gauge'), (c, inv, proj)):
        values['mse_'+name] = float(squared_error(f, target, y, top))
    # Independent stress test, same angles and decoder. Approximate dephasing
    # via 2,048 seeded pure-state trajectories before exact readout integration.
    pd = evolve(N, e, ANGLES, dephase=.03, trajectories=2048, seed=seed+5000)
    noisy, _, _, _ = metrics(pd, c, walk)
    values.update({'z_'+k: noisy[k] for k in ('clean','post','repair','matched')})
    values.update(seed=seed, optimum=int(top), optima=int((c[LEGAL] == top).sum()),
                  edges=len(e), slope=float(N*(q[1]-q[0])))
    return values, dict(id=seed, q=q[:7].round(11).tolist(),
                        post=post[:7].round(11).tolist(), walk=round(float(walk[7]),11),
                        u=float(values['optima']/len(LEGAL)))


def quick():
    """Run graph 106 from scratch without reading or writing result files."""
    edges = graph(106)
    cost = estimators(N, edges, RATE)[0]
    start = 839
    measured = start ^ (1 << 1)  # B is misread in the selected example.
    chosen, calls = repair(measured, cost)
    print(f"Graph 106 | selected start {start} scores {cost[start]:.0f}")
    print(f"Measured {measured} -> repaired {chosen} scores {cost[chosen]:.0f} "
          f"in {calls} calls | optimum {cost[LEGAL].max():.0f}")

    # The success probabilities integrate over all starts and readout masks.
    p = evolve(N, edges, ANGLES)
    out, y, _, _ = metrics(p, cost, greedy(cost, BUDGET * 7))
    mean_calls = BUDGET * (y[LEGAL].sum() + 7 * y[abs(WEIGHT - M) == 1].sum())
    print(f"{BUDGET} shots | {RATE:.0%} independent bit flips | "
          f"{mean_calls:.4f} expected calls per policy")
    print(f"Repair {out['repair']:.7f} | matched clean {out['matched']:.7f} | "
          f"gap {100 * (out['repair'] - out['matched']):+.4f} percentage points")


def summary():
    """Use stored rows only. The stratified bootstrap relies on seed order."""
    with (ROOT / 'results.csv').open(newline='') as file:
        rows = [{key: float(value) for key, value in row.items()}
                for row in csv.DictReader(file)]
    if [r['seed'] for r in rows] != list(range(100, 100 + N_TEST)):
        raise ValueError("Expected one row per test seed, ordered from 100 to 179.")
    report(rows)


def report(rows):
    """Stratified graph bootstrap, same graph indices in each comparison."""
    rng = np.random.default_rng(261215)
    size = len(rows)//2
    ids = np.hstack([2*rng.integers(size, size=(10000,size))+j for j in (0,1)])
    z = {k: np.array([v[k] for v in rows]) for k in rows[0]}
    for a,b in [('repair','clean'),('repair','post'),('repair','matched'),
                ('repair','walk'), ('repair','pooled'),('repair','uniform'), ('z_repair','z_matched')]:
        z[a+'-'+b] = z[a]-z[b]
    for k, x in z.items():
        if k in ('seed','edges','optimum','optima'):
            continue
        f = np.sqrt if k.startswith('mse') else np.asarray
        print(f'{k:20}', np.round([f(x.mean()), *np.quantile(f(x[ids].mean(axis=1)), [.025,.975])],7))
    print('Unique up to complement:', int((z['optima']==2).sum()))
    print('Projected MSE lower on', int((z['mse_gauge']<z['mse_inverse']).sum()), 'graphs')


def check_number(actual, expected, where, tolerance):
    if (type(expected) not in (int, float) or type(actual) not in (int, float)
            or not isfinite(actual) or not isfinite(expected)
            or abs(actual - expected) > tolerance):
        raise ValueError(f"{where}: computed {actual!r}, published {expected!r}")


def check_results(rows, curves):
    """Compare each simulation result with the published files, without writing."""
    integers = {'seed', 'edges', 'optimum', 'optima'}
    with (ROOT / 'results.csv').open(newline='') as stream:
        reader = csv.DictReader(stream)
        if reader.fieldnames != list(rows[0]):
            raise ValueError("Unexpected results.csv columns")
        saved = list(reader)
    data = json.loads((ROOT / 'curves.json').read_text())
    if set(data) != {'angles', 'curves'} or data['angles'] != [list(pair) for pair in ANGLES]:
        raise ValueError("Unexpected curves.json fields or circuit angles")
    if not (len(rows) == len(curves) == len(saved) == len(data['curves']) == N_TEST):
        raise ValueError("Expected 80 graphs in both files")

    for seed, (row, ref, curve, stored) in enumerate(zip(rows, saved, curves, data['curves']), 100):
        if row['seed'] != seed or set(row) != set(ref):
            raise ValueError(f"results.csv seed {seed}: wrong order or fields")
        for key, actual in row.items():
            where = f"results.csv seed {seed} {key}"
            if key in integers:
                if ref[key] != str(actual):
                    raise ValueError(f"{where}: computed {actual}, published {ref[key]}")
            else:
                check_number(actual, float(ref[key]), where, 1e-9)

        where = f"curves.json seed {seed}"
        if (set(stored) != set(curve) or type(stored['id']) is not int
                or stored['id'] != seed or curve['id'] != seed):
            raise ValueError(f"{where}: wrong order or fields")
        for key in ('walk', 'u'):
            check_number(curve[key], stored[key], f"{where} {key}", 1e-10)
        for key in ('q', 'post'):
            if not isinstance(stored[key], list) or len(stored[key]) != 7 or len(curve[key]) != 7:
                raise ValueError(f"{where}: expected seven {key} coefficients")
            for i, value in enumerate(curve[key]):
                check_number(value, stored[key][i], f"{where} {key}[{i}]", 1e-10)


def output_directory(path):
    out = path.resolve()
    if out == ROOT or (out.exists() and out.samefile(ROOT)):
        raise ValueError("Choose a different --out directory to keep the published results intact")
    out.mkdir(parents=True, exist_ok=True)
    for name in ('results.csv', 'curves.json'):
        target = out / name
        if target.is_symlink() or (target.exists() and
                                   (not target.is_file() or target.stat().st_nlink > 1)):
            raise ValueError(f"Refusing to overwrite linked or special file: {target}")
    return out


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Simulate all 80 graphs and save results.csv and curves.json in run/.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--quick', action='store_true', help="simulate only graph 106")
    mode.add_argument('--summary', action='store_true', help="summarize the published results.csv")
    mode.add_argument('--fit', action='store_true', help="refit on the training graphs only")
    mode.add_argument('--check', action='store_true', help="rerun and verify all 80 graphs without writing")
    mode.add_argument('--out', type=Path, help="save a full run in this directory instead of run/")
    args = parser.parse_args(argv)
    if args.quick:
        return quick()
    if args.summary:
        return summary()
    if args.fit:
        return fit()
    if not args.check:
        try:
            dest = output_directory(args.out or ROOT / 'run')
        except (ValueError, OSError) as error:
            parser.error(str(error))
    rows, curves = zip(*[instance(seed) for seed in range(100, 100+N_TEST)])
    if args.check:
        check_results(rows, curves)
        print("Verified all 80 graphs against results.csv and curves.json")
        return report(rows)
    with (dest / 'results.csv').open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=rows[0], lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    # Complement symmetry gives q[n-k] = q[k] and post[n-k] = post[k].
    out = dict(angles=ANGLES, curves=curves)
    (dest / 'curves.json').write_text(json.dumps(out, separators=(',', ':'))+'\n')
    print(f"Saved results.csv and curves.json in {dest}")
    report(rows)


if __name__ == '__main__':
    main()
