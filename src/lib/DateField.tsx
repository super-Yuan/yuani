import { useYuaniLocale } from './localeContext.ts'
import type { ComponentPropsWithRef } from 'react'

type Shortcut<T> = { label: string; value: T }

export type DateFieldProps<T, Result = T, Name = string> = Pick<
  ComponentPropsWithRef<'button'>,
  | 'id'
  | 'form'
  | 'ref'
  | 'style'
  | 'className'
  | 'disabled'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  name?: Name
  value?: T
  defaultValue?: T
  onChange?: (value: Result) => void
  min?: string
  max?: string
  clearable?: boolean
  placeholder?: string
  shortcuts?: readonly Shortcut<NonNullable<T>>[]
}

export type DateRange = [string, string]
export type RangeFieldProps = DateFieldProps<
  Readonly<DateRange> | null,
  DateRange | null,
  string | readonly [string, string]
>

export function DateShortcuts<T>({
  items,
  valid,
  select,
}: {
  items?: readonly Shortcut<T>[]
  valid: (value: T) => boolean
  select: (value: T) => void
}) {
  const { t } = useYuaniLocale()
  if (!items?.length) return null
  return (
    <span className="yuani-date-shortcuts" role="group" aria-label={t('快捷选择')}>
      {items.map(({ label, value }, i) => (
        <button type="button" key={i} disabled={!valid(value)} onClick={() => select(value)}>
          {label}
        </button>
      ))}
    </span>
  )
}
