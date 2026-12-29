import { cellsFor, evolve, lastGeneration, patchSize, seedLines, setHeading } from './life.js'

export const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const narrow = matchMedia('(max-width: 600px)')

// A finished dot is four still lifes. Print the dot solid only when the
// whole tile matches. Intermediate frames and edits show the actual cells.
const block = (i) => [1, 2, 4, 5].includes(i)
const dot = cellsFor(patchSize, patchSize, (x, y) => block(x) && block(y))
const unit = 2
const size = unit * patchSize

function prepare(canvas, width, height) {
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, width, height)
  return ctx
}

export function draw(canvas, { cells, w, h }, grid = false) {
  const ctx = prepare(canvas, w * unit, h * unit)
  if (grid) {
    ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--cell')
    for (let y = 0; y < canvas.height; y += size) {
      for (let x = 0; x < canvas.width; x += size) ctx.fillRect(x, y, size - 1, size - 1)
    }
  }
  ctx.fillStyle = getComputedStyle(canvas).color
  const edge = grid ? size - 1 : size
  for (let y = 0; y < h; y += patchSize) {
    for (let x = 0; x < w; x += patchSize) {
      const start = y * w + x
      if (dot.every((value, i) => cells[start + Math.floor(i / patchSize) * w + (i % patchSize)] === value)) {
        ctx.fillRect(x * unit, y * unit, edge, edge)
      } else {
        for (let j = 0; j < patchSize; j++) {
          for (let i = 0; i < patchSize; i++) {
            if (cells[start + j * w + i]) ctx.fillRect((x + i) * unit - 1, (y + j) * unit - 1, 4, 4)
          }
        }
      }
    }
  }
}

// Years and titles start legible. Only simulate the intermediate frames
// when the reader asks for a replay. Preserve the original heading text.
export function typeset(heading) {
  const year = heading.matches('h2')
  const label = heading.textContent.trim()
  const widths = label.length > 35 ? [90, 115] : [73, 106]
  const layout = widths.map((width) => setHeading(label, width))
  if (layout.includes(null)) return

  const text = document.createElement('span')
  text.className = 'sr'
  text.textContent = label
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  heading.replaceChildren(text, canvas)
  heading.classList.add('letterpress')

  const replay = document.createElement('button')
  replay.className = year ? 'replay-year' : 'replay-title'
  replay.setAttribute('aria-label', year ? 'Replay ' + label : 'Replay title animation')
  if (!year) {
    const caption = document.createElement('span')
    caption.textContent = '↻ Replay title'
    replay.append(caption)
  }
  heading.after(replay)

  let timer
  const rows = () => layout[narrow.matches ? 0 : 1]
  function finish() {
    clearInterval(timer)
    replay.hidden = !motion.matches
    const lines = rows()
    const ctx = prepare(canvas, Math.max(...lines.map((row) => row.length)) * size, lines.length * size)
    ctx.fillStyle = getComputedStyle(canvas).color
    lines.forEach((row, y) =>
      [...row].forEach((bit, x) => {
        if (bit === '1') ctx.fillRect(x * size, y * size, size, size)
      }),
    )
  }
  replay.onclick = () => {
    clearInterval(timer)
    const board = seedLines(rows())
    let generation = 0
    draw(canvas, board)
    timer = setInterval(() => {
      board.cells = evolve(board.cells, board.w, board.h)
      draw(canvas, board)
      if (++generation === lastGeneration) clearInterval(timer)
    }, 70)
  }
  finish()
  // Recolor the current frame without restarting a replay.
  window.addEventListener('themechange', () => {
    const ctx = canvas.getContext('2d')
    ctx.save()
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = getComputedStyle(canvas).color
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
  })
  if (!year) narrow.addEventListener('change', finish)
  motion.addEventListener('change', finish)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finish()
  })
}
