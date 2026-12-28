import { Chess } from 'chess.js'
import { beforeAll, describe, expect, it } from 'vitest'
import { classifyMove } from '../analysis/classify'
import { bookPositions, buildReview, parseGame } from '../analysis/reviewGame'
import { isBookPosition, isNamedLine, linkedBookEnd, loadBook } from './book'

const after = (moves: string) => {
  const chess = new Chess()
  for (const san of moves.split(' ')) chess.move(san)
  return chess.fen()
}

const base = { epBefore: 0.6, epAfter: 0.6, playedIsBest: true, legalMoves: 30, sacrifice: 3, isRecapture: false, alternativeCp: 0 }

describe('opening book', () => {
  beforeAll(() => loadBook())

  it('knows theory beyond the named lines, by any move order', () => {
    expect(isBookPosition(new Chess().fen())).toBe(true)
    expect(isBookPosition(after('d4 Nf6 c4 e6 Nf3 d5'))).toBe(true)
    expect(isBookPosition(after('Nf3 d5 d4 e6 c4 Nf6'))).toBe(true)
    // Named, but too rare in master games to call theory.
    const rare = after('e4 e5 Ke2')
    expect(isNamedLine(rare)).toBe(true)
    expect(isBookPosition(rare)).toBe(false)
  })

  it('lets a sacrifice in theory be brilliant, but not on a named line', () => {
    expect(classifyMove({ ...base, isBook: true, unnamedBook: true })).toBe('brilliant')
    expect(classifyMove({ ...base, isBook: true })).toBe('book')
    expect(classifyMove({ ...base, isBook: true, unnamedBook: true, sacrifice: 0 })).toBe('book')
  })

  it('labels book moves again once a game is back in theory', () => {
    // 1.Nc3 Nf6 2.Nb1 loses two moves; 2...Ng8 is the starting position again.
    const game = parseGame('1. Nc3 Nf6 2. Nb1 Ng8 3. e4 e5 *')
    const evals = game.fens.map(() => ({ depth: 1, source: 'engine' as const, lines: [{ pv: [], cp: 20 }] }))
    const labels = buildReview(game, evals).moves.map((m) => m.cls === 'book')
    expect(labels[0]).toBe(true)
    expect(labels[2]).toBe(false)
    expect(labels.slice(4)).toEqual([true, true])
  })
})

describe("chess.com's opening link", () => {
  beforeAll(() => loadBook())
  const link = (line: string) => `https://www.chess.com/openings/${line}`
  const linked = (moves: string, line: string, more = '') => parseGame(`[ECOUrl "${link(line)}"]\n${more}\n${moves} *`)

  it('gives the last move of the book', () => {
    expect(linkedBookEnd(link('Sicilian-Defense-2.Nf3-d6-3.d4'))).toBe(5)
    expect(linkedBookEnd(link('Modern-Defense-with-1-d4-2.c3-Bg7'))).toBe(4)
    expect(linkedBookEnd(link('Nimzowitsch-Defense-Kennedy-Linksspringer-Variation-3...Nce7'))).toBe(6)
    expect(linkedBookEnd(link('French-Defense-Knight-Variation-2...d5-3.e5'))).toBe(5)
    // A long line shows only its last moves.
    expect(linkedBookEnd(link('Closed-Sicilian-Defense-Grand-Prix-Attack...5.Bc4-e6-6.d3-Nge7'))).toBe(12)
    expect(linkedBookEnd(link('Kings-Indian-Attack...3.Bg2-e5-4.d3-Nf6-5.O-O'))).toBe(9)
    expect(linkedBookEnd(link('Indian-Game-East-Indian-Przepiorka-Variation...5.O-O-d6-6.c3-Nbd7'))).toBe(12)
    expect(linkedBookEnd(link('Sicilian-Defense-Open-Dragon-Yugoslav-Attack...8.Qd2-Nc6-9.O-O-O'))).toBe(17)
  })

  it('says nothing when the link is only a name, or not a link to an opening', () => {
    expect(linkedBookEnd(link('Caro-Kann-Defense-Classical-Variation'))).toBeUndefined()
    expect(linkedBookEnd(link('Kings-Pawn-Opening-Kings-Knight-Variation'))).toBeUndefined()
    expect(linkedBookEnd('https://lichess.org/opening/Sicilian_Defense')).toBeUndefined()
    expect(linkedBookEnd(undefined)).toBeUndefined()
  })

  it('ends the book where chess.com does', () => {
    // All six moves are theory to us; chess.com's book stopped two earlier in this game.
    const moves = '1. d4 Nf6 2. c4 e6 3. Nf3 d5'
    expect(bookPositions(parseGame(`${moves} *`))).toEqual([true, true, true, true, true, true, true])
    expect(bookPositions(linked(moves, 'Indian-Game-2.c4-e6'))).toEqual([true, true, true, true, true, false, false])
  })

  it('carries the book on to the linked move when ours stops just short of it', () => {
    const moves = '1. e4 e5 2. Ke2'
    expect(bookPositions(parseGame(`${moves} *`))).toEqual([true, true, true, false])
    const game = linked(moves, 'Kings-Pawn-Opening-The-Bongcloud-2.Ke2')
    expect(bookPositions(game)).toEqual([true, true, true, true])
    const evals = game.fens.map(() => ({ depth: 1, source: 'engine' as const, lines: [{ pv: [], cp: 20 }] }))
    expect(buildReview(game, evals).moves.map((m) => m.cls)).toEqual(['book', 'book', 'book'])
  })

  it('leaves a long gap alone: the game left the book and came back', () => {
    const moves = '1. Nh3 Nh6 2. Ng5 Ng4 3. Ne4 Ne5 4. Nec3 Nec6 5. Na4 Na5'
    const ours = parseGame(`${moves} *`).fens.map((fen) => isBookPosition(fen))
    expect(ours.lastIndexOf(true)).toBeLessThan(3)
    expect(bookPositions(linked(moves, 'Amar-Opening...4.Nec3-Nec6-5.Na4-Na5'))).toEqual(ours)
  })

  it('ignores the link in a game that starts from another position, or is shorter than it says', () => {
    const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
    const setUp = linked('2. Ke2 Ke7', 'Kings-Pawn-Opening-2.Ke2-Ke7', `[SetUp "1"]\n[FEN "${fen}"]`)
    expect(bookPositions(setUp)).toEqual(setUp.fens.map((f) => isBookPosition(f)))
    expect(bookPositions(linked('1. e4 e5 2. Ke2', 'Kings-Pawn-Opening...5.Bc4-e6-6.d3-Nge7'))).toEqual([true, true, true, false])
  })
})
