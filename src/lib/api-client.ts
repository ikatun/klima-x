import type { UnitPatch, UnitView } from '@/types/unit'

export class ApiRequestError extends Error {}

async function request<T>(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    headers: { 'content-type': 'application/json' },
    cache: 'no-store'
  })
  if (response.status === 401 && url !== '/api/login') {
    window.location.href = '/login'
  }
  const body = (await response.json().catch(() => undefined)) as { message?: string } | undefined
  if (!response.ok) {
    throw new ApiRequestError(body?.message ?? 'Request failed.')
  }
  return body as T
}

export function fetchUnits() {
  return request<{ units: UnitView[] }>('/api/v1/units').then(body => body.units)
}

export function fetchUnit(id: string) {
  return request<UnitView>(`/api/v1/units/${id}`)
}

export function patchUnit(id: string, patch: UnitPatch) {
  return request<UnitView>(`/api/v1/units/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
}

export function postLogin(password: string) {
  return request<{ ok: true }>('/api/login', { method: 'POST', body: JSON.stringify({ password }) })
}

export function postLogout() {
  return request<{ ok: true }>('/api/logout', { method: 'POST' })
}
