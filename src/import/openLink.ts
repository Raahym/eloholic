/** The game an extension link asks for. */
export interface OpenLink {
  site: string
  id: string
  /** chess.com usernames from the game page, so we know whose archive to look in. */
  players: string[]
  /** A chess.com bot game's moves: its API doesn't have those games. */
  pgn?: string
}

/**
 * Reads a link from the browser extension's Review on Eloholic button.
 *
 * Since extension 0.2.0 everything is after the `#`, which browsers don't send to any server:
 * `/open#site=chesscom&id=123&players=a,b`. Older ones put the site and id in the path and the
 * players in the query: `/open/chesscom/123?players=a,b`, with a bot game's moves in `#pgn=`.
 */
export function readOpenLink(parts: { site?: string; id?: string; search: string; hash: string }): OpenLink | null {
  const hash = new URLSearchParams(parts.hash.replace(/^#/, ''))
  const search = new URLSearchParams(parts.search)
  const site = parts.site ?? hash.get('site')
  const id = parts.id ?? hash.get('id')
  if (!site || !id) return null
  const players = (search.get('players') ?? hash.get('players') ?? '').split(',').filter(Boolean)
  return { site, id, players, pgn: hash.get('pgn') ?? undefined }
}
