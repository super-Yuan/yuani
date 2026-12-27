type Mode = 'RegressionCompare' | 'QualityGate'
export function evalPoints(raw: string) {
  const input = String(raw ?? '').trim()
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)\s*[%％]?$/.test(input)) return null
  const number = Number.parseFloat(input)
  return number <= 100 ? number : null
}
export function evalDelta(score: number | null, baseline: number | null) {
  return score === null || baseline === null ? null : Number((score - baseline).toFixed(9))
}

export function evalQualityRanges(mode: Mode, limit: number) {
  return mode === 'RegressionCompare'
    ? [
        { name: '退步', filter: '退步超过 ' + limit + ' 分' },
        { name: '持平', filter: '波动不超过 ' + limit + ' 分' },
        { name: '进步', filter: '进步超过 ' + limit + ' 分' },
        { name: '缺分', filter: '缺少对照' },
      ]
    : [
        { name: '未达标', filter: '低于 ' + limit + ' 分' },
        { name: '达标', filter: '达到 ' + limit + ' 分' },
        { name: '未评分', filter: '未评分' },
      ]
}

export function evalQualityBand(mode: Mode, limit: number, score: number | null, baseline: number | null) {
  if (mode === 'QualityGate') return score === null ? 2 : score < limit ? 0 : 1
  const delta = evalDelta(score, baseline)
  return delta === null ? 3 : delta < -limit ? 0 : delta > limit ? 2 : 1
}

// A filter snapshots the applied limit. Re-evaluate new or edited rows against that rule,
// independent of any later changes to the slider preview.
export function matchEvalQuality(component: Mode, filter: string, score: string, baseline: string) {
  if (!filter) return true
  const limit = Number(filter.match(/\d+/)?.[0] ?? 0)
  if (limit > 100) return false
  const band = evalQualityBand(component, limit, evalPoints(score), evalPoints(baseline))
  return evalQualityRanges(component, limit)[band].filter === filter
}
