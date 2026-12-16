export const FONT_SIZE_MIN = 10
export const FONT_SIZE_MAX = 3000
export const FONT_SIZE_SLIDER_STEPS = 1000

export function fontSizeAtSliderPosition(position: number): number {
  const progress = Math.max(0, Math.min(FONT_SIZE_SLIDER_STEPS, position)) / FONT_SIZE_SLIDER_STEPS
  return Math.round(FONT_SIZE_MIN * (FONT_SIZE_MAX / FONT_SIZE_MIN) ** progress)
}

export function fontSizeSliderPosition(size: number): number {
  const value = Math.max(FONT_SIZE_MIN, Math.min(FONT_SIZE_MAX, size))
  return Math.round(Math.log(value / FONT_SIZE_MIN) / Math.log(FONT_SIZE_MAX / FONT_SIZE_MIN) * FONT_SIZE_SLIDER_STEPS)
}
