import { useState } from 'react'
import { Card, Citation, Button } from '../../lib/Primitives.tsx'
const before = '月卡可在到期前七天申请续期。'
const after = '月卡可在到期前十四天申请续期，过期后需重新开卡。'
const quotes = ['到期前七天', '到期前十四天']
export default function CitationRevision() {
  const [version, switchTo] = useState(0)
  const [current, setQuote] = useState(0)
  const [seen, mark] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {['旧版原文', '新版原文', '无来源'].map((item, i) => (
          <Button
            key={item}
            variant={version === i ? 'primary' : 'secondary'}
            onClick={() => {
              switchTo(i)
              mark(false)
            }}
          >
            {item}
          </Button>
        ))}
      </div>
      <div>
        待核对的引文　<strong>“{quotes[current]}”</strong>
      </div>
      <Citation
        title="读者月卡服务协议"
        content={version === 2 ? '' : version === 1 ? after : before}
        quote={quotes[current]}
        onOpen={() => mark(true)}
      />
      {seen && <span role="status">来源详情 · 读者服务中心 · 第 {version + 1} 版</span>}
      <Button
        variant="secondary"
        onClick={() => {
          setQuote(1 - current)
          mark(false)
        }}
      >
        {current === 0 ? '使用新版引文' : '使用旧版引文'}
      </Button>
    </Card>
  )
}
