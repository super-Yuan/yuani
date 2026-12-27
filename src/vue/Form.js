import {
  cloneVNode,
  defineComponent,
  h,
  inject,
  onMounted,
  onUpdated,
  provide,
  shallowRef,
  useId,
  onBeforeUnmount,
} from 'vue'
import { CircleAlert } from 'lucide-vue-next'
import { elementRef, firstChild } from './vnodes.js'

import { formModel } from './FormModel.js'
import { FormActions, FormDraftPanel, FormProgress, FormRows } from './FormControls.js'
export { FormSection } from './FormControls.js'
export { formValues } from './FormModel.js'

const stateKey = Symbol('yuani-form')

export const Form = defineComponent({
  name: 'Form',
  inheritAttrs: false,
  props: {
    layout: { default: 'vertical' },
    draftKey: String,
    draftFields: Array,
    readOnly: Boolean,
    showChanges: Boolean,
    autoSave: [Boolean, Number],
    onDraftSave: Function,
    onDraftRestore: Function,
    validate: Function,
    validateAsync: Function,
    steps: Array,
    hideActions: Boolean,
    submitLabel: String,
    onStepChange: Function,
    onStepValidate: Function,
    onValuesChange: Function,
    focusFirstError: { type: Boolean, default: true },
    elementRef: null,
    children: null,
  },
  emits: ['submit', 'finish', 'reset', 'change'],
  setup(p, { emit, slots, attrs, expose }) {
    const owner = elementRef(p)
    const state = shallowRef()
    const model = formModel((next) => (state.value = next))
    state.value = model.state
    provide(stateKey, state)
    expose({
      element: owner,
      submit: () => owner.value?.requestSubmit(),
      reset: () => owner.value?.reset(),
    })
    let dispose
    onMounted(() => {
      model.configure(p)
      dispose = model.mount(owner.value)
    })
    onUpdated(() => model.configure(p))
    onBeforeUnmount(() => dispose?.())
    function submit(e) {
      e.preventDefault()
      model.submit(e.submitter, (data, values, form) => {
        emit('submit', e)
        emit('finish', data, values, form)
      })
    }
    function reset(e) {
      emit('reset', e)
      if (!e.defaultPrevented) model.reset()
    }
    function change(e) {
      emit('change', e)
      if (!e.target.matches('input:not([type=checkbox]):not([type=radio]),textarea')) model.change()
    }
    return () =>
      h(
        'form',
        {
          ...attrs,
          ref: owner,
          novalidate: true,
          'data-layout': p.layout,
          'data-readonly': p.readOnly || undefined,
          'aria-busy': state.value.busy || attrs['aria-busy'],
          class: ['yuani-form', attrs.class],
          onSubmit: submit,
          onReset: reset,
          onChange: change,
          onInput: (e) => {
            attrs.onInput?.(e)
            if (e.target.matches('input:not([type=checkbox]):not([type=radio]),textarea')) model.change()
          },
        },
        [
          !p.readOnly && p.steps?.length
            ? h(FormProgress, { state: state.value, steps: p.steps, back: model.back })
            : null,
          h(
            'fieldset',
            { class: 'yuani-form-body', disabled: p.readOnly },
            slots.default?.() ?? p.children,
          ),
          h(FormDraftPanel, {
            draft: state.value.draft,
            draftKey: p.draftKey,
            showChanges: p.showChanges,
            readOnly: p.readOnly,
            save: model.save,
            restore: model.restore,
            discard: model.discard,
          }),
          h(FormActions, {
            state: state.value,
            steps: p.steps,
            back: model.back,
            submitLabel: p.submitLabel,
            hideActions: p.readOnly || p.hideActions,
          }),
        ],
      )
  },
})

export const FormStep = defineComponent({
  name: 'FormStep',
  props: { index: Number, children: null },
  setup(p, { slots }) {
    const state = inject(stateKey, null)
    return () =>
      h(
        'div',
        {
          class: 'yuani-form-step',
          'data-form-step': p.index,
          hidden: state?.value.step !== p.index,
          tabindex: -1,
        },
        slots.default?.() ?? p.children,
      )
  },
})

export const FormWhen = defineComponent({
  name: 'FormWhen',
  props: { name: String, is: [String, Function], children: null },
  setup(p, { slots }) {
    const state = inject(stateKey, null)
    return () => {
      const data = state?.value.data
      const visible =
        data &&
        (typeof p.is === 'string' ? data.getAll(p.name).includes(p.is) : p.is(data.get(p.name), data))
      return h(
        'div',
        { 'data-form-when': p.name, hidden: !visible },
        visible ? (slots.default?.() ?? p.children) : null,
      )
    }
  },
})

export const FormList = defineComponent({
  name: 'FormList',
  inheritAttrs: false,
  props: { renderItem: Function },
  setup(p, { slots, attrs }) {
    const state = inject(stateKey, null)
    return () =>
      h(FormRows, { ...attrs, key: state?.value.reset, renderItem: p.renderItem ?? slots.default })
  },
})

export const FormField = defineComponent({
  name: 'FormField',
  props: {
    label: null,
    name: String,
    required: { type: Boolean, default: undefined },
    hint: null,
    children: null,
  },
  setup(p, { slots }) {
    const uid = useId()
    const result = inject(stateKey, null)
    return () => {
      const child = firstChild(slots, p.children)
      if (!child) return null
      const props = child.props ?? {}
      const id = props.id ?? uid
      const hint = slots.hint?.() ?? p.hint
      const required = p.required ?? (props.required === '' || !!props.required)
      const error = result?.value?.errors?.get(p.name)
      const description =
        [props['aria-describedby'], hint != null && uid + '-hint', error && uid + '-error']
          .filter(Boolean)
          .join(' ') || undefined
      return h(
        'div',
        {
          class: 'yuani-form-field',
          'data-yuani-field': p.name,
          'data-required': required || undefined,
          'data-invalid': !!error || undefined,
        },
        [
          h('label', { for: id }, [
            slots.label?.() ?? p.label,
            required ? h('span', { 'aria-hidden': true }, '*') : null,
          ]),
          h('div', { class: 'yuani-form-input' }, [
            cloneVNode(child, {
              id,
              name: p.name,
              required,
              'aria-label': props['aria-label'] ?? (typeof p.label === 'string' ? p.label : undefined),
              'aria-invalid': error ? true : props['aria-invalid'],
              'aria-describedby': description,
            }),
            hint != null ? h('div', { class: 'yuani-form-hint', id: uid + '-hint' }, [hint]) : null,
            h('div', { class: 'yuani-form-feedback', role: 'alert', id: uid + '-error' }, [
              h(
                'div',
                error
                  ? [
                      h('span', { class: 'yuani-form-error' }, [
                        h(CircleAlert, { size: 14, 'aria-hidden': true }),
                        error,
                      ]),
                    ]
                  : [],
              ),
            ]),
          ]),
        ],
      )
    }
  },
})
