import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'

const statuses = {
  success: ['操作成功', 'success'],
  info: ['提示信息', 'info'],
  warning: ['需要确认', 'warning'],
  error: ['操作失败', 'error'],
  '403': ['没有访问权限', 'warning'],
  '404': ['页面不存在', 'info'],
  '500': ['服务暂时不可用', 'error'],
} as const
export type ResultStatus = keyof typeof statuses
export type ResultProps = Omit<ComponentPropsWithRef<'div'>, 'title'> & {
  status?: ResultStatus
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
}

function Emblem({ status }: { status: ResultStatus }) {
  const code = /^\d/.test(status)
  return (
    <svg
      width="144"
      height="98"
      viewBox="0 0 144 98"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <ellipse cx="72" cy="91" rx="36" ry="3" fill="currentColor" opacity=".09" />
      <circle cx="72" cy="45" r="44" fill="currentColor" opacity=".065" />
      <ellipse
        cx="72"
        cy="45"
        rx="61"
        ry="20"
        stroke="currentColor"
        opacity=".27"
        transform="rotate(-20 72 45)"
      />
      <g className="yuani-result-mark">
        <circle cx="72" cy="45" r="34" fill="currentColor" />
        <path d="M40 45a32 32 0 0 1 59-17" stroke="white" strokeWidth="1.5" opacity=".4" />
        <path d="M44 61A32 32 0 0 0 103 41" stroke="#192235" strokeWidth="3" opacity=".09" />
        {code ? (
          <text x="72" y="54" fontSize="25" fontWeight="700" textAnchor="middle" fill="white">
            {status}
          </text>
        ) : (
          <path
            className="yuani-result-path"
            stroke="white"
            strokeWidth="5"
            pathLength={1}
            d={
              status === 'success'
                ? 'M55 45l12 12 22-24'
                : status === 'error'
                  ? 'M60 33l24 24m0-24L60 57'
                  : status === 'warning'
                    ? 'M72 29v20m0 12v.1'
                    : 'M72 30v.1m-5 11h5v20m-5 0h11'
            }
          />
        )}
      </g>
      <g className="yuani-result-stars" fill="currentColor">
        <circle cx="18" cy="57" r="3" />
        <circle cx="128" cy="33" r="3.5" />
        <path d="M26 13q0 9-8 9 8 0 8 9 0-9 8-9-8 0-8-9M122 56q0 10-9 10 9 0 9 10 0-10 9-10-9 0-9-10" />
        <path
          d="M40 78l-4 5m-5-14-7 2m80-57 4-6m3 14 6-3"
          stroke="currentColor"
          strokeWidth="2"
          opacity=".65"
        />
      </g>
    </svg>
  )
}

export function Result({
  status = 'success',
  title,
  description,
  children,
  action,
  icon,
  className,
  ...props
}: ResultProps) {
  const id = useId()
  const [fallback, tone] = statuses[status]
  return (
    <div
      role="group"
      aria-labelledby={props['aria-label'] ? undefined : id}
      {...props}
      data-tone={tone}
      className={['yuani-result', className].filter(Boolean).join(' ')}
    >
      {icon !== null && (
        <div aria-hidden key={status} className="yuani-result-art">
          {icon ?? <Emblem status={status} />}
        </div>
      )}
      <div role="status" aria-atomic="true" className="yuani-result-message">
        <div id={id} className="yuani-result-title">
          {title ?? fallback}
        </div>
        {description != null && <div className="yuani-result-description">{description}</div>}
      </div>
      {children != null && <div className="yuani-result-detail">{children}</div>}
      {action != null && <div className="yuani-result-actions">{action}</div>}
    </div>
  )
}
