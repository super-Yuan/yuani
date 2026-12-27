import type { ComponentPropsWithRef, ReactNode } from 'react'
import { useYuaniLocale } from './localeContext.ts'
import { ChevronDown, LoaderCircle } from 'lucide-react'
import { AutoComplete, type AutoCompleteProps } from './AutoComplete.tsx'
import { ButtonGroup, type ButtonGroupProps } from './ButtonGroup.tsx'
import { Dropdown, type DropdownProps } from './Dropdown.tsx'
import { InputGroup, type InputGroupProps } from './InputGroup.tsx'
import { MaskedInput, type MaskedInputProps } from './MaskedInput.tsx'
import { Mentions, type MentionsProps } from './Mentions.tsx'
import { PasswordInput, type PasswordInputProps } from './PasswordInput.tsx'
import { PinInput, type PinInputProps } from './PinInput.tsx'
import { SearchInput, type SearchInputProps } from './SearchInput.tsx'
import { TagInput, type TagInputProps } from './TagInput.tsx'
import { Textarea, type TextareaProps } from './Textarea.tsx'

type ActionProps = ComponentPropsWithRef<'button'> & {
  variant?: 'primary' | 'secondary' | 'danger'
  loading?: boolean
  icon?: ReactNode
}
export type ButtonProps =
  | ({ mode?: 'button' } & ActionProps)
  | ({ mode: 'group' } & ButtonGroupProps)
  | ({ mode: 'split'; menuLabel?: string } & Omit<ActionProps, 'onSelect'> &
      Pick<DropdownProps, 'items' | 'onSelect' | 'activeValue' | 'open' | 'defaultOpen' | 'onOpenChange'>)

type NativeInputProps = Omit<ComponentPropsWithRef<'input'>, 'children'>
export type InputProps =
  | ({ mode?: 'text' } & NativeInputProps)
  | ({ mode: 'password' } & PasswordInputProps)
  | ({ mode: 'search' } & SearchInputProps)
  | ({ mode: 'mask' } & MaskedInputProps)
  | ({ mode: 'textarea' } & TextareaProps)
  | ({ mode: 'pin' } & PinInputProps)
  | ({ mode: 'group' } & InputGroupProps)
  | ({ mode: 'tags' } & TagInputProps)
  | ({ mode: 'mentions' } & MentionsProps)
  | ({ mode: 'autocomplete' } & AutoCompleteProps)

export type CheckboxProps = Omit<NativeInputProps, 'type'>
export type BadgeProps = ComponentPropsWithRef<'span'> & {
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
}

function classes(base: string, extra?: string) {
  return extra ? base + ' ' + extra : base
}

function withoutMode<T extends { mode: string }>({ mode: _, ...props }: T) {
  return props
}

export function Button(props: ButtonProps) {
  const { t } = useYuaniLocale()
  if (props.mode === 'group') return <ButtonGroup {...withoutMode(props)} />
  if (props.mode === 'split') {
    const {
      mode: _,
      menuLabel = t('更多操作'),
      items,
      activeValue,
      onSelect,
      open,
      defaultOpen,
      onOpenChange,
      className,
      style,
      ...action
    } = props
    return (
      <span className={classes('yuani-button-split', className)} style={style}>
        <Button {...action} />
        <Dropdown
          items={items}
          activeValue={activeValue}
          onSelect={onSelect}
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          disabled={action.disabled || action.loading}
        >
          <Button variant={action.variant} aria-label={menuLabel}>
            <ChevronDown aria-hidden size={16} />
          </Button>
        </Dropdown>
      </span>
    )
  }
  return <PlainButton {...props} />
}

// Internal controls know their exact mode. Keep these leaf exports out of the
// public barrel so a table cell need not bring in split menus and input modes.
export function PlainButton(props: ActionProps & { mode?: 'button' }) {
  const {
    mode: _,
    variant = 'primary',
    type = 'button',
    className,
    loading,
    icon,
    children,
    ...action
  } = props
  const symbol = loading ? <LoaderCircle className="yuani-button-loading" size={16} aria-hidden /> : icon
  return (
    <button
      {...action}
      type={type}
      disabled={action.disabled || loading}
      aria-busy={loading || action['aria-busy']}
      className={classes('yuani-button yuani-button--' + variant, className)}
    >
      {symbol == null ? (
        children
      ) : (
        <>
          {symbol}
          {children}
        </>
      )}
    </button>
  )
}

export function Input(props: InputProps) {
  if (props.mode === 'password') return <PasswordInput {...withoutMode(props)} />
  if (props.mode === 'search') return <SearchInput {...withoutMode(props)} />
  if (props.mode === 'mask') return <MaskedInput {...withoutMode(props)} />
  if (props.mode === 'textarea') return <Textarea {...withoutMode(props)} />
  if (props.mode === 'pin') return <PinInput {...withoutMode(props)} />
  if (props.mode === 'group') return <InputGroup {...withoutMode(props)} />
  if (props.mode === 'tags') return <TagInput {...withoutMode(props)} />
  if (props.mode === 'mentions') return <Mentions {...withoutMode(props)} />
  if (props.mode === 'autocomplete') return <AutoComplete {...withoutMode(props)} />
  return <PlainInput {...props} />
}

export function PlainInput(props: NativeInputProps & { mode?: 'text' }) {
  const { mode: _, className, ...field } = props
  return <input {...field} className={classes('yuani-input', className)} />
}

export { Select, type SelectProps } from './Select.tsx'

export function Checkbox({ className, ...props }: CheckboxProps) {
  return <input {...props} type="checkbox" className={classes('yuani-checkbox', className)} />
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return <span {...props} className={classes('yuani-badge yuani-badge--' + tone, className)} />
}

export function Card({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={classes('yuani-card', className)} />
}
