"""Run with the public qegk-vision checkout as argument, using requirements-control.txt.
First reproduce the checkout's results with python scripts/run_controlled.py --check.
"""
import csv
import hashlib
import json
from pathlib import Path
import sys

import numpy as np

repo = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(repo))
from src.controlled import METHODS, sample

# Public snapshot 39c995d01fc913f0340f8fd3dc552d71cce9fefb. Update the source link in qegk-cases.js with this pin.
csv_path = repo / "outputs/controlled/predictions.csv"
raw = csv_path.read_bytes()
if hashlib.sha1(b"blob %d\0" % len(raw) + raw).hexdigest() != "ca6735051f41ecb6a56cc2240913ce6360f033cc":
    raise ValueError("Expected the published QEGK predictions")

rows = list(csv.DictReader(raw.decode().splitlines()))
cases = []
for task in ("shape", "orientation"):
    for seed in range(8):
        data = sample(task, seed)
        test = np.flatnonzero(data.split == "test")
        for source in np.unique(data.source[test]):
            indices = test[data.source[test] == source]
            views = []
            for i in indices:
                row = rows.pop(0)
                key = task, seed, int(source), int(data.labels[i])
                if (row["task"], int(row["seed"]), int(row["source"]), int(row["label"])) != key:
                    raise ValueError(f"Prediction order differs at {key}")
                # Only the thumbnail is quantized. Keep the original predictions.
                pixels = "".join(format(v, "x") for v in np.rint(data.images[i] * 15).astype(int).flat)
                views.append([pixels, int(row["label"]), *[int(row[m]) for m in METHODS]])
            cases.append([task, seed, int(source), views])
if rows or len(cases) != 640:
    raise ValueError("Unexpected test set size")
out = Path(__file__).resolve().parents[1] / "public/studies/labs/qegk-views.json"
out.write_text("[\n" + ",\n".join(json.dumps(c, separators=(",", ":")) for c in cases) + "\n]\n")
