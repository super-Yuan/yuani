import { useState } from 'react'
import { Bold, Highlighter, Italic, RotateCcw, Underline } from 'lucide-react'
import { Button, Card } from '../../lib/Primitives.tsx'

const formats = [
  ['bold', '粗体', Bold],
  ['italic', '斜体', Italic],
  ['underline', '下划线', Underline],
  ['highlight', '高亮', Highlighter],
] as const
const plain = { bold: false, italic: false, underline: false, highlight: false }

export default function EditorActions() {
  const [styles, setStyles] = useState({ ...plain, highlight: true })
  const active = formats.filter(([key]) => styles[key]).map(([, label]) => label)

  return (
    <Card className="editor-example">
      <style>{`
        .editor-example { width: 100%; }
        .editor-example [role="group"] { display: flex; flex-wrap: wrap; gap: 6px;
          border-bottom: 1px solid var(--yuani-border); padding-bottom: var(--yuani-space-4); }
        .editor-example button { width: 36px; padding: 0; border-color: transparent; }
        .editor-example button[aria-pressed="true"] { color: var(--yuani-primary);
          background: var(--yuani-primary-soft); border-color: currentColor; }
        .editor-example p { font-size: 18px; font-weight: 450; line-height: 1.85; margin: 24px 0; }
        .editor-example [role="status"] { font-size: var(--yuani-text-sm); color: var(--yuani-muted); }
        @media (prefers-reduced-motion: no-preference) {
          .editor-example span { transition: background-color var(--yuani-duration-base), font-weight var(--yuani-duration-base); }
        }
      `}</style>
      <div role="group" aria-label="段落格式">
        {formats.map(([key, label, Icon]) => (
          <Button
            key={key}
            variant="secondary"
            aria-label={label}
            title={label}
            aria-pressed={styles[key]}
            onClick={() => setStyles((prev) => ({ ...prev, [key]: !prev[key] }))}
          >
            <Icon size={17} aria-hidden />
          </Button>
        ))}
        <Button
          variant="secondary"
          aria-label="清除格式"
          title="清除格式"
          style={{ marginLeft: 'auto' }}
          disabled={!active.length}
          onClick={() => setStyles(plain)}
        >
          <RotateCcw size={16} aria-hidden />
        </Button>
      </div>
      <p>
        <span
          style={{
            fontWeight: styles.bold ? 700 : 'inherit',
            fontStyle: styles.italic ? 'italic' : 'normal',
            textDecoration: styles.underline ? 'underline' : 'none',
            textUnderlineOffset: 4,
            backgroundColor: styles.highlight ? 'var(--yuani-warning-soft)' : 'transparent',
            padding: '2px 4px',
            borderRadius: 4,
            boxDecorationBreak: 'clone',
          }}
        >
          每次访谈结束前，留出五分钟，问问对方还有什么想和我们分享。
        </span>
      </p>
      <div role="status">{active.length ? '已应用 ' + active.join('、') : '普通文本'}</div>
    </Card>
  )
}
