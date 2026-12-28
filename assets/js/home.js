import { evolve, errorRows, lastGeneration, nameRows, patchSize, seedLines } from './life.js'
import { draw, motion, typeset } from './lettering.js'
import { machines } from './machines.js'

const edit = document.querySelector('.edit-name')
const canvas = edit.querySelector('canvas')
const play = document.querySelector('[data-play]')
const scrub = document.querySelector('.scrub')
const ticks = document.querySelectorAll('.sweep i')
const display = document.querySelector('#generation')
const population = document.querySelector('.cell-count')
const status = document.querySelector('#life-status')
const name = seedLines(nameRows)
const error = seedLines(errorRows)
let seed = name
let cells = seed.cells
let generation = 0
let edited = false
let timer

function paint() {
  draw(canvas, { ...seed, cells }, true)
  display.textContent = 'Generation ' + generation
  population.textContent = cells.reduce((sum, cell) => sum + cell, 0).toLocaleString('en-US') + ' live cells'
  scrub.value = generation
  ticks.forEach((tick, i) => {
    tick.classList.toggle('past', i < generation)
    tick.classList.toggle('now', i === Number(scrub.value))
  })
  const label = !motion.matches
    ? seed === name
      ? 'Show name'
      : 'Show 404'
    : timer
      ? 'Pause'
      : settled()
        ? 'Replay'
        : 'Play'
  if (play.getAttribute('aria-label') !== label) {
    play.setAttribute('aria-label', label)
    play.textContent = ({ Pause: 'Ⅱ ', Replay: '↻ ', Play: '▶ ' }[label] || '') + label
  }
}

const settled = () => !edited && generation >= lastGeneration
function stop() {
  clearInterval(timer)
  timer = null
}
function advance() {
  cells = evolve(cells, seed.w, seed.h)
  generation++
}
function tick() {
  const previous = cells
  advance()
  if (settled() || (edited && cells.every((cell, i) => cell === previous[i]))) stop()
  paint()
  if (!timer) status.textContent = display.textContent
}
function seek(at) {
  stop()
  cells = seed.cells
  generation = 0
  edited = false
  while (generation < at) advance()
  paint()
}
function start() {
  if (settled()) seek(0)
  timer = setInterval(tick, 125)
  paint()
}
function showError(missing, animate = true) {
  seed = missing ? error : name
  edit.setAttribute('aria-label', missing ? 'Change cells in 404' : 'Change cells in the name')
  scrub.setAttribute('aria-label', missing ? 'Generation of 404' : 'Generation of the original name')
  const run = animate && motion.matches
  seek(run ? 0 : lastGeneration)
  if (run) start()
  status.textContent = missing ? '404. HTTP not found.' : 'HTTP restored. Jamison Dance.'
}

play.onclick = () => {
  if (!motion.matches) seek(lastGeneration)
  else if (!timer) return start()
  else {
    stop()
    paint()
  }
  status.textContent = display.textContent
}
scrub.oninput = () => seek(scrub.valueAsNumber)
document.querySelector('[data-step]').onclick = () => {
  stop()
  tick()
}
document.querySelector('[data-reset]').onclick = () => {
  seek(0)
  status.textContent = display.textContent
}

let x = 6 * patchSize + 3,
  y = 3
function position() {
  edit.style.setProperty('--x', ((x + 0.5) * 100) / seed.w + '%')
  edit.style.setProperty('--y', ((y + 0.5) * 100) / seed.h + '%')
  return 'Row ' + (y + 1) + ', column ' + (x + 1) + '.'
}
function flip(col, row) {
  edited = true
  cells = cells.map((v, i) =>
    Math.abs((i % seed.w) - col) < 3 && Math.abs(Math.floor(i / seed.w) - row) < 3 ? 1 - v : v,
  )
}
edit.onfocus = position
edit.onkeydown = (event) => {
  const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
  if (!direction || event.altKey || event.metaKey || event.ctrlKey) return
  event.preventDefault()
  const distance = event.shiftKey ? 1 : patchSize
  x = Math.max(0, Math.min(seed.w - 1, x + direction[0] * distance))
  y = Math.max(0, Math.min(seed.h - 1, y + direction[1] * distance))
  status.textContent = position()
}
edit.onclick = (event) => {
  if (event.detail) {
    const rect = canvas.getBoundingClientRect()
    x = Math.floor(((event.clientX - rect.left) * seed.w) / rect.width)
    y = Math.floor(((event.clientY - rect.top) * seed.h) / rect.height)
  }
  flip(x, y)
  paint()
  status.textContent = 'Flipped cells. ' + position()
}

function dent() {
  stop()
  for (const [dx, dy] of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, -1],
  ]) {
    flip(Math.floor((0.87 + dx * 0.018) * seed.w), Math.floor((0.67 + dy * 0.061) * seed.h))
  }
  tick()
}

function finish() {
  if (edited) {
    stop()
    paint()
  } else seek(lastGeneration)
}
motion.addEventListener('change', finish)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && timer) finish()
})

function firstVisit() {
  try {
    const key = 'jamison.dance:life-intro'
    if (sessionStorage.getItem(key)) return false
    sessionStorage.setItem(key, 'seen')
    return true
  } catch {
    return false
  }
}

document.querySelectorAll('.period h2').forEach(typeset)
const autoplay = firstVisit() && motion.matches && !document.hidden
seek(autoplay ? 0 : lastGeneration)
document.querySelector('#name').className = 'sr'
edit.hidden = document.querySelector('.transport').hidden = false
if (autoplay) start()
machines({ showError, dent, status })
