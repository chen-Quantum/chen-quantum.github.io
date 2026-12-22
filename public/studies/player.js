// Keep native playback and a static transcript if JavaScript is unavailable.
const $ = (selector) => document.querySelector(selector)
const player = $('.s-player')
const film = player.querySelector('video')
const control = $('.s-transport')
const play = $('.s-play')
const seek = control.querySelector('input')
const expand = $('.s-expand')
const clock = t => Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0')
let enabled = false
function sync() {
  const paused = film.paused || film.ended
  play.setAttribute('aria-label',film.ended ? 'Replay film' : paused ? 'Play film' : 'Pause film')
  play.querySelector('path').setAttribute('d',paused ? 'M5 2 18 10 5 18Z' : 'M4 3h4v14H4zM12 3h4v14h-4z')
  if (!Number.isFinite(film.duration) || !film.duration) return
  const t = clock(film.currentTime) + ' / ' + clock(film.duration)
  seek.value = 1000 * film.currentTime / film.duration
  seek.setAttribute('aria-valuetext',t)
  seek.style.setProperty('--progress',seek.value/10+'%')
  $('.s-time').textContent = t
}
const start = () => film.play().catch(sync)
const toggle = () => film.paused ? start() : film.pause()
function setup() {
  if(enabled) return
  enabled = true
  control.hidden = false
  film.controls = false
  play.addEventListener('click', toggle)
  film.addEventListener('click', toggle)
  seek.addEventListener('input',()=>{ film.currentTime = Number(seek.value)*film.duration/1000; sync() })
  if (!player.requestFullscreen && !film.webkitEnterFullscreen) expand.hidden=true
  expand.addEventListener('click', async()=>{
    if(document.fullscreenElement) await document.exitFullscreen()
    else if(player.requestFullscreen) await player.requestFullscreen()
    else film.webkitEnterFullscreen?.()
  })
  document.addEventListener('fullscreenchange',()=>expand.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Fullscreen'))
  for (const evt of ['play','pause','ended','timeupdate','seeked','durationchange']) film.addEventListener(evt,sync)
  for (const cue of document.querySelectorAll('[data-cue]')) cue.onclick=()=>{
    film.currentTime=Number(cue.dataset.cue)
    start()
  }
  sync()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData && !location.hash && !document.hidden) start()
  const observer = new IntersectionObserver(([entry])=>{if(!entry.isIntersecting) film.pause()})
  observer.observe(film)
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) film.pause() })
}
if(film.readyState>=1) setup()
else film.addEventListener('loadedmetadata',setup,{once:true})
film.addEventListener('error',()=>{film.controls=true;control.hidden=true})
const copy = $('[data-copy]')
if (copy) {
  copy.hidden = false
  copy.onclick=async()=>{
    const code=$('#cite code'), status=$('.s-copy-status')
    try {
      await navigator.clipboard.writeText(code.textContent)
      status.textContent='Copied'
    } catch {
      const r=document.createRange()
      r.selectNodeContents(code)
      getSelection().removeAllRanges()
      getSelection().addRange(r)
      status.textContent='Text selected. Use your copy shortcut.'
    }
  }
}
const lab = $('[data-module]')
try {
  const { labs } = await import('./labs/'+lab.dataset.module+'.js')
  labs[$('[data-study]').dataset.study](lab)
} catch(error) {
  console.error(error)
  lab.textContent='The interactive view could not load. Try reloading the page or follow the film transcript above.'
}
