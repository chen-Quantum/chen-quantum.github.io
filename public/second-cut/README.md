# Second Cut

[Interactive experiment](https://chengadi.science/second-cut/) · [Code and data](https://chengadi.science/second-cut/Second_Cut_Code.zip) · [Technical note](https://chengadi.science/second-cut/Second_Cut.pdf) · [Per-graph results](results.csv)

Does repairing noisy samples improve weighted Max-Bisection if clean samples get the same budget for classical search? On 80 simulated graphs, repair reached an optimum **61.96%** of the time. Clean samples with matched search reached **63.29%**. The paired difference was **-1.33 percentage points** (95% interval from -1.41 to -1.25). This comparison counts objective evaluations. It does not equalize runtime.

Chen Gadi developed this independent simulation study. The results do not establish quantum advantage. The [IBM Fez replay](#reanalyze-the-public-ibm-fez-experiment) uses third-party spin-chain measurements for a separate diagnostic. No device account or cloud service is required.

## Start with graph 106

Extract the [ZIP](https://chengadi.science/second-cut/Second_Cut_Code.zip) and open a terminal in the directory containing `benchmark.py`. If you cloned the site, use `cd public/second-cut`. The commands below use Python 3.12 on macOS or Linux. On Windows, create the environment with `py -3.12 -m venv .venv` and activate with `.venv\Scripts\Activate.ps1` in PowerShell.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python benchmark.py --quick
```

The quick run regenerates one graph and simulates it from scratch. It leaves all files untouched apart from Python caches. Expect these two lines in the output.

```text
Measured 837 -> repaired 1861 scores 82 in 7 calls | optimum 82
Repair 0.7215983 | matched clean 0.7384269 | gap -1.6829 percentage points
```

The first line follows one deliberately selected assignment. Starting from 839 (score 74), a readout error at B produces 837. Flipping K scores 82, best among seven legal repairs. The decoder never sees the optimum. Bit zero represents job A. The second line averages over the simulated circuit distribution and all readout masks on this graph. It includes 32 shots per trial and 5% independent error per bit.

## Check the results

```sh
python -m unittest -v
python benchmark.py --summary
python benchmark.py
```

`--summary` reads the shipped CSV and recalculates graph statistics and bootstrap intervals. The final command reruns all 80 graphs from the frozen angles and replaces `results.csv` and `curves.json` beside the script. The table lists target values for [benchmark.py](benchmark.py). Absolute tolerances use the units in the value column. The three-element reports show the estimate followed by the lower and upper 95% limits.

| Check | Command | Output to inspect | Expected value | Tolerance |
| --- | --- | --- | --- | --- |
| Single repair | `python benchmark.py --quick` | Console | Score 74 to 82 in 7 calls | Exact |
| Graph 106 success | `python benchmark.py --quick` | Console, compare [CSV](results.csv) seed 106 | Repair 0.7215983, matched 0.7384269 | 0.000001 |
| Expected calls, both policies | `python benchmark.py --quick` | Console | 98.6985 | 0.0001 |
| Coverage | `python benchmark.py` | [CSV](results.csv), [curves](curves.json) | Seeds 100 to 179, 80 rows each | Exact |
| Mean success | `python benchmark.py` | CSV means and console | Repair 0.6195532, matched 0.6328901 | 0.000001 |
| Simpler controls | `python benchmark.py` | CSV means and console | Postselection 0.3169166, clean 0.4830721 | 0.000001 |
| Classical controls | `python benchmark.py` | CSV means and console | Uniform 0.2055561, short walks 0.3278122, pooled 0.6296709 | 0.000001 |
| Paired gap | `python benchmark.py` | Console `repair-matched` | -0.0133369 [-0.0141328, -0.0125055] | 0.000001 |
| Exploratory paired gap | `python benchmark.py` | Console `repair-pooled` | -0.0101177 [-0.0496608, 0.0284556] | 0.000001 |
| Relative RMSE | `python benchmark.py` | Square root of each mean `mse_*` in CSV, also printed | Raw 0.0387773, inverse 0.0238493, projected 0.0220605 | 0.000001 |
| Additional phase flips | `python benchmark.py` | CSV means and console | z_repair 0.5508668, z_matched 0.5631704 | 0.000001 |

The pinned versions are NumPy 2.3.5 and SciPy 1.17.0. The optional statevector test skips when Qiskit is absent. To include it, run `python -m pip install qiskit==2.6.3` and repeat the tests. For small matrices, setting `OPENBLAS_NUM_THREADS=1` can reduce thread overhead.

To refit separately, run `python benchmark.py --fit`. This prints the best of three L-BFGS-B runs on seeds 0 through 15. It leaves the six-decimal angle pairs in the source unchanged. Numerical optimizers can vary across platforms. Compile `Second_Cut.tex` twice with XeLaTeX to regenerate the note.

The public ZIP is generated from the files in this directory. To rebuild it in a site checkout, run `python scripts/package-second-cut.py` from the repository root.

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
python replay.py /path/to/original.json > replay-check.csv
```

Compare the new file with [replay.csv](replay.csv). The five groups contain exactly 4,000 shots each. The exact repair hit counts are 3,988, 676, 84, 124 and 157, in step order. At step zero, the modeled `plus_5pct` probability is 0.8519803 with absolute tolerance 0.000001. The original JSON has SHA-256 `db40b183648001bae92930f16f1b147ef7ac3bb48dd24f8ff83bc3882aff6f0a`.

The derived replay.csv selects five 12-site XXZ count histograms from the original job. An open path with unit weights defines a new diagnostic score. The Néel start is already optimal for that score. Columns slope and plus_5pct model additional independent flips applied to the empirical histograms. No simulated noise is added to the measured hit counts. The hardware experiment did not execute this optimizer.

## Hardware follow-up

The optional quantum.circuit helper emits a measurement-free Qiskit reference for comparison to exact simulations. Generic state preparation can have exponential cost. Before a device trial replace it with a structured Dicke preparation, log native two-qubit counts and routing, interleave compilation seeds and calibration blocks, and reserve untouched graphs. Estimate readout asymmetry and correlated flips. Report feasible probability and best feasible value per raw shot, per objective call and per elapsed second separately. A clean counterfactual is only directly available in simulation.

For background, equations, limitations and six primary references, see the linked technical note.
