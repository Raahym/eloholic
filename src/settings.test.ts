import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, SETTINGS_VERSION, migrateSettings } from './settings'

describe('best-move arrows', () => {
  // A line explored in a review must show the best move without a trip to Settings. Turning this
  // default off (versions 11 and before did, for a few days) takes that arrow from everyone new.
  it('are on by default', () => {
    expect(DEFAULT_SETTINGS.showBestArrow).toBe(true)
  })

  it('come back on for settings saved while they were off by default', () => {
    const saved = { ...DEFAULT_SETTINGS, showBestArrow: false, showReplyArrow: false, boardTheme: 'green' }
    expect(migrateSettings(saved, 11)).toMatchObject({ showBestArrow: true, showReplyArrow: false, boardTheme: 'green' })
    // Settings from before the arrow setting was saved at all.
    expect(migrateSettings({ boardTheme: 'green' }, 5).showBestArrow).toBe(true)
  })

  it('stay off once turned off after that', () => {
    const saved = { ...DEFAULT_SETTINGS, showBestArrow: false }
    expect(migrateSettings(saved, SETTINGS_VERSION).showBestArrow).toBe(false)
    expect(migrateSettings(saved, SETTINGS_VERSION + 1).showBestArrow).toBe(false)
  })
})
