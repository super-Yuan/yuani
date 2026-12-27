import { useId, type ReactNode } from 'react'
import { CircleHelp, TriangleAlert } from 'lucide-react'
import { ActionPopup, type ActionTrigger } from './Dropdown.tsx'

export type PopconfirmProps = ActionTrigger & {
  title: ReactNode
  description?: ReactNode
  confirmText?: string
  cancelText?: string
  danger?: boolean
  onConfirm?: () => void
  onCancel?: () => void
}

export function Popconfirm({
  title,
  description,
  confirmText = '确认',
  cancelText = '取消',
  danger = false,
  onConfirm,
  onCancel,
  ...props
}: PopconfirmProps) {
  const titleId = useId()
  const descId = description == null ? undefined : titleId + '-description'
  const Icon = danger ? TriangleAlert : CircleHelp
  return (
    <ActionPopup
      {...props}
      kind="dialog"
      titleId={titleId}
      descriptionId={descId}
      onCancel={onCancel}
      render={(close) => (
        <span className="yuani-popconfirm-content" data-danger={danger || undefined}>
          <span className="yuani-popconfirm-symbol">
            <Icon size={17} aria-hidden />
          </span>
          <strong id={titleId}>{title}</strong>
          {description != null && (
            <span className="yuani-popconfirm-description" id={descId}>
              {description}
            </span>
          )}
          <span className="yuani-popconfirm-actions">
            <button
              className="yuani-button yuani-button--secondary"
              type="button"
              onClick={() => {
                close()
                onCancel?.()
              }}
            >
              {cancelText}
            </button>
            <button
              className={'yuani-button yuani-button--' + (danger ? 'danger' : 'primary')}
              type="button"
              onClick={() => {
                close()
                onConfirm?.()
              }}
            >
              {confirmText}
            </button>
          </span>
        </span>
      )}
    />
  )
}
