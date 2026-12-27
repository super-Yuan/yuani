import { useState } from 'react'
import { CodeXml, RotateCcw } from 'lucide-react'
import { CodeEditor, Card, Button, Switch, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const starter = `// 手账里的星座
const stars = ['天琴', '天鹅', '仙后']

function label(star, index) {
  return (index + 1) + ' · ' + star
}

const names = stars.map(label)`
export default function StudioCode() {
  const [code, edit] = useState(starter)
  const [numbers, toggle] = useState(true)
  const [scheme, choose] = useState('深色')
  return (
    <Card style={stack}>
      <div style={row}>
        <CodeXml color="var(--yuani-primary)" size={19} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>代码稿纸</strong>
        <Segmented options={['浅色', '深色']} aria-label="稿纸主题" value={scheme} onChange={choose} />
      </div>
      <div style={{ ...stack, gap: 10 }}>
        <div style={{ ...row, ...muted, justifyContent: 'space-between' }}>
          <span>stars.js</span>
          <label style={{ ...row, gap: 8 }}>
            显示行号
            <Switch checked={numbers} onChange={(e) => toggle(e.currentTarget.checked)} />
          </label>
        </div>
        <CodeEditor
          aria-label="函数代码"
          language="javascript"
          theme={scheme === '深色' ? 'dark' : 'light'}
          height={210}
          lineNumbers={numbers}
          value={code}
          onChange={edit}
        />
      </div>
      <span style={muted}>选中多行后，按 Tab 缩进，按 Shift + Tab 减少缩进。</span>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={muted}>
          {code.split('\n').length} 行 · {code.length} 字符
        </span>
        <Button variant="secondary" onClick={() => edit(starter)}>
          <RotateCcw size={15} aria-hidden />
          恢复示例
        </Button>
      </div>
    </Card>
  )
}
