// Project-specific controls. All examples use public data or identified teaching models.
const ink = '#13283a',
  teal = '#157568',
  rust = '#b74e28',
  violet = '#6355a6'
const line = '#c4d3d0',
  muted = '#536770'
const seq = (n) => Array.from({ length: n }, (_, i) => i)
const svg = (w, h, label, elements) =>
  `<svg class="plot" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" fill="${ink}">${elements}</svg>`
const text = (x, y, content, anchor = 'start', color = ink, size = 14) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}">${content}</text>`
const select = (name, label, options, initial = 0) =>
  `<label>${label}<select name="${name}">${options.map((o, i) => `<option value="${i}"${initial === i ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`
const styles = `
  .sci-twin {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,272px),1fr));gap:clamp(12px,3vw,32px);align-items:center;margin:24px 0}
  .sci-twin > * {min-width:0}
  .sci-lab .controls {align-items:end}
  .sci-lab .controls label {max-width:100%;min-width:0}
  .sci-lab svg {display:block;font-family:inherit;font-weight:500;font-variant-numeric:tabular-nums}
  .sci-lab input[type=range] {margin-inline:0;min-width:0;width:100%}
  .sci-lab select {max-width:100%;min-width:0}
  .sci-lab .sci-legend {color:${muted};font-size:13px;line-height:1.55;margin:12px 0 0}
  .sci-lab .sci-chart {margin-inline:auto;width:100%;max-width:420px}
  .sci-lab .sci-detail {font-size:15px;line-height:1.55;color:${ink};font-variant-numeric:tabular-nums}
  .sci-lab .sci-detail strong {color:${teal};font-weight:650}
  .sci-bars {display:grid;gap:15px;margin:18px 0}
  .sci-bars > div {display:grid;grid-template-columns:1fr auto;align-items:center;gap:7px;font-size:14px}
  .sci-bars .rail {grid-column:1/-1;height:11px;background:#dde6e2;border-radius:4px;overflow:hidden}
  .sci-bars .rail span {display:block;height:100%;border-radius:4px}
  .sci-lab .sci-graph {position:relative;max-width:320px;margin:auto;width:100%}
  .sci-graph button {display:grid;place-items:center;position:absolute;transform:translate(-50%,-50%);width:clamp(39px,16%,48px);aspect-ratio:1;border-radius:50%;background:white;cursor:pointer;color:${ink};font-weight:700;font-size:16px;border:2px solid #819b97}
  .sci-graph button:hover {box-shadow:0 0 0 4px #15756820}
  .sci-graph button[aria-pressed=true] {background:${teal};color:white;border-color:${teal}}
  .sci-graph button:focus-visible {outline:3px solid ${rust};outline-offset:4px}
  .sci-frames {display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .sci-frames > div {display:grid;gap:7px;text-align:center;font-size:13px;line-height:1.3}
  .sci-sequence {aspect-ratio:1;border-radius:6px;background-image:url('/studies/labs/sequence.webp');background-size:600% 600%;background-repeat:no-repeat}
  .sci-lab .sci-log {display:grid;margin:0;gap:0;font-size:14px;line-height:1.4}
  .sci-log div {padding:10px 0;display:grid;grid-template-columns:minmax(68px,0.4fr) 1fr;gap:12px;border-top:1px solid ${line}}
  .sci-log dd, .sci-log dt {margin:0}
  .sci-log dd {font-weight:600;text-align:right;overflow-wrap:anywhere}
  .sci-log dd small {display:block;font-weight:500;font-size:12px}
`

function init(el, controls, visual) {
  el.classList.add('sci-lab')
  if (!document.getElementById('sci-lab-style')) {
    const style = document.createElement('style')
    style.id = 'sci-lab-style'
    style.textContent = styles
    document.head.appendChild(style)
  }
  el.innerHTML = `<div class="controls">${controls}</div>
    <div class="sci-twin">${visual}</div>
    <p class="readout" role="status" aria-atomic="true"></p>`
  return (selector) => el.querySelector(selector)
}
const bar = (label, value, color, tag) => `<div><span>${label}</span><b>${tag}</b>
  <div class="rail"><span style="background:${color};width:${100 * value}%"></span></div></div>`

// Mean absolute RGB difference per channel between consecutive frames of the public
// 36-frame preview (media/demo1.mp4), decoded with FFmpeg as 256 x 256 RGB24.
const differences = [
  5.502172, 5.574661, 6.034108, 6.008331, 6.180089, 6.082621, 5.842163, 5.771642, 5.315943, 5.371038,
  4.854345, 4.775965, 4.508901, 4.403214, 4.421031, 4.30309, 4.597148, 4.484716, 4.893305, 4.962301, 5.296722,
  5.264353, 5.600087, 5.760137, 6.181569, 6.358948, 6.652273, 6.724553, 6.303248, 6.202103, 5.640554,
  5.541158, 5.415624, 5.412628, 5.21961,
]

function sequence(el) {
  const $ = init(
    el,
    `<label style="flex:1 1 200px"><span>Clip position <output></output></span>
    <input type="range" min="0" max="100" value="60" step="1" aria-label="Clip position in percent"></label>
    <button type="button">Largest change</button>`,
    `<div class="sci-frames">${['Equal time', 'Equal change']
      .map((s) => `<div><b>${s}</b><div class="sci-sequence" role="img"></div><span></span></div>`)
      .join('')}</div>
    <div class="sci-chart"></div>`,
  )
  const sums = [0]
  for (const d of differences) sums.push(sums.at(-1) + d)
  const peak = differences.indexOf(Math.max(...differences)) + 1
  const update = () => {
    const f = +$('input').value / 100
    const i = Math.round(35 * f)
    const distance = (v) => Math.abs(v / sums.at(-1) - f)
    const j = sums.reduce((best, v, k) => (distance(v) < distance(sums[best]) ? k : best), 0)
    $('output').textContent = `${$('input').value}%`
    el.querySelectorAll('.sci-sequence').forEach((node, k) => {
      const pos = k === 0 ? i : j
      node.style.backgroundPosition = `${(pos % 6) * 20}% ${Math.floor(pos / 6) * 20}%`
      node.nextElementSibling.textContent = `Frame ${pos + 1} / 36`
      node.setAttribute('aria-label', `Frame ${pos + 1} of the public clip`)
    })
    const x = (k) => 30 + (300 * k) / 35
    const y = (a) => 162 - a * 18
    const markers = [i, j]
      .map(
        (k, n) =>
          `<path d="M${x(k)} ${n ? 172 : 30}V${n ? 180 : 40}" stroke="${n ? violet : teal}" stroke-width="4"/>`,
      )
      .join('')
    $('.sci-chart').innerHTML = svg(
      350,
      208,
      'Mean pixel change from each previous frame, in RGB levels',
      text(5, 17, 'Mean change per channel', 'start', ink, 15) +
        [0, 3, 6]
          .map((a) => text(20, y(a) + 5, a, 'end', muted) + `<path d="M30 ${y(a)}H336" stroke="${line}"/>`)
          .join('') +
        differences
          .map(
            (d, k) =>
              `<rect x="${x(k + 1) - 3.3}" y="${y(d)}" width="6.6" height="${d * 18}" rx="2" fill="${k + 1 === i ? teal : k + 1 === j ? violet : '#9cb9b2'}"/>`,
          )
          .join('') +
        markers +
        text(30, 201, '1', 'middle', muted) +
        text(180, 201, 'Source frame', 'middle', muted) +
        text(330, 201, '36', 'middle', muted),
    )
    $('.readout').textContent =
      (i
        ? `Frames ${i} and ${i + 1} differ by ${differences[i - 1].toFixed(2)} levels on average per RGB channel (0 to 255).`
        : 'The first frame has no previous frame for comparison.') +
      ' Equal change follows the accumulated pixel differences. This illustrates retiming only. Pixel change does not measure meaning or reproduce the private Q-SPF model.'
  }
  $('input').oninput = update
  $('button').onclick = () => {
    $('input').value = Math.round((100 * peak) / 35)
    update()
  }
  update()
}

// Index by the binary integer with vertex 0 on the left. Each pair lists the
// published p=1 probabilities for standard and XY-QAOA (results/results_summary.json).
const probabilities = [
  [0.0036844829, 0],
  [0.0261623626, 0],
  [0.0370145368, 0],
  [0.0566330617, 0.0375811789],
  [0.036810091, 0],
  [0.0937306741, 0.0066749665],
  [0.058205186, 0.0651848013],
  [0.0092936379, 0],
  [0.0370145368, 0],
  [0.0566330617, 0.033328801],
  [0.0992805729, 0.6422467686],
  [0.0085776932, 0],
  [0.058205186, 0.0232523538],
  [0.0092936379, 0],
  [0.0064930406, 0],
  [0.0056788719, 0],
  [0.036810091, 0],
  [0.0937306741, 0.0869403915],
  [0.058205186, 0.0181354408],
  [0.0092936379, 0],
  [0.0504519164, 0.0423624559],
  [0.0210307581, 0],
  [0.0046879489, 0],
  [0.0069663887, 0],
  [0.058205186, 0.0442928417],
  [0.0092936379, 0],
  [0.0064930406, 0],
  [0.0056788719, 0],
  [0.0046879489, 0],
  [0.0069663887, 0],
  [0.0144640142, 0],
  [0.0103236768, 0],
]
function vertexCover(el) {
  const points = [
    [44, 40],
    [236, 40],
    [140, 124],
    [44, 208],
    [236, 208],
  ]
  const edges = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 4],
    [2, 3],
    [3, 4],
  ]
  const $ = init(
    el,
    `<button type="button" data-best>Show optimum</button>
     <button type="button" data-clear>Clear selection</button>`,
    `<div class="sci-graph"><div data-network></div>
      ${points
        .map(
          ([x, y], k) => `<button type="button" aria-label="Vertex ${k}" aria-pressed="false"
          style="top:${(100 * y) / 248}%;left:${(100 * x) / 280}%">${k}</button>`,
        )
        .join('')}</div>
    <div class="sci-detail"></div>`,
  )
  let chosen = [1, 0, 0, 0, 1]
  const buttons = [...el.querySelectorAll('.sci-graph button')]
  const update = () => {
    let hits = 0
    const graph = edges
      .map(([a, b]) => {
        const on = chosen[a] || chosen[b]
        hits += on
        return `<path d="M${points[a]}L${points[b]}" stroke="${on ? teal : '#95a7a7'}" stroke-width="${on ? 4 : 2}" stroke-dasharray="${on ? 'none' : '5 4'}"/>`
      })
      .join('')
    $('[data-network]').innerHTML = svg(280, 248, `${hits} of 7 edges covered`, graph)
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(!!chosen[k])))
    const bits = chosen.join('')
    const n = chosen.reduce((a, b) => a + b, 0)
    const p = probabilities[parseInt(bits, 2)]
    const fmt = (v) => (100 * v).toFixed(2) + '%'
    const status =
      n === 2 ? (hits === 6 ? 'Optimal pair' : 'Feasible pair') : `${n} selected, exactly 2 required`
    $('.sci-detail').innerHTML = `<strong>${bits}</strong> · ${hits} of 7 edges covered<br>${status}
      <div class="sci-bars">${bar('X + penalty', p[0], rust, fmt(p[0]))}${bar('XY mixer', p[1], teal, fmt(p[1]))}</div>
      <p class="sci-legend">Probability of this exact bitstring in the published depth-one runs. Vertex 0 is the leftmost bit.</p>`
    $('.readout').textContent =
      `${status}. ${hits} of 7 edges covered. ` +
      (n === 2
        ? `The XY mixer samples this pair with probability ${fmt(p[1])}. All ten pairs together carry 100% of the XY probability and 68.33% of the X probability.`
        : 'The XY mixer preserves the number of selected vertices, so this choice has zero probability. The penalty still allows it.')
  }
  buttons.forEach(
    (b, k) =>
      (b.onclick = () => {
        chosen[k] ^= 1
        update()
      }),
  )
  $('[data-best]').onclick = () => {
    chosen = [0, 1, 0, 1, 0]
    update()
  }
  $('[data-clear]').onclick = () => {
    chosen.fill(0)
    update()
  }
  update()
}

// Combinatorial illustration only. No unpublished QBRL scores or implementation.
function routing(el) {
  const $ = init(
    el,
    select(
      'pair',
      'Tokens that need experts 1 and 2',
      ['A + B', 'A + C', 'A + D', 'B + C', 'B + D', 'C + D'],
      1,
    ) + select('rule', 'Assignment rule', ['Local choices', 'Fixed balanced', 'Context-aware'], 1),
    '<div class="sci-chart"></div><div class="sci-detail"></div>',
  )
  const letters = 'ABCD'
  const update = () => {
    const pair = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ][+$('[name=pair]').value]
    const rule = +$('[name=rule]').value
    const order = pair.concat(seq(4).filter((k) => !pair.includes(k)))
    const targets = [[0, 0, 2, 3], [0, 1, 2, 3], seq(4).map((k) => order.indexOf(k))][rule]
    const loads = seq(4).map((k) => targets.filter((t) => t === k).length)
    const fits = loads.filter((n) => n === 1).length
    const together =
      pair
        .map((i) => targets[i])
        .sort()
        .join('') === '01'
    const token = (k) => (pair.includes(k) ? violet : teal)
    const y = (k) => 50 + 54 * k
    const lines = targets
      .map(
        (e, i) =>
          `<path d="M40 ${y(i)} C130 ${y(i)} 155 ${y(e)} 243 ${y(e)}" fill="none" stroke="${token(i)}" stroke-width="4"/>`,
      )
      .join('')
    const nodes = seq(4)
      .map(
        (k) => `<circle cx="35" cy="${y(k)}" r="19" fill="${token(k)}"/>
        ${text(35, y(k) + 5, letters[k], 'middle', 'white', 16)}
        <rect x="224" y="${y(k) - 19}" width="38" height="38" rx="8" fill="white" stroke="${k < 2 ? violet : teal}" stroke-width="2"/>
        ${text(243, y(k) + 5, k + 1, 'middle', ink, 16)}
        ${text(314, y(k) + 5, loads[k], 'middle', loads[k] === 1 ? muted : rust, 17)}`,
      )
      .join('')
    $('.sci-chart').innerHTML = svg(
      349,
      244,
      targets.map((t, k) => `Token ${letters[k]} to expert ${t + 1}`).join(', '),
      text(35, 15, 'Token', 'middle') +
        text(243, 15, 'Expert', 'middle') +
        text(314, 15, 'Load', 'middle') +
        lines +
        nodes,
    )
    $('.sci-detail').innerHTML = `<strong>${fits} / 4 experts</strong> receive one token.<br>
      Pair requirement <b style="color:${together ? teal : rust}">${together ? 'met' : 'missed'}</b>
      <p class="sci-legend">Each token needs one expert. The two purple tokens must use experts 1 and 2 in either order. The remaining tokens use 3 and 4, one each.</p>
      <p class="sci-legend">Of the 24 one-to-one assignments, four satisfy both conditions.</p>`
    $('.readout').textContent =
      (fits !== 4
        ? 'The local choices overload expert 1 and leave expert 2 idle.'
        : together
          ? 'This route balances the load and respects the chosen pair.'
          : 'Every expert gets one token, yet the required pair lands on the wrong experts.') +
      ' This four-token example illustrates the constraints only. It uses hand-written rules independent of the QBRL prototype.'
  }
  el.querySelector('.controls').onchange = update
  update()
}

function flux(el) {
  const $ = init(
    el,
    `<label style="flex:1 1 200px"><span>Sphere radius <output></output></span>
    <input type="range" min="0.5" max="5" step="0.1" value="2" aria-label="Sphere radius in meters"></label>
    ${select('sign', 'Point charge', ['Positive', 'Negative'])}`,
    '<div class="sci-chart"></div><div class="sci-detail"></div>',
  )
  const update = () => {
    const r = +$('input').value
    const negative = $('select').value === '1'
    const c = negative ? violet : teal
    const a = r * r
    const e = 1 / a
    const R = 24 * r
    $('output').textContent = r.toFixed(1) + ' m'
    const arrows = seq(12)
      .map(
        (k) => `<g transform="rotate(${k * 30} 162 146)">
      <path d="M162 134V15" stroke="${line}" stroke-width="1.6"/>
      <path transform="translate(162 51) rotate(${negative ? 180 : 0})" d="M-5 5L0 -5L5 5Z" fill="${c}"/></g>`,
      )
      .join('')
    $('.sci-chart').innerHTML = svg(
      324,
      296,
      `Cross-section of a sphere at radius ${r} meters, field directed ${negative ? 'inward' : 'outward'}`,
      `<circle cx="162" cy="146" r="${R}" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="2.2"/>
       <ellipse cx="162" cy="146" rx="${R}" ry="${R * 0.32}" fill="none" stroke="${c}" stroke-dasharray="4 3"/>
       ${arrows}<circle cx="162" cy="146" r="10" fill="${c}"/>${text(162, 151, negative ? '−' : '+', 'middle', 'white', 17)}` +
        text(162, 293, 'Field direction only', 'middle', muted),
    )
    const x = (v) => 43 + (280 * Math.log(v / 0.5)) / Math.log(10)
    const y = (v) => 113 - 53 * Math.log10(v)
    const quantities = [
      ['Area', a, rust],
      ['Field magnitude', e, teal],
      ['Flux ratio', 1, violet],
    ]
    $('.sci-detail').innerHTML =
      svg(
        348,
        236,
        'Area grows as radius squared, field magnitude decays as its inverse, normalized flux remains one',
        text(2, 16, 'Relative to 1 m', 'start', ink, 14) +
          [0.1, 1, 10]
            .map((v) => text(34, y(v) + 5, v, 'end', muted) + `<path d="M43 ${y(v)}H323" stroke="${line}"/>`)
            .join('') +
          [0.5, 1, 2, 5].map((v) => text(x(v), 212, v, 'middle', muted)).join('') +
          text(183, 234, 'Radius (m), log scales', 'middle', muted, 13) +
          `<path d="M${x(r)} 32V194" stroke="${ink}" stroke-dasharray="3 4"/>` +
          quantities
            .map(
              (
                [, v, col],
                i,
              ) => `<path d="M43 ${y(0.5 ** [2, -2, 0][i])}L323 ${y(5 ** [2, -2, 0][i])}" stroke="${col}" stroke-width="2.5"/>
       <circle cx="${x(r)}" cy="${y(v)}" r="5" fill="${col}" stroke="white" stroke-width="1"/>`,
            )
            .join(''),
      ) +
      '<div class="sci-bars">' +
      quantities
        .map(
          ([label, v, col]) =>
            `<div><span style="color:${col}">${label}</span><b>${Number(v.toPrecision(3))}×</b></div>`,
        )
        .join('') +
      '</div>'
    $('.readout').textContent =
      `At ${r.toFixed(1)} m the field points ${negative ? 'inward' : 'outward'}. Surface area scales as r² and field strength as 1/r². Their product keeps the signed electric flux at Q/ε₀, ${negative ? 'negative' : 'positive'} here. Each ratio uses the same charge at 1 m.`
  }
  $('input').oninput = $('select').onchange = update
  update()
}

// Paired rows from results/processed/paired_updates.csv. Six outcomes per key
// (21 then 109 cells, seeds 0/1/2). Each triplet is Once, Update, Add.
// 1 = latest, 0 = old, a string = another retrieved value.
const histories = [
  [
    'person_0',
    'software engineer',
    'senior software engineer',
    [
      ['robotics', 1, 0],
      [1, 1, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'person_2',
    'product manager',
    'director of engineering',
    [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
    ],
  ],
  [
    'person_5',
    'project coordinator',
    'senior project coordinator',
    [
      [1, 1, 0],
      [0, 0, 0],
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 0],
    ],
  ],
  [
    'person_7',
    'ux designer',
    'head of ux research',
    [
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'company_0',
    'cloud computing',
    'quantum computing',
    [
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
    ],
  ],
  [
    'company_3',
    'enterprise software',
    'cloud infrastructure',
    [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 0],
    ],
  ],
  [
    'company_7',
    'high performance',
    'AI infrastructure',
    [
      ['cloud infrastructure', 1, 'cloud infrastructure'],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 0],
    ],
  ],
  [
    'project_0',
    'Elizabeth Chen',
    'Alexander Stone',
    [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'project_2',
    'Alexander Stone',
    'Patricia Kim',
    [
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'course_2',
    'Python',
    'PyTorch',
    [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'meeting_1',
    'Teams',
    'Zoom',
    [
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 0],
    ],
  ],
  [
    'pref_0',
    'vim',
    'Visual Studio Code',
    [
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'pref_1',
    'Python',
    'TypeScript',
    [
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 0],
    ],
  ],
  [
    'pref_2',
    'macOS',
    'Linux',
    [
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
    ],
  ],
  [
    'pref_3',
    'dark',
    'light',
    [
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'pref_4',
    'Flask',
    'FastAPI',
    [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 0],
    ],
  ],
]
function memory(el) {
  const $ = init(
    el,
    select(
      'key',
      'Synthetic key',
      histories.map((row) => (row[0] === 'meeting_1' ? 'Sprint Review' : row[0].replace('_', ' '))),
      10,
    ) +
      select('bank', 'Bank size', ['21 cells', '109 cells']) +
      select('seed', 'Seed', ['0', '1', '2']),
    '<div class="sci-detail" data-predictions></div><div class="sci-detail" data-all></div>',
  )
  const labels = ['Once', 'Update', 'Add']
  const update = () => {
    const key = +$('[name=key]').value
    const bank = +$('[name=bank]').value
    const seed = +$('[name=seed]').value
    const [, old, latest, runs] = histories[key]
    const outcomes = runs[bank * 3 + seed]
    $('[data-predictions]').innerHTML = `<p style="margin-bottom:14px">${old} → <strong>${latest}</strong></p>
      <dl class="sci-log">${outcomes
        .map(
          (v, k) => `
        <div><dt>${labels[k]}</dt><dd style="color:${v === 1 ? teal : rust}">${v === 1 ? latest : v === 0 ? old : v}<small>${v === 1 ? 'Latest answer' : v === 0 ? 'Old answer' : 'Other answer'}</small></dd></div>`,
        )
        .join('')}</dl>`
    const scores = labels.map(
      (_, k) =>
        histories.flatMap((row) => row[3].slice(bank * 3, bank * 3 + 3)).filter((row) => row[k] === 1).length,
    )
    $('[data-all]').innerHTML = `<strong>Latest answer across 48 queries</strong>
      <div class="sci-bars">${scores.map((score, k) => bar(labels[k], score / 48, [violet, teal, rust][k], score + '/48')).join('')}</div>
      <p class="sci-legend">Totals for ${bank ? 109 : 21} cells combine all 16 keys and three seeds. The selected history is one of these 48 comparisons.</p>`
    $('.readout').textContent =
      `The update retrieved ${outcomes[1] === 1 ? latest : outcomes[1] === 0 ? old : outcomes[1]} for seed ${seed}. Once writes only the final value. Update subtracts the estimated old binding first. Add keeps both. The counts replay the public CSV.`
  }
  $('.controls').onchange = update
  update()
}

export const labs = {
  'qsemantic-progress': sequence,
  'qaoa-xy-assessment': vertexCover,
  qbrl: routing,
  'structural-response-theory': flux,
  'crisp-memory-preview': memory,
}
