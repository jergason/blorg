import assert from 'node:assert/strict'
import test from 'node:test'
import {
  cellsFor,
  errorRows,
  evolve,
  lastGeneration,
  nameRows,
  patchSize,
  seedLines,
  setHeading,
} from '../assets/js/life.js'

test('a blinker oscillates across the edge of the board', () => {
  const horizontal = cellsFor(5, 5, (x, y) => [4, 0, 1].includes(x) && y === 0)
  const vertical = cellsFor(5, 5, (x, y) => x === 0 && [4, 0, 1].includes(y))
  assert.deepEqual(evolve(horizontal, 5, 5), vertical)
  assert.deepEqual(evolve(vertical, 5, 5), horizontal)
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
    let board = cells
    for (let generation = 0; generation < lastGeneration; generation++) {
      assert.notDeepEqual(board, expected)
      board = evolve(board, w, h)
    }
    assert.deepEqual(board, expected)
    assert.deepEqual(evolve(board, w, h), board)
  })
}

test('an unfamiliar glyph leaves the HTML title alone', () => {
  assert.equal(setHeading('🦞', 73), null)
})
