export const motionQuery = '(prefers-reduced-motion: reduce)'
let preference: MediaQueryList | undefined

// Read the closest setting at the interaction, even across framework roots.
// A local "normal" undoes an ancestor's reduction, never a system preference.
export function reducedMotion(element: Element | null | undefined) {
  if (element?.closest('[data-yuani-motion]')?.getAttribute('data-yuani-motion') === 'reduced') return true
  if (typeof window === 'undefined') return false
  preference ??= window.matchMedia?.(motionQuery)
  return preference?.matches === true
}

