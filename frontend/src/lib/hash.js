// Safe hash parsing helpers shared by the app shell and the route parser.
//
// A percent-encoded segment in the hash route can be malformed (for example
// /#/tech/%E0%A4%A). decodeURIComponent throws `URIError: URI malformed` on
// such input, which used to take the whole React app down. Decode defensively:
// on a malformed segment, fall back to the raw segment so the app can render a
// not-found state instead of crashing.
export function decodeRouteSegment(segment) {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

// Splits a hash route into decoded path segments and the raw query string.
// Works for both simple pages (#/rankings) and structured links
// (#/tech/:slug, #/topic/:ref, #/topics/new?...).
export function parseHashRoute(hash = '') {
  const [path, query = ''] = String(hash).replace(/^#\/?/, '').split('?')
  const parts = path.split('/').filter(Boolean).map(decodeRouteSegment)
  return { parts, query, path: '/' + parts.join('/') }
}
