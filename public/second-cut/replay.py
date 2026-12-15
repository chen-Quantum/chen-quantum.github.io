"""External check on IBM Fez counts. This is not an optimization hardware run.

Derived analysis of qcpa by p10node, https://github.com/p10node/qcpa
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
Source: https://github.com/p10node/qcpa/blob/472e31d2f99cdbf14e1999af256b62fe97fc3d4e/experiments/45-krylov-quantum-diagonalization/results/hardware/exp45-krylov-qd_ibm_fez_db3ll7imb58s73880ej0.json
Download the original JSON (Raw) and run: python replay.py /path/to/original.json
Reads the five 12-site XXZ histograms only. No credentials or network required.
"""
import json
import sys
from pathlib import Path
import numpy as np
from benchmark import STATES, WEIGHT, LEGAL, N, repair, channels, binomial


def replay(path):
    record = json.loads(Path(path).read_text())
    assert record['backend'] == 'ibm_fez' and not record['fake']
    assert record['job_id'] == 'db3ll7imb58s73880ej0'
    c = sum(((STATES >> i) ^ (STATES >> (i+1))) & 1 for i in range(N-1))
    # The chain maximum is the two alternating configurations, including
    # the prepared Neel reference. This is intentionally a diagnostic.
    score = np.array([c[z] if z is not None else -1 for z, _ in
                      (repair(int(x), c) for x in STATES)])
    print("step,2q_gates,shots,balanced,one_off,post_hits,repair_hits,slope,plus_5pct")
    for j in range(5):
        v, = [v for v in record['items'] if v['label'] == f'xxz_d1_chain12_j{j}']
        counts = np.zeros(1 << N, int)
        for s, k in v['counts'].items():
            assert len(s) == N
            counts[int(s,2)] += k
        assert counts.sum() == 4000
        q = channels(counts/counts.sum()) @ (score == N-1)
        print(j, v['n_2q'], counts.sum(), counts[LEGAL].sum(),
              counts[abs(WEIGHT-N//2)==1].sum(), counts[c==N-1].sum(),
              counts[score==N-1].sum(), round(N*(q[1]-q[0]),6),
              round(binomial(.05)@q,7), sep=',')


if __name__ == '__main__':
    replay(sys.argv[1])
