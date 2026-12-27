import type { ComponentPropsWithRef, ReactNode } from 'react'

export type InputGroupProps = ComponentPropsWithRef<'fieldset'> & {
  before?: ReactNode
  after?: ReactNode
  direction?: 'horizontal' | 'vertical'
}

export function InputGroup({
  before,
  after,
  direction = 'horizontal',
  children,
  className,
  ...props
}: InputGroupProps) {
  return (
    <fieldset
      {...props}
      className={['yuani-input-group', className].filter(Boolean).join(' ')}
      data-direction={direction}
    >
      {before != null && <span className="yuani-input-addon">{before}</span>}
      {children}
      {after != null && <span className="yuani-input-addon">{after}</span>}
    </fieldset>
  )
}
