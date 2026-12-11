import type { EventMaterialFileRecord } from './eventFilingTypes'

const DB_NAME = 'jingshan_portal_event_filing_files_v1'
const STORE_NAME = 'blobs'

const memoryBlobs = new Map<string, Blob>()

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME)
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function putMaterialBlob(id: string, file: Blob): Promise<void> {
  memoryBlobs.set(id, file)
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(file, id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function getMaterialBlob(id: string): Promise<Blob | null> {
  const cached = memoryBlobs.get(id)
  if (cached) return cached
  const db = await openDb()
  if (!db) return null
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(id)
      req.onsuccess = () => {
        const result = req.result instanceof Blob ? req.result : null
        if (result) memoryBlobs.set(id, result)
        resolve(result)
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function deleteMaterialBlob(id: string): Promise<void> {
  memoryBlobs.delete(id)
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export function isPreviewableFile(record: EventMaterialFileRecord): boolean {
  const lower = record.name.toLowerCase()
  return (
    record.mimeType.startsWith('image/') ||
    record.mimeType === 'application/pdf' ||
    /\.(pdf|png|jpe?g|webp)$/.test(lower)
  )
}

export async function openMaterialRecord(
  record: EventMaterialFileRecord,
  mode: 'preview' | 'download',
): Promise<boolean> {
  const blob = await getMaterialBlob(record.id)
  if (!blob) return false
  const objectUrl = URL.createObjectURL(blob)
  if (mode === 'preview' && isPreviewableFile(record)) {
    const win = window.open(objectUrl, '_blank', 'noopener,noreferrer')
    if (!win) {
      triggerDownload(objectUrl, record.name)
    }
  } else {
    triggerDownload(objectUrl, record.name)
  }
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
  return true
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}
