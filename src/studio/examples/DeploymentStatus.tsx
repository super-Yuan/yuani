import { useEffect, useState } from 'react'
import { CircleCheck, CircleDashed, CircleX, GitBranch, LoaderCircle, RotateCw } from 'lucide-react'
import { Badge, Button, Card } from '../../lib/Primitives.tsx'

const steps = ['获取代码', '构建应用', '发布预览']
const states = {
  done: ['已完成', 'success', CircleCheck, 'var(--yuani-success-text)'],
  failed: ['失败', 'danger', CircleX, 'var(--yuani-danger-text)'],
  waiting: ['等待中', 'neutral', CircleDashed, 'var(--yuani-muted)'],
  running: ['执行中', 'primary', LoaderCircle, 'var(--yuani-primary)'],
} as const

export default function DeploymentStatus() {
  // 初次打开时，模拟第二步构建超时。
  const [step, setStep] = useState<number | 'failed'>('failed')
  const current = step === 'failed' ? 1 : step
  const complete = current === steps.length
  const running = !complete && step !== 'failed'

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setStep(current + 1), 1100)
    return () => window.clearTimeout(timer)
  }, [running, current])

  return (
    <Card className="deploy-example">
      <style>{`
        .deploy-example { width: 100%; }
        .deploy-example .deploy-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
        .deploy-example ol { list-style: none; margin: 16px 0; padding: 0; }
        .deploy-example li { min-height: 44px; position: relative; }
        .deploy-example li:not(:last-child)::after { content: ''; position: absolute;
          left: 8px; top: 34px; height: 20px; width: 1px; background: var(--yuani-border); }
        .deploy-example [role="status"] { font-size: var(--yuani-text-sm); color: var(--yuani-muted); }
        @media (prefers-reduced-motion: no-preference) {
          .deploy-example [data-state="running"] svg { animation: deploy-spin 850ms linear infinite; }
          @keyframes deploy-spin { to { transform: rotate(360deg); } }
        }
      `}</style>
      <div className="deploy-row">
        <strong style={{ fontSize: 'var(--yuani-text-lg)', marginRight: 'auto' }}>预览构建 #128</strong>
        <GitBranch size={15} aria-hidden /> main
      </div>
      <ol>
        {steps.map((title, i) => {
          const state =
            i < current ? 'done' : i > current ? 'waiting' : step === 'failed' ? 'failed' : 'running'
          const [label, tone, Icon, color] = states[state]
          return (
            <li key={title} className="deploy-row" data-state={state}>
              <Icon size={17} color={color} aria-hidden />
              {title}
              <Badge tone={tone} style={{ marginLeft: 'auto' }}>
                {label}
              </Badge>
            </li>
          )
        })}
      </ol>
      <div className="deploy-row" style={{ justifyContent: 'space-between' }}>
        <span role="status">
          {step === 'failed' ? '应用构建超时' : complete ? '预览已就绪' : steps[current] + '中…'}
        </span>
        <Button variant="secondary" disabled={running} onClick={() => setStep(complete ? 0 : current)}>
          <RotateCw size={15} aria-hidden />
          {running ? '构建中' : complete ? '重新构建' : '重试构建'}
        </Button>
      </div>
    </Card>
  )
}
