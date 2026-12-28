// Keep version matching independent from component lifetimes (virtual rows may unmount).
type Answer = string | { content: string }
type Row = { id: string; content: string; name?: string; group?: string; status?: string; version?: number; versions?: readonly Answer[] }

export function versionIndex(versions?: readonly Answer[], index?: number) {
  if (!versions?.length) return 0
  return Number.isFinite(index)
    ? Math.max(0, Math.min(versions.length - 1, Math.floor(index!)))
    : versions.length - 1
}

export function answerText(value: Answer | undefined, fallback: string) {
  return typeof value === 'string' ? value : value?.content ?? fallback
}

export function searchVersions(rows: readonly Row[], query: string, choices: ReadonlyMap<string, number>) {
  const term = query.trim().toLowerCase()
  const results: { id: string; version?: number }[] = []
  if (!term) return results
  const match = (value?: string) => value?.toLowerCase().includes(term)
  for (const row of rows) {
    const versions = row.status === 'streaming' || row.status === 'loading' ? undefined : row.versions
    if (!versions?.length) {
      if ([row.content, row.name, row.group, row.id].some(match)) results.push({ id: row.id })
      continue
    }
    const fallback = versionIndex(versions, row.version ?? choices.get(row.id))
    const total = results.length
    versions.forEach((entry, version) => {
      if (match(answerText(entry, row.content))) results.push({ id: row.id, version })
    })
    if (total === results.length && [row.name, row.group, row.id].some(match))
      results.push({ id: row.id, version: fallback })
  }
  return results
}

export function branchPath(name: string | undefined, parents?: Readonly<Record<string,string>>) {
  const path = new Set<string>()
  let at = name
  while (at && !path.has(at)) {
    path.add(at)
    at = parents && Object.hasOwn(parents, at) ? parents[at] : undefined
  }
  return [...path].reverse()
}

type Range = { start: number; end: number }
export function sourceRanges(content: string, excerpt?: string, ranges?: readonly Range[]) {
  if (!ranges) {
    if (!excerpt) return []
    const found: Range[] = []
    for (let i = content.indexOf(excerpt); i >= 0; i = content.indexOf(excerpt, i + excerpt.length))
      found.push({ start:i, end:i + excerpt.length })
    return found
  }
  const valid = ranges.filter(({start, end}) => Number.isInteger(start) && Number.isInteger(end)
    && start >= 0 && end > start && end <= content.length).sort((a,b)=>a.start-b.start)
  const result: Range[] = []
  for (const range of valid) {
    const last = result.at(-1)
    if (last && range.start < last.end) last.end = Math.max(last.end, range.end)
    else result.push({start:range.start,end:range.end})
  }
  return result
}
