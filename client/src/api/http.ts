import { z } from 'zod'
import { useAuthStore } from '../store/auth'

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:4000/api'

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  schema?: z.ZodSchema<T>,
): Promise<T> {
  const token = useAuthStore.getState().token
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const text = await res.text()
  let data: unknown
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }

  if (!res.ok) {
    throw {
      status: res.status,
      message: (data as any)?.message ?? res.statusText,
    }
  }

  if (schema) {
    const parsed = schema.safeParse(data)
    if (!parsed.success) {
      throw {
        status: 500,
        message: 'Invalid response shape',
        issues: parsed.error.issues,
      }
    }
    return parsed.data
  }

  return data as T
}