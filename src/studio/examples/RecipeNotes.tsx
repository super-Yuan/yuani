import { useState } from 'react'
import { ChefHat, NotebookPen } from 'lucide-react'
import { Button, Card, MarkdownEditor, Segmented, type MarkdownMode } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const recipe =
  '## 周末可颂\n\n> 揉到光滑后，冷藏松弛 30 分钟。\n\n1. 折入黄油，轻轻擀开。\n2. 切成长三角形，从底边卷起。\n3. 发酵后，**190°C 烤 18 分钟**。'
export default function RecipeNotes() {
  const [portion, pick] = useState('4 个')
  const [note, write] = useState(recipe)
  const [mode, change] = useState<MarkdownMode>('split')
  const n = parseInt(portion)
  const ingredients =
    '### ' +
    portion +
    ' · 原料\n\n- 高筋粉 ' +
    n * 40 +
    ' g\n- 牛奶 ' +
    n * 22 +
    ' g\n- 黄油 ' +
    n * 12 +
    ' g\n- 盐 ' +
    n * 0.5 +
    ' g'
  function insert() {
    const old = /### \d+ 个 · 原料\n\n- 高筋粉 .+\n- 牛奶 .+\n- 黄油 .+\n- 盐 .+/
    write(old.test(note) ? note.replace(old, ingredients) : note.trimEnd() + '\n\n' + ingredients)
    change('preview')
  }
  return (
    <Card style={grid}>
      <div style={row}>
        <ChefHat size={20} color="#a25625" />
        <strong style={{ marginRight: 'auto' }}>烘焙手札</strong>
        <Segmented options={['2 个', '4 个', '8 个']} value={portion} onChange={pick} aria-label="可颂份量" />
      </div>
      <div
        style={{ ...row, background: '#fff3df', color: '#6b3918', borderRadius: 12, padding: '10px 16px' }}
      >
        <svg width="88" viewBox="0 0 115 80" aria-hidden>
          <ellipse fill="#ead2b2" cx="57" cy="69" rx="50" ry="5" />
          <g stroke="#974514" strokeWidth="1.75" strokeLinejoin="round">
            <path fill="#e99239" d="M25 23Q0 36 8 69L38 49H78L106 69Q116 39 90 23Z" />
            <path fill="#ffb653" d="M50 13Q30 6 13 32L31 58Q43 46 55 46H63Q76 47 84 58L102 32Q88 7 67 13Z" />
            <path fill="#e48626" d="M31 10Q56 -3 84 10L71 50Q57 45 44 50Z" />
          </g>
          <path
            d="M42 14Q57 9 72 14M23 32l5 -6M88 26l5 6"
            stroke="#ffdc94"
            strokeLinecap="round"
            strokeWidth="5"
            fill="none"
          />
        </svg>
        <div key={n} style={{ flex: 1, minWidth: 110, fontSize: 13 }}>
          <strong>
            高筋粉 {40 * n} g · 牛奶 {22 * n} g
          </strong>
          <br />
          黄油 {12 * n} g · 盐 {0.5 * n} g
        </div>
        <Button variant="secondary" onClick={insert} disabled={note.includes(ingredients)}>
          {note.includes('· 原料') ? '更新配方' : '插入配方'}
        </Button>
      </div>
      <MarkdownEditor
        aria-label="烘焙步骤"
        mode={mode}
        onModeChange={change}
        height={252}
        value={note}
        onChange={write}
      />
      <div style={row}>
        <span style={{ ...quiet, marginRight: 'auto' }}>选择份量，把计算好的原料写进手札。</span>
        <Button onClick={() => change(mode === 'preview' ? 'split' : 'preview')}>
          <NotebookPen size={16} />
          {mode === 'preview' ? '继续编辑' : '阅读卡片'}
        </Button>
      </div>
    </Card>
  )
}
