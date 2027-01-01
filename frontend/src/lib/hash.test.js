import test from 'node:test'
import assert from 'node:assert/strict'
import { decodeRouteSegment, parseHashRoute } from './hash.js'

// Regression test for #1: a malformed percent-encoding in the hash route used to
// throw `URIError: URI malformed` because the segment was decoded with a bare
// decodeURIComponent in App.jsx / lib/route.js. The parser must now fall back to
// the raw segment instead of crashing, and valid encodings must still decode.

test('decodeRouteSegment falls back to the raw segment for malformed encoding', () => {
  assert.equal(decodeRouteSegment('%E0%A4%A'), '%E0%A4%A')
})

test('decodeRouteSegment still decodes valid percent-encoding', () => {
  assert.equal(decodeRouteSegment('react%20hooks'), 'react hooks')
  assert.equal(decodeRouteSegment('%C3%A9'), '\u00e9')
})

test('decodeRouteSegment leaves plain segments untouched', () => {
  assert.equal(decodeRouteSegment('python'), 'python')
})

test('parseHashRoute does not throw on the malformed hash from the issue', () => {
  const { parts, path } = parseHashRoute('#/tech/%E0%A4%A')
  assert.equal(parts[0], 'tech')
  assert.equal(parts[1], '%E0%A4%A')
  assert.equal(path, '/tech/%E0%A4%A')
})

test('parseHashRoute keeps the app usable for a malformed segment further on', () => {
  const { parts } = parseHashRoute('#/rankings/%E0%A4%A')
  assert.deepEqual(parts, ['rankings', '%E0%A4%A'])
})

test('parseHashRoute splits path and query and decodes valid segments', () => {
  const { parts, query, path } = parseHashRoute('#/topics/new?tech=react%20hooks&about=Hi')
  assert.deepEqual(parts, ['topics', 'new'])
  assert.equal(path, '/topics/new')
  assert.equal(new URLSearchParams(query).get('tech'), 'react hooks')
  assert.equal(new URLSearchParams(query).get('about'), 'Hi')
})

test('parseHashRoute handles the empty hash (home)', () => {
  const { parts, query, path } = parseHashRoute('')
  assert.deepEqual(parts, [])
  assert.equal(query, '')
  assert.equal(path, '/')
})
