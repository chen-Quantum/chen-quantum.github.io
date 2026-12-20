"""Regenerate five illustrated project films.

Python 3.11+, Pillow, NumPy, ffmpeg with libx264, Inter and DejaVu Sans Mono.
On other systems put Inter_400Regular.ttf, Inter_700Bold.ttf and
DejaVuSansMono.ttf in a fonts/ folder or adjust ttfs below.
Run "python films.py" after copying the unchanged demo to assets/sequence_source.mp4 from
chen-Quantum/visual-sequence-teaser media/demo1.mp4, Git blob
0e0c793c5eab0f5210868bfbcd24165e99bea1c3. Use "python films.py --proof"
for a contact sheet. The other four films have no external assets.
"""

import argparse
import subprocess
from functools import lru_cache
from math import cos, pi, sin
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, LEN = 960, 540, 20, 14
S = 2
BG = "#0a1729"
white = "#f0f5fa"
grey = "#b2cadb"
faint = "#6f8faa"
grid = "#254461"
ink = "#0e2138"
aqua = "#5bf0d7"
peach = "#ffb476"
violet = "#bbacff"
blue = "#7cbaff"
ttfs = {
    "bold": "artifacts/inter/Inter_700Bold.ttf",
    "book": "artifacts/inter/Inter_400Regular.ttf",
    "mono": "dejavu/DejaVuSansMono.ttf",
}


@lru_cache(None)
def font(sz, face):
    local = Path("fonts") / Path(ttfs[face]).name
    path = local if local.is_file() else Path("/usr/share/fonts/truetype") / ttfs[face]
    return ImageFont.truetype(str(path), sz * S)


def color(c):
    return bytes.fromhex(c[1:]) if isinstance(c, str) else c


def blend(c, a=1, b=BG):
    a = max(0, min(1, a))
    return tuple(
        round(x * a + (1 - a) * y) for x, y in zip(color(c), color(b), strict=True)
    )


def smooth(a):
    a = max(0, min(1, a))
    return a * a * (3 - 2 * a)


def pair(x, y):
    return (round(x * S), round(y * S))


def text(x, y, st, sz=21, c=white, face="book", anchor="lm", alpha=1):
    f = font(sz, face)
    bounds = d.textbbox(pair(x, y), st, font=f, anchor=anchor)
    assert (
        bounds[0] >= 0 and bounds[2] <= W * S and bounds[1] >= 0 and bounds[3] <= H * S
    ), (st, bounds)
    d.text(pair(x, y), st, font=f, fill=blend(c, alpha), anchor=anchor)


def line(pts, c=grid, w=1):
    d.line(
        [pair(x, y) for x, y in pts], fill=c, width=max(1, round(w * S)), joint="curve"
    )


def rect(x, y, w, h, c, rd=0, stroke=None, sw=1):
    d.rounded_rectangle(
        (pair(x, y), pair(x + w, y + h)),
        radius=round(rd * S),
        fill=c,
        outline=stroke,
        width=round(sw * S),
    )


def dot(x, y, r, c, stroke=None, sw=1):
    d.ellipse(
        (pair(x - r, y - r), pair(x + r, y + r)),
        fill=c,
        outline=stroke,
        width=round(sw * S),
    )


def mono(x, y, st, c=grey, anchor="lm", sz=17):
    text(x, y, st, sz, c, "mono", anchor)


def header(name, subject, detail):
    text(44, 49, name, 32, white, "bold")
    mono(916, 32, subject, aqua, "rm", 16)
    mono(916, 60, detail, grey, "rm", 16)
    line(((44, 91), (916, 91)))


def caption(t, words):
    line(((44, 458), (916, 458)))
    line(((44, 458), (44 + 872 * t / LEN, 458)), aqua, 2)
    for a, b, phrase in words:
        if a <= t < b:
            fade = smooth((t - a) / 0.26) if a else 1.0
            if b < LEN:
                fade *= smooth((b - t) / 0.24)
            text(480, 497, phrase, 22, white, "book", "mm", fade)


def scene(t, fn):
    global canvas, d
    canvas = Image.new("RGB", (W * S, H * S), BG)
    d = ImageDraw.Draw(canvas)
    fn(t)
    return canvas.resize((W, H), Image.Resampling.LANCZOS)


@lru_cache(maxsize=1)
def source():
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-i",
            "assets/sequence_source.mp4",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-",
        ]
    )
    frames = np.frombuffer(raw, dtype=np.uint8).reshape(36, 256, 256, 3)
    return [
        [
            Image.fromarray(f).resize((px * S, px * S), Image.Resampling.LANCZOS)
            for f in frames
        ]
        for px in [292, 44]
    ]


def visual(t):
    frames, thumbs = source()
    slow = 2 <= t < 10
    idx = min(35, int((t - 2) * 4.5)) if slow else int(t * 18) % 36
    header("A field in motion", "VISUAL SEQUENCES", "36 frames  /  18 fps")
    canvas.paste(frames[idx], pair(94, 124))
    mono(94, 436, f"FRAME  {idx + 1:02d} / 36", aqua)
    mono(386, 436, "0.25×" if slow else "1.00×", white, "rm")
    line(((466, 120), (466, 434)), grid)
    for i, f in enumerate(thumbs):
        x = 559 + (i % 6) * 50
        y = 122 + (i // 6) * 50
        if i == idx:
            rect(x - 3, y - 3, 50, 50, None, 2, aqua, 3)
        canvas.paste(f, pair(x, y))
    mono(706, 436, "FRAME INDEX", grey, "mm")
    caption(
        t,
        [
            (0, 2, "The original two-second sequence."),
            (2, 6, "At quarter speed, follow the bright region across the field."),
            (6, 10, "The outline marks the current frame in the sequence."),
            (10, 14, "Two more passes at the original frame rate."),
        ],
    )


# Counts for the original 5-node graph. Bar heights are bitstring probabilities
# grouped by Hamming weight from qaoa-xy-assessment/results/results_summary.json.
weights = [
    [
        0.003684482868026654,
        0.17381161835226322,
        0.6832807048678438,
        0.08914498182471305,
        0.03975453533245787,
        0.010323676754695496,
    ],
    [0, 0, 1, 0, 0, 0],
]
edges = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 4), (2, 3), (3, 4)]


def qaoa(t):
    header(
        "Which pairs cover the most edges?", "QAOA  /  DEPTH 1", "5-qubit simulation"
    )
    pts = [(87, 163), (342, 163), (195, 269), (87, 370), (342, 370)]
    choices = [(0, 4), (0, 1), (2, 4), (1, 3)]
    ix = min(3, int(t / 1.6))
    sel = choices[ix]
    covered = [(i in sel or j in sel) for i, j in edges]
    mono(47, 119, "SELECT TWO VERTICES")
    for i, ((a, b), hit) in enumerate(zip(edges, covered, strict=True)):
        start, end = pts[a], pts[b]
        line([start, end], blend(aqua, 0.75) if hit else grid, 4)
        if not hit:
            continue
        u = (t * 0.6 + i * 0.29) % 1
        x = start[0] + u * (end[0] - start[0])
        y = start[1] + u * (end[1] - start[1])
        dot(x, y, 4, white)
    for i, (x, y) in enumerate(pts):
        hit = i in sel
        if hit:
            dot(x, y, 31, blend(aqua, 0.11))
        dot(x, y, 22, aqua if hit else ink, aqua if hit else faint, 2)
        text(x, y, str(i), 21, BG if hit else white, "bold", "mm")
    bits = "".join(str(int(i in sel)) for i in range(5))
    mono(48, 427, bits, aqua, "lm", 23)
    text(378, 427, f"{sum(covered)} of 7 covered", 21, white, "book", "rm")
    line([(431, 120), (431, 434)])
    mono(480, 119, "PROBABILITY BY NUMBER SELECTED")
    left, right = 540, 893
    x = lambda i: left + 65 * i
    base = 343
    rect(x(2) - 30, 150, 60, 223, blend(aqua, 0.07), 7)
    for yi in [0, 0.5, 1]:
        y = base - 174 * yi
        line([(left - 30, y), (right, y)], grid)
        mono(left - 40, y, f"{yi:g}", grey, "rm", 15)
    for i in range(6):
        mono(x(i), 364, str(i), aqua if i == 2 else grey, "mm", 17)
        for j, c in enumerate([peach, aqua]):
            h = weights[j][i] * 174
            if not h:
                continue
            k = smooth((t - 0.5 - j * 1.4 - i * 0.07) / 1.1)
            if k:
                rect(x(i) - 23 + 24 * j, base - h * k, 20, h * k, c, min(3, h * k / 2))
    for j, (c, name) in enumerate([(peach, "X + penalty"), (aqua, "XY mixer")]):
        yy = 400 + j * 29
        rect(487, yy - 6, 12, 12, c, 2)
        text(510, yy, name, 18, white)
        p = 100 * weights[j][2]
        text(
            893,
            yy,
            ("100%" if j else f"{p:.1f}%") + " feasible",
            19,
            c,
            "bold",
            "rm",
            smooth((t - 3 - j * 0.5) / 0.45),
        )
    caption(
        t,
        [
            (0, 4.8, "A covered edge touches at least one selected vertex."),
            (4.8, 8.4, "Both circuits favor 01010, the unique optimum."),
            (8.4, 11, "With a penalty, 31.7% of the probability is still infeasible."),
            (11, 14, "The XY mixer keeps the number selected at two."),
        ],
    )


def qbrl(t):
    header("One expert per token", "CONTEXTUAL ROUTING", "Illustrative assignment")
    mono(103, 129, "Tokens", grey, "mm", 18)
    mono(417, 129, "Experts", grey, "mm", 18)
    line([(486, 120), (486, 432)])
    mono(711, 129, "ASSIGNMENT MATRIX", grey, "mm", 17)
    cols = [aqua, peach, violet, blue]
    # A sequence of complete example permutations, not a trace of a private solver.
    chosen = [[2, 0, 3, 1], [0, 3, 1, 2], [1, 3, 2, 0], [1, 0, 3, 2]]
    ix = min(3, int(t / 3.5))
    p = chosen[ix]
    step = t % 3.5
    ys = [184, 252, 320, 388]
    for i, j in enumerate(p):
        pts = []
        for k in range(101):
            u = k / 100
            pts.append((103 + 314 * u, ys[i] + (ys[j] - ys[i]) * (u * u * (3 - 2 * u))))
        line(pts, BG, 9)
        line(pts, cols[i], 3)
        idx = int(smooth((step - 0.23 * i) / 2.6) * 100)
        if 7 < idx < 93:
            x, y = pts[idx]
            dot(x, y, 10, BG)
            dot(x, y, 6, cols[i])
            dot(x, y, 2, white)
    for i, j in enumerate(p):
        dot(103, ys[i], 21, cols[i])
        text(103, ys[i], str(i + 1), 20, BG, "bold", "mm")
        rect(395, ys[j] - 22, 44, 44, blend(cols[i], 0.15), 8, cols[i], 2)
        text(417, ys[j], chr(65 + j), 20, cols[i], "bold", "mm")
    for i in range(4):
        y = 202 + 56 * i
        mono(586, y, str(i + 1), cols[i], "mm", 20)
        mono(643 + 56 * i, 158, chr(65 + i), grey, "mm", 18)
        for j in range(4):
            x = 643 + 56 * j
            hit = p[i] == j
            rect(
                x - 23,
                y - 23,
                46,
                46,
                blend(cols[i], 0.17) if hit else ink,
                6,
                cols[i] if hit else grid,
                1,
            )
            if hit:
                r = 9 + 4 * (1 - smooth(step / 0.8))
                dot(x, y, r, cols[i])
            else:
                dot(x, y, 2.5, grid)
    for i in range(4):
        mono(869, 202 + 56 * i, "1", aqua, "mm", 18)
        mono(643 + 56 * i, 425, "1", aqua, "mm", 18)
    line([(615, 401), (840, 401)], faint)
    line([(841, 176), (841, 400)], faint)
    mono(869, 425, "Σ", grey, "mm", 17)
    caption(
        t,
        [
            (0, 3.5, "Every token gets one expert. Every expert gets one token."),
            (
                3.5,
                7,
                "The assignment changes, but each row and column still sums to one.",
            ),
            (7, 10.5, "A balanced assignment can still be wrong for the task."),
            (10.5, 14, "Context lets the router score relationships between pairs."),
        ],
    )


def structural(t):
    header(
        "Why does the field fall as 1/r²?", "ELECTROSTATICS", "Positive point charge"
    )
    x, y = 251, 277
    # Orthographic projection of the Gaussian sphere and its meridians.
    stage = smooth((t - 1.3) / 3.5) + smooth((t - 6) / 4) - 2 * smooth((t - 11.8) / 2.2)
    r = 1 + stage
    R = r * 51
    for i in range(16):
        a = pi * 2 * i / 16
        pos = lambda rad, a=a: (x + rad * cos(a), y + rad * sin(a))
        line((pos(25), pos(169)), grid, 1.2)
        a1, b1 = pos(161)
        line(
            [
                (a1 - 8 * cos(a - 0.49), b1 - 8 * sin(a - 0.49)),
                (a1, b1),
                (a1 - 8 * cos(a + 0.49), b1 - 8 * sin(a + 0.49)),
            ],
            faint,
            2,
        )
    dot(x, y, R, None, aqua, 2)
    d.ellipse(
        (pair(x - R, y - R * 0.3), pair(x + R, y + R * 0.3)),
        outline=blend(aqua, 0.6),
        width=S,
    )
    for i in range(6):
        a = i * pi / 6 + t * 0.115
        meridian = []
        for u in np.linspace(0, pi, 65):
            X = cos(a) * sin(u)
            Y = cos(u)
            Z = sin(a) * sin(u)
            meridian.append((x + R * X, y + R * (Y * 0.95394 - Z * 0.3)))
        line(meridian, blend(aqua, 0.5 if sin(a) > 0 else 0.26), 1.25)
    for i in range(16):
        a = pi * 2 * i / 16
        dot(x + R * cos(a), y + R * sin(a), 3.5, aqua)
    for i in range(12, 0, -1):
        dot(x, y, 22 + 1.6 * i, blend(peach, 0.18 * (1 - i / 12)))
    dot(x, y, 21, peach)
    text(x, y - 1, "+", 29, BG, "bold", "mm")
    line([(467, 118), (467, 433)])
    mono(502, 124, "RELATIVE FIELD  |E(r)| / |E(r₀)|", grey, "lm", 16)
    px = lambda rad: 542 + 166 * (rad - 1)
    py = lambda field: 314 - 147 * field
    for tick in [1, 0.5, 0]:
        mono(525, py(tick), f"{tick:g}", grey, "rm", 15)
        line([(px(1), py(tick)), (px(3) + 12, py(tick))], grid)
    for tick in [1, 2, 3]:
        mono(px(tick), 334, ("r₀" if tick == 1 else f"{tick}r₀"), grey, "mm", 17)
    line([(px(z), py(z**-2)) for z in np.linspace(1, 3, 130)], aqua, 3)
    line([(px(r), py(0)), (px(r), py(1 / r**2))], peach, 1.5)
    dot(px(r), py(r**-2), 8, peach, BG, 2)
    for i, (key, val) in enumerate([("Radius", r), ("Area", r**2), ("Field", r**-2)]):
        xx = 564 + i * 140
        text(xx, 383, key, 18, grey, "book", "mm")
        text(xx, 418, f"{val:.2f}×", 26, peach if i == 2 else white, "bold", "mm")
    caption(
        t,
        [
            (
                0,
                3.2,
                "A sphere around the charge captures the same flux at every radius.",
            ),
            (3.2, 6, "Twice the radius gives four times the surface area."),
            (6, 10, "By symmetry, the field is uniform in magnitude on each sphere."),
            (10, 11.8, "At three times the radius, the field is one ninth as strong."),
            (11.8, 14, "Field strength times area stays constant."),
        ],
    )


# One symbol per query, in CSV order (three projection seeds, 16 updates each).
# Source: crisp-memory-preview/results/processed/paired_updates.csv, cells=21.
# Y = latest value, O = old value, N = another value.
runs = [
    "NYYYYYNYYYYYYYYYYYOYYYYYYYYYYYYYYYYYYYYYYYYYYYYY",
    "YYYYYYYYYYYYYYYYYYOYYYYYYYYYYYYYOYYYYYYYYYYYYYYY",
    "OYOOOYNYYYOYOOYYYYOOOYOYOYYOYYOYOOOYOOYOYOYYYOYO",
]


def crisp(t):
    header(
        "Does memory keep the old answer?",
        "CRISP  /  21 CELLS",
        "16 synthetic updates × 3 seeds",
    )
    mono(46, 130, "WRITE HISTORY")
    mono(299, 130, "SPRINT REVIEW  (SEED 0)")
    mono(559, 130, "ALL 48 TRIALS")
    mono(916, 130, "CORRECT", grey, "rm")
    cols = {"Y": aqua, "O": peach, "N": violet}
    row_names = [
        ("Once", "Write Zoom"),
        ("Update", "Replace Teams"),
        ("Add", "Keep both writes"),
    ]
    for j, (label, sub) in enumerate(row_names):
        y = 193 + 86 * j
        text(47, y - 11, label, 24, white, "bold")
        text(47, y + 15, sub, 17, grey)
        k = smooth((t - 1 - j * 1.5) / 1.25)
        clr = peach if j == 2 else aqua
        if j:
            text(299, y, "Teams", 19, peach, "bold")
        else:
            text(299, y, "Empty", 19, grey, "book")
        line([(370, y), (406, y)], grid, 2)
        line([(370, y), (370 + k * 36, y)], clr, 2)
        line([(398, y - 5), (406, y), (398, y + 5)], blend(clr, k, grid), 2)
        text(423, y, "Zoom" if j != 2 else "Teams", 20, clr, "bold", "lm", k)
        if j < 2:
            line([(46, y + 44), (915, y + 44)], grid)
        for i, res in enumerate(runs[j]):
            x = 564 + i % 16 * 16.5
            y0 = y - 16 + 16 * (i // 16)
            p = smooth((t - 5.9 - j * 1.05 - 0.055 * i) / 0.38)
            dot(x, y0, 5.7, blend(cols[res], p, grid))
        text(
            914,
            y,
            str(runs[j].count("Y")) + "/48",
            22,
            white,
            "bold",
            "rm",
            smooth((t - 8.8 - j * 1.05) / 0.34),
        )
    for x, tt, c in [
        (49, "Latest answer", aqua),
        (277, "Old answer", peach),
        (484, "Other answer", violet),
    ]:
        dot(x + 3, 430, 5.5, c)
        text(x + 19, 430, tt, 17, grey)
    caption(
        t,
        [
            (0, 3, "Sprint Review moved from Teams to Zoom. What does memory recall?"),
            (3, 5.9, "With seed 0, just adding Zoom leaves Teams as the answer."),
            (
                5.9,
                9.6,
                "Each dot is one query. The three histories share the same targets.",
            ),
            (9.6, 14, "Subtracting the estimated old binding beats adding alone here."),
        ],
    )


films = {
    "visual-sequence-teaser": (
        visual,
        6,
        [
            (0, 2, "The original two-second visual preview."),
            (2, 6, "Bright regions move across the field at quarter speed."),
            (6, 10, "An outline in the index tracks the frame on the left."),
            (10, 14, "The original sequence repeats twice at full speed."),
        ],
    ),
    "qaoa-xy-assessment": (
        qaoa,
        7,
        [
            (0, 4.8, "Choose two vertices. Each edge touching either is covered."),
            (4.8, 8.4, "Both circuits favor vertices 1 and 3, covering six edges."),
            (8.4, 11, "The X mixer with a penalty yields 68.3% feasible probability."),
            (11, 14, "The XY mixer keeps all probability on pairs."),
        ],
    ),
    "qbrl-research-preview": (
        qbrl,
        1.8,
        [
            (0, 3.5, "Four tokens connect to four distinct experts."),
            (3.5, 7, "The route changes. All row and column sums stay at one."),
            (7, 10.5, "Balance alone does not ensure the correct route."),
            (10.5, 14, "Context can score a route by how pairs relate."),
        ],
    ),
    "structural-response-theory": (
        structural,
        10.5,
        [
            (0, 3.2, "The sphere expands. The electric flux stays constant."),
            (3.2, 6, "Doubling the radius quadruples the area."),
            (6, 10, "The field has equal magnitude everywhere on the sphere."),
            (10, 11.8, "At triple radius, field strength drops to one ninth."),
            (11.8, 14, "Field magnitude times area is constant."),
        ],
    ),
    "crisp-memory-preview": (
        crisp,
        12,
        [
            (0, 3, "Sprint Review moves from Teams to Zoom."),
            (3, 5.9, "With seed zero, adding alone still recalls Teams."),
            (5.9, 9.6, "Each colored dot represents one of 48 trials."),
            (
                9.6,
                14,
                "At 21 cells, update succeeds 46 times and add succeeds 24 times.",
            ),
        ],
    ),
}


def render(name, fn, t, cues):
    path = Path(name)
    scene(t, fn).save(path.with_suffix(".webp"), quality=92, method=6)
    ts = lambda s: f"00:00:{s:06.3f}"
    vtt = (
        "WEBVTT\n\n"
        + "\n\n".join(
            f"{ts(start)} --> {ts(end)}\n{words}" for start, end, words in cues
        )
        + "\n"
    )
    path.with_suffix(".vtt").write_text(vtt)
    cmd = [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{W}x{H}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "slow" if fn in (visual, structural) else "medium",
        "-threads",
        "2",
        "-crf",
        "23" if fn is visual else "26" if fn is structural else "20",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        name + ".mp4",
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as process:
        for i in range(LEN * FPS):
            process.stdin.write(scene(i / FPS, fn).tobytes())
        process.stdin.close()
        if process.wait():
            raise RuntimeError("ffmpeg failed to render " + name)
    print(name, path.with_suffix(".mp4").stat().st_size, flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--proof", action="store_true")
    ap.add_argument("--only", choices=films)
    opts = ap.parse_args()
    if opts.proof:
        sheet = Image.new("RGB", (W * 2, H * 3), "#ffffff")
        for idx, (fn, t, cues) in enumerate(films.values()):
            sheet.paste(scene(t, fn), ((idx % 2) * W, (idx // 2) * H))
            for j in range(LEN):
                scene(j + 0.6, fn)
        sheet.save("proof.png")
    else:
        for name, args in films.items():
            if not opts.only or name == opts.only:
                render(name, *args)
