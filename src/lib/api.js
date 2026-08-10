import { supabase } from './supabaseClient'

const RENDER_API_URL = 'https://syncup-backend-2yyb.onrender.com'
const DEFAULT_API_URL = RENDER_API_URL

function normalizeApiUrl(url) {
  return `${url || DEFAULT_API_URL}`.trim().replace(/\/+$/, '').replace(/\/api$/i, '')
}

const API = normalizeApiUrl(import.meta.env.VITE_API_URL)

async function getAccessToken() {
  const { data: { session } } = await supabase.auth.getSession()
  return session?.access_token
}

export async function checkApiHealth() {
  try {
    const response = await fetch(`${API}/health`)
    const text = await response.text()

    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status} ${text}`)
    }

    return text
  } catch (error) {
    console.error('API health check failed:', error)
    throw error
  }
}

export async function apiFetch(path, options = {}) {
  const token = await getAccessToken()
  let response
  const requestPath = path.startsWith('/') ? path : `/${path}`

  try {
    response = await fetch(`${API}${requestPath}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
  } catch (error) {
    console.error('API request failed before response:', {
      api: API,
      path: requestPath,
      error,
    })
    throw new Error(`Network error while calling SyncUp API at ${API}${requestPath}: ${error.message || 'Check CORS, VITE_API_URL, and backend deployment.'}`)
  }

  let payload = {}
  let rawText = ''
  try {
    rawText = await response.text()
    payload = rawText ? JSON.parse(rawText) : {}
  } catch {
    payload = {}
  }

  if (!response.ok) {
    console.error('API request failed:', {
      api: API,
      path: requestPath,
      status: response.status,
      payload,
      rawText,
    })
    const message = payload.error || payload.message || rawText || response.statusText || 'Request failed'
    throw new Error(`${response.status} ${message}`)
  }

  return payload
}

export { API }
