import { cellsFor, evolve } from './life.js'
import { motion, typeset } from './lettering.js'

function glider(button) {
  const ctx = button.querySelector('canvas').getContext('2d')
  let cells = cellsFor(15, 7, (x, y) => (x === 1 && y === 0) || (x === 2 && y === 1) || (x < 3 && y === 2))
  const paint = () => {
    ctx.clearRect(0, 0, 90, 42)
    ctx.fillStyle = getComputedStyle(button).color
    cells.forEach((v, i) => {
      if (v) ctx.fillRect((i % 15) * 6, Math.floor(i / 15) * 6, 5, 5)
    })
  }
  window.addEventListener('themechange', paint)
  button.hidden = false
  button.onclick = () => {
    cells = evolve(cells, 15, 7)
    paint()
  }
  paint()
}

// Hold looping GIFs on their first frame until the reader presses Play.
function setupGif(gif) {
  const figure = document.createElement('figure')
  const still = document.createElement('canvas')
  const toggle = document.createElement('button')
  still.setAttribute('aria-hidden', 'true')
  toggle.hidden = true
  gif.replaceWith(figure)
  figure.className = 'gif'
  figure.append(gif, still, toggle)
  const show = (playing) => {
    gif.style.opacity = playing ? '1' : '0'
    still.hidden = playing
    toggle.textContent = playing ? 'Stop GIF' : 'Play GIF'
  }
  show(false)
  const loaded = () => {
    still.width = gif.naturalWidth
    still.height = gif.naturalHeight
    still.getContext('2d').drawImage(gif, 0, 0)
    toggle.hidden = false
  }
  const failed = () => {
    gif.style.opacity = '1'
    still.hidden = true
  }
  if (gif.complete) gif.naturalWidth ? loaded() : failed()
  else {
    gif.addEventListener('load', loaded)
    gif.addEventListener('error', failed)
  }
  toggle.onclick = () => show(!still.hidden)
  motion.addEventListener('change', () => show(false))
}

// Only add a tab stop when the reader can scroll the example.
const overflow = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth) target.tabIndex = 0
    else target.removeAttribute('tabindex')
  }
})
document.querySelectorAll('.prose pre, .prose table').forEach((sample) => overflow.observe(sample))

typeset(document.querySelector('#post-title'))
glider(document.querySelector('.glider'))
document.querySelectorAll('.prose img[src$=".gif"]').forEach(setupGif)

// The little drawings in the index link to their originals in the prose.
const fragment = location.hash.slice(1)
const images = [...document.querySelectorAll('.prose img')]
for (const img of images) {
  if (img.id || !img.src.endsWith('.png')) continue
  const key = img.src.split('/').pop().slice(0, -4)
  if (!document.getElementById(key)) img.id = key
}
const target = fragment && document.getElementById(fragment)
if (target && target.matches('.prose img, #glove, #http, #pugs')) {
  const before = images.filter(
    (img) => img === target || img.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING,
  )
  Promise.allSettled([document.fonts.ready, ...before.map((img) => img.decode())]).then(() => {
    const focus = target.closest('button,a') || target
    if (!focus.matches('button,a')) focus.tabIndex = -1
    focus.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'center' })
  })
}
