import { useState } from 'react'
import { FileDown } from 'lucide-react'
import { Link, Card, Icon, Segmented, Typography, Checkbox } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const notes = [
  '溪谷步道 · 行前清单',
  '08:30 山脚集合',
  '10:00 林间休息',
  '12:00 湖畔野餐',
  '随身携带饮水和雨具',
]
export default function DownloadLink() {
  const [format, choose] = useState('纯文本'),
    [ok, approve] = useState(false),
    [last, record] = useState('')
  const md = format === 'Markdown'
  const name = '溪谷步道.' + (md ? 'md' : 'txt')
  const content = notes.map((s, i) => (md ? (i ? '- ' : '# ') + s : s)).join('\n')
  return (
    <Card style={stack}>
      <div style={row}>
        <FileDown color="var(--yuani-primary)" aria-hidden size={19} />
        <strong>行前清单</strong>
      </div>
      <Segmented
        aria-label="文件格式"
        options={['纯文本', 'Markdown']}
        block
        value={format}
        onChange={(s) => {
          choose(s)
          record('')
        }}
      />
      <pre
        style={{
          margin: 0,
          background: 'var(--yuani-canvas)',
          padding: 16,
          borderRadius: 10,
          fontSize: 14,
          lineHeight: 2,
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
        }}
      >
        {content}
      </pre>
      <label style={row}>
        <Checkbox checked={ok} onChange={(e) => approve(e.currentTarget.checked)} />
        已核对集合时间
      </label>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Link
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(content)}
          disabled={!ok}
          download={name}
          underline="always"
          onClick={() => record(name)}
        >
          <Icon name="download" size={15} /> 下载{name}
        </Link>
        <Typography variant="caption" tone="muted" role="status">
          {last ? '已请求下载' : ok ? '可下载' : '核对后可下载'}
        </Typography>
      </div>
    </Card>
  )
}
