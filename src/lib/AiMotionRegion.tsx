import type { ComponentPropsWithRef } from 'react'
import type { AiMotionState } from './aiMotion.ts'

export type AiMotionProps = ComponentPropsWithRef<'div'> & {
  state?: AiMotionState
  /** Change only on a new interaction, never for each streaming token. */
  replayKey?: string | number
}

/** Only the decorative layer is keyed. Keep inputs and their focus mounted. */
export function AiMotion({ state, replayKey, className, children, ...attrs }: AiMotionProps) {
  return (
    <div
      {...attrs}
      className={className ? 'yuani-ai-region ' + className : 'yuani-ai-region'}
      data-yuani-locked={state === 'lock' ? 'true' : undefined}
    >
      {children}
      {state && <span key={replayKey} aria-hidden="true" className="yuani-ai-effect" data-yuani-ai={state} />}
    </div>
  )
}
