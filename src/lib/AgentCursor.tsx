import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { mountCursorStep, type AgentCursorStep } from './agentCursorMotion.ts'

export type { AgentCursorStep } from './agentCursorMotion.ts'
export type AgentCursorProps = {
  children?: ReactNode
  step?: AgentCursorStep | null
  paused?: boolean
  speed?: number
  duration?: number
  replayKey?: string | number
  onFinish?: (step: AgentCursorStep) => void
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

export function AgentCursor({
  children,
  step,
  paused,
  speed = 1,
  duration = 1600,
  replayKey,
  onFinish,
  className,
  style,
  'aria-label': label = '智能光标',
}: AgentCursorProps) {
  const overlay = useRef<HTMLDivElement>(null)
  const finish = useRef(onFinish)
  useLayoutEffect(() => {
    finish.current = onFinish
  }, [onFinish])
  const { stage, label: title, source, target, span } = step ?? {}
  useLayoutEffect(() => {
    const canvas = overlay.current
    if (!canvas || !stage || !target) return
    const action = { stage, label: title ?? '', source, target, span }
    return mountCursorStep(canvas, action, duration, () => finish.current?.(action))
  }, [stage, title, source, target, span, duration, replayKey])

  return (
    <div
      role="group"
      aria-label={label}
      className={className ? 'yuani-agent-cursor ' + className : 'yuani-agent-cursor'}
      style={style}
      data-agent-cursor-host=""
    >
      {children}
      <div
        ref={overlay}
        aria-hidden="true"
        className="yac-overlay"
        data-cursor-paused={paused ? '' : undefined}
        data-cursor-rate={Number.isFinite(speed) ? Math.max(0.25, Math.min(4, speed)) : 1}
      />
      <span className="yac-announcement" role="status">
        {title}
      </span>
    </div>
  )
}
