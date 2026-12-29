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

function temporal(el) {
  // Both public sources contain 14 square frames at 8 fps. Hold the video
  // elements paused and seek to the middle of the requested frame on both.
  const media = import.meta.url.endsWith('/demo/lab.js') ? '../media/' : './'
  const before = new URL(media + 'demo1_before.mp4', import.meta.url).href
  const after = new URL(media + 'demo1_after.mp4', import.meta.url).href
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

export const labs = { 'qtcl-video-teaser': temporal }
