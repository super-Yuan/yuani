import type { KeyboardEvent, KeyboardEventHandler } from 'react'
import { RadioGroup, type RadioGroupProps } from './RadioGroup.tsx'
import { CheckboxGroup, type CheckboxGroupProps } from './CheckboxGroup.tsx'

type CardLayout = { columns?: 'auto' | 1 | 2 | 3 | 4 }
export type RadioCardsProps = Omit<RadioGroupProps, 'direction' | 'variant'> & CardLayout
export type CheckboxCardsProps = Omit<CheckboxGroupProps, 'direction'> & CardLayout

function cardKeys(listener?: KeyboardEventHandler<HTMLDivElement>) {
  return (event: KeyboardEvent<HTMLDivElement>) => {
    listener?.(event)
    const { key, target } = event
    if (
      event.defaultPrevented ||
      event.currentTarget.getAttribute('aria-readonly') === 'true' ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key) ||
      !(target instanceof HTMLInputElement) ||
      !target.matches('.yuani-radio-item > input, .yuani-check-item > input')
    )
      return
    const cards = Array.from(
      event.currentTarget.querySelectorAll<HTMLInputElement>(
        '.yuani-radio-item > input:enabled, .yuani-check-item > input[type="checkbox"]:enabled',
      ),
    )
    const current = cards.indexOf(target)
    if (current < 0) return
    event.preventDefault()
    event.stopPropagation()
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const delta = key === 'ArrowUp' || key === (rtl ? 'ArrowRight' : 'ArrowLeft') ? -1 : 1
    let next = cards[(current + delta + cards.length) % cards.length]
    if (key === 'Home') next = cards[0]
    if (key === 'End') next = cards[cards.length - 1]
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      // Actual rows account for responsive wrapping, unavailable choices and incomplete last rows.
      const rows = [...new Set(cards.map((card) => card.parentElement!.offsetTop))]
      if (rows.length > 1) {
        const { offsetTop, offsetLeft } = target.parentElement!
        const top = rows[(rows.indexOf(offsetTop) + delta + rows.length) % rows.length]
        const row = cards.filter((card) => card.parentElement!.offsetTop === top)
        const distance = (card: HTMLInputElement) =>
          Math.abs(card.parentElement!.offsetLeft - offsetLeft)
        next = row.reduce((a, b) => (distance(a) <= distance(b) ? a : b))
      }
    }
    next.focus()
    if (next.type === 'radio' && !next.checked) next.click()
  }
}

// Keep the native input, selection and form reset semantics of each group.
export function RadioCards({ columns = 'auto', className, ...props }: RadioCardsProps) {
  return (
    <RadioGroup
      {...props}
      onKeyDown={cardKeys(props.onKeyDown)}
      data-columns={columns}
      className={['yuani-choice-cards', className].filter(Boolean).join(' ')}
    />
  )
}

export function CheckboxCards({ columns = 'auto', className, ...props }: CheckboxCardsProps) {
  return (
    <CheckboxGroup
      {...props}
      onKeyDown={cardKeys(props.onKeyDown)}
      data-columns={columns}
      className={['yuani-choice-cards', className].filter(Boolean).join(' ')}
    />
  )
}
