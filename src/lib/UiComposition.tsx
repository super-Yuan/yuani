import { ComponentBoundary, type ComponentIsolationProps } from './ComponentBoundary.tsx'
import type { ComponentType, ReactNode } from 'react'
import { componentSpan } from './responsive.ts'
import { parseUiPlan } from './uiPlan.ts'

export type UiRegistry = Readonly<Record<string, { title: string; component: ComponentType }>>
export type UiCompositionProps = {
  plan: unknown
  registry: UiRegistry
  onComponentError?: ComponentIsolationProps['onComponentError']
  componentFallback?: ComponentIsolationProps['componentFallback']
  fallback?: ReactNode
}

// The host decides which local components, data bindings and actions are allowed.
// Never dynamically import a path supplied by the model.
export function UiComposition({
  plan,
  registry,
  fallback,
  onComponentError,
  componentFallback,
}: UiCompositionProps) {
  try {
    const { items, layout } = parseUiPlan(plan)
    const children = items.map((path) => {
      if (!Object.hasOwn(registry, path)) throw new Error('当前项目未注册用例 ' + path)
      const { title, component: View } = registry[path]
      return (
        <section key={path} className="yuani-container" data-span={componentSpan(path)} aria-label={title}>
          <ComponentBoundary name={path} onError={onComponentError} fallback={componentFallback}>
            <View />
          </ComponentBoundary>
        </section>
      )
    })
    return (
      <main className="yuani-composition" data-layout={layout}>
        {children}
      </main>
    )
  } catch (error) {
    if (fallback === undefined) throw error
    return <>{fallback}</>
  }
}
