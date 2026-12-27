export type YuaniConfig = {
  scheme?: 'light' | 'dark' | 'system'
  primary?: string
  neutral?: 'slate' | 'stone' | 'zinc'
  contrast?: 'normal' | 'high'
  density?: 'compact' | 'standard' | 'relaxed'
  radius?: 'square' | 'soft' | 'round'
  fontSize?: number
  motion?: 'normal' | 'reduced'
}

export const defaultConfig: Required<YuaniConfig> = Object.freeze({
  scheme: 'light',
  primary: '#285dea',
  neutral: 'slate',
  contrast: 'normal',
  density: 'standard',
  radius: 'soft',
  fontSize: 14,
  motion: 'normal',
})

// Presets change only the palette. Never silently replace a user's preferred
// type scale, contrast, density, corners, motion or system color scheme.
export const themePresets = /* @__PURE__ */ Object.freeze({
  default: Object.freeze({ primary: '#285dea', neutral: 'slate' }),
  forest: Object.freeze({ primary: '#087964', neutral: 'stone' }),
  orchid: Object.freeze({ primary: '#6840d6', neutral: 'zinc' }),
  ember: Object.freeze({ primary: '#ad5208', neutral: 'stone' }),
} as const satisfies Record<string, Pick<YuaniConfig, 'primary' | 'neutral'>>)

// Absence means inheritance. Read only own data properties from untrusted JSON.
export function normalizeConfig(value: unknown): YuaniConfig {
  const config: YuaniConfig = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return config
  function read(key: keyof YuaniConfig): unknown {
    return Object.getOwnPropertyDescriptor(value, key)?.value
  }
  const scheme = read('scheme')
  const primary = read('primary')
  const neutral = read('neutral')
  const contrast = read('contrast')
  const density = read('density')
  const radius = read('radius')
  const fontSize = read('fontSize')
  const motion = read('motion')
  if (scheme === 'light' || scheme === 'dark' || scheme === 'system') config.scheme = scheme
  if (typeof primary === 'string' && /^#[0-9a-f]{6}$/i.test(primary)) config.primary = primary.toLowerCase()
  if (neutral === 'slate' || neutral === 'stone' || neutral === 'zinc') config.neutral = neutral
  if (contrast === 'normal' || contrast === 'high') config.contrast = contrast
  if (density === 'compact' || density === 'standard' || density === 'relaxed') config.density = density
  if (radius === 'square' || radius === 'soft' || radius === 'round') config.radius = radius
  if (typeof fontSize === 'number' && Number.isInteger(fontSize) && fontSize >= 12 && fontSize <= 18)
    config.fontSize = fontSize
  if (motion === 'reduced' || motion === 'normal') config.motion = motion
  return config
}

const densityScale = {
  compact: { unit: 3, height: 32 },
  standard: { unit: 4, height: 36 },
  relaxed: { unit: 5, height: 44 },
}
const curves = { square: [0, 0, 0], soft: [6, 8, 14], round: [12, 18, 24] }

function mix(a: string, b: string, amount: number) {
  let result = '#'
  for (const i of [1, 3, 5]) {
    const from = parseInt(a.slice(i, i + 2), 16),
      to = parseInt(b.slice(i, i + 2), 16)
    result += Math.round(from + (to - from) * amount)
      .toString(16)
      .padStart(2, '0')
  }
  return result
}
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}

// The same brand color is used for button fills and text on selected items.
// Adjust it only when its text would disappear on the tinted surface.
function ratio(a: string, b: string) {
  const x = luminance(a) + 0.05
  const y = luminance(b) + 0.05
  return Math.max(x, y) / Math.min(x, y)
}
function brand(hex: string, dark: boolean, high = false) {
  if (hex === defaultConfig.primary) {
    if (high) return dark ? ['#a0b8f6', '#b1c5f8', '#212d42'] : ['#2049b9', '#1b3d9b', '#f2f4fb']
    return dark ? ['#92afff', '#b2c6ff', '#2b3955'] : [hex, '#1c49c5', '#edf3ff']
  }
  const surface = dark ? '#192437' : '#ffffff'
  const end = dark ? '#ffffff' : '#000000'
  const tint = (c: string) => mix(surface, c, high ? 0.06 : dark ? 0.15 : 0.08)
  function readable(c: string) {
    const text = luminance(c) + 0.05,
      background = luminance(tint(c)) + 0.05
    return (dark ? text / background : background / text) >= (high ? 7 : 4.5)
  }
  let primary = hex
  if (!readable(hex)) {
    let low = 0,
      high = 1
    for (let i = 0; i < 10; i++) {
      const mid = (low + high) / 2
      if (readable(mix(hex, end, mid))) high = mid
      else low = mid
    }
    primary = mix(hex, end, high)
  }
  return [primary, mix(primary, end, dark ? 0.18 : 0.16), tint(primary)]
}

/** Ratios for the resolved action fill and tinted selection, without DOM access. */
export function themeContrast(config: YuaniConfig, scheme: 'light' | 'dark') {
  const { primary: original, contrast } = normalizeConfig(config)
  const dark = scheme === 'dark'
  const [primary, , primarySoft] = brand(original ?? defaultConfig.primary, dark, contrast === 'high')
  const onPrimary = dark ? '#101929' : '#ffffff'
  return {
    primary,
    primarySoft,
    onPrimary,
    button: ratio(primary, onPrimary),
    selection: ratio(primary, primarySoft),
  }
}

export function configStyle(config: YuaniConfig): Record<string, string> {
  const { primary, density, radius, fontSize, motion } = normalizeConfig(config)
  const style: Record<string, string> = {}
  if (primary) {
    style['--yuani-brand'] = primary
    for (const scheme of ['light', 'dark']) {
      // Keep both palettes available so a nested provider can change contrast
      // independently of its inherited brand, without a framework context.
      for (const high of [false, true]) {
        const swatch = brand(primary, scheme === 'dark', high)
        for (const [i, key] of ['primary', 'primary-hover', 'primary-soft'].entries())
          style['--yuani-' + key + (high ? '-high-' : '-') + scheme] = swatch[i]
      }
    }
  }
  if (density) {
    const { unit, height } = densityScale[density]
    for (const n of [1, 2, 3, 4, 5, 6, 8, 10, 12]) style['--yuani-space-' + n] = n * unit + 'px'
    style['--yuani-control-height'] = height + 'px'
  }
  if (radius)
    for (const [i, size] of ['sm', 'md', 'lg'].entries())
      style['--yuani-radius-' + size] = curves[radius][i] + 'px'
  if (fontSize) {
    for (const [key, offset] of Object.entries({ xs: -2, sm: -1, md: 0, lg: 2, xl: 8 }))
      style['--yuani-text-' + key] = Math.max(12, fontSize + offset) + 'px'
  }
  if (motion)
    for (const [key, ms] of Object.entries({ fast: 140, base: 220, slow: 360 }))
      style['--yuani-duration-' + key] = motion === 'reduced' ? '0.01ms' : ms + 'ms'
  return style
}
