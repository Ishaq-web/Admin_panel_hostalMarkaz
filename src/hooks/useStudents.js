import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  loadStudentsFromStorage,
  normalizeStudentPayload,
  saveStudentsToStorage,
  validateStudentForm,
} from '../services/studentService'

export function useStudents() {
  const [students, setStudents] = useState(() => loadStudentsFromStorage())
  const [toast, setToast] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    saveStudentsToStorage(students)
  }, [students])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type })
  }, [])

  const addStudent = useCallback(
    (form) => {
      const errors = validateStudentForm(form, { students })
      if (Object.keys(errors).length) {
        return { ok: false, errors }
      }

      setSubmitting(true)
      try {
        const payload = normalizeStudentPayload(form, { students })
        setStudents((prev) => {
          const next = [payload, ...prev]
          saveStudentsToStorage(next)
          return next
        })
        showToast('Student added successfully')
        return { ok: true, student: payload }
      } finally {
        setSubmitting(false)
      }
    },
    [students, showToast],
  )

  const updateStudent = useCallback(
    (id, form) => {
      const existing = students.find((s) => s.id === id)
      if (!existing) {
        return { ok: false, errors: { form: 'Student not found' } }
      }

      const errors = validateStudentForm(form, {
        students,
        excludeStudentId: id,
      })
      if (Object.keys(errors).length) {
        return { ok: false, errors }
      }

      setSubmitting(true)
      try {
        const payload = normalizeStudentPayload(form, {
          existing,
          students,
        })
        setStudents((prev) => {
          const next = prev.map((row) => (row.id === id ? payload : row))
          saveStudentsToStorage(next)
          return next
        })
        showToast('Student updated successfully')
        return { ok: true, student: payload }
      } finally {
        setSubmitting(false)
      }
    },
    [students, showToast],
  )

  const deleteStudent = useCallback(
    (id) => {
      const existing = students.find((s) => s.id === id)
      if (!existing) {
        showToast('Student not found', 'error')
        return { ok: false }
      }

      setStudents((prev) => prev.filter((row) => row.id !== id))
      showToast(`${existing.fullName} deleted successfully`)
      return { ok: true }
    },
    [students, showToast],
  )

  const getById = useCallback(
    (id) => students.find((row) => row.id === id) || null,
    [students],
  )

  return useMemo(
    () => ({
      students,
      toast,
      submitting,
      showToast,
      clearToast: () => setToast(null),
      addStudent,
      updateStudent,
      deleteStudent,
      getById,
    }),
    [students, toast, submitting, showToast, addStudent, updateStudent, deleteStudent, getById],
  )
}
