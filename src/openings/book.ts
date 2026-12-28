import { fenKey } from '../lib/chess'

interface BookData {
  names: Record<string, [string, string]>
  named: string[]
  masters: string[]
}

let loaded: { names: Map<string, [string, string]>; named: Set<string>; masters: Set<string> } | null = null
let loading: Promise<void> | null = null

/** Lazily load the opening book (~2.4 MB, 260 KB compressed, split into its own chunk). */
export async function loadBook() {
  if (loaded) return
  loading ??= import('./book.json').then((m) => {
    const data = (m.default ?? m) as unknown as BookData
    loaded = { names: new Map(Object.entries(data.names)), named: new Set(data.named), masters: new Set(data.masters) }
  })
  await loading
}

/** Do master games reach this position often enough to call it theory? */
export function isBookPosition(fen: string): boolean {
  return loaded?.masters.has(fenKey(fen)) ?? false
}

/**
 * Where chess.com's own opening book ends in a game, as a count of moves by both sides.
 *
 * Its game files name the last position its book knows: `Sicilian-Defense-2.Nf3-d6-3.d4` is a
 * named line and the moves played on from it, counted from the start, so that game left its
 * book after White's third move. A link that is only a name ends on a line of a length the
 * link doesn't give: nothing to read then.
 *
 * Its reviews label no move Book after that one: 7 of 752 games did (2026-12-28).
 */
export function linkedBookEnd(url: string | undefined): number | undefined {
  // Moves are joined by hyphens, and castling is written with its own.
  const slug = url?.match(/chess\.com\/openings\/([^?#]+)/)?.[1].replace(/O-O(-O)?/g, 'O')
  const numbers = [...(slug?.matchAll(/(\d+)(\.{3}|\.)(?=[A-Za-z])/g) ?? [])]
  const last = numbers.at(-1)
  if (!slug || !last) return undefined
  const black = last[2] === '...'
  const moves = slug.slice(last.index + last[0].length).split('-')
  // After the last number comes one move, or White's and Black's.
  if (moves.length > (black ? 1 : 2) || moves.some((m) => !/^[A-Za-z][A-Za-z0-9=+#]*$/.test(m))) return undefined
  return 2 * Number(last[1]) - (black ? 0 : 1) + moves.length - 1
}

/** Is this position on the way to an opening line with a name? */
export function isNamedLine(fen: string): boolean {
  return loaded?.named.has(fenKey(fen)) ?? false
}

export function openingName(fen: string): { eco: string; name: string } | null {
  const hit = loaded?.names.get(fenKey(fen))
  return hit ? { eco: hit[0], name: hit[1] } : null
}

/** Deepest named opening reached by a sequence of positions. */
export function identifyOpening(fens: string[]): { eco: string; name: string } | null {
  let found: { eco: string; name: string } | null = null
  for (const fen of fens) {
    const hit = openingName(fen)
    if (hit) found = hit
  }
  return found
}

/** A position for an opening family (e.g. "Sicilian Defense"): its first named line. */
export function familyFen(family: string): string | null {
  if (!loaded) return null
  let fallback: string | null = null
  for (const [key, [, name]] of loaded.names) {
    if (name === family) return `${key} 0 1`
    if (!fallback && name.startsWith(`${family}:`)) fallback = `${key} 0 1`
  }
  return fallback
}
