import { useState, type Key } from 'react'
import type { TableRowSelection } from './RegularTable.tsx'

export function useTableSelection<T>(
  config: boolean | TableRowSelection<T> | undefined,
  rows: readonly T[],
  visible: readonly T[],
  rowKey: (row: T) => Key,
) {
  const options = typeof config === 'object' ? config : undefined
  const [local, setLocal] = useState<readonly Key[]>(options?.defaultSelectedKeys ?? [])
  const enabled = (row: T) => !options?.disabled?.(row)
  const keys = new Set(options?.selectedKeys ?? local)
  const selected = config ? rows.filter((row) => keys.has(rowKey(row)) && enabled(row)) : []
  const available = config ? visible.filter(enabled).map(rowKey) : []
  const active = available.filter((key) => keys.has(key)).length
  const all = available.length > 0 && available.length === active

  function change(next: Set<Key>) {
    const result = [...next]
    if (options?.selectedKeys === undefined) setLocal(result)
    options?.onChange?.(
      result,
      rows.filter((row) => next.has(rowKey(row)) && enabled(row)),
    )
  }
  function toggle(targets: Key[], checked: boolean) {
    const next = new Set(keys)
    for (const key of targets) {
      if (checked) next.add(key)
      else next.delete(key)
    }
    change(next)
  }
  const clear = () => change(new Set())
  return {
    keys,
    selected,
    all,
    partial: !all && active > 0,
    empty: !available.length,
    clear,
    count: options?.selectedKeys ? keys.size : selected.length,
    enabled,
    actions: options?.actions,
    label: (row: T) => options?.label?.(row) ?? String(rowKey(row)),
    toggleAll: () => toggle(available, !all),
    toggle: (key: Key, checked: boolean) => toggle([key], checked),
  }
}
