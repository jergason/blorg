import assert from 'node:assert/strict'
import test from 'node:test'
import {
  cellsFor,
  errorRows,
  evolve,
  flip,
  lastGeneration,
  nameRows,
  patchSize,
  printLines,
  seedLines,
  setHeading,
} from '../assets/js/life.js'

test('a blinker oscillates across the edge of the board', () => {
  const horizontal = cellsFor(5, 5, (x, y) => [4, 0, 1].includes(x) && y === 0)
  const vertical = cellsFor(5, 5, (x, y) => x === 0 && [4, 0, 1].includes(y))
  assert.deepEqual(evolve(horizontal, 5, 5), vertical)
  assert.deepEqual(evolve(vertical, 5, 5), horizontal)
})

test('a stroke can be undone and does not wrap or mutate the original', () => {
  const cells = new Uint8Array(100)
  const points = [[0, 0], [9, 9]]
  const changed = flip(cells, 10, points)
  assert.deepEqual(changed, cellsFor(10, 10, (x, y) => (x < 3 && y < 3) || (x > 6 && y > 6)))
  assert.deepEqual(flip(changed, 10, points), cells)
  assert.deepEqual(cells, new Uint8Array(100))
})

test('Life at the edge of a heading stays on that side', () => {
  const cells = cellsFor(8, 8, (x, y) => x === 0 && y >= 1 && y <= 3)
  assert.equal(evolve(cells, 8, 8)[2 * 8 + 7], 1)
  assert.equal(evolve(cells, 8, 8, { wrap: false })[2 * 8 + 7], 0)
})

test('switching from the name to 404 preserves the board dimensions', () => {
  const size = (rows) => [Math.max(...rows.map((row) => row.length)), rows.length]
  assert.deepEqual(size(nameRows), [51, 15])
  assert.deepEqual(size(errorRows), size(nameRows))
})

for (const [label, rows] of [
  ['name', nameRows],
  ['404', errorRows],
  ['year', setHeading('2026', 73)],
  ['wrapped title', setHeading('Reclaiming Email', 73)],
]) {
  test(label + ' resolves on generation twelve and stays put', () => {
    const { cells, w, h } = seedLines(rows)
    // Each visible square consists of four stable 2 × 2 blocks.
    const inside = (i) => [1, 2, 4, 5].includes(i % patchSize)
    const expected = cellsFor(
      w,
      h,
      (x, y) => inside(x) && inside(y) && rows[Math.floor(y / patchSize)][Math.floor(x / patchSize)] === '1',
    )
    assert.deepEqual(printLines(rows), { cells: expected, w, h })
    let board = cells
    for (let generation = 0; generation < lastGeneration; generation++) {
      assert.notDeepEqual(board, expected)
      board = evolve(board, w, h)
    }
    assert.deepEqual(board, expected)
    assert.deepEqual(evolve(board, w, h), board)
  })
}

for (const label of ['2026', 'Starting A New Job And Noticing Things']) {
  test(label + ' regrows only the damaged part, even after repeated edits', () => {
    const rows = setHeading(label, 73)
    const { cells, w, h } = printLines(rows)
    const run = (start) => {
      let current = start
      for (let i = 0; i < lastGeneration; i++) current = evolve(current, w, h, { wrap: false })
      return current
    }
    const poke = flip(cells, w, [[0, 0], [19, 21]], 14)
    const edited = run(flip(evolve(poke, w, h, { wrap: false }), w, [[30, 24]], 14))
    assert.notDeepEqual(edited, cells)
    const repair = seedLines(rows, { cells: edited, w, h })
    assert.notDeepEqual(repair.cells, cells)
    for (let y = 0; y < h; y++) {
      const right = y * w + w / 2
      assert.deepEqual(repair.cells.subarray(right, right + w / 2), cells.subarray(right, right + w / 2))
    }
    assert.deepEqual(run(repair.cells), cells)
  })
}

test('an unfamiliar glyph leaves the HTML title alone', () => {
  assert.equal(setHeading('🦞', 73), null)
})
