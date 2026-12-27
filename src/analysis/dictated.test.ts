import { describe, expect, it } from 'vitest'
import { dictatedMove } from './dictated'

describe('moves the position dictates', () => {
  it("knows a threatened piece's only safe square", () => {
    // The h4 knight is attacked by the g5 pawn. f5 and g6 are covered by pawns, g2 is taken.
    const fen = '6k1/7p/4p3/6p1/7N/8/6P1/6K1 w - - 0 1'
    expect(dictatedMove(fen, 'h4', 'f3')).toBe(true)
    // Going to a square where it is lost anyway is not that move.
    expect(dictatedMove(fen, 'h4', 'f5')).toBe(false)
    // Another piece's move isn't either.
    expect(dictatedMove(fen, 'g1', 'f2')).toBe(false)
  })
  it('needs the other squares to lose material', () => {
    // Without the e6 pawn the knight is safe on f5 as well.
    expect(dictatedMove('6k1/7p/8/6p1/7N/8/6P1/6K1 w - - 0 1', 'h4', 'f3')).toBe(false)
  })
  it('needs the piece to be under attack', () => {
    // No g5 pawn: nothing made the knight move.
    expect(dictatedMove('6k1/7p/4p3/8/7N/8/6P1/6K1 w - - 0 1', 'h4', 'f3')).toBe(false)
  })
  it('counts a capture as safe when it wins as much as it loses', () => {
    // The attacked knight can also take the guarded bishop on f5: an even trade, so two ways out.
    expect(dictatedMove('6k1/7p/4p3/5bp1/7N/8/6P1/6K1 w - - 0 1', 'h4', 'f3')).toBe(false)
  })
  it("knows the king's only way out of check", () => {
    // Check from a1: f1 and h1 stay on the rook's rank, so only h2 is left, though Bf1 blocks too.
    const fen = '6k1/8/8/8/2B5/8/5PP1/r5K1 w - - 0 1'
    expect(dictatedMove(fen, 'g1', 'h2')).toBe(true)
    // The block is a choice.
    expect(dictatedMove(fen, 'c4', 'f1')).toBe(false)
    // With g2 open as well the king has a choice too.
    expect(dictatedMove('6k1/8/8/8/2B5/8/5P2/r5K1 w - - 0 1', 'g1', 'h2')).toBe(false)
  })
  it('leaves a quiet king move alone', () => {
    expect(dictatedMove('6k1/8/8/8/2B5/8/5PP1/6K1 w - - 0 1', 'g1', 'h2')).toBe(false)
  })
})
