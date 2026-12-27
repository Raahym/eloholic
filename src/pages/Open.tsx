import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { openGame, type OpenSite } from '../import/openGame'
import { readOpenLink } from '../import/openLink'
import { useSettings } from '../settings'
import { track } from '../lib/analytics'

/**
 * /open#site=chesscom&id=<id>&players=a,b, and the older /open/chesscom/<id>?players=a,b:
 * where the browser extension's "Review on Eloholic" button lands (see readOpenLink).
 * Finds the game, then opens its review.
 */
export default function Open() {
  const params = useParams()
  const { search, hash } = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const ac = new AbortController()
    const link = readOpenLink({ site: params.site, id: params.id, search, hash })
    const site = link?.site
    const known = site === 'chesscom' || site === 'lichess'
    // lichess game URLs add 4 characters for the player's side; the game is the first 8.
    const gameId = site === 'lichess' ? link?.id.slice(0, 8) : link?.id
    if (!link || !known || !gameId || (site === 'chesscom' && !/^(computer-)?\d+$/.test(gameId))) {
      setError("That link doesn't point to a chess.com or lichess game.")
      return
    }
    const { accounts, lichessToken } = useSettings.getState()
    openGame(site as OpenSite, gameId, {
      players: link.players,
      pgn: link.pgn,
      accounts,
      lichessToken: lichessToken || undefined,
      signal: ac.signal,
    })
      .then(({ game, from }) => {
        track('game_opened_from_site', { site, from, yours: !!game.userColor })
        navigate(`/review/${encodeURIComponent(game.id)}`, { replace: true })
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setError((e as Error).message || 'Could not open that game.')
      })
    return () => ac.abort()
  }, [params.site, params.id, search, hash, navigate])

  return (
    <div className="mx-auto max-w-md space-y-3 p-10 text-center">
      {error ? (
        <>
          <p>{error}</p>
          <Link to="/" className="text-accent underline">
            Go to your games
          </Link>
        </>
      ) : (
        <p className="text-muted">Opening your game…</p>
      )}
    </div>
  )
}
