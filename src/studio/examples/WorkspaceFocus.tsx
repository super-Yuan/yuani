import { useState } from 'react'
import { AiWorkspace, Button, Badge, Input } from '../../lib/Primitives.tsx'
export default function WorkspaceFocus() {
  const [region, setRegion] = useState<'main' | 'navigation' | 'aside'>('main')
  const [purpose, update] = useState('汇总本月回访中提到交付时间的问题')
  const [task, run] = useState('')
  const [selected, choose] = useState('杭州')
  return (
    <AiWorkspace
      title="定向调研"
      navigationLabel="样本池"
      mainLabel="任务"
      asideLabel="核对"
      activeRegion={region}
      onRegionChange={setRegion}
      navigation={
        <>
          {['杭州', '苏州', '深圳'].map((s) => (
            <Button
              key={s}
              variant={selected === s ? 'primary' : 'secondary'}
              onClick={() => {
                choose(s)
                setRegion('main')
              }}
            >
              {s}
            </Button>
          ))}
        </>
      }
      main={
        <>
          <Badge>当前样本 · {selected}</Badge>
          <Input mode="textarea" rows={3} aria-label="调研目标" value={purpose} onChange={update} />
          <Button
            disabled={!purpose.trim()}
            onClick={() => {
              run(selected + ' · ' + purpose)
              setRegion('aside')
            }}
          >
            生成任务单
          </Button>
        </>
      }
      aside={
        <>
          <strong>待核对任务</strong>
          <span role="status">{task || '填写调研目标生成预览'}</span>
          <Button variant="secondary" onClick={() => setRegion('navigation')}>
            重新选样
          </Button>
        </>
      }
    />
  )
}
