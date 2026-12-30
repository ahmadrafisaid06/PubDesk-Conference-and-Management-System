import { getAuthHeaders } from './authSession'

const RAW_API_BASE = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL || ''
export const API_BASE_URL = String(RAW_API_BASE).trim().replace(/\/+$/, '')

export function resolveApiUrl(path: string): string {
  if (!path) return path
  if (/^(https?:|data:|blob:)/i.test(path)) return path
  if (!API_BASE_URL) return path
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalized}`
}

export interface UploadPdfResult {
  filename: string
  storedName: string
  url: string
  size: number
}

export interface ApiHttpError extends Error {
  status?: number
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(resolveApiUrl(path), {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...getAuthHeaders(),
      ...(options?.headers || {}),
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`) as ApiHttpError
    err.status = res.status
    throw err
  }
  return data as T
}

export async function apiUploadPdf(file: File): Promise<UploadPdfResult> {
  const form = new FormData()
  form.append('file', file)
  return apiRequest<UploadPdfResult>('/api/uploads/pdf', {
    method: 'POST',
    body: form,
  })
}

export async function apiUploadImage(file: File): Promise<UploadPdfResult> {
  const form = new FormData()
  form.append('file', file)
  return apiRequest<UploadPdfResult>('/api/uploads/image', {
    method: 'POST',
    body: form,
  })
}

export async function apiUploadPaymentProof(file: File): Promise<UploadPdfResult> {
  const form = new FormData()
  form.append('file', file)
  return apiRequest<UploadPdfResult>('/api/uploads/payment-proof', {
    method: 'POST',
    body: form,
  })
}

export async function apiUploadAttendanceProof(file: File): Promise<UploadPdfResult> {
  const form = new FormData()
  form.append('file', file)
  return apiRequest<UploadPdfResult>('/api/uploads/attendance-proof', {
    method: 'POST',
    body: form,
  })
}

export async function apiSafeGet<T>(path: string): Promise<T | null> {
  try {
    return await apiRequest<T>(path)
  } catch {
    return null
  }
}
