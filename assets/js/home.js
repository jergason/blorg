import { evolve, errorRows, flip, lastGeneration, nameRows, seedLines } from './life.js'
import { draw, editCells, motion, typeset } from './lettering.js'
import { machines } from './machines.js'

const edit = document.querySelector('.edit-name')
const canvas = edit.querySelector('canvas')
const play = document.querySelector('[data-play]')
const scrub = document.querySelector('.scrub')
const ticks = document.querySelectorAll('.sweep i')
const status = document.querySelector('#life-status')
const name = seedLines(nameRows)
const error = seedLines(errorRows)
let seed = name
let cells = seed.cells
let generation = 0
let edited = false
let timer

function paint() {
  draw(canvas, { ...seed, cells }, { grid: true, highlight: edited && generation >= lastGeneration })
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
function announceGeneration() {
  status.textContent = 'Generation ' + generation
}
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
  if (!timer) announceGeneration()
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
  announceGeneration()
}
scrub.oninput = () => seek(scrub.valueAsNumber)
document.querySelector('[data-step]').onclick = () => {
  stop()
  tick()
}
document.querySelector('[data-reset]').onclick = () => {
  seek(0)
  announceGeneration()
}

editCells(edit, (points) => {
  edited = true
  cells = flip(cells, seed.w, points)
  paint()
})

function dent(x, y) {
  stop()
  edited = true
  const dents = [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, -1],
  ].map(([dx, dy]) => [Math.floor((x + dx * 0.018) * seed.w), Math.floor((y + dy * 0.061) * seed.h)])
  cells = flip(cells, seed.w, dents)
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

window.addEventListener('themechange', paint)
const [dentYear] = Array.from(document.querySelectorAll('.period h2'), typeset)
const autoplay = firstVisit() && motion.matches && !document.hidden
seek(autoplay ? 0 : lastGeneration)
document.querySelector('#name').className = 'sr'
edit.hidden = document.querySelector('.transport').hidden = false
if (autoplay) start()
machines({ showError, dent, dentYear, status })
