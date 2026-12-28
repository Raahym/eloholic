import { describe, expect, it } from 'vitest'
import { boardSizeIn, outOfStep } from './size'

describe('boardSizeIn', () => {
  it('rounds the width down to whole device pixels per square', () => {
    // An iPhone: 367 CSS px at 3 device px each is 1101, and 1096 is the nearest 8 below.
    expect(boardSizeIn({ width: 367, height: 367 }, 3).width).toBeCloseTo(1096 / 3)
    expect(boardSizeIn({ width: 367, height: 367 }, 1)).toEqual({ width: 360, height: 360 })
  })

  it('keeps the shape of the box', () => {
    const size = boardSizeIn({ width: 400, height: 200 }, 1)
    expect(size).toEqual({ width: 400, height: 200 })
  })
})

describe('outOfStep', () => {
  const box = { width: 367, height: 367 }

  it('accepts the size chessground would pick', () => {
    expect(outOfStep(boardSizeIn(box, 3), box, 3)).toBe(false)
    // Browsers lay out in fractions of a pixel, so a read is rarely exact.
    expect(outOfStep({ width: 365.328, height: 365.328 }, box, 3)).toBe(false)
  })

  it('catches a board measured while hidden and shown since', () => {
    // 0 wide with the height it had before: every piece would sit on the a-file.
    expect(outOfStep({ width: 0, height: 365.33 }, box, 3)).toBe(true)
    expect(outOfStep({ width: 0, height: 0 }, box, 3)).toBe(true)
  })

  it('catches a size left over from before the box changed', () => {
    expect(outOfStep({ width: 320, height: 320 }, box, 3)).toBe(true)
    expect(outOfStep({ width: 365.33, height: 320 }, box, 3)).toBe(true)
  })

  it('has nothing to say about a hidden board', () => {
    expect(outOfStep({ width: 0, height: 365.33 }, { width: 0, height: 0 }, 3)).toBeNull()
    expect(outOfStep({ width: 320, height: 320 }, { width: 367, height: 0 }, 3)).toBeNull()
  })
})
