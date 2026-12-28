// Abort an outstanding action without trusting the host to honor the signal.
export class ToolTimeout extends Error {}

export function runToolOperation(
  controller: AbortController, timeoutMs: number,
  execute: (signal: AbortSignal) => unknown
): Promise<unknown> {
  const signal = controller.signal
  return new Promise((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const abort = () => reject(signal.reason)
    const clean = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
    }
    function cancel() { clean(); abort() }
    if (signal.aborted) return abort()
    signal.addEventListener('abort', cancel, { once: true })
    if (Number.isFinite(timeoutMs) && timeoutMs > 0)
      timer = setTimeout(() => controller.abort(new ToolTimeout()), Math.min(2147483647, timeoutMs))
    try {
      Promise.resolve(execute(signal)).then(
        value => { clean(); resolve(value) },
        error => { clean(); reject(error) }
      )
    } catch (error) {
      clean()
      reject(error)
    }
  })
}

// Only split at blank lines outside indented / list continuations, math,
// block quotes and code fences. Reference definitions can change earlier links.
export function streamPrefix(text: string) {
  if (/^ {0,3}\[[^\n\]]+\]:/m.test(text)) return 0
  let end = 0, fence = '', list = false, math = false
  for (const line of text.matchAll(/[^\n]*\n/g)) {
    const value = line[0].trimEnd()
    if (fence) {
      const close = value.trimStart()
      if (close.length >= fence.length && close.split('').every(ch => ch === fence[0])) fence = ''
      continue
    }
    if (/^(?: {4}|\t| {0,3}(?:>|[-*+]\s|\d+[.)]\s))/.test(value)) list = true
    const open = value.match(/^ {0,3}(\x60{3,}|~{3,})/)?.[1]
    if (open) { fence = open; continue }
    if ((value.match(/\$\$/g)?.length ?? 0) % 2) math = !math
    if (!value && !math && !list) end = line.index + line[0].length
  }
  return end
}
