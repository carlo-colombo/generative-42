import assert from 'node:assert/strict'
import { magicLasso } from '../src/magic-lasso'

function image(width: number, height: number, colorAt: (x: number, y: number) => number[]): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4
      pixels.set([...colorAt(x, y), 255], offset)
    }
  }
  return pixels
}

function bounds(points: { x: number; y: number }[]) {
  return {
    minX: Math.min(...points.map((point) => point.x)),
    maxX: Math.max(...points.map((point) => point.x)),
  }
}

const width = 6
const height = 4
const gradient = image(width, height, (x) => [x * 15, x * 15, x * 15])
const colorRegion = magicLasso(gradient, width, height, 0, 0, 'color', 10)
const edgeRegion = magicLasso(gradient, width, height, 0, 0, 'edge', 10)
assert.ok(colorRegion)
assert.ok(edgeRegion)
assert.equal(bounds(colorRegion).maxX, 1)
assert.equal(bounds(edgeRegion).maxX, width - 1)
assert.equal(magicLasso(gradient, width, height, -1, 0, 'both', 50), null)

console.log('Magic lasso color and edge selection passed')
