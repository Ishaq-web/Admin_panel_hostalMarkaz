import { useCallback, useEffect, useMemo, useState } from 'react'

export function useLocalCollection(storageKey, seed = []) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return Array.isArray(seed) ? [...seed] : []
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) && parsed.length ? parsed : [...seed]
    } catch {
      return Array.isArray(seed) ? [...seed] : []
    }
  })
  const [toast, setToast] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(items))
    window.dispatchEvent(new CustomEvent(`${storageKey}-updated`))
  }, [items, storageKey])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type })
  }, [])

  const addItem = useCallback(
    (item) => {
      setItems((prev) => [item, ...prev])
      showToast('Saved successfully')
      return item
    },
    [showToast],
  )

  const updateItem = useCallback(
    (id, patch) => {
      setItems((prev) =>
        prev.map((row) =>
          row.id === id ? { ...row, ...patch, updatedAt: new Date().toISOString() } : row,
        ),
      )
      showToast('Updated successfully')
    },
    [showToast],
  )

  const removeItem = useCallback(
    (id) => {
      setItems((prev) => prev.filter((row) => row.id !== id))
      showToast('Deleted successfully')
    },
    [showToast],
  )

  const getById = useCallback((id) => items.find((row) => row.id === id) || null, [items])

  return useMemo(
    () => ({
      items,
      setItems,
      toast,
      submitting,
      setSubmitting,
      showToast,
      clearToast: () => setToast(null),
      addItem,
      updateItem,
      removeItem,
      getById,
    }),
    [items, toast, submitting, showToast, addItem, updateItem, removeItem, getById],
  )
}

export function useStorageSync(storageKey, onSync) {
  useEffect(() => {
    const handler = () => onSync?.()
    window.addEventListener(`${storageKey}-updated`, handler)
    window.addEventListener('storage', handler)
    return () => {
      window.removeEventListener(`${storageKey}-updated`, handler)
      window.removeEventListener('storage', handler)
    }
  }, [storageKey, onSync])
}
