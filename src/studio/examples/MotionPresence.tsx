import { useState } from 'react'
import { Mail, MailMinus } from 'lucide-react'
import { Card, Input, Motion, Switch } from '../../lib/Primitives.tsx'

export default function MotionPresence() {
  const [enabled, setEnabled] = useState(true)
  return (
    <Card className="ym-presence">
      <style>{`
        .ym-presence > label { display: flex; gap: 10px; align-items: center; cursor: pointer; }
        .ym-presence strong { margin-right: auto; font-size: 16px; }
        .ym-presence svg { color: var(--yuani-primary); flex-shrink: 0; }
        .ym-presence-body { display: grid; grid-template-columns: minmax(0, 1fr); min-height: 152px; margin-top: 16px; }
        .ym-presence-body > div { grid-area: 1/1; }
        .ym-presence-off { display: grid; justify-items: center; align-content: center; gap: 12px;
          text-align: center; padding: 16px; border-radius: var(--yuani-radius-md);
          color: var(--yuani-muted); background: var(--yuani-canvas); line-height: 1.6; }
      `}</style>
      <label>
        <Mail size={19} aria-hidden />
        <strong>会议前自动提醒</strong>
        <Switch checked={enabled} onChange={(e) => setEnabled(e.currentTarget.checked)} />
      </label>
      <div className="ym-presence-body">
        <Motion show={enabled} preset="rise" duration={340} exitDuration={160} delay={80}>
          <Input
            mode="textarea"
            aria-label="提醒内容"
            defaultValue="设计评审将在 15 分钟后开始，请提前打开原型。"
            rows={3}
            maxLength={120}
            showCount
          />
          <div style={{ fontSize: 12, color: 'var(--yuani-muted)', marginTop: 8 }}>
            关闭再开启，仍可继续编辑草稿。
          </div>
        </Motion>
        <Motion show={!enabled} preset="scale" duration={340} exitDuration={160} delay={80}>
          <div className="ym-presence-off" style={{ height: '100%' }}>
            <MailMinus size={25} aria-hidden />
            提醒已关闭，草稿保留在当前页面。
          </div>
        </Motion>
      </div>
    </Card>
  )
}
