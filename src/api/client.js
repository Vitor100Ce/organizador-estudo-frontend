const API_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
const AUTH_TOKEN_KEY = 'estuda-auth-token'

export function getAuthToken() {
  return window.localStorage.getItem(AUTH_TOKEN_KEY)
}

export function setAuthToken(token) {
  window.localStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearAuthToken() {
  window.localStorage.removeItem(AUTH_TOKEN_KEY)
}

export async function request(path, options = {}) {
  const token = getAuthToken()
  const headers = { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  if (token && !headers.Authorization) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })
  if (response.status === 401 && token) {
    clearAuthToken()
    window.dispatchEvent(new Event('estuda:unauthorized'))
  }
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const validation = Object.values(data.errors || {}).flat()[0]
    throw new Error(validation || data.message || 'Não foi possível concluir a solicitação.')
  }
  return data
}

export async function list(path) {
  let url = path
  const rows = []
  while (url) {
    const page = await request(url)
    rows.push(...(Array.isArray(page) ? page : page.data || []))
    if (page.next_page_url) {
      const nextPage = new URL(page.next_page_url)
      const query = new URLSearchParams(path.split('?')[1] || '')
      query.set('page', nextPage.searchParams.get('page') || '1')
      url = `${path.split('?')[0]}?${query}`
    } else {
      url = null
    }
  }
  return rows
}

export function save(path, data, method = 'POST') {
  return request(path, { method, body: JSON.stringify(data) })
}

export function remove(path) { return request(path, { method: 'DELETE' }) }
