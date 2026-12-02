export type MagicMode = 'color' | 'edge' | 'both'
export type MagicPoint = { x: number; y: number }

const NEIGHBORS = [
  [0, -1], [1, -1], [1, 0], [1, 1],
  [0, 1], [-1, 1], [-1, 0], [-1, -1],
] as const
const FLOOD_NEIGHBORS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const
const MAX_CONTOUR_POINTS = 2048

export function magicLasso(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  seedX: number,
  seedY: number,
  mode: MagicMode,
  sensitivity: number,
): MagicPoint[] | null {
  const count = width * height
  const startX = Math.floor(seedX)
  const startY = Math.floor(seedY)
  if (width < 1 || height < 1 || pixels.length < count * 4 || startX < 0 || startY < 0 || startX >= width || startY >= height) return null

  const threshold = 5 + (Math.max(1, Math.min(100, sensitivity)) * 1.5)
  const state = new Uint8Array(count)
  const queue = new Uint32Array(count)
  let head = 0
  let tail = 0
  const start = startY * width + startX
  const seedOffset = start * 4
  state[start] = 1
  queue[tail++] = start

  while (head < tail) {
    const index = queue[head++]
    const x = index % width
    const y = Math.floor(index / width)
    const offset = index * 4
    for (const [dx, dy] of FLOOD_NEIGHBORS) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue
      const next = ny * width + nx
      if (state[next] !== 0) continue
      const nextOffset = next * 4
      const colorDelta = Math.max(
        Math.abs(pixels[nextOffset] - pixels[seedOffset]),
        Math.abs(pixels[nextOffset + 1] - pixels[seedOffset + 1]),
        Math.abs(pixels[nextOffset + 2] - pixels[seedOffset + 2]),
      )
      const edgeDelta = Math.max(
        Math.abs(pixels[nextOffset] - pixels[offset]),
        Math.abs(pixels[nextOffset + 1] - pixels[offset + 1]),
        Math.abs(pixels[nextOffset + 2] - pixels[offset + 2]),
      )
      const accepted = (mode === 'edge' || colorDelta <= threshold) && (mode === 'color' || edgeDelta <= threshold)
      state[next] = accepted ? 1 : 2
      if (accepted) queue[tail++] = next
    }
  }

  let first = -1
  for (let i = 0; i < count; i++) {
    if (state[i] === 1 && (first < 0 || i < first)) first = i
  }
  if (first < 0) return null

  const origin = { x: first % width, y: Math.floor(first / width) }
  let current = origin
  let backtrack = { x: origin.x - 1, y: origin.y }
  let firstNext: MagicPoint | null = null
  const contour: MagicPoint[] = []
  const maxSteps = Math.min(count * 4, 16_000_000)
  let closed = false

  for (let step = 0; step < maxSteps; step++) {
    contour.push(current)
    const backtrackDirection = NEIGHBORS.findIndex(([dx, dy]) => current.x + dx === backtrack.x && current.y + dy === backtrack.y)
    let next: MagicPoint | null = null
    let nextBacktrack: MagicPoint | null = null
    for (let offset = 1; offset <= 8; offset++) {
      const direction = (backtrackDirection + offset + 8) % 8
      const [dx, dy] = NEIGHBORS[direction]
      const x = current.x + dx
      const y = current.y + dy
      if (x >= 0 && y >= 0 && x < width && y < height && state[y * width + x] === 1) {
        const [previousX, previousY] = NEIGHBORS[(direction + 7) % 8]
        next = { x, y }
        nextBacktrack = { x: current.x + previousX, y: current.y + previousY }
        break
      }
    }
    if (!next || !nextBacktrack) return null
    if (!firstNext) firstNext = next
    else if (current.x === origin.x && current.y === origin.y && next.x === firstNext.x && next.y === firstNext.y) {
      contour.pop()
      closed = true
      break
    }
    backtrack = nextBacktrack
    current = next
  }

  if (!closed || contour.length < 3) return null
  if (contour.length > MAX_CONTOUR_POINTS) {
    const stride = contour.length / MAX_CONTOUR_POINTS
    return Array.from({ length: MAX_CONTOUR_POINTS }, (_, index) => contour[Math.floor(index * stride)])
  }
  return contour
}
