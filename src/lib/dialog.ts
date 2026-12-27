// Native dialogs make the background inert, but browsers may move Tab into
// browser chrome at the last control. Keep the cycle in the innermost dialog.
// Recompute at each boundary so conditional fields and disabled actions count.
function cycleFocus(event: KeyboardEvent) {
  if (
    event.key !== 'Tab' ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.isComposing
  )
    return
  const dialog = event.currentTarget as HTMLDialogElement
  const active = dialog.ownerDocument.activeElement
  if (!dialog.open || !active || active.closest('dialog[open]') !== dialog) return
  const controls = Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button,input,select,textarea,a[href],area[href],[contenteditable],summary,[tabindex],audio[controls],video[controls],iframe',
    ),
  )
    .filter(
      (element) =>
        element.tabIndex >= 0 &&
        !element.matches(':disabled') &&
        !element.closest('[hidden],[inert]') &&
        element.closest('dialog[open]') === dialog &&
        element.getClientRects().length > 0 &&
        getComputedStyle(element).visibility === 'visible',
    )
    .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity))
  // The checked radio, or one enabled member of an unchecked group, is a single stop.
  const stops = controls.filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== 'radio' || !el.name) return true
    const group = controls.filter(
      (item): item is HTMLInputElement =>
        item instanceof HTMLInputElement &&
        item.type === 'radio' &&
        item.name === el.name &&
        item.form === el.form,
    )
    return (group.find((item) => item.checked) ?? group.find((item) => item === active) ?? group[0]) === el
  })
  const first = stops[0]
  const last = stops.at(-1)
  if (!first || !last) {
    // Leave a nested date or select popup in charge of its own keyboard handling.
    if (active !== dialog) return
    event.preventDefault()
    return
  }
  if (active !== dialog && active !== (event.shiftKey ? first : last)) return
  event.preventDefault()
  const target = event.shiftKey ? last : first
  target.focus()
}

export function openModal(dialog: HTMLDialogElement | null) {
  if (!dialog) return
  // Adding the same listener again is idempotent for retained/reopened panels.
  dialog.addEventListener('keydown', cycleFocus)
  dialog.showModal()
}

// close() restores focus immediately. Keep the contents mounted while the dialog fades out.
export async function afterClose(dialog: HTMLDialogElement, clear: () => void) {
  const exits = dialog.getAnimations?.().map((animation) => animation.finished)
  if (exits?.length) await Promise.allSettled(exits)
  if (dialog.isConnected && !dialog.open) clear()
}
