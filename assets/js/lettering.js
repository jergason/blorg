import { evolve, flip, lastGeneration, matchesPatch, patchSize, printLines, seedLines, setHeading } from './life.js'

export const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const narrow = matchMedia('(max-width: 600px)')
const status = document.querySelector('#life-status')
const unit = 2
const size = unit * patchSize

export function draw(canvas, { cells, w, h }, { grid = false, highlight = false, accents } = {}) {
  if (canvas.width !== w * unit) canvas.width = w * unit
  if (canvas.height !== h * unit) canvas.height = h * unit
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const style = getComputedStyle(canvas)
  if (grid) {
    ctx.fillStyle = style.getPropertyValue('--cell')
    for (let y = 0; y < canvas.height; y += size) {
      for (let x = 0; x < canvas.width; x += size) ctx.fillRect(x, y, size - 1, size - 1)
    }
  }
  const ink = style.color
  const accent = style.getPropertyValue('--accent')
  const edge = grid ? size - 1 : size
  for (let y = 0; y < h; y += patchSize) {
    for (let x = 0; x < w; x += patchSize) {
      const start = y * w + x
      const solid = matchesPatch(cells, w, start)
      ctx.fillStyle = accents?.has(start) || (highlight && !solid) ? accent : ink
      if (solid) {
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

const clamp = (n, extent) => Math.max(0, Math.min(extent - 1, Math.floor(n)))

// One cursor for the name, years and titles. Shift moves by a single
// Life cell rather than a whole printed square.
export function editCells(button, change, restore) {
  const canvas = button.querySelector('canvas')
  button.classList.add('edit-cells')
  const help = 'Arrows move. Shift + arrow moves one cell. Space flips cells.'
  button.setAttribute('aria-description', restore ? help + ' Escape restores the text.' : help)
  let x = patchSize + 3
  let y = 3
  function move(col, row) {
    const w = canvas.width / unit
    const h = canvas.height / unit
    x = clamp(col, w)
    y = clamp(row, h)
    button.style.setProperty('--x', ((x + 0.5) * 100) / w + '%')
    button.style.setProperty('--y', ((y + 0.5) * 100) / h + '%')
    return 'Row ' + (y + 1) + ', column ' + (x + 1) + '.'
  }
  button.onfocus = () => move(x, y)
  button.onkeydown = (event) => {
    if (event.key === 'Escape' && restore) {
      restore()
      status.textContent = 'Text restored.'
      return
    }
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (!direction || event.altKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    const distance = event.shiftKey ? 1 : patchSize
    status.textContent = move(x + direction[0] * distance, y + direction[1] * distance)
  }

  // Wait for a tap or a deliberate horizontal stroke before drawing on touch.
  // A vertical swipe can still scroll the page, even over a long title.
  let start
  let drawing = false
  function point(event) {
    const box = canvas.getBoundingClientRect()
    return [
      ((event.clientX - box.left) * canvas.width) / box.width / unit,
      ((event.clientY - box.top) * canvas.height) / box.height / unit,
    ]
  }
  button.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return
    button.setPointerCapture(event.pointerId)
    start = event
    drawing = false
  }
  button.onpointermove = (event) => {
    if (!event.isPrimary) return
    const [col, row] = point(event)
    if (!button.hasPointerCapture(event.pointerId) || !start) {
      if (event.pointerType !== 'touch') move(col, row)
      return
    }
    if (!drawing) {
      const dx = Math.abs(event.clientX - start.clientX)
      const dy = Math.abs(event.clientY - start.clientY)
      if (event.pointerType === 'touch' ? dx < 8 || dx < dy : dx + dy < 4) return
      move(...point(start))
    }
    const dx = clamp(col, canvas.width / unit) - x
    const dy = clamp(row, canvas.height / unit) - y
    const steps = Math.floor(Math.hypot(dx, dy) / patchSize)
    if (drawing && !steps) return
    // Fill gaps between pointer samples on a fast sweep.
    const points = drawing ? [] : [[x, y]]
    for (let i = 1; i <= steps; i++) {
      points.push([x + Math.round(dx * i / steps), y + Math.round(dy * i / steps)])
    }
    drawing = true
    move(...points.at(-1))
    change(points)
  }
  button.onlostpointercapture = () => {
    start = null
  }
  button.onclick = (event) => {
    if (event.detail && drawing) return
    const position = event.detail ? move(...point(event)) : move(x, y)
    change([[x, y]])
    status.textContent = 'Flipped cells. ' + position
  }
}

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
  const edit = document.createElement('button')
  edit.type = 'button'
  edit.setAttribute('aria-label', 'Change cells in ' + (year ? label : 'the title'))
  edit.append(canvas)
  heading.replaceChildren(text, edit)
  heading.setAttribute('aria-label', label)
  heading.classList.add('letterpress')

  const rows = () => layout[narrow.matches ? 0 : 1]
  let board = printLines(rows())
  let timer
  let generation
  let disturbed = false
  // Title ink belongs to the printed squares, independent of the animation phase.
  const accents = year ? null : new Set()
  const paint = () => draw(canvas, board, { highlight: year && disturbed, accents })
  function update(next) {
    const { w, cells } = board
    if (accents && disturbed) {
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === next[i]) continue
        const x = i % w
        const y = Math.floor(i / w)
        accents.add((y - y % patchSize) * w + x - x % patchSize)
      }
    }
    board.cells = next
    paint()
  }
  function stop() {
    clearTimeout(timer)
    timer = null
  }
  function finish() {
    stop()
    board = printLines(rows())
    disturbed = false
    paint()
  }
  function reset() {
    accents?.clear()
    finish()
  }

  // Keep ticking during a stroke. Once the last poke has had a chance to
  // evolve, grow back just the damaged patches using the original seeds.
  function tick() {
    update(evolve(board.cells, board.w, board.h, { wrap: false }))
    if (++generation < lastGeneration) timer = setTimeout(tick, 70)
    else if (disturbed) replay(board)
    else stop()
  }
  function replay(damaged) {
    stop()
    disturbed = false
    board = seedLines(rows(), damaged)
    generation = 0
    paint()
    timer = setTimeout(tick, 70)
  }
  function poke(points) {
    const radius = Math.round(Math.min(18, Math.max(8, (12 * board.w) / canvas.clientWidth)))
    disturbed = true
    generation = 0
    update(flip(board.cells, board.w, points, radius))
    if (motion.matches) timer ??= setTimeout(tick, 70)
    else {
      stop()
      timer = setTimeout(finish, 1500)
    }
  }
  editCells(edit, poke, reset)
  if (!year) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'replay-title'
    button.textContent = '↻ Replay title'
    button.onclick = () => replay()
    button.hidden = !motion.matches
    heading.after(button)
    motion.addEventListener('change', () => {
      button.hidden = !motion.matches
    })
    narrow.addEventListener('change', reset)
  }
  paint()
  window.addEventListener('themechange', paint)
  motion.addEventListener('change', finish)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) finish()
  })
  return (x, y) => poke([[Math.floor(board.w * x), Math.floor(board.h * y)]])
}
