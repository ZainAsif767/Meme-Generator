import test from 'node:test'
import assert from 'node:assert/strict'
import { outputSize, wrap } from '../src/layout.ts'

test('thumbnail images export at 1200 pixels wide', () => {
  assert.deepEqual(outputSize(960, 800), [1200, 1000])
})
test('large and tall images keep their aspect ratio within the canvas limit', () => {
  assert.deepEqual(outputSize(4800, 3600), [2048, 1536])
  assert.deepEqual(outputSize(1200, 4800), [512, 2048])
})
test('wrap prefers whole words and ignores whitespace-only captions', () => {
  const measure = (s: string) => s.length
  assert.deepEqual(wrap(' Hello    big world ', 9, measure), ['Hello big', 'world'])
  assert.deepEqual(wrap('   ', 9, measure), [])
})
test('long words break at grapheme boundaries', () => {
  assert.deepEqual(
    wrap('A👩🏽‍💻BC', 2, (s) => s.length),
    ['A', '👩🏽‍💻', 'BC'],
  )
})
test('intentional breaks survive wrapping and pasted Windows line endings', () => {
  const measure = (s: string) => s.length
  assert.deepEqual(wrap('A\nB\r\n\r\nC D E', 3, measure), ['A', 'B', '', 'C D', 'E'])
})
