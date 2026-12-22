# Second Cut

Twelve jobs, two equal shifts, one misread bit. Which job would you move to put the schedule back in balance?

[Try the puzzle](https://chengadi.science/second-cut/#try) · [Watch the short film](https://chengadi.science/projects/second-cut/) · [Explore the graphs](https://chengadi.science/second-cut/#results)

Start with graph 106. Flip job B, then try moving K. Compare the repaired schedule with a clean sample that gets the same budget for checking alternatives. This is a CPU simulation of a weighted graph problem.

## Run the demo

Use Python 3.12 in a fresh virtual environment.

```sh
python -m pip install -r requirements.txt
python benchmark.py --quick
```

Run `python -m unittest -v` for the tests and `python benchmark.py --check` to compare all 80 examples with the saved demo data. The optional statevector test uses Qiskit 2.6.3.
