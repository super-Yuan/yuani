import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'

export type EmptyProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'title'> & {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  variant?: 'default' | 'search' | 'inbox'
}

function Illustration({ variant }: { variant: EmptyProps['variant'] }) {
  return (
    <svg
      width="136"
      height="96"
      viewBox="0 0 136 96"
      fill="none"
      aria-hidden
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cx="68" cy="83" rx="51" ry="6" fill="currentColor" opacity=".09" />
      <circle cx="67" cy="45" r="43" fill="currentColor" opacity=".06" />
      <g className="yuani-empty-dust">
        <path d="M17 32v8m-4-4h8m89-24v10m-5-5h10" stroke="currentColor" strokeWidth="2" opacity=".56" />
        <path d="M117 54q0 7-6 7 6 0 6 7 0-7 6-7-6 0-6-7" fill="var(--yuani-chart-2)" />
        <circle cx="26" cy="16" r="2.5" fill="var(--yuani-chart-2)" />
        <circle cx="121" cy="33" r="2.5" fill="currentColor" opacity=".48" />
      </g>
      <g className="yuani-empty-main">
        {variant === 'search' ? (
          <>
            <rect
              x="32"
              y="19"
              width="52"
              height="60"
              rx="7"
              fill="currentColor"
              opacity=".23"
              transform="rotate(-9 58 49)"
            />
            <rect
              x="39"
              y="15"
              width="52"
              height="62"
              rx="7"
              fill="var(--yuani-surface)"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path d="M50 29h29m-29 10h19m-19 10h12" stroke="currentColor" opacity=".35" strokeWidth="4" />
            <g className="yuani-empty-accent">
              <path d="m93 68 12 12" stroke="currentColor" strokeWidth="8" />
              <circle
                cx="82"
                cy="56"
                r="17"
                fill="var(--yuani-primary-soft)"
                stroke="currentColor"
                strokeWidth="5"
              />
              <path d="M72 56q1-8 9-10" stroke="var(--yuani-surface)" strokeWidth="4" />
            </g>
          </>
        ) : variant === 'inbox' ? (
          <>
            <path d="M30 42 63 16Q68 12 73 16L106 42v32q0 7-7 7H37q-7 0-7-7Z" fill="currentColor" />
            <g className="yuani-empty-accent">
              <rect
                x="43"
                y="12"
                width="50"
                height="55"
                rx="6"
                fill="var(--yuani-surface)"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <circle cx="68" cy="33" r="13" fill="var(--yuani-chart-2)" />
              <path d="m62 33 4 4 8-9" stroke="white" strokeWidth="3" />
            </g>
            <path d="m30 42 38 22 38-22v32q0 7-7 7H37q-7 0-7-7Z" fill="var(--yuani-surface)" opacity=".75" />
            <path
              d="M31 78 63 57Q68 54 73 57L105 78Q103 81 99 81H37Q33 81 31 78Z"
              fill="var(--yuani-primary-soft)"
            />
            <path d="M31 78 63 57Q68 54 73 57L105 78" stroke="currentColor" opacity=".28" strokeWidth="1.5" />
          </>
        ) : (
          <>
            <path d="M28 40 41 24H66L77 33H98L108 44V76Q108 82 102 82H34Q28 82 28 76Z" fill="currentColor" />
            <g className="yuani-empty-accent">
              <g transform="rotate(-8 67 38)">
                <rect
                  x="42"
                  y="15"
                  width="53"
                  height="58"
                  rx="6"
                  fill="var(--yuani-surface)"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path d="M53 27h29M53 37h17" stroke="currentColor" strokeWidth="4" opacity=".35" />
              </g>
            </g>
            <path
              d="M28 45H50L59 56H77L86 45H108V76Q108 82 102 82H34Q28 82 28 76Z"
              fill="var(--yuani-surface)"
              opacity=".78"
            />
            <path d="M28 45H50L59 56H77L86 45H108" stroke="var(--yuani-primary-soft)" strokeWidth="2" />
            <path d="M60 68h16" stroke="currentColor" strokeWidth="4" opacity=".6" />
          </>
        )}
      </g>
    </svg>
  )
}

export function Empty({
  title = '暂无内容',
  description,
  action,
  icon,
  variant = 'default',
  className,
  ...props
}: EmptyProps) {
  const id = useId()
  return (
    <div
      role="group"
      aria-labelledby={props['aria-label'] ? undefined : id}
      {...props}
      className={['yuani-empty', className].filter(Boolean).join(' ')}
      data-variant={variant}
    >
      {icon !== null && (
        <div aria-hidden className="yuani-empty-art">
          {icon ?? <Illustration variant={variant} />}
        </div>
      )}
      <div role="status" className="yuani-empty-copy">
        <div id={id} className="yuani-empty-title">
          {title}
        </div>
        {description != null && <div className="yuani-empty-description">{description}</div>}
      </div>
      {action != null && <div className="yuani-empty-actions">{action}</div>}
    </div>
  )
}
