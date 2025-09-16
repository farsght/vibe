type TimerFn<T> = () => Promise<T> | T

function now() {
  if (typeof performance !== 'undefined' && 'now' in performance) return performance.now()
  return Date.now()
}

export const logger = {
  async time<T>(label: string, fn: TimerFn<T>): Promise<T> {
    const start = now()
    try {
      const res = await fn()
      const ms = Math.round(now() - start)
      console.log(`[time] ${label} ${ms}ms`)
      return res
    } catch (e) {
      const ms = Math.round(now() - start)
      console.error(`[error] ${label} after ${ms}ms`, e)
      throw e
    }
  },
  info(label: string, data?: any) {
    console.log(`[info] ${label}`, data ?? '')
  },
  error(label: string, err: any) {
    console.error(`[error] ${label}`, err)
  }
}
