import { datasetLimits, numberOf, parseDataset, type Dataset } from './tabular.ts'
import { openWorkbook, writeWorkbook } from './transferWorkbook.ts'

export type TransferFormat = 'csv' | 'tsv' | 'json' | 'xlsx'
export type TransferRange = 'all' | 'filtered' | 'selected'
export type TransferSheet = { name: string; read: () => Dataset }
export function textSheet(raw: string, name = '粘贴内容'): TransferSheet {
  const data = parseDataset(raw)
  return { name, read: () => data }
}
export async function readTransferFile(file: File): Promise<TransferSheet[]> {
  if (file.size > datasetLimits.bytes) throw Error('文件不能超过 5 MiB。')
  if (/\.xlsx$/i.test(file.name)) {
    try {
      return openWorkbook(new Uint8Array(await file.arrayBuffer()))
    } catch (error) {
      if (error instanceof Error && /[\u4e00-\u9fff]/.test(error.message)) throw error
      throw Error('无法读取 XLSX 文件，请检查文件是否加密、损坏或格式不正确。')
    }
  }
  return [textSheet(await file.text(), file.name)]
}

export function mergeRows(base: Dataset | undefined, batch: Dataset): Dataset {
  if (!batch.rows.length || !batch.columns.length) throw Error('没有可导入的数据。')
  const columns = base?.columns ?? batch.columns
  const map = columns.map((name) => batch.columns.indexOf(name))
  if (map.includes(-1) || columns.length !== batch.columns.length)
    throw Error('字段结构已改变，请重新匹配。')
  const count = (base?.rows.length ?? 0) + batch.rows.length
  if (
    count > datasetLimits.rows ||
    columns.length > datasetLimits.columns ||
    count * columns.length > datasetLimits.cells
  )
    throw Error('导入后将超出行列或单元格限制。')
  const rows = [...(base?.rows ?? []), ...batch.rows.map((row) => map.map((i) => row[i]))]
  if (
    rows.some((row) =>
      row.some(
        (cell) => typeof cell !== 'string' || cell.length > datasetLimits.field || cell.includes('\0'),
      ),
    )
  )
    throw Error('数据包含无效字段或过长内容。')
  const numericColumns = columns.filter((column, i) => {
    let hasNumber = false
    for (const row of rows) {
      const value = row[i].trim()
      if (!value) continue
      if (numberOf(value) === null || /^[+-]?0\d/.test(value)) return false
      hasNumber = true
    }
    return hasNumber || !!base?.numericColumns.includes(column)
  })
  return { columns: [...columns], rows, numericColumns }
}

export function selectRows(data: Dataset, ids?: readonly number[]) {
  return ids === undefined
    ? data.rows
    : Array.from(new Set(ids)).flatMap((id) =>
        Number.isInteger(id) && data.rows[id] ? [data.rows[id]] : [],
      )
}

export function projectColumns(data: Dataset, columns: readonly string[], rows: string[][]): Dataset {
  const keys = [...new Set(columns)].filter((name) => data.columns.includes(name))
  const indexes = keys.map((name) => data.columns.indexOf(name))
  return {
    columns: keys,
    rows: rows.map((row) => indexes.map((index) => row[index])),
    numericColumns: keys.filter((name) => data.numericColumns.includes(name)),
  }
}

function quote(value: string) {
  const head = value.normalize('NFKC').replace(/^[\s\p{Cf}\p{Cc}]+/u, '')
  const prefix =
    /^[=+\-@]/.test(head) && !/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) ? "'" : ''
  return '"' + prefix + value.replaceAll('"', '""') + '"'
}
const types = {
  csv: 'text/csv;charset=utf-8',
  tsv: 'text/tab-separated-values;charset=utf-8',
  json: 'application/json;charset=utf-8',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}
export async function buildExport(
  data: Dataset,
  format: TransferFormat,
  update: (percent: number) => void,
  signal: AbortSignal,
) {
  if (!data.columns.length || !data.rows.length) throw Error('请选择至少一列和一行。')
  const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
  const parts: string[] = []
  const delimiter = format === 'tsv' ? '\t' : ','
  const json = format === 'json'
  update(0)
  await pause()
  signal.throwIfAborted()
  if (format === 'xlsx') {
    update(20)
    const result = writeWorkbook([{ name: '数据', data }])
    update(95)
    await pause()
    signal.throwIfAborted()
    return new Blob([new Uint8Array(result)], { type: types.xlsx })
  }
  parts.push(json ? '[' : '\ufeff' + data.columns.map(quote).join(delimiter) + '\r\n')
  for (const [index, row] of data.rows.entries()) {
    parts.push(
      json
        ? (index ? ',' : '') +
            JSON.stringify(Object.fromEntries(data.columns.map((field, i) => [field, row[i]])))
        : row.map(quote).join(delimiter) + '\r\n',
    )
    if ((index + 1) % 1000 === 0) {
      update(Math.round((95 * (index + 1)) / data.rows.length))
      await pause()
      signal.throwIfAborted()
    }
  }
  if (json) parts.push(']')
  return new Blob(parts, { type: types[format] })
}

export function downloadTransfer(blob: Blob, base: string, format: TransferFormat) {
  const a = document.createElement('a')
  const url = URL.createObjectURL(blob)
  a.href = url
  a.download =
    (base
      .trim()
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
      .replace(/\.(csv|tsv|json|xlsx)$/i, '')
      .slice(0, 100) || '数据') +
    '.' +
    format
  try {
    a.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 15000)
  }
  return a.download
}
