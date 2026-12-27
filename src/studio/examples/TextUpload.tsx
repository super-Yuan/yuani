import { useEffect, useState } from 'react'
import { FileText, NotebookPen } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Upload } from '../../lib/Primitives.tsx'

export default function TextUpload() {
  const [file, setFile] = useState<File>()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [skipBlank, setSkipBlank] = useState(false)
  const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const
  const lines = text ? text.split('\n').filter((line) => !skipBlank || line.trim()) : []
  const content = lines.join('\n')

  useEffect(() => {
    if (!file) return
    // 快速切换文件时，只显示最后一次选择的内容。
    let active = true
    file
      .arrayBuffer()
      .then((bytes) => {
        if (!active) return
        const raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
        if (raw.includes('\0')) throw new Error()
        if (raw.trim()) setText(raw.replace(/\r\n?/g, '\n').replace(/\n$/, ''))
        else setError('文稿没有可预览的内容。')
      })
      .catch(() => {
        if (active) setError('读取失败，请选择 UTF-8 编码的文稿。')
      })
    return () => {
      active = false
    }
  }, [file])

  function choose(next?: File) {
    setText('')
    setError('')
    setFile(next)
  }

  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
        .manuscript-preview { border-radius: 8px; padding: 12px 14px; color: var(--yuani-text);
          font-size: 13px; line-height: 1.8; max-height: 124px; overflow: auto; white-space: pre-wrap;
          overflow-wrap: anywhere; background: var(--yuani-canvas); }
        .manuscript-preview:focus-visible { outline: 2px solid var(--yuani-primary); outline-offset: 2px; }
        @media (prefers-reduced-motion: no-preference) {
          .manuscript-preview { animation: manuscript-in var(--yuani-duration-base) var(--yuani-ease-out); }
          @keyframes manuscript-in { from { opacity: .25; translate: 0 4px } }
        }
      `}</style>
      <div style={row}>
        <NotebookPen size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>文稿导入</strong>
        <Badge>UTF-8</Badge>
      </div>
      <Upload
        label="选择文稿或拖放到这里"
        hint="TXT、MD · 不超过 256 KB"
        accept=".txt,.md"
        maxSize={256 * 1024}
        value={file ? [file] : []}
        onChange={([next]) => choose(next)}
      />
      {!file ? (
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>仅在本地读取</span>
          <Button
            variant="secondary"
            onClick={() =>
              choose(
                new File(['设计共创会\n\n01  回顾用户反馈\n02  确定迭代计划'], '会议提纲.txt', {
                  type: 'text/plain',
                }),
              )
            }
          >
            <FileText size={15} aria-hidden />
            读取示例
          </Button>
        </div>
      ) : error ? (
        <span role="alert" style={{ color: 'var(--yuani-danger-text)' }}>
          {error}
        </span>
      ) : text ? (
        <>
          <div style={{ ...row, justifyContent: 'space-between', fontSize: 13 }}>
            <span role="status" style={{ color: 'var(--yuani-muted)' }}>
              {lines.length} 行 · {Array.from(content).length} 字符
            </span>
            <label style={{ ...row, cursor: 'pointer' }}>
              <Checkbox checked={skipBlank} onChange={(e) => setSkipBlank(e.currentTarget.checked)} />
              忽略空行
            </label>
          </div>
          <div
            className="manuscript-preview"
            key={String(skipBlank)}
            role="region"
            aria-label="文稿预览"
            tabIndex={0}
          >
            {content}
          </div>
        </>
      ) : (
        <span role="status">正在读取文稿…</span>
      )}
    </Card>
  )
}
