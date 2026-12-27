import { useEffect, useMemo, useState, type CSSProperties, type Ref } from 'react'
import {
  Download,
  FileText,
  FileQuestion,
  Minus,
  Plus,
  FileImage,
  FileSpreadsheet,
  CodeXml,
} from 'lucide-react'
import { MarkdownView } from './MarkdownView.tsx'
import { AudioPlayer, VideoPlayer } from './MediaPlayer.tsx'
import { PdfPages } from './PdfPages.tsx'

export type PreviewFile = File | { name: string; content: string }
export type FilePreviewProps = {
  file?: PreviewFile | null
  height?: number
  maxBytes?: number
  downloadable?: boolean
  zoomable?: boolean
  showSource?: boolean
  'aria-label'?: string
  className?: string
  style?: CSSProperties
  ref?: Ref<HTMLDivElement>
}

function kind(name: string) {
  const ext = name.toLowerCase().split('.').pop() || ''
  if (['md', 'markdown'].includes(ext)) return 'md'
  if (['csv', 'tsv', 'json', 'pdf'].includes(ext)) return ext
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif', 'bmp', 'svg'].includes(ext)) return 'image'
  if (['wav', 'mp3', 'ogg', 'm4a', 'aac', 'flac'].includes(ext)) return 'audio'
  if (['mp4', 'webm', 'mov', 'm4v'].includes(ext)) return 'video'
  if (
    [
      'txt',
      'text',
      'log',
      'yaml',
      'yml',
      'js',
      'jsx',
      'ts',
      'tsx',
      'html',
      'css',
      'py',
      'xml',
      'sql',
    ].includes(ext)
  )
    return 'text'
  return 'unknown'
}

const maxChars = 128000
function csvTable(text: string, delimiter: string) {
  const rows: string[][] = []
  let row: string[] = [],
    field = '',
    quoted = false,
    clipped = false
  function add() {
    if (row.length < 32) row.push(field)
    else clipped = true
    field = ''
  }
  // Respect quoted separators, embedded line breaks and doubled quotes.
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch !== '"') field += ch
      else if (text[i + 1] === '"') {
        field += '"'
        i++
      } else quoted = false
    } else if (ch === '"' && !field) quoted = true
    else if (ch === delimiter) add()
    else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      add()
      rows.push(row)
      row = []
      if (rows.length === 201 && i < text.length - 1) {
        clipped = true
        break
      }
    } else field += ch
  }
  if (quoted)
    return (
      <>
        <div role="alert">引号未闭合，显示原文</div>
        <pre className="ym-raw">{text}</pre>
      </>
    )
  if (field || row.length) {
    add()
    rows.push(row)
  }
  return (
    <>
      {clipped && <p className="ym-quiet">预览最多显示 200 条记录、32 列</p>}
      <table className="ym-data">
        <thead>
          <tr>
            {rows[0]?.map((cell, i) => (
              <th scope="col" key={i}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(1).map((row, index) => (
            <tr key={index}>
              {row.map((cell, i) => (
                <td key={i}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function TextDocument({ text, type, source }: { text: string; type: string; source: boolean }) {
  const result = useMemo(() => {
    if (!text) return <div className="ym-placeholder">空文件</div>
    if (text.length > maxChars)
      return (
        <>
          <div className="ym-quiet">仅预览前 {maxChars} 个字符</div>
          <pre className="ym-raw">{text.slice(0, maxChars)}</pre>
        </>
      )
    if (!source) {
      if (type === 'md') return <MarkdownView text={text} />
      if (type === 'csv' || type === 'tsv') return csvTable(text, type === 'csv' ? ',' : '\t')
      if (type === 'json') {
        try {
          return <pre className="ym-raw">{JSON.stringify(JSON.parse(text), null, 2)}</pre>
        } catch {
          return (
            <>
              <div role="alert">JSON 格式有误，显示原文</div>
              <pre className="ym-raw">{text}</pre>
            </>
          )
        }
      }
    }
    return <pre className="ym-raw">{text}</pre>
  }, [text, type, source])
  return result
}

function LocalDocument({
  file,
  type,
  source,
  scale,
}: {
  file: File
  type: string
  source: boolean
  scale: number
}) {
  const [data, load] = useState<{ file: File; value: string }>()
  const [failed, fail] = useState<File>()
  useEffect(() => {
    let active = true
    function show(value: string) {
      if (active) load({ file, value })
    }
    if (type === 'pdf') return
    if (type === 'audio' || type === 'video') {
      const url = URL.createObjectURL(file)
      show(url)
      return () => URL.revokeObjectURL(url)
    }
    if (type === 'image') {
      const reader = new FileReader()
      reader.onload = () => show(String(reader.result))
      reader.onerror = () => fail(file)
      reader.readAsDataURL(file)
      return () => {
        active = false
        reader.abort()
      }
    }
    file
      .slice(0, 4 * (maxChars + 1))
      .text()
      .then(show, () => {
        if (active) fail(file)
      })
    return () => {
      active = false
    }
  }, [file, type])
  if (failed === file)
    return (
      <div role="alert" className="ym-placeholder">
        无法读取此文件，请检查格式
      </div>
    )
  if (type === 'pdf') return <PdfPages file={file} scale={scale} />
  if (data?.file !== file)
    return (
      <div role="status" className="ym-placeholder">
        正在读取…
      </div>
    )
  if (type === 'image')
    return <img src={data.value} alt={file.name} onError={() => fail(file)} style={{ width: scale + '%' }} />
  if (type === 'audio') return <AudioPlayer title={file.name} src={data.value} />
  if (type === 'video') return <VideoPlayer title={file.name} src={data.value} />
  return <TextDocument text={data.value} type={type} source={source} />
}

function download(file: PreviewFile) {
  const blob = 'content' in file ? new Blob([file.content], { type: 'text/plain;charset=utf-8' }) : file
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}

export function FilePreview({
  file,
  ref,
  className = '',
  style,
  'aria-label': label = '文件预览',
  ...props
}: FilePreviewProps) {
  // Reset per-file controls even for a replacement File with the same name.
  const identity = file && 'content' in file ? file.name : file
  const [previous, setPrevious] = useState(identity)
  const [revision, bump] = useState(0)
  if (previous !== identity) {
    setPrevious(identity)
    bump(revision + 1)
  }
  return (
    <div role="group" aria-label={label} ref={ref} className={'yuani-file ' + className} style={style}>
      {file ? (
        <Preview key={revision} file={file} {...props} />
      ) : (
        <div className="ym-placeholder">
          <FileQuestion size={26} aria-hidden />
          请选择文件
        </div>
      )}
    </div>
  )
}

function Preview({
  file,
  height = 264,
  maxBytes = 32 * 1024 * 1024,
  zoomable = true,
  showSource = true,
  downloadable = true,
}: FilePreviewProps & { file: PreviewFile }) {
  const [zoom, setZoom] = useState(100)
  const [raw, toggle] = useState(false)
  const type = kind(file.name),
    media = type === 'audio' || type === 'video'
  const Icon = type === 'image' ? FileImage : type === 'csv' || type === 'tsv' ? FileSpreadsheet : FileText
  const size = useMemo(
    () => ('content' in file ? new TextEncoder().encode(file.content).length : file.size),
    [file],
  )
  const error =
    size > maxBytes
      ? '文件超出预览大小限制'
      : type === 'unknown' || ('content' in file && (media || type === 'pdf' || type === 'image'))
        ? '暂不支持此格式'
        : ''
  const allowed = !error && !media
  const source = showSource && raw
  const scale = zoomable ? zoom : 100
  const h = Number.isFinite(height) ? Math.max(120, Math.min(1600, height)) : 264
  return (
    <>
      <div className="ym-toolbar">
        <div className="ym-title">
          <Icon size={20} aria-hidden />
          <strong title={file.name}>{file.name}</strong>
        </div>
        <div className="ym-tools">
          {allowed && showSource && ['md', 'json', 'csv', 'tsv'].includes(type) && (
            <button
              type="button"
              aria-label="查看原文"
              title="查看原文"
              aria-pressed={raw}
              onClick={() => toggle(!raw)}
            >
              <CodeXml size={16} />
            </button>
          )}
          {allowed && zoomable && (
            <>
              <button
                type="button"
                title="缩小"
                aria-label="缩小"
                disabled={zoom <= 50}
                onClick={() => setZoom(zoom - 25)}
              >
                <Minus size={15} />
              </button>
              <button type="button" title="还原缩放" aria-label="还原缩放" onClick={() => setZoom(100)}>
                {zoom}%
              </button>
              <button
                type="button"
                title="放大"
                aria-label="放大"
                disabled={zoom >= 250}
                onClick={() => setZoom(zoom + 25)}
              >
                <Plus size={15} />
              </button>
            </>
          )}
          {downloadable && (
            <button
              type="button"
              aria-label={'下载 ' + file.name}
              title="下载原文件"
              onClick={() => download(file)}
            >
              <Download size={16} />
            </button>
          )}
        </div>
      </div>
      <div
        className="ym-reader"
        role="region"
        aria-label={file.name}
        tabIndex={0}
        data-format={error ? 'error' : source ? 'text' : type}
        style={{ height: h, fontSize: (14 * scale) / 100 }}
      >
        {error ? (
          <div className="ym-placeholder" role="status">
            <FileQuestion size={28} aria-hidden />
            {error}
          </div>
        ) : 'content' in file ? (
          <TextDocument type={type} text={file.content} source={source} />
        ) : (
          <LocalDocument file={file} type={type} source={source} scale={scale} />
        )}
      </div>
    </>
  )
}
