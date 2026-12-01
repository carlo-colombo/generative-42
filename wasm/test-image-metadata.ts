import assert from 'node:assert/strict'
import { addTextMetadataToPng } from '../src/image-metadata'

const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
const emptyChunk = (type: string) => {
  const bytes = new Uint8Array(12)
  new DataView(bytes.buffer).setUint32(0, 0)
  bytes.set(new TextEncoder().encode(type), 4)
  return bytes
}
const png = new Blob([signature, emptyChunk('IDAT'), emptyChunk('IEND')], { type: 'image/png' })
const result = new Uint8Array(await (await addTextMetadataToPng(png, {
  Author: 'A. Example',
  Description: '{"createdWith":"Generative42","effect":"duotone"}',
})).arrayBuffer())

let offset = signature.length
const chunks: { type: string; data: Uint8Array }[] = []
while (offset + 12 <= result.length) {
  const length = new DataView(result.buffer, result.byteOffset + offset, 4).getUint32(0)
  const type = new TextDecoder().decode(result.subarray(offset + 4, offset + 8))
  chunks.push({ type, data: result.subarray(offset + 8, offset + 8 + length) })
  offset += 12 + length
}
assert.deepEqual(chunks.map(({ type }) => type), ['iTXt', 'iTXt', 'IDAT', 'IEND'])
const metadata = Object.fromEntries(chunks.filter(({ type }) => type === 'iTXt').map(({ data }) => {
  const separator = data.indexOf(0)
  const keyword = new TextDecoder().decode(data.subarray(0, separator))
  return [keyword, new TextDecoder().decode(data.subarray(separator + 5))]
}))
assert.equal(metadata.Author, 'A. Example')
assert.equal(metadata.Description, '{"createdWith":"Generative42","effect":"duotone"}')
console.log('PNG text metadata: author and UTF-8 description')
