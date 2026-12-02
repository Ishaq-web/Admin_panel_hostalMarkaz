import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import ComplaintForm from '../components/complaints/ComplaintForm'
import { APP_ROUTES } from '../constants/navigation'
import { COMPLAINTS_STORAGE_KEY, SEED_COMPLAINTS } from '../data/complaints'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { normalizeComplaintPayload, validateComplaintForm } from '../services/complaintService'
import { loadStudentsForAdmin } from '../services/paymentService'

export default function ComplaintFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    items: complaints,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
  } = useLocalCollection(COMPLAINTS_STORAGE_KEY, SEED_COMPLAINTS)

  const mode = id ? 'edit' : 'add'
  const [students, setStudents] = useState(() => loadStudentsForAdmin())

  useEffect(() => {
    const sync = () => setStudents(loadStudentsForAdmin())
    window.addEventListener('hostel-markaz-students-updated', sync)
    return () => window.removeEventListener('hostel-markaz-students-updated', sync)
  }, [])

  const complaint = useMemo(
    () => (id ? complaints.find((item) => item.id === id) : null),
    [complaints, id],
  )

  if (mode === 'edit' && !complaint) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Complaint not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.complaints)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Complaints
        </button>
      </div>
    )
  }

  return (
    <>
      <ComplaintForm
        asPage
        open
        mode={mode}
        initial={complaint}
        students={students}
        submitting={submitting}
        backTo={APP_ROUTES.complaints}
        onCancel={() => navigate(APP_ROUTES.complaints)}
        onSubmit={(form) => {
          const errors = validateComplaintForm(form)
          if (Object.keys(errors).length) return { ok: false, errors }
          const student = students.find((s) => s.id === form.studentId)
          if (!student) return { ok: false, errors: { studentId: 'Student not found' } }

          setSubmitting(true)
          try {
            const payload = normalizeComplaintPayload(form, {
              existing: mode === 'edit' ? complaint : null,
              complaints,
              student,
            })
            if (mode === 'edit' && complaint) {
              updateItem(complaint.id, payload)
              navigate(APP_ROUTES.complaintDetails(complaint.id))
              return { ok: true }
            }
            const created = addItem(payload)
            navigate(
              created?.id ? APP_ROUTES.complaintDetails(created.id) : APP_ROUTES.complaints,
            )
            return { ok: true }
          } finally {
            setSubmitting(false)
          }
        }}
      />
      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}