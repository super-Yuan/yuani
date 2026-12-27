import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'
import { createMotionPlayer } from './motionEngine.ts'
import { formatDigits } from './motionDigits.ts'
import type { MotionOptions } from './motionFrames.ts'

export type { MotionFrame, MotionPreset, MotionTrack, MotionScroll, MotionSpring } from './motionFrames.ts'
export type MotionProps = Omit<ComponentPropsWithoutRef<'div'>, 'onProgress' | 'hidden'> & MotionOptions

export function Motion({
  children,
  preset = 'rise',
  trigger = 'mount',
  once = true,
  show = true,
  replayKey,
  frames,
  duration,
  exitDuration,
  easing,
  delay,
  speed,
  progress,
  paused,
  stagger,
  layout,
  onProgress,
  onFinish,
  sharedId,
  path,
  rotateAlongPath,
  spring,
  scroll,
  value,
  precision,
  grouping,
  timeline,
  style,
  ...attrs
}: MotionProps) {
  const root = useRef<HTMLDivElement>(null)
  const player = useRef<ReturnType<typeof createMotionPlayer> | null>(null)
  const [hidden, hide] = useState(!show)
  const text = value == null ? '' : formatDigits({ value, precision, grouping })
  const decimal = text.includes('.') ? text.indexOf('.') : text.length
  useLayoutEffect(() => {
    if (!root.current) return
    const current = createMotionPlayer(root.current, hide)
    player.current = current
    return () => {
      current.destroy()
      player.current = null
    }
  }, [])
  useLayoutEffect(() => {
    player.current?.update({
      preset,
      trigger,
      once,
      show,
      replayKey,
      frames,
      duration,
      exitDuration,
      easing,
      delay,
      speed,
      progress,
      paused,
      stagger,
      layout,
      onProgress,
      onFinish,
      sharedId,
      path,
      rotateAlongPath,
      spring,
      scroll,
      value,
      precision,
      grouping,
      timeline,
    })
  })
  return (
    <div
      {...attrs}
      ref={root}
      hidden={!show && hidden}
      inert={!show || attrs.inert}
      style={!show && hidden ? { ...style, display: 'none' } : style}
    >
      {value == null ? (
        children
      ) : (
        <span style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          {Array.from(text).map((digit, i) => {
            if (!/[0-9]/.test(digit)) return <span key={'mark-' + i}>{digit}</span>
            const place = i >= decimal ? decimal - i : text.slice(i + 1, decimal).replaceAll(',', '').length
            return (
              <span
                key={place}
                data-motion-place={place}
                style={{ display: 'inline-block', position: 'relative' }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 0,
                    userSelect: 'none',
                    pointerEvents: 'none',
                  }}
                />
                <span style={{ display: 'inline-block' }}>{digit}</span>
              </span>
            )
          })}
        </span>
      )}
    </div>
  )
}
