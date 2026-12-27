import type { ComponentPropsWithoutRef, Ref } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { RefreshCw } from 'lucide-react'
import { Button } from './Elements.tsx'
import { Spinner } from './Spinner.tsx'

export type QRCodeProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  value: string
  size?: number
  color?: string
  level?: 'L' | 'M' | 'Q' | 'H'
  status?: 'active' | 'loading' | 'expired'
  onRefresh?: () => void
  ref?: Ref<SVGSVGElement>
}

// Check byte-mode capacity before rendering. Long input should not break the surrounding view.
const capacity = { L: 2953, M: 2331, Q: 1663, H: 1273 }
export function QRCode({
  value,
  size = 160,
  color = '#192235',
  level = 'M',
  status = 'active',
  onRefresh,
  ref,
  'aria-label': label = '二维码',
  className,
  style,
  ...props
}: QRCodeProps) {
  const width = Number.isFinite(size) ? Math.max(80, Math.round(size)) : 160
  const message = !value
    ? '等待输入'
    : value.length > capacity[level] || new TextEncoder().encode(value).length > capacity[level]
      ? '内容过长'
      : /[\uD800-\uDFFF]/u.test(value)
        ? '内容不完整'
        : ''
  const state = status === 'active' && message ? 'empty' : status
  return (
    <div
      {...props}
      data-status={state}
      className={['yuani-qr', className].filter(Boolean).join(' ')}
      style={{ width, ...style }}
    >
      {state === 'active' ? (
        <QRCodeSVG
          key={value}
          ref={ref}
          value={value}
          level={level}
          size={width}
          marginSize={4}
          bgColor="#ffffff"
          fgColor={color}
          aria-label={label}
        />
      ) : state === 'loading' ? (
        <Spinner aria-label="正在生成二维码" />
      ) : (
        <div className="yuani-qr-hint" role="status">
          {state === 'expired' ? (
            <>
              已过期
              {onRefresh && (
                <Button variant="secondary" onClick={onRefresh}>
                  <RefreshCw size={13} aria-hidden />
                  刷新
                </Button>
              )}
            </>
          ) : (
            message
          )}
        </div>
      )}
    </div>
  )
}
