"""Make five silent, 15-second research films, posters and English WebVTT files.

Run python render.py or pass one or more project slugs. Requires Python 3.11+,
Pillow, NumPy, ffmpeg with x264 and fontconfig. Install Inter for the intended
typography. The two teaser films also need files from public GitHub repos.
Place these in originals/ under the current working directory.

chen-Quantum/measurement-learning-teaser/media/demo1.mp4
chen-Quantum/qtcl-video-teaser/media/demo{1,3,4}_{before,after}.mp4

The QEGK numbers are from chen-Quantum/qegk-vision, controlled synthetic
study. QIFM and QWO show illustrative examples of the equations in those
projects' public READMEs. No learned parameters or empirical results are
implied by the two examples. The previews show existing public footage only.
"""

import math
import subprocess as sp
import sys
from functools import cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageColor, ImageDraw, ImageFont

W, H, SCALE, FPS, DURATION = 960, 540, 2, 24, 15
WHITE, FADE, DIM = "#f2f7fb", "#afc2d8", "#67839d"
TEAL, GOLD, LILAC = "#62e5cd", "#ffb284", "#b5a4ff"
INK, RULE, DARK = "#0a1729", "#2e475f", "#11263c"
PI = math.pi
CIRCLE = math.tau
COS, SIN = math.cos, math.sin


@cache
def font_path(weight):
    query = {
        "main": "Inter:style=Bold",
        "body": "Inter:style=Regular",
        "mono": "DejaVu Sans Mono",
    }[weight]
    return sp.check_output(["fc-match", "-f", "%{file}", query], text=True)


@cache
def face(size, weight):
    return ImageFont.truetype(font_path(weight), size * SCALE)


def ease(t, a, b):
    x = min(1, max(0, (t - a) / (b - a)))
    return x * x * (3 - 2 * x)


def mix(a, b, s):
    return tuple(
        round(x * (1 - s) + y * s)
        for x, y in zip(ImageColor.getrgb(a), ImageColor.getrgb(b))
    )


def scale(points):
    return tuple(round(x * SCALE) for x in points)


@cache
def backdrop():
    y, x = np.mgrid[0:H:2, 0:W:2]
    g = np.exp(-((x - 260) ** 2 + (y - 225) ** 2) / 113000)
    v = np.exp(-((x - 700) ** 2 + (y - 330) ** 2) / 84200)
    data = np.stack(
        [9 + 3 * g + 9 * v, 21 + 16 * g + 5 * v, 38 + 18 * g + 18 * v], axis=-1
    )
    return Image.fromarray(data.astype("uint8")).resize((W * SCALE, H * SCALE))


class Frame:
    def __init__(self, heading, section, context, t):
        self.image = backdrop().copy()
        self.pen = ImageDraw.Draw(self.image)
        self.text(45, 42, section, 17, TEAL, "lm", "mono")
        self.text(915, 42, context, 17, FADE, "rm", "mono")
        self.text(43, 86, heading, 36, WHITE, "lm", "main")
        self.line([(45, 122), (915, 122)], RULE, 1)
        self.line([(45, 500), (915, 500)], RULE, 2)
        self.line([(45, 500), (45 + 870 * t / DURATION, 500)], TEAL, 2)

    def line(self, p, color, w=1.5):
        self.pen.line(
            [scale(v) for v in p], fill=color, width=round(w * SCALE), joint="curve"
        )

    def circle(self, x, y, r, c, fill=False, w=1.5):
        self.pen.ellipse(
            scale((x - r, y - r, x + r, y + r)),
            fill=c if fill else None,
            outline=c,
            width=round(w * SCALE),
        )

    def rect(self, x, y, w, h, c, r=3):
        self.pen.rounded_rectangle(
            scale((x, y, x + w, y + h)), radius=round(r * SCALE), fill=c
        )

    def text(self, x, y, label, size=20, col=WHITE, anchor="mm", weight="body"):
        f = face(size, weight)
        coords = scale((x, y))
        box = self.pen.textbbox(coords, label, font=f, anchor=anchor)
        assert min(box) > 0 and box[2] < W * SCALE and box[3] < H * SCALE, (label, box)
        self.pen.text(coords, label, font=f, anchor=anchor, fill=col)

    def note(self, label):
        self.text(480, 462, label, 22, WHITE)

    def clip(self, img, x, y, size):
        self.image.paste(
            img.resize((size * SCALE, size * SCALE), Image.Resampling.BICUBIC),
            scale((x, y)),
        )

    def finish(self):
        return self.image.resize((W, H), Image.Resampling.BILINEAR)


def sample_shape(f, x, y, points, r, angle, col, mirror=1):
    for u, v in points:
        corners = []
        for a, b in ((-1, -1), (-1, 1), (1, 1), (1, -1)):
            p, q = (u + 0.448 * a) * r * mirror, (v + 0.448 * b) * r
            corners.append(
                scale(
                    (
                        x + p * COS(angle) - q * SIN(angle),
                        y + q * COS(angle) + p * SIN(angle),
                    )
                )
            )
        f.pen.polygon(corners, fill=col)


def vision(t):
    f = Frame(
        "When should a classifier ignore rotation?",
        "QEGK VISION   /   D4 POOLING",
        "SYNTHETIC TEST SET",
        t,
    )
    f.line([(480, 150), (480, 419)], RULE)
    L = [(-2, i) for i in range(-2, 3)] + [(i, 2) for i in range(-1, 3)]
    bar = [(i, 0) for i in range(-2, 3)]
    angle = sum(PI / 2 * ease(t, u, u + 1.45) for u in [0.3, 2.6, 4.9, 7.2, 9.5, 11.8])
    k = max(0, min(7, int(t / 1.05)))
    for j, (cx, points, color, task, score) in enumerate(
        [(258, L, TEAL, "Shape", "99.06%"), (702, bar, GOLD, "Orientation", "50.00%")]
    ):
        f.text(cx, 157, task, 23, WHITE, "mm", "main")
        # Each row shows the four rotations of a shape or of its mirror.
        f.circle(cx - 119, 259, 68, RULE)
        f.circle(cx - 119, 259, 61, RULE, False, 0.7)
        sample_shape(
            f,
            cx - 119,
            259,
            points,
            16.5,
            angle,
            color,
            1,
        )
        for n in range(8):
            x, y = cx - 10 + (n % 4) * 54, 232 + 54 * (n // 4)
            highlight = 1 if n == k else 0.7 if n < k else 0.24
            f.rect(
                x - 23, y - 23, 46, 46, mix(DARK, color, 0.13 if n == k else 0.015), 5
            )
            sample_shape(
                f,
                x,
                y,
                points,
                6.5,
                n % 4 * PI / 2,
                mix(INK, color, highlight),
                1 if n < 4 else -1,
            )
        f.text(cx - 119, 353, "Input", 18, FADE)
        f.text(cx + 70, 353, "Eight views", 18, FADE)
        f.text(cx, 399, score + "   pooled accuracy", 23, color, "mm", "main")
    f.note(
        "Both kernels pool all eight symmetries of a square."
        if t < 5
        else "A rotated L is still an L. A horizontal bar can turn vertical."
        if t < 10
        else "The paired bars share a prediction but have opposite labels."
    )
    return f.finish()


def loss(x):
    return 0.29 * (x * x - 2.1) ** 2 + 0.42 * (x + 1.6) + 0.08


def wave(t):
    f = Frame(
        "How phase changes a search distribution",
        "QWO   /   GRID SEARCH",
        "ILLUSTRATIVE MODEL",
        t,
    )
    # Exact unitary mixer I + (exp(i a)-1)|u><u| with u the flat state.
    grid = np.linspace(-2.25, 2.25, 23)
    a = np.exp(-0.6j * loss(grid) * ease(t, 0.4, 4.6))
    a = a + (np.exp(1.2j * ease(t, 5.1, 9.5)) - 1) * np.mean(a)
    p = abs(a) ** 2 / len(a)
    assert abs(p.sum() - 1) < 1e-12
    x = lambda q: 540 + 154 * q
    y = lambda q: 262 - 27 * loss(q)
    xs = np.linspace(-2.25, 2.25, 300)
    f.line([(x(q), y(q)) for q in xs], GOLD, 3)
    for yy, tag, c in [
        (209, "Loss", GOLD),
        (305, "Phase", LILAC),
        (390, "Probability", TEAL),
    ]:
        f.text(44, yy, tag, 20, c, "lm", "main")
    f.line([(177, 269), (903, 269)], RULE, 1)
    f.line([(177, 429), (903, 429)], RULE, 1)
    sample = 6
    for i, (q, phi, d) in enumerate(zip(grid, np.angle(a), p)):
        xx = x(q)
        col = GOLD if i == sample and t >= 10 else TEAL
        f.line([(xx, y(q) + 8), (xx, 267)], RULE, 1)
        f.circle(xx, y(q), 3, GOLD, True)
        f.circle(xx, 305, 11.5, RULE)
        dx, dy = 9 * SIN(phi), 9 * COS(phi)
        f.line([(xx, 305), (xx + dx, 305 - dy)], LILAC, 2)
        f.circle(xx + dx, 305 - dy, 2.5, LILAC, True)
        h = 94 * d / 0.11
        f.rect(xx - 9.8, 429 - h, 19.6, h, col, 3)
    if t >= 10:
        # A representative draw followed by real local gradient descent.
        q = grid[sample]
        path = [q]
        for _ in range(9):
            q -= 0.12 * (1.16 * q * (q * q - 2.1) + 0.42)
            path.append(q)
        v = float(np.interp(ease(t, 10.8, 14.0) ** 1.7 * 9, range(10), path))
        f.circle(x(v), y(v), 10, WHITE, False, 2.5)
        f.circle(x(v), y(v), 5, WHITE, True)
        f.text(x(v), y(v) - 33, "Refine", 18, WHITE, "mm", "main")
    f.note(
        "Loss rotates each phase. Sampling probabilities stay flat."
        if t < 5
        else "Mixing the amplitudes redistributes probability across the grid."
        if t < 10
        else "A local search refines one sampled point on the curve."
    )
    return f.finish()


def interference(t):
    f = Frame(
        "Three snapshots of an evolving state",
        "QIFM   /   TIME EVOLUTION",
        "TWO-LEVEL EXAMPLE",
        t,
    )
    # Example H = sigma_y / 2, state starts at the north pole.
    # The time variable u runs from 0 to 1 over a 2 pi rotation.
    u = min(1, t / 11.5)
    center = (214, 282)
    r = 121
    f.circle(*center, r, RULE, False, 2)

    def project(x, y, z):
        return (
            214 + r * (0.8 * x - 0.6 * y),
            282 - r * (0.89 * z - 0.456 * (0.6 * x + 0.8 * y)),
        )

    def state(v):
        return project(SIN(CIRCLE * v), 0, COS(CIRCLE * v))

    vs = np.linspace(0, 1, 151)
    f.line([project(COS(CIRCLE * v), SIN(CIRCLE * v), 0) for v in vs], RULE, 1.3)
    f.line([project(0, COS(CIRCLE * v), SIN(CIRCLE * v)) for v in vs], RULE, 1.3)
    f.line([state(v) for v in vs], DIM, 1.5)
    f.line([state(v) for v in u * vs], TEAL, 3)
    f.line([center, state(u)], WHITE, 3)
    f.circle(*state(u), 8, TEAL, True)
    f.circle(*center, 3, WHITE, True)
    f.text(214, 140, "0", 17, FADE)
    f.text(214, 423, "1", 17, FADE)
    times = [0.125, 0.38, 0.68]
    p = lambda v: COS(PI * v) ** 2
    x = lambda v: 423 + 463 * v
    y = lambda prob: 382 - 179 * prob
    for prob in [0, 0.5, 1]:
        f.line([(x(0), y(prob)), (x(1), y(prob))], RULE)
        f.text(406, y(prob), f"{prob:g}", 17, FADE, "rm", "mono")
    f.text(424, 160, "Projection onto state 0", 20, TEAL, "lm", "main")
    f.text(887, 413, "Evolution time", 17, FADE, "rm")
    f.line([(x(v), y(p(v))) for v in vs], DIM)
    f.line([(x(v), y(p(v))) for v in vs * u], TEAL, 3)
    for n, s in enumerate(times):
        seen = u >= s
        col = GOLD if seen else DIM
        f.line([(x(s), y(0)), (x(s), y(1))], mix(INK, col, 0.35), 1)
        f.circle(x(s), y(p(s)), 6, col, True)
        f.text(
            x(s), y(p(s)) - 26, f"{p(s):.2f}" if seen else "?", 18, col, "mm", "mono"
        )
        if seen:
            f.circle(*state(s), 5, col, True)
    f.circle(x(u), y(p(u)), 6, WHITE, True)
    f.note(
        "The simulated state rotates while its norm stays fixed."
        if t < 5
        else "Each orange point records one projection of the state."
        if t < 10
        else "The classifier weights these snapshots to form class scores."
    )
    return f.finish()


@cache
def frames(name):
    raw = sp.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-threads",
            "1",
            "-i",
            f"originals/{name}.mp4",
            "-pix_fmt",
            "rgb24",
            "-f",
            "rawvideo",
            "-",
        ]
    )
    size = 256 * 256 * 3
    assert len(raw) == size * (32 if name == "demo1" else 14)
    return [
        Image.frombytes("RGB", (256, 256), raw[i : i + size])
        for i in range(0, len(raw), size)
    ]


def sequence(t):
    f = Frame(
        "Comparing motion frame by frame",
        "TEMPORAL CONTROL   /   PUBLIC DEMOS",
        "SYNCHRONIZED PAIRS",
        t,
    )
    k = int(t / 5)
    demo = (1, 3, 4)[k]
    n = min(13, int(t % 5 * 14 / 5))
    for xx, tag, col in [(51, "before", GOLD), (407, "after", TEAL)]:
        f.text(xx, 149, tag.title(), 19, col, "lm", "main")
        f.clip(frames(f"demo{demo}_{tag}")[n], xx, 171, 302)
    f.text(757, 193, "DEMO", 17, FADE, "lm", "mono")
    f.text(755, 241, f"0{demo}", 53, WHITE, "lm", "main")
    f.text(757, 309, "FRAME", 17, FADE, "lm", "mono")
    f.text(755, 346, f"{n + 1:02d} / 14", 25, TEAL, "lm", "mono")
    for i in range(14):
        f.rect(757 + 11 * i, 380, 7, 20, TEAL if i <= n else RULE, 2)
    f.text(757, 459, "Slow replay", 18, FADE, "lm")
    return f.finish()


def measurement(t):
    f = Frame(
        "How the visual pattern builds up",
        "MEASUREMENT LEARNING   /   PUBLIC PREVIEW",
        "SLOW REPLAY",
        t,
    )
    record = frames("demo1")
    n = min(31, int(t * 32 / 13))
    f.clip(record[n], 51, 144, 338)
    f.text(438, 185, "Source frame", 21, FADE, "lm", "body")
    f.text(913, 185, f"{n + 1:02d} / 32", 30, TEAL, "rm", "mono")
    for i in range(32):
        f.rect(
            441 + i * 14.7, 227, 10, 28 if i == n else 13, TEAL if i <= n else RULE, 2
        )
    for j, k in enumerate([0, 15, 31]):
        xx = 441 + j * 165
        f.clip(record[k], xx, 285, 139)
        f.text(xx + 70, 455, f"Frame {k + 1}", 18, WHITE if k <= n else FADE)
    return f.finish()


# Start time, end time, descriptive cue. No audio track.
films = {
    "qegk-vision": (
        vision,
        7.12,
        [
            (0, 5, "An L and a bar rotate through the symmetries of a square."),
            (
                5,
                10,
                "Rotating the L preserves its label. Turning the bar changes its orientation.",
            ),
            (
                10,
                15,
                "Both pooled kernels score 99.06% on shape and 50% on orientation.",
            ),
        ],
    ),
    "qwave-opt": (
        wave,
        10.7,
        [
            (
                0,
                5,
                "The loss changes the phases of a uniform distribution of amplitudes.",
            ),
            (
                5,
                10,
                "Mixing changes the sampling probabilities on this illustrative grid.",
            ),
            (
                10,
                15,
                "A white dot follows a local search from a sampled point toward a minimum.",
            ),
        ],
    ),
    "qifm": (
        interference,
        10.5,
        [
            (
                0,
                5,
                "A two-level state rotates. A curve tracks the population of state zero.",
            ),
            (5, 10, "Three orange markers record the projection at selected times."),
            (10, 15, "The model combines the snapshots into class scores."),
        ],
    ),
    "qtcl-video-teaser": (
        sequence,
        1.7,
        [
            (
                0,
                5,
                "Demo 1. A cat fills both views. Before is on the left, after on the right.",
            ),
            (5, 10, "Demo 3. A cup moves across both views in slow replay."),
            (
                10,
                15,
                "Demo 4. The cratered surface moves through 14 synchronized frames.",
            ),
        ],
    ),
    "measurement-learning-teaser": (
        measurement,
        10.9,
        [
            (
                0,
                5,
                "A bright spot appears against a dark field. Three reference frames remain on the right.",
            ),
            (5, 10, "More points appear as the slowed sequence passes its midpoint."),
            (
                10,
                15,
                "The last view contains clusters of light. The preview ends at frame 32.",
            ),
        ],
    ),
}


def render(name, poster_only):
    draw, hero, cues = films[name]
    draw(hero).save(f"{name}.webp", quality=91, method=6)
    cue_text = "".join(
        f"\n00:00:{a:02d}.000 --> 00:00:{b:02d}.000\n{line}\n" for a, b, line in cues
    )
    Path(f"{name}.vtt").write_text("WEBVTT\n" + cue_text, encoding="utf8")
    if poster_only:
        return
    output = Path(f"{name}.mp4")
    args = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-f",
        "rawvideo",
        "-s",
        f"{W}x{H}",
        "-r",
        str(FPS),
        "-pix_fmt",
        "rgb24",
        "-i",
        "-",
        "-an",
        "-c:v",
        "libx264",
        "-threads",
        "2",
        "-preset",
        "medium",
        "-crf",
        "25" if name == "qtcl-video-teaser" else "23",
        "-g",
        "120" if name == "qtcl-video-teaser" else "72",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(output),
    ]
    with sp.Popen(args, stdin=sp.PIPE) as proc:
        for i in range(FPS * DURATION):
            proc.stdin.write(draw(i / FPS).tobytes())
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError(name)
    print(name, output.stat().st_size, flush=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    for name in [a for a in args if a != "--posters"] or films:
        render(name, "--posters" in args)
