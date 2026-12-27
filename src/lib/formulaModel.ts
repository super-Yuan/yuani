import { datasetLimits, numberOf } from './tabular.ts'

export type FormulaValue = number | string | boolean
type Row = readonly string[]
type ReadValue = (row: Row) => FormulaValue

export const formulaLimits = { length: 2048, tokens: 256, depth: 32, arguments: 32 } as const

export const formulaFunctions = [
  { name: 'SUM', signature: 'SUM(数值, …)', description: '同行求和', min: 1, max: 32 },
  { name: 'AVG', signature: 'AVG(数值, …)', description: '算术平均', min: 1, max: 32 },
  { name: 'ROUND', signature: 'ROUND(数值, 位数)', description: '四舍五入，默认取整', min: 1, max: 2 },
  { name: 'IF', signature: 'IF(条件, 成立值, 否则值)', description: '按条件返回结果', min: 3, max: 3 },
  { name: 'MIN', signature: 'MIN(数值, …)', description: '取最小值', min: 1, max: 32 },
  { name: 'MAX', signature: 'MAX(数值, …)', description: '取最大值', min: 1, max: 32 },
  { name: 'ABS', signature: 'ABS(数值)', description: '取绝对值', min: 1, max: 1 },
  { name: 'AND', signature: 'AND(条件, …)', description: '满足全部条件', min: 1, max: 32 },
  { name: 'OR', signature: 'OR(条件, …)', description: '满足任一条件', min: 1, max: 32 },
  { name: 'NOT', signature: 'NOT(条件)', description: '反转条件', min: 1, max: 1 },
  { name: 'ISBLANK', signature: 'ISBLANK(字段)', description: '判断是否为空', min: 1, max: 1 },
  {
    name: 'IFERROR',
    signature: 'IFERROR(表达式, 备用值)',
    description: '计算异常时使用备用值',
    min: 2,
    max: 2,
  },
  { name: 'CONCAT', signature: 'CONCAT(文本, …)', description: '连接文本', min: 1, max: 32 },
  { name: 'TRIM', signature: 'TRIM(文本)', description: '移除首尾空白', min: 1, max: 1 },
  { name: 'LEN', signature: 'LEN(文本)', description: '统计字符数', min: 1, max: 1 },
] as const

export function formulaField(name: string) {
  return '[' + name.replaceAll(']', ']]') + ']'
}

function errorAt(message: string, position: number): never {
  throw Error('第 ' + (position + 1) + ' 个字符附近，' + message)
}

type Token = { kind: 'number' | 'field' | 'string' | 'word' | 'symbol' | 'end'; text: string; at: number }
const aliases = new Map([
  ['×', '*'],
  ['÷', '/'],
  ['−', '-'],
  ['≤', '<='],
  ['≥', '>='],
  ['≠', '!='],
  ['，', ','],
  ['（', '('],
  ['）', ')'],
])
function scan(input: string): Token[] {
  if (typeof input !== 'string' || input.length > formulaLimits.length) throw Error('公式最长 2,048 个字符。')
  const tokens: Token[] = []
  let i = 0
  while (i < input.length) {
    const at = i,
      c = input[i++]
    if (/\s/.test(c)) continue
    if (tokens.length >= formulaLimits.tokens) throw Error('公式过于复杂，请拆分计算。')
    if (c === '[' || c === '"' || c === "'" || c === '“') {
      const end = c === '[' ? ']' : c === '“' ? '”' : c
      let text = '',
        closed = false
      while (i < input.length) {
        const next = input[i++]
        if (next !== end) text += next
        else if (input[i] === end) {
          text += end
          i++
        } else {
          closed = true
          break
        }
      }
      if (!closed) errorAt('缺少结束符 ' + end, at)
      tokens.push({ kind: c === '[' ? 'field' : 'string', text, at })
      continue
    }
    if (/[0-9.]/.test(c)) {
      const number = input.slice(at).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/)?.[0]
      if (!number || numberOf(number) === null) errorAt('请输入有效且安全的数字', at)
      i = at + number.length
      tokens.push({ kind: 'number', text: number, at })
      continue
    }
    if (/[a-zA-Z]/.test(c)) {
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) i++
      tokens.push({ kind: 'word', text: input.slice(at, i).toUpperCase(), at })
      continue
    }
    let symbol = aliases.get(c) ?? c
    if (['==', '>=', '<=', '!=', '<>'].includes(symbol + input[i])) symbol += input[i++]
    else if (!'+-*/^%&=><(),'.includes(symbol)) errorAt('请使用运算符、[字段]、函数或带引号的文字', at)
    tokens.push({ kind: 'symbol', text: symbol, at })
  }
  tokens.push({ kind: 'end', text: '', at: input.length })
  return tokens
}

export function remapFormula(expression: string, mapName: (field: string) => string): string {
  let text = '',
    start = 0
  for (const token of scan(expression)) {
    if (token.kind !== 'field') continue
    text += expression.slice(start, token.at) + formulaField(mapName(token.text))
    start = token.at + formulaField(token.text).length
  }
  const mapped = text + expression.slice(start)
  if (mapped.length > formulaLimits.length) throw Error('替换字段后公式超过 2,048 个字符。')
  return mapped
}

function safe(n: number) {
  if (!Number.isFinite(n) || (Number.isInteger(n) && !Number.isSafeInteger(n)))
    throw Error('数值超出安全范围')
  return n
}
function num(value: FormulaValue) {
  if (typeof value === 'number') return value
  if (typeof value === 'string' && !value.trim()) throw Error('空值不能参与计算，请先使用 ISBLANK 判断')
  const n = typeof value === 'string' ? numberOf(value) : null
  if (n === null) throw Error('需要数值，请检查字段类型')
  return n
}
function test(value: FormulaValue) {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  throw Error('条件应为比较表达式或布尔值')
}
function textOf(value: FormulaValue) {
  return String(value)
}
function join(a: string, b: string) {
  if (a.length + b.length > datasetLimits.field) throw Error('文本超过单元格长度上限')
  return a + b
}

function shifted(n: number, power: number) {
  const [base, exponent = '0'] = String(n).split('e')
  return Number(base + 'e' + (Number(exponent) + power))
}
function round(n: number, precision: number) {
  if (!Number.isInteger(precision) || precision < 0 || precision > 12)
    throw Error('ROUND 位数需为 0 至 12 的整数')
  return safe(Math.sign(n) * shifted(Math.round(shifted(Math.abs(n), precision)), -precision))
}

function call(name: string, args: ReadValue[]): ReadValue {
  // Branches are evaluated only when reached. Syntax and references are checked for all branches.
  switch (name) {
    case 'IF':
      return (row) => (test(args[0](row)) ? args[1](row) : args[2](row))
    case 'IFERROR':
      return (row) => {
        try {
          return args[0](row)
        } catch {
          return args[1](row)
        }
      }
    case 'ISBLANK':
      return (row) => !textOf(args[0](row)).trim()
    case 'AND':
      return (row) => args.every((read) => test(read(row)))
    case 'OR':
      return (row) => args.some((read) => test(read(row)))
    case 'NOT':
      return (row) => !test(args[0](row))
    case 'ROUND':
      return (row) => round(num(args[0](row)), args[1] ? num(args[1](row)) : 0)
    case 'ABS':
      return (row) => Math.abs(num(args[0](row)))
    case 'MIN':
      return (row) => Math.min(...args.map((read) => num(read(row))))
    case 'MAX':
      return (row) => Math.max(...args.map((read) => num(read(row))))
    case 'SUM':
    case 'AVG':
      return (row) => {
        const total = args.reduce((n, read) => safe(n + num(read(row))), 0)
        return name === 'AVG' ? total / args.length : total
      }
    case 'CONCAT':
      return (row) => args.reduce((s, read) => join(s, textOf(read(row))), '')
    case 'TRIM':
      return (row) => textOf(args[0](row)).trim()
    case 'LEN':
      return (row) => Array.from(textOf(args[0](row))).length
    default:
      throw Error('未知函数')
  }
}

const priorities = new Map<string, number>([
  ['=', 1],
  ['==', 1],
  ['!=', 1],
  ['<>', 1],
  ['>', 1],
  ['>=', 1],
  ['<', 1],
  ['<=', 1],
  ['&', 2],
  ['+', 3],
  ['-', 3],
  ['*', 4],
  ['/', 4],
  ['%', 4],
  ['^', 6],
])
function binary(op: string, left: ReadValue, right: ReadValue): ReadValue {
  if (op === '&') return (row) => join(textOf(left(row)), textOf(right(row)))
  if (priorities.get(op) === 1)
    return (row) => {
      const a = left(row),
        b = right(row)
      if (['=', '==', '!=', '<>'].includes(op)) {
        const equal = typeof a === 'number' || typeof b === 'number' ? num(a) === num(b) : a === b
        return op === '!=' || op === '<>' ? !equal : equal
      }
      const x = num(a),
        y = num(b)
      switch (op) {
        case '<':
          return x < y
        case '<=':
          return x <= y
        case '>':
          return x > y
        default:
          return x >= y
      }
    }
  return (row) => {
    const a = num(left(row)),
      b = num(right(row))
    if ((op === '/' || op === '%') && b === 0) throw Error('除数不能为 0')
    switch (op) {
      case '+':
        return safe(a + b)
      case '-':
        return safe(a - b)
      case '*':
        return safe(a * b)
      case '/':
        return safe(a / b)
      case '%':
        return safe(a % b)
      case '^':
        return safe(a ** b)
      default:
        throw Error('未知运算符')
    }
  }
}

// Compile a bounded expression directly into row readers. Names are resolved only in the given columns.
export function compileFormula(expression: string, columns: readonly string[], resultField?: string) {
  const tokens = scan(expression)
  const fields = new Set<string>()
  const indexes = new Map(columns.map((name, i) => [name, i]))
  if (indexes.size !== columns.length) throw Error('字段名重复，无法定位公式引用')
  let index = 0
  const peek = () => tokens[index]
  function accept(symbol: string) {
    if (peek().kind !== 'symbol' || peek().text !== symbol) return false
    index++
    return true
  }
  function atom(depth: number): ReadValue {
    const token = peek()
    const { kind, text, at } = token
    if (accept('(')) {
      const inner = parse(1, depth + 1)
      if (!accept(')')) errorAt('缺少右括号', peek().at)
      return inner
    }
    if (accept('-') || accept('+')) {
      const read = parse(5, depth + 1)
      return (row) => num(read(row)) * (text === '-' ? -1 : 1)
    }
    index++
    if (kind === 'number') {
      const n = Number(text)
      return () => n
    }
    if (kind === 'string') return () => text
    if (kind === 'field') {
      const column = indexes.get(text)
      if (resultField && text === resultField) errorAt('不能引用当前结果列「' + text + '」', at)
      if (column === undefined) errorAt('找不到字段「' + text + '」', at)
      fields.add(text)
      return (row) => {
        const value = row[column]
        if (typeof value !== 'string' || value.length > datasetLimits.field)
          throw Error('字段「' + text + '」数据无效')
        return value
      }
    }
    if (kind === 'word') {
      if (text === 'TRUE' || text === 'FALSE') return () => text === 'TRUE'
      const fn = formulaFunctions.find((item) => item.name === text)
      if (!fn) errorAt('不支持函数 ' + text, at)
      if (!accept('(')) errorAt('请使用 ' + fn.signature, at)
      const args: ReadValue[] = []
      if (!accept(')')) {
        do {
          if (args.length >= fn.max) errorAt('参数过多，请使用 ' + fn.signature, at)
          args.push(parse(1, depth + 1))
        } while (accept(','))
        if (!accept(')')) errorAt('请检查参数分隔符和右括号', peek().at)
      }
      if (args.length < fn.min) errorAt('缺少参数，请使用 ' + fn.signature, at)
      return call(text, args)
    }
    return errorAt('缺少字段、数值或函数', at)
  }
  function parse(level: number, depth: number): ReadValue {
    if (depth > formulaLimits.depth) throw Error('公式嵌套不能超过 32 层。')
    let left = atom(depth)
    let compared = false
    while (peek().kind === 'symbol') {
      const op = peek().text,
        priority = priorities.get(op)
      if (!priority || priority < level) break
      if (priority === 1 && compared) errorAt('多项比较请使用 AND 或 OR', peek().at)
      if (priority === 1) compared = true
      index++
      const right = parse(priority + (op === '^' ? 0 : 1), depth + 1)
      left = binary(op, left, right)
    }
    return left
  }
  accept('=')
  if (peek().kind === 'end') throw Error('请输入公式')
  const evaluate = parse(1, 0)
  if (peek().kind !== 'end') errorAt('请检查运算符或多余的括号', peek().at)
  return { fields: [...fields], evaluate }
}

// Chunk only for large sheets. Nothing reaches the host until all rows have passed.
export async function calculateRows(
  evaluate: ReadValue,
  rows: readonly Row[],
  active: () => boolean = () => true,
  onProgress?: (done: number) => void,
) {
  if (rows.length > datasetLimits.rows) throw Error('超出数据表行数上限')
  const result: string[] = []
  const encoder = new TextEncoder()
  let length = 0,
    start = Date.now()
  for (let i = 0; i < rows.length; i++) {
    if (i > 0 && i % 100 === 0 && Date.now() - start >= 12) {
      onProgress?.(i)
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      start = Date.now()
    }
    if (!active()) return
    try {
      const value = textOf(evaluate(rows[i]))
      length += /[^\x00-\x7f]/.test(value) ? encoder.encode(value).length : value.length
      if (length > datasetLimits.bytes) throw Error('结果过长，请缩短公式或减少行数')
      result.push(value)
    } catch (error) {
      return { index: i, error: error instanceof Error ? error.message : '计算失败' }
    }
  }
  return { values: result }
}
