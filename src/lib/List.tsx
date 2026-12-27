import { useId, type ComponentPropsWithRef, type Key, type ReactNode } from 'react'
import { useFlow } from './Layout.tsx'

export type ListProps<T> = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  items: readonly T[]
  renderItem: (item: T, index: number) => ReactNode
  /** Supply a stable key for lists that can change order. */
  rowKey?: (item: T, index: number) => Key
  header?: ReactNode
  footer?: ReactNode
  empty?: ReactNode
  split?: boolean
  bordered?: boolean
  size?: 'small' | 'middle' | 'large'
  animated?: boolean
}

export function List<T>({
  items,
  renderItem,
  rowKey,
  header,
  footer,
  empty = '暂无内容',
  split = true,
  bordered = false,
  size = 'middle',
  animated = true,
  className,
  'aria-label': label,
  'aria-labelledby': by,
  ...props
}: ListProps<T>) {
  const title = useId()
  const hasHeader = header != null && header !== false
  const rows = useFlow<HTMLUListElement>(animated)
  return (
    <div
      {...props}
      className={['yuani-data-list', className].filter(Boolean).join(' ')}
      data-split={split || undefined}
      data-bordered={bordered || undefined}
      data-size={size}
      data-animated={animated || undefined}
    >
      {hasHeader && (
        <div id={title} className="yuani-data-list-header">
          {header}
        </div>
      )}
      <ul
        ref={rows}
        role="list"
        hidden={!items.length}
        aria-label={label}
        aria-labelledby={by ?? (label == null && hasHeader ? title : undefined)}
      >
        {items.map((item, i) => (
          <li key={rowKey?.(item, i) ?? i}>{renderItem(item, i)}</li>
        ))}
      </ul>
      {!items.length && empty != null && empty !== false && (
        <div role="status" className="yuani-data-list-empty">
          {empty}
        </div>
      )}
      {footer != null && footer !== false && <div className="yuani-data-list-footer">{footer}</div>}
    </div>
  )
}
