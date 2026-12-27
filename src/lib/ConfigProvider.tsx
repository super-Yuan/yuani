import { useMemo, type ComponentPropsWithRef, type CSSProperties } from 'react'
import { resolveLocale, type LocaleProviderProps } from './localeCore.ts'
import { LocaleScope, useYuaniLocale } from './localeContext.ts'
import { configStyle, normalizeConfig, type YuaniConfig } from './config.ts'

export type ConfigProviderProps = YuaniConfig & LocaleProviderProps & ComponentPropsWithRef<'div'>

export function ConfigProvider({
  locale,
  messages,
  currency,
  timeZone,
  firstDayOfWeek,
  dir,
  scheme,
  primary,
  neutral,
  contrast,
  density,
  radius,
  fontSize,
  motion,
  className,
  style,
  children,
  ...attrs
}: ConfigProviderProps) {
  const parent = useYuaniLocale()
  const value = useMemo(
    () => resolveLocale(parent, { locale, messages, currency, timeZone, firstDayOfWeek, dir }),
    [parent, locale, messages, currency, timeZone, firstDayOfWeek, dir],
  )
  const config = normalizeConfig({ scheme, primary, neutral, contrast, density, radius, fontSize, motion })
  return (
    <LocaleScope value={value}>
      <div
        lang={locale ? value.name : undefined}
        dir={dir ?? (locale ? value.dir : undefined)}
        {...attrs}
        className={['yuani-config', className].filter(Boolean).join(' ')}
        data-yuani-scheme={config.scheme}
        data-yuani-primary={config.primary}
        data-yuani-neutral={config.neutral}
        data-yuani-contrast={config.contrast}
        data-yuani-density={config.density}
        data-yuani-radius={config.radius}
        data-yuani-font-size={config.fontSize}
        data-yuani-motion={config.motion}
        style={{ ...configStyle(config), ...style } as CSSProperties}
      >
        {children}
      </div>
    </LocaleScope>
  )
}
