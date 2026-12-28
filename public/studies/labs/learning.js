// Public results are transcribed from the linked study files. The small models
// below are stand-alone teaching examples. No training or remote calls occur.
const ink = '#13283a',
  teal = '#157568',
  rust = '#b74e28',
  violet = '#6355a6'
const grid = '#cedbd9',
  muted = '#486071'
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
const percent = (x) => (100 * x).toFixed(2) + '%'
const line = (x, y, u, v, c = grid, w = 1, dash = '') =>
  `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash || 'none'}"/>`
const box = (x, y, w, h, c, r = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const label = (x, y, text, color = ink, anchor = 'start', size = 13, weight = 550) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}">${text}</text>`
const dot = (x, y, c, r = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="1.5"/>`
const path = (xy, c, dash = '') =>
  `<polyline points="${xy.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash || 'none'}"/>`
const slider = (id, text, min, max, step, value) =>
  `<label style="flex:1 1 194px;min-width:0;max-width:375px"><span style="display:flex;justify-content:space-between;gap:8px">${text}<output data-value="${id}"></output></span><input aria-label="${text}" type="range" data-input="${id}" min="${min}" max="${max}" step="${step}" value="${value}" style="width:100%;accent-color:${teal}"></label>`
const buttons = (id, name, choices) =>
  `<div role="group" aria-label="${name}" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${choices.map((c, i) => `<button type="button" data-input="${id}" value="${i}" aria-pressed="${!i}">${c}</button>`).join('')}</div>`

function plot(el, controls, draw, foot = '') {
  el.innerHTML = `<div class="controls" style="align-items:center">${controls}</div>
    <div style="margin:20px 0 12px;width:100%" data-figure></div>
    <div class="readout" aria-live="polite" aria-atomic="true"></div>${foot}`
  const host = el.querySelector('[data-figure]')
  const input = (key) =>
    +el.querySelector(`[data-input="${key}"]:is(input,[aria-pressed="true"])`).value
  const output = (key, value) => {
    el.querySelector(`[data-value="${key}"]`).textContent = value
  }
  let width
  function paint() {
    width = host.clientWidth
    const w = Math.max(260, width)
    const [height, graphic, summary, alt] = draw(w, input, output)
    host.innerHTML = `<svg class="plot" viewBox="0 0 ${w} ${height}" style="display:block;width:100%;font-variant-numeric:tabular-nums" role="img" aria-label="${alt}">${graphic}</svg>`
    el.querySelector('.readout').innerHTML = summary
  }
  el.querySelectorAll('button[data-input]').forEach((b) =>
    b.addEventListener('click', () => {
      b.parentNode
        .querySelectorAll('button')
        .forEach((btn) => btn.setAttribute('aria-pressed', String(btn === b)))
      paint()
    }),
  )
  el.querySelectorAll('input[data-input]').forEach((r) => r.addEventListener('input', paint))
  paint()
  new ResizeObserver(() => {
    if (width !== host.clientWidth) paint()
  }).observe(host)
}

const note = (code, anchor, text) =>
  `<p style="margin:16px 0 0;border-top:1px solid ${grid};padding-top:14px;font-size:.88rem;line-height:1.65;color:${muted}">
    <a style="text-decoration:underline;text-underline-offset:3px;color:${teal}" href="https://github.com/chen-Quantum/${code}/blob/main/outputs/experiments/all_metrics.csv">${anchor}</a>. ${text}</p>`

function vision(el) {
  // Shape has 320 held-out images, orientation has 320 pairs.
  const counts = [
    [254, 317, 259, 317],
    [533, 320, 531, 320],
  ]
  plot(
    el,
    buttons('task', 'Prediction task', ['Shape', 'Orientation']) +
      buttons('glyph', 'Example input', ['L', 'T']),
    (w, get) => {
      const axis = get('task'),
        second = get('glyph'),
        n = axis ? 640 : 320
      const scores = counts[axis].map((x) => x / n)
      const names = axis ? ['Horizontal', 'Vertical'] : ['L', 'T']
      el.querySelectorAll('[data-input="glyph"]').forEach((b, i) => {
        b.textContent = names[i]
      })
      const name = axis ? (second ? 'vertical' : 'horizontal') : second ? 'T' : 'L'
      const rows = w < 445 ? 2 : 1,
        cols = 8 / rows
      const size = Math.min((w - 7 * (cols - 1)) / cols, 73),
        step = w / cols
      const origin = rows * (size + 8) + 42
      const icon = axis ? 'M-13 0 H13' : second ? 'M-12 -12 H12 M0 -12 V12' : 'M-10 -12 V12 H10'
      let svg =
        label(0, 14, `D₄ orbit of ${name === 'L' ? 'an' : 'a'} ${name}${axis ? ' bar' : ''}`) +
        label(w, 14, '8 views', muted, 'end')
      for (let i = 0; i < 8; i++) {
        const x = step * ((i % cols) + 0.5),
          y = 29 + Math.floor(i / cols) * (size + 8) + size / 2
        const c = axis && i % 2 ? rust : teal
        svg +=
          box(x - size / 2, y - size / 2, size, size, c === teal ? '#e0efe9' : '#f9e7dc', 6) +
          `<path d="${icon}" transform="translate(${x} ${y}) scale(${size / 50}) rotate(${90 * (i % 4)}) scale(${i > 3 ? -1 : 1} 1)" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="square"/>`
      }
      svg += label(0, origin + 12, 'Test accuracy') + label(w, origin + 12, `n = ${n}`, muted, 'end')
      const left = w < 440 ? 96 : 116,
        inner = w - left - 65
      ;['RBF', 'RBF + D₄', 'Fidelity', 'Fidelity + D₄'].forEach((name, i) => {
        const y = origin + 29 + i * 33
        const color = i % 2 ? (axis ? rust : teal) : '#566f83'
        svg +=
          label(0, y + 13, name, ink, 'start', w < 440 ? 12 : 13) +
          box(left, y, inner, 17, '#dee5e6') +
          box(left, y, inner * scores[i], 17, color) +
          label(w, y + 13, percent(scores[i]), color, 'end', 13, 700)
      })
      return [
        origin + 159,
        svg,
        axis
          ? 'A quarter turn swaps the labels. Every D₄-invariant classifier must give both members of a pair the same prediction. It gets <strong>one out of two</strong> right.'
          : 'Every view keeps its shape label. Both pooled kernels correctly classified <strong>317 of 320</strong> held-out images across eight synthetic splits. Changing the example changes only the drawing.',
        `Eight views of the same example. RBF accuracy changes from ${percent(scores[0])} to ${percent(scores[1])} and fidelity from ${percent(scores[2])} to ${percent(scores[3])} with pooling.`,
      ]
    },
  )
  // Keep the main plot usable even when the optional image file is unavailable.
  import('./qegk-cases.js').then(module => module.browse(el)).catch(console.warn)
}

function wave(el) {
  const n = 19
  const loss = seq(
    n,
    (i) => 1 - Math.exp(-(((i - 5) / 1.4) ** 2)) - 0.67 * Math.exp(-(((i - 13) / 1.4) ** 2)),
  )
  plot(
    el,
    slider('phase', 'Phase scale', 0, 2, 0.05, 1) +
      buttons('mix', 'Mixing', ['Mixer on', 'Mixer off']),
    (w, get, set) => {
      const eta = get('phase'),
        mix = !get('mix')
      set('phase', eta.toFixed(2) + 'π')
      const re = loss.map((x) => Math.cos(eta * Math.PI * x)),
        im = loss.map((x) => -Math.sin(eta * Math.PI * x))
      const mean = (v) => v.reduce((a, b) => a + b, 0) / n
      const r = mean(re),
        s = mean(im)
      const p = seq(n, (i) => (mix ? ((2 * r - re[i]) ** 2 + (2 * s - im[i]) ** 2) / n : 1 / n))
      const dx = (w - 14) / n,
        x = (i) => 7 + (i + 0.5) * dx
      const y = (i) => 37 + 62 * (1 - loss[i]),
        baseline = 271,
        scale = 111 / 0.32
      let svg =
        label(0, 14, 'Illustrative loss') +
        label(w, 14, '19 candidates', muted, 'end') +
        path(
          seq(n, (i) => [x(i), y(i)]),
          ink,
        ) +
        label(0, 144, 'Sampling probability') +
        label(w, 144, '1/19 uniform', muted, 'end', 12)
      for (let i = 0; i < n; i++) {
        const c = i === 5 ? teal : i === 13 ? rust : '#91a9b8'
        svg += box(x(i) - 0.37 * dx, baseline - scale * p[i], dx * 0.74, scale * p[i], c, 2)
        if (i === 5 || i === 13) {
          svg +=
            dot(x(i), y(i), c, 5) + label(x(i), y(i) + 21, i === 5 ? 'A' : 'B', c, 'middle', 14, 700)
          svg += label(x(i), baseline + 19, i === 5 ? 'A' : 'B', c, 'middle', 14, 700)
        }
      }
      svg +=
        line(0, baseline - scale / n, w, baseline - scale / n, ink, 1.3, '4 4') +
        line(0, baseline, w, baseline)
      const desc =
        !mix || eta === 0
          ? 'The distribution stays uniform.'
          : p[5] < p[13]
            ? 'The deeper minimum A is sampled less often than B at this setting.'
            : 'Try setting the phase scale to 1.50π to reverse the ordering of A and B.'
      return [
        296,
        svg,
        `<strong>A ${percent(p[5])} &nbsp; B ${percent(p[13])}.</strong> ${desc} This toy step starts with equal amplitudes, applies a phase proportional to loss, then optionally reflects each complex amplitude about their mean. It omits local refinement.`,
        `Two loss minima. At A the sampling probability is ${percent(p[5])}. At B it is ${percent(p[13])}.`,
      ]
    },
    note(
      'qwave-opt',
      'Recorded experiment 03',
      'On the 2D Rastrigin function, the best losses for seeds 0 and 1 were 4.892 and 1.013 for QWO, versus 0.241 and 1.038 for random search. Lower is better. QWO used 1,593 and 1,589 evaluations, while random search used 1,312 each time.',
    ),
  )
}

function field(el) {
  plot(
    el,
    slider('time', 'Final time', 0.1, 2, 0.05, 1) + slider('count', 'Snapshots', 1, 8, 1, 4),
    (w, get, set) => {
      const t = get('time'),
        k = get('count'),
        times = seq(k, (i) => ((i + 1) * t) / k)
      set('time', t.toFixed(2))
      set('count', k)
      const a = (t) => Math.sin(Math.PI * t) ** 2,
        b = (t) => Math.sin(2 * Math.PI * t) ** 2
      const x = (t) => 34 + ((w - 46) * t) / 2,
        y = (p) => 224 - 158 * p
      let svg =
        label(0, 14, 'Probability of state 1') +
        line(0, 38, 21, 38, teal, 2.5) +
        label(27, 42, 'H = πX', teal) +
        line(116, 38, 137, 38, violet, 2.5, '4 4') +
        label(143, 42, 'H = 2πX', violet)
      for (const p of [0, 0.5, 1])
        svg += line(x(0), y(p), x(2), y(p)) + label(24, y(p) + 4, p, muted, 'end', 12)
      for (const u of [0, 0.5, 1, 1.5, 2]) svg += label(x(u), 244, u, muted, 'middle', 12)
      for (const u of times) svg += line(x(u), y(0), x(u), y(1), muted, 1, '3 4')
      for (const [fn, c] of [
        [a, teal],
        [b, violet],
      ]) {
        svg += path(
          seq(301, (i) => [x(i / 150), y(fn(i / 150))]),
          c,
          c === violet ? '6 4' : '',
        )
        for (const u of times) svg += dot(x(u), y(fn(u)), c, c === teal ? 6 : 4)
      }
      svg += label(x(1), 265, 'Time', muted, 'middle', 12)
      const gap = times.reduce((total, u) => total + Math.abs(a(u) - b(u)), 0) / k
      return [
        270,
        svg,
        `<strong>Mean absolute gap ${(100 * gap).toFixed(1)} percentage points.</strong> At the last snapshot, the two probabilities are ${percent(a(t))} and ${percent(b(t))}. This toy system starts in |0⟩. The two Pauli X generators rotate it at different rates. Set the final time to 1 and try a single snapshot to see both paths end at the same value. The trained classifier uses learned projections and weights.`,
        `Probability trajectories under two generators. Average absolute gap at ${k} snapshots is ${(100 * gap).toFixed(1)} percentage points.`,
      ]
    },
    note(
      'qifm',
      'Recorded experiment 01',
      'With 20 training examples on 2D XOR, QIFM classified 27 and 23 of 32 test examples correctly on seeds 0 and 1. The RBF SVM classified 28 and 27 correctly.',
    ),
  )
}

function measurement(el) {
  // For a pure state (sin θ, 0, cos θ), Var(X) = cos² θ, Var(Z) = sin² θ.
  plot(
    el,
    slider('shots', 'Copies for X', 1, 99, 1, 50) + slider('angle', 'Bloch angle', 0, 90, 1, 22),
    (w, get, set) => {
      const n = get('shots'),
        theta = (get('angle') * Math.PI) / 180
      set('shots', n)
      set('angle', get('angle') + '°')
      const vx = Math.cos(theta) ** 2,
        vz = Math.sin(theta) ** 2
      const risk = (i) => vx / i + vz / (100 - i)
      const best = seq(99, (i) => i + 1).reduce((p, i) => (risk(i) < risk(p) ? i : p))
      const x = (i) => 36 + ((w - 50) * (i - 1)) / 98,
        y = (r) => 245 - (132 * (Math.log10(r) + 2)) / 2
      let svg =
        label(0, 14, `X · ${n} copies`, teal) + label(w, 14, `Z · ${100 - n} copies`, violet, 'end')
      for (let i = 0; i < 100; i++) {
        const dx = w / 25
        svg += box(
          (i % 25) * dx + 1,
          26 + Math.floor(i / 25) * 11,
          dx - 2,
          8,
          i < n ? teal : violet,
          2,
        )
      }
      svg += label(0, 95, 'Total MSE') + label(w, 95, 'Log scale', muted, 'end', 12)
      for (const p of [1, 0.1, 0.01])
        svg += line(x(1), y(p), x(99), y(p)) + label(29, y(p) + 4, p, muted, 'end', 12)
      for (const i of [1, 25, 50, 75, 99]) svg += label(x(i), 265, i, muted, 'middle', 12)
      svg += label(x(50), 287, 'Copies for X', muted, 'middle', 12)
      svg += path(
        seq(99, (i) => [x(i + 1), y(risk(i + 1))]),
        ink,
      )
      svg +=
        line(x(n), y(risk(n)), x(n), 245, rust, 1.4, '4 3') +
        dot(x(best), y(risk(best)), teal, 7) +
        dot(x(n), y(risk(n)), rust, 4.5)
      return [
        293,
        svg,
        `<strong style="color:${rust}">Your error ${risk(n).toFixed(4)}.</strong> <strong style="color:${teal}">Minimum ${risk(best).toFixed(4)} at ${best} X and ${100 - best} Z.</strong> This textbook example uses 100 independent copies of a pure state in the XZ plane. For angle θ measured from +Z, the total mean squared error is cos²(θ)/n<sub>X</sub> + sin²(θ)/n<sub>Z</sub>. Choosing the optimal split here requires knowing θ. This illustrates the budget constraint independently of the private method.`,
        `Independent X and Z measurements. Total mean squared error ${risk(n).toFixed(4)}, minimized at ${best} measurements on X.`,
      ]
    },
  )
}

function temporal(el) {
  // Both public sources contain 14 square frames at 8 fps. Hold the video
  // elements paused and seek to the middle of the requested frame on both.
  const before = new URL('./demo1_before.mp4', import.meta.url).href
  const after = new URL('./demo1_after.mp4', import.meta.url).href
  el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:24px">
    <div style="max-width:350px;flex:1 1 260px;min-width:0">
      <div style="display:flex;justify-content:space-between;font-size:.85rem;font-weight:600;margin-bottom:8px"><span>Before</span><span>After</span></div>
      <canvas width="256" height="256" style="border-radius:6px;width:100%;aspect-ratio:1;display:block;background:${ink}" role="img" aria-label="A split view of the same cat in two versions of the published clip."></canvas>
    </div>
    <div class="controls" style="display:grid;gap:20px;flex:1 1 220px;min-width:0;max-width:350px">
      ${slider('frame', 'Frame', 1, 14, 1, 6)}
      ${slider('split', 'Divider', 0, 100, 1, 50)}
      <button type="button" style="justify-self:start">Play slowly</button>
      <div class="readout" style="font-size:.88rem">Playback runs at half speed. Compare the edges of the eyes and the texture of the fur.</div>
    </div></div>`
  const frame = el.querySelector('[data-input="frame"]')
  const split = el.querySelector('[data-input="split"]')
  const btn = el.querySelector('button')
  const canvas = el.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const tracks = [before, after].map((src) => {
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.src = src
    return video
  })
  let playing = false,
    busy = false,
    failed = false,
    timer,
    drawn = 0
  const output = (name, val) => {
    el.querySelector(`[data-value="${name}"]`).textContent = val
  }
  function pause() {
    playing = false
    btn.textContent = 'Play slowly'
    clearTimeout(timer)
  }
  function unavailable() {
    if (failed) return
    failed = true
    pause()
    frame.disabled = split.disabled = btn.disabled = true
    canvas.parentElement.hidden = true
    el.querySelector('.readout').innerHTML =
      `This browser could not load the comparison. Open the original clips <a style="text-decoration:underline" href="${before}">before</a> and <a style="text-decoration:underline" href="${after}">after</a>.`
  }
  function draw() {
    output('split', split.value + '%')
    if (!drawn || busy || failed) return
    const x = Math.round((256 * split.value) / 100)
    ctx.drawImage(tracks[0], 0, 0, 256, 256)
    if (x < 256) ctx.drawImage(tracks[1], x, 0, 256 - x, 256, x, 0, 256 - x, 256)
    if (x > 0 && x < 256) {
      ctx.fillStyle = '#fff'
      ctx.fillRect(x - 1, 0, 2, 256)
    }
    canvas.setAttribute(
      'aria-label',
      `Cat comparison, frame ${drawn} of 14. Before on the left occupies ${split.value} percent.`,
    )
  }
  function queue() {
    clearTimeout(timer)
    if (!playing) return
    timer = setTimeout(() => {
      if (+frame.value === 14 || !el.isConnected || document.hidden) return pause()
      frame.value = +frame.value + 1
      sync()
    }, 250)
  }
  async function sync() {
    output('frame', frame.value + ' / 14')
    if (failed || busy || tracks.some((v) => v.readyState < 1)) return
    if (drawn === +frame.value) return queue()
    busy = true
    const target = +frame.value
    try {
      await Promise.all(
        tracks.map(
          (video) =>
            new Promise((resolve) => {
              video.addEventListener('seeked', resolve, { once: true })
              video.currentTime = (target - 0.5) / 8
            }),
        ),
      )
      drawn = target
      busy = false
      if (drawn !== +frame.value) return sync()
      draw()
      queue()
    } catch {
      unavailable()
    }
  }
  frame.addEventListener('input', () => {
    pause()
    sync()
  })
  split.addEventListener('input', draw)
  btn.addEventListener('click', () => {
    if (playing) return pause()
    if (+frame.value === 14) frame.value = 1
    playing = true
    btn.textContent = 'Pause'
    sync()
  })
  tracks.forEach((v) => {
    v.addEventListener('error', unavailable, { once: true })
    v.addEventListener('loadedmetadata', sync, { once: true })
    v.load()
  })
  draw()
  sync()
}

export const labs = {
  'qegk-vision': vision,
  'qwave-opt': wave,
  qifm: field,
  'qmeasure-flow': measurement,
  'qtcl-video-teaser': temporal,
}
