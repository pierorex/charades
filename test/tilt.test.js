import test from 'node:test'
import assert from 'node:assert/strict'
import { createTilt, facing } from '../site/tilt.js'

// beta/gamma as reported by deviceorientation
const UPRIGHT = [90, 0]
const SIDEWAYS = [0, -90] // landscape, on the forehead
const CEILING = [0, 0]
const FLOOR = [180, 0]

const run = (...poses) => {
  const tilt = createTilt()
  return poses.map(([b, g]) => tilt(b, g).action)
}

test('facing is 1 at the ceiling, -1 at the floor and 0 upright either way round', () => {
  assert.equal(facing(...CEILING), 1)
  assert.equal(facing(...FLOOR), -1)
  assert.ok(Math.abs(facing(...UPRIGHT)) < 1e-9)
  assert.ok(Math.abs(facing(...SIDEWAYS)) < 1e-9)
})

test('down is got, up is skip', () => {
  assert.deepEqual(run(UPRIGHT, FLOOR), [null, 'got'])
  assert.deepEqual(run(SIDEWAYS, CEILING), [null, 'skip'])
})

test('landscape tilts work both ways', () => {
  assert.deepEqual(run(SIDEWAYS, [0, -30], SIDEWAYS, [0, -150]), [null, 'skip', null, 'got'])
})

test('nothing fires until the phone has first been upright', () => {
  assert.deepEqual(run(CEILING, FLOOR, UPRIGHT, FLOOR), [null, null, null, 'got'])
})

test('one tilt counts once until the phone is upright again', () => {
  assert.deepEqual(run(UPRIGHT, FLOOR, FLOOR, [150, 0], FLOOR, UPRIGHT, FLOOR), [null, 'got', null, null, null, null, 'got'])
})

test('small wobbles are ignored', () => {
  assert.deepEqual(run(UPRIGHT, [70, 0], [110, 0]), [null, null, null])
})

test('reports whether the phone is back upright', () => {
  const tilt = createTilt()
  assert.equal(tilt(...UPRIGHT).ready, true)
  assert.equal(tilt(...FLOOR).ready, false)
  assert.equal(tilt(...UPRIGHT).ready, true)
})
