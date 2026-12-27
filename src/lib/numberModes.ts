export type NumberUnit = { value: string; label: string; scale: number }
export type NumberInterval = readonly [number | null, number | null]

export function parseNumberDraft(text: string, scientific = false) {
  if (
    !/^[+-]?\d*\.?\d*$/.test(text) &&
    !(scientific && /^[+-]?(?:\d+\.?\d*|\.\d+)[eE][+-]?\d*$/.test(text))
  )
    return
  return text
}

export function exponentLabel(value: number, precision?: number) {
  return value.toExponential(
    precision != null && Number.isFinite(precision)
      ? Math.max(0, Math.min(100, Math.trunc(precision)))
      : undefined,
  )
}

export function scaledValue(value: number | null, scale: number, display = false) {
  if (value === null || !Number.isFinite(value) || !Number.isFinite(scale) || scale <= 0) return null
  const result = display ? value / scale : value * scale
  if (!Number.isFinite(result)) return null
  // Keep conversions such as 0.29 kg → 290 g free of floating-point noise.
  const rounded = Number(result.toPrecision(15))
  return Math.abs(rounded - result) <= Math.abs(result) * Number.EPSILON * 2 ? rounded : result
}
