import { useEffect, useState } from 'react'
import { Button, Card, Think } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.7 }

const stages = [
  '已选择 28 份服务记录，等待汇总。',
  '正在核对服务编号，排除同一次沟通的重复记录。',
  '已合并 3 份重复记录，正在整理反馈主题。',
  '已识别 4 个反馈主题，正在匹配对应的服务团队。',
  '25 条有效反馈已归类，集中在登录、导出、权限和提醒设置。',
]
export default function ProgressThink() {
  const [step, change] = useState(0)
  const [halted, stop] = useState(false)
  const status = halted ? 'stopped' : step === 0 ? 'pending' : step === stages.length - 1 ? 'done' : 'running'
  useEffect(() => {
    if (status !== 'running') return
    const timer = window.setTimeout(() => change(step + 1), 1350)
    return () => window.clearTimeout(timer)
  }, [step, status])
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>服务反馈周报</strong>
        <span style={note}>本地演示</span>
      </div>
      <Think
        title="汇总进度"
        summary={halted ? '已停止统计。重新汇总将从第一步开始。' : stages[step]}
        status={status}
      />
      <div style={row}>
        {status === 'running' ? (
          <Button variant="secondary" onClick={() => stop(true)}>
            停止汇总
          </Button>
        ) : (
          <Button
            onClick={() => {
              stop(false)
              change(1)
            }}
          >
            {step ? '重新汇总' : '开始汇总'}
          </Button>
        )}
        <span style={note}>
          进度 {step} / {stages.length - 1}
        </span>
      </div>
    </Card>
  )
}
