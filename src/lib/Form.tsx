import {
  cloneElement,
  createContext,
  useContext,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type AriaAttributes,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { CircleAlert } from 'lucide-react'

import { formModel, type FormOptions, type FormState, type FormValues } from './FormModel.ts'
import {
  FormActions,
  FormDraftPanel,
  FormProgress,
  FormRows,
  type FormListProps,
} from './FormControls.tsx'

export { formValues, type FormErrors, type FormValues } from './FormModel.ts'
export { FormSection, type FormSectionProps, type FormListProps } from './FormControls.tsx'

export type FormProps = Omit<ComponentPropsWithRef<'form'>, 'action' | 'noValidate' | 'autoSave'> &
  FormOptions & {
    layout?: 'vertical' | 'horizontal'
    onFinish?: (data: FormData, values: FormValues, form: HTMLFormElement) => void
    submitLabel?: string
    hideActions?: boolean
  }

export type FormFieldProps = {
  label: ReactNode
  name: string
  required?: boolean
  hint?: ReactNode
  children: ReactElement<
    AriaAttributes & { id?: string; name?: string | readonly [string, string]; required?: boolean }
  >
}

export type FormStepProps = { index: number; children: ReactNode }
export type FormWhenProps = {
  name: string
  is: string | ((value: FormDataEntryValue | null, data: FormData) => boolean)
  children: ReactNode
}
const State = createContext<FormState | undefined>(undefined)

export function Form({
  layout = 'vertical',
  draftKey,
  draftFields,
  showChanges,
  autoSave,
  readOnly,
  onDraftRestore,
  onDraftSave,
  validate,
  validateAsync,
  onFinish,
  onStepChange,
  onStepValidate,
  onValuesChange,
  steps,
  submitLabel,
  hideActions,
  focusFirstError = true,
  onSubmit,
  onChange,
  onReset,
  className,
  children,
  ref,
  ...props
}: FormProps) {
  const [state, setState] = useState<FormState>()
  const [model] = useState(() => formModel(setState))
  const view = state ?? model.state
  const owner = useRef<HTMLFormElement>(null)
  useImperativeHandle(ref, () => owner.current!, [])
  useLayoutEffect(() => {
    model.configure({
      draftKey,
      draftFields,
      showChanges,
      autoSave,
      readOnly,
      onDraftRestore,
      onDraftSave,
      steps,
      validate,
      validateAsync,
      focusFirstError,
      onStepChange,
      onStepValidate,
      onValuesChange,
    })
  })
  useLayoutEffect(() => model.mount(owner.current!), [model])
  return (
    <form
      {...props}
      ref={owner}
      noValidate
      data-layout={layout}
      data-readonly={readOnly || undefined}
      aria-busy={view.busy || props['aria-busy']}
      className={['yuani-form', className].filter(Boolean).join(' ')}
      onSubmit={(e) => {
        e.preventDefault()
        model.submit((e.nativeEvent as SubmitEvent).submitter, (data, values, form) => {
          onSubmit?.(e)
          onFinish?.(data, values, form)
        })
      }}
      onReset={(e) => {
        onReset?.(e)
        if (!e.defaultPrevented) model.reset()
      }}
      onChange={(e) => {
        onChange?.(e)
        model.change()
      }}
    >
      {!readOnly && !!steps?.length && <FormProgress state={view} steps={steps} back={model.back} />}
      <State.Provider value={view}>
        <fieldset className="yuani-form-body" disabled={readOnly}>
          {children}
        </fieldset>
      </State.Provider>
      <FormDraftPanel
        draft={view.draft}
        showChanges={showChanges}
        draftKey={draftKey}
        readOnly={readOnly}
        save={model.save}
        restore={model.restore}
        discard={model.discard}
      />
      <FormActions
        state={view}
        steps={steps}
        back={model.back}
        submitLabel={submitLabel}
        hideActions={readOnly || hideActions}
      />
    </form>
  )
}

export function FormStep({ index, children }: FormStepProps) {
  const state = useContext(State)
  return (
    <div className="yuani-form-step" data-form-step={index} hidden={state?.step !== index} tabIndex={-1}>
      {children}
    </div>
  )
}

export function FormWhen({ name, is, children }: FormWhenProps) {
  const data = useContext(State)?.data
  const visible =
    data && (typeof is === 'string' ? data.getAll(name).includes(is) : is(data.get(name), data))
  return (
    <div data-form-when={name} hidden={!visible}>
      {visible && children}
    </div>
  )
}

export function FormList(props: FormListProps) {
  const state = useContext(State)
  return <FormRows key={state?.reset} {...props} />
}

export function FormField({
  label,
  name,
  children,
  required = children.props.required,
  hint,
}: FormFieldProps) {
  const uid = useId()
  const id = children.props.id ?? uid
  const error = useContext(State)?.errors?.get(name)
  const description =
    [children.props['aria-describedby'], hint != null && uid + '-hint', error && uid + '-error']
      .filter(Boolean)
      .join(' ') || undefined
  return (
    <div
      className="yuani-form-field"
      data-yuani-field={name}
      data-required={required || undefined}
      data-invalid={!!error || undefined}
    >
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true">*</span>}
      </label>
      <div className="yuani-form-input">
        {cloneElement(children, {
          id,
          name,
          required,
          'aria-label': children.props['aria-label'] ?? (typeof label === 'string' ? label : undefined),
          'aria-invalid': error ? true : children.props['aria-invalid'],
          'aria-describedby': description,
        })}
        {hint != null && (
          <div className="yuani-form-hint" id={uid + '-hint'}>
            {hint}
          </div>
        )}
        <div className="yuani-form-feedback" role="alert" id={uid + '-error'}>
          <div>
            {error && (
              <span className="yuani-form-error">
                <CircleAlert size={14} aria-hidden />
                {error}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
