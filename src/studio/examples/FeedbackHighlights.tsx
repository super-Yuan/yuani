import { useState } from 'react'
import { Card, Typography, Button } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  padding: 22,
  width: '100%',
  maxWidth: 472,
  margin: 'auto',
}
const foot = {
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
  lineHeight: 1.8,
}
export default function FeedbackHighlights() {
  const [term, change] = useState('导出')
  const [at, set] = useState<number | null>(null)
  const text =
    '我一般在周五导出数据，按地区整理给同事。\n筛选条件可以记住，这点很方便。希望下次导出也能保留刚才的排序。\n如果能定时导出，周报就更省心了。'
  function search(v: string) {
    change(v)
    set(null)
  }
  return (
    <Card style={frame}>
      <strong>用户回访 · 第 07 期</strong>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {['导出', '筛选', '排序'].map((word) => (
          <Button key={word} variant={word === term ? 'primary' : 'secondary'} onClick={() => search(word)}>
            {word}
          </Button>
        ))}
      </div>
      <Typography
        mode="highlight"
        text={text}
        query={term}
        onQueryChange={search}
        onMatchSelect={(_, start) => set(start)}
      />
      <div style={foot} role="status">
        {at === null ? '输入关键词，按回车定位下一处。' : '已定位至第 ' + (at + 1) + ' 个字符'}
      </div>
    </Card>
  )
}
