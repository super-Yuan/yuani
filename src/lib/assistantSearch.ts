export type AssistantRecord = { id: string; title: string; content: string; group?: string }

const clean = (s: string) => s.normalize('NFKC').toLowerCase().trim()

// Match complete terms, then adjacent pairs for natural-language Chinese questions.
// Require a meaningful overlap. Imported markup and instructions stay plain text.
export function searchRecords(rows: readonly AssistantRecord[], question: string, limit = 4) {
  const text = clean(question)
    .slice(0, 500)
    .replace(/^(?:请问|请帮我|查询|查找|关于|怎么|怎样|如何|哪些|什么是)+/, '')
    .replace(/(?:怎么办|有哪些|是什么|怎么做|吗|呢|的|[？?。！!])+$/, '')
    .trim()
  if (!text || !Number.isFinite(limit) || limit < 1) return []
  const terms = [...new Set(text.split(/[\s，,、;；]+/).filter(Boolean))].slice(0, 12)
  const pairs = [...new Set(Array.from(text.matchAll(/(?=(\p{Script=Han}{2}))/gu), (x) => x[1]))].slice(0, 32)
  const hits: { record: AssistantRecord; score: number }[] = []
  for (const record of rows) {
    const title = clean(record.title)
    const group = clean(record.group ?? '')
    const body = clean(record.content)
    const corpus = title + '\n' + group + '\n' + body
    let score =
      title === text ? 110 : title.includes(text) ? 100 : group === text ? 90 : body.includes(text) ? 80 : 0
    if (!score && terms.length > 1 && terms.every((term) => corpus.includes(term))) score = 60
    if (!score && terms.length === 1 && pairs.length > 1) {
      const count = pairs.filter((pair) => corpus.includes(pair)).length
      if (count >= Math.max(2, Math.ceil(pairs.length / 2))) score = count
    }
    if (score) hits.push({ record, score })
  }
  const direct = hits.some((item) => item.score >= 60)
  return hits
    .filter((item) => !direct || item.score >= 60)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(10, Math.floor(limit)))
    .map((x) => x.record)
}
