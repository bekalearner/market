import { api } from './client'

export type UploadResult = { url: string }

export const uploadService = {
  single: (file: File): Promise<UploadResult> => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data ?? r.data)
  },
  multiple: (files: File[]): Promise<UploadResult[]> => {
    const fd = new FormData()
    files.forEach((f) => fd.append('files', f))
    return api.post('/admin/upload/multiple', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data ?? r.data)
  },
  delete: (url: string): Promise<void> =>
    api.delete('/admin/upload', { data: { url } }).then(() => undefined),
}
