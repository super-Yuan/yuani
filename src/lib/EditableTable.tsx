import { useId, useLayoutEffect, useRef, useState, type Key, type ReactNode } from 'react'
import { useYuaniLocale } from './localeContext.ts'
import { Check, Pencil, X } from 'lucide-react'
import { pasteTableCells } from './TablePaste.ts'
import { PlainButton as Button, PlainInput as Input } from './Elements.tsx'
import { RegularTable, type RegularTableProps, type TableColumn } from './RegularTable.tsx'

export type EditableTableColumn<T> = Omit<TableColumn<T>, 'render'> & {
  render?: (row: T) => ReactNode
  editable?: boolean | ((row: T) => boolean)
  validate?: (text: string, row: T) => string | undefined
}

export type EditableTableProps<T> = Omit<RegularTableProps<T>, 'columns' | 'onChange'> & {
  columns: readonly EditableTableColumn<T>[]
  pasteable?: boolean
  onChange: (rows: T[]) => void
  onEditingChange?: (editing: boolean) => void
  rowLabel?: (row: T) => string
  disabled?: boolean
}

type Edit = { id: Key; key: string; original: string | number }

function Cell({
  selectable,
  label,
  value,
  active,
  disabled,
  display,
  validate,
  start,
  finish,
}: {
  selectable: boolean
  label: string
  value: string | number
  active: boolean
  disabled: boolean
  display: ReactNode
  validate: (text: string) => string | undefined
  start: () => void
  finish: (next?: string | number) => void
}) {
  const { t } = useYuaniLocale()
  const [draft, write] = useState('')
  const [error, report] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const editing = useRef(false)
  const errorId = useId()
  const numeric = typeof value === 'number'
  useLayoutEffect(() => {
    if (active) {
      input.current?.focus()
      input.current?.select()
    } else if (editing.current) {
      button.current?.focus()
    }
    editing.current = active
  }, [active])

  function save() {
    const next = numeric ? Number(draft) : draft
    const warning = numeric && (!draft.trim() || !Number.isFinite(next)) ? t('请输入有效数字') : validate(draft)
    if (warning) {
      report(warning)
      input.current?.focus()
    } else finish(next)
  }

  if (!active)
    return (
      <>
        {selectable && <span>{display}</span>}
        <button
          ref={button}
          type="button"
          className="yuani-edit-value"
          aria-label={t('编辑{label}', { label })}
          disabled={disabled}
          onClick={() => {
            write(String(value))
            report('')
            start()
          }}
        >
          {!selectable && <span>{display}</span>}
          <Pencil aria-hidden size={13} />
        </button>
      </>
    )
  return (
    <div
      className="yuani-edit-field"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing || e.defaultPrevented) return
        if (e.key === 'Escape') {
          e.stopPropagation()
          e.preventDefault()
          finish()
        } else if (e.key === 'Enter' && e.target === input.current) {
          e.stopPropagation()
          e.preventDefault()
          save()
        }
      }}
    >
      <Input
        ref={input}
        aria-label={label}
        inputMode={numeric ? 'decimal' : 'text'}
        value={draft}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        onChange={(e) => {
          write(e.currentTarget.value)
          report('')
        }}
      />
      <div className="yuani-edit-actions">
        <Button aria-label={t('保存')} title={t('保存')} onClick={save}>
          <Check size={15} aria-hidden />
        </Button>
        <Button variant="secondary" aria-label={t('取消')} title={t('取消')} onClick={() => finish()}>
          <X size={15} aria-hidden />
        </Button>
      </div>
      {error && (
        <span id={errorId} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

function canEdit<T>(column: EditableTableColumn<T>, row: T) {
  return typeof column.editable === 'function' ? column.editable(row) : column.editable
}

export function EditableTable<T>({
  rows,
  columns,
  rowKey,
  rowLabel,
  onChange,
  onEditingChange,
  pasteable = false,
  cellSelection = pasteable,
  disabled,
  className,
  ...props
}: EditableTableProps<T>) {
  const { t } = useYuaniLocale()
  const [edit, setEdit] = useState<Edit>()
  const editing = !!edit
  const wasEditing = useRef(false)
  useLayoutEffect(() => {
    if (wasEditing.current === editing) return
    wasEditing.current = editing
    onEditingChange?.(editing)
  }, [editing, onEditingChange])
  // A removed row or external replacement of this value invalidates the draft.
  if (edit) {
    const row = rows.find((r) => rowKey(r) === edit.id)
    const column = columns.find((c) => c.key === edit.key)
    if (
      disabled ||
      row == null ||
      !column ||
      !canEdit(column, row) ||
      !Object.is(row[column.key as keyof T], edit.original)
    )
      setEdit(undefined)
  }

  const cells: TableColumn<T>[] = columns.map((column) => ({
    ...column,
    render(row) {
      const value = row[column.key as keyof T]
      const display = column.render ? column.render(row) : String(value ?? '')
      if (!canEdit(column, row) || (typeof value !== 'string' && typeof value !== 'number')) return display
      const id = rowKey(row)
      const title = typeof column.title === 'string' ? column.title : column.key
      return (
        <Cell
          selectable={cellSelection || pasteable}
          label={t('{row}的{title}', { row: rowLabel?.(row) ?? String(id), title })}
          display={display}
          value={value}
          active={edit?.id === id && edit.key === column.key}
          disabled={!!disabled || !!edit}
          validate={(text) => column.validate?.(text, row)}
          start={() => setEdit({ id, key: column.key, original: value })}
          finish={(next) => {
            setEdit(undefined)
            if (next === undefined || Object.is(next, value)) return
            onChange(rows.map((r) => (rowKey(r) === id ? { ...r, [column.key]: next } : r)))
          }}
        />
      )
    },
  }))
  return (
    <RegularTable
      {...props}
      cellSelection={cellSelection || pasteable}
      onCellsPaste={
        pasteable && !disabled && !editing
          ? (range, text) => {
              const result = pasteTableCells(rows, columns, rowKey, range, text)
              if (result.rows) onChange(result.rows)
              return result
            }
          : undefined
      }
      className={['yuani-editable-table', className].filter(Boolean).join(' ')}
      rows={rows}
      rowKey={rowKey}
      columns={cells}
    />
  )
}
