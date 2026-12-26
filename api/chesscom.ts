// Vercel function: same-origin proxy for chess.com's public game archives and player stats.
// Only those paths are allowed, so this can't be used as an open proxy.
// Routed from /api/chesscom/* by the rewrite in vercel.json.
const ALLOWED = /^player\/[A-Za-z0-9_-]{1,40}\/(stats|games\/(archives|\d{4}\/\d{2}(\/pgn)?))$/

export async function GET(req: Request): Promise<Response> {
  const path = new URL(req.url).searchParams.get('path') ?? ''
  if (!ALLOWED.test(path)) return new Response('Not allowed', { status: 400 })
  const upstream = await fetch(`https://api.chess.com/pub/${path}`, {
    headers: { 'User-Agent': 'Eloholic chess analysis (open-source, self-hosted)' },
  })
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      'Content-Type': path.endsWith('/pgn') ? 'text/plain; charset=utf-8' : 'application/json',
      // No longer than chess.com itself says to: a refresh must get past the browser's own copy.
      'Cache-Control': 'public, max-age=5',
    },
  })
}

