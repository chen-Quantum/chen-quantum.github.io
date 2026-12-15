# Second Cut

[Interactive experiment](https://chengadi.science/second-cut/) · [Technical note](https://chengadi.science/second-cut/Second_Cut.pdf)

This is a small, independent computational study of readout noise in weighted Max-Bisection. All optimization results are simulations. A separate script reanalyzes public spin-chain data. No QPU jobs are submitted. There is no claim of priority or quantum advantage.

## Reproduce

Download [the Python package](https://chengadi.science/second-cut/Second_Cut_Code.zip), unzip and open that folder. Python 3.12, NumPy 2.3.5 and SciPy 1.17.0 were used for the published values. A virtual environment is recommended.

```sh
python -m pip install -r requirements.txt
python -m unittest -v
python benchmark.py --fit
python benchmark.py
```

The fitting command prints the strongest of three L-BFGS-B runs, using seeds 0 through 15. It does not overwrite the frozen angles. Numerical optimizers can vary slightly across platforms. The main command uses the six-decimal angle pairs in benchmark.py and regenerates results.csv and curves.json next to the code. Use OPENBLAS_NUM_THREADS=1 to reduce thread overhead on small matrices. Compile Second_Cut.tex twice with XeLaTeX to regenerate the research note. The optional Qiskit statevector test runs only if Qiskit is installed.

## Read one result

Graph 106, with a deliberately selected starting assignment for the illustration. The integer bit at position i corresponds to job i, with A at the least significant bit. The optimizer scores legal candidates without looking at the exact optimum.

```python
from benchmark import graph, repair, LEGAL, N
from estimator import estimators
cost, _, _ = estimators(N, graph(106), 0)
x = 839
measured = x ^ (1 << 1)  # B is misread
z, calls = repair(measured, cost)
assert (int(cost[x]), z, int(cost[z]), calls) == (74, 1861, 82, 7)
assert cost[z] == max(cost[LEGAL])
```

## Results and units

Each test row is an independent graph on 12 vertices. Even seeds have edge probability 0.30, odd seeds 0.65. Every present edge has an integer weight drawn uniformly from 1 through 9. No test graphs are filtered. The score unit is avoided conflict weight. A call is a single evaluation of a feasible schedule. It is not a unit of wall time. Model fitting, graph generation, state preparation, readout calibration, and enumeration for scoring the experiment are excluded from that count.

- post, repair, clean, matched, uniform, walk, pooled and star are probabilities of at least one optimum among 32 draws or their matched classical budget. No rejected shots are replaced. The per-bit readout flip rate is 5%. Star uses seven calls on every clean draw. It is not cost-matched.
- The matched clean policy receives the same random call budget as repair for each shot. That budget is independent of the balanced input string because of symmetry. Conditional on seven calls it draws a uniform job and scores the seed plus every opposite-side swap involving that job.
- Uniform uses independent balanced samples. Walk restarts each shot. Pooled uses a single trajectory over the sum of the call budgets. Each proposed swap is scored, including repeats. Pooled was added as an exploratory control after examining the first comparisons. Its entire success curve is integrated over the random budget using convolution.
- mse_raw, mse_inverse and mse_gauge are mean squared errors for the estimated expected pre-readout cut divided by squared optimum. Average across graphs first, then take the square root. They are not success probabilities.
- z_ columns add 3% independent Pauli Z flips per qubit per layer, before XY mixing. Each probability uses a 2,048-trajectory estimate of the source distribution. The graph bootstrap does not separately resample trajectories.
- slope is the one-shot derivative at zero readout noise, per unit flip probability. optima counts labeled assignments, including complements. In curves.json, q and post are conditional on k distinct flips. Shell k and shell 12-k have the same success by complement symmetry. The single-shot walk and u entries describe seven-call greedy and one-call uniform success.
- Intervals use 10,000 stratified resamples of graph indices, paired across policies, conditional on the fitted model. These are exploratory, pointwise intervals with no multiple-comparison adjustment.

## Reanalyze the public IBM Fez experiment

[qcpa by p10node](https://github.com/p10node/qcpa), experiment 45. Source data are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Download the original [hardware JSON](https://github.com/p10node/qcpa/blob/472e31d2f99cdbf14e1999af256b62fe97fc3d4e/experiments/45-krylov-quantum-diagonalization/results/hardware/exp45-krylov-qd_ibm_fez_db3ll7imb58s73880ej0.json) using the Raw button and supply its local path.

```sh
python replay.py /path/to/original.json
```

The derived replay.csv selects five 12-site XXZ count histograms from the original job. An open path with unit weights defines a new diagnostic score. The Néel start is already optimal for that score. Columns slope and plus_5pct model additional independent flips applied to the empirical histograms. No simulated noise is added to the measured hit counts. The hardware experiment did not execute this optimizer.

## Hardware follow-up

The optional quantum.circuit helper emits a measurement-free Qiskit reference for comparison to exact simulations. Generic state preparation can have exponential cost. Before a device trial replace it with a structured Dicke preparation, log native two-qubit counts and routing, interleave compilation seeds and calibration blocks, and reserve untouched graphs. Estimate readout asymmetry and correlated flips. Report feasible probability and best feasible value per raw shot, per objective call and per elapsed second separately. A clean counterfactual is only directly available in simulation.

For background, equations, limitations and six primary references, see the linked technical note.
