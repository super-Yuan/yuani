import {
  Comment,
  Fragment,
  Text,
  onMounted,
  onUpdated,
  onBeforeUnmount,
  shallowRef,
  watch,
  ref,
  useId,
} from 'vue'

// v-for and conditional slots can add fragment and comment nodes to the slot.
export function flatten(nodes, result = []) {
  for (const child of Array.isArray(nodes) ? nodes : [nodes]) {
    if (Array.isArray(child)) flatten(child, result)
    else if (child?.type === Fragment) flatten(child.children, result)
    else if (
      child != null &&
      typeof child !== 'boolean' &&
      child.type !== Comment &&
      !(child.type === Text && !child.children?.trim())
    )
      result.push(child)
  }
  return result
}

export function firstChild(slots, fallback) {
  return flatten(slots.default?.() ?? fallback)[0]
}

export function elementRef(props) {
  const element = shallowRef()
  function update(target, value) {
    if (typeof target === 'function') target(value)
    else if (target && typeof target === 'object') {
      if ('value' in target) target.value = value
      else target.current = value
    }
  }
  watch(
    [element, () => props.elementRef],
    ([value, target], [, previous]) => {
      if (previous !== target) update(previous, null)
      update(target, value)
    },
    { flush: 'post' },
  )
  onBeforeUnmount(() => update(props.elementRef, null))
  return element
}

// Positioning and observers have to run after Vue patches the trigger and popup.
export function onLayout(key, setup) {
  let before, dispose
  function sync() {
    const current = key()
    if (before && before.length === current.length && before.every((v, i) => Object.is(v, current[i]))) return
    before = current
    dispose?.()
    dispose = setup()
  }
  onMounted(sync)
  onUpdated(sync)
  onBeforeUnmount(() => dispose?.())
}

export function hidePanel(el) {
  if (el?.hidePopover && el.matches(':popover-open')) el.hidePopover()
}

export function alignArrow(panel, arrow, inset) {
  function update() {
    arrow.style.left =
      Math.max(inset, Math.min(panel.offsetWidth - inset, parseFloat(panel.style.transformOrigin))) + 'px'
  }
  const observer = new MutationObserver(update)
  observer.observe(panel, { attributes: true, attributeFilter: ['style'] })
  update()
  return () => observer.disconnect()
}

export const triggerProps = {
  open: { type: Boolean, default: undefined },
  // Split buttons forward an explicit undefined. Keep the uncontrolled
  // trigger's aria-expanded="false" before its first interaction.
  defaultOpen: { type: Boolean, default: false },
  disabled: Boolean,
  children: null,
  elementRef: null,
}

export function usePopup(p, slots, emit, expose) {
  const uid = useId()
  const host = elementRef(p),
    panel = shallowRef(),
    arrow = shallowRef()
  const local = ref(p.defaultOpen)
  const state = { open: false, blocked: false, peeking: false, leave: undefined }
  function trigger() {
    const node = firstChild(slots, p.children)
    const disabled = node?.props?.disabled
    state.blocked = p.disabled || disabled === '' || !!disabled
    state.open = !state.blocked && (p.open ?? local.value)
    return node
  }
  function toggle(next) {
    clearTimeout(state.leave)
    if (!next) state.peeking = false
    if (p.open === undefined) local.value = next
    emit('update:open', next)
    emit('openChange', next)
  }
  function close() {
    host.value?.querySelector('button')?.focus({ preventScroll: true })
    toggle(false)
  }
  function hide() {
    hidePanel(panel.value)
    if (state.blocked) local.value = false
    state.peeking = false
  }
  onBeforeUnmount(() => {
    clearTimeout(state.leave)
    hidePanel(panel.value)
  })
  expose({ element: host, panel, close })
  return { host, panel, arrow, uid, state, trigger, toggle, close, hide }
}
