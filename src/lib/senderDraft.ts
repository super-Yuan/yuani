export type SenderMention = { id: string; label: string; start: number; end: number }

export function validMentions(text: string, refs: readonly SenderMention[]) {
  let lastEnd = 0
  return refs.filter((ref) => {
    if (!ref || typeof ref.id !== 'string' || typeof ref.label !== 'string' ||
        !Number.isInteger(ref.start) || !Number.isInteger(ref.end) ||
        ref.start < lastEnd || ref.end > text.length ||
        text.slice(ref.start, ref.end) !== '@' + ref.label) return false
    lastEnd = ref.end
    return true
  })
}

// Preserve the original identifier across edits. Never infer one from a visible label.
export function shiftMentions(before: string, after: string, refs: readonly SenderMention[], caret?: number) {
  if (before === after || !refs.length) return refs
  const delta = after.length - before.length
  // selectionStart after typing identifies which duplicate was actually removed.
  const boundary = caret !== undefined && after.slice(caret) === before.slice(caret - delta)
    ? Math.min(caret, caret - delta)
    : Math.min(before.length, after.length)
  let start = 0
  while (start < boundary && before[start] === after[start]) start++
  let end = before.length
  while (end > start && end + delta > start && before[end - 1] === after[end + delta - 1]) end--
  return validMentions(after, refs.flatMap((ref) =>
    ref.end <= start ? [ref] : ref.start >= end ? [{ ...ref, start: ref.start + delta, end: ref.end + delta }] : []
  ))
}

export function readSenderDraft(key: string) {
  try {
    const raw = sessionStorage.getItem('yuani.sender.' + key)
    if (raw) {
      const { text, refs } = JSON.parse(raw)
      if (typeof text === 'string' && Array.isArray(refs)) return { text, refs: validMentions(text, refs) }
    }
  } catch {
    // The composer also works when session storage is unavailable.
  }
}

export function saveSenderDraft(key: string, text: string, refs: readonly SenderMention[]) {
  try {
    if (text) sessionStorage.setItem('yuani.sender.' + key, JSON.stringify({ text, refs }))
    else sessionStorage.removeItem('yuani.sender.' + key)
  } catch {
    // The in-memory draft remains usable if storage is full or blocked.
  }
}
