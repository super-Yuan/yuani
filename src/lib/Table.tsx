import { RegularTable, type RegularTableProps } from './RegularTable.tsx'
import { TreeTable, type TreeTableProps } from './TreeTable.tsx'
import { VirtualTable, type VirtualTableProps } from './VirtualTable.tsx'
import { EditableTable, type EditableTableProps } from './EditableTable.tsx'

export type { SortOrder } from './TableModel.ts'
export type { TableCellRange } from './TableRange.ts'
export type { TableView, TableColumn, TableFilters, TableRowSelection } from './RegularTable.tsx'

export type TableProps<T> =
  | ({ mode?: 'regular' } & RegularTableProps<T>)
  | ({ mode: 'tree' } & TreeTableProps<T>)
  | ({ mode: 'virtual' } & VirtualTableProps<T>)
  | ({ mode: 'editable' } & EditableTableProps<T>)

export function Table<T>(options: TableProps<T>) {
  if (options.mode === 'tree') {
    const { mode, ...props } = options
    return <TreeTable {...props} />
  }
  if (options.mode === 'virtual') {
    const { mode, ...props } = options
    return <VirtualTable {...props} />
  }
  if (options.mode === 'editable') {
    const { mode, ...props } = options
    return <EditableTable {...props} />
  }
  const { mode, ...props } = options
  return <RegularTable {...props} />
}
