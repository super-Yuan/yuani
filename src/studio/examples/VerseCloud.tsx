import { useState } from 'react'
import { Feather, Shuffle, Plus } from 'lucide-react'
import { Card, WordCloudChart, Button, Slider, Input } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const initial = '春山 明月 清风 疏影 晚舟 远岫 暮色 流水 倚窗 烟雨 竹林 飞花 漫漫 青瓦 晨钟 墨香 江南 归来'
  .split(' ')
  .map((label, i) => ({ label, value: Math.max(10, 90 - i * 5) }))
export default function VerseCloud() {
  const [data, update] = useState(initial),
    [index, pick] = useState(0),
    [draft, type] = useState(''),
    [seed, mix] = useState(0)
  const word = draft.trim(),
    existing = data.findIndex((d) => d.label === word)
  function add() {
    if (!word) return
    const next = [{ label: word, value: 100 }, ...data.filter((d) => d.label !== word)]
    update(next)
    type('')
    pick(0)
  }
  return (
    <Card style={grid}>
      <div style={row}>
        <Feather size={19} color="#167268" />
        <strong style={{ marginRight: 'auto' }}>诗笺工坊</strong>
        <Button variant="secondary" onClick={() => mix(seed + 1)}>
          <Shuffle size={14} />
          重新排版
        </Button>
      </div>
      <form
        style={row}
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <div style={{ flex: '1 1 110px', minWidth: 0 }}>
          <Input
            value={draft}
            onChange={(e) => type(e.currentTarget.value)}
            maxLength={6}
            aria-label="新词条"
            placeholder="写下一个词"
          />
        </div>
        <Button type="submit" disabled={!word}>
          <Plus size={14} />
          {existing === -1 ? '添加' : '置顶'}
        </Button>
      </form>
      <WordCloudChart
        data={data}
        height={264}
        selected={index}
        onSelect={pick}
        seed={seed}
        rotation="mixed"
        colors={['#244665', '#0d8075', '#b1493e', '#4e6994']}
        aria-label="我的诗笺"
      />
      <div style={{ ...panel, ...grid, gap: 10 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>「{data[index].label}」</strong>
          <span style={quiet}>权重 {data[index].value}</span>
        </div>
        <Slider
          aria-label="词条权重"
          min={5}
          max={100}
          step={5}
          value={data[index].value}
          onChange={(value) => update(data.map((d, i) => (i === index ? { ...d, value } : d)))}
        />
      </div>
      <span style={quiet}>点词调节权重。添加已有词可将它移到首位。</span>
    </Card>
  )
}
