import type { ReactNode } from 'react'
import { useNoticeLayer, type NoticeTone } from './notice.ts'
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react'

const icons = { info: Info, success: CircleCheck, danger: CircleX, warning: TriangleAlert }
export type ToastProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  tone?: NoticeTone
  placement?: 'top' | 'bottom'
  duration?: number
  action?: { label: string; onClick: () => void }
  className?: string
}

export function Toast({
  open,
  onOpenChange,
  children,
  tone = 'info',
  placement = 'top',
  duration = 4000,
  action,
  className,
}: ToastProps) {
  const root = useNoticeLayer(open, onOpenChange, placement, duration)
  const Icon = icons[tone]
  return (
    <div
      ref={root}
      popover="manual"
      data-open={open || undefined}
      data-placement={placement}
      data-tone={tone}
      className={['yuani-toast', className].filter(Boolean).join(' ')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          onOpenChange(false)
        }
      }}
    >
      <span className="yuani-toast-mark">
        <Icon size={18} aria-hidden />
      </span>
      <span role={tone === 'danger' ? 'alert' : 'status'} aria-atomic="true" className="yuani-toast-text">
        {children}
      </span>
      {action && (
        <button
          type="button"
          className="yuani-toast-action"
          onClick={() => {
            onOpenChange(false)
            action.onClick()
          }}
        >
          {action.label}
        </button>
      )}
      <button
        type="button"
        className="yuani-toast-dismiss"
        aria-label="关闭消息"
        onClick={() => onOpenChange(false)}
      >
        <X size={16} aria-hidden />
      </button>
      {open && duration > 0 && <span key={duration} className="yuani-toast-timer" aria-hidden />}
    </div>
  )
}
