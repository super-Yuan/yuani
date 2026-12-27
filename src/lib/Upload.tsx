import { useId, useLayoutEffect, useRef, useState } from 'react'
import { createTransfer, type TransferState, type UploadOptions } from './uploadTransfer.ts'
import { CircleAlert, CloudUpload, FileImage, FileText, X } from 'lucide-react'

export type UploadProps = UploadOptions & {
  value?: readonly File[]
  defaultValue?: readonly File[]
  onChange?: (files: File[]) => void
  pastable?: boolean
  accept?: string
  multiple?: boolean
  maxFiles?: number
  /** Maximum bytes per file. */
  maxSize?: number
  label?: string
  hint?: string
  disabled?: boolean
  showList?: boolean
  className?: string
}

function formatSize(bytes: number) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024
    i++
  }
  return Number(bytes.toFixed(1)) + ' ' + units[i]
}

function accepts(file: File, tokens: string[]) {
  const type = file.type.toLowerCase()
  return (
    tokens.length === 0 ||
    tokens.some((token) => {
      if (token.startsWith('.')) return file.name.toLowerCase().endsWith(token)
      if (token === '*/*') return true
      if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))
      return type === token
    })
  )
}

const fileKey = (file: File) => [file.name, file.size, file.lastModified].join(':')

// Browsers only expose selected files during a change/drop. Keep File objects for the host,
// which decides when and where to send them, and reset the native picker to allow retries.
export function Upload({
  value,
  defaultValue = [],
  onChange,
  onError,
  accept,
  multiple = false,
  maxFiles,
  maxSize,
  label = '选择文件或拖放到这里',
  hint,
  disabled = false,
  showList = true,
  pastable = false,
  request,
  action,
  chunkSize,
  resumeKey,
  autoUpload,
  onProgress,
  onSuccess,
  className,
}: UploadProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const [dragging, setDragging] = useState(false)
  const [issue, setIssue] = useState<{ selection: string[]; messages: string[] }>()
  const files = value ?? local
  // A controlled parent can replace the entire selection without using the picker.
  const errors =
    issue &&
    issue.selection.length === files.length &&
    files.every((file, i) => fileKey(file) === issue.selection[i])
      ? issue.messages
      : []
  const limit = multiple ? Math.max(0, Math.floor(maxFiles ?? Infinity)) : 1
  const description =
    hint ??
    [
      accept?.replaceAll(',', '、'),
      maxSize != null && '单个不超过 ' + formatSize(maxSize),
      multiple && (Number.isFinite(limit) ? '最多 ' + limit + ' 个' : '支持多选'),
    ]
      .filter(Boolean)
      .join(' · ')

  function update(next: File[]) {
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }

  function select(incoming: FileList) {
    if (disabled || input.current?.matches(':disabled') || !incoming.length) return
    const tokens =
      accept
        ?.toLowerCase()
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean) ?? []
    const retained = multiple ? [...files] : []
    const seen = new Set(retained.map(fileKey))
    const messages: string[] = []
    const next: File[] = []
    for (const file of Array.from(incoming)) {
      if (!accepts(file, tokens)) {
        messages.push(file.name + ' 格式不支持，请选择 ' + accept)
      } else if (maxSize != null && file.size > maxSize) {
        messages.push(file.name + ' 超过 ' + formatSize(maxSize))
      } else if (seen.has(fileKey(file))) {
        messages.push(file.name + ' 已在列表中')
      } else if (retained.length + next.length >= limit) {
        messages.push('最多可选 ' + limit + ' 个文件，其余文件未添加')
        break
      } else {
        seen.add(fileKey(file))
        next.push(file)
      }
    }
    const result = [...retained, ...next]
    setIssue(
      messages.length ? { selection: (next.length ? result : files).map(fileKey), messages } : undefined,
    )
    if (next.length) update(result)
    if (messages.length) onError?.(messages)
  }

  return (
    <div
      className={['yuani-upload', className].filter(Boolean).join(' ')}
      data-dragging={(dragging && !disabled) || undefined}
      onPaste={(event) => {
        if (disabled || !pastable || !event.clipboardData.files.length) return
        event.preventDefault()
        select(event.clipboardData.files)
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        e.dataTransfer.dropEffect = disabled ? 'none' : 'copy'
        if (!disabled) setDragging(true)
      }}
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)))
          setDragging(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        select(e.dataTransfer.files)
      }}
    >
      <input
        ref={input}
        type="file"
        hidden
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          if (e.currentTarget.files) select(e.currentTarget.files)
          e.currentTarget.value = ''
        }}
      />
      <button
        ref={button}
        type="button"
        className="yuani-upload-target"
        disabled={disabled}
        aria-label={label}
        aria-describedby={
          [description && id, errors.length && id + '-error'].filter(Boolean).join(' ') || undefined
        }
        onClick={() => input.current?.click()}
      >
        <span className="yuani-upload-icon">
          <CloudUpload size={22} aria-hidden />
        </span>
        <span>
          {dragging && !disabled ? '松开以添加文件' : label}
          {description && (
            <span className="yuani-upload-hint" id={id}>
              {description}
            </span>
          )}
        </span>
      </button>
      {errors.length > 0 && (
        <div role="alert" id={id + '-error'} className="yuani-upload-error">
          <CircleAlert size={16} aria-hidden />
          <span>
            {errors.slice(0, 2).join('。')}
            {errors.length > 2 && '。另有 ' + (errors.length - 2) + ' 条提示'}
          </span>
        </div>
      )}
      {(showList || (autoUpload && !!(request || action))) && (
        <div
          hidden={!showList}
          aria-live="polite"
          aria-relevant="additions removals"
          className="yuani-upload-list"
        >
          {files.map((file, index) => {
            return (
              <UploadItem
                key={fileKey(file)}
                file={file}
                disabled={disabled}
                options={{
                  request,
                  action,
                  chunkSize,
                  resumeKey,
                  autoUpload,
                  onProgress,
                  onSuccess,
                  onError,
                }}
                remove={() => {
                  setIssue(undefined)
                  update(files.filter((_, i) => index !== i))
                  button.current?.focus()
                }}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

type ItemProps = { file: File; disabled: boolean; options: UploadOptions; remove: () => void }
const transferLabels = {
  idle: '待上传',
  uploading: '上传中',
  paused: '已暂停',
  cancelled: '已取消',
  success: '上传完成',
  error: '上传失败',
}
function UploadItem({ file, disabled, options, remove }: ItemProps) {
  const Icon = file.type.startsWith('image/') ? FileImage : FileText
  const [view, setView] = useState<TransferState>()
  const job = useRef<ReturnType<typeof createTransfer> | null>(null)
  const latest = useRef(options)
  useLayoutEffect(() => {
    latest.current = options
  })
  const custom = !!options.request
  const { action, chunkSize, resumeKey, autoUpload } = options
  useLayoutEffect(() => {
    if (!action && !custom) {
      setView(undefined)
      return
    }
    const current = createTransfer(
      file,
      {
        action,
        chunkSize,
        resumeKey,
        request: custom ? (part) => latest.current.request!(part) : undefined,
        onProgress: (percent, file) => latest.current.onProgress?.(percent, file),
        onError: (messages) => latest.current.onError?.(messages),
        onSuccess: (result, file) => latest.current.onSuccess?.(result, file),
      },
      setView,
    )
    job.current = current
    setView(current.initial)
    return () => {
      current.dispose()
      job.current = null
    }
  }, [file, action, custom, chunkSize, resumeKey])
  useLayoutEffect(() => {
    if (disabled) job.current?.pause()
    else if (autoUpload) {
      // Schedule after mount so a discarded render cannot post the first slice.
      const task = window.setTimeout(() => void job.current?.start(), 0)
      return () => window.clearTimeout(task)
    }
  }, [file, action, custom, chunkSize, resumeKey, disabled, autoUpload])

  const active = view?.status === 'uploading'
  return (
    <div className="yuani-upload-item">
      <Icon size={17} aria-hidden />
      <span title={file.name} dir="auto">
        {file.name}
      </span>
      <span>{formatSize(file.size)}</span>
      <button
        type="button"
        disabled={disabled}
        aria-label={'移除 ' + file.name}
        onClick={() => {
          job.current?.cancel()
          remove()
        }}
      >
        <X size={15} aria-hidden />
      </button>
      {view && (
        <div className="yuani-upload-transfer" data-status={view.status}>
          <div
            className="yuani-upload-track"
            role="progressbar"
            aria-label={file.name + ' 上传进度'}
            aria-valuenow={view.percent}
          >
            <div style={{ transform: 'scaleX(' + view.percent / 100 + ')' }} />
          </div>
          <span role="status">
            {transferLabels[view.status]} · {view.percent}%
            {view.total > 1 ? ' · ' + view.completed + '/' + view.total + ' 片' : ''}
          </span>
          {view.status !== 'success' && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => (active ? job.current?.pause() : void job.current?.start())}
            >
              {active
                ? '暂停'
                : view.status === 'paused'
                  ? '继续上传'
                  : view.status === 'error'
                    ? '重试'
                    : '开始上传'}
            </button>
          )}
          {(active || view.status === 'paused' || view.status === 'error') && (
            <button type="button" disabled={disabled} onClick={() => job.current?.cancel()}>
              取消上传
            </button>
          )}
          {view.message && (
            <div className="yuani-upload-message" role="alert">
              {view.message}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
