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
  .sci-sequence {aspect-ratio:1;border-radius:6px;background-image:url('${new URL('./sequence.webp', import.meta.url).href}');background-size:600% 600%;background-repeat:no-repeat}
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

export const labs = { 'qsemantic-progress': sequence }
