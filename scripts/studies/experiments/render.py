"""Two original research animations. Run python render.py (NumPy, Pillow, ffmpeg).

Uses Inter, Space Grotesk and DM Mono, all under SIL Open Font License.
Set FILM_FONTS to a directory containing the font subdirectories listed below.
Public files for checking the examples under github.com/chen-Quantum
after-the-click              db4855551f6d507a2339a1f0c2f945632af15c3b  default_sweep.csv, README.md
coupler-atlas-preview        88d809bffab85f7c0d7ea0c2a9d790ffea87b6b9  index.html

sweeps.json stores the numeric rows of default_sweep.csv as "after", and the
first four columns of the robust and nominal curves as "coupler", in that order.
"""

import json
import os
import subprocess
import sys
from functools import cache
from itertools import combinations
from math import cos, floor, pi, sin
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
W, H, S, FPS = 1120, 630, 2, 20
INK = "#0A1729"
GLOW = "#15304a"
WHITE = "#f0f4f9"
TXT = "#b8cde3"
TEAL = "#5ff2d3"
AMBER = "#ffba85"
SOFT = "#7093ae"
HAIR = "#25445e"
DARK = "#11263c"

DATA = json.loads((HERE / "sweeps.json").read_text())
AFTER = DATA["after"]
COUPLER = DATA["coupler"]
FONT_DIR = Path(os.getenv("FILM_FONTS", "/usr/share/fonts/truetype/artifacts"))
FONTS = {
    "m": "dm-mono/DMMono_400Regular.ttf",
    "t": "space-grotesk/SpaceGrotesk_700Bold.ttf",
    "b": "inter/Inter_700Bold.ttf",
    "r": "inter/Inter_400Regular.ttf",
}


@cache
def font(size, kind):
    return ImageFont.truetype(str(FONT_DIR / FONTS[kind]), size * S)


def pt(x, y):
    return round(S * x), round(S * y)


def dot(x, y, r, color, stroke=None, w=1.5):
    dc.ellipse(
        (*pt(x - r, y - r), *pt(x + r, y + r)),
        color,
        outline=stroke,
        width=round(w * S),
    )


def rect(x, y, u, v, col, r=0, border=None, w=1):
    dc.rounded_rectangle(
        (*pt(x, y), *pt(u, v)), r * S, col, outline=border, width=int(w * S)
    )


def line(x, y, u, v, col=HAIR, w=1):
    dc.line([pt(x, y), pt(u, v)], col, width=round(w * S))


def path(xy, col, w=2):
    dc.line([pt(x, y) for x, y in xy], col, width=round(w * S), joint="curve")


def label(x, y, s, size=24, col=WHITE, kind="r", align="l"):
    dc.text(pt(x, y), str(s), fill=col, font=font(size, kind), anchor=align + "m")


def ramp(v):
    return min(1, max(0, v))


def ease(v):
    p = ramp(v)
    return p * p * (3 - 2 * p)


@cache
def rgb(v):
    return tuple(bytes.fromhex(v[1:]))


def mix(a, b, v):
    return tuple(round(x + (y - x) * v) for x, y in zip(rgb(a), rgb(b)))


def bez(x, y, u, v):
    return [
        (x + (u - x) * (3 * z * z - 2 * z * z * z), y + (v - y) * z)
        for z in [i / 42 for i in range(43)]
    ]


def beam(points, col, p, w=3):
    if p <= 0:
        return
    n = (len(points) - 1) * min(p, 1)
    i = int(n)
    xx, yy = points[i]
    if i < len(points) - 1:
        x, y = points[i + 1]
        xx += (x - xx) * (n - i)
        yy += (y - yy) * (n - i)
    path(points[: i + 1] + [(xx, yy)], col, w)
    if p < 1:
        dot(xx, yy, 4, col)


def background():
    yy, xx = np.ogrid[0:H, 0:W]
    up = np.exp(-(((xx - 135) / 500) ** 2) - ((yy - 40) / 330) ** 2)
    down = np.exp(-(((xx - 940) / 440) ** 2) - ((yy - 440) / 450) ** 2)
    a = np.array(rgb(INK)) + up[..., None] * [2, 9, 12] + down[..., None] * [3, 8, 12]
    return Image.fromarray(a.astype("uint8")).resize(
        (W * S, H * S), Image.Resampling.BILINEAR
    )


BASE = background()


def head(kicker, title, number, denom=3):
    rect(46, 38, 71, 44, TEAL, 2)
    label(85, 42, kicker, 20, TEAL, "m")
    for i in range(denom):
        x = 1071 - (denom - i) * 43
        rect(x, 39, x + 35, 44, TEAL if i == number else HAIR, 2)
    label(46, 94, title, 40, WHITE, "t")


def take(s, col=WHITE):
    line(46, 544, 1074, 544)
    label(560, 579, s, 25, col, "b", "m")


def transition(t, cuts):
    a = min(abs(t - s) for s in cuts)
    if a < 0.18:
        im.paste(Image.blend(BASE, im, ease(a / 0.18)))


def ring(cx, cy, r, n, i):
    a = -pi / 2 + 2 * pi * i / n
    return cx + r * cos(a), cy + r * sin(a)


def num_band(x, y, w, score, frac, color, title, k):
    label(x, y - 29, title, 25, WHITE, "b")
    label(x + w, y - 29, score, 30, color, "t", "r")
    rect(x, y, x + w, y + 15, HAIR, 7)
    if k > 0.01:
        rect(x, y, x + w * frac * k, y + 15, color, 7)


def graph(x, y, w, h, series, xlim, ylim, ticks, yticks, marker, colors, draw=1):
    def sx(a):
        return x + w * (a - xlim[0]) / (xlim[1] - xlim[0])

    def sy(a):
        return y + h * (1 - (a - ylim[0]) / (ylim[1] - ylim[0]))

    for i in yticks:
        line(x, sy(i), x + w, sy(i), HAIR, 1)
        label(x - 15, sy(i), f"{i:.1f}", 18, TXT, "m", "r")
    for i in ticks:
        line(sx(i), y, sx(i), y + h, HAIR, 1)
        label(sx(i), y + h + 24, i, 18, TXT, "m", "m")
    for points, color in zip(series, colors):
        xy = [(sx(a), sy(b)) for a, b in points]
        beam(xy, color, draw, 3.3)
    if marker is not None:
        xmark = sx(series[0][marker][0])
        line(xmark, y - 6, xmark, y + h + 2, TXT, 1.5)
        for col, p in zip(colors, series):
            dot(xmark, sy(p[marker][1]), 7.4, col, INK, 2.2)


# Data from after-the-click/default_sweep.csv. The abscissa is kappa*tau.
mins = [min(range(len(AFTER)), key=lambda i: AFTER[i][j]) for j in [1, 2]]
assert [AFTER[j][0] for j in mins] == [6.6, -0.4]


def after(t):
    kicker = "CAVITY SIMULATION     /     STEANE CODE"
    if t < 12:
        head(kicker, "Two error rates, two different timing cuts", int(t >= 6))
        k = round(
            mins[0] * ease(t / 3.5) + (mins[1] - mins[0]) * ease((t - 6.1) / 2.65)
        )
        for j, (name, c, yr, yt) in enumerate(
            [
                ("Physical Z error", AMBER, (3.77, 4.15), [3.8, 4.1]),
                ("Logical failure", TEAL, (1.85, 2.85), [1.9, 2.7]),
            ]
        ):
            y = 185 + 177 * j
            label(107, y - 24, name + " (%)", 21, c, "b")
            graph(
                107,
                y,
                577,
                103,
                [[(r[0], 100 * r[j + 1]) for r in AFTER]],
                (-8, 12),
                yr,
                [-8, -4, 0, 4, 8, 12] if j else [],
                yt,
                k,
                [c],
            )
            label(1034, y + 57, f"{100 * AFTER[k][j + 1]:.3f}%", 52, c, "t", "r")
            label(1034, y + 6, name, 21, TXT, "r", "r")
        label(390, 518, "Detector cut  κτ", 21, TXT, "r", "m")
        label(1033, 515, f"Cut  {AFTER[k][0]:.1f}", 23, WHITE, "b", "r")
        take(
            "Cut 6.6 minimizes the physical error rate."
            if t < 6
            else "Cut -0.4 gives a lower logical failure rate."
        )
    else:
        head(kicker, "Why the detector record matters", 2)
        label(63, 161, "LOGICAL FAILURE", 20, TXT, "m")
        for j, (xx, cap, c, vals) in enumerate(
            [
                (66, "Labels visible", TEAL, [0.0227165905, 0.0191540938]),
                (591, "Labels hidden", AMBER, [0.02546, 0.02885]),
            ]
        ):
            label(xx, 226, cap, 30, c, "t")
            for i, cut in enumerate([6.6, -0.4]):
                v = vals[i]
                num_band(
                    xx,
                    324 + i * 109,
                    435,
                    f"{v * 100:.3f}%",
                    v / 0.03,
                    c if v == min(vals) else TXT,
                    f"Cut {cut:.1f}",
                    ease((t - 12.2 - 0.65 * i - 1.3 * j) / 1.15),
                )
        line(558, 202, 558, 483)
        take("Hiding early, late and no-click labels reverses the preference.")
    transition(t, [12])


# Data from coupler-atlas-preview/index.html, DATA.curves (32 ns, 96 ns).
means = [
    [100 * sum(r[m + 1] for r in data if 0 < abs(r[0]) < 3) / 120 for data in COUPLER]
    for m in range(3)
]
assert [[round(v, 3) for v in row] for row in means] == [
    [0.230, 0.405],
    [0.158, 0.154],
    [0.368, 0.754],
]


def coupler(t):
    m = floor(t / 6)
    z = t - 6 * m
    head(
        "CONTROLLED-Z SIMULATION     /     COUPLER DRIFT",
        [
            "Keep the calibrated phases fixed",
            "Recalibrate at every frequency offset",
            "Add relaxation and dephasing",
        ][m],
        m,
    )
    cols = [TEAL, AMBER]
    line(743, 151, 743, 502)
    label(103, 166, "Gate infidelity (%)", 22, WHITE, "b")
    label(789, 166, "Mean over 120 offsets", 22, WHITE, "b")
    top = [1.4, 0.6, 1.8][m]
    yt = [[0, 0.4, 0.8, 1.2], [0, 0.2, 0.4, 0.6], [0, 0.6, 1.2, 1.8]][m]
    series = [[(a[0], a[m + 1] * 100) for a in data] for data in COUPLER]
    j = round((len(series[0]) - 1) * ease((z - 0.45) / 4.8))
    graph(
        103, 213, 586, 240, series, (-3, 3), (0, top), list(range(-3, 4)), yt, j, cols
    )
    label(406, 514, "Frequency offset (MHz)", 21, TXT, "r", "m")
    for i, (length, c, v) in enumerate(zip([32, 96], cols, means[m])):
        y = 229 + 140 * i
        line(791, y, 829, y, c, 4)
        label(847, y, f"{length} ns", 23, WHITE, "b")
        label(789, y + 56, f"{v:.3f}%", 47, c, "t")
        rect(791, y + 100, 1061, y + 109, HAIR, 4)
        k = ease((z - 0.1 - i * 0.28) / 1.25)
        if k > 0.01:
            rect(791, y + 100, 791 + 270 * k * v / max(means[m]), y + 109, c, 4)
    take(
        [
            "The shorter pulse has lower mean infidelity across the sweep.",
            "Knowing the drift gives the longer pulse a narrow lead.",
            "With fixed phases and added noise, the shorter pulse wins.",
        ][m]
    )
    transition(t, [6, 12])


# Poster time, function, timed descriptions. All percentages are already rounded.
FILMS = {
    "after-the-click": (
        9.4,
        after,
        [
            (0, 6, "Cut 6.6 gives the lowest physical Z error, 3.808%."),
            (
                6,
                12,
                "Cut -0.4 minimizes logical failure at 1.915% despite higher physical error.",
            ),
            (12, 18, "Hiding detector labels reverses which cut performs better."),
        ],
    ),
    "coupler-atlas-preview": (
        2.45,
        coupler,
        [
            (
                0,
                6,
                "With fixed phases, the 32 ns pulse has lower mean gate infidelity.",
            ),
            (6, 12, "Recalibrating at each offset gives the 96 ns pulse a small lead."),
            (
                12,
                18,
                "With fixed phases and added noise, the 32 ns pulse performs better.",
            ),
        ],
    ),
}


def frame(fn, t):
    global im, dc
    im = BASE.copy()
    dc = ImageDraw.Draw(im)
    fn(t)
    return im.resize((W, H), Image.Resampling.BOX)


def render(name, preview):
    poster, fn, captions = FILMS[name]
    frame(fn, poster).save(HERE / (name + ".webp"), quality=92, method=6)
    lines = ["WEBVTT", ""]
    for a, b, words in captions:
        lines.extend([f"00:00:{a:02d}.000 --> 00:00:{b:02d}.000", words, ""])
    (HERE / (name + ".vtt")).write_text("\n".join(lines) + "\n")
    if preview:
        for a, b, _ in captions:
            frame(fn, b - 0.75).save(HERE / f"test_{fn.__name__}_{a}.png")
        return
    dest = HERE / (name + ".mp4")
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pixel_format",
        "rgb24",
        "-s",
        f"{W}x{H}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-threads",
        "2",
        "-crf",
        "19",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "-an",
        str(dest),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as p:
        last = None
        for i in range(FPS * 18):
            t = i / FPS
            key = t
            if fn == qec and t > 15:
                key = 15
            if fn == after and (4 < t < 6 or 9 < t < 11.8 or t > 16):
                key = 4 if t < 6 else 9 if t < 12 else 16
            if fn == second and t > 15:
                key = 15
            if key != last:
                raw = frame(fn, t).tobytes()
                last = key
            p.stdin.write(raw)
    if p.returncode:
        raise RuntimeError(name)
    print(name, dest.stat().st_size, flush=True)


if __name__ == "__main__":
    for name in FILMS:
        if len(sys.argv) == 1 or "--preview" in sys.argv or name in sys.argv:
            render(name, "--preview" in sys.argv)
