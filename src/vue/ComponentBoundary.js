import { defineComponent, h, onErrorCaptured, shallowRef, watch } from 'vue'
import { notifyBoundary } from './boundaryEvents.js'
import { BoundaryMessage } from './BoundaryMessage.js'

// Slot evaluation can throw before Vue creates its first child. Evaluate it in
// a descendant so setup, lifecycle and slot errors all reach this boundary.
const SlotContent = defineComponent({
  name: 'YuaniBoundarySlot',
  setup(_, { slots }) {
    return () => slots.default?.()
  },
})

export const ComponentBoundary = defineComponent({
  name: 'YuaniComponentBoundary',
  inheritAttrs: false,
  props: {
    name: { type: String, default: '' },
    resetKey: [String, Number],
    onError: Function,
    onReset: Function,
    fallback: Function,
  },
  setup(props, { slots }) {
    const failure = shallowRef(null)
    const retry = () => {
      if (!failure.value) return
      notifyBoundary(props.onReset)
      failure.value = null
    }
    watch(() => props.resetKey, retry)
    onErrorCaptured((error) => {
      // A failed setup can also fail its first render before Vue gets to patch
      // the fallback. Coalesce both exceptions into one local failure.
      if (failure.value) return false
      failure.value = { error }
      notifyBoundary(() => props.onError?.(error, { name: props.name, phase: 'component' }))
      return false
    })
    return () => {
      if (!failure.value) return h(SlotContent, null, { default: () => slots.default?.() })
      const fallback = slots.fallback ?? props.fallback
      return fallback
        ? fallback({ name: props.name, error: failure.value.error, retry })
        : h(BoundaryMessage, { retry })
    }
  },
})
