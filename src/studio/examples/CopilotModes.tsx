import { useState } from 'react'
import { Copilot, Button, Card, Input, Badge } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
export default function CopilotModes() {
  const [text, edit] = useState('沿着城市河岸，开启一次夜间自然观察。')
  const [copy, update] = useState(text)
  const [mode, set] = useState('推挤')
  return (
    <Copilot
      title="文案搭档"
      context={'活动导语 · ' + mode}
      defaultMode="push"
      onModeChange={(next) =>
        set({ push: '推挤', overlay: '覆盖', floating: '浮动', embedded: '内嵌' }[next])
      }
      main={
        <Card style={{ ...frame, minHeight: 240 }}>
          <div style={row}>
            <Badge tone="primary">自然教育</Badge>
            <strong>河畔夜观计划</strong>
          </div>
          <div aria-live="polite">{copy}</div>
          <small>周五 19:00 · 河畔公园东门</small>
        </Card>
      }
      aside={
        <>
          <strong>编辑导语</strong>
          <Input mode="textarea" value={text} aria-label="导语草稿" onChange={edit} />
          <Button
            variant="secondary"
            onClick={() => edit('和自然导师一起聆听虫鸣，认识夜间出没的城市邻居。')}
          >
            使用推荐导语
          </Button>
        </>
      }
      footer={
        <Button disabled={!text.trim() || text === copy} onClick={() => update(text)}>
          更新活动导语
        </Button>
      }
    />
  )
}
