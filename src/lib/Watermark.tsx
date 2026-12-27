import { useId, type ComponentPropsWithRef } from 'react'

export type WatermarkProps = Omit<ComponentPropsWithRef<'div'>, 'content'> & {
  content: string | readonly string[]
  fontSize?: number
  rotate?: number
  opacity?: number
  color?: string
  gap?: readonly [number, number]
  visible?: boolean
}

const nonnegative = (value: number, fallback: number) =>
  Number.isFinite(value) ? Math.max(0, value) : fallback
export function Watermark({
  content,
  children,
  fontSize = 14,
  rotate = -22,
  opacity = 0.14,
  color = 'var(--yuani-text)',
  gap = [48, 36],
  visible = true,
  style,
  className,
  ...props
}: WatermarkProps) {
  const id = useId()
  const lines = (typeof content === 'string' ? [content] : content).flatMap((s) => s.split(/\r?\n/))
  const size = Math.max(8, Math.min(48, nonnegative(fontSize, 14)))
  const lineHeight = size * 1.52
  const degrees = Number.isFinite(rotate) ? rotate : -22
  const alpha = Math.min(1, nonnegative(opacity, 0.14))
  const lengths = lines.map(
    (line) => Array.from(line).reduce((n, c) => n + (c.charCodeAt(0) < 128 ? 0.62 : 1), 0) * size,
  )
  const width = Math.ceil(lengths.reduce((m, n) => Math.max(m, n), size) + nonnegative(gap[0], 48))
  const height = Math.ceil(lineHeight * Math.max(1, lines.length) + nonnegative(gap[1], 36))
  return (
    <div {...props} className={['yuani-watermark', className].filter(Boolean).join(' ')} style={style}>
      {children}
      <svg
        className="yuani-watermark-film"
        width="100%"
        height="100%"
        aria-hidden
        focusable="false"
        style={{ opacity: visible ? alpha : 0 }}
      >
        <defs>
          <pattern
            id={id}
            patternUnits="userSpaceOnUse"
            width={width}
            height={height}
            patternTransform={'rotate(' + degrees + ')'}
          >
            {lines.map(
              (line, i) =>
                line && (
                  <text
                    key={i}
                    fill={color}
                    fontSize={size}
                    fontWeight="550"
                    textAnchor="middle"
                    dominantBaseline="central"
                    x={width / 2}
                    y={height / 2 + (i - (lines.length - 1) / 2) * lineHeight}
                    textLength={lengths[i]}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {line}
                  </text>
                ),
            )}
          </pattern>
        </defs>
        <rect key={lines.join('\n') + ':' + degrees} width="100%" height="100%" fill={'url(#' + id + ')'} />
      </svg>
    </div>
  )
}
