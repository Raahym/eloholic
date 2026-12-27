import { describe, expect, it } from 'vitest'
import { readOpenLink } from './openLink'

describe('links from the browser extension', () => {
  it('reads a link that keeps everything after the #', () => {
    expect(readOpenLink({ search: '', hash: '#site=chesscom&id=123456&players=alice%2Cbob' })).toEqual({
      site: 'chesscom',
      id: '123456',
      players: ['alice', 'bob'],
      pgn: undefined,
    })
    expect(readOpenLink({ search: '', hash: '#site=lichess&id=abcdefgh' })).toEqual({ site: 'lichess', id: 'abcdefgh', players: [], pgn: undefined })
  })
  it("reads a bot game's moves as the extension writes them", () => {
    const pgn = '[White "you"]\n[Black "Martin"]\n\n1. e4 e5 2. Qh5+ Ke7 3. Qxe5# 1-0'
    const hash = `#${new URLSearchParams({ site: 'chesscom', id: 'computer-42', pgn })}`
    expect(readOpenLink({ search: '', hash })).toEqual({ site: 'chesscom', id: 'computer-42', players: [], pgn })
  })
  it('still reads links from the extension before 0.2.0', () => {
    expect(readOpenLink({ site: 'chesscom', id: '123456', search: '?players=alice,bob', hash: '' })).toEqual({
      site: 'chesscom',
      id: '123456',
      players: ['alice', 'bob'],
      pgn: undefined,
    })
    expect(readOpenLink({ site: 'chesscom', id: 'computer-42', search: '', hash: `#pgn=${encodeURIComponent('1. e4 e5')}` })?.pgn).toBe('1. e4 e5')
  })
  it('is nothing without a site and a game', () => {
    expect(readOpenLink({ search: '', hash: '' })).toBeNull()
    expect(readOpenLink({ search: '', hash: '#site=lichess' })).toBeNull()
  })
})
