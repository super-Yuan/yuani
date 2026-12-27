export type ScoreScale = '1-5' | '0-10'
export function scoreBuckets(scores: readonly number[], scale: ScoreScale) {
  const min = scale === '0-10' ? 0 : 1,
    max = scale === '0-10' ? 10 : 5
  const buckets = Array.from({ length: max - min + 1 }, (_, i) => ({
    score: max - i,
    count: 0,
  }))
  let sum = 0,
    total = 0
  for (const score of scores) {
    if (!Number.isInteger(score) || score < min || score > max) continue
    buckets[max - score].count++
    total++
    sum += score
  }
  return {
    buckets,
    total,
    average: total ? sum / total : null,
    ignored: scores.length - total,
  }
}
// Match the original string so Unicode case folding never shifts the offsets.
function literalQuery(query: string) {
  const term = query.trim()
  const literal = term.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&')
  return literal
}
export function matchesText(query: string) {
  const pattern = new RegExp(literalQuery(query), 'iu')
  return (text: string) => pattern.test(text)
}
export function textMatches(text: string, query: string, caseSensitive = false) {
  const literal = literalQuery(query)
  if (!literal) return []
  return Array.from(text.matchAll(new RegExp(literal, caseSensitive ? 'gu' : 'giu')), (m) => ({
    start: m.index,
    end: m.index + m[0].length,
  }))
}
