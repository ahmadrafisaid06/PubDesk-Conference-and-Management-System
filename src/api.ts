export interface UploadPdfResult {
  filename: string
  storedName: string
  url: string
  size: number
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options?.headers || {}),
    },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`)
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

export async function apiSafeGet<T>(path: string): Promise<T | null> {
  try {
    return await apiRequest<T>(path)
  } catch {
    return null
  }
}
