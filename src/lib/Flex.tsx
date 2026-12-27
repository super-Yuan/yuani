import { useImperativeHandle, type ComponentPropsWithRef, type CSSProperties } from 'react'
import { useFlow } from './Layout.tsx'

export type FlexProps = ComponentPropsWithRef<'div'> & {
  direction?: CSSProperties['flexDirection']
  wrap?: CSSProperties['flexWrap'] | boolean
  align?: CSSProperties['alignItems']
  justify?: CSSProperties['justifyContent']
  alignContent?: CSSProperties['alignContent']
  gap?: CSSProperties['gap']
  animated?: boolean
}
export type FlexItemProps = ComponentPropsWithRef<'div'> & {
  grow?: number
  shrink?: number
  basis?: CSSProperties['flexBasis']
  order?: number
  align?: CSSProperties['alignSelf']
}

function nonnegative(value?: number) {
  return value !== undefined && Number.isFinite(value) ? Math.max(0, value) : undefined
}

export function Flex({
  direction = 'row',
  wrap = false,
  align,
  justify,
  alignContent,
  gap,
  animated = false,
  className,
  style,
  ref,
  ...props
}: FlexProps) {
  const root = useFlow(animated)
  useImperativeHandle(ref, () => root.current!, [])
  const flexWrap = typeof wrap === 'boolean' ? (wrap ? 'wrap' : 'nowrap') : wrap
  return (
    <div
      {...props}
      ref={root}
      className={['yuani-flex', className].filter(Boolean).join(' ')}
      style={{
        flexDirection: direction,
        flexWrap,
        alignItems: align,
        justifyContent: justify,
        alignContent,
        gap: typeof gap === 'number' ? nonnegative(gap) : gap,
        ...style,
      }}
    />
  )
}

export function FlexItem({ grow, shrink, basis, order, align, className, style, ...props }: FlexItemProps) {
  return (
    <div
      {...props}
      className={['yuani-flex-item', className].filter(Boolean).join(' ')}
      style={{
        flexGrow: nonnegative(grow),
        flexShrink: nonnegative(shrink),
        flexBasis: typeof basis === 'number' ? nonnegative(basis) : basis,
        order: order !== undefined && Number.isFinite(order) ? Math.trunc(order) : undefined,
        alignSelf: align,
        ...style,
      }}
    />
  )
}
