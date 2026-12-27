import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { datasetLimits, numberOf, parseDataset, type Dataset } from './tabular.ts'

const sheetNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const docNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const packageNS = 'http://schemas.openxmlformats.org/package/2006/relationships'
const escapeXml = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
function letter(n: number) {
  return (
    (n >= 26 ? String.fromCharCode(64 + Math.floor(n / 26)) : '') + String.fromCharCode(65 + (n % 26))
  )
}
function worksheet(data: Dataset) {
  const numeric = new Set(data.numericColumns)
  const rows = [data.columns, ...data.rows].map((row, i) => {
    return (
      '<row r="' +
      (i + 1) +
      '">' +
      row
        .map((text, j) => {
          const address = letter(j) + (i + 1)
          const value =
            i > 0 &&
            numeric.has(data.columns[j]) &&
            /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(text) &&
            text.replace(/\D/g, '').length <= 15
              ? numberOf(text)
              : null
          return value === null
            ? '<c r="' +
                address +
                '" t="inlineStr"><is><t xml:space="preserve">' +
                escapeXml(text) +
                '</t></is></c>'
            : '<c r="' + address + '"><v>' + value + '</v></c>'
        })
        .join('') +
      '</row>'
    )
  })
  return (
    '<worksheet xmlns="' +
    sheetNS +
    '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="' +
    data.columns.length +
    '" width="19" customWidth="1"/></cols><sheetData>' +
    rows.join('') +
    '</sheetData></worksheet>'
  )
}
export function writeWorkbook(sheets: { name: string; data: Dataset }[]) {
  const files: Record<string, Uint8Array> = {}
  const add = (key: string, xml: string) => {
    files[key] = strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + xml)
  }
  let book = '',
    rels = '',
    types = ''
  for (const [index, sheet] of sheets.entries()) {
    const n = index + 1
    const path = 'worksheets/sheet' + n + '.xml'
    add('xl/' + path, worksheet(sheet.data))
    book += '<sheet name="' + escapeXml(sheet.name) + '" sheetId="' + n + '" r:id="rId' + n + '"/>'
    rels += '<Relationship Id="rId' + n + '" Type="' + docNS + '/worksheet" Target="' + path + '"/>'
    types +=
      '<Override PartName="/xl/' +
      path +
      '" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
  }
  add(
    '_rels/.rels',
    '<Relationships xmlns="' +
      packageNS +
      '"><Relationship Id="rId1" Type="' +
      docNS +
      '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  )
  add(
    'xl/workbook.xml',
    '<workbook xmlns="' + sheetNS + '" xmlns:r="' + docNS + '"><sheets>' + book + '</sheets></workbook>',
  )
  add(
    'xl/_rels/workbook.xml.rels',
    '<Relationships xmlns="' + packageNS + '">' + rels + '</Relationships>',
  )
  add(
    '[Content_Types].xml',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      types +
      '</Types>',
  )
  return zipSync(files, { level: 3 })
}

function checkArchivePath(path: string) {
  if (
    !path ||
    path.length > 512 ||
    path.startsWith('/') ||
    /[\\:\u0000-\u001f]|(?:^|\/)\.{1,2}(?:\/|$)|%(?:2e|2f|5c|25)/i.test(path)
  )
    throw Error('工作簿包含无效的文件路径。')
}

export function unpackWorkbook(bytes: Uint8Array) {
  if (bytes.length > datasetLimits.bytes) throw Error('工作簿超过 5 MiB。')
  let size = 0,
    count = 0
  const names = new Set<string>()
  const files = unzipSync(bytes, {
    filter: (entry) => {
      if (++count > 1500) throw Error('工作簿包含过多文件。')
      const path = entry.name
      checkArchivePath(path)
      if (/vbaProject|externalLinks|embeddings|activeX/i.test(path))
        throw Error('不支持宏、外部链接或嵌入对象，请另存为纯数据工作簿。')
      if (
        !Number.isSafeInteger(entry.originalSize) ||
        entry.originalSize < 0 ||
        entry.size > bytes.length ||
        (entry.compression === 0 && entry.originalSize !== entry.size)
      )
        throw Error('无效的工作簿压缩信息。')
      if (
        !/^xl\/(?:workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|styles\.xml|worksheets\/[^/]+\.xml)$/.test(
          path,
        )
      )
        return false
      if (names.has(path)) throw Error('工作簿中存在重复的文件。')
      names.add(path)
      size += entry.originalSize
      if (size > 32 * 1024 * 1024 || entry.originalSize > 20 * 1024 * 1024)
        throw Error('工作簿解压后过大，请减少工作表或行数。')
      return true
    },
  })
  if (!files['xl/workbook.xml'] || !files['xl/_rels/workbook.xml.rels'])
    throw Error('请使用标准 XLSX 工作簿。')
  return files
}

function xml(bytes: Uint8Array) {
  const text = strFromU8(bytes)
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) throw Error('工作簿含不支持的 XML 声明。')
  let elements = 0,
    rows = 0,
    cells = 0
  // Scan before constructing a DOM. Avoid creating a huge match array or expanding empty XML elements.
  const starts = /<(?![!?/])(?:[\w.-]+:)?([\w.-]+)/g
  let tag: RegExpExecArray | null
  while ((tag = starts.exec(text))) {
    if (++elements > 1600000) throw Error('工作簿结构过于复杂，请拆分文件。')
    if (tag[1] === 'row' && ++rows > datasetLimits.rows + 1) throw Error('工作表最多支持 50,000 行。')
    if (tag[1] === 'c' && ++cells > datasetLimits.cells + datasetLimits.columns)
      throw Error('单个工作表最多 50 万个单元格。')
  }
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length) throw Error('工作簿的表格结构无效。')
  return doc
}
function nodes(doc: Document | Element, name: string) {
  return Array.from(doc.getElementsByTagNameNS('*', name))
}
function plainText(node: Element) {
  return nodes(node, 't')
    .map((t) => t.textContent ?? '')
    .join('')
}
function dateText(value: string, date1904: boolean) {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0 || n > 2958465) return value
  const day = new Date(
    Math.round((n - (date1904 ? 24107 : n < 60 ? 25568 : 25569)) * 86400000),
  ).toISOString()
  return Number.isInteger(n) ? day.slice(0, 10) : day.slice(0, 19).replace('T', ' ')
}
function readSheet(bytes: Uint8Array, strings: string[], dates: boolean[], date1904: boolean) {
  const rows: string[][] = []
  let cells = 0,
    expanded = 0
  for (const row of nodes(xml(bytes), 'row')) {
    const values: string[] = []
    for (const cell of nodes(row, 'c')) {
      const ref = cell.getAttribute('r')
      const address = ref?.match(/^([A-Z]{1,3})[1-9]\d*$/)
      if (ref && !address) throw Error('工作表存在无效单元格地址。')
      const index = address
        ? [...address[1]].reduce((v, char) => 26 * v + char.charCodeAt(0) - 64, 0) - 1
        : values.length
      if (index >= datasetLimits.columns || ++cells > datasetLimits.cells + datasetLimits.columns)
        throw Error('每个工作表最多 80 列、50 万个单元格。')
      if (Object.hasOwn(values, index)) throw Error('工作表含有重复单元格。')
      const type = cell.getAttribute('t')
      const raw = nodes(cell, 'v')[0]?.textContent ?? ''
      // Formulas are never evaluated; only accept a previously cached value.
      if (!raw && nodes(cell, 'f').length) throw Error('存在未缓存结果的公式，请先将公式转换为值。')
      if (type === 'e') throw Error('工作表存在错误值，请修复后导入。')
      if (type === 's' && (!/^\d+$/.test(raw) || !Object.hasOwn(strings, Number(raw))))
        throw Error('工作表引用的共享文本不存在。')
      const value =
        type === 'inlineStr'
          ? plainText(cell)
          : type === 's'
            ? (strings[Number(raw)] ?? '')
            : type === 'b'
              ? raw === '1'
                ? 'true'
                : 'false'
              : raw && dates[Number(cell.getAttribute('s') ?? 0)]
                ? dateText(raw, date1904)
                : raw
      if (value.length > datasetLimits.field) throw Error('工作簿存在过长的单元格。')
      // One shared string can occur thousands of times. Cap its expanded size
      // before materializing CSV text for the normal dataset parser.
      expanded += value.length + 3
      if (expanded > datasetLimits.bytes) throw Error('工作表展开后超过 5 MiB，请减少行数。')
      values[index] = value
    }
    if (!values.some((v) => v.trim())) continue
    if (
      rows.length &&
      values.length > rows[0].length &&
      values.slice(rows[0].length).some((v) => v.trim())
    )
      throw Error('工作表中有数据列缺少表头。')
    if (rows.length > datasetLimits.rows) throw Error('工作表最多支持 50,000 行。')
    rows.push(Array.from({ length: rows[0]?.length ?? values.length }, (_, j) => values[j] ?? ''))
    if ((rows.length - 1) * rows[0].length > datasetLimits.cells)
      throw Error('工作表最多包含 50 万个单元格。')
  }
  // Reuse the same schema, size checks and numeric inference as CSV imports.
  return parseDataset(
    rows.map((row) => row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(',')).join('\n'),
  )
}

export function openWorkbook(bytes: Uint8Array) {
  const files = unpackWorkbook(bytes)
  const doc = xml(files['xl/workbook.xml'])
  const rels = nodes(xml(files['xl/_rels/workbook.xml.rels']), 'Relationship')
  const paths = new Map<string, string>()
  for (const r of rels) {
    if (r.getAttribute('TargetMode') === 'External') throw Error('不支持外部链接工作簿。')
    const target = (r.getAttribute('Target') ?? '').replace(/^\/xl\//, '')
    checkArchivePath(target)
    if (/^worksheets\/[^/]+\.xml$/.test(target)) paths.set(r.getAttribute('Id') ?? '', 'xl/' + target)
  }
  const strings = files['xl/sharedStrings.xml']
    ? nodes(xml(files['xl/sharedStrings.xml']), 'si').map(plainText)
    : []
  const styles = files['xl/styles.xml'] ? xml(files['xl/styles.xml']) : undefined
  const custom = new Set(
    styles
      ? nodes(styles, 'numFmt')
          .filter((s) => /[yd]/i.test((s.getAttribute('formatCode') ?? '').replace(/"[^"]*"/g, '')))
          .map((s) => s.getAttribute('numFmtId'))
      : [],
  )
  const xfs = styles && nodes(styles, 'cellXfs')[0]
  const dates = xfs
    ? nodes(xfs, 'xf').map((n) => {
        const code = n.getAttribute('numFmtId')
        return (
          custom.has(code) ||
          [
            14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 34, 35, 36, 50, 51, 52, 53, 54, 55, 56, 57, 58,
          ].includes(Number(code))
        )
      })
    : []
  const date1904 = /^(1|true)$/.test(nodes(doc, 'workbookPr')[0]?.getAttribute('date1904') ?? '')
  const sheets = nodes(doc, 'sheet').flatMap((sheet) => {
    if (/hidden/i.test(sheet.getAttribute('state') ?? '')) return []
    const path = paths.get(sheet.getAttribute('r:id') ?? sheet.getAttributeNS(docNS, 'id') ?? '')
    if (!path || !files[path]) return []
    return [
      {
        name: sheet.getAttribute('name') ?? path,
        read: () => readSheet(files[path], strings, dates, date1904),
      },
    ]
  })
  if (!sheets.length) throw Error('没有可读取的工作表。')
  return sheets
}
