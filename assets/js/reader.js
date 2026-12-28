import { cellsFor, evolve } from './life.js'
import { motion, typeset } from './lettering.js'
import { releasePugs } from './pugs.js'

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
  button.hidden = false
  button.onclick = () => {
    cells = evolve(cells, 15, 7)
    paint()
  }
  paint()
}

function buttonFor(element) {
  const button = document.createElement('button')
  element.replaceWith(button)
  button.append(element)
  return button
}

function inbox(dialog) {
  const words = document.querySelector('#rectangles')
  const picture = document.querySelector('.prose img[src$="/skull.png"]')
  if (!words || !picture) return
  const drawing = buttonFor(picture)
  drawing.className = 'skull-button'
  drawing.setAttribute('aria-label', 'Check your inbox. ' + picture.alt)
  const rectangle = buttonFor(words)
  rectangle.className = 'rectangle'
  for (const trigger of [drawing, rectangle]) {
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.onclick = () => dialog.showModal()
  }
  dialog.querySelector('.close-mail').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }

  const unread = [8000, 7999, 7998, 7996, 7980, 7852, 6828, 3178, 43, 0]
  const button = dialog.querySelector('.mailbutton')
  let turn = 0
  button.onclick = () => {
    turn = (turn + 1) % unread.length
    const count = unread[turn]
    dialog.querySelector('output').textContent = count
      ? count.toLocaleString('en-US') + ' unread'
      : '43 of those were important.'
    button.textContent = count ? 'Mark as read' : 'Undo'
  }
}

function testPugs(steps) {
  const status = document.createElement('span')
  status.className = 'sr'
  status.setAttribute('role', 'status')
  document.body.append(status)
  let total = 0
  steps.forEach((step, i) => {
    const button = buttonFor(step)
    if (!i) button.id = 'pugs'
    button.onclick = () => {
      const count = Math.min(total * 3 + 1, 18)
      total += count
      releasePugs(count)
      status.textContent = total + (total === 1 ? ' pug released' : ' pugs released')
    }
  })
}

function punch(words) {
  document.querySelectorAll('blockquote p > em:first-child').forEach((who) => {
    const punctuation = who.nextSibling
    if (who !== who.parentElement.firstChild || !punctuation?.data?.startsWith(':')) return
    punctuation.splitText(1)
    who.append(punctuation)
    who.closest('blockquote').className = 'speech'
  })
  const target = document.querySelector('.speech')
  if (!target) return
  const button = buttonFor(words)
  button.className = 'glove-word'
  button.onclick = () => {
    if (!motion.matches) {
      target.classList.toggle('dented')
      return
    }
    const rect = target.getBoundingClientRect()
    const glove = document.createElement('div')
    glove.className = 'glove-imprint'
    glove.append(document.querySelector('#punch').content.cloneNode(true))
    glove.style.top = Math.max(52, rect.top + rect.height / 2) + 'px'
    glove.style.left = Math.min(innerWidth - 85, rect.right - 48) + 'px'
    document.body.append(glove)
    const path = ['translate(55%,-50%)', 'translate(0,-50%)', 'translate(55%,-50%)']
    glove.animate({ transform: path, opacity: [0, 1, 0] }, 350).onfinish = () => glove.remove()
    target.animate(
      { transform: ['translateX(-12px)', 'translateX(3px)', 'none'] },
      { delay: 160, duration: 190 },
    )
  }
}

// Hold looping GIFs on their first frame until the reader presses Play.
function setupGifs() {
  const gifs = document.querySelectorAll('.prose img[src$=".gif"]')
  if (!gifs.length) return
  for (const gif of gifs) {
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
}

// Keep the old essays' heading anchors, including those originally written
// with a second h1. Long examples get a tab stop only while they scroll.
let level = 1
for (const original of document.querySelectorAll('.prose :is(h1,h2,h3,h4,h5,h6)')) {
  level = Math.max(2, Math.min(level + 1, Number(original.tagName[1])))
  if (original.tagName === 'H' + level) continue
  const heading = document.createElement('h' + level)
  for (const { name, value } of original.attributes) heading.setAttribute(name, value)
  heading.append(...original.childNodes)
  original.replaceWith(heading)
}
const overflow = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth) target.tabIndex = 0
    else target.removeAttribute('tabindex')
  }
})
document.querySelectorAll('.prose pre, .prose table').forEach((sample) => overflow.observe(sample))

typeset(document.querySelector('#post-title'))
glider(document.querySelector('.glider'))
setupGifs()
document.querySelectorAll('.post-inbox').forEach(inbox)
document.querySelectorAll('#glove').forEach(punch)
const steps = document.querySelectorAll('.release')
if (steps.length) testPugs(steps)

// The little drawings in the index link to their originals in the prose.
const fragment = location.hash.slice(1)
const images = [...document.querySelectorAll('.prose img')]
for (const img of images) {
  const key = img.src
    .split('/')
    .pop()
    .replace(/\.png$/, '')
  if (img.src.endsWith('.png') && !img.id && !document.getElementById(key)) img.id = key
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
