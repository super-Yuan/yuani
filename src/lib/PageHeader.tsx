import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, Ellipsis } from 'lucide-react'
import { Button } from './Elements.tsx'
import { Dropdown, type DropdownItem } from './Dropdown.tsx'

export type PageHeaderAction = Omit<DropdownItem, 'divider'> & { primary?: boolean }
export type PageHeaderProps = {
  title: ReactNode
  description?: ReactNode
  headingLevel?: 1 | 2 | 3
  leading?: ReactNode
  status?: ReactNode
  extra?: ReactNode
  children?: ReactNode
  onBack?: () => void
  backLabel?: string
  actions?: readonly PageHeaderAction[]
  onAction?: (value: string) => void
  className?: string
}

export function PageHeader({
  title,
  description,
  headingLevel = 1,
  leading,
  status,
  extra,
  children,
  onBack,
  backLabel = '返回',
  actions = [],
  onAction,
  className,
}: PageHeaderProps) {
  const root = useRef<HTMLElement>(null)
  const [capacity, setCapacity] = useState(1)
  useLayoutEffect(() => {
    const node = root.current!
    function measure() {
      const width = node.clientWidth
      setCapacity(width < 520 ? 1 : width < 760 ? 2 : 3)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const primary = actions.find((item) => item.primary)
  const ordered = primary ? [primary, ...actions.filter((item) => item !== primary)] : actions
  const visible = ordered.slice(0, capacity)
  const hidden = ordered.slice(capacity)
  return (
    <header ref={root} className={['yuani-page-header', className].filter(Boolean).join(' ')}>
      {leading != null && <div className="yuani-page-leading">{leading}</div>}
      <div className="yuani-page-main">
        <div className="yuani-page-identity">
          {onBack && (
            <button
              type="button"
              className="yuani-page-back"
              aria-label={backLabel}
              title={backLabel}
              onClick={() => onBack()}
            >
              <ArrowLeft size={18} aria-hidden />
            </button>
          )}
          <div className="yuani-page-copy">
            <div className="yuani-page-title">
              {headingLevel === 3 ? (
                <h3>{title}</h3>
              ) : headingLevel === 2 ? (
                <h2>{title}</h2>
              ) : (
                <h1>{title}</h1>
              )}
              {status}
            </div>
            {description != null && <div className="yuani-page-description">{description}</div>}
          </div>
        </div>
        {(actions.length > 0 || extra != null) && (
          <div className="yuani-page-actions">
            {extra}
            {visible
              .slice()
              .reverse()
              .map((item) => (
                <Button
                  key={item.value}
                  variant={item.danger ? 'danger' : item.primary ? 'primary' : 'secondary'}
                  disabled={item.disabled}
                  onClick={() => onAction?.(item.value)}
                >
                  {item.icon}
                  {item.label}
                </Button>
              ))}
            {hidden.length > 0 && (
              <Dropdown items={hidden} onSelect={onAction}>
                <Button variant="secondary" aria-label="更多操作" title="更多操作">
                  <Ellipsis size={18} aria-hidden />
                </Button>
              </Dropdown>
            )}
          </div>
        )}
      </div>
      {children != null && <div className="yuani-page-content">{children}</div>}
    </header>
  )
}
