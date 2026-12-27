import type { CSSProperties, ReactNode } from 'react'
import { Bell, CircleCheck, CircleX, TriangleAlert, X } from 'lucide-react'
import { useNoticeLayer, type NoticeTone } from './notice.ts'
const icons = { info: Bell, success: CircleCheck, warning: TriangleAlert, danger: CircleX }
export type NotificationProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  children?: ReactNode
  tone?: NoticeTone
  placement?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
  duration?: number
  icon?: ReactNode
  action?: { label: string; onClick: () => void }
  className?: string
  style?: CSSProperties
}
export function Notification({
  open,
  onOpenChange,
  title,
  children,
  tone = 'info',
  placement = 'top-right',
  duration = 5000,
  icon,
  action,
  className,
  style,
}: NotificationProps) {
  const root = useNoticeLayer(open, onOpenChange, placement, duration)
  const Icon = icons[tone]
  return (
    <div
      ref={root}
      popover="manual"
      inert={!open}
      data-open={open || undefined}
      data-tone={tone}
      data-placement={placement}
      className={['yuani-notice', className].filter(Boolean).join(' ')}
      style={style}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          onOpenChange(false)
        }
      }}
    >
      <div className="yuani-notice-symbol" aria-hidden>
        {icon ?? <Icon size={19} />}
      </div>
      <div className="yuani-notice-body">
        <div role={tone === 'danger' ? 'alert' : 'status'} aria-atomic="true">
          <div className="yuani-notice-title">{title}</div>
          {children != null && <div className="yuani-notice-copy">{children}</div>}
        </div>
        {action && (
          <button
            type="button"
            className="yuani-notice-action"
            onClick={() => {
              onOpenChange(false)
              action.onClick()
            }}
          >
            {action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        className="yuani-notice-dismiss"
        aria-label="关闭通知"
        onClick={() => onOpenChange(false)}
      >
        <X size={16} aria-hidden />
      </button>
      {open && duration > 0 && Number.isFinite(duration) && (
        <span key={duration} className="yuani-notice-life" aria-hidden />
      )}
    </div>
  )
}
