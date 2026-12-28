/** A width and height in CSS pixels. */
export interface Size {
  width: number
  height: number
}

/**
 * The size chessground gives a board that sits in `box`: the width rounded down until each of the
 * 8 squares is a whole number of device pixels, and the height in proportion.
 */
export function boardSizeIn(box: Size, pixelRatio: number): Size {
  const width = (Math.floor((box.width * pixelRatio) / 8) * 8) / pixelRatio
  return { width, height: (width * box.height) / box.width }
}

/**
 * Whether the board size chessground holds (`held`) is wrong for the box the board sits in.
 * `null` when the box has no size, which is a hidden board: there is nothing to compare it with yet.
 */
export function outOfStep(held: Size, box: Size, pixelRatio: number): boolean | null {
  if (!(box.width > 0 && box.height > 0)) return null
  const want = boardSizeIn(box, pixelRatio)
  return Math.abs(held.width - want.width) > 1 || Math.abs(held.height - want.height) > 1
}
