import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import StaffForm from '../components/staff/StaffForm'
import { APP_ROUTES } from '../constants/navigation'
import { SEED_STAFF, STAFF_STORAGE_KEY } from '../data/staff'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { normalizeStaffPayload, validateStaffForm } from '../services/staffService'

export default function StaffFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    items: staffList,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
  } = useLocalCollection(STAFF_STORAGE_KEY, SEED_STAFF)

  const mode = id ? 'edit' : 'add'
  const staff = useMemo(
    () => (id ? staffList.find((item) => item.id === id) : null),
    [staffList, id],
  )

  if (mode === 'edit' && !staff) {
    return (
      <div className="rounded-[24px] bg-white px-[24px] py-[28px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
        <h1 className="text-[22px] font-bold text-[#121212]">Staff not found</h1>
        <button
          type="button"
          onClick={() => navigate(APP_ROUTES.staff)}
          className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold"
        >
          Back to Staff
        </button>
      </div>
    )
  }

  return (
    <>
      <StaffForm
        asPage
        open
        mode={mode}
        initial={staff}
        submitting={submitting}
        backTo={APP_ROUTES.staff}
        onCancel={() => navigate(APP_ROUTES.staff)}
        onSubmit={(form) => {
          const errors = validateStaffForm(form)
          if (Object.keys(errors).length) return { ok: false, errors }
          setSubmitting(true)
          try {
            const payload = normalizeStaffPayload(form, {
              existing: mode === 'edit' ? staff : null,
              staffList,
            })
            if (mode === 'edit') {
              updateItem(staff.id, payload)
              navigate(APP_ROUTES.staffDetails(staff.id))
              return { ok: true }
            }
            const created = addItem(payload)
            navigate(created?.id ? APP_ROUTES.staffDetails(created.id) : APP_ROUTES.staff)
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
