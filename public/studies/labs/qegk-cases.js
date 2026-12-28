// The source key is (task, seed, source). See scripts/build-qegk-cases.py.
const csv = 'https://github.com/chen-Quantum/qegk-vision/blob/39c995d01fc913f0340f8fd3dc552d71cce9fefb/outputs/controlled/predictions.csv'

function outcome(views, column) {
  let change = 0
  for (const row of views) {
    change += Number(row[column + 1] === row[1]) - Number(row[column] === row[1])
  }
  if (change) return change > 0 ? 'helped' : 'hurt'
  return views.some(row => row[column] !== row[column + 1]) ? 'swapped' : 'same'
}

function draw(canvas, pixels) {
  const ctx = canvas.getContext('2d')
  for (let i = 0; i < pixels.length; i++) {
    const v = parseInt(pixels[i], 16) * 17
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(i % 8, Math.floor(i / 8), 1, 1)
  }
}

export async function browse(el) {
  const response = await fetch(new URL('./qegk-views.json', import.meta.url))
  if (!response.ok) throw new Error('Test images unavailable')
  const data = await response.json()
  const panel = document.createElement('section')
  panel.id = 'cases'
  panel.style.cssText = 'scroll-margin-top:110px;border-top:1px solid #b7cbc8;margin-top:24px;padding-top:20px'
  panel.innerHTML = `
    <h3 style="font-size:1.35rem;font-weight:650">Which answers changed?</h3>
    <p style="margin:6px 0 16px">Browse the held-out images behind the scores. Each bar stays with its quarter turn. A tie can hide a switch in which view is right.</p>
    <div class="controls">
      <label>Task<select name="caseTask"><option value="shape">Shape</option><option value="orientation">Orientation</option></select></label>
      <label>Kernel<select name="kernel"><option value="2">RBF</option><option value="4">Fidelity</option></select></label>
      <label style="min-width:0">Effect of D₄<select name="effect"></select></label>
    </div>
    <div class="controls" style="margin:16px 0;gap:10px">
      <button type="button" data-back aria-label="Previous source">←</button>
      <input style="flex:1;min-width:48px;width:0" type="range" min="1" aria-label="Source in selection">
      <button type="button" data-next aria-label="Next source">→</button>
    </div>
    <div aria-live="polite" aria-atomic="true" data-example></div>
    <p style="margin-top:14px;font-size:13px;color:#486071">Each filter counts sources across eight splits. The chart above always uses the full test set. These 8 × 8 thumbnails use 16 shades of gray for display only.
      <a style="text-decoration:underline;color:#11645d" href="${csv}">View recorded predictions</a></p>`
  const $ = selector => panel.querySelector(selector)
  const task = $('[name=caseTask]'), kernel = $('[name=kernel]'), effect = $('[name=effect]')
  const range = $('input')
  const titles = { all: 'All sources', helped: 'More correct', hurt: 'Fewer correct', swapped: 'Tie · switched view', same: 'Same predictions' }
  let selected
  function show() {
    const [kind, seed, source, views] = selected[Number(range.value) - 1]
    const labels = kind === 'shape' ? ['L', 'T'] : ['Horizontal', 'Vertical']
    const k = Number(kernel.value)
    const result = (value, truth) => value === truth
      ? `<strong style="color:#11645d">${labels[value]} ✓ Right</strong>`
      : `<strong style="color:#a03e19">${labels[value]} ✕ Wrong</strong>`
    range.setAttribute('aria-valuetext', `${range.value} of ${selected.length}`)
    $('[data-example]').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between;font-variant-numeric:tabular-nums">
        <strong>Source ${range.value} of ${selected.length}</strong><span>Seed ${seed} · ID ${source}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:12px;margin-top:10px">
        ${views.map((row) => `
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;background:white;border:1px solid #cedbd9;border-radius:10px;padding:14px">
            <canvas width="8" height="8" role="img" aria-label="Test image: ${labels[row[1]]}" style="image-rendering:pixelated;width:clamp(56px,17vw,96px);height:auto;border-radius:4px"></canvas>
            <div><b>True label · ${labels[row[1]]}</b>
              <div style="margin-top:6px">Plain · ${result(row[k], row[1])}</div>
              <div>With D₄ · ${result(row[k+1], row[1])}</div>
            </div>
          </div>`).join('')}
      </div>
      <p style="margin-top:10px">${outcome(views, k) === 'swapped'
        ? 'Both score 1/2. The correct answer moves to the other view.'
        : 'Correct views with ' + kernel.selectedOptions[0].text + ' · ' +
          views.filter(v => v[k] === v[1]).length + '/' + views.length + ' plain, ' +
          views.filter(v => v[k+1] === v[1]).length + '/' + views.length + ' with D₄.'}</p>`
    panel.querySelectorAll('canvas').forEach((c, i) => draw(c, views[i][0]))
  }

  function refresh(preferred, keepSource = false) {
    const previous = keepSource && selected[Number(range.value) - 1]
    const groups = { all: data.filter(row => row[0] === task.value), helped: [], hurt: [], swapped: [], same: [] }
    for (const row of groups.all) groups[outcome(row[3], Number(kernel.value))].push(row)
    effect.replaceChildren()
    for (const [key, rows] of Object.entries(groups)) {
      if (rows.length) effect.add(new Option(`${titles[key]} (${rows.length})`, key))
    }
    effect.value = groups[preferred]?.length ? preferred : 'all'
    selected = groups[effect.value]
    range.max = selected.length
    range.value = Math.max(1, selected.indexOf(previous) + 1)
    range.disabled = $('[data-back]').disabled = $('[data-next]').disabled = selected.length === 1
    show()
  }
  function step(delta) {
    range.value = (Number(range.value) - 1 + delta + selected.length) % selected.length + 1
    show()
  }
  $('[data-back]').onclick = () => step(-1)
  $('[data-next]').onclick = () => step(1)
  range.oninput = show
  kernel.onchange = () => refresh(effect.value, true)
  effect.onchange = () => refresh(effect.value)
  const tasks = el.querySelectorAll('[data-input="task"]')
  const sync = () => {
    task.selectedIndex = Number(el.querySelector('[data-input="task"][aria-pressed=true]').value)
    refresh(task.value === 'shape' ? 'helped' : 'swapped')
  }
  tasks.forEach(button => button.addEventListener('click', sync))
  task.onchange = () => tasks[task.selectedIndex].click()
  el.append(panel)
  if (location.hash === '#cases') tasks[1].click()
  else sync()
  const link = document.createElement('a')
  link.href = '#cases'
  link.textContent = 'Browse test images and predictions ↓'
  link.style.cssText = 'display:inline-block;text-decoration:underline;color:#11645d;margin-bottom:16px'
  el.prepend(link)
  if (location.hash === '#cases') panel.scrollIntoView()
}
