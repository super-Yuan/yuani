import { useEffect, useState } from 'react'
import { AgentSteps, Button, Card, Select, type AgentStep } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 464,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 'var(--yuani-text-sm)', color: 'var(--yuani-muted)', lineHeight: 1.65 }
const rows = [
  { 项目: '交互设计', 用时: 18, 参与人数: 3 },
  { 项目: '动效录制', 用时: 7, 参与人数: 2 },
  { 项目: '交付复核', 用时: 5, 参与人数: 4 },
]
export default function RecoveryTrace() {
  const [field, map] = useState('')
  const [phase, setPhase] = useState<'error' | 'running' | 'done'>('error')
  const [step, view] = useState('bind')
  const running = phase === 'running'
  const done = phase === 'done'
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => {
      setPhase('done')
      view('sum')
    }, 1100)
    return () => window.clearTimeout(timer)
  }, [running])
  const items: AgentStep[] = [
    { id: 'read', title: '读取项目表', status: 'done', description: '已保留 ' + rows.length + ' 行记录' },
    {
      id: 'bind',
      title: '匹配工时字段',
      status: phase,
      description: done ? '已绑定「用时」' : running ? '正在校验字段单位' : '缺少「工时」列',
    },
    { id: 'sum', title: '汇总工时', status: done ? 'done' : 'pending' },
  ]
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>工时助手 · 字段修复</strong>
        <Button
          variant="secondary"
          onClick={() => {
            map('')
            setPhase('error')
            view('bind')
          }}
        >
          重置
        </Button>
      </div>
      <AgentSteps items={items} selectedId={step} onSelect={view} />
      <div
        style={{
          ...frame,
          background: 'var(--yuani-canvas)',
          padding: 14,
          borderRadius: 'var(--yuani-radius-md)',
          gap: 10,
        }}
      >
        {step === 'read' ? (
          rows.map((r) => (
            <span key={r.项目} style={muted}>
              {r.项目} · 用时 {r.用时} 小时 · {r.参与人数} 人
            </span>
          ))
        ) : step === 'sum' ? (
          <span role="status">
            {done
              ? '合计 ' + rows.reduce((total, r) => total + r.用时, 0) + ' 小时'
              : '请先在「匹配工时字段」中完成修复。'}
          </span>
        ) : (
          <>
            <label className="yuani-field">
              将「工时」映射到
              <Select value={field} onChange={(e) => map(e.currentTarget.value)} disabled={running || done}>
                <option value="">请选择字段</option>
                <option value="用时">用时（小时）</option>
                <option value="参与人数">参与人数（人）</option>
              </Select>
            </label>
            {field === '参与人数' && (
              <span role="alert" style={{ ...muted, color: 'var(--yuani-danger-text)' }}>
                单位不匹配，请选择小时字段。
              </span>
            )}
            {done ? (
              <Button variant="secondary" onClick={() => view('sum')}>
                查看汇总
              </Button>
            ) : (
              <Button disabled={field !== '用时' || running} onClick={() => setPhase('running')}>
                {running ? '校验中…' : '修复并继续'}
              </Button>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
