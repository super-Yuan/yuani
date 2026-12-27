import { useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import type { NoticeTone } from './notice.ts'
import { Info, CircleCheck, TriangleAlert, CircleX, X } from 'lucide-react'

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleX }
export type AlertProps = Omit<ComponentPropsWithRef<'div'>, 'title' | 'role'> & {
  title?: ReactNode
  tone?: NoticeTone
  icon?: ReactNode
  action?: ReactNode
  closable?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export function Alert({
  title,
  children,
  tone = 'info',
  icon,
  action,
  closable = false,
  open,
  defaultOpen = true,
  onOpenChange,
  className,
  ...props
}: AlertProps) {
  const [local, setLocal] = useState(defaultOpen)
  const visible = open ?? local
  const Icon = icons[tone]
  return (
    <div
      {...props}
      className={['yuani-alert', className].filter(Boolean).join(' ')}
      data-open={visible || undefined}
      inert={!visible}
      aria-hidden={!visible || undefined}
      data-tone={tone}
    >
      <div className="yuani-alert-clip">
        <div className="yuani-alert-surface">
          {icon !== null && (
            <span className="yuani-alert-icon" aria-hidden key={tone}>
              {icon ?? <Icon size={18} />}
            </span>
          )}
          <div className="yuani-alert-body">
            <div role={tone === 'danger' ? 'alert' : 'status'} aria-atomic="true">
              {title != null && <div className="yuani-alert-title">{title}</div>}
              {children != null && <div className="yuani-alert-text">{children}</div>}
            </div>
            {action != null && <div className="yuani-alert-actions">{action}</div>}
          </div>
          {closable && (
            <button
              className="yuani-alert-close"
              type="button"
              aria-label="关闭提示"
              onClick={() => {
                if (open === undefined) setLocal(false)
                onOpenChange?.(false)
              }}
            >
              <X size={16} aria-hidden />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
