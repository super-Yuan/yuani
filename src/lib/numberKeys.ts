export type KeypadRules = {
  mode?: 'integer' | 'decimal' | 'amount'
  precision?: number
  allowNegative?: boolean
  maxLength?: number
  min?: number
  max?: number
}

export function keyboardRules({
  mode = 'integer',
  precision,
  allowNegative = false,
  maxLength = 12,
  min,
  max,
}: KeypadRules) {
  const digits =
    mode === 'integer'
      ? 0
      : Number.isFinite(precision)
        ? Math.max(0, Math.min(10, Math.trunc(precision!)))
        : mode === 'amount'
          ? 2
          : 4
  const limit = Number.isFinite(maxLength) ? Math.max(1, Math.min(15, Math.trunc(maxLength))) : 12
  function formatError(text: string) {
    if (!/^-?\d*\.?\d*$/.test(text)) return '请只输入数字。'
    if (text.startsWith('-') && !allowNegative) return '不允许负数。'
    const [whole, part] = text.replace('-', '').split('.')
    if (part !== undefined && !digits) return '请输入整数。'
    if (part && part.length > digits) return '最多保留 ' + digits + ' 位小数。'
    if (whole.length > limit) return '整数部分最多 ' + limit + ' 位。'
    return ''
  }
  function check(text: string) {
    const error = formatError(text)
    if (error) return error
    if (!/\d/.test(text)) return '请先输入数字。'
    if (min != null && Number(text) < min) return '不能小于 ' + min + '。'
    if (max != null && Number(text) > max) return '不能大于 ' + max + '。'
    return ''
  }
  function normalize(text: string) {
    const [whole, part = ''] = text.replace('-', '').split('.')
    const sign = text.startsWith('-') && Number(text) !== 0 ? '-' : ''
    const fraction = mode === 'amount' ? part.padEnd(digits, '0') : part
    return sign + (whole.replace(/^0+(?=\d)/, '') || '0') + (fraction ? '.' + fraction : '')
  }
  return { digits, formatError, check, normalize }
}
