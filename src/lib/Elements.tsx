import type { ComponentPropsWithRef, ReactNode } from 'react'
import { useYuaniLocale } from './localeContext.ts'
import { ChevronDown, LoaderCircle } from 'lucide-react'
import { AutoComplete, type AutoCompleteProps } from './AutoComplete.tsx'
import { ButtonGroup, type ButtonGroupProps } from './ButtonGroup.tsx'
import { Dropdown, type DropdownProps } from './Dropdown.tsx'
import { InputGroup, type InputGroupProps } from './InputGroup.tsx'
import { AffixField, MaskedInput, type InputAffixes, type MaskedInputProps } from './MaskedInput.tsx'
import { Mentions, type MentionsProps } from './Mentions.tsx'
import { PasswordInput, type PasswordInputProps } from './PasswordInput.tsx'
import { PinInput, type PinInputProps } from './PinInput.tsx'
import { SearchInput, type SearchInputProps } from './SearchInput.tsx'
import { TagInput, type TagInputProps } from './TagInput.tsx'
import { Textarea, type TextareaProps } from './Textarea.tsx'
import { ChoiceField, type RadioProps } from './Choice.tsx'

type ActionProps = ComponentPropsWithRef<'button'> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'soft' | 'outline' | 'text'
  size?: 'small' | 'medium' | 'large'
  shape?: 'default' | 'round' | 'circle'
  block?: boolean
  loading?: boolean
  loadingText?: string
  icon?: ReactNode
  iconPosition?: 'start' | 'end'
}
export type ButtonProps =
  | ({ mode?: 'button' } & ActionProps)
  | ({ mode: 'group' } & ButtonGroupProps)
  | ({ mode: 'split'; menuLabel?: string } & Omit<ActionProps, 'onSelect'> &
      Pick<DropdownProps, 'items' | 'onSelect' | 'activeValue' | 'open' | 'defaultOpen' | 'onOpenChange'>)

type NativeInputProps = Omit<ComponentPropsWithRef<'input'>, 'children' | 'prefix'> & InputAffixes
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

export type CheckboxProps = RadioProps & { indeterminate?: boolean }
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
      <span className={classes('yuani-button-split', className)} style={style} data-fill={action.block || undefined}>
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
          <Button variant={action.variant} size={action.size} shape={action.shape === 'round' ? 'round' : undefined} aria-label={menuLabel}>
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
    shape,
    size,
    block,
    type = 'button',
    className,
    loading,
    loadingText,
    icon,
    iconPosition = 'start',
    children,
    ...action
  } = props
  const symbol = loading ? <LoaderCircle className="yuani-button-loading" size={16} aria-hidden /> : icon
  const label = loading && loadingText ? loadingText : children
  return (
    <button
      {...action}
      type={type}
      disabled={action.disabled || loading}
      aria-busy={loading || action['aria-busy']}
      data-size={size}
      data-shape={shape}
      data-fill={block || undefined}
      className={classes('yuani-button yuani-button--' + variant, className)}
    >
      {iconPosition === 'start' && symbol}
      {shape === 'circle' && symbol != null && label != null
        ? <span className="yuani-button-label">{label}</span>
        : label}
      {iconPosition === 'end' && symbol}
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
  const { mode: _, className, prefix, suffix, ...field } = props
  const control = <input {...field} className={classes('yuani-input', className)} />
  if (prefix == null && suffix == null) return control
  return <AffixField prefix={prefix} suffix={suffix}>{control}</AffixField>
}

export { Select, type SelectProps } from './Select.tsx'

export function Checkbox(props: CheckboxProps) {
  return <ChoiceField {...props} kind="checkbox" />
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return <span {...props} className={classes('yuani-badge yuani-badge--' + tone, className)} />
}

export type CardProps = ComponentPropsWithRef<'div'> & {
  header?: ReactNode
  extra?: ReactNode
  cover?: ReactNode
  footer?: ReactNode
  size?: 'small' | 'medium' | 'large'
  bordered?: boolean
  hoverable?: boolean
  loading?: boolean
}

export function Card({
  className, header, extra, cover, footer, size, bordered = true, hoverable, loading, children, ...props
}: CardProps) {
  const structured = header != null || extra != null || cover != null || footer != null || loading !== undefined
  return (
    <div
      {...props}
      className={classes('yuani-card', className)}
      data-card-size={size}
      data-card-border={bordered ? undefined : 'none'}
      data-card-hover={hoverable || undefined}
      data-card-structured={structured || undefined}
      data-card-loading={loading || undefined}
      aria-busy={loading || props['aria-busy']}
    >
      {structured ? (
        <div className="yuani-card-main" inert={loading || undefined}>
          {cover != null && <div className="yuani-card-cover">{cover}</div>}
          {(header != null || extra != null) && (
            <div className="yuani-card-header">
              {header != null && <div className="yuani-card-title">{header}</div>}
              {extra != null && <div className="yuani-card-extra">{extra}</div>}
            </div>
          )}
          {children != null && <div className="yuani-card-body">{children}</div>}
          {footer != null && <div className="yuani-card-footer">{footer}</div>}
        </div>
      ) : children}
      {loading && <span className="yuani-card-skeleton" aria-hidden="true"><span /><span /><span /></span>}
    </div>
  )
}
