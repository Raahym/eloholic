import { describe, expect, it } from 'vitest'
import { onOldAddress } from './moved'

describe('the old address', () => {
  it('is only the first pages.dev one', () => {
    expect(onOldAddress('eloholic.pages.dev')).toBe(true)
    expect(onOldAddress('eloholic.com')).toBe(false)
    expect(onOldAddress('localhost')).toBe(false)
    // A pull request's preview.
    expect(onOldAddress('abc123.eloholic.pages.dev')).toBe(false)
  })
})
