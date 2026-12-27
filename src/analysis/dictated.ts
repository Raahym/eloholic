import { Chess, type PieceSymbol, type Square } from 'chess.js'
import { PIECE_VALUE } from '../lib/chess'
import { exchangeGain, withTurn } from './sacrifice'

/**
 * Whether the position dictated the move, so that finding it was no feat:
 * - the king's only legal move out of check, or
 * - a piece the opponent could win, taken to the only square where it can't be won (a king
 *   move or a move out of check doesn't count).
 *
 * chess.com never calls these great. In 750 titled games it gave none of 221 such king moves
 * the label and none of 738 such escapes, where we had given it to 67 and 159.
 */
export function dictatedMove(fenBefore: string, from: Square, to: Square, promotion?: PieceSymbol): boolean {
  const before = new Chess(fenBefore)
  const piece = before.get(from)
  if (!piece) return false
  if (piece.type === 'k') return before.inCheck() && before.moves({ square: from }).length === 1
  if (before.inCheck()) return false

  const enemy = piece.color === 'w' ? 'b' : 'w'
  if (exchangeGain(withTurn(before, enemy), from) <= 0) return false
  let safe = 0
  let playedSafe = false
  for (const m of before.moves({ square: from, verbose: true })) {
    const won = (m.captured ? PIECE_VALUE[m.captured] : 0) + (m.promotion ? PIECE_VALUE[m.promotion] - PIECE_VALUE.p : 0)
    const after = new Chess(m.after)
    const lost = after.isGameOver() ? 0 : exchangeGain(after, m.to)
    if (won < lost) continue
    safe++
    if (m.to === to && m.promotion === promotion) playedSafe = true
  }
  return playedSafe && safe === 1
}
