import assert from 'node:assert/strict'
import { fontSizeAtSliderPosition, fontSizeSliderPosition } from './font-size-scale'

assert.equal(fontSizeAtSliderPosition(0), 10)
assert.equal(fontSizeAtSliderPosition(1000), 3000)
assert.equal(fontSizeAtSliderPosition(-1), 10)
assert.equal(fontSizeAtSliderPosition(1001), 3000)
assert.equal(fontSizeAtSliderPosition(fontSizeSliderPosition(100)), 100)
assert.ok(fontSizeAtSliderPosition(1000) - fontSizeAtSliderPosition(999) > fontSizeAtSliderPosition(2) - fontSizeAtSliderPosition(1))

console.log('font-size slider scale checks passed')
