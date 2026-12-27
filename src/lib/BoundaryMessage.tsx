import { CircleAlert, RotateCw } from 'lucide-react'
import { useYuaniLocale } from './localeContext.ts'
import type { ReactNode } from 'react'

export function BoundaryMessage({ retry }: { retry: () => void }) {
  const { t } = useYuaniLocale()
  return (
    <div className="yuani-boundary" data-yuani-boundary="failed">
      <div role="alert" aria-atomic="true">
        <CircleAlert size={18} aria-hidden />
        <strong>{t('此区域暂时无法显示')}</strong>
      </div>
      <button type="button" onClick={retry}>
        <RotateCw size={15} aria-hidden />
        {t('重试')}
      </button>
    </div>
  )
}

// Invoke a consumer's render function below the boundary, not while constructing
// its children. A thrown frame, binding factory or render prop is then isolated.
export function BoundaryContent({ render }: { render: () => ReactNode }) {
  return <>{render()}</>
}
