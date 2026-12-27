import { Component, type ReactNode } from 'react'
import { notifyBoundary, type ComponentErrorInfo, type ComponentFailure } from './boundaryEvents.ts'
import { BoundaryMessage } from './BoundaryMessage.tsx'

export type { ComponentErrorInfo, ComponentFailure } from './boundaryEvents.ts'

export type ComponentBoundaryProps = {
  /** Stable identifier for a block. Never included in the default public message. */
  name?: string
  /** A changed key retries failed children only. Healthy children keep their state. */
  resetKey?: string | number
  onError?: (error: unknown, info: ComponentErrorInfo) => void
  onReset?: () => void
  fallback?: (info: ComponentFailure) => ReactNode
  children?: ReactNode
}

export type ComponentIsolationProps = {
  onComponentError?: ComponentBoundaryProps['onError']
  componentFallback?: ComponentBoundaryProps['fallback']
}

type State = { failure: { error: unknown } | null }
class CatchComponent extends Component<ComponentBoundaryProps, State> {
  state: State = { failure: null }
  static getDerivedStateFromError(error: unknown): State {
    return { failure: { error } }
  }
  componentDidCatch(error: unknown) {
    const { name = '', onError } = this.props
    notifyBoundary(() => onError?.(error, { name, phase: 'component' }))
  }
  componentDidUpdate(previous: ComponentBoundaryProps, before: State) {
    if (before.failure && !Object.is(previous.resetKey, this.props.resetKey)) this.retry()
  }
  retry = () => {
    if (!this.state.failure) return
    notifyBoundary(this.props.onReset)
    this.setState({ failure: null })
  }
  render() {
    const { failure } = this.state
    if (!failure) return this.props.children
    const { name = '', fallback } = this.props
    return fallback ? (
      fallback({ name, error: failure.error, retry: this.retry })
    ) : (
      <BoundaryMessage retry={this.retry} />
    )
  }
}

export function ComponentBoundary(props: ComponentBoundaryProps) {
  return <CatchComponent {...props} />
}
