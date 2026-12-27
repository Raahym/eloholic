import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readOpenLink } from './openLink'

// The extension's script as shipped: it has no build step, so it is run here on a stand-in page.
const script = readFileSync(new URL('../../extension/content.js', import.meta.url), 'utf8')

/** The button's link on a page with this address, or null when the button stays hidden. */
function buttonOn(address: string, page: { board?: boolean; names?: string[] } = {}): string | null {
  const link = { href: '', addEventListener() {} }
  const root = { innerHTML: '', querySelector: (q: string) => (q === 'a' ? link : { addEventListener() {} }) }
  const host = { style: { cssText: '', display: '' }, attachShadow: () => root }
  const document = {
    createElement: () => host,
    documentElement: { appendChild() {} },
    querySelector: (q: string) => (q === 'cg-board' && page.board !== false ? {} : null),
    querySelectorAll: () => (page.names ?? []).map((textContent) => ({ textContent })),
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
  }
  const chrome = { runtime: { getURL: (path: string) => path } }
  new Function('location', 'document', 'chrome', 'setInterval', 'Event', script)(new URL(address), document, chrome, () => 0, class {})
  return host.style.display === 'block' ? link.href : null
}

/** What the app makes of the button's link. */
const opened = (href: string | null) => href && readOpenLink({ search: new URL(href).search, hash: new URL(href).hash })

describe("the extension's button", () => {
  it('shows on lichess game pages, at their new address and the old one', () => {
    const game = { site: 'lichess', id: 'xvjfHzSa', players: [], pgn: undefined }
    expect(opened(buttonOn('https://lichess.org/game/xvjfHzSa'))).toEqual(game)
    expect(opened(buttonOn('https://lichess.org/game/xvjfHzSa/black'))).toEqual(game)
    expect(opened(buttonOn('https://lichess.org/xvjfHzSa'))).toEqual(game)
    // Your own game's address has four more characters for your side.
    expect(opened(buttonOn('https://lichess.org/game/xvjfHzSaAb12'))).toEqual(game)
  })
  it('stays off other lichess pages', () => {
    expect(buttonOn('https://lichess.org/training')).toBeNull()
    expect(buttonOn('https://lichess.org/analysis')).toBeNull()
    expect(buttonOn('https://lichess.org/game/export/xvjfHzSa')).toBeNull()
    expect(buttonOn('https://lichess.org/@/somebody')).toBeNull()
    // Eight letters, but no board on the page.
    expect(buttonOn('https://lichess.org/patrons1', { board: false })).toBeNull()
  })
  it('shows on chess.com game pages with both players', () => {
    const game = { site: 'chesscom', id: '123456789', players: ['alice_w', 'bob-b'], pgn: undefined }
    const names = ['alice_w', 'bob-b']
    expect(opened(buttonOn('https://www.chess.com/game/live/123456789', { names }))).toEqual(game)
    expect(opened(buttonOn('https://www.chess.com/game/daily/123456789', { names }))).toEqual(game)
    expect(opened(buttonOn('https://www.chess.com/analysis/game/live/123456789/review', { names }))).toEqual(game)
  })
  it('stays off the chess.com page you play on', () => {
    expect(buttonOn('https://www.chess.com/play/online')).toBeNull()
    expect(buttonOn('https://www.chess.com/home')).toBeNull()
  })
  it('keeps the game out of the part of the link that is sent to a server', () => {
    const href = new URL(buttonOn('https://www.chess.com/game/live/123456789', { names: ['alice_w', 'bob-b'] })!)
    expect(href.origin + href.pathname + href.search).toBe('https://eloholic.pages.dev/open')
  })
})
