import { useState } from 'react'
import { Extraction, Segmented } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 520,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const note = {
  fontSize: 'var(--yuani-text-sm)',
  lineHeight: 1.65,
  color: 'var(--yuani-muted)',
  overflowWrap: 'anywhere',
} as const
const cards = [
  { title: '方案设计', text: '沈青 / 设计组\nshen@example.com  分机 813' },
  { title: '项目对接', text: '周远 / 产品组\nzhou@example.com  分机 616' },
]
const fields = [
  { key: 'name', label: '姓名', required: true, pattern: /^(.+?)\s*\// },
  { key: 'team', label: '部门', pattern: /\/\s*(.+)/ },
  { key: 'email', label: '邮箱', required: true, pattern: /[\w.+-]+@[\w.-]+\.\w+/ },
  { key: 'ext', label: '分机号', pattern: /分机\s*(\d+)/ },
]
export default function ContactExtraction() {
  const [title, select] = useState(cards[0].title)
  const [book, save] = useState<Record<string, string>[]>([])
  const current = cards.find((card) => card.title === title)!
  return (
    <div style={frame}>
      <Segmented
        aria-label="选择名片"
        block
        options={cards.map((card) => card.title)}
        value={title}
        onChange={select}
      />
      <Extraction
        text={current.text}
        fields={fields}
        aria-label="名片识别"
        confirmLabel="存入通讯录"
        onConfirm={(v) => save([v, ...book.filter((row) => row.email !== v.email)])}
      />
      <div style={note} role="status">
        <strong>示例通讯录 · {book.length} 人</strong>
        {book.map((row) => (
          <div key={row.email}>
            {row.name} · {row.team} · {row.email} {row.ext && ' / ' + row.ext}
          </div>
        ))}
        {!book.length && <div>按邮箱合并，数据仅在本页保留。</div>}
      </div>
    </div>
  )
}
