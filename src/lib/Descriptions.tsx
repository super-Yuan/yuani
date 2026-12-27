import { useId, type ComponentPropsWithRef, type Key, type ReactNode } from 'react'

export type DescriptionItem = {
  key?: Key
  label: ReactNode
  value?: ReactNode
  span?: number
}
export type DescriptionsProps = Omit<ComponentPropsWithRef<'div'>, 'title' | 'children'> & {
  items: readonly DescriptionItem[]
  title?: ReactNode
  extra?: ReactNode
  columns?: 1 | 2 | 3
  layout?: 'horizontal' | 'vertical'
  bordered?: boolean
  emptyText?: ReactNode
}

export function Descriptions({
  items,
  title,
  extra,
  columns = 2,
  layout = 'horizontal',
  bordered = false,
  emptyText = '—',
  className,
  ...props
}: DescriptionsProps) {
  const id = useId()
  return (
    <div
      {...props}
      className={['yuani-descriptions', className].filter(Boolean).join(' ')}
      data-columns={columns}
      data-layout={layout}
      data-bordered={bordered || undefined}
    >
      {(title != null || extra != null) && (
        <div className="yuani-desc-head">
          {title != null && <strong id={id}>{title}</strong>}
          {extra}
        </div>
      )}
      <dl aria-labelledby={title != null ? id : undefined}>
        {items.map(({ key, label, value, span = 1 }, i) => {
          const size = Number.isFinite(span) ? Math.min(3, Math.max(1, Math.floor(span))) : 1
          const empty = value == null || value === '' || typeof value === 'boolean'
          return (
            <div className="yuani-desc-pair" key={key ?? i} data-span={size}>
              <dt>{label}</dt>
              <dd>{empty ? emptyText : value}</dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}
