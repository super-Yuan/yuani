import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Check, Clock3, Copy, RotateCcw } from 'lucide-react'
import { Segmented } from './Segmented.tsx'
import { parseCron, describeCron, nextCronDates, type CronRule } from './cronModel.ts'

export type CronEditorProps = {
  value?: string
  defaultValue?: string
  onChange?: (expression: string) => void
  from?: Date
  previewCount?: number
  disabled?: boolean
  name?: string
  form?: string
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

const week = ['日', '一', '二', '三', '四', '五', '六']
const frequencies = ['分钟', '每小时', '每天', '每周', '每月', '自定义']
const two = (n: number) => String(n).padStart(2, '0')
const sequence = (length: number, start = 0) => Array.from({ length }, (_, i) => i + start)

function frequency(rule?: CronRule) {
  if (!rule || rule.fields[3] !== '*') return '自定义'
  const [minute, hour, day, , week] = rule.fields
  if (hour === '*' && day === '*' && week === '*') {
    if (/^\*(?:\/\d+)?$/.test(minute)) return '分钟'
    if (/^\d+$/.test(minute)) return '每小时'
  }
  if (!/^\d+$/.test(minute) || !/^\d+$/.test(hour)) return '自定义'
  if (day === '*') return week === '*' ? '每天' : '每周'
  return /^\d+$/.test(day) && week === '*' ? '每月' : '自定义'
}

function preview(expression: string, start: Date, count: number) {
  try {
    const rule = parseCron(expression)
    const dates = nextCronDates(rule, start, count)
    return { rule, dates, text: describeCron(rule).trim(), error: '' }
  } catch (error) {
    return {
      rule: undefined,
      dates: [],
      text: '',
      error: error instanceof Error ? error.message : '表达式无效',
    }
  }
}

export function CronEditor({
  value,
  defaultValue = '0 9 * * 1-5',
  onChange,
  from,
  previewCount = 3,
  disabled,
  name,
  form,
  className,
  style,
  'aria-label': label = '周期计划',
}: CronEditorProps) {
  const uid = useId()
  const input = useRef<HTMLInputElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const [advanced, edit] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const [copied, report] = useState('')
  const expression = value ?? local
  const start = from ?? now
  const count = Number.isFinite(previewCount) ? Math.min(10, Math.max(1, Math.trunc(previewCount))) : 3
  const { rule, dates, text, error } = useMemo(
    () => preview(expression, start, count),
    [expression, start.getTime(), count],
  )
  const mode = advanced ? '自定义' : frequency(rule)
  const minute = rule?.minutes[0] ?? 0
  const hour = rule && rule.fields[1] !== '*' ? rule.hours[0] : 9
  const day = rule?.days[0] ?? 1
  const selected = rule && rule.fields[4] !== '*' ? rule.weekdays : [1, 2, 3, 4, 5]
  const days = selected.join(',') === '1,2,3,4,5' ? '1-5' : selected.join(',')
  const interval = Number(rule?.fields[0].split('/')[1] ?? 1)

  useEffect(() => {
    if (from) return
    const timer = window.setTimeout(() => setNow(new Date()), 60010 - (Date.now() % 60000))
    return () => window.clearTimeout(timer)
  }, [from, now])

  useLayoutEffect(() => {
    input.current?.setCustomValidity(error)
  }, [error])
  useLayoutEffect(() => {
    const owner = input.current?.form
    function reset() {
      setLocal(defaultValue)
      edit(false)
      report('')
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue])
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => report(''), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  function write(next: string) {
    if (disabled) return
    if (value === undefined) setLocal(next)
    report('')
    onChange?.(next)
  }
  function choose(next: string) {
    edit(next === '自定义')
    if (next === '自定义') {
      input.current?.focus()
      return
    }
    if (next === '分钟') return write('*/15 * * * *')
    if (next === '每小时') return write(minute + ' * * * *')
    write(
      minute +
        ' ' +
        hour +
        ' ' +
        (next === '每月' ? day : '*') +
        ' * ' +
        (next === '每周' ? days : '*'),
    )
  }
  function field(index: number, next: string) {
    if (!rule) return
    const updated = rule.fields.slice()
    updated[index] = next
    write(updated.join(' '))
  }
  function numberSelect(label: string, n: number, options: number[], change: (n: number) => void) {
    return (
      <select
        className="yuani-input"
        aria-label={label}
        disabled={disabled}
        value={n}
        onChange={(e) => change(Number(e.currentTarget.value))}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {two(option)}
          </option>
        ))}
      </select>
    )
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(expression)
      report('已复制')
    } catch {
      report('复制失败，请手动复制')
    }
  }
  return (
    <div
      className={['yuani-cron', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label={label}
      aria-disabled={disabled}
    >
      <Segmented
        aria-label="重复周期"
        value={mode}
        options={frequencies}
        onChange={choose}
        disabled={disabled}
        block
      />
      <div key={mode} className="ysk-config">
        {mode === '自定义' ? (
          <div className="ysk-hint">
            分钟 0–59 · 小时 0–23 · 日期 1–31 · 月份 1–12 · 星期 0–7
            <br />用 * 表示任意值，逗号列举，- 指定范围，/ 设置步长。
          </div>
        ) : mode === '分钟' ? (
          <div className="ysk-flex">
            每小时从第 0 分起，每
            {numberSelect('间隔分钟', interval, sequence(60, 1), (n) =>
              field(0, n === 1 ? '*' : '*/' + n),
            )}
            分钟执行
          </div>
        ) : mode === '每小时' ? (
          <div className="ysk-flex">
            每小时第
            {numberSelect('触发分钟', minute, sequence(60), (n) => field(0, String(n)))}分钟执行
          </div>
        ) : (
          <>
            {mode === '每周' && (
              <div role="group" aria-label="执行星期" className="ysk-weekdays">
                {[1, 2, 3, 4, 5, 6, 0].map((n) => {
                  const pressed = selected.includes(n)
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-label={'周' + week[n]}
                      aria-pressed={pressed}
                      disabled={disabled || (pressed && selected.length === 1)}
                      onClick={() => {
                        const values = pressed
                          ? selected.filter((d) => d !== n)
                          : [...selected, n].sort((a, b) => a - b)
                        field(4, values.join(',') === '1,2,3,4,5' ? '1-5' : values.join(','))
                      }}
                    >
                      {week[n]}
                    </button>
                  )
                })}
              </div>
            )}
            <div className="ysk-flex">
              {mode === '每月' && (
                <>
                  每月 {numberSelect('触发日期', day, sequence(31, 1), (n) => field(2, String(n)))} 日
                </>
              )}
              <span>执行时间</span>
              <span className="ysk-clock">
                {numberSelect('触发小时', hour, sequence(24), (n) => field(1, String(n)))}
                <span aria-hidden>:</span>
                {numberSelect('触发分钟', minute, sequence(60), (n) => field(0, String(n)))}
              </span>
            </div>
            {mode === '每月' && day > 28 && (
              <small className="ysk-hint">没有 {day} 日的月份会自动跳过。</small>
            )}
          </>
        )}
      </div>
      <div className="ysk-label">
        <label htmlFor={uid}>Cron 表达式</label>
        <span role="status">{copied}</span>
        <button
          type="button"
          className="ysk-icon"
          title="恢复默认表达式"
          aria-label="恢复默认表达式"
          disabled={disabled}
          onClick={() => {
            edit(false)
            write(defaultValue)
          }}
        >
          <RotateCcw size={15} aria-hidden />
        </button>
        <button
          type="button"
          className="ysk-icon"
          title="复制表达式"
          aria-label="复制表达式"
          disabled={disabled || !!error}
          onClick={copy}
        >
          {copied === '已复制' ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
        </button>
      </div>
      <input
        className="yuani-input ysk-expression"
        id={uid}
        ref={input}
        name={name}
        form={form}
        spellCheck={false}
        autoComplete="off"
        value={expression}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={uid + '-note'}
        onChange={(e) => write(e.currentTarget.value)}
      />
      {error ? (
        <div className="ysk-error" role="alert" id={uid + '-note'}>
          {error}
        </div>
      ) : (
        <div className="ysk-forecast">
          <strong id={uid + '-note'} role="status">
            <Clock3 size={16} aria-hidden />
            {text}
          </strong>
          <div className="ysk-label">
            <span>接下来 {dates.length} 次执行</span>
            <span>本地时间</span>
          </div>
          <ol key={expression}>
            {dates.map((date, i) => (
              <li key={date.getTime()}>
                <span>{i + 1}</span>
                <time dateTime={date.toISOString()}>
                  {date.getFullYear()}-{two(date.getMonth() + 1)}-{two(date.getDate())}
                </time>
                <span>周{week[date.getDay()]}</span>
                <b>
                  {two(date.getHours())}:{two(date.getMinutes())}
                </b>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
