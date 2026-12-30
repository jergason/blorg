// A 7-row alphabet. Each pixel starts as a block of living cells.
const letters = {
  J: '0001111 0000111 0000111 0000111 1100111 1111110 0111100',
  A: '0011100 0111110 1110111 1100011 1111111 1100011 1100011',
  M: '1100011 1110111 1111111 1111111 1101011 1100011 1100011',
  I: '111 111 111 111 111 111 111',
  S: '0111110 1110111 1110000 0111110 0000111 1110111 0111110',
  O: '0111110 1110111 1100011 1100011 1100011 1110111 0111110',
  N: '1100011 1110011 1111011 1111111 1101111 1100111 1100011',
  D: '1111100 1111110 1100111 1100011 1100111 1111110 1111100',
  C: '0111110 1110111 1100000 1100000 1100000 1110111 0111110',
  E: '111111 111111 110000 111110 110000 111111 111111',
  ' ': '00 00 00 00 00 00 00',
}
export const cellsFor = (w, h, live) =>
  Uint8Array.from({ length: w * h }, (_, p) => (live(p % w, Math.floor(p / w)) ? 1 : 0))
export function evolve(board, w, h, { wrap = true } = {}) {
  return board.map((v, p) => {
    // Leave a dead border on headings so a poke at the top stays there.
    if (!wrap && (p < w || p >= w * (h - 1) || p % w === 0 || p % w === w - 1)) return 0
    const x = p % w,
      y = Math.floor(p / w),
      l = (x + w - 1) % w,
      r = (x + 1) % w,
      u = ((y + h - 1) % h) * w,
      d = ((y + 1) % h) * w
    const n =
      board[u + l] +
      board[u + x] +
      board[u + r] +
      board[y * w + l] +
      board[y * w + r] +
      board[d + l] +
      board[d + x] +
      board[d + r]
    return +(n === 3 || (n === 2 && v))
  })
}

// A solid 5×5 nib for the name. Larger marks need air between the cells
// or the entire middle dies in one tick. A second identical stroke undoes it.
export function flip(cells, w, points, radius = 2) {
  const next = cells.slice()
  for (const [x, y] of points) {
    const random = randomStream(y * w + x)
    const right = Math.min(w - 1, x + radius)
    const bottom = Math.min(cells.length / w - 1, y + radius)
    for (let row = Math.max(0, y - radius); row <= bottom; row++) {
      for (let col = Math.max(0, x - radius); col <= right; col++) {
        const d = (col - x) ** 2 + (row - y) ** 2
        if (radius === 2 || d === 0 || (d <= radius ** 2 && random() < 0.25)) next[row * w + col] ^= 1
      }
    }
  }
  return next
}

const wordRows = (str) =>
  Array.from({ length: 7 }, (_, i) => Array.from(str, (ch) => letters[ch].split(' ')[i]).join('0'))
export const randomStream = (seed) => () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296

// Four pairs of Life seeds. Each is a 6×6 patch inside an empty 8×8 square.
// # = shared cell, + = only in a letter, - = only in a blank square.
// They were found by searching for confined ancestors of four still lifes,
// then moving one cell and checking for extinction. No per-tile rules.
const lifePairs = [
  ['.#.##.', '##.#..', '.-.#..', '###...', '+..###', '..#..#'],
  ['.#..#.', '.###.#', '.#-#.#', '##....', '#....#', '.+..##'],
  ['...##.', '####.#', '.#-...', '.##...', '+...##', '.##..#'],
  ['##.+..', '.###.#', '.-..##', '.##...', '##..##', '..#...'],
]
export const patchSize = 8
export const lastGeneration = 12

// One printed pixel is four stable 2×2 blocks. Keep the cells behind it
// so that any part of a finished letter can start evolving again.
const block = (i) => [1, 2, 4, 5].includes(i)
const dot = cellsFor(patchSize, patchSize, (x, y) => block(x) && block(y))
const blank = new Uint8Array(patchSize * patchSize)
const printed = (bit) => (bit === '1' ? dot : blank)
export const matchesPatch = (cells, w, start, patch = dot) =>
  patch.every((value, i) => cells[start + Math.floor(i / patchSize) * w + (i % patchSize)] === value)

const seedPatch = (pair, filled, transpose = false) =>
  cellsFor(patchSize, patchSize, (x, y) => {
    const row = transpose ? x : y
    const col = transpose ? y : x
    const symbol = pair[row - 1]?.[col - 1]
    return symbol === '#' || symbol === (filled ? '+' : '-')
  })
function typesetLines(lines, tile) {
  const columns = Math.max(...lines.map((line) => line.length))
  const w = columns * patchSize
  const h = lines.length * patchSize
  const patches = lines.map((line, y) =>
    Array.from(line.padEnd(columns, '0'), (bit, x) => tile(bit, (y * w + x) * patchSize)),
  )
  const cells = cellsFor(
    w,
    h,
    (x, y) =>
      patches[Math.floor(y / patchSize)][Math.floor(x / patchSize)][
        (y % patchSize) * patchSize + (x % patchSize)
      ],
  )
  return { cells, w, h }
}

export const printLines = (lines) => typesetLines(lines, printed)

// Passing a live board re-seeds only the pixels that need mending.
export function seedLines(lines, current) {
  const choose = randomStream(2011)
  return typesetLines(lines, (bit, start) => {
    const pair = lifePairs[Math.floor(choose() * lifePairs.length)]
    const transpose = choose() < 0.5
    if (current && matchesPatch(current.cells, current.w, start, printed(bit))) return printed(bit)
    return seedPatch(pair, bit === '1', transpose)
  })
}

// Narrower, seven-row companion to the masthead. One byte per row, in hex.
// Width is set by the widest row, so I, J and punctuation take less space.
const displayFace = {
  A: '0e1b1b1f1b1b1b',
  B: '1e1b1b1e1b1b1e',
  C: '0f18181818180f',
  D: '1e1b1b1b1b1b1e',
  E: '0f0c0c0f0c0c0f',
  F: '0f0c0c0f0c0c0c',
  G: '0f18181b1b1b0f',
  H: '1b1b1b1f1b1b1b',
  I: '03030303030303',
  J: '030303031b1b0e',
  K: '1b1b1e1c1e1b1b',
  L: '0c0c0c0c0c0c0f',
  M: '63777f6b636363',
  N: '333b3b3f373733',
  O: '0e1b1b1b1b1b0e',
  P: '1e1b1b1e181818',
  Q: '0e1b1b1b1b1e07',
  R: '1e1b1b1e1e1b1b',
  S: '0f18180e03031e',
  T: '3f3f0c0c0c0c0c',
  U: '1b1b1b1b1b1b0e',
  V: '333333331e1e0c',
  W: '6363636b7f7763',
  X: '33331e0c1e3333',
  Y: '33331e0c0c0c0c',
  Z: '1f03060c18181f',
  0: '0e1b1b1b1b1b0e',
  1: '03070303030303',
  2: '1e0303060c181f',
  3: '1e03030e03031e',
  4: '031b1b1b1f0303',
  5: '1f18181e03031e',
  6: '0f18181e1b1b0e',
  7: '1f030306060c0c',
  8: '0e1b1b0e1b1b0e',
  9: '0e1b1b0f03031e',
  "'": '03030200000000',
  '!': '03030303030003',
  '?': '1e0303060c000c',
  '&': '1c36361c373b1e',
  '.': '00000000000303',
  ',': '00000000030302',
  ':': '00030300030300',
  '-': '0000000f000000',
  '(': '03060606060603',
  ')': '06030303030306',
  '/': '01010202040408',
  '>': '00180c060c1800',
  '<': '0003060c060300',
}
const glyphs = Object.fromEntries(
  Object.entries(displayFace).map(([ch, hex]) => {
    const rows = hex.match(/../g).map((byte) => parseInt(byte, 16).toString(2))
    const width = Math.max(...rows.map((row) => row.length))
    return [ch, rows.map((row) => row.padStart(width, '0'))]
  }),
)
glyphs[' '] = Array(7).fill('00')

const textRows = (line) =>
  Array.from({ length: 7 }, (_, i) => Array.from(line, (ch) => glyphs[ch][i]).join('0'))

// Balance the last two lines as carefully as the first. Never split a word.
export function setHeading(label, columns) {
  const text = label.trim().replace(/’/g, "'").replace(/\s+/g, ' ').toUpperCase()
  if (!text || Array.from(text).some((ch) => !glyphs[ch])) return null
  const words = text.split(' ')
  const widths = words.map((word) => textRows(word)[0].length)
  const limit = Math.max(columns, ...widths)
  const best = []
  best[words.length] = { cost: 0, lines: [] }
  for (let i = words.length - 1; i >= 0; i--) {
    let width = 0
    for (let j = i; j < words.length; j++) {
      width += widths[j] + (j === i ? 0 : 4)
      if (width > limit) break
      const rest = best[j + 1]
      const cost = (limit - width) ** 2 + rest.cost
      if (!best[i] || cost < best[i].cost) {
        best[i] = { cost, lines: [words.slice(i, j + 1).join(' '), ...rest.lines] }
      }
    }
  }
  return best[0].lines.flatMap((line, i) => (i ? ['', '', ...textRows(line)] : textRows(line)))
}

const dance = wordRows('DANCE')
const jamison = wordRows('JAMISON')
const indent = '0'.repeat(jamison[0].length - dance[0].length)
export const nameRows = [...jamison, '', ...dance.map((row) => indent + row)]

// The HTTP error occupies exactly the same 51 × 15 squares as the name.
const four = [
  '000000011111100',
  '000000111111100',
  '000001111111100',
  '000011111111100',
  '000111110111100',
  '001111100111100',
  '011111000111100',
  '111110000111100',
  '111100000111100',
  '111111111111111',
  '111111111111111',
  '111111111111111',
  '000000000111100',
  '000000000111100',
  '000000000111100',
]
const ring = ['000111111111000', '001111111111100', '011111111111110', '111110000011111']
const middle = [...ring, ...Array(7).fill('111100000001111'), ...ring.toReversed()]
export const errorRows = four.map((row, i) => [row, middle[i], row].join('000'))
