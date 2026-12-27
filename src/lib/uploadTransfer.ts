export type UploadPart = {
  file: File
  chunk: Blob
  index: number
  total: number
  uploadId: string
  signal: AbortSignal
}
export type UploadOptions = {
  action?: string
  request?: (part: UploadPart) => Promise<unknown>
  chunkSize?: number
  resumeKey?: string
  autoUpload?: boolean
  onError?: (messages: string[]) => void
  onProgress?: (percent: number, file: File) => void
  onSuccess?: (result: unknown, file: File) => void
}
export type TransferState = {
  status: 'idle' | 'uploading' | 'paused' | 'error' | 'success' | 'cancelled'
  completed: number
  total: number
  percent: number
  message?: string
}

async function sendPart(action: string, part: UploadPart) {
  const url = new URL(action, typeof document === 'undefined' ? undefined : document.baseURI)
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('请设置 HTTP 或 HTTPS 上传地址')
  const form = new FormData()
  form.append('uploadId', part.uploadId)
  form.append('index', String(part.index))
  form.append('total', String(part.total))
  form.append('name', part.file.name)
  form.append('size', String(part.file.size))
  form.append('file', part.chunk, part.file.name)
  const response = await fetch(url, {
    method: 'POST',
    body: form,
    signal: part.signal,
    redirect: 'error',
  })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  const text = await response.text()
  if (text && response.headers.get('content-type')?.includes('json')) return JSON.parse(text)
  return text
}
function uniqueId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
  )
}

// Only acknowledged slices are committed. Never put file contents or signed URLs
// in a checkpoint. A custom backend must supply its own distinct resumeKey.
export function createTransfer(
  file: File,
  options: UploadOptions,
  publish: (state: TransferState) => void,
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
) {
  const { chunkSize, action, request, resumeKey } = options
  const size =
    chunkSize && Number.isSafeInteger(chunkSize) && chunkSize > 0 ? chunkSize : Math.max(1, file.size)
  const total = Math.max(1, Math.ceil(file.size / size))
  const key = resumeKey
    ? 'yuani:upload:' +
      JSON.stringify([
        resumeKey,
        request ? 'custom' : action?.split(/[?#]/)[0],
        file.name,
        file.size,
        file.lastModified,
        size,
      ])
    : ''
  let uploadId = uniqueId()
  let completed = 0
  let active: AbortController | undefined
  let status: TransferState['status'] = 'idle'
  if (key) {
    try {
      storage ??= localStorage
      const entry = JSON.parse(storage.getItem(key) ?? 'null')
      if (
        typeof entry?.id === 'string' &&
        /^[a-z0-9-]{1,64}$/i.test(entry.id) &&
        Number.isSafeInteger(entry.next) &&
        entry.next > 0 &&
        entry.next < total
      ) {
        uploadId = entry.id
        completed = entry.next
        status = 'paused'
      }
    } catch {
      /* An unavailable store still permits in-memory pause/resume. */
    }
  }
  const progress = () =>
    completed === total ? 100 : Math.floor((100 * (completed * size)) / Math.max(1, file.size))
  function update(next: TransferState['status'], message?: string) {
    status = next
    publish({ status, completed, total, percent: progress(), message })
  }
  function persist() {
    if (!key || !storage) return
    try {
      if (completed > 0 && completed < total)
        storage.setItem(key, JSON.stringify({ id: uploadId, next: completed }))
      else storage.removeItem(key)
    } catch {
      /* Storage quota must not interrupt the transfer. */
    }
  }
  function stop() {
    const controller = active
    active = undefined
    controller?.abort()
  }
  function pause() {
    if (!active) return
    stop()
    update('paused')
  }
  function cancel() {
    stop()
    completed = 0
    uploadId = uniqueId()
    persist()
    update('cancelled')
  }
  async function start() {
    if (active || completed === total || !(request || action)) return
    active = new AbortController()
    const { signal } = active
    update('uploading')
    while (completed < total && !signal.aborted) {
      const start = completed * size
      const part: UploadPart = {
        file,
        chunk: total === 1 ? file : file.slice(start, start + size, file.type),
        total,
        index: completed,
        uploadId,
        signal,
      }
      let result: unknown
      try {
        result = await (request ? request(part) : sendPart(action!, part))
      } catch (error) {
        if (signal.aborted) return
        active = undefined
        const message = error instanceof Error && error.message ? error.message : '请检查连接后重试'
        update('error', message)
        options.onError?.([file.name + ' 上传失败：' + message])
        return
      }
      // A callback may ignore abort or finish after a fresh retry started.
      if (signal.aborted) return
      completed++
      persist()
      const done = completed === total
      if (done) active = undefined
      update(done ? 'success' : 'uploading')
      options.onProgress?.(progress(), file)
      if (done) options.onSuccess?.(result, file)
    }
  }
  return {
    start,
    pause,
    cancel,
    dispose: stop,
    initial: { status, completed, total, percent: progress() } as TransferState,
  }
}
