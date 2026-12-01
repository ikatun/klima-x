const WINDOW_MS = 60_000
const MAX_FAILURES = 5

// One shared counter is enough for a household; it also stops guessing from any single address.
const holder = globalThis as unknown as { loginFailures?: number[] }

function recentFailures(now: number) {
  holder.loginFailures = (holder.loginFailures ?? []).filter(at => now - at < WINDOW_MS)
  return holder.loginFailures
}

export function isLoginThrottled(now = Date.now()) {
  return recentFailures(now).length >= MAX_FAILURES
}

export function recordLoginFailure(now = Date.now()) {
  holder.loginFailures = [...recentFailures(now), now]
}

export function clearLoginFailures() {
  holder.loginFailures = []
}
