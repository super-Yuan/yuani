import type { ComponentPropsWithRef } from 'react'

export type RadioProps = Omit<ComponentPropsWithRef<'input'>, 'children' | 'type'>
export type SwitchProps = Omit<RadioProps, 'role'>

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <input
      {...props}
      type="checkbox"
      role="switch"
      className={className ? 'yuani-switch ' + className : 'yuani-switch'}
    />
  )
}

export function Radio({ className, ...props }: RadioProps) {
  return <input {...props} type="radio" className={className ? 'yuani-radio ' + className : 'yuani-radio'} />
}
