# Second Cut

**[Project page & video](https://chengadi.science/projects/second-cut/)** · **[Interactive demo](https://chengadi.science/projects/second-cut/#lab)** · [Results & scope](https://chengadi.science/projects/second-cut/#results)

[Full graph explorer](https://chengadi.science/second-cut/) · [Read the technical note](Second_Cut.pdf) · [Inspect the 80 graphs](results.csv)

**Can a readout error help solve a graph problem?** I split 12 jobs into two equal shifts and tried to maximize the weight of conflicts avoided. In this simulation, adding 5% independent bit errors and repairing the measured schedule raised the chance of finding an optimum in 32 shots from 48.31% to 61.96%.

The catch is that a single misread bit gives the repair algorithm seven legal schedules to score. I gave clean samples from the same circuit the same random budget for classical search. **The clean control won on all 80 test graphs**, averaging 63.29%. The paired gap for repair was -1.33 percentage points (95% bootstrap interval from -1.41 to -1.25).

This is a CPU simulation of weighted Max-Bisection by Chen Gadi. The comparison matches objective evaluations. Runtime, hardware performance and quantum advantage remain open questions.

## Start with graph 106

From the repository root, use Python 3.12 on macOS or Linux.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python benchmark.py --quick
```

On Windows, create the environment with `py -3.12 -m venv .venv` and activate it with `.venv\Scripts\Activate.ps1` in PowerShell. The quick run builds one graph from scratch and leaves the saved results alone.

```text
Graph 106 | selected start 839 scores 74
Measured 837 -> repaired 1861 scores 82 in 7 calls | optimum 82
32 shots | 5% independent bit flips | 98.6985 expected calls per policy
Repair 0.7215983 | matched clean 0.7384269 | gap -1.6829 percentage points
```

Why does the score improve in the example while repair loses overall? The first two lines follow one selected assignment. A readout error at B creates an imbalance. Flipping K gives the best legal repair. The last line averages over all starts and readout masks on this graph. The decoder has no access to the optimum when choosing a repair.

## Check the results

```sh
python -m unittest -v
python benchmark.py --summary
python benchmark.py --check
```

`--summary` reads the published [results.csv](results.csv) and recomputes the intervals. `--check` simulates all 80 graphs with frozen angles and compares each graph with that CSV and [curves.json](curves.json) without writing files. A mismatch stops the check. For example, `curves.json seed 100 q[6]` identifies the seventh coefficient for graph 100.

To save a fresh copy, run `python benchmark.py`. It replaces `run/results.csv` and `run/curves.json` next to the script. Use `python benchmark.py --out run2` to keep a second run. The files in the repository root remain the references.

The check requires exact graph order, integer fields and circuit angles. Absolute tolerances are 1e-9 for individual CSV measurements and 1e-10 for the JSON curve values, including all seven entries of both `q` and `post`, plus `walk` and `u`. The table below uses rounded values. Probabilities and gaps are fractions.

| Check | Command | Output | Expected value | Tolerance |
| --- | --- | --- | --- | --- |
| Selected repair | `python benchmark.py --quick` | Console | 74 to 82 in 7 calls | Exact |
| Graph 106 | `python benchmark.py --quick` | Console, CSV seed 106 | Repair 0.7215983, matched 0.7384269 | 0.000001 |
| Expected calls per policy | `python benchmark.py --quick` | Console | 98.6985 | 0.0001 |
| Coverage | `python benchmark.py --check` | CSV and JSON | Seeds 100 to 179, 80 each | Exact |
| Mean success | `python benchmark.py --check` | Console and CSV means | Clean 0.4830721, repair 0.6195532, matched 0.6328901 | 0.000001 |
| Repair losses | `python -m unittest -v test_reproduction` | Paired CSV rows | 80 of 80 | Exact |
| Paired gap | `python benchmark.py --summary` | `repair-matched` | -0.0133369 [-0.0141328, -0.0125055] | 0.000001 |
| Exploratory gap | `python benchmark.py --summary` | `repair-pooled` | -0.0101177 [-0.0496608, 0.0284556] | 0.000001 |
| Relative RMSE | `python benchmark.py --summary` | Square roots of the mean `mse_*` values | Raw 0.0387773, inverse 0.0238493, projected 0.0220605 | 0.000001 |
| Extra phase flips | `python benchmark.py --summary` | `z_repair`, `z_matched` | 0.5508668, 0.5631704 | 0.000001 |

[CPU checks](.github/workflows/cpu.yml) also run the optional Qiskit statevector comparison. Install `qiskit==2.6.3` to include it locally. Without Qiskit, one test skips. To refit the angles on independent training graphs, run `python benchmark.py --fit`. It prints the best of three L-BFGS-B starts on seeds 0 through 15 and leaves the source unchanged. The optimizer can vary across platforms.

## What the control matches

Each balanced sample costs one score evaluation. A sample off by one job costs seven. Larger imbalances are rejected at zero cost. When the clean control gets seven calls, it chooses one job uniformly and scores the original schedule and all six swaps with jobs in the opposite shift. With exactly one readout error, the repair procedure considers the same distribution of candidates. The difference in success begins at second order in the flip rate.

Seeds 100 through 179 generate 40 graphs at each edge probability, 0.30 and 0.65. Present edges have integer weights drawn uniformly from 1 through 9. The intervals use 10,000 paired bootstrap resamples of graphs within those two groups, conditional on the fitted angles. I added the pooled classical walk after seeing the initial comparisons. Its interval includes zero.

[benchmark.py](benchmark.py) defines the experiment. [quantum.py](quantum.py) simulates the XY circuit, and [estimator.py](estimator.py) compares estimators of the expected cut. The [note source](Second_Cut.tex) builds with two XeLaTeX passes.

## Reanalyze the public IBM Fez experiment

This separate check applies the repair rule to published XXZ spin-chain measurements. The IBM device did not run this optimizer. I used five 12-site histograms from [qcpa by p10node](https://github.com/p10node/qcpa), experiment 45, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Download the [original hardware JSON](https://github.com/p10node/qcpa/blob/472e31d2f99cdbf14e1999af256b62fe97fc3d4e/experiments/45-krylov-quantum-diagonalization/results/hardware/exp45-krylov-qd_ibm_fez_db3ll7imb58s73880ej0.json) with the Raw button.

```sh
python replay.py /path/to/original.json > replay-check.csv
```

Compare it with [replay.csv](replay.csv). Each group contains 4,000 shots. Expect 3,988, 676, 84, 124 and 157 repair hits in step order. The score counts cuts along an open path with unit weights, so the prepared Néel state already maximizes it. The `slope` and `plus_5pct` columns model additional flips separately from the observed hit counts. At step zero, `plus_5pct` should equal 0.8519803 within 0.000001.

Original JSON SHA-256: `db40b183648001bae92930f16f1b147ef7ac3bb48dd24f8ff83bc3882aff6f0a`.
