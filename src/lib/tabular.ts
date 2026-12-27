/** A flat local dataset. Names, leading zeros and original numeric formatting are preserved. */
export type Dataset = {
  columns: string[]
  rows: string[][]
  numericColumns: string[]
}

export type DataViewConfig = {
  dimension: string
  metric: string | null
  aggregate: 'sum' | 'average' | 'count' | 'min' | 'max'
  chart: 'bar' | 'horizontal' | 'line'
  order: 'source' | 'desc' | 'asc'
}

export const datasetLimits = {
  bytes: 5 * 1024 * 1024,
  rows: 50000,
  columns: 80,
  cells: 500000,
  field: 16384,
} as const

const aggregates = { sum: '合计', average: '平均值', count: '记录数', min: '最小值', max: '最大值' }

function checkSize(width: number, count: number) {
  if (width > datasetLimits.columns) throw Error('数据最多支持 80 列。')
  if (count > datasetLimits.rows) throw Error('数据最多支持 50,000 行。')
  if (width * count > datasetLimits.cells) throw Error('数据最多支持 50 万个单元格。请减少行或列后重试。')
}

function checkedNames(headers: string[]) {
  checkSize(headers.length, 0)
  const seen = new Set<string>()
  return headers.map((raw, index) => {
    const name = raw.trim()
    if (!name) throw Error('第 ' + (index + 1) + ' 列缺少名称。')
    if (name.length > 120 || /[\u0000-\u001f]/.test(name))
      throw Error('第 ' + (index + 1) + ' 列名称需为单行，最长 120 个字符。')
    const key = name.normalize('NFKC').toLowerCase()
    if (seen.has(key)) throw Error('列名「' + name + '」重复，请使用不同的名称。')
    seen.add(key)
    return name
  })
}

function checkCell(value: string, row: number) {
  if (value.length > datasetLimits.field) throw Error('第 ' + row + ' 行含有超过 16,384 字符的单元格。')
  if (value.includes('\0')) throw Error('第 ' + row + ' 行含有无法读取的字符。请使用 UTF-8 文本。')
  return value
}

function parseRecords(source: string) {
  let records: unknown
  try {
    records = JSON.parse(source)
  } catch {
    throw Error('JSON 格式有误。请提供由行对象组成的数组。')
  }
  if (!Array.isArray(records)) throw Error('JSON 顶层需要是行对象数组。')
  const keys = new Set<string>()
  checkSize(0, records.length)
  for (const [i, record] of records.entries()) {
    if (!record || typeof record !== 'object' || Array.isArray(record))
      throw Error('第 ' + (i + 1) + ' 项需要是行对象。')
    for (const key of Object.keys(record)) {
      keys.add(key)
      checkSize(keys.size, records.length)
    }
  }
  const names = Array.from(keys)
  const columns = checkedNames(names)
  const rows = records.map((obj, i) =>
    names.map((name, j) => {
      const value = Object.hasOwn(obj, name) ? obj[name] : null
      if (value == null) return ''
      if (typeof value === 'object')
        throw Error('第 ' + (i + 1) + ' 项的「' + columns[j] + '」包含嵌套数据，请先展开。')
      if (
        typeof value === 'number' &&
        (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))
      )
        throw Error('第 ' + (i + 1) + ' 项的「' + columns[j] + '」超出安全数字范围，请改为字符串。')
      return checkCell(String(value), i + 1)
    }),
  )
  return { columns, rows }
}

// Inspect only the first logical record. Punctuation inside a quoted title is not a delimiter.
function delimiterOf(text: string) {
  let quoted = false
  let tabs = 0,
    commas = 0,
    semis = 0
  for (const char of text) {
    if (char === '"') quoted = !quoted
    if (quoted) continue
    if (char === '\n' || char === '\r') break
    if (char === '\t') tabs++
    if (char === ',') commas++
    if (char === ';') semis++
  }
  return tabs > 0 ? '\t' : semis > commas ? ';' : ','
}

function parseDelimited(text: string) {
  const delimiter = delimiterOf(text)
  let columns: string[] = []
  const rows: string[][] = []
  let row: string[] = []
  let cell = '',
    quoted = false,
    closed = false
  let line = 1,
    start = 1
  function finishCell() {
    row.push(checkCell(cell, start))
    checkSize(row.length, 0)
    cell = ''
    closed = false
  }
  function finishRecord() {
    if (!row.length && !cell.trim() && !closed) {
      cell = ''
      return
    }
    finishCell()
    if (!columns.length) columns = checkedNames(row)
    else {
      if (row.length !== columns.length)
        throw Error(
          '第 ' +
            start +
            ' 行有 ' +
            row.length +
            ' 列，表头有 ' +
            columns.length +
            ' 列。请检查分隔符和引号。',
        )
      rows.push(row)
      checkSize(columns.length, rows.length)
    }
    row = []
  }

  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    const newline = c === '\n' || c === '\r'
    const crlf = c === '\r' && text[i + 1] === '\n'
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i++
        } else {
          quoted = false
          closed = true
        }
      } else {
        cell += c
        if (crlf) {
          cell += '\n'
          i++
        }
        if (newline) line++
      }
    } else if (newline) {
      finishRecord()
      if (crlf) i++
      start = ++line
    } else if (c === delimiter) finishCell()
    else if (closed) {
      if (!/\s/.test(c)) throw Error('第 ' + line + ' 行的引号后需要分隔符或换行。')
    } else if (c === '"') {
      if (cell.trim()) throw Error('第 ' + line + ' 行含有未转义的引号。')
      quoted = true
      cell = ''
    } else cell += c
    if (cell.length > datasetLimits.field) checkCell(cell, start)
  }
  if (quoted) throw Error('第 ' + start + ' 行的引号没有闭合。')
  finishRecord()
  return { columns, rows }
}

export function numberOf(value: string) {
  const raw = value.trim()
  if (!raw || !/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw)) return null
  const n = Number(raw.replaceAll(',', ''))
  return Number.isFinite(n) && (!Number.isInteger(n) || Number.isSafeInteger(n)) ? n : null
}

export function parseDataset(raw: string): Dataset {
  if (typeof raw !== 'string' || !raw.trim()) throw Error('内容为空，请提供带表头的表格或 JSON 行数组。')
  if (raw.length > datasetLimits.bytes || new TextEncoder().encode(raw).length > datasetLimits.bytes)
    throw Error('单个文件最多支持 5 MiB。')
  if (/[\u0000\ufffd]/.test(raw)) throw Error('文件包含无法读取的字符。请转换为 UTF-8 编码。')
  const source = raw.replace(/^\ufeff/, '').replace(/^(?:[ \t]*(?:\r\n?|\n))+/, '')
  const { columns, rows } = /^[ \t]*[\[{]/.test(source) ? parseRecords(source) : parseDelimited(source)
  if (!columns.length || !rows.length || !rows.some((row) => row.some((v) => v.trim())))
    throw Error('没有可分析的数据，请在表头下至少添加一条有效记录。')
  const numericColumns = columns.filter((_, i) => {
    let hasValue = false
    for (const row of rows) {
      const raw = row[i].trim()
      if (!raw) continue
      // Keep zero-padded IDs such as 001 as text.
      if (/^[+-]?0\d/.test(raw) || numberOf(raw) === null) return false
      hasValue = true
    }
    return hasValue
  })
  return { columns, rows, numericColumns }
}

const identifier =
  /(?:编号|序号|编码|手机|电话|邮编|日期|年份|月份|学号|工号|^年$|^月$|(?:^|[ _-])(?:id|year|month|code|zip|phone)$)/i
export function inferDataView(data: Dataset): DataViewConfig {
  const { columns, numericColumns } = data
  const candidate = numericColumns.find((c) => !identifier.test(c))
  const dimension =
    columns.find(
      (c, i) => !numericColumns.includes(c) && !identifier.test(c) && data.rows.some((row) => row[i].trim()),
    ) ??
    columns.find((c) => c !== candidate) ??
    columns[0]
  const metric = candidate === dimension ? null : (candidate ?? null)
  return { dimension, metric, aggregate: metric ? 'sum' : 'count', chart: 'bar', order: 'source' }
}

export function parseDataView(data: Dataset, input: unknown): DataViewConfig {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('需要提供视图配置对象。')
  const keys = ['dimension', 'metric', 'aggregate', 'chart', 'order']
  if (keys.some((k) => !Object.hasOwn(input, k)) || Object.keys(input).some((k) => !keys.includes(k)))
    throw Error('视图配置字段不完整或含有未知字段。')
  const { dimension, metric, aggregate, chart, order } = input as DataViewConfig
  if (!data.columns.includes(dimension)) throw Error('分组字段与数据列不匹配。')
  if (typeof aggregate !== 'string' || !Object.hasOwn(aggregates, aggregate))
    throw Error('无法识别统计方式。')
  if (metric === null ? aggregate !== 'count' : !data.numericColumns.includes(metric))
    throw Error('指标需要是有效的数值列。没有数值列时请选择记录数。')
  if (!['bar', 'horizontal', 'line'].includes(chart) || !['source', 'asc', 'desc'].includes(order))
    throw Error('图表类型或分组顺序不在支持范围内。')
  return { dimension, metric, aggregate, chart, order }
}

export function dataInstruction(data: Dataset, view: DataViewConfig, text: string) {
  let command = text.trim().toLowerCase()
  if (!command) throw Error('请输入字段名或图表指令。')
  const next = { ...view }
  // An explicitly requested dimension must exist. Never silently substitute a different field.
  const requested = command.match(/按(?:照)?\s*([^，,。；;]+?)\s*分组/)?.[1].trim()
  const byName = requested && data.columns.find((c) => c.toLowerCase() === requested)
  if (requested && !byName) throw Error('没有找到分组字段「' + requested + '」，请检查表头。')
  const named = data.columns
    .slice()
    .sort((a, b) => b.length - a.length)
    .filter((name) => {
      const term = name.toLowerCase()
      if (!command.includes(term)) return false
      command = command.replaceAll(term, ' ')
      return true
    })
  const by = byName || named.find((c) => text.toLowerCase().includes(c.toLowerCase() + '分组'))
  const category = by ?? named.find((c) => !data.numericColumns.includes(c))
  const number = named.find((c) => c !== category && data.numericColumns.includes(c))
  const aggregate = /均值|平均/.test(command)
    ? 'average'
    : /最大|最高/.test(command)
      ? 'max'
      : /最小|最低/.test(command)
        ? 'min'
        : /计数|记录数|条数|行数|次数/.test(command)
          ? 'count'
          : /总量|合计|总和|求和|总计/.test(command)
            ? 'sum'
            : null
  const chart = /折线|趋势/.test(command)
    ? 'line'
    : /横向|横条|条形/.test(command)
      ? 'horizontal'
      : /竖向|柱状|柱形/.test(command)
        ? 'bar'
        : null
  const order = /降序|从高到低|从大到小/.test(command)
    ? 'desc'
    : /升序|从低到高|从小到大/.test(command)
      ? 'asc'
      : /原始顺序|原序/.test(command)
        ? 'source'
        : null
  if (!chart && !order && !aggregate && !category && !number)
    throw Error('未识别指令。请使用表头中的字段名，或选择下方示例。')
  if (category) next.dimension = category
  if (number) next.metric = number
  if (number && next.aggregate === 'count') next.aggregate = 'sum'
  if (aggregate) next.aggregate = aggregate
  if (next.aggregate !== 'count' && !next.metric)
    next.metric = inferDataView(data).metric ?? data.numericColumns[0] ?? null
  if (chart) next.chart = chart
  if (order) next.order = order
  return parseDataView(data, next)
}

type Group = { key: string; value: number | null; rows: number; valid: number }
type Accumulator = { total: number; error: number; min: number; max: number; rows: number; valid: number }
function emptyGroup(): Accumulator {
  return { total: 0, error: 0, min: Infinity, max: -Infinity, rows: 0, valid: 0 }
}
function add(group: Accumulator, value: number | null) {
  group.rows++
  if (value === null) return
  group.valid++
  const total = group.total + value
  // Keep small contributions in mixed-magnitude columns.
  group.error +=
    Math.abs(group.total) >= Math.abs(value) ? group.total - total + value : value - total + group.total
  group.total = total
  group.min = Math.min(group.min, value)
  group.max = Math.max(group.max, value)
}
function summary(group: Accumulator, key: string, aggregate: DataViewConfig['aggregate']): Group {
  const { rows, valid, total, error, min, max } = group
  const value =
    aggregate === 'count'
      ? rows
      : !valid
        ? null
        : aggregate === 'min'
          ? min
          : aggregate === 'max'
            ? max
            : aggregate === 'average'
              ? (total + error) / valid
              : total + error
  return { key, value, rows, valid }
}

export function analyzeDataset(data: Dataset, view: DataViewConfig, search: string) {
  const dimension = data.columns.indexOf(view.dimension)
  const metric = view.metric === null ? -1 : data.columns.indexOf(view.metric)
  const groups = new Map<string, Accumulator>()
  const total = emptyGroup()
  const query = search.trim().toLowerCase()
  const rows = query
    ? data.rows.filter((row) => row.some((cell) => cell.toLowerCase().includes(query)))
    : data.rows
  for (const row of rows) {
    const key = row[dimension].trim()
    const value = view.aggregate === 'count' ? 1 : numberOf(row[metric])
    const group = groups.get(key) ?? emptyGroup()
    add(group, value)
    groups.set(key, group)
    add(total, value)
  }
  const result = Array.from(groups, ([key, group]) => summary(group, key, view.aggregate))
  if (view.order !== 'source') {
    const sign = view.order === 'asc' ? 1 : -1
    result.sort((a, b) =>
      a.value === null ? (b.value === null ? 0 : 1) : b.value === null ? -1 : (a.value - b.value) * sign,
    )
  }
  return { groups: result, total: summary(total, '', view.aggregate), rows }
}

// Escape separators and embedded quotes, and force spreadsheet commands to plain text.
function csvField(value: string) {
  const trimmed = value.normalize('NFKC').replace(/^[\s\p{Cf}\p{Cc}]+/u, '')
  const unsafe = /^[=+\-@]/.test(trimmed) && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value)
  return '"' + (unsafe ? "'" : '') + value.replaceAll('"', '""') + '"'
}

export function datasetCsv(columns: readonly string[], rows: readonly string[][]) {
  return '\ufeff' + [columns, ...rows].map((row) => row.map(csvField).join(',')).join('\r\n') + '\r\n'
}
