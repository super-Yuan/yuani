import { useYuaniLocale } from './localeContext.ts'
import type { Period } from './dateValues.ts'
import type { ComponentPropsWithRef, ReactNode } from 'react'

export type DateCell = {
  value: string
  label: string
  type: Period
  selected: boolean
  today: boolean
  adjacent: boolean
  disabled: boolean
  mark?: string
}
type Shortcut<T> = { label: string; value: T | (() => T); disabled?: boolean }
function resolveShortcut<T>(item: Shortcut<T>): T {
  return typeof item.value === 'function' ? (item.value as () => T)() : item.value
}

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
  marks?: Readonly<Record<string, string>>
  renderCell?: (cell: DateCell) => ReactNode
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
      {items.map((item, i) => {
        const enabled = !item.disabled && valid(resolveShortcut(item))
        return (
          <button
            type="button"
            key={i}
            disabled={!enabled}
            onClick={() => {
              // Relative shortcuts may change while the calendar is open.
              const value = resolveShortcut(item)
              if (enabled && valid(value)) select(value)
            }}
          >
            {item.label}
          </button>
        )
      })}
    </span>
  )
}
