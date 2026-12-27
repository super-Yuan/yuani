import { useState } from 'react'
import { Card, List, Button, Progress } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 16,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
} as const

const catalog = [
  ['01', '沿河出发', '潮汐与渡口', '木船停在退潮后的浅滩上。'],
  ['01', '沿河出发', '堤岸集市', '集市沿着旧河道慢慢铺开。'],
  ['02', '向山而行', '林间小径', '风穿过杉木，雨声跟着脚步。'],
  ['02', '向山而行', '第一处营地', '天光还够照亮最后一面帐篷。'],
  ['03', '抵达雪线', '冰川来信', '远处的雪山在晨雾里显出轮廓。'],
  ['04', '远望群岛', '海上邮局', '信件装在蓝色的防水袋里。'],
  ['04', '远望群岛', '旧灯塔', '岛上的灯每天亮起两次。'],
  ['05', '归途', '月台', '最后一班慢车开回河谷。'],
].map(([number, part, name, text], i) => ({
  number,
  part,
  name,
  text,
  page: 8 + i * 12,
}))
export default function ChapterIndex() {
  const [position, read] = useState(0)
  const active = catalog[position]
  return (
    <Card style={stack}>
      <div style={row}>
        <strong style={{ marginInlineEnd: 'auto' }}>河谷手记 · 章节目录</strong>
        <small style={{ color: 'var(--yuani-muted)' }}>
          {position + 1} / {catalog.length} 节
        </small>
      </div>
      <Progress aria-label="阅读位置" showLabel={false} value={position + 1} max={catalog.length} />
      <List
        mode="indexed"
        height={272}
        items={catalog}
        aria-label="手记章节索引"
        rowKey={(item) => item.page}
        groupBy={(item) => item.number}
        selectedKey={active.page}
        onItemSelect={(_, i) => read(i)}
        renderItem={(item) => (
          <span style={row}>
            <span style={{ marginInlineEnd: 'auto' }}>{item.name}</span>
            <small style={{ color: 'var(--yuani-muted)' }}>第 {item.page} 页</small>
          </span>
        )}
      />
      <div role="status" style={{ display: 'grid', gap: 6, fontSize: 13, lineHeight: 1.6 }}>
        <b>
          {active.part} · {active.name}
        </b>
        <span style={{ color: 'var(--yuani-muted)' }}>{active.text}</span>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" disabled={position === 0} onClick={() => read(position - 1)}>
          上一节
        </Button>
        <Button disabled={position === catalog.length - 1} onClick={() => read(position + 1)}>
          下一节
        </Button>
      </div>
    </Card>
  )
}
