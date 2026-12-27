import { useState } from 'react'
import { Button, Card, Checkbox } from '../../lib/Primitives.tsx'

const panel = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 18,
  maxWidth: 540,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
} as const
const options = [
  { value: '城市观察', description: '每周一 · 新闻简报' },
  { value: '设计笔记', description: '每周三 · 工作方法' },
  { value: '周末漫游', description: '每周五 · 出行灵感' },
  { value: '影像专题', description: '暂停更新', disabled: true },
]
export default function DigestCards() {
  const [summary, show] = useState('')
  return (
    <Card style={{ width: '100%', maxWidth: 540, margin: 'auto' }}>
      <form
        style={panel}
        onReset={() => show('已恢复默认组合')}
        onSubmit={(event) => {
          event.preventDefault()
          const fields = new FormData(event.currentTarget)
          const columns = fields.getAll('column')
          show(columns.length ? '订阅 · ' + columns.join('、') : '不订阅任何栏目')
        }}
      >
        <strong style={{ fontSize: 16 }}>我的周报</strong>
        <Checkbox
          mode="card"
          name="column"
          columns={2}
          aria-label="订阅栏目"
          checkAll
          options={options}
          defaultValue={['设计笔记']}
          onChange={() => show('')}
        />
        <div style={row}>
          <small role="status" style={{ color: 'var(--yuani-muted)' }}>
            {summary || '可单独取消已选栏目'}
          </small>
          <div style={row}>
            <Button type="reset" variant="secondary">
              重置
            </Button>
            <Button type="submit">预览订阅</Button>
          </div>
        </div>
      </form>
    </Card>
  )
}
