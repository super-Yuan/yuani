export type TimeSlotOption = {
  value: string
  label?: string
  group?: string
  hint?: string
  remaining?: number
  disabled?: boolean
}

export function slotChoices(options: readonly (TimeSlotOption | string)[]) {
  const groups = new Map<string, TimeSlotOption[]>()
  const byValue = new Map<string, TimeSlotOption>()
  for (const item of options) {
    const option = typeof item === 'string' ? { value: item } : item
    // Empty string clears the field. Duplicate IDs must not create duplicate
    // radio stops or let a later entry accidentally reopen an occupied slot.
    if (!option.value || byValue.has(option.value)) continue
    byValue.set(option.value, option)
    const group = option.group ?? ''
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group)!.push(option)
  }
  const sections = Array.from(groups)
  const available = sections.flatMap(([, entries]) => entries.filter(canBook))
  return { byValue, sections, available }
}

export function canBook(option: TimeSlotOption) {
  return (
    !option.disabled &&
    (option.remaining == null || (Number.isSafeInteger(option.remaining) && option.remaining > 0))
  )
}

export function durationLabel(total: number) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return [hours > 0 && hours + ' 小时', (!hours || minutes > 0) && minutes + ' 分钟']
    .filter(Boolean)
    .join(' ')
}

export function durationParts(total: number): [string, string] {
  return [String(Math.floor(total / 60)), String(total % 60).padStart(2, '0')]
}

export function durationRules(min = 0, max = Number.MAX_SAFE_INTEGER, step = 1) {
  const low = Number.isFinite(min) ? Math.max(0, Math.ceil(min)) : 0
  const high = Number.isFinite(max)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.floor(max))
    : Number.MAX_SAFE_INTEGER
  const unit = Number.isSafeInteger(step) && step > 0 ? step : 1
  const last = low + Math.floor((high - low) / unit) * unit
  const allowed = (total: number) =>
    Number.isSafeInteger(total) && total >= low && total <= high && (total - low) % unit === 0
  function check(hours: string, minutes: string) {
    if (!/^\d+$/.test(hours)) return '请输入非负整数小时。'
    if (!/^\d+$/.test(minutes) || Number(minutes) >= 60) return '分钟应为 0 至 59 的整数。'
    const total = Number(hours) * 60 + Number(minutes)
    if (!Number.isSafeInteger(total)) return '时长过大，请减少小时数。'
    if (total < low) return '时长不能少于 ' + durationLabel(low) + '。'
    if (total > high) return '时长不能超过 ' + durationLabel(high) + '。'
    if (!allowed(total)) return '从 ' + durationLabel(low) + ' 起，每次增加 ' + unit + ' 分钟。'
    return ''
  }
  // Nudge an out-of-step draft to the next valid tick, with minute carry.
  function move(total: number, part: 0 | 1, direction: -1 | 1) {
    if (!Number.isFinite(total)) return low
    const ticks = (total - low) / unit
    const delta = part === 0 ? Math.max(1, Math.round(60 / unit)) : 1
    const next = (direction > 0 ? Math.floor(ticks) : Math.ceil(ticks)) + direction * delta
    return Math.min(last, Math.max(low, low + next * unit))
  }
  return { low, high, last, unit, allowed, check, move }
}
