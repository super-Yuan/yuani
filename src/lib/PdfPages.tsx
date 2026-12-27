import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PDFDocumentProxy, PDFDocumentLoadingTask, RenderTask } from 'pdfjs-dist'

export function PdfPages({ file, scale }: { file: File; scale: number }) {
  const [doc, open] = useState<PDFDocumentProxy>()
  const [page, turn] = useState(1)
  const [error, fail] = useState('')
  const target = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let active = true,
      task: PDFDocumentLoadingTask | undefined
    async function load() {
      // Register the bundled decoder on demand. This also works from file://
      // without a CDN, a plugin or separately hosted worker files.
      const [{ getDocument }, , data] = await Promise.all([
        import('pdfjs-dist'),
        // @ts-expect-error PDF.js distributes this side-effect entry without declarations.
        import('pdfjs-dist/build/pdf.worker.mjs'),
        file.arrayBuffer(),
      ])
      if (!active) return
      task = getDocument({
        data,
        useWasm: false,
        maxImageSize: 16777216,
        useSystemFonts: true,
        enableXfa: false,
        verbosity: 0,
      })
      const result = await task.promise
      if (active) open(result)
    }
    load().catch((err) => {
      if (active)
        fail(
          err?.name === 'PasswordException'
            ? '此 PDF 需要密码，请在本地解锁后重试'
            : '无法读取 PDF，请检查文件后重试',
        )
    })
    return () => {
      active = false
      void task?.destroy()
    }
  }, [file])
  useEffect(() => {
    if (!doc) return
    let active = true,
      rendering: RenderTask | undefined
    async function draw(pdf: PDFDocumentProxy) {
      const sheet = await pdf.getPage(page)
      if (!active) return
      const { width, height } = sheet.getViewport({ scale: 1 })
      const viewport = sheet.getViewport({ scale: Math.min(1800 / width, 2800 / height) })
      const buffer = document.createElement('canvas')
      buffer.width = Math.ceil(viewport.width)
      buffer.height = Math.ceil(viewport.height)
      rendering = sheet.render({ canvas: buffer, viewport })
      await rendering.promise
      const canvas = target.current
      if (active && canvas) {
        canvas.width = buffer.width
        canvas.height = buffer.height
        canvas.getContext('2d')?.drawImage(buffer, 0, 0)
        canvas.parentElement!.scrollTop = 0
        sheet.cleanup()
      }
    }
    draw(doc).catch(() => {
      if (active) fail('此页无法显示，请下载原文件查看')
    })
    return () => {
      active = false
      rendering?.cancel()
    }
  }, [doc, page])
  if (error)
    return (
      <div role="alert" className="ym-placeholder">
        {error}
      </div>
    )
  if (!doc)
    return (
      <div role="status" className="ym-placeholder">
        正在打开 PDF…
      </div>
    )
  return (
    <div className="ym-pdf">
      <div className="ym-paper" tabIndex={0}>
        <canvas
          ref={target}
          aria-label={file.name + ' 第 ' + page + ' 页'}
          role="img"
          style={{ width: scale + '%' }}
        />
      </div>
      <div className="ym-tools">
        <button type="button" disabled={page === 1} onClick={() => turn(page - 1)} aria-label="上一页">
          <ChevronLeft size={16} />
        </button>
        <span aria-live="polite">
          {page} / {doc.numPages}
        </span>
        <button
          type="button"
          disabled={page === doc.numPages}
          onClick={() => turn(page + 1)}
          aria-label="下一页"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
