export type ComponentErrorInfo = { name: string; phase: 'component' }
export type ComponentFailure = { name: string; error: unknown; retry: () => void }

// Diagnostics are observers. A failed monitoring endpoint must not take down
// another part of the same page or leave a retry button unusable.
export function notifyBoundary(callback: (() => unknown) | undefined) {
  if (!callback) return
  try {
    void Promise.resolve(callback()).catch(() => {})
  } catch {
    // Never log or forward a second exception that may contain private data.
  }
}
