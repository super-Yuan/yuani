export type LocaleMessages = Readonly<Record<string, string>>
export type LocaleDirection = 'ltr' | 'rtl' | 'auto'
export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type LocaleOptions = {
  messages?: LocaleMessages
  dir?: LocaleDirection
  firstDayOfWeek?: WeekStart
  timeZone?: string
  currency?: string
}
export type YuaniLocale = LocaleOptions & { name: string }
export type LocaleProviderProps = LocaleOptions & { locale?: YuaniLocale }
export type LocaleValues = Readonly<Record<string, string | number>>
export type LocaleFormatter = {
  readonly name: string
  readonly dir: LocaleDirection
  readonly firstDayOfWeek: WeekStart
  readonly timeZone?: string
  readonly currency: string
  readonly messages: LocaleMessages
  t: (text: string, values?: LocaleValues) => string
  formatDate: (date: Date | number, options?: Intl.DateTimeFormatOptions) => string
  formatNumber: (value: number | bigint, options?: Intl.NumberFormatOptions) => string
  formatCurrency: (value: number | bigint, options?: Intl.NumberFormatOptions) => string
}

export function defineLocale(base: YuaniLocale, overrides: Partial<YuaniLocale> = {}): YuaniLocale {
  return Object.freeze({
    ...base,
    ...overrides,
    messages: Object.freeze({ ...base.messages, ...overrides.messages }),
  })
}

// Only keys authored by the component are looked up. Interpolation happens once,
// after lookup, so user text that happens to be another translation key is safe.
export function interpolate(text: string, values?: LocaleValues) {
  if (!values) return text
  return text.replace(/\{([a-zA-Z][\w]*)\}/g, (match, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  )
}

// JSX often stores a translated label and the space before its adjacent
// value in the same literal. Preserve the caller's spacing and exact overrides.
function messageFor(messages: LocaleMessages, text: string) {
  if (Object.hasOwn(messages, text)) return messages[text]
  const key = text.trim()
  if (key !== text && key && Object.hasOwn(messages, key) && typeof messages[key] === 'string')
    return text.replace(key, () => messages[key].trim())
}

export function createFormatter(locale: YuaniLocale, overrides: LocaleOptions = {}): LocaleFormatter {
  const { name } = locale
  const messages = overrides.messages
    ? Object.freeze({ ...locale.messages, ...overrides.messages })
    : (locale.messages ?? {})
  const timeZone = overrides.timeZone ?? locale.timeZone
  const currency = overrides.currency ?? locale.currency ?? 'CNY'
  // Reuse default Intl instances across rows in a table. Construct only the
  // formats actually requested, keeping custom options local to each call.
  let numbers: Intl.NumberFormat | undefined
  let money: Intl.NumberFormat | undefined
  let dates: Intl.DateTimeFormat | undefined
  return {
    name,
    dir: overrides.dir ?? locale.dir ?? 'ltr',
    firstDayOfWeek: overrides.firstDayOfWeek ?? locale.firstDayOfWeek ?? 1,
    timeZone,
    currency,
    messages,
    t(text, values) {
      const message = messageFor(messages, text)
      return interpolate(typeof message === 'string' ? message : text, values)
    },
    formatNumber(value, options) {
      const formatter = options
        ? new Intl.NumberFormat(name, options)
        : (numbers ??= new Intl.NumberFormat(name))
      return formatter.format(value)
    },
    formatCurrency(value, options) {
      const formatter = options
        ? new Intl.NumberFormat(name, { style: 'currency', currency, ...options })
        : (money ??= new Intl.NumberFormat(name, { style: 'currency', currency }))
      return formatter.format(value)
    },
    formatDate(date, options) {
      const formatter = options
        ? new Intl.DateTimeFormat(name, { timeZone, ...options })
        : (dates ??= new Intl.DateTimeFormat(name, { timeZone }))
      return formatter.format(date)
    },
  }
}

// An empty nested ConfigProvider must not reset its parent's locale. A new
// language replaces the dictionary, while the selected business timezone and
// currency stay inherited unless an explicit override is supplied.
export function resolveLocale(parent: LocaleFormatter, props: LocaleProviderProps): LocaleFormatter {
  const { locale, messages, dir, firstDayOfWeek, timeZone, currency } = props
  if (!locale && !messages && !dir && firstDayOfWeek === undefined && !timeZone && !currency) return parent
  if (!locale) {
    const next = createFormatter(parent, { messages, dir, firstDayOfWeek, timeZone, currency })
    // Preserve the host translation callback, including for the documentation site.
    next.t = (text, values) => {
      const message = messages && messageFor(messages, text)
      return typeof message === 'string' ? interpolate(message, values) : parent.t(text, values)
    }
    return next
  }
  return createFormatter(locale, {
    messages,
    dir,
    firstDayOfWeek,
    timeZone: timeZone ?? locale.timeZone ?? parent.timeZone,
    currency: currency ?? locale.currency ?? parent.currency,
  })
}
